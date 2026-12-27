// Brand placements: what is on show now, event intake, creative files and the roll-up.
// Counting rules: spec S8.3.
import {fail,json,readJson} from './http.js'
import {hashToken} from './links.js'

const KINDS=['rendered','viewable','unmeasured','click','played','completed','muted']
const BOT=/bot|crawler|spider|headless|curl|python-requests/i
const WIB_MS=7*3600000
const MINUTE_MS=60000
const HOUR_MS=3600000
const DAY_MS=86400000
const KEPT_DAYS=90
const MAX_EVENTS=50
const POSTS_PER_MINUTE=60
// A page invents its own session, so the address bounds a loop. Carriers put many phones behind one IPv4:
// room for a new page every minute, all hour, and for each of those 60 pages posting every 15 s with spare.
export const NEW_SESSIONS_PER_HOUR=60
export const ADDRESS_POSTS_PER_MINUTE=300

export function wibDay(ms){return new Date(ms+WIB_MS).toISOString().slice(0,10)}
// The same day as wibDay, computed by the database from ad_events.at.
export const SQL_DAY=`date((at+${WIB_MS})/1000,'unixepoch')`

export async function activePlacements(db,now){
 const {results}=await db.prepare(`SELECT p.id,p.slot,r.kind,r.brand,r.headline,r.body,r.click_url AS clickUrl,
  '/ads/file/'||r.file_id AS file,r.color_a AS colorA,r.color_b AS colorB
  FROM placements p JOIN campaigns c ON c.id=p.campaign_id JOIN creatives r ON r.id=p.creative_id
  WHERE p.starts_at<=?1 AND p.ends_at>?1 AND c.status='active' AND c.starts_at<=?1 AND c.ends_at>?1
  AND r.approved_at IS NOT NULL ORDER BY p.id`).bind(now).all()
 return results
}

// Adds one and gives the new count. Hourly keys must not start with 'ads:' or 'ads-post:' (see rollup).
async function count(db,key,bucket){
 return (await db.prepare(`INSERT INTO rate (key,bucket,n) VALUES (?1,?2,1)
  ON CONFLICT (key,bucket) DO UPDATE SET n=n+1 RETURNING n`).bind(key,bucket).first()).n
}

// One IPv6 customer holds a whole /64, so its first four groups are the address that counts.
function network(ip){
 if(!ip.includes(':'))return ip
 if(ip.includes('.'))return ip.slice(ip.lastIndexOf(':')+1) // IPv4 written as IPv6: the IPv4 address is the visitor.
 const [head,tail]=ip.split('::').map(part=>part.split(':').filter(Boolean))
 const groups=tail?[...head,...Array(Math.max(0,8-head.length-tail.length)).fill('0'),...tail]:head
 return groups.slice(0,4).join(':')
}

// A page is new until one of its events is stored for a placement now on show.
const known=async(db,session,active)=>await db.prepare(`SELECT 1 FROM ad_events
 WHERE session=?1 AND placement_id IN (SELECT value FROM json_each(?2))`).bind(session,JSON.stringify([...active])).first()!==null

async function receive(request,env,{now}){
 if(BOT.test(request.headers.get('User-Agent')??''))return json({accepted:0})
 const body=await readJson(request)
 const session=body?.session
 if(typeof session!=='string'||session.length<16||session.length>64)fail(422,'bad_session')
 if(!Array.isArray(body.events))fail(422,'bad_events')
 if(body.events.length>MAX_EVENTS)fail(422,'too_many')
 // The address goes first: past its limit nothing is written for the session either.
 const address=await hashToken(network(request.headers.get('CF-Connecting-IP')??'local'))
 const minute=Math.floor(now/MINUTE_MS)
 if(await count(env.DB,'ads-post:'+address,minute)>ADDRESS_POSTS_PER_MINUTE)fail(429,'slow_down')
 if(await count(env.DB,'ads:'+session,minute)>POSTS_PER_MINUTE)return json({accepted:0})

 const active=new Set((await activePlacements(env.DB,now)).map(p=>p.id))
 const events=body.events.filter(e=>active.has(e?.p)&&KINDS.includes(e.k))
 if(events.length&&!await known(env.DB,session,active)
  &&await count(env.DB,'ads-new:'+address,Math.floor(now/HOUR_MS))>NEW_SESSIONS_PER_HOUR)fail(429,'slow_down')
 const insert=env.DB.prepare('INSERT INTO ad_events (at,placement_id,session,kind) VALUES (?1,?2,?3,?4) ON CONFLICT DO NOTHING')
 // A viewable carries its rendered's time, so the pair never splits across two WIB days.
 const viewable=env.DB.prepare(`INSERT INTO ad_events (at,placement_id,session,kind)
  SELECT at,placement_id,session,'viewable' FROM ad_events WHERE placement_id=?1 AND session=?2 AND kind='rendered'
  ON CONFLICT DO NOTHING`)
 // One impression per placement and session: rendered replaces unmeasured, whichever came first.
 const unmeasured=env.DB.prepare(`INSERT INTO ad_events (at,placement_id,session,kind) SELECT ?1,?2,?3,'unmeasured'
  WHERE NOT EXISTS (SELECT 1 FROM ad_events WHERE placement_id=?2 AND session=?3 AND kind='rendered') ON CONFLICT DO NOTHING`)
 const supersede=env.DB.prepare("DELETE FROM ad_events WHERE placement_id=?1 AND session=?2 AND kind='unmeasured'")
 const statements=[],counted=[]
 for(const {p,k} of events){
  if(k==='viewable')statements.push(insert.bind(now,p,session,'rendered'))
  counted.push(statements.length)
  statements.push(k==='viewable'?viewable.bind(p,session):k==='unmeasured'?unmeasured.bind(now,p,session):insert.bind(now,p,session,k))
  if(k==='rendered'||k==='viewable')statements.push(supersede.bind(p,session))
 }
 const results=statements.length?await env.DB.batch(statements):[]
 return json({accepted:counted.filter(i=>results[i].meta.changes>0).length})
}

// One byte range (RFC 9110 s14). null: send the whole file. An empty object: nothing satisfies it.
function byteRange(header,size){
 const [,first,last]=/^bytes=(\d*)-(\d*)$/i.exec(header??'')??[]
 if(!first&&!last)return null
 if(!first)return Number(last)?{start:Math.max(size-Number(last),0),end:size-1}:{}
 if(last&&Number(last)<Number(first))return null
 if(Number(first)>=size)return {}
 return {start:Number(first),end:last?Math.min(Number(last),size-1):size-1}
}

// Both file routes answer through this; the caller decides who may see the row. iOS Safari plays
// audio only from a server that answers byte ranges.
export function serveFile(row,request,cacheControl){
 if(!row)fail(404,'not_found')
 const bytes=new Uint8Array(row.bytes),range=byteRange(request.headers.get('Range'),bytes.length)
 const headers={'Content-Type':row.mime,'Cache-Control':cacheControl,'X-Content-Type-Options':'nosniff','Accept-Ranges':'bytes'}
 if(!range)return new Response(bytes,{headers})
 if(range.start===undefined)return new Response(null,{status:416,headers:{'Accept-Ranges':'bytes','Content-Range':'bytes */'+bytes.length}})
 headers['Content-Range']=`bytes ${range.start}-${range.end}/${bytes.length}`
 return new Response(bytes.slice(range.start,range.end+1),{status:206,headers})
}

// Public only once a creative that uses the file is approved; approval is never withdrawn.
async function file(request,env,{params}){
 const row=await env.DB.prepare(`SELECT mime,bytes FROM creative_files f WHERE id=?1
  AND EXISTS (SELECT 1 FROM creatives WHERE file_id=f.id AND approved_at IS NOT NULL)`).bind(params.id).first()
 return serveFile(row,request,'public, max-age=31536000, immutable')
}

export const routes=[
 {method:'POST',path:'/api/ads/events',handler:receive},
 {method:'GET',path:'/ads/file/:id',handler:file}
]

// Whole WIB days only, so a session is never counted in both ad_daily and ad_events.
// The batch is one transaction: no reader sees an event in both places or in neither.
export async function rollup(db,now){
 const cutoff=Math.floor((now-KEPT_DAYS*DAY_MS+WIB_MS)/DAY_MS)*DAY_MS-WIB_MS
 const add=select=>db.prepare(`INSERT INTO ad_daily (day,placement_id,kind,n) ${select}
  ON CONFLICT (day,placement_id,kind) DO UPDATE SET n=n+excluded.n`).bind(cutoff)
 await db.batch([
  add(`SELECT ${SQL_DAY},placement_id,kind,COUNT(*) FROM ad_events WHERE at<?1 GROUP BY 1,2,3`),
  add(`SELECT ${SQL_DAY},placement_id,'sessions',COUNT(DISTINCT session) FROM ad_events WHERE at<?1 GROUP BY 1,2`),
  db.prepare('DELETE FROM ad_events WHERE at<?1').bind(cutoff),
  db.prepare("DELETE FROM rate WHERE (key LIKE 'ads:%' OR key LIKE 'ads-post:%') AND bucket<?1").bind(Math.floor(now/MINUTE_MS)),
  db.prepare("DELETE FROM rate WHERE key LIKE 'ads-new:%' AND bucket<?1").bind(Math.floor(now/HOUR_MS))
 ])
}
