import {env} from 'cloudflare:workers'
import {createExecutionContext} from 'cloudflare:test'
import {describe,it,expect,vi} from 'vitest'
import worker from '../src/index.js'
import {createLink,peekLink,spendStatement,wasSpent} from '../src/links.js'
import {newToken,sessionStatement,resolveSession,cookieFor,clearedCookie,cleanupSessions} from '../src/sessions.js'

const db=env.DB
const HOUR=3600000,DAY=24*HOUR
const NOW=1_800_000_000_000
const PHONE='Mozilla/5.0 (Linux; Android 15; SM-S921B) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/143.0.0.0 Mobile Safari/537.36 Instagram 410.0.0.0'
const all=async(sql,...values)=>(await db.prepare(sql).bind(...values).all()).results
const sessionsOf=id=>all('SELECT * FROM sessions WHERE resident_id=?1 ORDER BY id',id)
const resident=id=>db.prepare("INSERT INTO residents (id,igsid,name,name_key,birth_year,consent_at,consent_version,created_at) VALUES (?1,?2,?2,?2,2000,0,'1',0)").bind(id,'ig'+id).run()
const holding=token=>new Request(env.PUBLIC_ORIGIN+'/api/me',{headers:{Cookie:'lain=1; '+cookieFor(token).split(';')[0]}})
const call=(method,path,token,vars={})=>worker.fetch(new Request(env.PUBLIC_ORIGIN+path,{method,headers:{Origin:env.PUBLIC_ORIGIN,...token&&{Cookie:'__Host-welum='+token}}}),{...env,...vars},createExecutionContext())

function enter(link,nonce,now,{hash},agent=PHONE){
 return db.batch([spendStatement(db,link.token,nonce,now),sessionStatement(db,{hash,nonce,agent,now})])
}
async function signIn(id,now=Date.now()){
 const made=await newToken(),nonce=crypto.randomUUID()
 await db.prepare("INSERT INTO login_links (token_hash,igsid,created_at,expires_at,used_at,used_by) VALUES (?1,?2,?3,?3,?3,?1)").bind(nonce,'ig'+id,now).run()
 await db.batch([sessionStatement(db,{hash:made.hash,nonce,agent:PHONE,now})])
 return made.token
}
function expectAttributes(cookie){
 const [pair,...attributes]=cookie.split(';').map(part=>part.trim())
 expect(pair).toMatch(/^__Host-welum=/)
 expect(attributes).toEqual(expect.arrayContaining(['Secure','HttpOnly','SameSite=Lax','Path=/']))
 expect(cookie).not.toMatch(/domain/i)
 return {value:pair.slice(pair.indexOf('=')+1),maxAge:Number(/Max-Age=(\d+)/.exec(cookie)[1])}
}

describe('creating a session',()=>{
 it('needs a spent link, and belongs to that link\'s sender',async()=>{
  await resident(1);await resident(2)
  const link=await createLink(db,{igsid:'ig1',now:NOW}),good=await newToken()
  await enter(link,'n1',NOW,good)
  await enter(link,'n2',NOW,await newToken())
  const expired=await createLink(db,{igsid:'ig1',now:NOW})
  await enter(expired,'n3',NOW+600000,await newToken())
  expect(await sessionsOf(1)).toHaveLength(1)
  expect(await all('SELECT * FROM sessions WHERE resident_id<>1')).toHaveLength(0)
  expect((await resolveSession(db,holding(good.token),NOW)).resident).toMatchObject({id:1,igsid:'ig1'})
  // The raw header and the raw token are never stored.
  const [row]=await sessionsOf(1)
  expect(row.agent.length).toBeLessThanOrEqual(60)
  expect(row.agent).not.toContain('Mozilla')
  expect(row.token_hash).toBe(good.hash)
  expect(good.token).toMatch(/^[0-9a-f]{64}$/)
  expect(JSON.stringify(row)).not.toContain(good.token)
 })
 it('happens once when one link is spent concurrently',async()=>{
  await resident(3)
  const link=await createLink(db,{igsid:'ig3',now:NOW})
  const tries=await Promise.all(Array.from({length:8},async(_,i)=>({nonce:'race'+i,...await newToken()})))
  await Promise.all(tries.map(attempt=>enter(link,attempt.nonce,NOW,attempt)))
  const won=[]
  for(const attempt of tries)if(await wasSpent(db,attempt.nonce))won.push(attempt.hash)
  expect(won).toHaveLength(1)
  expect((await sessionsOf(3)).map(row=>row.token_hash)).toEqual(won)
 })
})

describe('resolving a session',()=>{
 it('refuses a wrong token and a missing cookie',async()=>{
  await resident(4);await signIn(4,NOW)
  expect(await resolveSession(db,holding('0'.repeat(64)),NOW)).toBeNull()
  expect(await resolveSession(db,holding(''),NOW)).toBeNull()
  expect(await resolveSession(db,new Request(env.PUBLIC_ORIGIN),NOW)).toBeNull()
 })
 it('ends 14 days after the last use, and removes the row',async()=>{
  await resident(5)
  const token=await signIn(5,NOW)
  expect(await resolveSession(db,holding(token),NOW+14*DAY)).toBeNull()
  expect(await sessionsOf(5)).toHaveLength(0)
  const other=await signIn(5,NOW)
  expect(await resolveSession(db,holding(other),NOW+14*DAY-1)).not.toBeNull()
 })
 it('ends 30 days after login however much it is used, and removes the row',async()=>{
  await resident(6)
  const token=await signIn(6,NOW)
  for(const day of [10,20,29])expect(await resolveSession(db,holding(token),NOW+day*DAY)).not.toBeNull()
  expect(await resolveSession(db,holding(token),NOW+30*DAY-1)).not.toBeNull()
  expect(await resolveSession(db,holding(token),NOW+30*DAY)).toBeNull()
  expect(await sessionsOf(6)).toHaveLength(0)
 })
 it('writes the last use at most once an hour',async()=>{
  await resident(7)
  const token=await signIn(7,NOW)
  const seenAfter=async now=>{await resolveSession(db,holding(token),now);return (await sessionsOf(7))[0].seen_at}
  expect(await seenAfter(NOW+HOUR-1)).toBe(NOW)
  expect(await seenAfter(NOW+HOUR)).toBe(NOW+HOUR)
  expect(await seenAfter(NOW+HOUR+1)).toBe(NOW+HOUR)
 })
 it('cleanup removes rows past either limit only',async()=>{
  await resident(8)
  const add=(hash,created,seen)=>db.prepare("INSERT INTO sessions (token_hash,resident_id,created_at,seen_at,agent) VALUES (?1,8,?2,?3,'')").bind(hash,created,seen).run()
  await add('old',NOW-30*DAY,NOW)
  await add('idle',NOW-15*DAY,NOW-14*DAY)
  await add('live',NOW-30*DAY+1,NOW-14*DAY+1)
  await cleanupSessions(db,NOW)
  expect((await sessionsOf(8)).map(row=>row.token_hash)).toEqual(['live'])
 })
})

it('sets and clears the cookie with the same attributes',()=>{
 expect(expectAttributes(cookieFor('abc'))).toEqual({value:'abc',maxAge:30*86400})
 expect(expectAttributes(clearedCookie())).toEqual({value:'',maxAge:0})
})

describe('routes',()=>{
 it('logout removes this session only and clears the cookie',async()=>{
  await resident(10)
  const token=await signIn(10),other=await signIn(10)
  const response=await call('POST','/api/logout',token)
  expect(response.status).toBe(200)
  expect(expectAttributes(response.headers.get('Set-Cookie')).maxAge).toBe(0)
  expect((await call('GET','/api/me/sessions',token)).status).toBe(401)
  expect((await call('GET','/api/me/sessions',other)).status).toBe(200)
 })
 it('logout cancels a link still open for that resident, and for nobody else',async()=>{
  await resident(19);await resident(20)
  const token=await signIn(19),stranger=await signIn(20)
  const link=async token=>new URL((await (await call('POST','/api/me/handoff',token)).json()).url).searchParams.get('t')
  const mine=await link(token),other=await link(stranger)
  await call('POST','/api/logout','0'.repeat(64))
  expect(await peekLink(db,mine,Date.now())).not.toBeNull()
  await call('POST','/api/logout',token)
  expect(await peekLink(db,mine,Date.now())).toBeNull()
  expect(await peekLink(db,other,Date.now())).not.toBeNull()
 })
 it('log out everywhere removes every session and any link still open',async()=>{
  await resident(11);await resident(12)
  const token=await signIn(11),other=await signIn(11),stranger=await signIn(12)
  const {url}=await (await call('POST','/api/me/handoff',other)).json()
  const response=await call('DELETE','/api/me/sessions',token)
  expect(response.status).toBe(200)
  expect(expectAttributes(response.headers.get('Set-Cookie')).maxAge).toBe(0)
  expect(await sessionsOf(11)).toHaveLength(0)
  expect(await peekLink(db,new URL(url).searchParams.get('t'),Date.now())).toBeNull()
  expect((await call('GET','/api/me/sessions',stranger)).status).toBe(200)
 })
 it('lists own sessions without secrets, and ends only own ones',async()=>{
  await resident(13);await resident(14)
  const token=await signIn(13);await signIn(13)
  const stranger=await signIn(14)
  const {sessions}=await (await call('GET','/api/me/sessions',token)).json()
  expect(sessions).toHaveLength(2)
  expect(sessions.filter(session=>session.current)).toHaveLength(1)
  expect(Object.keys(sessions[0]).sort()).toEqual(['agent','createdAt','current','id','seenAt'])
  const [foreign]=await sessionsOf(14)
  expect((await call('DELETE','/api/me/sessions/'+foreign.id,token)).status).toBe(404)
  expect((await call('GET','/api/me/sessions',stranger)).status).toBe(200)
  const ended=await call('DELETE','/api/me/sessions/'+sessions.find(session=>!session.current).id,token)
  expect(ended.status).toBe(200)
  expect(ended.headers.get('Set-Cookie')).toBeNull()
  expect(await sessionsOf(13)).toHaveLength(1)
 })
 it('handoff gives a working link for the same resident, under the hourly cap',async()=>{
  await resident(15)
  const token=await signIn(15)
  await db.prepare("DELETE FROM login_links WHERE igsid='ig15'").run()
  const {url}=await (await call('POST','/api/me/handoff',token)).json()
  expect(new URL(url).origin).toBe(env.PUBLIC_ORIGIN)
  expect(await peekLink(db,new URL(url).searchParams.get('t'),Date.now())).toEqual({igsid:'ig15',residentId:15})
  for(let i=0;i<4;i++)expect((await call('POST','/api/me/handoff',token)).status).toBe(200)
  expect((await call('POST','/api/me/handoff',token)).status).toBe(429)
 })
 it('ending one session cancels a handoff link it may have made',async()=>{
  await resident(16)
  const owner=await signIn(16),intruder=await signIn(16)
  const {url}=await (await call('POST','/api/me/handoff',intruder)).json()
  const {sessions}=await (await call('GET','/api/me/sessions',owner)).json()
  await call('DELETE','/api/me/sessions/'+sessions.find(session=>!session.current).id,owner)
  expect(await peekLink(db,new URL(url).searchParams.get('t'),Date.now())).toBeNull()
 })
 it('a handoff session keeps the login time of the session that made it',async()=>{
  await resident(17)
  const loggedIn=Date.now()-29*DAY
  const token=await signIn(17,loggedIn)
  await db.prepare('UPDATE sessions SET seen_at=?1 WHERE resident_id=17').bind(Date.now()).run()
  const {url}=await (await call('POST','/api/me/handoff',token)).json()
  const next=await newToken()
  await enter({token:new URL(url).searchParams.get('t')},crypto.randomUUID(),Date.now(),next)
  const rows=await sessionsOf(17)
  expect(rows).toHaveLength(2)
  expect(rows[1].created_at).toBe(loggedIn)
  expect(await resolveSession(db,holding(next.token),loggedIn+30*DAY)).toBeNull()
 })
 it('handoff links at the cap leave the DM link available',async()=>{
  await resident(18)
  const token=await signIn(18)
  for(let i=0;i<5;i++)await call('POST','/api/me/handoff',token)
  expect((await call('POST','/api/me/handoff',token)).status).toBe(429)
  expect((await createLink(db,{igsid:'ig18',now:Date.now()})).token).toBeTruthy()
 })
 it('every route but logout needs a session',async()=>{
  for(const [method,path] of [['GET','/api/me/sessions'],['DELETE','/api/me/sessions'],['DELETE','/api/me/sessions/1'],['POST','/api/me/handoff']])
   expect((await call(method,path)).status).toBe(401)
 })
 it('a database failure that quotes its values shows no token in the log or the answer',async()=>{
  const log=vi.spyOn(console,'error').mockImplementation(()=>{})
  const token='ab'.repeat(32)
  const broken={prepare:sql=>({bind:(...values)=>{throw Error(sql+' '+JSON.stringify(values))}})}
  for(const [method,path] of [['GET','/api/me/sessions'],['POST','/api/logout']]){
   const response=await call(method,path,token,{DB:broken})
   expect(response.status).toBe(500)
   expect(await response.text()).not.toContain(token)
  }
  const logged=log.mock.calls.flat().map(error=>error.message+error.stack).join('\n')
  log.mockRestore()
  expect(logged).toContain('sessions')
  expect(logged).not.toContain(token)
 })
})
