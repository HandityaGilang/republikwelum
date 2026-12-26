import {env} from 'cloudflare:workers'
import {createExecutionContext} from 'cloudflare:test'
import {describe,it,expect,beforeEach} from 'vitest'
import worker from '../src/index.js'
import {newToken,sessionStatement} from '../src/sessions.js'

const db=env.DB
beforeEach(async()=>{await db.batch(['DELETE FROM residents','DELETE FROM login_links'].map(sql=>db.prepare(sql)))})

async function call(method,path,{body,cookie}={}){
 const response=await worker.fetch(new Request(env.PUBLIC_ORIGIN+path,{method,headers:{Origin:env.PUBLIC_ORIGIN,...cookie&&{Cookie:cookie}},body:body&&JSON.stringify(body)}),env,createExecutionContext())
 return {status:response.status,body:await response.json(),cache:response.headers.get('Cache-Control')}
}
async function signIn(id,{arrived=true}={}){
 const made=await newToken(),nonce=crypto.randomUUID(),now=Date.now()
 await db.batch([
  db.prepare("INSERT INTO residents (id,igsid,name,name_key,birth_year,consent_at,consent_version,created_at,arrived_at,ktw) VALUES (?1,?2,?2,?2,2000,0,'1',0,?3,?4)").bind(id,'ig'+id,arrived?1:null,arrived?id:null),
  db.prepare('INSERT INTO login_links (token_hash,igsid,created_at,expires_at,used_at,used_by) VALUES (?1,?2,?3,?3,?3,?1)').bind(nonce,'ig'+id,now),
  sessionStatement(db,{hash:made.hash,nonce,agent:'test',now})
 ])
 return '__Host-welum='+made.token
}
const take=(cookie,address)=>call('POST','/api/me/home',{cookie,body:{address}})
const homes=async()=>(await db.prepare('SELECT resident_id,address FROM homes ORDER BY resident_id').all()).results

describe('homes',()=>{
 it('gives a contested address to one resident and leaves the other where they were',async()=>{
  const cookies=[await signIn(1),await signIn(2)]
  await take(cookies[0],'B1')
  await take(cookies[1],'B2')
  const answers=await Promise.all(cookies.map(cookie=>take(cookie,'Kos Melati · 101')))
  expect(answers.map(a=>a.status).sort()).toEqual([200,409])
  const winner=answers.findIndex(a=>a.status===200),loser=1-winner
  expect(answers[winner].body).toEqual({home:'Kos Melati · 101'})
  expect(answers[loser].body).toEqual({error:{code:'home_taken'}})
  expect(await homes()).toEqual([1,2].map((id,i)=>({resident_id:id,address:i===winner?'Kos Melati · 101':'B'+id})))
  expect((await call('GET','/api/me',{cookie:cookies[winner]})).body.home).toBe('Kos Melati · 101')
 },30000)
 it('moves in one request, freeing the old address, and leaves on delete',async()=>{
  const first=await signIn(1),second=await signIn(2)
  await take(first,'B1')
  expect((await take(first,'D4')).status).toBe(200)
  expect((await take(second,'B1')).status).toBe(200)
  expect(await homes()).toEqual([{resident_id:1,address:'D4'},{resident_id:2,address:'B1'}])
  expect((await call('DELETE','/api/me/home',{cookie:first})).body).toEqual({home:null})
  expect(await homes()).toEqual([{resident_id:2,address:'B1'}])
 })
 it('refuses a visitor, a resident still travelling and an address the game does not have',async()=>{
  const travelling=await signIn(1,{arrived:false}),arrived=await signIn(2)
  const refused=[[undefined,'B1',401,'no_session'],[travelling,'B1',409,'not_arrived'],
   [arrived,'B99',422,'no_such_address'],[arrived,['B1'],422,'no_such_address'],[arrived,undefined,422,'no_such_address']]
  for(const [cookie,address,status,code] of refused){
   const answer=await take(cookie,address)
   expect([answer.status,answer.body]).toEqual([status,{error:{code}}])
  }
  expect(await homes()).toEqual([])
 })
 it('lists taken addresses and nothing else',async()=>{
  await take(await signIn(1),'B1')
  const answer=await call('GET','/api/homes/taken')
  expect(answer.body).toEqual({taken:['B1']})
  expect(answer.cache).toBe('public, max-age=15')
 })
})
