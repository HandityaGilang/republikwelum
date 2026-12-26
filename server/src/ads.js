// Brand placements: what is on show now, event intake, creative files and the roll-up.
// Counting rules: spec S8.3.
import {fail,json,readJson} from './http.js'

const KINDS=['rendered','viewable','unmeasured','click','played','completed','muted']
const BOT=/bot|crawler|spider|headless|curl|python-requests/i
const WIB_MS=7*3600000
const MINUTE_MS=60000
const DAY_MS=86400000
const KEPT_DAYS=90
const MAX_EVENTS=50
const POSTS_PER_MINUTE=60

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

async function overLimit(db,session,now){
 const row=await db.prepare(`INSERT INTO rate (key,bucket,n) VALUES (?1,?2,1)
  ON CONFLICT (key,bucket) DO UPDATE SET n=n+1 RETURNING n`).bind('ads:'+session,Math.floor(now/MINUTE_MS)).first()
 return row.n>POSTS_PER_MINUTE
}

async function receive(request,env,{now}){
 if(BOT.test(request.headers.get('User-Agent')??''))return json({accepted:0})
 const body=await readJson(request)
 const session=body?.session
 if(typeof session!=='string'||session.length<16||session.length>64)fail(422,'bad_session')
 if(!Array.isArray(body.events))fail(422,'bad_events')
 if(body.events.length>MAX_EVENTS)fail(422,'too_many')
 if(await overLimit(env.DB,session,now))return json({accepted:0})

 const active=new Set((await activePlacements(env.DB,now)).map(p=>p.id))
 const events=body.events.filter(e=>active.has(e?.p)&&KINDS.includes(e.k))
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

// Both file routes answer through this; the caller decides who may see the row.
export function serveFile(row,cacheControl){
 if(!row)fail(404,'not_found')
 return new Response(new Uint8Array(row.bytes),{headers:{
  'Content-Type':row.mime,'Cache-Control':cacheControl,'X-Content-Type-Options':'nosniff'
 }})
}

// Public only once a creative that uses the file is approved; approval is never withdrawn.
async function file(request,env,{params}){
 const row=await env.DB.prepare(`SELECT mime,bytes FROM creative_files f WHERE id=?1
  AND EXISTS (SELECT 1 FROM creatives WHERE file_id=f.id AND approved_at IS NOT NULL)`).bind(params.id).first()
 return serveFile(row,'public, max-age=31536000, immutable')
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
  db.prepare("DELETE FROM rate WHERE key LIKE 'ads:%' AND bucket<?1").bind(Math.floor(now/MINUTE_MS))
 ])
}
