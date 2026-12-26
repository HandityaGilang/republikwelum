import {createBus} from './transit.js'
import {cycle} from './cycles.js'
import {world,group,box,tube,ball,beam,teal,gold,red,cream,dark,PI} from './engine.js'
import {TX,TZ,phase,lights} from './roads.js'

const ink=0x262b36,glass=0x254456,silver=0xbabfb7
const paints=[0xe64a39,0xfff3ce,0x2d99b1,0xffac2c,0x3f7d61,0x6f70aa,0xef7757,0x77cbc5,0x3c5069]
const skins=[0xf3b478,0xc47a51,0xa4623d,0xe99a62]
function tire(g,x,z,r,depth){
 tube(g,ink,x,r,z,r,depth,1,12).rotation.x=PI/2
 tube(g,silver,x,r,z,r*.56,depth+.018,1,10).rotation.x=PI/2
}
export function car(g,i){
 const paint=paints[(i*5+2)%paints.length],van=i%7===0,taxi=i%7===2,pickup=i%7===3,suv=i%7===4,compact=i%7===5,boxVan=i%7===6
 const c=van?(i%2?teal:0x3573bc):taxi?0xffbd26:paint
 const h=van?1.72:suv?1.63:compact?1.49:1.37,roof=van?cream:i%3===0?0xfff0da:c
 const l=van||pickup||suv||boxVan?3.45:compact?2.72:3.06
 box(g,-2,0,.014,0,l+.15,.008,1.56)
 box(g,ink,0,.39,0,l-.23,.26,1.29)
 box(g,c,0,.702,0,l,.57,1.46)
 const cab=pickup||boxVan,center=cab?.78:compact?-.23:-.18,width=cab?1.32:van?2.97:suv?2.56:compact?1.66:1.92
 box(g,glass,center,(h+.92)/2,0,width,h-.91,1.315)
 box(g,roof,center,h+.04,0,width+.05,.115,1.354)
 if(pickup){
  box(g,ink,-.84,1,0,1.69,.04,1.22)
  for(const s of [-1,1])box(g,c,-.84,1.13,s*.67,1.73,.31,.12)
  box(g,c,-1.66,1.13,0,.12,.31,1.34)
  for(const s of [-1,1])box(g,s<0?0xa26939:gold,-.5,1.22,s*.29,.72,.4,.53)
 }
 if(boxVan){
  box(g,cream,-.834,1.44,0,1.78,1.32,1.51)
  for(const s of [-1,1])box(g,c,-.834,1.46,s*.76,1.8,.32,.02)
 }
 if(suv)for(const s of [-1,1])box(g,ink,0,h+.15,s*.51,1.99,.1,.09)
 if(taxi){box(g,ink,-.14,h+.134,0,.33,.11,.72);box(g,-1,-.14,h+.202,0,.28,.12,.59)}
 if(!van&&!cab&&!suv&&!compact){
  box(g,glass,.89,1.155,0,.13,.55,1.308).rotation.z=.49
  box(g,c,1.32,.992,0,.47,.056,1.39)
 }
 for(const s of [-1,1]){
  if(van)box(g,gold,0,.695,s*.736,l,.19,.022)
  for(const x of (van?[-1.61,-.89,-.12,.63,1.27]:[center-width/2,center,center+width/2]))
   box(g,c,x,(h+.934)/2,.663*s,.084,h-.894,.056)
  box(g,ink,center+width/2-.08,1.043,.788*s,.204,.128,.19)
  box(g,-1,l/2+.012,.794,.465*s,.052,.202,.35)
  box(g,0xd83125,-l/2-.012,.789,.482*s,.045,.22,.31)
  box(g,ink,s*l/2,.487,0,.105,.12,1.4)
  box(g,cream,s*(l/2+.063),.553,0,.027,.13,.42)
  for(const a of [-1,1])tire(g,a*(l*.316),s*.69,.336,.198)
 }
 box(g,ink,l/2+.028,.77,0,.06,.15,.49)
}
function scooter(g,i){
 const skin=skins[i%skins.length],c=paints[(i*7+2)%paints.length],ojek=i%5===1,sport=i%5===2,classic=i%5===3,touring=i%5===4
 const jacket=ojek?0x12a65b:paints[(i+2)%paints.length],helmet=ojek?0x12a65b:paints[(i*5+1)%paints.length]
 box(g,-2,0,.012,0,1.91,.009,.62)
 tire(g,.61,0,.269,.171);tire(g,-.605,0,.269,.171)
 box(g,ink,0,.358,0,1.3,.14,.413)
 if(classic)box(g,c,-.48,.57,0,.96,.39,.59)
 else ball(g,c,-.43,.553,0,1.07,.57,.584)
 if(sport){
  ball(g,c,.26,.87,0,.74,.5,.58)
  box(g,glass,.63,1.22,0,.11,.43,.51).rotation.z=.49
  box(g,c,-.69,.82,0,.61,.16,.47).rotation.z=-.26
 }
 if(touring)for(const s of [-1,1]){
  box(g,ink,-.61,.61,s*.36,.61,.42,.23)
  box(g,silver,-.61,.81,s*.36,.63,.08,.25)
 }
 box(g,ink,-.287,.765,0,.92,.166,.479)
 box(g,classic?cream:c,.483,.687,0,classic?.14:.237,.684,classic?.68:.462).rotation.z=.218
 ball(g,c,.614,.504,0,.67,.198,.325)
 box(g,ink,.454,1.089,0,.126,.101,.877)
 ball(g,c,.516,1.083,0,.393,.364,.51)
 ball(g,-1,.681,1.097,0,.121,.202,.305)
 box(g,red,-.925,.626,0,.084,.113,.28)
 if(ojek){box(g,0x0b7049,-.69,1.054,0,.505,.535,.61);box(g,cream,-.69,1.16,0,.52,.091,.625)}
 ball(g,jacket,-.129,1.103,0,.608,.736,.601).rotation.z=-.17
 for(const s of [-1,1]){
  beam(g,ink,[-.17,.806,s*.18],[.209,.707,s*.265],.126)
  beam(g,ink,[.209,.71,s*.265],[.138,.419,s*.265],.106)
  box(g,cream,.187,.431,s*.272,.323,.128,.16)
  beam(g,jacket,[-.08,1.29,s*.218],[.335,1.092,s*.36],.102)
  ball(g,skin,.399,1.095,s*.357,.186)
  beam(g,dark,[.466,1.15,s*.297],[.49,1.344,s*.45],.023)
  ball(g,ink,.49,1.356,s*.45,.1,.134,.17)
 }
 ball(g,skin,.032,1.578,0,.628,.598,.592)
 ball(g,helmet,-.075,1.735,0,.793,.71,.727)
 ball(g,glass,.19,1.719,0,.462,.421,.706)
 box(g,helmet,.233,1.873,0,.403,.056,.643)
}

// Signed distance along a lane increases in the driving direction.
// Each lane keeps its own cyclic order, including the vehicle across the wrap.
const wrap=(n,len)=>((n+len/2)%len+len)%len-len/2
export function pose(lane,s,drift=0){
 const {axis,dir,outer}=lane
 const mid=axis?TZ:TX
 const d=dir*s-mid
 const a=Math.max(-PI,Math.min(PI,d*PI/6.1))
 const bend=outer?1.44:1.91
 const offset=(outer?3.04:1.08)+drift*Math.min(1,Math.abs(d)/8)+bend*(1+Math.cos(a))*.5
 const slope=-bend*Math.sin(a)*PI/12.2
 const across=mid+d
 const x=axis?TX+dir*offset:across,z=axis?across:TZ-dir*offset
 const y=.106+(axis ? .247*Math.min(1,Math.max(0,(2.74-Math.abs(z+5.66))/1.43)):0)
 const yaw=(dir<0?PI:0)-axis*PI/2+Math.atan(dir*slope)
 return {x,y,z,yaw}
}
function vehicle(bike,index){
 const g=group(world)
 if(index<0){cycle(g,index===-1);return g}
 g.userData.kind=bike?"Motor":"Mobil"
 if(bike)scooter(g,index);else car(g,index)
 g.traverse(a=>{if(a!==g){a.updateMatrix();a.matrixAutoUpdate=false}})
 return g
}
function lane(axis,dir,outer,draw,random){
 const length=axis?164:172,count=4
 const speed=outer?8.25:6.72,half=1.81,space=4.66
 // Random gaps with enough room at the seam, even for two vans.
 const weights=Array.from({length:count},()=>.22+random()**2)
 const total=weights.reduce((a,b)=>a+b,0)
 const list=[]
 let s=random()*length
 for(let j=0;j<count;j++){
  const bike=j<2?j===0:random()<.54
  const g=outer&&j===2?vehicle(true,dir===1?-1:-2):draw(bike)
  list.push({g,s:wrap(s,length),v:speed,pace:.64+random()*.68,drift:(random()-.5)*.34})
  s+=space+1+(length-count*(space+1))*weights[j]/total
 }
 const stops=[{s:dir*(axis?TZ:TX)-(axis&&dir===1?15.43:7.5)-half,early:axis&&dir===1?1.9:0}]
 const crossing=dir*(-3.54)-1.24-half
 return {axis,dir,outer,list,length,speed,space,stops,crossing}
}
// One vehicle in the outer lane serves the station once per circuit.
function pickupPose(s){
 const entry=s<-16
 const a=Math.min(1,Math.max(0,entry?(s+24)/6:(-4-s)/6))
 const blend=a*a*(3-2*a)
 return {x:s,y:.115,z:4.26-2.35*blend,yaw:Math.atan((entry?1:-1)*2.35*a*(1-a))}
}
function advance(lane,dt,t,recycle,yielding){
 const {list,length,speed,space,stops,axis}=lane
 const clock=phase(t,axis)
 // Release the lane inside the bay. Only merge into a free gap.
 const cab=lane.cab
 if(cab){
  if(cab.s>=-18&&cab.s<=-12&&!cab.served)cab.detached=true
  if(cab.detached&&cab.served&&!cab.wait&&!list.some(v=>v!==cab&&v.s>cab.s-6&&v.s<cab.s+5)){
   cab.detached=false
   list.sort((a,b)=>a.s-b.s)
  }
 }
 for(let j=0;j<list.length;j++){
  const p=list[j],next=list[(j+(list[(j+1)%list.length].detached?2:1))%list.length]
  let room=(next.s-p.s+length)%length-space-(p.bus||next.bus?1:0)
  if(p.bus)room=Math.min(room,p.limit(dt))
  if(p.pickup){
   if(p.detached)room=p.served?0:Math.max(0,-12-p.s)
   if(p.s>=-12&&p.s<-11.999&&!p.served){
    p.wait=3.8;p.served=true
   }
   if(p.wait>0){p.wait=Math.max(0,p.wait-dt);room=0}
   else if(!p.served&&p.s<=-12)room=Math.min(room,-12-p.s)
  }
  if(!axis&&yielding&&lane.crossing>=p.s)room=Math.min(room,lane.crossing-p.s)
  // Hold at the junction when a queue behind a stopped bus blocks the exit.
  if(!axis&&lane.outer&&p.s<=stops[0].s&&next.s>stops[0].s&&next.s<lane.dir*TX+11.5)
   room=Math.min(room,stops[0].s-p.s)
  for(const stop of stops){
   if(clock<11-stop.early)continue
   const remaining=stop.s-p.s
   if(remaining>=-.0001)room=Math.min(room,remaining)
  }
  room=Math.max(0,room)
  // Keep the proven approach and crossing speeds near signals and tracks.
  const free=Math.min(...stops.map(stop=>Math.abs(stop.s-p.s)))>34
  p.v=Math.min(p.pickup&&p.s>-18&&p.s<-4?3.45:free?speed*(p.g.userData.pedal ? .59 : p.pace):speed,p.v+dt*6.2,Math.sqrt(17*room))
  p.step=Math.min(room,p.v*dt)
 }
 for(const p of [...list]){
  p.g.userData.pedal?.(p.step)
  const prev=p.s
  if(p.bus&&prev+p.step>=length/2){p.reverse();continue}
  p.s=wrap(prev+p.step,length)
  if(p.s<prev-1)recycle(p)
 }
}
export function traffic(random=Math.random,people=[]){
 // Shuffle each set of silhouettes. Swap models only at the road boundary.
 const bags=[[],[]],reserve=[]
 function draw(bike){
  const bag=bags[+bike],k=bike?5:7
  if(!bag.length)for(let i=0;i<k;i++)bag.push(i)
  return vehicle(bike,bag.splice(Math.floor(random()*bag.length),1)[0]+k*Math.floor(random()*180))
 }
 function recycle(p){
  if(p.pickup){
   p.g.position.y=-200
   p.g=p.g===p.pickup[0]?p.pickup[1]:p.pickup[0]
   p.served=false
   return
  }
  const pool=reserve,i=Math.floor(random()*pool.length)
  p.g.position.y=-200
  const old=p.g
  p.g=pool[i];pool[i]=old
  p.pace=.64+random()*.68;p.drift=(random()-.5)*.34
 }
 for(const bike of [false,true])for(let i=0;i<4;i++){
  const g=draw(bike);g.position.y=-200;reserve.push(g)
 }
 const lanes=[]
 for(const axis of [0,1])for(const dir of [1,-1])for(const outer of [false,true])
  lanes.push(lane(axis,dir,outer,draw,random))
 let bus
 function step(t,dt){
  bus?.updateTurn(dt)
  const yielding=people.some(p=>{
   if(p.riding)return false
   const {x,z}=p.g.position
   if(Math.abs(x+3.54)>.72)return false
   if(z>2.65&&z<11.65)return true
   // Give pedestrians about a second of braking time before they step off the kerb.
   if(p.manual||p.parked||!p.path||Math.abs(p.path[p.j][1]-z)<8.6)return false
   const phaseNow=phase(t,0)
   return phaseNow>=14.2&&phaseNow<=22.7&&p.pause<1.2
  })
  for(const l of lanes)advance(l,dt,t,recycle,yielding)
 }
 // Populate queues before the first frame, with the lights already in phase.
 for(let i=-900;i<0;i++)step(i/30+30,1/30)
 const outer=lanes.find(l=>!l.axis&&l.dir===1&&l.outer)
 bus=createBus(lanes)
 const pickup=outer.list.filter(p=>!p.bus).reduce((best,p)=>Math.abs(p.s+28)<Math.abs(best.s+28)?p:best)
 outer.cab=pickup
 pickup.g.position.y=-200
 reserve.push(pickup.g)
 pickup.pickup=[vehicle(false,2),vehicle(false,8)]
 pickup.g=pickup.pickup[0];pickup.pickup[1].position.y=-200
 pickup.served=pickup.s>-12;pickup.wait=0
 function update(elapsed,dt){
  const n=Math.max(1,Math.ceil(dt*30))
  for(let i=1;i<=n;i++)step(elapsed-dt+i*dt/n,dt/n)
  lights(elapsed)
  for(const l of lanes)for(const p of l.list){
   const {x,y,z,yaw}=p.pickup&&p.s>-24&&p.s<-4?pickupPose(p.s):pose(l,p.s,p.pickup?0:p.drift)
   p.g.position.set(x,y,z);p.g.rotation.y=yaw
  }
 }
 update(0,0)
 return {lanes,update,pickup,bus}
}
