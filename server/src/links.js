// Login links: 10 minutes, single use, one live link per sender. Only a token's SHA-256 is ever bound to SQL.
import {createHash} from 'node:crypto'

export const LINK_MS=600000
const CAP=5
const CAP_MS=3600000
const KEEP_MS=86400000

export const routes=[]

// Synchronous, because spendStatement has to hand db.batch() a statement and not a promise.
const sha256=token=>createHash('sha256').update(String(token)).digest('hex')
export async function hashToken(token){return sha256(token)}

export async function newToken(){
 const token=Array.from(crypto.getRandomValues(new Uint8Array(32)),byte=>byte.toString(16).padStart(2,'0')).join('')
 return {token,hash:sha256(token)}
}

// A cancelled link has used_at set and used_by NULL. Its expiry is left alone: a request whose clock was
// read just before the cancellation would still pass a shortened one.
// A handoff link (residentId set) carries originAt, the login time of the session that made it, so the
// session it opens keeps the same 30-day limit. DM links and handoff links are capped apart: a session
// holder cannot use up the owner's DM links.
export async function createLink(db,{igsid,residentId=null,originAt=null,now}){
 const {token,hash}=await newToken()
 const expiresAt=now+LINK_MS
 const [created]=await db.batch([
  db.prepare(`INSERT INTO login_links (token_hash,igsid,resident_id,created_at,expires_at,origin_at)
   SELECT ?1,?2,?3,?4,?5,?8 WHERE (SELECT COUNT(*) FROM login_links
    WHERE igsid=?2 AND created_at>?6 AND (resident_id IS NULL)=(?3 IS NULL))<?7`)
   .bind(hash,igsid,residentId,now,expiresAt,now-CAP_MS,CAP,originAt),
  db.prepare(`UPDATE login_links SET used_at=?3 WHERE igsid=?2 AND used_at IS NULL AND token_hash<>?1
   AND EXISTS (SELECT 1 FROM login_links WHERE token_hash=?1)`).bind(hash,igsid,now)
 ])
 return created.meta.changes===1?{token,expiresAt}:{limited:true}
}

// residentId is who the sender is now, not who they were when the link was made.
export async function peekLink(db,token,now){
 return db.prepare(`SELECT l.igsid,r.id AS residentId FROM login_links l LEFT JOIN residents r ON r.igsid=l.igsid
  WHERE l.token_hash=?1 AND l.used_at IS NULL AND l.expires_at>?2`).bind(sha256(token),now).first()
}

// The nonce must be fresh and random for every request: later statements of the batch act on it alone.
export function spendStatement(db,token,nonce,now){
 return db.prepare(`UPDATE login_links SET used_at=?3,used_by=?2
  WHERE token_hash=?1 AND used_at IS NULL AND expires_at>?3`).bind(sha256(token),nonce,now)
}

export async function wasSpent(db,nonce){
 return await db.prepare('SELECT 1 FROM login_links WHERE used_by=?1').bind(nonce).first()!==null
}

export async function cleanupLinks(db,now){
 await db.prepare('DELETE FROM login_links WHERE created_at<?1').bind(now-KEEP_MS).run()
}
