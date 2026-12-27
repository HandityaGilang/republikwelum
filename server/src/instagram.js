// The Instagram DM bot. Two intake paths (webhook, polling) feed handleMessage, which claims each
// message id in dm_seen before it answers. Meta's request shapes: docs/research/instagram-platform.md.
// Nothing Meta says about a sender (username, follow status) is stored or logged.
import {createHmac,timingSafeEqual,createHash} from 'node:crypto'
import {json,fail,readBody,readJson} from './http.js'
import {createLink,hashToken} from './links.js'
import {COPY,BUTTON_TITLE} from './bot-copy.js'

const VERSION='v27.0'
const HOUR_MS=3600000
const WINDOW_MS=24*HOUR_MS
// Graph calls per cron tick, replies included, so that one tick stays small.
const POLL_CALLS=40
// How long polling keeps answering a message whose reply Meta refuses. Short, so that a sender who can
// never be answered does not use up those calls all day.
const RETRY_MS=600000
// Meta keeps a refreshed token for 60 days and refreshes none younger than a day. Half its life leaves
// 30 daily retries before the bot would go silent.
const TOKEN_TRY_MS=WINDOW_MS
const TOKEN_LEFT_MS=30*WINDOW_MS
// Meta sends at most 1000 updates in one call, each with at most 1000 bytes of text.
const WEBHOOK_BYTES=4*1024*1024
const WEBHOOK_PATH='/webhooks/instagram'

const sha256=text=>createHash('sha256').update(String(text)).digest()

// The claim is one statement, so two deliveries of one message cannot both win it.
async function claim(db,mid,now){
 const result=await db.prepare('INSERT OR IGNORE INTO dm_seen (mid,seen_at) VALUES (?1,?2)').bind(mid,now).run()
 return result.meta.changes===1
}
const release=(db,mid)=>db.prepare('DELETE FROM dm_seen WHERE mid=?1').bind(mid).run()
const seen=async(db,mid)=>await db.prepare('SELECT 1 FROM dm_seen WHERE mid=?1').bind(mid).first()!==null

const seedHash=env=>sha256(env.IG_ACCESS_TOKEN).toString('hex')

// The refreshed token, or the secret itself until there is one. A changed secret matches no row, so it wins.
async function currentToken(env){
 const row=await env.DB.prepare('SELECT token FROM ig_token WHERE seed_hash=?1').bind(seedHash(env)).first()
 return row?.token??env.IG_ACCESS_TOKEN
}

// Returns the response body. After logging: null when Meta refused, undefined when nobody can tell whether
// it acted. Neither addresses nor bodies are logged: they hold ids and the token.
async function request(what,url,init){
 try{
  const response=await fetch(url,{...init,signal:AbortSignal.timeout(10000)})
  const body=await response.json().catch(()=>null)
  if(response.ok&&body)return body
  console.error('instagram '+what+' failed',response.status,body?.error?.code)
  return response.ok?undefined:null
 }catch(error){
  console.error('instagram '+what+' failed',error.name)
 }
}

async function graph(env,what,path,init={}){
 const headers={...init.headers,Authorization:'Bearer '+await currentToken(env)}
 return request(what,env.IG_GRAPH_BASE+'/'+VERSION+path,{...init,headers})
}

// Run by cron. The secret's own age is unknown, so it is due one day after it is first seen.
export async function refreshToken(env,now){
 if(!env.IG_ACCESS_TOKEN)return
 const seed=seedHash(env)
 // tried_at moves before the call, so overlapping runs ask once and a failure waits a day.
 const [,{results}]=await env.DB.batch([
  env.DB.prepare(`INSERT INTO ig_token (id,token,seed_hash,tried_at) VALUES (1,?1,?2,?3)
   ON CONFLICT (id) DO UPDATE SET token=?1,seed_hash=?2,refreshed_at=NULL,expires_at=NULL,tried_at=?3 WHERE seed_hash<>?2`)
   .bind(env.IG_ACCESS_TOKEN,seed,now),
  env.DB.prepare(`UPDATE ig_token SET tried_at=?1 WHERE tried_at<=?2 AND (expires_at IS NULL OR expires_at<=?3) RETURNING token`)
   .bind(now,now-TOKEN_TRY_MS,now+TOKEN_LEFT_MS)
 ])
 if(!results.length)return
 // Meta documents the token as a query value here, and no version in the path.
 const body=await request('token refresh',env.IG_GRAPH_BASE+'/refresh_access_token?'+
  new URLSearchParams({grant_type:'ig_refresh_token',access_token:results[0].token}))
 if(!body)return
 const {access_token:token,expires_in:seconds}=body
 if(typeof token!=='string'||!token)return console.error('instagram token refresh gave no token')
 await env.DB.prepare('UPDATE ig_token SET token=?1,refreshed_at=?2,expires_at=?3 WHERE seed_hash=?4')
  .bind(token,now,seconds>0?now+seconds*1000:null,seed).run()
}

// False only when Meta answered with an error status: the sender got nothing.
async function send(env,igsid,message){
 return await graph(env,'send','/me/messages',{method:'POST',headers:{'Content-Type':'application/json'},
  body:JSON.stringify({recipient:{id:igsid},message})})!==null
}

// Meta failing to answer must not lock people out.
async function follows(env,igsid){
 const profile=await graph(env,'profile','/'+encodeURIComponent(igsid)+'?fields=is_user_follow_business')
 if(typeof profile?.is_user_follow_business==='boolean')return profile.is_user_follow_business
 console.warn('instagram follow status unknown, sender allowed')
 return true
}

// One help reply per sender per hour; n holds the time it was sent. The key is hashed so that
// rate never holds an Instagram id.
const helpKey=igsid=>'help:'+sha256(igsid).toString('hex')
async function mayHelp(db,igsid,now){
 const result=await db.prepare(`INSERT OR IGNORE INTO rate (key,bucket,n)
  SELECT ?1,?2,?3 WHERE NOT EXISTS (SELECT 1 FROM rate WHERE key=?1 AND n>?4)`)
  .bind(helpKey(igsid),Math.floor(now/HOUR_MS),now,now-HOUR_MS).run()
 return result.meta.changes===1
}

// 'unsent' when Meta refused the reply. What the reply used up is then given back: the hour's help, the link.
async function answer(env,{igsid,text,now}){
 if(text.trim().toUpperCase()!=='MASUK'){
  if(!await mayHelp(env.DB,igsid,now)||await send(env,igsid,{text:COPY.help()}))return 'help'
  await env.DB.prepare('DELETE FROM rate WHERE key=?1').bind(helpKey(igsid)).run()
  return 'unsent'
 }
 const required=env.FOLLOW_REQUIRED!=='0'
 if(required&&!await follows(env,igsid))return await send(env,igsid,{text:COPY.followFirst()})?'follow_first':'unsent'
 const link=await createLink(env.DB,{igsid,now})
 if(link.limited)return await send(env,igsid,{text:COPY.limited()})?'limited':'unsent'
 const delivered=await send(env,igsid,{attachment:{type:'template',payload:{template_type:'button',text:COPY.link({invite:!required}),
  buttons:[{type:'web_url',url:env.PUBLIC_ORIGIN+'/masuk?t='+link.token,title:BUTTON_TITLE}]}}})
 if(delivered)return 'link'
 await env.DB.prepare('DELETE FROM login_links WHERE token_hash=?1').bind(await hashToken(link.token)).run()
 return 'unsent'
}

export async function handleMessage(env,{igsid,mid,text,now}){
 if(!await claim(env.DB,mid,now))return 'duplicate'
 try{return await answer(env,{igsid,text,now})}
 catch(error){
  // Released so that a redelivery can still be answered.
  await release(env.DB,mid)
  throw error
 }
}

// Meta allows a reply for 24 hours; an older message is only marked as handled.
async function intake(env,{at,...message}){
 if(message.now-at>=WINDOW_MS)await claim(env.DB,message.mid,message.now)
 else return handleMessage(env,message)
}

function verify(request,env,{url}){
 const token=url.searchParams.get('hub.verify_token')
 if(!env.IG_VERIFY_TOKEN||url.searchParams.get('hub.mode')!=='subscribe'||token===null
  ||!timingSafeEqual(sha256(token),sha256(env.IG_VERIFY_TOKEN)))fail(403,'bad_verify_token')
 return new Response(url.searchParams.get('hub.challenge')??'',{headers:{'Content-Type':'text/plain; charset=utf-8'}})
}

const signatureOf=(raw,secret)=>'sha256='+createHmac('sha256',secret).update(raw).digest('hex')

function signed(raw,header,secret){
 if(!secret||!header)return false
 const given=Buffer.from(header),expected=Buffer.from(signatureOf(raw,secret))
 return given.length===expected.length&&timingSafeEqual(given,expected)
}

async function receive(request,env,{now}){
 const raw=Buffer.from(await readBody(request,WEBHOOK_BYTES))
 if(!signed(raw,request.headers.get('X-Hub-Signature-256'),env.IG_APP_SECRET))fail(401,'bad_signature')
 // One intake path at a time. Nothing confirms that the webhook's mid equals the polled message id, and
 // answering a message on both paths would send a second link that cancels the first.
 if(env.IG_POLL==='1')return new Response('EVENT_RECEIVED')
 let body
 try{body=JSON.parse(raw.toString('utf8'))}catch{fail(400,'bad_json')}
 for(const entry of body?.entry??[])for(const event of entry.messaging??[]){
  const message=event.message,igsid=event.sender?.id
  // Reactions and read receipts carry no message; attachments alone carry no text.
  if(!igsid||!message?.mid||typeof message.text!=='string')continue
  if(message.is_echo||message.is_self||message.is_deleted||igsid===env.IG_ACCOUNT_ID)continue
  await intake(env,{igsid,mid:message.mid,text:message.text,at:event.timestamp,now})
 }
 return new Response('EVENT_RECEIVED')
}

// The docs show both Unix times and ISO 8601 strings.
function millis(value){
 const number=Number(value)
 if(!Number.isFinite(number))return Date.parse(value)
 return number<1e12?number*1000:number
}

async function poll(env,now){
 // Without it the account's own messages cannot be told apart, and the bot would answer itself.
 const account=env.IG_ACCOUNT_ID
 if(!account)return console.error('instagram poll needs IG_ACCOUNT_ID')
 let calls=0
 const get=(what,path)=>{calls++;return graph(env,what,path)}
 const list=await get('conversations','/me/conversations?platform=instagram')
 for(const conversation of list?.data??[]){
  if(now-millis(conversation.updated_time)>=WINDOW_MS)continue
  // An unchanged conversation that was handled in full costs no further call.
  const marker='conversation:'+conversation.id+':'+conversation.updated_time
  if(await seen(env.DB,marker))continue
  if(calls>=POLL_CALLS)return
  const detail=await get('messages','/'+encodeURIComponent(conversation.id)+'?fields=messages')
  if(!detail)continue
  let complete=true
  // Meta gives details for the 20 newest messages only.
  const recent=(detail.messages?.data??[]).slice(0,20).filter(item=>!(now-millis(item.created_time)>=WINDOW_MS))
  for(const item of recent.reverse()){
   if(await seen(env.DB,item.id))continue
   // Room for the read, the follow question and the reply: a claimed message must not lose its reply.
   if(calls+3>POLL_CALLS)return
   const message=await get('message','/'+encodeURIComponent(item.id)+'?fields=id,created_time,from,to,message')
   if(!message){complete=false;continue}
   const from=message.from?.id
   if(from===account||!message.message)await claim(env.DB,item.id,now)
   else if(from&&message.to?.data?.some(to=>to.id===account)){
    calls+=2
    const at=millis(message.created_time)
    // The next pass answers it: unlike the webhook, polling sees the message again.
    if(await intake(env,{igsid:from,mid:item.id,text:message.message,at,now})==='unsent'&&now-at<RETRY_MS){
     await release(env.DB,item.id)
     complete=false
    }
   }else{
    // Not claimed: a wrong IG_ACCOUNT_ID must not mark messages the webhook still has to answer.
    complete=false
    console.error('instagram poll: message not addressed to IG_ACCOUNT_ID')
   }
  }
  if(complete)await claim(env.DB,marker,now)
 }
}

// Messages older than Meta's 24-hour window are never answered, so their records can go after two days.
export async function cleanupDms(db,now){
 await db.batch([
  db.prepare('DELETE FROM dm_seen WHERE seen_at<?1').bind(now-2*WINDOW_MS),
  db.prepare("DELETE FROM rate WHERE key LIKE 'help:%' AND n<?1").bind(now-HOUR_MS)
 ])
}

// Never throws: cleanup runs after this in the same cron tick.
export async function pollConversations(env,now){
 if(env.IG_POLL!=='1')return
 try{await poll(env,now)}
 catch(error){console.error('instagram poll failed',error.name)}
}

// Development only. The pretend sender's follow answer stays in memory: no table holds it.
const pretendFollows=new Map()

async function pretendDm(request,env,ctx){
 const {igsid,text,follows=true}=await readJson(request)
 if(typeof igsid!=='string'||!igsid||typeof text!=='string')fail(400,'bad_request')
 pretendFollows.set(igsid,follows!==false)
 const raw=JSON.stringify({object:'instagram',entry:[{id:env.IG_ACCOUNT_ID,time:ctx.now,messaging:[
  {sender:{id:igsid},recipient:{id:env.IG_ACCOUNT_ID},timestamp:ctx.now,message:{mid:'dev.'+crypto.randomUUID(),text}}]}]})
 const headers={'Content-Type':'application/json'}
 if(env.IG_APP_SECRET)headers['X-Hub-Signature-256']=signatureOf(raw,env.IG_APP_SECRET)
 await receive(new Request(new URL(WEBHOOK_PATH,ctx.url),{method:'POST',headers,body:raw}),env,ctx)
 return json({ok:true})
}

async function outbox(request,env,{url}){
 const {results}=await env.DB.prepare('SELECT payload,at FROM dev_outbox WHERE igsid=?1 ORDER BY id DESC')
  .bind(url.searchParams.get('igsid')??'').all()
 return json({replies:results.map(row=>({at:row.at,message:JSON.parse(row.payload)}))})
}

// Stands in for graph.instagram.com. IG_GRAPH_BASE points here in tests and local runs.
async function standIn(request,env,{url,now}){
 if(request.method==='GET'&&url.pathname==='/__graph/refresh_access_token')
  return json({access_token:'dev.'+crypto.randomUUID(),token_type:'bearer',expires_in:60*86400})
 const path=url.pathname.split('/').slice(3).join('/')
 if(request.method==='POST'&&path==='me/messages'){
  const {recipient,message}=await readJson(request)
  await env.DB.prepare('INSERT INTO dev_outbox (igsid,payload,at) VALUES (?1,?2,?3)')
   .bind(recipient.id,JSON.stringify(message),now).run()
  return json({recipient_id:recipient.id,message_id:'dev.'+crypto.randomUUID()})
 }
 if(request.method==='GET'&&path==='me/conversations')return json({data:[]})
 if(request.method==='GET'&&url.searchParams.get('fields')==='is_user_follow_business')
  return json({is_user_follow_business:pretendFollows.get(decodeURIComponent(path))??true})
 fail(404,'not_found')
}

export const routes=[
 {method:'GET',path:WEBHOOK_PATH,handler:verify},
 {method:'POST',path:WEBHOOK_PATH,handler:receive},
 {method:'POST',path:'/api/dev/dm',auth:'dev',handler:pretendDm},
 {method:'GET',path:'/api/dev/outbox',auth:'dev',handler:outbox},
 {method:'GET',path:'/__graph/*',auth:'dev',handler:standIn},
 {method:'POST',path:'/__graph/*',auth:'dev',handler:standIn}
]
