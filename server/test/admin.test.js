import {env} from 'cloudflare:workers'
import {createExecutionContext} from 'cloudflare:test'
import {describe,it,expect,beforeAll,beforeEach,afterAll,vi} from 'vitest'
import {SignJWT,exportJWK,generateKeyPair} from 'jose'
import worker from '../src/index.js'
import {requireAdmin} from '../src/admin.js'

const ORIGIN=env.PUBLIC_ORIGIN
const PRODUCTION={ENVIRONMENT:'production'}
const run=(sql,...values)=>env.DB.prepare(sql).bind(...values).run()
const one=async sql=>env.DB.prepare(sql).first()

beforeEach(async()=>{
 for(const table of ['ad_events','ad_daily','placements','creatives','creative_files','campaigns','advertisers'])await run('DELETE FROM '+table)
})

const call=(path,init={},vars={})=>worker.fetch(new Request(ORIGIN+path,init),{...env,...vars},createExecutionContext())
const send=(method,path,body,vars)=>call(path,{method,headers:{Origin:ORIGIN},body:body instanceof FormData?body:body&&JSON.stringify(body)},vars)
const answer=async response=>({status:response.status,...await response.json()})
const post=async(path,body)=>answer(await send('POST',path,body))

function form(fields,file){
 const data=new FormData()
 for(const [name,value] of Object.entries(fields))data.set(name,String(value))
 if(file)data.set('file',new File([new Uint8Array(file.size)],'f',{type:file.type}))
 return data
}
const image={type:'image/png',size:10}
const creative=(campaignId,extra={},file=image)=>post('/api/admin/creatives',form({campaign_id:campaignId,kind:'billboard',brand:'Merek Contoh',headline:'Judul',body:'Isi',click_url:'https://contoh.invalid/',...extra},file))

async function campaign(){
 const {id:advertiserId}=await post('/api/admin/advertisers',{name:'Toko Contoh',contact:'halo@contoh.invalid'})
 return post('/api/admin/campaigns',{advertiserId,name:'Kampanye Contoh',startsAt:1000,endsAt:9000,status:'active'})
}
async function approved(campaignId){
 const {id}=await creative(campaignId)
 await post('/api/admin/creatives/'+id+'/approve')
 return id
}
const place=(creativeId,startsAt,endsAt,slot='billboard-1')=>post('/api/admin/placements',{creativeId,slot,startsAt,endsAt})

describe('who is an admin',()=>{
 const TEAM=env.ACCESS_TEAM_DOMAIN
 const keys={}
 beforeAll(async()=>{
  keys.access=await generateKeyPair('RS256')
  keys.other=await generateKeyPair('RS256')
  const jwk={...await exportJWK(keys.access.publicKey),kid:'k1',alg:'RS256',use:'sig'}
  const real=globalThis.fetch
  vi.spyOn(globalThis,'fetch').mockImplementation((input,init)=>String(input?.url??input)==='https://'+TEAM+'/cdn-cgi/access/certs'
   ?Promise.resolve(Response.json({keys:[jwk]})):real(input,init))
 })
 afterAll(()=>vi.restoreAllMocks())

 const token=({key=keys.access.privateKey,issuer='https://'+TEAM,audience=env.ACCESS_AUD,expires='5m',claims={email:'admin@contoh.invalid'}}={})=>{
  const jwt=new SignJWT(claims).setProtectedHeader({alg:'RS256',kid:'k1'}).setIssuer(issuer).setAudience(audience).setIssuedAt()
  if(expires)jwt.setExpirationTime(expires)
  return jwt.sign(key)
 }
 const ask=(jwt,vars={})=>requireAdmin(new Request(ORIGIN+'/api/admin/slots',{headers:jwt?{'Cf-Access-Jwt-Assertion':jwt}:{}}),{...env,...PRODUCTION,...vars})

 it('takes a token signed by the team for this application',async()=>{
  expect(await ask(await token())).toEqual({email:'admin@contoh.invalid'})
  const response=await call('/api/admin/slots',{headers:{'Cf-Access-Jwt-Assertion':await token()}},PRODUCTION)
  expect(response.status).toBe(200)
 })
 it('refuses another key, issuer or audience, an old or endless token, and a header that is no token',async()=>{
  const bad=[
   await token({key:keys.other.privateKey}),
   await token({issuer:'https://lain.cloudflareaccess.com'}),
   await token({audience:'aplikasi-lain'}),
   await token({expires:Math.floor(Date.now()/1000)-60}),
   await token({expires:null}),
   await token({claims:{}}),
   'admin@contoh.invalid',
   null
  ]
  for(const jwt of bad)expect(await ask(jwt)).toBe(null)
 })
 it('refuses everyone when the audience or the team domain is not configured',async()=>{
  const jwt=await token()
  for(const vars of [{ACCESS_AUD:''},{ACCESS_AUD:undefined},{ACCESS_TEAM_DOMAIN:''}])expect(await ask(jwt,vars)).toBe(null)
 })
 it('is 403 without the Access header in production and open in development only',async()=>{
  expect(await answer(await call('/api/admin/slots',{},PRODUCTION))).toEqual({status:403,error:{code:'not_admin'}})
  expect((await call('/api/admin/slots',{},{ENVIRONMENT:undefined})).status).toBe(403)
  expect((await call('/api/admin/slots',{},{ENVIRONMENT:'Development'})).status).toBe(403)
  expect((await call('/api/admin/slots')).status).toBe(200)
 })
 it('gives the admin page to an admin and only a 403 to anyone else',async()=>{
  const asked=[]
  const ASSETS={fetch:async input=>{asked.push(new URL(input.url??input).pathname);return new Response('<b id="email"></b>',{headers:{'Content-Type':'text/html'}})}}
  for(const headers of [{},{'Cf-Access-Jwt-Assertion':await token({key:keys.other.privateKey})}]){
   const refused=await call('/admin',{headers},{...PRODUCTION,ASSETS})
   expect(refused.status).toBe(403)
   expect(await refused.json()).toEqual({error:{code:'not_admin'}})
  }
  expect(asked).toEqual([])
  const head=await call('/admin',{method:'HEAD'},{...PRODUCTION,ASSETS})
  expect([head.status,await head.text()]).toEqual([403,''])
  expect(asked).toEqual([])
  const served=await call('/admin',{headers:{'Cf-Access-Jwt-Assertion':await token()}},{...PRODUCTION,ASSETS})
  expect(served.status).toBe(200)
  expect(served.headers.get('Cache-Control')).toBe('no-store')
  expect(await served.text()).toContain('admin@contoh.invalid')
  expect(asked).toEqual(['/admin'])
 })
 it('guards every admin route',async()=>{
  const routes=[['GET','/api/admin/advertisers'],['POST','/api/admin/advertisers'],['GET','/api/admin/campaigns'],['POST','/api/admin/campaigns'],['PATCH','/api/admin/campaigns/1'],['GET','/api/admin/creatives'],['POST','/api/admin/creatives'],['POST','/api/admin/creatives/1/approve'],['GET','/api/admin/placements'],['POST','/api/admin/placements'],['DELETE','/api/admin/placements/1'],['GET','/api/admin/slots'],['GET','/api/admin/files/1']]
  for(const [method,path] of routes)expect((await send(method,path,undefined,PRODUCTION)).status).toBe(403)
 })
})

describe('advertisers and campaigns',()=>{
 it('creates, lists and changes them, with a report token nobody can guess',async()=>{
  const made=await campaign()
  expect(made.status).toBe(201)
  expect(made.reportToken).toMatch(/^[0-9a-f]{64}$/)
  expect((await campaign()).reportToken).not.toBe(made.reportToken)
  expect((await send('PATCH','/api/admin/campaigns/'+made.id,{status:'paused',endsAt:9500})).status).toBe(200)
  const {campaigns}=await(await call('/api/admin/campaigns')).json()
  expect(campaigns.find(c=>c.id===made.id)).toMatchObject({name:'Kampanye Contoh',startsAt:1000,endsAt:9500,status:'paused',reportToken:made.reportToken})
  const {advertisers}=await(await call('/api/admin/advertisers')).json()
  expect(advertisers[0]).toMatchObject({name:'Toko Contoh',contact:'halo@contoh.invalid'})
 })
 it('refuses bad input with 422 and an unknown campaign with 404',async()=>{
  const {id}=await campaign()
  const {id:advertiserId}=await post('/api/admin/advertisers',{name:'a'})
  const base={advertiserId,name:'c',startsAt:1,endsAt:2}
  for(const body of [{...base,endsAt:1},{...base,startsAt:'1'},{...base,status:'live'},{...base,advertiserId:999},{...base,name:' '}])
   expect((await post('/api/admin/campaigns',body)).status).toBe(422)
  expect((await post('/api/admin/advertisers',{name:''})).status).toBe(422)
  expect((await send('PATCH','/api/admin/campaigns/'+id,{startsAt:9000})).status).toBe(422)
  expect((await send('PATCH','/api/admin/campaigns/999',{name:'x'})).status).toBe(404)
 })
})

describe('creatives',()=>{
 it('takes a file of the right type and size and stores its bytes',async()=>{
  const {id}=await campaign()
  expect((await creative(id,{},{type:'image/webp',size:400*1024})).status).toBe(201)
  expect((await creative(id,{kind:'radio'},{type:'audio/mpeg',size:900*1024})).status).toBe(201)
  const made=await creative(id)
  const served=await call(made.file.replace('/ads/file/','/api/admin/files/'))
  expect(served.headers.get('Content-Type')).toBe('image/png')
  expect(served.headers.get('X-Content-Type-Options')).toBe('nosniff')
  expect((await served.arrayBuffer()).byteLength).toBe(10)
 })
 it('lists uploaded creatives newest first, with whether each is approved',async()=>{
  const {id}=await campaign()
  const older=await creative(id)
  const newer=await creative(id)
  const list=async(query='')=>(await(await call('/api/admin/creatives'+query)).json()).creatives
  expect((await list()).map(c=>c.id)).toEqual([newer.id,older.id])
  expect((await list())[1]).toEqual({id:older.id,campaignId:id,kind:'billboard',brand:'Merek Contoh',headline:'Judul',body:'Isi',clickUrl:'https://contoh.invalid/',file:older.file,colorA:null,colorB:null,approved:false})
  await post('/api/admin/creatives/'+older.id+'/approve')
  expect((await list('?campaign='+id)).map(c=>c.approved)).toEqual([false,true])
  expect(await list('?campaign=999')).toEqual([])
 })
 it('refuses a wrong type, a file over its size, a click URL that is not https and an unknown campaign',async()=>{
  const {id}=await campaign()
  const refused=[
   await creative(id,{},{type:'image/gif',size:10}),
   await creative(id,{},{type:'image/svg+xml',size:10}),
   await creative(id,{},{type:'audio/mpeg',size:10}),
   await creative(id,{kind:'radio'},image),
   await creative(id,{},{type:'image/png',size:400*1024+1}),
   await creative(id,{kind:'radio'},{type:'audio/mpeg',size:900*1024+1}),
   await creative(id,{},null),
   await creative(id,{click_url:'javascript:alert(1)'}),
   await creative(id,{click_url:'http://contoh.invalid/'}),
   await creative(id,{kind:'poster'}),
   await creative(id,{brand:''}),
   await creative(999)
  ]
  expect(refused.map(r=>r.status)).toEqual(refused.map(()=>422))
  expect((await one('SELECT COUNT(*) AS n FROM creative_files')).n).toBe(0)
 })
 it('serves an unapproved file to an admin only, and to everyone once approved',async()=>{
  const {id}=await campaign()
  const made=await creative(id)
  const adminPath=made.file.replace('/ads/file/','/api/admin/files/')
  expect((await call(made.file)).status).toBe(404)
  expect((await call(adminPath)).status).toBe(200)
  expect((await call(adminPath,{},PRODUCTION)).status).toBe(403)
  await post('/api/admin/creatives/'+made.id+'/approve')
  expect((await call(made.file)).status).toBe(200)
 })
 it('records who approved, once',async()=>{
  const {id}=await campaign()
  const creativeId=await approved(id)
  const first=await one('SELECT approved_at,approved_by FROM creatives')
  expect(first.approved_by).toBe('dev@localhost')
  expect((await post('/api/admin/creatives/'+creativeId+'/approve')).status).toBe(200)
  expect(await one('SELECT approved_at,approved_by FROM creatives')).toEqual(first)
  expect((await post('/api/admin/creatives/999/approve')).status).toBe(404)
 })
})

describe('placements',()=>{
 it('refuses an unapproved creative with 409',async()=>{
  const {id}=await campaign()
  const {id:creativeId}=await creative(id)
  expect(await place(creativeId,1000,2000)).toEqual({status:409,error:{code:'creative_not_approved'}})
 })
 it('refuses an overlap on a slot and takes an adjacent placement',async()=>{
  const {id}=await campaign()
  const creativeId=await approved(id)
  expect((await place(creativeId,1000,2000)).status).toBe(201)
  expect(await place(creativeId,1999,3000)).toEqual({status:409,error:{code:'slot_taken'}})
  expect((await place(creativeId,2000,3000)).status).toBe(201)
  const {placements}=await(await call('/api/admin/placements')).json()
  expect(placements[0]).toMatchObject({campaignId:id,creativeId,slot:'billboard-1',startsAt:1000,endsAt:2000})
 })
 it('refuses an unknown slot, a slot of another kind, an unknown creative and bad dates',async()=>{
  const {id}=await campaign()
  const creativeId=await approved(id)
  expect((await place(creativeId,1,2,'billboard-9')).status).toBe(422)
  expect((await place(creativeId,1,2,'radio-break')).status).toBe(422)
  expect((await place(999,1,2)).status).toBe(422)
  expect((await place(creativeId,2,2)).status).toBe(422)
 })
 // An old tab still posts events for the deleted id: they must not reach the next brand.
 it('never gives the id of a deleted placement to a later one',async()=>{
  const {id}=await campaign()
  const creativeId=await approved(id)
  const first=await place(creativeId,1000,2000)
  expect((await send('DELETE','/api/admin/placements/'+first.id)).status).toBe(200)
  expect((await place(creativeId,1000,2000)).id).toBeGreaterThan(first.id)
 })
 it('refuses a placement outside its campaign, and campaign dates that would leave one outside',async()=>{
  const {id}=await campaign()
  const creativeId=await approved(id)
  for(const [from,to] of [[999,2000],[8000,9001],[9000,9500]])
   expect(await place(creativeId,from,to)).toEqual({status:422,error:{code:'placement_outside_campaign'}})
  expect((await one('SELECT COUNT(*) AS n FROM placements')).n).toBe(0)
  const edges=await place(creativeId,1000,9000)
  expect(edges.status).toBe(201)
  const {placements}=await(await call('/api/admin/placements')).json()
  expect(placements).toEqual([{id:edges.id,campaignId:id,creativeId,slot:'billboard-1',startsAt:1000,endsAt:9000}])

  const change=async body=>answer(await send('PATCH','/api/admin/campaigns/'+id,body))
  for(const body of [{startsAt:1001},{endsAt:8999},{startsAt:9000,endsAt:9500,name:'x'}])
   expect(await change(body)).toEqual({status:422,error:{code:'campaign_excludes_placement'}})
  expect(await one('SELECT name,starts_at,ends_at FROM campaigns')).toEqual({name:'Kampanye Contoh',starts_at:1000,ends_at:9000})
  expect((await change({startsAt:500,endsAt:9500})).status).toBe(200)
  // A placement already outside must not stop a change that leaves the dates alone.
  await run('UPDATE placements SET ends_at=9999')
  expect((await change({status:'paused',endsAt:9500})).status).toBe(200)
 })
 it('ends a running placement that has figures, keeps them, and frees its slot at once',async()=>{
  const now=Date.now(),HOUR=3600000
  const {id:advertiserId}=await post('/api/admin/advertisers',{name:'a'})
  const {id}=await post('/api/admin/campaigns',{advertiserId,name:'c',startsAt:now-HOUR,endsAt:now+HOUR,status:'active'})
  const creativeId=await approved(id)
  const running=await place(creativeId,now-HOUR,now+HOUR)
  await run("INSERT INTO ad_events (at,placement_id,session,kind) VALUES (?2,?1,'s','rendered')",running.id,now)
  const remove=async()=>answer(await send('DELETE','/api/admin/placements/'+running.id))
  const ended=await remove()
  expect(ended).toEqual({status:200,ended:true,endsAt:expect.any(Number)})
  expect(ended.endsAt).toBeGreaterThanOrEqual(now)
  expect(ended.endsAt).toBeLessThanOrEqual(Date.now())
  expect((await one('SELECT ends_at FROM placements')).ends_at).toBe(ended.endsAt)
  expect((await one('SELECT COUNT(*) AS n FROM ad_events')).n).toBe(1)
  expect((await place(creativeId,ended.endsAt,now+HOUR)).status).toBe(201)
  expect(await remove()).toEqual({status:409,error:{code:'placement_has_events'}})
  expect((await one('SELECT ends_at FROM placements ORDER BY id')).ends_at).toBe(ended.endsAt)
 })
 it('deletes a placement nobody has seen, and never one whose numbers a report holds',async()=>{
  const {id}=await campaign()
  const creativeId=await approved(id)
  const unseen=await place(creativeId,1000,2000)
  const live=await place(creativeId,2000,3000)
  const rolled=await place(creativeId,3000,4000)
  await run("INSERT INTO ad_events (at,placement_id,session,kind) VALUES (2500,?1,'s','rendered')",live.id)
  await run("INSERT INTO ad_daily (day,placement_id,kind,n) VALUES ('2026-01-01',?1,'rendered',3)",rolled.id)
  const remove=async id=>answer(await send('DELETE','/api/admin/placements/'+id))
  expect(await remove(unseen.id)).toEqual({status:200,ok:true})
  expect(await remove(live.id)).toEqual({status:409,error:{code:'placement_has_events'}})
  expect(await remove(rolled.id)).toEqual({status:409,error:{code:'placement_has_events'}})
  expect((await remove(unseen.id)).status).toBe(404)
  expect((await one('SELECT COUNT(*) AS n FROM placements')).n).toBe(2)
 })
})
