import {env} from 'cloudflare:workers'
import {createExecutionContext} from 'cloudflare:test'
import {describe,it,expect,vi,beforeEach,afterAll} from 'vitest'
import worker from '../src/index.js'
import {createLink,peekLink,LINK_MS} from '../src/links.js'
import {processArrivals} from '../src/queue.js'

const db=env.DB
const NOW=1_800_000_000_000
let clock=NOW
vi.spyOn(Date,'now').mockImplementation(()=>clock)
afterAll(()=>vi.restoreAllMocks())
beforeEach(async()=>{
 clock=NOW
 await db.batch(['DELETE FROM residents','DELETE FROM login_links','DELETE FROM news','DELETE FROM rate',"UPDATE counters SET value=0 WHERE key='ktw'"].map(sql=>db.prepare(sql)))
})

async function call(method,path,{body,cookie,vars}={}){
 const response=await worker.fetch(new Request(env.PUBLIC_ORIGIN+path,{method,headers:{Origin:env.PUBLIC_ORIGIN,...cookie&&{Cookie:cookie}},body:body&&JSON.stringify(body)}),{...env,...vars},createExecutionContext())
 const set=response.headers.get('Set-Cookie')
 return {status:response.status,body:await response.json(),set,cookie:set?.split(';')[0]}
}
const link=async(igsid,now=clock)=>(await createLink(db,{igsid,now})).token
const form=(token,over={})=>({body:{token,name:'Budi',birthDate:'1995-04-03',consent:true,...over}})
const count=async table=>(await db.prepare('SELECT COUNT(*) AS n FROM '+table).first()).n
const enter=async(igsid,name)=>(await call('POST','/api/entry/register',form(await link(igsid),{name}))).cookie

describe('entry',()=>{
 it('answers every dead link the same way',async()=>{
  const expired=await link('ig-a',NOW-LINK_MS)
  const spent=await link('ig-b')
  await call('POST','/api/entry/register',form(spent))
  const cancelled=await link('ig-c')
  await link('ig-c')
  for(const token of [expired,spent,cancelled,'0'.repeat(64),undefined]){
   for(const [path,init] of [['/api/entry/open',{body:{token}}],['/api/entry/register',form(token,{name:'Sari'})]]){
    const answer=await call('POST',path,init)
    expect([answer.status,answer.body,answer.set]).toEqual([410,{error:{code:'link_dead'}},null])
   }
  }
  expect(await count('residents')).toBe(1)
  expect(await count('sessions')).toBe(1)
 })
 it('asks an unknown sender to register without spending the link',async()=>{
  const token=await link('ig-a')
  const answer=await call('POST','/api/entry/open',{body:{token}})
  expect(answer.body).toEqual({state:'register',minAge:18})
  expect(answer.set).toBeNull()
  expect(await peekLink(db,token,clock)).not.toBeNull()
 })
 it('asks for 18 years when the setting cannot be read',async()=>{
  const token=await link('ig-a')
  for(const MIN_AGE of ['delapan belas','',undefined]){
   const vars={MIN_AGE}
   expect((await call('POST','/api/entry/open',{body:{token},vars})).body.minAge).toBe(18)
   const answer=await call('POST','/api/entry/register',{...form(token,{birthDate:'2009-06-01'}),vars})
   expect([answer.status,answer.body.error.code]).toEqual([422,'under_age'])
  }
  expect(await count('residents')).toBe(0)
 })
 it('refuses a bad form, storing nothing and leaving the link usable',async()=>{
  await enter('ig-other','Siti Aminah')
  const token=await link('ig-a')
  const refused=[
   [{consent:false},'consent_required'],[{consent:'true'},'consent_required'],
   [{name:'A'},'name_invalid'],[{name:'  SITI   aminah '},'name_taken'],
   [{birthDate:'1995-02-30'},'birth_invalid'],[{birthDate:['1995-04-03']},'birth_invalid'],
   [{birthDate:'2009-06-01'},'under_age']
  ]
  for(const [over,code] of refused){
   const answer=await call('POST','/api/entry/register',form(token,over))
   expect([answer.status,answer.body.error.code,answer.set]).toEqual([422,code,null])
   expect(await peekLink(db,token,clock)).not.toBeNull()
  }
  expect([await count('residents'),await count('tickets'),await count('sessions')]).toEqual([1,1,1])
  expect((await call('POST','/api/entry/register',form(token))).status).toBe(200)
 })
 it('creates one resident, one ticket and one session, and keeps the birth year only',async()=>{
  const token=await link('ig-a')
  const answer=await call('POST','/api/entry/register',form(token))
  expect([answer.status,answer.body]).toEqual([200,{state:'resident'}])
  expect(answer.set).toContain('__Host-welum=')
  expect([await count('residents'),await count('tickets'),await count('sessions')]).toEqual([1,1,1])
  expect(await peekLink(db,token,clock)).toBeNull()
  const row=await db.prepare('SELECT * FROM residents').first()
  expect(row).toMatchObject({birth_year:1995,consent_at:NOW})
  expect(row.consent_version).toBeTruthy()
  expect(JSON.stringify(row)).not.toContain('1995-04-03')
 })
 it('signs a known sender in without a second resident',async()=>{
  await enter('ig-a','Budi')
  const opened=await call('POST','/api/entry/open',{body:{token:await link('ig-a')}})
  expect([opened.status,opened.body]).toEqual([200,{state:'resident'}])
  expect((await call('GET','/api/me',{cookie:opened.cookie})).body.name).toBe('Budi')
  const again=await call('POST','/api/entry/register',form(await link('ig-a'),{name:'Lain'}))
  expect([again.status,again.body]).toEqual([200,{state:'resident'}])
  expect(await count('residents')).toBe(1)
 })
})

describe('search',()=>{
 it('gives the district of a home, and none without one',async()=>{
  await enter('ig-a','Budi Satu')
  await enter('ig-b','Budi Dua')
  await processArrivals(db,clock+3600000)
  await db.prepare("INSERT INTO homes (address,resident_id,taken_at) SELECT 'Kos Kenanga · 101',id,0 FROM residents WHERE igsid='ig-a'").run()
  const {body}=await call('GET','/api/residents?q=budi')
  expect(body.residents.map(row=>[row.name,row.district])).toEqual([['Budi Dua',null],['Budi Satu','Taman Kali']])
  expect(Object.keys(body.residents[0]).sort()).toEqual(['arrivedAt','district','ktw','name'])
 })
})

describe('me',()=>{
 it('moves from queued to travelling to resident and leaks nothing private',async()=>{
  const cookie=await enter('ig-private','Budi')
  const queued=(await call('GET','/api/me',{cookie})).body
  expect(queued).toMatchObject({name:'Budi',state:'queued',ktw:null,arrivedAt:null,home:null,look:null})
  const {departAt,arriveAt}=queued.ticket
  clock=departAt
  expect((await call('GET','/api/me',{cookie})).body.state).toBe('travelling')
  clock=arriveAt
  expect((await call('GET','/api/me',{cookie})).body.state).toBe('travelling')
  await processArrivals(db,clock)
  const done=(await call('GET','/api/me',{cookie})).body
  expect(done).toMatchObject({state:'resident',ktw:'WLM-000001',arrivedAt:arriveAt})
  expect(Object.keys(done).sort()).toEqual(['arrivedAt','home','ktw','look','name','state','ticket'])
  expect(Object.keys(done.ticket).sort()).toEqual(['arriveAt','departAt','seat','vehicle'])
  expect(JSON.stringify(done)).not.toContain('ig-private')
  expect((await call('GET','/api/me')).status).toBe(401)
 })
 it('deletion leaves no trace and frees the name',async()=>{
  const cookie=await enter('ig-gone','Hapus Saya')
  const {id}=await db.prepare('SELECT id FROM residents').first()
  await processArrivals(db,clock+3600000)
  await db.prepare("INSERT INTO homes (address,resident_id,taken_at) VALUES ('Rumah 1',?1,0)").bind(id).run()
  await db.prepare("INSERT INTO looks (resident_id,look,saved_at) VALUES (?1,'{}',0)").bind(id).run()
  await db.prepare("INSERT INTO dev_outbox (igsid,payload,at) VALUES ('ig-gone','{}',0)").run()
  await link('ig-gone')
  const answer=await call('DELETE','/api/me',{cookie})
  expect(answer.status).toBe(200)
  expect(answer.set).toContain('Max-Age=0')
  const tables=['residents','tickets','login_links','sessions','homes','looks','news','dev_outbox','rate','dm_seen','counters']
  for(const table of tables){
   const {results}=await db.prepare('SELECT * FROM '+table).all()
   expect(JSON.stringify(results)).not.toMatch(/ig-gone|hapus saya/i)
  }
  expect([await count('homes'),await count('looks'),await count('tickets'),await count('sessions'),await count('login_links')]).toEqual([0,0,0,0,0])
  expect((await call('GET','/api/me',{cookie})).status).toBe(401)
  expect(await enter('ig-new','Hapus Saya')).toBeTruthy()
 })
})
