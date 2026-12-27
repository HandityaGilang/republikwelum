import {env} from 'cloudflare:workers'
import {describe,it,expect,vi,beforeEach,afterEach} from 'vitest'
import {tick} from '../src/cron.js'

const NOW=1_800_000_000_000
const DAY=86400000
const run=(sql,...values)=>env.DB.prepare(sql).bind(...values).run()
const one=async sql=>env.DB.prepare(sql).first()

beforeEach(async()=>{
 for(const table of ['residents','news','login_links','dm_seen','ig_token'])await run('DELETE FROM '+table)
 await run("INSERT INTO residents (id,igsid,name,name_key,birth_year,consent_at,consent_version,created_at) VALUES (1,'ig1','a','a',1995,0,'1',0)")
 await run("INSERT INTO tickets (resident_id,depart_at,arrive_at,vehicle,seat) VALUES (1,?1,?2,'kereta',1)",NOW-300000,NOW)
 // Rows only the late steps remove.
 await run("INSERT INTO login_links (token_hash,igsid,created_at,expires_at) VALUES ('tua','x',0,0)")
 await run("INSERT INTO dm_seen (mid,seen_at) VALUES ('tua',0)")
})
afterEach(()=>{vi.unstubAllGlobals();vi.restoreAllMocks()})
const arrivedAt=async()=>(await one('SELECT arrived_at FROM residents')).arrived_at
const leftovers=async()=>(await one('SELECT (SELECT COUNT(*) FROM login_links)+(SELECT COUNT(*) FROM dm_seen) AS n')).n

describe('tick',()=>{
 it('brings people in before it asks Meta anything',async()=>{
  const atCall=[]
  vi.stubGlobal('fetch',async()=>{atCall.push(await arrivedAt());return Response.json({data:[]})})
  // A token first seen two days ago is due, so both the refresh and the poll call out.
  await tick({...env,IG_POLL:'1'},NOW-2*DAY)
  atCall.length=0
  await tick({...env,IG_POLL:'1'},NOW)
  expect(atCall).toEqual([NOW,NOW])
 })
 it('runs every later step when one throws',async()=>{
  const log=vi.spyOn(console,'error').mockImplementation(()=>{})
  for(const [step,broken] of [['arrivals',/INSERT INTO news/],['token',/ig_token/],['rollup',/INSERT INTO ad_daily/],['sessions',/DELETE FROM sessions/]]){
   await run("INSERT OR IGNORE INTO dm_seen (mid,seen_at) VALUES ('tua',0)")
   const DB={prepare:sql=>{if(broken.test(sql))throw Error('rusak');return env.DB.prepare(sql)},batch:list=>env.DB.batch(list)}
   await tick({...env,DB},NOW)
   expect(log.mock.calls.at(-1),step).toEqual(['cron step failed',step,'Error'])
   expect(await leftovers(),step).toBe(0)
   expect(await arrivedAt(),step).toBe(step==='arrivals'?null:NOW)
  }
 })
})
