import {env} from 'cloudflare:workers'
import {createExecutionContext} from 'cloudflare:test'
import {describe,it,expect,beforeEach} from 'vitest'
import worker from '../src/index.js'
import {routes,rollup} from '../src/ads.js'
import {reportData} from '../src/report.js'

const DAY=86400000
// The last second of 1 January and the first of 2 January in WIB.
const FIRST=Date.parse('2027-01-01T16:59:59Z')
const SECOND=Date.parse('2027-01-01T17:00:00Z')
const TOKEN='a'.repeat(64)
const run=(sql,...values)=>env.DB.prepare(sql).bind(...values).run()

beforeEach(async()=>{
 for(const table of ['ad_events','ad_daily','placements','creatives','creative_files','campaigns','advertisers','rate'])await run('DELETE FROM '+table)
 await run("INSERT INTO advertisers (id,name,created_at) VALUES (1,'Toko Contoh',0)")
 await run("INSERT INTO creative_files (id,mime,bytes) VALUES (1,'image/png',x'00')")
 const campaign=(id,token)=>run("INSERT INTO campaigns (id,advertiser_id,name,starts_at,ends_at,status,report_token,created_at) VALUES (?1,1,'Kampanye Contoh',0,?3,'active',?2,0)",id,token,SECOND+400*DAY)
 await campaign(1,TOKEN)
 await campaign(2,'b'.repeat(64))
 for(const id of [1,2])await run("INSERT INTO creatives (id,campaign_id,kind,brand,file_id,approved_at) VALUES (?1,?1,'billboard','Merek Contoh',1,1)",id)
 const place=(id,campaignId,slot)=>run('INSERT INTO placements (id,campaign_id,creative_id,slot,starts_at,ends_at) VALUES (?1,?2,?2,?3,0,?4)',id,campaignId,slot,SECOND+400*DAY)
 await place(1,1,'billboard-1')
 await place(2,1,'billboard-2')
 await place(3,2,'billboard-3')
})

async function post(now,session,events){
 const request=new Request(env.PUBLIC_ORIGIN+'/api/ads/events',{method:'POST',headers:{'User-Agent':'Mozilla/5.0'},body:JSON.stringify({session,events})})
 await routes.find(r=>r.path==='/api/ads/events').handler(request,env,{now})
}
const session=n=>'sesi-rahasia-00000'+n
// 4 rendered of which 3 viewable, 1 unmeasured, 2 clicks. Session 3 sends its viewable alone.
async function seed(){
 await post(FIRST,session(1),[{p:1,k:'rendered'},{p:1,k:'viewable'},{p:1,k:'click'}])
 await post(FIRST,session(2),[{p:1,k:'rendered'}])
 await post(SECOND,session(3),[{p:1,k:'viewable'}])
 await post(SECOND,session(4),[{p:2,k:'rendered'},{p:2,k:'viewable'},{p:2,k:'click'}])
 await post(SECOND,session(5),[{p:2,k:'unmeasured'}])
 await post(SECOND,session(6),[{p:3,k:'rendered'}])
}

const row=(day,slot,figures)=>({day,slot,impressions:0,viewable:0,nonviewable:0,undetermined:0,measuredRate:null,viewableRate:null,sessions:0,clicks:0,played:0,completed:0,muted:0,...figures})
const ROWS=[
 row('2027-01-01','billboard-1',{impressions:2,viewable:1,nonviewable:1,measuredRate:1,viewableRate:0.5,sessions:2,clicks:1}),
 row('2027-01-02','billboard-1',{impressions:1,viewable:1,measuredRate:1,viewableRate:1,sessions:1}),
 row('2027-01-02','billboard-2',{impressions:2,viewable:1,undetermined:1,measuredRate:0.5,viewableRate:1,sessions:2,clicks:1})
]
const TOTALS={impressions:5,viewable:3,nonviewable:1,undetermined:1,measuredRate:0.8,viewableRate:0.75,sessions:5,clicks:2,played:0,completed:0,muted:0}

const get=path=>worker.fetch(new Request(env.PUBLIC_ORIGIN+path),env,createExecutionContext())

describe('report',()=>{
 it('totals what was recorded, by WIB day and slot, for this campaign only',async()=>{
  await seed()
  expect(await reportData(env.DB,TOKEN,SECOND)).toEqual({campaign:'Kampanye Contoh',advertiser:'Toko Contoh',from:0,to:SECOND+400*DAY,timeZone:'WIB',sessionsNote:'daily',rows:ROWS,totals:TOTALS})
 })
 it('gives the same figures before and after the roll-up, and across a partial one',async()=>{
  await seed()
  const live=async()=>(await env.DB.prepare('SELECT COUNT(*) AS n FROM ad_events').first()).n
  expect(await live()).toBe(11)
  await rollup(env.DB,SECOND+90*DAY)
  expect(await live()).toBe(7)
  expect((await reportData(env.DB,TOKEN,SECOND)).rows).toEqual(ROWS)
  await rollup(env.DB,SECOND+91*DAY)
  expect(await live()).toBe(0)
  const after=await reportData(env.DB,TOKEN,SECOND)
  expect(after.rows).toEqual(ROWS)
  expect(after.totals).toEqual(TOTALS)
 })
 it('adds live events to the rolled totals of the same day and slot',async()=>{
  await run("INSERT INTO ad_daily (day,placement_id,kind,n) VALUES ('2027-01-01',1,'rendered',3),('2027-01-01',1,'sessions',3)")
  await post(FIRST,session(1),[{p:1,k:'viewable'}])
  expect((await reportData(env.DB,TOKEN,SECOND)).rows).toEqual([row('2027-01-01','billboard-1',{impressions:4,viewable:1,nonviewable:3,measuredRate:1,viewableRate:0.25,sessions:4})])
 })
 it('counts radio kinds and gives no rate without impressions',async()=>{
  await run("INSERT INTO ad_daily (day,placement_id,kind,n) VALUES ('2027-01-01',1,'played',3),('2027-01-01',1,'completed',2),('2027-01-01',1,'muted',1)")
  const {totals}=await reportData(env.DB,TOKEN,SECOND)
  expect(totals).toMatchObject({impressions:0,measuredRate:null,viewableRate:null,played:3,completed:2,muted:1})
 })
 it('answers the report link with the same figures and no session',async()=>{
  await seed()
  const response=await get('/api/report/'+TOKEN)
  expect(response.status).toBe(200)
  const body=await response.text()
  expect(body).not.toContain('sesi-rahasia')
  expect(JSON.parse(body).totals).toEqual(TOTALS)
 })
 it('counts one impression for a placement and session, in either order of unmeasured and rendered',async()=>{
  const counts=async(...posts)=>{
   await run('DELETE FROM ad_events')
   for(const kinds of posts)await post(FIRST,session(1),kinds.map(k=>({p:1,k})))
   const {impressions,undetermined}=(await reportData(env.DB,TOKEN,SECOND)).totals
   return {impressions,undetermined}
  }
  for(const posts of [
   [['unmeasured','rendered']],[['rendered','unmeasured']],[['unmeasured'],['rendered']],[['rendered'],['unmeasured']],
   [['unmeasured','viewable']],[['viewable','unmeasured']],[['unmeasured'],['viewable']],[['viewable'],['unmeasured']]
  ])expect(await counts(...posts),JSON.stringify(posts)).toEqual({impressions:1,undetermined:0})
  expect(await counts(['unmeasured'])).toEqual({impressions:1,undetermined:1})
 })
 it('keeps the page whose address holds the token out of caches and referrers',async()=>{
  const ASSETS={fetch:async()=>new Response('<p>laporan</p>',{headers:{'Cache-Control':'public, max-age=60'}})}
  for(const method of ['GET','HEAD']){
   const response=await worker.fetch(new Request(env.PUBLIC_ORIGIN+'/laporan/'+TOKEN,{method}),{...env,ASSETS},createExecutionContext())
   expect(response.status).toBe(200)
   expect(response.headers.get('Cache-Control')).toBe('no-store')
   expect(response.headers.get('Referrer-Policy')).toBe('no-referrer')
  }
 })
 it('is 404 for an unknown token',async()=>{
  expect(await reportData(env.DB,'c'.repeat(64),SECOND)).toBe(null)
  expect((await get('/api/report/'+'c'.repeat(64))).status).toBe(404)
  expect((await get('/laporan/'+'c'.repeat(64)+'.csv')).status).toBe(404)
 })
 it('writes a CSV of one header line and one line per row with the same figures',async()=>{
  await seed()
  const response=await get('/laporan/'+TOKEN+'.csv')
  expect(response.status).toBe(200)
  expect(response.headers.get('Content-Type')).toMatch(/^text\/csv/)
  const text=await response.text()
  expect(text).not.toContain('sesi-rahasia')
  const lines=text.trimEnd().split('\r\n')
  expect(lines[0].split(',')).toHaveLength(13)
  expect(lines.slice(1)).toEqual([
   '2027-01-01,billboard-1,2,1,1,0,1,0.5,2,1,0,0,0',
   '2027-01-02,billboard-1,1,1,0,0,1,1,1,0,0,0,0',
   '2027-01-02,billboard-2,2,1,0,1,0.5,1,2,1,0,0,0'
  ])
 })
})
