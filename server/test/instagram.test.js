import {env} from 'cloudflare:workers'
import {createExecutionContext} from 'cloudflare:test'
import {describe,it,expect,vi,beforeEach,afterEach} from 'vitest'
import worker from '../src/index.js'
import {handleMessage,pollConversations,refreshToken} from '../src/instagram.js'
import {peekLink} from '../src/links.js'

const ORIGIN=env.PUBLIC_ORIGIN
const HOUR=3600000,DAY=24*HOUR
const NOW=1_800_000_000_000
const call=(path,init,vars={})=>worker.fetch(new Request(ORIGIN+path,init),{...env,...vars},createExecutionContext())
const all=async(sql,...values)=>(await env.DB.prepare(sql).bind(...values).all()).results
const sent=async igsid=>(await all('SELECT payload FROM dev_outbox WHERE igsid=?1 ORDER BY id',igsid)).map(row=>row.payload)
const linksOf=igsid=>all('SELECT * FROM login_links WHERE igsid=?1',igsid)
const tokenIn=payload=>new URL(JSON.parse(payload).attachment.payload.buttons[0].url)
const dm=(igsid,mid,text,now=NOW,vars={})=>handleMessage({...env,...vars},{igsid,mid,text,now})

// Graph calls stay inside this isolate: the stand-in, or what a test puts in front of it.
let graphCalls,override
beforeEach(()=>{
 graphCalls=[];override=null
 vi.stubGlobal('fetch',async(input,init)=>{
  const request=new Request(input,init)
  if(!request.url.startsWith(env.IG_GRAPH_BASE+'/'))throw Error('a test reached outside the stand-in')
  graphCalls.push(request.clone())
  return await override?.(request)??worker.fetch(request,env,createExecutionContext())
 })
})
afterEach(()=>{vi.unstubAllGlobals();vi.restoreAllMocks()})
const profileCalls=()=>graphCalls.filter(request=>request.url.includes('is_user_follow_business'))
const notFollowing=request=>request.url.includes('is_user_follow_business')?Response.json({is_user_follow_business:false}):null

async function sign(raw,secret){
 const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign'])
 const mac=await crypto.subtle.sign('HMAC',key,new TextEncoder().encode(raw))
 return 'sha256='+Array.from(new Uint8Array(mac),byte=>byte.toString(16).padStart(2,'0')).join('')
}
const event=(igsid,message,timestamp=Date.now())=>({sender:{id:igsid},recipient:{id:env.IG_ACCOUNT_ID},timestamp,...message&&{message}})
const bodyOf=(...events)=>JSON.stringify({object:'instagram',entry:[{id:env.IG_ACCOUNT_ID,time:Date.now(),messaging:events}]})
async function webhook(raw,signature,vars={}){
 const header=signature===undefined?await sign(raw,env.IG_APP_SECRET):signature
 return call('/webhooks/instagram',{method:'POST',body:raw,headers:{'Content-Type':'application/json',...header!==null&&{'X-Hub-Signature-256':header}}},vars)
}

describe('webhook authenticity',()=>{
 it('answers the handshake only for the right verify token',async()=>{
  const ask=(token,vars)=>call('/webhooks/instagram?hub.mode=subscribe&hub.challenge=1158201444&hub.verify_token='+token,undefined,vars)
  const good=await ask(env.IG_VERIFY_TOKEN)
  expect(good.status).toBe(200)
  expect(await good.text()).toBe('1158201444')
  expect((await ask('lain')).status).toBe(403)
  expect((await ask('')).status).toBe(403)
  expect((await ask('',{IG_VERIFY_TOKEN:''})).status).toBe(403)
 })
 it('refuses a missing or wrong signature and handles nothing',async()=>{
  const raw=bodyOf(event('sig1',{mid:'m-sig1',text:'MASUK'}))
  const good=await sign(raw,env.IG_APP_SECRET)
  for(const signature of [null,'','sha256=abc','sha256='+'0'.repeat(64),good.slice(7),await sign(raw,'bukan-rahasia'),await sign(raw+' ',env.IG_APP_SECRET)])
   expect((await webhook(raw,signature)).status,String(signature)).toBe(401)
  expect(await all("SELECT * FROM dm_seen WHERE mid='m-sig1'")).toHaveLength(0)
  expect(await linksOf('sig1')).toHaveLength(0)
  expect(graphCalls).toHaveLength(0)
  expect((await webhook(raw)).status).toBe(200)
  expect(await sent('sig1')).toHaveLength(1)
 })
 it('refuses every POST when there is no app secret',async()=>{
  const raw=bodyOf(event('sig2',{mid:'m-sig2',text:'MASUK'}))
  for(const secret of ['',undefined])expect((await webhook(raw,undefined,{IG_APP_SECRET:secret})).status).toBe(401)
  expect(await linksOf('sig2')).toHaveLength(0)
 })
})

describe('messages',()=>{
 it('answers MASUK in any case with a login link that works',async()=>{
  for(const [i,text] of ['MASUK','masuk','  Masuk '].entries()){
   expect(await dm('word'+i,'m-word'+i,text)).toBe('link')
   const replies=await sent('word'+i)
   expect(replies).toHaveLength(1)
   const url=tokenIn(replies[0])
   expect(url.origin+url.pathname).toBe(ORIGIN+'/masuk')
   expect(await peekLink(env.DB,url.searchParams.get('t'),NOW)).toMatchObject({igsid:'word'+i})
  }
 })
 it('handles one message id once',async()=>{
  const raw=bodyOf(event('dup',{mid:'m-dup',text:'MASUK'}))
  expect((await webhook(raw)).status).toBe(200)
  expect((await webhook(raw)).status).toBe(200)
  expect(await dm('dup','m-dup','MASUK')).toBe('duplicate')
  expect(await sent('dup')).toHaveLength(1)
  expect(await linksOf('dup')).toHaveLength(1)
 })
 it('asks a sender who does not follow to follow first, without a link',async()=>{
  override=notFollowing
  expect(await dm('follow1','m-follow1','MASUK')).toBe('follow_first')
  expect(await linksOf('follow1')).toHaveLength(0)
  expect(await sent('follow1')).toHaveLength(1)
  expect(await sent('follow1')).not.toEqual([expect.stringContaining('/masuk?t=')])
 })
 it('does not ask who follows when the requirement is off',async()=>{
  override=notFollowing
  expect(await dm('follow2','m-follow2','MASUK',NOW,{FOLLOW_REQUIRED:'0'})).toBe('link')
  expect(profileCalls()).toHaveLength(0)
 })
 it('lets a sender in when Meta cannot say whether they follow',async()=>{
  vi.spyOn(console,'error').mockImplementation(()=>{})
  const log=vi.spyOn(console,'warn').mockImplementation(()=>{})
  const answers=[()=>Response.json({error:{code:100}},{status:400}),()=>Response.json({}),()=>{throw Error('down')}]
  for(const [i,answer] of answers.entries()){
   override=request=>request.url.includes('is_user_follow_business')?answer():null
   expect(await dm('down'+i,'m-down'+i,'MASUK')).toBe('link')
   expect(await linksOf('down'+i)).toHaveLength(1)
  }
  expect(log).toHaveBeenCalledTimes(3)
 })
 it('makes no sixth link within the hour',async()=>{
  for(let i=0;i<5;i++)expect(await dm('cap','m-cap'+i,'MASUK',NOW+i)).toBe('link')
  const last=tokenIn((await sent('cap'))[4]).searchParams.get('t')
  expect(await dm('cap','m-cap5','MASUK',NOW+5)).toBe('limited')
  expect(await linksOf('cap')).toHaveLength(5)
  expect((await sent('cap'))[5]).not.toContain('/masuk?t=')
  expect(await peekLink(env.DB,last,NOW+6)).not.toBeNull()
 })
 it('takes back a link whose reply Meta refused, and still answers the webhook',async()=>{
  vi.spyOn(console,'error').mockImplementation(()=>{})
  override=request=>request.method==='POST'?Response.json({error:{code:2}},{status:500}):null
  for(let i=0;i<6;i++)expect((await webhook(bodyOf(event('taken',{mid:'m-taken'+i,text:'MASUK'})))).status).toBe(200)
  expect(await linksOf('taken')).toHaveLength(0)
  override=null
  await webhook(bodyOf(event('taken',{mid:'m-taken6',text:'MASUK'})))
  expect((await sent('taken')).at(-1)).toContain('/masuk?t=')
 })
 it('answers other text with help, at most once an hour per sender',async()=>{
  expect(await dm('help','m-help0','halo')).toBe('help')
  expect(await dm('help','m-help1','masuk dong',NOW+HOUR-1)).toBe('help')
  expect(await sent('help')).toHaveLength(1)
  expect(await linksOf('help')).toHaveLength(0)
  await dm('help','m-help2','halo',NOW+HOUR)
  expect(await sent('help')).toHaveLength(2)
  await dm('help-lain','m-help3','halo')
  expect(await sent('help-lain')).toHaveLength(1)
 })
 it('ignores everything that is not text from a person',async()=>{
  const raw=bodyOf(
   event('echo',{mid:'m-echo',text:'MASUK',is_echo:true}),
   event('self',{mid:'m-self',text:'MASUK',is_self:true}),
   event('gone',{mid:'m-gone',text:'MASUK',is_deleted:true}),
   event(env.IG_ACCOUNT_ID,{mid:'m-own',text:'MASUK'}),
   event('photo',{mid:'m-photo',attachments:[{type:'image',payload:{url:'https://contoh.invalid/a.jpg'}}]}),
   {...event('react'),reaction:{mid:'m-x',action:'react'}},
   {...event('read'),read:{mid:'m-x'}})
  expect((await webhook(raw)).status).toBe(200)
  expect(graphCalls).toHaveLength(0)
  expect(await all('SELECT * FROM login_links WHERE igsid IN (?1,?2,?3,?4)','echo','self','gone',env.IG_ACCOUNT_ID)).toHaveLength(0)
 })
 it('does not reply outside the 24 hour window',async()=>{
  expect((await webhook(bodyOf(event('old',{mid:'m-old',text:'MASUK'},Date.now()-DAY)))).status).toBe(200)
  expect(graphCalls).toHaveLength(0)
  expect(await linksOf('old')).toHaveLength(0)
 })
 it('keeps secrets, the username and the follow answer out of logs and tables',async()=>{
  const logs=['log','warn','error','info'].map(level=>vi.spyOn(console,level).mockImplementation(()=>{}))
  override=request=>request.method==='POST'
   ?Response.json({error:{code:190,message:'bad token '+env.IG_ACCESS_TOKEN}},{status:401})
   :Response.json({username:'nama.rahasia',is_user_follow_business:true})
  const response=await webhook(bodyOf(event('quiet',{mid:'m-quiet',text:'MASUK'})))
  expect(response.status).toBe(200)
  const posted=await graphCalls.find(request=>request.method==='POST').text()
  const token=tokenIn(JSON.stringify(JSON.parse(posted).message)).searchParams.get('t')
  const logged=JSON.stringify(logs.flatMap(spy=>spy.mock.calls))
  expect(logged).toContain('190')
  for(const secret of [env.IG_ACCESS_TOKEN,env.IG_APP_SECRET,token,'nama.rahasia','quiet'])expect(logged).not.toContain(secret)
  let stored=''
  for(const {name} of await all("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE '\\_cf%' ESCAPE '\\'"))
   stored+=JSON.stringify(await all('SELECT * FROM '+name))
  expect(stored).not.toContain('nama.rahasia')
  expect(stored).not.toContain('is_user_follow_business')
  // The access token travels in a header, never in a URL.
  for(const request of graphCalls)expect(request.url).not.toContain(env.IG_ACCESS_TOKEN)
 })
})

describe('access token',()=>{
 const LONG=5183944 // Meta's own example of expires_in, in seconds.
 beforeEach(()=>env.DB.prepare('DELETE FROM ig_token').run())
 const refreshes=()=>graphCalls.filter(request=>request.url.includes('refresh_access_token'))
 const meta=answer=>{override=request=>request.url.includes('refresh_access_token')?answer(request):null}
 const gives=token=>meta(()=>Response.json({access_token:token,token_type:'bearer',expires_in:LONG}))
 let sends=0
 async function used(vars={}){
  await dm('tok'+ ++sends,'m-tok'+sends,'halo',NOW,vars)
  return graphCalls.at(-1).headers.get('Authorization')
 }

 it('starts from the secret and leaves it alone for its first 24 hours',async()=>{
  gives('token-dua')
  expect(await used()).toBe('Bearer '+env.IG_ACCESS_TOKEN)
  await refreshToken(env,NOW)
  await refreshToken(env,NOW+DAY-1)
  expect(refreshes()).toHaveLength(0)
  expect(await used()).toBe('Bearer '+env.IG_ACCESS_TOKEN)
 })
 it('swaps the secret for a refreshed token after a day, and that one well before it expires',async()=>{
  gives('token-dua')
  await refreshToken(env,NOW)
  await refreshToken(env,NOW+DAY)
  expect(refreshes()).toHaveLength(1)
  const url=new URL(refreshes()[0].url)
  expect(url.origin+url.pathname).toBe(env.IG_GRAPH_BASE+'/refresh_access_token')
  expect(Object.fromEntries(url.searchParams)).toEqual({grant_type:'ig_refresh_token',access_token:env.IG_ACCESS_TOKEN})
  expect(await used()).toBe('Bearer token-dua')
  const [row]=await all('SELECT * FROM ig_token')
  expect(row).toMatchObject({refreshed_at:NOW+DAY,expires_at:NOW+DAY+LONG*1000})
  expect(JSON.stringify(row)).not.toContain(env.IG_ACCESS_TOKEN)

  gives('token-tiga')
  const due=row.expires_at-30*DAY
  await refreshToken(env,due-1)
  expect(refreshes()).toHaveLength(1)
  await refreshToken(env,due)
  expect(refreshes()).toHaveLength(2)
  expect(new URL(refreshes()[1].url).searchParams.get('access_token')).toBe('token-dua')
  expect(await used()).toBe('Bearer token-tiga')
 })
 it('keeps the old token when a refresh fails, tries again a day later, and logs no token',async()=>{
  const log=vi.spyOn(console,'error').mockImplementation(()=>{})
  await refreshToken(env,NOW)
  const failures=[()=>Response.json({error:{code:190,message:env.IG_ACCESS_TOKEN}},{status:400}),
   ()=>{throw Error(env.IG_ACCESS_TOKEN)},()=>Response.json({expires_in:LONG})]
  for(const [i,failure] of failures.entries()){
   meta(failure)
   const at=NOW+(i+1)*DAY
   await expect(refreshToken(env,at)).resolves.toBeUndefined()
   await refreshToken(env,at+60000)
   expect(refreshes()).toHaveLength(i+1)
   expect(log).toHaveBeenCalledTimes(i+1)
   expect(await used()).toBe('Bearer '+env.IG_ACCESS_TOKEN)
  }
  expect(JSON.stringify(log.mock.calls)).not.toContain(env.IG_ACCESS_TOKEN)
  gives('token-dua')
  await refreshToken(env,NOW+4*DAY)
  expect(await used()).toBe('Bearer token-dua')
 })
 it('takes over a new secret at once, and does not refresh it on its first day',async()=>{
  gives('token-dua')
  await refreshToken(env,NOW)
  await refreshToken(env,NOW+DAY)
  const vars={IG_ACCESS_TOKEN:'rahasia-baru'}
  expect(await used(vars)).toBe('Bearer rahasia-baru')
  await refreshToken({...env,...vars},NOW+2*DAY)
  expect(refreshes()).toHaveLength(1)
  expect(await used(vars)).toBe('Bearer rahasia-baru')
  await refreshToken({...env,...vars},NOW+3*DAY)
  expect(new URL(refreshes()[1].url).searchParams.get('access_token')).toBe('rahasia-baru')
 })
 it('does not write a refresh over a secret that changed while Meta was answering',async()=>{
  await refreshToken(env,NOW)
  const vars={IG_ACCESS_TOKEN:'rahasia-baru'}
  meta(async()=>{
   await refreshToken({...env,...vars},NOW+DAY)
   return Response.json({access_token:'token-dua',expires_in:LONG})
  })
  await refreshToken(env,NOW+DAY)
  expect(await used(vars)).toBe('Bearer rahasia-baru')
 })
 it('refreshes once when two ticks overlap, and not at all without a secret',async()=>{
  gives('token-dua')
  await refreshToken({...env,IG_ACCESS_TOKEN:undefined},NOW)
  expect(await all('SELECT * FROM ig_token')).toHaveLength(0)
  await refreshToken(env,NOW)
  await Promise.all([refreshToken(env,NOW+DAY),refreshToken(env,NOW+DAY)])
  expect(refreshes()).toHaveLength(1)
 })
 it('has a local stand-in for the refresh',async()=>{
  await refreshToken(env,NOW)
  await refreshToken(env,NOW+DAY)
  expect(await used()).not.toBe('Bearer '+env.IG_ACCESS_TOKEN)
 })
})

describe('polling',()=>{
 const poll=(now,vars={})=>pollConversations({...env,IG_POLL:'1',...vars},now)
 const us={id:env.IG_ACCOUNT_ID}
 // A conversation as the Conversations API gives it, newest message first.
 function conversation(id,messages){
  override=request=>{
   const path=new URL(request.url).pathname.split('/').pop()
   if(path==='conversations')return Response.json({data:[{id,updated_time:messages[0].created_time}]})
   if(path===id)return Response.json({id,messages:{data:messages.map(({id,created_time})=>({id,created_time}))}})
   const found=messages.find(message=>message.id===path)
   return found?Response.json(found):null
  }
 }
 const from=(id,igsid,text,at)=>({id,created_time:new Date(at).toISOString().replace(/\.\d+Z$/,'+0000'),
  from:{id:igsid,username:'nama.rahasia'},to:{data:[igsid===us.id?{id:'orang'}:us]},message:text})

 it('does nothing unless switched on',async()=>{
  await pollConversations(env,NOW)
  expect(graphCalls).toHaveLength(0)
 })
 it('answers each incoming message once, and none of its own or older than a day',async()=>{
  conversation('c1',[from('m-p3',us.id,'MASUK',NOW-1000),from('m-p2','poll1','MASUK',NOW-2000),from('m-p1','poll1','MASUK',NOW-DAY)])
  await poll(NOW)
  await poll(NOW+60000)
  expect(await sent('poll1')).toHaveLength(1)
  expect(await linksOf('poll1')).toHaveLength(1)
  expect(await linksOf(us.id)).toHaveLength(0)
 })
 it('leaves a webhook message to the poll while polling is on',async()=>{
  await webhook(bodyOf(event('excl',{mid:'m-excl',text:'MASUK'})),undefined,{IG_POLL:'1'})
  expect(await sent('excl')).toHaveLength(0)
  expect(await linksOf('excl')).toHaveLength(0)
 })
 it('gives one reply for a message the webhook already delivered',async()=>{
  const now=Date.now()
  await webhook(bodyOf(event('both',{mid:'m-both',text:'MASUK'},now)))
  conversation('c2',[from('m-both','both','MASUK',now)])
  await poll(now+1000)
  expect(await sent('both')).toHaveLength(1)
  expect(await linksOf('both')).toHaveLength(1)
 })
 // What Meta does with replies, in front of a conversation.
 const replying=answer=>{const reads=override;override=request=>request.method==='POST'?answer():reads(request)}
 const refused=()=>Response.json({error:{code:2}},{status:500})
 const works=async igsid=>peekLink(env.DB,tokenIn((await sent(igsid)).at(-1)).searchParams.get('t'),NOW)
 it('answers a refused reply on a later pass, once, at no cost to the hourly links',async()=>{
  const log=vi.spyOn(console,'error').mockImplementation(()=>{})
  const messages=[from('m-r1','poll4','MASUK',NOW)]
  conversation('c4',messages)
  replying(refused)
  for(let minute=0;minute<7;minute++)await poll(NOW+minute*60000)
  expect(await sent('poll4')).toHaveLength(0)
  expect(await linksOf('poll4')).toHaveLength(0)
  expect(log.mock.calls).toEqual(Array(7).fill(['instagram send failed',500,2]))
  conversation('c4',messages)
  for(let minute=7;minute<9;minute++)await poll(NOW+minute*60000)
  expect(await sent('poll4')).toHaveLength(1)
  expect(await works('poll4')).toMatchObject({igsid:'poll4'})
 })
 it('does the same for a refused help reply',async()=>{
  vi.spyOn(console,'error').mockImplementation(()=>{})
  const messages=[from('m-r2','poll5','halo',NOW)]
  conversation('c5',messages)
  replying(refused)
  await poll(NOW)
  conversation('c5',messages)
  await poll(NOW+60000)
  await poll(NOW+120000)
  expect(await sent('poll5')).toHaveLength(1)
 })
 it('gives up on a message that is refused for ten minutes',async()=>{
  vi.spyOn(console,'error').mockImplementation(()=>{})
  conversation('c6',[from('m-r3','poll6','MASUK',NOW)])
  replying(refused)
  for(const minute of [9,10,11,12])await poll(NOW+minute*60000)
  expect(graphCalls.filter(request=>request.method==='POST')).toHaveLength(2)
 })
 it('does not answer again when Meta may have sent the reply',async()=>{
  vi.spyOn(console,'error').mockImplementation(()=>{})
  for(const [i,answer] of [()=>{throw Error('timeout')},()=>new Response('')].entries()){
   conversation('c7'+i,[from('m-r4'+i,'poll7'+i,'MASUK',NOW)])
   replying(answer)
   await poll(NOW)
   await poll(NOW+60000)
   expect(graphCalls.filter(request=>request.method==='POST')).toHaveLength(i+1)
   expect(await linksOf('poll7'+i)).toHaveLength(1)
  }
 })
 it('leaves a message alone when it is not addressed to the configured account',async()=>{
  vi.spyOn(console,'error').mockImplementation(()=>{})
  conversation('c3',[from('m-wrong','poll3','MASUK',NOW)])
  await poll(NOW,{IG_ACCOUNT_ID:'2000000000000000'})
  expect(graphCalls.filter(request=>request.method==='POST')).toHaveLength(0)
  expect(await all("SELECT * FROM dm_seen WHERE mid='m-wrong'")).toHaveLength(0)
 })
 it('does not throw when Meta is down, so the rest of the cron tick runs',async()=>{
  vi.spyOn(console,'error').mockImplementation(()=>{})
  override=()=>{throw Error('down')}
  await expect(poll(NOW)).resolves.toBeUndefined()
  override=()=>Response.json({data:{}})
  await expect(poll(NOW)).resolves.toBeUndefined()
 })
})

describe('development simulator',()=>{
 const post=(body,vars)=>call('/api/dev/dm',{method:'POST',body:JSON.stringify(body)},vars)
 it('runs a pretend DM through the webhook and shows the replies, newest first',async()=>{
  expect((await post({igsid:'sim',text:'MASUK',follows:false})).status).toBe(200)
  expect((await post({igsid:'sim',text:'MASUK'})).status).toBe(200)
  const {replies}=await (await call('/api/dev/outbox?igsid=sim')).json()
  expect(replies).toHaveLength(2)
  expect(replies[0].message.attachment.payload.buttons[0].url).toContain('/masuk?t=')
  expect(JSON.stringify(replies[1])).not.toContain('/masuk?t=')
 })
 it('does not exist outside development',async()=>{
  for(const ENVIRONMENT of ['production','',undefined]){
   const vars={ENVIRONMENT}
   expect((await post({igsid:'prod',text:'MASUK'},vars)).status).toBe(404)
   expect((await call('/api/dev/outbox?igsid=sim',undefined,vars)).status).toBe(404)
   expect((await call('/__graph/v27.0/me/messages',{method:'POST',body:'{"recipient":{"id":"prod"},"message":{}}'},vars)).status).toBe(404)
   expect((await call('/__graph/v27.0/prod?fields=is_user_follow_business',undefined,vars)).status).toBe(404)
  }
  expect(await sent('prod')).toHaveLength(0)
 })
})
