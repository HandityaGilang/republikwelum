// Resident sessions: 30 days at most, 14 days idle, an opaque token in the cookie and its SHA-256 in the database.
import {fail,json} from './http.js'
import {createLink,hashToken} from './links.js'

export {newToken} from './links.js'

const COOKIE='__Host-welum'
const LIFE_MS=30*86400000
const IDLE_MS=14*86400000
const REFRESH_MS=3600000

const cookie=(value,maxAge)=>`${COOKIE}=${value}; Max-Age=${maxAge}; Path=/; Secure; HttpOnly; SameSite=Lax`
export function cookieFor(token){return cookie(token,LIFE_MS/1000)}
export function clearedCookie(){return cookie('',0)}

function cookieToken(request){
 const pair=(request.headers.get('Cookie')??'').split(';').map(part=>part.trim()).find(part=>part.startsWith(COOKIE+'='))
 return pair?pair.slice(COOKIE.length+1):null
}

const BROWSERS=[[/Instagram/,'Instagram'],[/Edg/,'Edge'],[/OPR|Opera/,'Opera'],[/Samsung/,'Samsung Internet'],
 [/Firefox|FxiOS/,'Firefox'],[/Chrome|CriOS/,'Chrome'],[/Safari/,'Safari']]
const PLATFORMS=[[/Android/,'Android'],[/iPhone/,'iPhone'],[/iPad/,'iPad'],[/Windows/,'Windows'],[/Mac/,'Mac'],[/Linux/,'Linux']]
function summary(agent){
 const name=list=>list.find(([pattern])=>pattern.test(agent??''))?.[1]
 return [name(BROWSERS),name(PLATFORMS)].filter(Boolean).join(', ')||'Peramban lain'
}

// Goes after spendStatement in the same batch. agent is the User-Agent header; only a summary of it is stored.
export function sessionStatement(db,{hash,nonce,agent,now}){
 return db.prepare(`INSERT INTO sessions (token_hash,resident_id,created_at,seen_at,agent)
  SELECT ?1,r.id,COALESCE(l.origin_at,?3),?3,?4 FROM login_links l JOIN residents r ON r.igsid=l.igsid WHERE l.used_by=?2`)
  .bind(hash,nonce,now,summary(agent))
}

// resident is the table row, igsid included: never send it to a browser whole.
export async function resolveSession(db,request,now){
 const token=cookieToken(request)
 if(!token)return null
 const row=await db.prepare(`SELECT r.*,s.id AS session_id,s.created_at AS session_created_at,s.seen_at,s.agent
  FROM sessions s JOIN residents r ON r.id=s.resident_id WHERE s.token_hash=?1`).bind(await hashToken(token)).first()
 if(!row)return null
 const {session_id:id,session_created_at:createdAt,seen_at,agent,...resident}=row
 if(now-createdAt>=LIFE_MS||now-seen_at>=IDLE_MS){
  await db.prepare('DELETE FROM sessions WHERE id=?1').bind(id).run()
  return null
 }
 let seenAt=seen_at
 if(now-seenAt>=REFRESH_MS){
  await db.prepare('UPDATE sessions SET seen_at=?2 WHERE id=?1 AND seen_at<?2').bind(id,now).run()
  seenAt=now
 }
 return {resident,session:{id,createdAt,seenAt,agent}}
}

export async function cleanupSessions(db,now){
 await db.prepare('DELETE FROM sessions WHERE created_at<=?1 OR seen_at<=?2').bind(now-LIFE_MS,now-IDLE_MS).run()
}

const gone=()=>json({ok:true},200,{'Set-Cookie':clearedCookie()})

export const routes=[
 // No auth: a browser whose session has already ended still gets its cookie cleared.
 // Open links go too: this session may have made a handoff link.
 {method:'POST',path:'/api/logout',handler:async(request,env,{now})=>{
  const token=cookieToken(request)
  if(!token)return gone()
  const hash=await hashToken(token)
  await env.DB.batch([
   env.DB.prepare(`UPDATE login_links SET used_at=?2 WHERE used_at IS NULL
    AND igsid=(SELECT r.igsid FROM sessions s JOIN residents r ON r.id=s.resident_id WHERE s.token_hash=?1)`).bind(hash,now),
   env.DB.prepare('DELETE FROM sessions WHERE token_hash=?1').bind(hash)
  ])
  return gone()
 }},
 {method:'GET',path:'/api/me/sessions',auth:'session',handler:async(request,env,{resident,session})=>{
  const {results}=await env.DB.prepare('SELECT id,agent,created_at,seen_at FROM sessions WHERE resident_id=?1 ORDER BY seen_at DESC,id DESC')
   .bind(resident.id).all()
  return json({sessions:results.map(row=>({id:row.id,agent:row.agent,createdAt:row.created_at,seenAt:row.seen_at,current:row.id===session.id}))})
 }},
 // Open links go too, or a handoff link made from a stolen session would outlive it.
 {method:'DELETE',path:'/api/me/sessions',auth:'session',handler:async(request,env,{resident,now})=>{
  await env.DB.batch([
   env.DB.prepare('UPDATE login_links SET used_at=?2 WHERE igsid=?1 AND used_at IS NULL').bind(resident.igsid,now),
   env.DB.prepare('DELETE FROM sessions WHERE resident_id=?1').bind(resident.id)
  ])
  return gone()
 }},
 // Open links go with it: the ended session may have made a handoff link.
 {method:'DELETE',path:'/api/me/sessions/:id',auth:'session',handler:async(request,env,{params,resident,session,now})=>{
  const [,{meta}]=await env.DB.batch([
   env.DB.prepare(`UPDATE login_links SET used_at=?3 WHERE igsid=?4 AND used_at IS NULL
    AND EXISTS (SELECT 1 FROM sessions WHERE id=?1 AND resident_id=?2)`).bind(params.id,resident.id,now,resident.igsid),
   env.DB.prepare('DELETE FROM sessions WHERE id=?1 AND resident_id=?2').bind(params.id,resident.id)
  ])
  if(meta.changes===0)fail(404,'not_found')
  return params.id===String(session.id)?gone():json({ok:true})
 }},
 {method:'POST',path:'/api/me/handoff',auth:'session',handler:async(request,env,{resident,session,now})=>{
  const link=await createLink(env.DB,{igsid:resident.igsid,residentId:resident.id,originAt:session.createdAt,now})
  if(link.limited)fail(429,'slow_down')
  return json({url:env.PUBLIC_ORIGIN+'/masuk?t='+link.token})
 }}
]
