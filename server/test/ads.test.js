import {env} from 'cloudflare:workers'
import {createExecutionContext} from 'cloudflare:test'
import {describe,it,expect,beforeEach} from 'vitest'
import worker from '../src/index.js'
import {routes,activePlacements,rollup,wibDay,NEW_SESSIONS_PER_HOUR,ADDRESS_POSTS_PER_MINUTE} from '../src/ads.js'

const NOW=Date.parse('2027-03-10T05:00:00Z')
const DAY=86400000
const run=(sql,...values)=>env.DB.prepare(sql).bind(...values).run()
const rows=async sql=>(await env.DB.prepare(sql).all()).results

// Campaign 1 is active; 2 is draft, 3 paused, 4 active but not yet started. Placement n belongs to
// campaign n; placement 5 is on campaign 1 but its own dates are over.
beforeEach(async()=>{
 for(const table of ['ad_events','ad_daily','placements','creatives','creative_files','campaigns','advertisers','rate'])await run('DELETE FROM '+table)
 await run("INSERT INTO advertisers (id,name,created_at) VALUES (1,'Toko Contoh',0)")
 await run("INSERT INTO creative_files (id,mime,bytes) VALUES (1,'image/png',x'89504e47')")
 const campaign=(id,status,from)=>run("INSERT INTO campaigns (id,advertiser_id,name,starts_at,ends_at,status,report_token,created_at) VALUES (?1,1,'c',?3,?4,?2,'t'||?1,0)",id,status,from,NOW+DAY)
 await campaign(1,'active',0)
 await campaign(2,'draft',0)
 await campaign(3,'paused',0)
 await campaign(4,'active',NOW+1000)
 for(let id=1;id<=4;id++)await run("INSERT INTO creatives (id,campaign_id,kind,brand,headline,body,click_url,color_a,color_b,file_id,approved_at) VALUES (?1,?1,'billboard','Merek Contoh','Judul','Isi','https://contoh.invalid/','#112233','#445566',1,1)",id)
 const place=(id,campaignId,slot,from,to)=>run('INSERT INTO placements (id,campaign_id,creative_id,slot,starts_at,ends_at) VALUES (?1,?2,?2,?3,?4,?5)',id,campaignId,slot,from,to)
 await place(1,1,'billboard-1',0,NOW+DAY)
 await place(2,2,'billboard-2',0,NOW+DAY)
 await place(3,3,'billboard-3',0,NOW+DAY)
 await place(4,4,'billboard-4',0,NOW+DAY)
 await place(5,1,'radio-break',0,NOW)
})

const SESSION='sesi-halaman-000001'
const route=(method,path)=>routes.find(r=>r.method===method&&r.path===path)
async function post(events,{session=SESSION,now=NOW,agent='Mozilla/5.0',ip='192.0.2.1',body}={}){
 const request=new Request(env.PUBLIC_ORIGIN+'/api/ads/events',{method:'POST',headers:{'User-Agent':agent,'CF-Connecting-IP':ip},body:body??JSON.stringify({session,events})})
 const response=await route('POST','/api/ads/events').handler(request,env,{now})
 return response.json()
}
const stored=()=>rows('SELECT placement_id AS p, kind FROM ad_events ORDER BY placement_id, kind')

describe('active placements',()=>{
 it('keeps every figure and never reuses an id when migration 0004 rebuilds the table',async()=>{
  await post([{p:1,k:'rendered'},{p:1,k:'viewable'}])
  await run("INSERT INTO ad_daily (day,placement_id,kind,n) VALUES ('2027-03-09',1,'rendered',7)")
  const tables=()=>Promise.all(['placements','ad_events','ad_daily'].map(t=>rows('SELECT * FROM '+t+' ORDER BY 1,2,3')))
  const before=await tables()
  const rebuild=env.TEST_MIGRATIONS.find(m=>m.name.startsWith('0004')).queries.filter(q=>!q.includes('ig_token'))
  await env.DB.batch(rebuild.map(q=>env.DB.prepare(q)))
  expect(await tables()).toEqual(before)
  expect(before[1]).toHaveLength(2)
  await run('DELETE FROM placements WHERE id=5')
  await run("INSERT INTO placements (campaign_id,creative_id,slot,starts_at,ends_at) VALUES (1,1,'venue-warteg',0,?1)",NOW)
  expect((await rows('SELECT MAX(id) AS id FROM placements'))[0].id).toBe(6)
  await expect(run("INSERT INTO placements (campaign_id,creative_id,slot,starts_at,ends_at) VALUES (1,1,'billboard-1',0,?1)",NOW)).rejects.toThrow(/slot_taken/)
 })
 it('holds only placements inside their dates on a running campaign',async()=>{
  expect(await activePlacements(env.DB,NOW)).toEqual([{id:1,slot:'billboard-1',kind:'billboard',brand:'Merek Contoh',headline:'Judul',body:'Isi',clickUrl:'https://contoh.invalid/',file:'/ads/file/1',colorA:'#112233',colorB:'#445566'}])
 })
 it('serves the creative file as stored, cacheable for ever',async()=>{
  const response=await worker.fetch(new Request(env.PUBLIC_ORIGIN+'/ads/file/1'),env,createExecutionContext())
  expect(response.status).toBe(200)
  expect(response.headers.get('Content-Type')).toBe('image/png')
  expect(response.headers.get('X-Content-Type-Options')).toBe('nosniff')
  expect(response.headers.get('Cache-Control')).toBe('public, max-age=31536000, immutable')
  expect([...new Uint8Array(await response.arrayBuffer())]).toEqual([0x89,0x50,0x4e,0x47])
  const missing=await worker.fetch(new Request(env.PUBLIC_ORIGIN+'/ads/file/99'),env,createExecutionContext())
  expect(missing.status).toBe(404)
 })
 it('answers one byte range with exactly those bytes, and 416 past the end',async()=>{
  const get=async range=>{
   const response=await worker.fetch(new Request(env.PUBLIC_ORIGIN+'/ads/file/1',{headers:{Range:range}}),env,createExecutionContext())
   return {status:response.status,range:response.headers.get('Content-Range'),bytes:[...new Uint8Array(await response.arrayBuffer())]}
  }
  expect(await get('bytes=0-1')).toEqual({status:206,range:'bytes 0-1/4',bytes:[0x89,0x50]})
  expect(await get('bytes=2-')).toEqual({status:206,range:'bytes 2-3/4',bytes:[0x4e,0x47]})
  expect(await get('bytes=-2')).toEqual({status:206,range:'bytes 2-3/4',bytes:[0x4e,0x47]})
  expect(await get('bytes=4-')).toMatchObject({status:416,range:'bytes */4'})
  expect(await get('bytes=0-0,2-2')).toEqual({status:200,range:null,bytes:[0x89,0x50,0x4e,0x47]})
 })
})

describe('event intake',()=>{
 it('stores a repeated (placement, session, kind) once, without error',async()=>{
  expect(await post([{p:1,k:'rendered'},{p:1,k:'viewable'},{p:1,k:'viewable'}])).toEqual({accepted:2})
  expect(await post([{p:1,k:'viewable'}])).toEqual({accepted:0})
  expect(await stored()).toEqual([{p:1,kind:'rendered'},{p:1,kind:'viewable'}])
 })
 it('stores a viewable that arrives alone together with its rendered',async()=>{
  await post([{p:1,k:'viewable'}])
  expect(await stored()).toEqual([{p:1,kind:'rendered'},{p:1,kind:'viewable'}])
 })
 it('dates a viewable with its rendered, so both fall on one day',async()=>{
  await post([{p:1,k:'rendered'}],{now:NOW-DAY})
  await post([{p:1,k:'viewable'}])
  expect(await rows('SELECT DISTINCT at FROM ad_events')).toEqual([{at:NOW-DAY}])
 })
 it('drops inactive placements, unknown placements, unknown kinds and junk without saying which',async()=>{
  const junk=[{p:2,k:'rendered'},{p:3,k:'viewable'},{p:4,k:'click'},{p:5,k:'played'},{p:99,k:'rendered'},{p:1,k:'sessions'},{p:'1',k:'rendered'},null,{p:1,k:'click'}]
  expect(await post(junk)).toEqual({accepted:1})
  expect(await stored()).toEqual([{p:1,kind:'click'}])
 })
 it('refuses 51 events with 422 too_many and takes 50',async()=>{
  const events=n=>Array.from({length:n},()=>({p:1,k:'rendered'}))
  await expect(post(events(51))).rejects.toMatchObject({status:422,code:'too_many'})
  expect(await stored()).toEqual([])
  expect(await post(events(50))).toEqual({accepted:1})
 })
 it('refuses a session outside 16 to 64 characters and a body without events',async()=>{
  for(const session of ['x'.repeat(15),'x'.repeat(65),12345678901234567])
   await expect(post([{p:1,k:'rendered'}],{session})).rejects.toMatchObject({status:422})
  await expect(post(null,{body:'null'})).rejects.toMatchObject({status:422})
  await expect(post('rendered')).rejects.toMatchObject({status:422})
  expect(await post([{p:1,k:'rendered'}],{session:'x'.repeat(16)})).toEqual({accepted:1})
  expect(await post([{p:1,k:'rendered'}],{session:'y'.repeat(64)})).toEqual({accepted:1})
 })
 it('drops a bot',async()=>{
  for(const agent of ['Mozilla/5.0 (compatible; Googlebot/2.1)','HeadlessChrome/120','curl/8.0','python-requests/2.32','SomeSpider','a CRAWLER'])
   expect(await post([{p:1,k:'rendered'}],{agent})).toEqual({accepted:0})
  expect(await stored()).toEqual([])
 })
 it('drops a session beyond 60 posts in a minute, and takes it again the next minute',async()=>{
  for(let i=0;i<60;i++)await post([])
  expect(await post([{p:1,k:'rendered'}])).toEqual({accepted:0})
  expect(await post([{p:1,k:'rendered'}],{session:'sesi-halaman-000002'})).toEqual({accepted:1})
  expect(await post([{p:1,k:'click'}],{now:NOW+60000})).toEqual({accepted:1})
 })
})

describe('limits per address',()=>{
 const HOUR=3600000
 const forged=(i,options)=>post([{p:1,k:'viewable'},{p:1,k:'click'}],{session:'sesi-karangan-'+String(i).padStart(6,'0'),...options})
 const refused={status:429,code:'slow_down'}
 const clicks=async()=>(await rows("SELECT COUNT(*) AS n FROM ad_events WHERE kind='click'"))[0].n

 it('stops counting invented sessions from one address, cron or no cron, until the next hour',async()=>{
  let taken=0
  for(let i=0;i<NEW_SESSIONS_PER_HOUR+20;i++){
   const now=NOW+i*1000
   if(i%30===0)await rollup(env.DB,now)
   await forged(i,{now}).then(()=>taken++,error=>expect(error).toMatchObject(refused))
  }
  expect(taken).toBe(NEW_SESSIONS_PER_HOUR)
  expect(await clicks()).toBe(NEW_SESSIONS_PER_HOUR)
  // A page already counted goes on; another address has a limit of its own.
  expect(await post([{p:1,k:'played'}],{session:'sesi-karangan-000000'})).toEqual({accepted:1})
  expect(await forged(900,{ip:'192.0.2.2'})).toEqual({accepted:2})
  await expect(forged(901)).rejects.toMatchObject(refused)
  expect(await forged(901,{now:NOW+HOUR})).toEqual({accepted:2})
 },30000)
 it('treats one IPv6 /64 as one address',async()=>{
  for(let i=0;i<NEW_SESSIONS_PER_HOUR;i++)await forged(i,{ip:'2001:db8:0:7::'+(i+1).toString(16)})
  await expect(forged(900,{ip:'2001:db8:0:7:a:b:c:d'})).rejects.toMatchObject(refused)
  expect(await forged(901,{ip:'2001:db8:0:8::1'})).toEqual({accepted:2})
  expect(await forged(902,{ip:'2001:db8::7:0:0:1'})).toEqual({accepted:2})
  // An IPv4 address written as IPv6 is that IPv4 address, not one bucket for all of them.
  for(let i=0;i<NEW_SESSIONS_PER_HOUR;i++)await forged(1000+i,{ip:'::ffff:198.51.100.1'})
  await expect(forged(1900,{ip:'198.51.100.1'})).rejects.toMatchObject(refused)
  expect(await forged(1901,{ip:'::ffff:198.51.100.2'})).toEqual({accepted:2})
 },30000)
 it('refuses an address past its posts in a minute and writes nothing for it',async()=>{
  await post([])
  await run("UPDATE rate SET n=?1 WHERE key LIKE 'ads-post:%'",ADDRESS_POSTS_PER_MINUTE)
  const before=(await rows('SELECT key FROM rate')).length
  await expect(forged(1)).rejects.toMatchObject(refused)
  expect(await stored()).toEqual([])
  expect(await rows('SELECT key FROM rate')).toHaveLength(before)
  expect(await forged(1,{ip:'192.0.2.2'})).toEqual({accepted:2})
  expect(await forged(2,{now:NOW+60000})).toEqual({accepted:2})
 })
 it('never stores the address itself',async()=>{
  await forged(1)
  expect(JSON.stringify([await rows('SELECT * FROM rate'),await rows('SELECT * FROM ad_events')])).not.toContain('192.0.2')
 })
 it('refuses a post from another site',async()=>{
  const from=Origin=>worker.fetch(new Request(env.PUBLIC_ORIGIN+'/api/ads/events',{method:'POST',headers:{'User-Agent':'Mozilla/5.0',...Origin&&{Origin}},
   body:JSON.stringify({session:SESSION,events:[]})}),env,createExecutionContext())
  for(const origin of ['https://lain.invalid','null'])expect((await from(origin)).status).toBe(403)
  for(const origin of [env.PUBLIC_ORIGIN,null])expect((await from(origin)).status).toBe(200)
 })
})

describe('roll-up',()=>{
 // NOW is 12:00 WIB, so the oldest kept day starts 90 days back at 00:00 WIB.
 const seed=(at,session,kind)=>run('INSERT INTO ad_events (at,placement_id,session,kind) VALUES (?1,1,?2,?3)',at,session,kind)
 const daily=()=>rows('SELECT day,kind,n FROM ad_daily ORDER BY day,kind')
 const left=async()=>(await rows('SELECT COUNT(*) AS n FROM ad_events'))[0].n

 it('moves a 91-day-old event into ad_daily, leaves an 89-day-old one, and runs twice safely',async()=>{
  const old=NOW-91*DAY
  await seed(old,'a','rendered')
  await seed(old,'a','click')
  await seed(old,'b','rendered')
  await seed(NOW-89*DAY,'c','rendered')
  await rollup(env.DB,NOW)
  const day=wibDay(old)
  const expected=[{day,kind:'click',n:1},{day,kind:'rendered',n:2},{day,kind:'sessions',n:2}]
  expect(await daily()).toEqual(expected)
  expect(await left()).toBe(1)
  await rollup(env.DB,NOW)
  expect(await daily()).toEqual(expected)
  expect(await left()).toBe(1)
 })
 it('takes only whole WIB days, so no session is counted in two halves',async()=>{
  const dayStart=Date.parse('2026-12-09T17:00:00Z')
  expect(NOW-90*DAY).toBeGreaterThan(dayStart)
  await seed(dayStart-1,'a','rendered')
  await seed(dayStart,'b','rendered')
  await rollup(env.DB,NOW)
  expect(await daily()).toEqual([{day:'2026-12-09',kind:'rendered',n:1},{day:'2026-12-09',kind:'sessions',n:1}])
  expect(await left()).toBe(1)
 })
 it('forgets old rate counters of ad sessions and no others',async()=>{
  await post([])
  await run("INSERT INTO rate (key,bucket,n) VALUES ('other',1,1)")
  await post([{p:1,k:'rendered'}])
  await rollup(env.DB,NOW+60*60000)
  expect(await rows('SELECT key FROM rate')).toEqual([{key:'other'}])
 })
})

describe('WIB day',()=>{
 it('changes at 17:00 UTC',()=>{
  expect(wibDay(Date.parse('2027-01-01T16:59:59Z'))).toBe('2027-01-01')
  expect(wibDay(Date.parse('2027-01-01T17:00:00Z'))).toBe('2027-01-02')
 })
})
