import {cafes} from '../../src/cafe-sites.js'
import {profiles} from '../../src/tokoh.js'
import {pathTo} from '../../src/interior.js'
import {cabin,stops as busStops} from '../../src/transit.js'
import {spawnZones,spawnPoint,walks,routes} from '../../src/life.js'
import {plots,buildings,buildHouse} from '../../src/housing.js'
import {bindCamera} from '../../src/camera.js'
import assert from 'node:assert/strict'
import {traffic} from '../../src/traffic.js'
import {TX,TZ} from '../../src/roads.js'
import {cities} from '../../src/welakarta.js'
import {landscape} from '../../src/town.js'
import {open} from '../../src/engine.js'
import {schedule,journey,position} from '../../src/hub.js'
import fs from 'node:fs'
// The only DOM object the landscape needs in this check is a shop sign canvas.
globalThis.document={createElement:()=>({getContext:()=>({fillRect(){},fillText(){},strokeText(){},beginPath(){},ellipse(){},stroke(){}})})}
landscape()
const city=cities[0]
const planes=city.build()
assert.equal(planes.length,2)
assert.equal(cafes.size,4)
for(const site of cafes.values())assert(open(site.x,site.z),site.name+' exit blocked')
for(const p of profiles)assert.equal(open(p.x,p.z),!p.seated,p.name+' placement')
assert.equal(open(-33,7.3),false)
assert.equal(open(14.5,1),false)
assert.equal(open(14.5,5),true)
assert.equal(open(0,-5.66),false)
assert.equal(open(46,-5.66),true)
const queue=[[-33,10]],seen=new Set(['-33,10'])
for(const [x,z] of queue){
 for(const [a,b] of [[x+1,z],[x-1,z],[x,z+1],[x,z-1]]){
 const key=a+','+b
 if(!seen.has(key)&&open(a,b)&&open((a+x)/2,(b+z)/2)){seen.add(key);queue.push([a,b])}
 }
}
for(let z=47;z<=64;z+=.2)assert(open(-61.5,z),'Kulon path blocked at '+z)
for(let x=-80;x<=-43;x+=.2)assert(open(x,56),'Bridge path blocked at '+x)
for(const [name,,,,x,z] of city.areas){
 assert(open(x,z),name+' spawn blocked')
 assert(seen.has(Math.round(x)+','+Math.round(z)),name+' unreachable')
}
for(const [x,z] of [ ...[26,36].flatMap(z=>[58,65,72,79].map(x=>[x,z])),[70,18],[81,18]]){
 assert(!open(x,z),'Building must block movement')
 assert(seen.has(x+','+(z+4)),'Entrance inaccessible at '+x+','+z)
}
for(const x of [-23,-16,-9])assert(seen.has(x+',19')&&!open(x,16),'Shop entrance '+x)
for(const z of [22.35,28.1]){
 assert(open(-25.46,z)&&seen.has('-25,'+Math.round(z)),'West plaza aisle blocked')
}
assert(!open(-6.54,25)&&open(-7.7,25.6),'Es Teh counter or approach')
for(const [x,z] of [[-25,20],[-25,25],[-7,21],[-7,30]])assert(seen.has(x+','+z))
for(const path of [...walks,...routes])for(const [i,[x,z]] of path.entries()){
 const [a,b]=path[(i+1)%path.length]
 for(let j=0;j<=60;j++)assert(open(x+(a-x)*j/60,z+(b-z)*j/60),'Route '+x+','+z+' to '+a+','+b)
}
for(const b of buildings)assert(seen.has(Math.round(b.x)+','+Math.round(b.z+5)),b.name)
for(const p of plots)assert(open(p.x,p.z)&&seen.has(p.x+','+(p.z+5)),p.name)
buildHouse(0,1)
assert(!open(plots[0].x,plots[0].z))
assert.throws(()=>buildHouse(0,2))
buildHouse(11,2)
assert(!open(-51,42))
for(const b of buildings)assert(open(b.x-.78,b.z+4.23),b.name+' return point blocked')
for(const [i,p] of plots.entries()){
 if(p.badge.visible)buildHouse(i,i%3)
 for(const offset of [-1.15,1.3])assert(open(p.x+offset,p.z+3.53),p.name+' return point blocked')
}
for(const z of [22,32])for(const x of [-72,-65,-58,-51])assert(seen.has(x+','+(z+5)))
for(const [i,[name]] of spawnZones.entries()){
 const rng=()=>i/spawnZones.length
 const point=spawnPoint([],null,rng)
 assert.equal(point.name,name)
 assert.notEqual(spawnPoint([],name,rng).name,name)
 const other=spawnPoint([point],null,rng)
 assert(Math.hypot(point.x-other.x,point.z-other.z)>=1.25)
 for(let j=0;j<50;j++){
  let first=true
  const {x,z}=spawnPoint([],null,()=>{if(first){first=false;return rng()}return j/50})
  assert(open(x,z)&&seen.has(Math.round(x)+','+Math.round(z)),name+' unreachable spawn')
 }
}
console.log(spawnZones.length,'player spawn zones OK')
console.log(city.areas.length,'destinations connected,',seen.size,'reachable grid points')
for(const r of schedule){
 const v={position:{},rotation:{}}
 for(let i=0;i<10;i++){
 const t=r.first+i*r.period
 assert.equal(journey(r,t-1).left,1)
 assert.equal(journey(r,t).number,i+2)
 assert.equal(journey(r,t).left,r.period)
 if(r.type==='plane'){
  const id=i%2
  for(const dt of [0,10,45,90]){
   position(r,t+dt,v,id)
   assert.equal(v.phase,'parkir')
   assert.deepEqual([v.position.x,v.position.z,v.position.y],[id?56:40,-40,.09])
  }
 }else{
  position(r,t,v);assert.equal(v.position.x,2)
  position(r,t+21,v);assert(v.position.x>10)
 }
 }
}
for(let t=0;t<360;t+=.25){
 planes.forEach((p,i)=>position(schedule[1],t,p,i))
 for(const p of planes)if(p.position.y<.2&&p.position.x>20&&p.position.x<86)assert(open(p.position.x,p.position.z),'Blocked aircraft path')
 assert(planes.some(p=>p.phase==='parkir'))
 assert(planes[0].position.distanceTo(planes[1].position)>10)
}
console.log('Two aircraft, staggered arrivals and parking OK')
// Four train cycles, including queue release at both crosswalks.
for(const s of busStops){
 assert(open(s.wx,s.wz)&&open(s.sx,s.sz)&&seen.has(Math.round(s.sx)+','+Math.round(s.sz)),s.name)
 const [[x,z]]=pathTo({x:s.sx,z:s.sz},{x:s.wx,z:s.wz},(x,z)=>Math.abs(x-s.x)<9&&Math.abs(z-s.sz)<6&&open(x,z))
 assert(Math.hypot(x-s.wx,z-s.wz)<.14,s.name)
}
const calls=[]
const fleet=traffic(),train={position:{}}
let pickups=0,stopped=false
const initialModels=new Set(fleet.lanes.flatMap(l=>l.list.map(p=>p.g)))
const totals=[0,0],passes=new Set(),waiting=new Set()
for(const l of fleet.lanes)totals[Number(l.outer)]+=l.list.length
assert.deepEqual(totals,[16,17])
for(let i=1;i<=7200;i++){
 const t=i/20
 fleet.update(t,.05)
 if(fleet.bus.at&&calls.at(-1)!==fleet.bus.at.i)calls.push(fleet.bus.at.i)
 const cab=fleet.pickup.g.position
 if(cab.x>-24&&cab.x<-5){
  for(const offset of [-.56,0,.56])assert(open(cab.x,cab.z+offset),'Pickup lane blocked')
 }
 if(fleet.pickup.wait>0){
  if(!stopped)pickups++
  assert(Math.abs(fleet.pickup.g.position.z-1.91)<.01)
  assert(Math.abs(fleet.pickup.s+12)<.01)
  assert.equal(fleet.pickup.v,0)
 }
 stopped=fleet.pickup.wait>0
 position(schedule[0],t,train)
 let junctionAxis=-1
 for(const l of fleet.lanes){
  for(const [j,v] of l.list.entries()){
   const {x,z}=v.g.position
   ;(l.kinds??=new Set()).add(v.g.userData.kind)
   if(v.detached){
    assert(z<2.1&&x>=-18&&x<=-12)
    continue
   }
   const ahead=l.list[(j+(l.list[(j+1)%l.list.length].detached?2:1))%l.list.length]
   assert((ahead.s-v.s+l.length)%l.length>=l.space-.001,'Antrean terlalu rapat')
   const radius=Math.hypot(x-TX,z-TZ)
   assert(radius>(l.outer?2.5:2.86),'Kendaraan mengenai Tugu')
   if(radius<5.5){
    passes.add(l)
    assert(junctionAxis===-1||junctionAxis===l.axis,'Lalu lintas silang di Tugu')
    junctionAxis=l.axis
   }
   if(v.v<.05)waiting.add(l.axis)
   if(l.axis&&Math.abs(z+5.66)<(l.outer?2.1:2.83)){
    assert(x<=train.position.x-31.5||x>=train.position.x+4,'Perlintasan belum bebas')
   }
  }
 }
}
const finalModels=new Set(fleet.lanes.flatMap(l=>l.list.map(p=>p.g)))
finalModels.add(fleet.bus.g)
assert.equal(finalModels.size,33)
assert(calls.length>=12,calls.join())
calls.forEach((v,i)=>assert.equal(v,i%busStops.length))
console.log(calls.length,"bus calls in sequence")
assert([...finalModels].some(g=>!initialModels.has(g)))
assert(pickups>=4)
console.log(pickups,'station pickups OK')
assert.equal(passes.size,8)
assert.equal(waiting.size,2)
for(const lane of fleet.lanes){
 assert(lane.kinds.has('Motor')&&lane.kinds.has('Mobil'))
}
console.log('32 mixed vehicles, 8 lane flows and 4 train cycles OK')
const canvas={setPointerCapture(){}},events=[]
bindCamera(canvas,{
 start(){},pan:(x,y)=>events.push(['pan',x,y]),
 rotate:(x,y)=>events.push(['rotate',x,y]),zoom:f=>events.push(['zoom',f])
})
const point=(button,clientX,clientY,pointerId=1,pointerType='mouse')=>({pointerId,pointerType,button,clientX,clientY})
for(const button of [0,2]){
 canvas.onpointerdown(point(button,0,0))
 canvas.onpointermove(point(-1,10,3))
 canvas.onpointermove(point(-1,11,8))
 canvas.onpointerup(point(button,11,8))
 canvas.onpointermove(point(-1,18,9))
}
assert.deepEqual(events,[['pan',10,3],['pan',1,5],['rotate',10,3],['rotate',1,5]])
events.length=0
canvas.onpointerdown(point(0,0,0,2,'touch'))
canvas.onpointermove(point(-1,5,0,2,'touch'))
canvas.onpointerdown(point(0,15,0,3,'touch'))
canvas.onpointermove(point(-1,25,0,3,'touch'))
canvas.onpointercancel({pointerId:3})
canvas.onlostpointercapture({pointerId:2})
canvas.onpointermove(point(-1,22,8,2,'touch'))
canvas.oncontextmenu({preventDefault:()=>events.push('menu blocked')})
assert.deepEqual(events,[['rotate',5,0],['zoom',.5],'menu blocked'])
console.log('Mouse pan, orbit, touch, pinch and release OK')
const page=fs.readFileSync('Republik-Welum.html','utf8')
for(const name of ['Track_12','Track_13','Track_14','Dimas-Selamat-Datang-1','Welum-FM-01','Mikrofonnya-Sudah-Nyala-2']){
 assert(page.includes(fs.readFileSync('assets/audio/'+name+'.mp3').toString('base64')),name)
}
assert(!page.includes('elevenlabsusercontent'))
console.log('20 arrivals and offline audio OK')

// One lost brace, or one comment left open, makes the browser drop every rule after it, and nothing else fails.
for(const name of ['src','server/pages'].flatMap(dir=>fs.readdirSync(dir).filter(f=>f.endsWith('.css')).map(f=>dir+'/'+f))){
 let depth=0
 const css=fs.readFileSync(name,'utf8'),skip=/\/\*[^]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g
 assert(!css.replace(skip,'').includes('/*'),name+': a comment left open')
 for(const [mark] of css.matchAll(/\/\*[^]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|[{}]/g)){
  if(mark==='{')depth++
  if(mark==='}')depth--
  assert(depth>=0,name+': a closing brace too many')
 }
 assert.equal(depth,0,name+': unclosed braces')
}

const testBus=cabin()
const riders=Array.from({length:9},()=>({}))
for(const person of riders.slice(0,8))assert(testBus.assign(person,'1A'))
assert.equal(testBus.count,8)
assert.equal(new Set(testBus.seats.map(s=>s.occupant)).size,8)
assert.equal(testBus.assign(riders[8]),null)
testBus.release(riders[0])
assert.equal(testBus.assign(riders[1],'1A').id,'1A')
assert.equal(testBus.count,7)
assert.equal(testBus.assign(riders[8],'1A').id,'1B')
console.log('Bus capacity, seat fallback, transfer and release OK')
