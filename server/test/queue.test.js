import {env} from 'cloudflare:workers'
import {createExecutionContext} from 'cloudflare:test'
import {describe,it,expect,vi,beforeEach,afterAll} from 'vitest'
import worker from '../src/index.js'
import {createLink} from '../src/links.js'
import {processArrivals,ticketFor,formatKtw} from '../src/queue.js'
import {DEFAULTS,nextDeparture} from '../../shared/queue.js'

const db=env.DB
const NOW=1_800_000_000_000
const STEP=DEFAULTS.interval*60000
let clock=NOW
vi.spyOn(Date,'now').mockImplementation(()=>clock)
afterAll(()=>vi.restoreAllMocks())
beforeEach(async()=>{
 clock=NOW
 await db.batch(['DELETE FROM residents','DELETE FROM login_links','DELETE FROM news',"UPDATE counters SET value=0 WHERE key='ktw'"].map(sql=>db.prepare(sql)))
})

const post=(path,body,vars={})=>worker.fetch(new Request(env.PUBLIC_ORIGIN+path,{method:'POST',headers:{Origin:env.PUBLIC_ORIGIN},body:body&&JSON.stringify(body)}),{...env,...vars},createExecutionContext())
async function register(i){
 const {token}=await createLink(db,{igsid:'ig'+i,now:clock})
 return post('/api/entry/register',{token,name:'Warga '+i,birthDate:'1995-04-03',consent:true})
}
const all=async sql=>(await db.prepare(sql).all()).results
const seats=()=>all('SELECT depart_at,COUNT(*) AS n,COUNT(DISTINCT seat) AS d,MIN(seat) AS low,MAX(seat) AS high FROM tickets GROUP BY depart_at ORDER BY depart_at')
const full=(departure,n)=>({depart_at:nextDeparture(NOW)+departure*STEP,n,d:n,low:1,high:n})

describe('seats',()=>{
 // All thirty read the same free departure, so five must fail their batch and try the next.
 it('gives thirty concurrent registrations distinct seats, 25 then 5',async()=>{
  const answers=await Promise.all(Array.from({length:30},(_,i)=>register(i)))
  expect(answers.map(a=>a.status)).toEqual(Array(30).fill(200))
  expect(await seats()).toEqual([full(0,25),full(1,5)])
  expect(await all('SELECT * FROM residents')).toHaveLength(30)
  expect(await all('SELECT * FROM sessions')).toHaveLength(30)
  expect(await all('SELECT * FROM login_links WHERE used_at IS NULL')).toHaveLength(0)
 })
 it('fills departures in order',async()=>{
  for(let i=0;i<60;i++)expect((await register(i)).status).toBe(200)
  expect(await seats()).toEqual([full(0,25),full(1,25),full(2,10)])
 },30000)
 it('never numbers a seat above the capacity after someone leaves',async()=>{
  for(let i=0;i<25;i++)await register(i)
  await db.prepare("DELETE FROM residents WHERE igsid='ig3'").run()
  expect((await register(25)).status).toBe(200)
  expect((await all('SELECT MAX(seat) AS high FROM tickets'))[0].high).toBe(25)
 })
 it('raises the seats per departure when the wave is large',async()=>{
  await db.prepare(`WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM n WHERE i<175)
   INSERT INTO residents (id,igsid,name,name_key,birth_year,consent_at,consent_version,created_at) SELECT i,'x'||i,'x'||i,'x'||i,1995,0,'1',0 FROM n`).run()
  await db.prepare("INSERT INTO tickets (resident_id,depart_at,arrive_at,vehicle,seat) SELECT id,?1+((id-1)/25)*?2,0,'kereta',(id-1)%25+1 FROM residents").bind(nextDeparture(NOW),STEP).run()
  expect(await ticketFor(db,NOW)).toMatchObject({departAt:nextDeparture(NOW),seat:26,capacity:50})
 })
})

describe('arrivals',()=>{
 const arrived=()=>all('SELECT r.ktw,r.arrived_at,t.seat FROM residents r JOIN tickets t ON t.resident_id=r.id WHERE r.ktw IS NOT NULL ORDER BY r.ktw')
 it('numbers residents once, in seat order, even when two runs overlap',async()=>{
  for(let i=0;i<3;i++)await register(i)
  const arriveAt=(await all('SELECT arrive_at FROM tickets'))[0].arrive_at
  expect(await processArrivals(db,arriveAt-1)).toBe(0)
  expect(await arrived()).toEqual([])
  const runs=await Promise.all([processArrivals(db,arriveAt),processArrivals(db,arriveAt)])
  expect(runs.sort()).toEqual([0,3])
  expect(await arrived()).toEqual([1,2,3].map(n=>({ktw:n,arrived_at:arriveAt,seat:n})))
  expect(await processArrivals(db,arriveAt+STEP)).toBe(0)
  expect(await all('SELECT at,kind FROM news')).toEqual([{at:arriveAt,kind:'arrival'}])
 })
 it('a late run numbers several departures in order, with one news item each',async()=>{
  for(let i=0;i<4;i++)await register(i)
  // The later somebody registered, the earlier they leave; two share the first departure.
  const first=nextDeparture(NOW)
  for(const [i,departure,seat] of [[0,2,1],[1,1,1],[2,0,2],[3,0,1]])
   await db.prepare("UPDATE tickets SET depart_at=?2,arrive_at=?3,seat=?4 WHERE resident_id=(SELECT id FROM residents WHERE igsid=?1)")
    .bind('ig'+i,first+departure*STEP,first+departure*STEP+300000,seat).run()
  expect(await processArrivals(db,first+2*STEP+300000)).toBe(4)
  const at=[0,0,1,2].map(departure=>first+departure*STEP+300000)
  expect(await all('SELECT igsid,arrived_at FROM residents ORDER BY ktw')).toEqual(['ig3','ig2','ig1','ig0'].map((igsid,i)=>({igsid,arrived_at:at[i]})))
  const news=await all('SELECT at,text FROM news ORDER BY id')
  expect(news.map(item=>item.at)).toEqual([at[0],at[2],at[3]])
  // How many arrived, then the population after them.
  expect(news.map(item=>item.text.match(/\d+/g))).toEqual([['2','2'],['1','3'],['1','4']])
 })
 it('the development route does not exist outside development',async()=>{
  await register(0)
  for(const ENVIRONMENT of ['production','',undefined])expect((await post('/api/dev/arrive',undefined,{ENVIRONMENT})).status).toBe(404)
  expect(await arrived()).toEqual([])
 })
 it('never reuses the number of a deleted resident',async()=>{
  await register(0);await register(1)
  await processArrivals(db,NOW+STEP*2)
  await db.prepare('DELETE FROM residents WHERE ktw=2').run()
  await processArrivals(db,NOW+STEP*2)
  await register(2)
  await processArrivals(db,NOW+STEP*2)
  expect((await arrived()).map(r=>r.ktw)).toEqual([1,3])
 })
 it('formats a number',()=>{
  expect(formatKtw(123)).toBe('WLM-000123')
 })
 it('the development route brings the waiting in, again and again',async()=>{
  // The clock stands still, so everyone lands on the same instant.
  for(const waiting of [[0],[1],[2,3]]){
   for(const i of waiting)await register(i)
   const answer=await post('/api/dev/arrive')
   expect([answer.status,await answer.json()]).toEqual([200,{arrived:waiting.length}])
  }
  expect((await arrived()).map(r=>r.ktw)).toEqual([1,2,3,4])
  expect((await all('SELECT MAX(arrive_at) AS at FROM tickets'))[0].at).toBeLessThanOrEqual(clock)
 })
})
