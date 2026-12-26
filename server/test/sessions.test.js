import {env} from 'cloudflare:workers'
import {describe,it,expect} from 'vitest'
import {createLink,spendStatement,wasSpent} from '../src/links.js'
import {newToken,sessionStatement,resolveSession,cookieFor,clearedCookie,cleanupSessions} from '../src/sessions.js'

const db=env.DB
const HOUR=3600000,DAY=24*HOUR
const NOW=1_800_000_000_000
const PHONE='Mozilla/5.0 (Linux; Android 15; SM-S921B) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/143.0.0.0 Mobile Safari/537.36 Instagram 410.0.0.0'
const all=async(sql,...values)=>(await db.prepare(sql).bind(...values).all()).results
const sessionsOf=id=>all('SELECT * FROM sessions WHERE resident_id=?1 ORDER BY id',id)
const resident=id=>db.prepare("INSERT INTO residents (id,igsid,name,name_key,birth_year,consent_at,consent_version,created_at) VALUES (?1,?2,?2,?2,2000,0,'1',0)").bind(id,'ig'+id).run()
const holding=token=>new Request(env.PUBLIC_ORIGIN+'/api/me',{headers:{Cookie:'lain=1; '+cookieFor(token).split(';')[0]}})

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
