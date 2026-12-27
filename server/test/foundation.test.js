import {env} from 'cloudflare:workers'
import {createExecutionContext} from 'cloudflare:test'
import {describe,it,expect,beforeAll,afterAll} from 'vitest'
import worker from '../src/index.js'
import {routes} from '../src/instagram.js'

const ORIGIN=env.PUBLIC_ORIGIN
const call=(path,init,vars={})=>worker.fetch(new Request(ORIGIN+path,init),{...env,...vars},createExecutionContext())
const run=(sql,...values)=>env.DB.prepare(sql).bind(...values).run()
const count=async table=>(await env.DB.prepare('SELECT COUNT(*) AS n FROM '+table+' WHERE resident_id = 3').first()).n
const resident=id=>run('INSERT INTO residents (id,igsid,name,name_key,birth_year,consent_at,consent_version,created_at) VALUES (?1,?2,?2,?2,2000,0,?3,0)',id,'warga'+id,'1')

describe('worker',()=>{
 const added=[
  {method:'POST',path:'/api/test/open',handler:()=>new Response('ok')},
  {method:'POST',path:'/api/test/dev',auth:'dev',handler:()=>new Response('ok')}
 ]
 beforeAll(()=>routes.push(...added))
 afterAll(()=>routes.splice(routes.length-added.length))

 it('health answers with the server time',async()=>{
  const before=Date.now()
  const response=await call('/api/health')
  const body=await response.json()
  expect(response.status).toBe(200)
  expect(body.ok).toBe(true)
  expect(body.now).toBeGreaterThanOrEqual(before)
  expect(body.now).toBeLessThanOrEqual(Date.now())
 })
 it('a POST from another origin is refused',async()=>{
  const response=await call('/api/test/open',{method:'POST',headers:{Origin:'https://lain.invalid'}})
  expect(response.status).toBe(403)
  expect(await response.json()).toEqual({error:{code:'bad_origin'}})
  expect((await call('/api/test/open',{method:'POST',headers:{Origin:ORIGIN,Cookie:'a=b'}})).status).toBe(200)
 })
 it('a POST with a cookie and no Origin is refused',async()=>{
  const response=await call('/api/test/open',{method:'POST',headers:{Cookie:'a=b'}})
  expect(response.status).toBe(403)
  expect(await response.json()).toEqual({error:{code:'bad_origin'}})
 })
 it('a POST with neither passes',async()=>{
  expect((await call('/api/test/open',{method:'POST'})).status).toBe(200)
 })
 it('a body that says it is too large is refused unread, and one that does not say so after reading',async()=>{
  for(const [path,limit] of [['/api/entry/open',16384],['/webhooks/instagram',4*1024*1024]]){
   const send=async init=>{
    const request=new Request(ORIGIN+path,{method:'POST',...init})
    const response=await worker.fetch(request,env,createExecutionContext())
    return {status:response.status,read:request.bodyUsed}
   }
   expect(await send({body:'{}',headers:{'Content-Length':String(limit+1)}}),path).toEqual({status:413,read:false})
   expect(await send({body:' '.repeat(limit+1)}),path).toEqual({status:413,read:true})
   expect((await send({body:' '.repeat(limit)})).status,path).not.toBe(413)
  }
 })
 it('a dev route is 404 in production',async()=>{
  expect((await call('/api/test/dev',{method:'POST'})).status).toBe(200)
  expect((await call('/api/test/dev',{method:'POST'},{ENVIRONMENT:'production'})).status).toBe(404)
 })
})

describe('schema',()=>{
 it('refuses a second home for one resident and a second resident for one address',async()=>{
  await resident(1)
  await resident(2)
  const home=(address,id)=>run('INSERT INTO homes (address,resident_id,taken_at) VALUES (?1,?2,0)',address,id)
  await home('A',1)
  await expect(home('B',1)).rejects.toThrow(/UNIQUE/)
  await expect(home('A',2)).rejects.toThrow(/UNIQUE/)
 })
 it('refuses an unapproved creative and an overlapping slot',async()=>{
  await run("INSERT INTO advertisers (id,name,created_at) VALUES (1,'a',0)")
  await run("INSERT INTO campaigns (id,advertiser_id,name,starts_at,ends_at,status,report_token,created_at) VALUES (1,1,'c',0,1000,'active','t',0)")
  await run("INSERT INTO creative_files (id,mime,bytes) VALUES (1,'image/png',x'00')")
  await run("INSERT INTO creatives (id,campaign_id,kind,brand,file_id,approved_at) VALUES (1,1,'billboard','b',1,5),(2,1,'billboard','b',1,NULL)")
  const place=(id,creative,from,to)=>run("INSERT INTO placements (id,campaign_id,creative_id,slot,starts_at,ends_at) VALUES (?1,1,?2,'billboard-1',?3,?4)",id,creative,from,to)
  await expect(place(1,2,100,200)).rejects.toThrow(/creative_not_approved/)
  await place(1,1,100,200)
  await expect(place(2,1,150,250)).rejects.toThrow(/slot_taken/)
  await place(2,1,200,300)
  await expect(run('UPDATE placements SET starts_at=150 WHERE id=2')).rejects.toThrow(/slot_taken/)
  await expect(run('UPDATE placements SET creative_id=2 WHERE id=2')).rejects.toThrow(/creative_not_approved/)
  await run('UPDATE placements SET ends_at=400 WHERE id=2')
 })
 it('deleting a resident removes ticket, sessions, home and look',async()=>{
  await resident(3)
  await run("INSERT INTO tickets (resident_id,depart_at,arrive_at,vehicle,seat) VALUES (3,1,2,'kereta',1)")
  await run("INSERT INTO sessions (token_hash,resident_id,created_at,seen_at,agent) VALUES ('h',3,0,0,'x')")
  await run("INSERT INTO homes (address,resident_id,taken_at) VALUES ('C',3,0)")
  await run("INSERT INTO looks (resident_id,look,saved_at) VALUES (3,'{}',0)")
  const tables=['tickets','sessions','homes','looks']
  for(const table of tables)expect(await count(table)).toBe(1)
  await run('DELETE FROM residents WHERE id=3')
  for(const table of tables)expect(await count(table)).toBe(0)
 })
})
