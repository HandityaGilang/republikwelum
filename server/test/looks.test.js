import {env} from 'cloudflare:workers'
import {createExecutionContext} from 'cloudflare:test'
import {describe,it,expect,beforeEach} from 'vitest'
import worker from '../src/index.js'
import {newToken,sessionStatement} from '../src/sessions.js'
import {normalize,options} from '../../src/wardrobe.js'

const db=env.DB
beforeEach(async()=>{await db.batch(['DELETE FROM residents','DELETE FROM login_links'].map(sql=>db.prepare(sql)))})

async function call(method,path,{body,cookie}={}){
 const response=await worker.fetch(new Request(env.PUBLIC_ORIGIN+path,{method,headers:{Origin:env.PUBLIC_ORIGIN,...cookie&&{Cookie:cookie}},body:body&&JSON.stringify(body)}),env,createExecutionContext())
 return {status:response.status,body:await response.json(),cache:response.headers.get('Cache-Control')}
}
const resident=(id,arrived=true)=>db.prepare("INSERT INTO residents (id,igsid,name,name_key,birth_year,consent_at,consent_version,created_at,arrived_at,ktw) VALUES (?1,?2,?3,?3,1991,0,'1',0,?4,?5)").bind(id,'ig-secret-'+id,'warga '+id,arrived?1:null,arrived?id:null)
const look=id=>db.prepare("INSERT INTO looks (resident_id,look,saved_at) VALUES (?1,'{\"body\":1}',0)").bind(id)
async function signIn(id){
 const made=await newToken(),nonce=crypto.randomUUID(),now=Date.now()
 await db.batch([
  resident(id),
  db.prepare('INSERT INTO login_links (token_hash,igsid,created_at,expires_at,used_at,used_by) VALUES (?1,?2,?3,?3,?3,?1)').bind(nonce,'ig-secret-'+id,now),
  sessionStatement(db,{hash:made.hash,nonce,agent:'test',now})
 ])
 return '__Host-welum='+made.token
}
const stored=async()=>(await db.prepare('SELECT look FROM looks').all()).results.map(row=>JSON.parse(row.look))

describe('look',()=>{
 it('stores the catalogue keys only, and /api/me returns them',async()=>{
  const cookie=await signIn(7)
  const sent={body:2,hair:7,hat:2,top:options.top.length,skin:'1',cast:'leader',head:{gold:true}}
  const saved=normalize(sent,7)
  const answer=await call('POST','/api/me/look',{cookie,body:{look:sent}})
  expect([answer.status,answer.body]).toEqual([200,{look:saved}])
  expect(await stored()).toEqual([saved])
  expect(Object.keys(saved).sort()).toEqual(Object.keys(options).sort())
  for(const [key,index] of Object.entries(saved))expect(options[key][index+1]).toBeDefined()
  expect((await call('GET','/api/me',{cookie})).body.look).toEqual(saved)
 })
 it('refuses a body over 4 KB and anything that is not a look',async()=>{
  const cookie=await signIn(7)
  for(const body of [{look:{body:1},pad:'x'.repeat(5000)},{look:null},{look:[1]},{look:'body'},{}]){
   const answer=await call('POST','/api/me/look',{cookie,body})
   expect([answer.status,answer.body]).toEqual([422,{error:{code:'look_invalid'}}])
  }
  expect((await call('POST','/api/me/look',{body:{look:{}}})).status).toBe(401)
  expect(await stored()).toEqual([])
 })
})

describe('roster',()=>{
 it('holds arrived residents with a look, public fields only',async()=>{
  await db.batch([resident(1),look(1),resident(2),look(2),resident(3),resident(4,false),look(4),
   db.prepare("INSERT INTO homes (address,resident_id,taken_at) VALUES ('D1',1,0)")])
  const answer=await call('GET','/api/roster')
  expect(answer.cache).toBe('public, max-age=60')
  expect(answer.body.residents.sort((a,b)=>a.ktw<b.ktw?-1:1)).toEqual([
   {name:'warga 1',ktw:'WLM-000001',look:{body:1},district:'Griya Kulon'},
   {name:'warga 2',ktw:'WLM-000002',look:{body:1},district:null}
  ])
 })
 it('holds at most the limit, never more than 38',async()=>{
  await db.batch(Array.from({length:40},(_,i)=>[resident(i+1),look(i+1)]).flat())
  const size=async query=>(await call('GET','/api/roster'+query)).body.residents.length
  expect([await size('?limit=3'),await size(''),await size('?limit=1000'),await size('?limit=-1'),await size('?limit=x')]).toEqual([3,38,38,38,38])
 },30000)
})
