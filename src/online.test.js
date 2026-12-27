// The rules that make the server's answer win. Run: node --test src/online.test.js
import test from 'node:test'
import assert from 'node:assert/strict'

const page={hidden:false,querySelector:()=>({content:'/api'}),addEventListener(type,fn){this.shown=fn}}
globalThis.document=page
const storage=()=>Object.create({getItem(key){return Object.hasOwn(this,key)?this[key]:null},setItem(key,value){this[key]=String(value)},removeItem(key){delete this[key]}})
globalThis.localStorage=storage();globalThis.sessionStorage=storage()
globalThis.history={state:null,replaceState(value){this.state=value}}
const {api}=await import('./api.js')
const {allowed,arrived,deleteAccount,endDevice,endSession,handoffLink,logout,nextArrivals,refreshCity,refreshMe,sendLook,start,state,takeHome,ui}=await import('./online.js')

const MIN=60000,ok=data=>new Response(JSON.stringify(data)),no=(status,code)=>new Response(JSON.stringify({error:{code}}),{status})
const resident={name:'Budi',state:'resident',ticket:{departAt:900000,seat:3},ktw:'WLM-000007',home:'B1',look:{hair:2}}
const other={name:'Raka',state:'resident',ticket:{departAt:900000,seat:4},ktw:'WLM-000008',home:'B9',look:{hair:4}}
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
 globalThis.fetch=async path=>path==='/api/me'?ok(resident):path==='/api/me/home'?no(409,'home_taken'):ok({taken:['B1','B2']})
 await assert.rejects(takeHome('B2'),{code:'home_taken'})
 assert.equal(state.me.home,'B1');assert.deepEqual(state.taken,['B1','B2'])
})

test('a move whose answer is lost counts when the server has made it',async()=>{
 const lost=async()=>{throw TypeError('network')}
 let home='B1',commits=true,after=null
 const server=path=>{
  if(path==='/api/me')return after?.()??Promise.resolve(ok({...resident,home}))
  if(commits)home='B2'
  after=probe
  return lost()
 }
 let probe=null
 await signIn();globalThis.fetch=server
 await takeHome('B2')
 assert.equal(state.me.home,'B2')
 // Lost on the way there: still at the old home, and that much is certain.
 home='B1';commits=false;after=null
 await signIn();globalThis.fetch=server
 await assert.rejects(takeHome('B2'),error=>error.status===0&&!error.unsure)
 assert.equal(state.me.home,'B1')
 // The second question is lost as well: nobody knows.
 after=null;probe=lost
 await signIn();globalThis.fetch=server
 await assert.rejects(takeHome('B2'),{status:0,unsure:true})
})

test('a deletion whose answer is lost still ends as a deletion',async()=>{
 const me={name:resident.name,ktw:resident.ktw},lost=async()=>{throw TypeError('network')}
 // answers: what /me says each time it is asked. The deletion itself never gets an answer.
 const server=(...answers)=>{globalThis.fetch=async path=>path==='/api/me'&&!answers.length?lost():answers.shift()()}
 const yes=async()=>ok(resident),gone=async()=>no(401,'no_session')
 const live=async()=>{await signIn();state.roster=[me,{name:'Raka',ktw:other.ktw}]}

 await live();server(yes,lost,gone)
 await deleteAccount()
 assert.equal(state.me,null);assert.equal(state.deleted,true)
 assert.deepEqual(state.roster.map(r=>r.name),['Raka'])

 // The account is still there, so a session that ends later is no deletion.
 await live();server(yes,lost,yes)
 await assert.rejects(deleteAccount(),error=>error.status===0&&!error.unsure)
 assert.equal(state.me.name,'Budi')
 endSession()
 assert.equal(state.deleted,false);assert.equal(state.roster.length,2)

 // No answer to either question; the second try, or a poll, learns that it had worked.
 await live();server(yes,lost,lost)
 await assert.rejects(deleteAccount(),{status:0,unsure:true})
 server(gone)
 await assert.rejects(deleteAccount(),{status:401})
 assert.equal(state.deleted,true)

 // Unsure, but the resident is still there and logs out.
 await live();server(yes,lost,lost)
 await assert.rejects(deleteAccount(),{unsure:true})
 server(yes,async()=>ok({ok:true}))
 await logout();endSession()
 assert.equal(state.deleted,false)

 // Unsure, then a poll finds the account alive: a session ended elsewhere later is no deletion.
 await live();server(yes,lost,lost)
 await assert.rejects(deleteAccount(),{unsure:true})
 server(yes)
 await refreshMe()
 endSession()
 assert.equal(state.deleted,false)
})

test('nothing tells of a move before the one who asked for it',async()=>{
 await signIn()
 const told=[]
 ui.changed=what=>told.push(what)
 let commit
 globalThis.fetch=path=>path==='/api/me/home'?new Promise(done=>{commit=()=>done(ok({home:'B2'}))}):Promise.resolve(ok(commit?{...resident,home:'B2'}:resident))
 const move=takeHome('B2')
 await flush();await flush()
 // The server has moved the resident; a poll gets there before the answer to the move.
 await refreshMe()
 assert.deepEqual(told,[])
 commit();await move
 assert.deepEqual(told,['home']);assert.equal(state.me.home,'B2')
 ui.changed=null
})

test('an answer asked for before a change cannot undo it',async()=>{
 await signIn()
 // Every other time /me is asked, the answer waits: refreshMe first, then the check before the write.
 let answer,held=false
 globalThis.fetch=path=>path!=='/api/me'?Promise.resolve(ok(path==='/api/me/home'?{home:'B2'}:{look:{hair:5}})):
  (held=!held)?new Promise(done=>{answer=done}):Promise.resolve(ok(resident))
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

test('a page that shows one resident writes nothing once the browser is signed in as another',async()=>{
 const acts={delete:deleteAccount,logout,home:()=>takeHome('B2'),look:()=>sendLook({hair:1}),handoff:handoffLink,device:()=>endDevice(5)}
 // The one on the screen may have arrived or still be waiting for the vehicle.
 for(const shown of [resident,{...resident,state:'queued',ktw:null,home:null}])for(const [name,act] of Object.entries(acts)){
  globalThis.fetch=async()=>no(401,'no_session')
  await refreshMe()
  globalThis.fetch=async()=>ok(shown)
  await refreshMe()
  let switched=0
  const writes=[]
  ui.switched=()=>switched++
  globalThis.fetch=async(path,{method})=>{if(method!=='GET')writes.push(method+' '+path);return ok(path==='/api/me'?other:{})}
  await assert.rejects(act(),{code:'other_resident'},name)
  assert.deepEqual(writes,[],name);assert.equal(switched,1,name)
  // The page still belongs to the first one, so a second try is stopped as well.
  assert.equal(state.me.name,'Budi',name)
  await assert.rejects(act(),{code:'other_resident'},name)
  assert.deepEqual(writes,[],name)
 }
 ui.switched=null
})

test('a resident whose vehicle arrives is still the same one',async()=>{
 globalThis.fetch=async()=>no(401,'no_session')
 await refreshMe()
 globalThis.fetch=async()=>ok({...resident,state:'queued',ktw:null})
 await refreshMe()
 ui.switched=()=>assert.fail('taken for somebody else')
 // The development arrival moves the departure as well.
 globalThis.fetch=async()=>ok({...resident,ticket:{departAt:600000,seat:3}})
 await refreshMe()
 assert(arrived())
 ui.switched=null
})

test('what the browser keeps belongs to one resident',async()=>{
 const signInAs=async who=>{globalThis.fetch=async()=>ok(who);await refreshMe();assert.equal(state.me.name,who.name)}
 const left=()=>[...Object.keys(localStorage),...Object.keys(sessionStorage)].filter(key=>!key.startsWith('welum.warga')).sort()
 const live=()=>{
  for(const key of ['welum.economy.v1','welum.hunian.v1','welum.room.v1.B1','welum.room.v1.B1.move','welum.pay.v1.farm.2026-12-27.1','welum.daily.2026-12-27.farm','welum.fm.settings'])localStorage.setItem(key,'{}')
  localStorage.setItem('welum.tiket.v1',resident.name)
  for(const key of ['welum.page.v1','welum.ajakan.v1','welum.lastSpawn'])sessionStorage.setItem(key,'1')
  history.state={welum:{visitor:{name:resident.name}}}
 }
 endSession()
 sessionStorage.removeItem('welum.ganti.v1')
 await signInAs(resident);live()
 const all=left()
 endSession()
 assert.deepEqual(left(),all,'a logout keeps everything')
 await signInAs(resident)
 assert.deepEqual(left(),all,'the same resident finds it again');assert(history.state)

 endSession();await signInAs(other)
 // The one key added is the notice that this tab changed hands, however it came to load again.
 assert.deepEqual(left(),['welum.fm.settings','welum.ganti.v1'],'another resident starts empty');assert.equal(history.state,null)
 sessionStorage.removeItem('welum.ganti.v1')

 // The name was given up by a deletion elsewhere and taken by a newcomer.
 endSession();await signInAs(resident);live()
 endSession();await signInAs({...resident,ticket:{departAt:9900000,seat:1},ktw:'WLM-000090'})
 assert.equal(localStorage.getItem('welum.economy.v1'),null)
 sessionStorage.removeItem('welum.ganti.v1')

 endSession();await signInAs(resident);live();sessionStorage.removeItem('welum.ganti.v1')
 globalThis.fetch=async(path,{method})=>ok(method==='GET'?resident:{ok:true})
 await deleteAccount()
 assert.deepEqual(left(),['welum.fm.settings'],'a deletion clears it at once');assert.equal(history.state,null)
 assert.equal(Object.keys(localStorage).length,1,'nor does it remember whose it was')
})

test('a ticket is still greeted when the development arrival moves its departure',async()=>{
 globalThis.fetch=async()=>ok({...resident,state:'queued',ktw:null})
 endSession();await refreshMe()
 localStorage.setItem('welum.tiket.v1',resident.name)
 globalThis.fetch=async()=>ok({...resident,ticket:{departAt:600000,seat:3}})
 await refreshMe()
 assert.equal(localStorage.getItem('welum.tiket.v1'),resident.name)
 assert.equal(sessionStorage.getItem('welum.ganti.v1'),null)
 endSession()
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

test('coming back to the tab finds out that somebody else signed in',async()=>{
 await signIn()
 let switched=0
 ui.switched=()=>switched++
 let who=resident
 globalThis.fetch=async path=>path==='/api/me'?ok(who):path==='/api/city'?no(500,'server_error'):ok({residents:[]})
 // A full poll first: the next one is far off, so only the return itself can ask again.
 page.hidden=false;page.shown();await new Promise(done=>setTimeout(done,20))
 page.hidden=true;page.shown()
 assert.equal(switched,0)
 who=other
 page.hidden=false;page.shown();await flush();await flush()
 page.hidden=true;page.shown()
 ui.switched=null
 assert(switched);assert.equal(state.me.name,'Budi')
})
