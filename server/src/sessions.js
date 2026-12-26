// Resident sessions: 30 days at most, 14 days idle, an opaque token in the cookie and its SHA-256 in the database.
import {hashToken} from './links.js'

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
  SELECT ?1,r.id,?3,?3,?4 FROM login_links l JOIN residents r ON r.igsid=l.igsid WHERE l.used_by=?2`)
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

export const routes=[]
