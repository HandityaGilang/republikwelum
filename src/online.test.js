// The rules that make the server's answer win. Run: node --test src/online.test.js
import test from 'node:test'
import assert from 'node:assert/strict'

const page={hidden:false,querySelector:()=>({content:'/api'}),addEventListener(type,fn){this.shown=fn}}
globalThis.document=page
const {api}=await import('./api.js')
const {allowed,arrived,nextArrivals,refreshCity,refreshMe,sendLook,start,state,takeHome,ui}=await import('./online.js')

const MIN=60000,ok=data=>new Response(JSON.stringify(data)),no=(status,code)=>new Response(JSON.stringify({error:{code}}),{status})
const resident={name:'Budi',state:'resident',ktw:'WLM-000007',home:'B1',look:{hair:2}}
const flush=()=>new Promise(setImmediate)
async function signIn(){
 globalThis.fetch=async()=>ok(resident)
 await refreshMe()
 assert(arrived())
}

test('a vehicle on its way stays on the board until it lands',()=>{
 const base=30*MIN*1000 // an even quarter hour, so a train
 const next={departAt:base,arriveAt:base+5*MIN,vehicle:'kereta',count:4}
 const board=now=>nextArrivals(next,now).map(a=>[a.vehicle,(a.arriveAt-now)/MIN,a.count])
 assert.deepEqual(board(base-MIN),[['kereta',6,4],['pesawat',21,null]])
 assert.deepEqual(board(base-12*MIN),[['pesawat',2,null],['kereta',17,4]])
 // The answer is older than the departure it names.
 assert.deepEqual(board(base+4*MIN),[['kereta',1,4],['pesawat',16,null]])
 assert.deepEqual(board(base+5*MIN),[['pesawat',15,null],['kereta',30,null]])
})

test('an ended session makes the page a visitor and tells the interface once',async()=>{
 await signIn()
 let told=0,asked=null
 ui.changed=()=>told++;ui.visitorAction=name=>{asked=name}
 assert.equal(allowed('jalan'),true)
 globalThis.fetch=async()=>no(401,'no_session')
 await assert.rejects(api('/me/sessions'),{status:401,code:'no_session'})
 await assert.rejects(api('/me/sessions'),{status:401,code:'no_session'})
 assert.equal(state.me,null);assert.equal(told,1)
 assert.equal(allowed('jalan'),false);assert.equal(asked,'jalan')
 ui.changed=ui.visitorAction=null
 assert.equal(allowed('jalan'),false)
})

test('a resident on the way can only watch',async()=>{
 globalThis.fetch=async()=>ok({...resident,state:'travelling',ktw:null,home:null})
 await refreshMe()
 assert.equal(allowed('hunian'),false)
})

test('a failed request keeps the last good state',async()=>{
 await signIn()
 globalThis.fetch=async()=>ok({now:1,population:12,news:[],ads:[]})
 await refreshCity()
 for(const broken of [async()=>{throw TypeError('network')},async()=>no(500,'server_error'),async()=>new Response('<html>')]){
  globalThis.fetch=broken
  await refreshCity();await refreshMe()
  assert.equal(state.city.population,12);assert.equal(state.me.name,'Budi')
 }
})

test('a refused home keeps the old one and learns what is taken',async()=>{
 await signIn()
 globalThis.fetch=async path=>path==='/api/me/home'?no(409,'home_taken'):ok({taken:['B1','B2']})
 await assert.rejects(takeHome('B2'),{code:'home_taken'})
 assert.equal(state.me.home,'B1');assert.deepEqual(state.taken,['B1','B2'])
})

test('an answer asked for before a change cannot undo it',async()=>{
 await signIn()
 let answer
 globalThis.fetch=path=>path==='/api/me'?new Promise(done=>{answer=done}):Promise.resolve(ok(path==='/api/me/home'?{home:'B2'}:{look:{hair:5}}))
 let late=refreshMe()
 await takeHome('B2');answer(ok(resident));await late
 assert.equal(state.me.home,'B2')
 late=refreshMe()
 await sendLook({hair:9});answer(ok(resident));await late
 assert.deepEqual(state.me.look,{hair:5})
 // The session ends while an older answer is still on its way.
 late=refreshMe()
 const slow=answer
 globalThis.fetch=async()=>no(401,'no_session')
 await assert.rejects(api('/me/sessions'),{code:'no_session'})
 slow(ok(resident));await late
 assert.equal(state.me,null)
})

test('polling stops while hidden, resumes on return and never stacks',async t=>{
 t.mock.timers.enable({apis:['setTimeout','Date']})
 let polls=0
 globalThis.fetch=async path=>{
  if(path==='/api/city'){polls++;return no(500,'server_error')}
  return path==='/api/me'?no(401,'no_session'):ok({residents:[]})
 }
 await start();assert.equal(polls,1)
 t.mock.timers.tick(30000);await flush();assert.equal(polls,2)
 page.hidden=true;page.shown()
 t.mock.timers.tick(300000);await flush();assert.equal(polls,2)
 page.hidden=false;page.shown();page.shown()
 t.mock.timers.tick(1);await flush();assert.equal(polls,3)
 t.mock.timers.tick(30000);await flush();assert.equal(polls,4)
 page.hidden=true;page.shown()
})
