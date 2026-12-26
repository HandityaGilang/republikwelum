import {env} from 'cloudflare:workers'
import {createExecutionContext} from 'cloudflare:test'
import {describe,it,expect,vi,afterAll} from 'vitest'
import worker from '../src/index.js'
import {createLink} from '../src/links.js'
import {processArrivals} from '../src/queue.js'

const db=env.DB
let clock=1_800_000_000_000
vi.spyOn(Date,'now').mockImplementation(()=>clock)
afterAll(()=>vi.restoreAllMocks())

const call=(path,init={})=>worker.fetch(new Request(env.PUBLIC_ORIGIN+path,init),env,createExecutionContext())
async function register(igsid,name){
 const {token}=await createLink(db,{igsid,now:clock})
 await call('/api/entry/register',{method:'POST',headers:{Origin:env.PUBLIC_ORIGIN},body:JSON.stringify({token,name,birthDate:'1995-04-03',consent:true})})
}
const search=(q,ip='192.0.2.1')=>call('/api/residents?q='+encodeURIComponent(q),{headers:{'CF-Connecting-IP':ip}})

describe('city and search',()=>{
 it('counts arrived residents only, and shows only public facts',async()=>{
  await register('ig-budi','Budi')
  await register('ig-under','Bu_ana')
  await processArrivals(db,clock+3600000)
  clock+=3600000
  await register('ig-queue','Buyung')
  const response=await call('/api/city')
  expect(response.headers.get('Cache-Control')).toBe('public, max-age=15')
  const city=await response.json()
  expect(city.now).toBe(clock)
  expect(city.population).toBe(2)
  expect(city.config).toEqual({followRequired:true,minAge:18,igHandle:env.IG_HANDLE,adContact:env.AD_CONTACT})
  expect(city.next.count).toBe(1)
  expect(city.next.departAt).toBeGreaterThan(clock)
  expect(city.news).toHaveLength(1)
  expect(Object.keys(city.news[0]).sort()).toEqual(['at','district','kind','text'])
  expect(city.ads).toEqual([])

  const found=(await (await search(' BU')).json()).residents
  expect(found.map(card=>card.name).sort()).toEqual(['Bu_ana','Budi'])
  expect(Object.keys(found[0]).sort()).toEqual(['arrivedAt','district','ktw','name'])
  // '_' is a letter of a name, not a wildcard.
  expect((await (await search('b_')).json()).residents).toEqual([])
  expect((await (await search('b')).json()).residents).toEqual([])
  for(const body of [city,found])expect(JSON.stringify(body)).not.toMatch(/ig-|1995|igsid|birth|token|hash/i)
 })
 it('limits searches to 30 a minute per address',async()=>{
  for(let i=0;i<30;i++)expect((await search('bu','192.0.2.9')).status).toBe(200)
  const refused=await search('bu','192.0.2.9')
  expect([refused.status,await refused.json()]).toEqual([429,{error:{code:'slow_down'}}])
  expect((await search('bu','192.0.2.10')).status).toBe(200)
  expect(JSON.stringify((await db.prepare('SELECT key FROM rate').all()).results)).not.toContain('192.0.2')
  clock+=60000
  expect((await search('bu','192.0.2.9')).status).toBe(200)
 })
})
