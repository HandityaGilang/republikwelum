import {world,group,box,tube,ball,label,teal,gold,cream,dark,PI} from './engine.js'

// Signed coordinates grow in the direction of travel.
export const stops=[
 ['Stasiun Welum',-12,1,-9,.15],
 ['Griya Wetan',67,-1,63.7,12.6],
 ['Taman Kali',31,-1,27.7,12.65],
 ['Plaza Rasa',-16,-1,-19.31,12.48],
 ['Griya Kulon',-65,-1,-68.35,12.24]
].map(([name,x,dir,sx,sz],i)=>({name,x,dir,sx,sz,i,s:x*dir,wx:dir>0?-10.85:x-2.04,wz:dir>0?.08:12.78}))
const navy=0x153848,white=0xfff4ce
export function cabin(){
 const seats=Array.from({length:8},(_,i)=>({
  id:(1+(i>>1))+(i%2?'B':'A'),x:1.04-(i>>1)*.94,z:i%2?-.5:.5,occupant:null
 }))
 return {seats,
  get count(){return seats.filter(s=>s.occupant).length},
  assign(person,preferred){
   const current=seats.find(s=>s.occupant===person)
   const requested=seats.find(s=>s.id===preferred)
   const seat=requested&&!requested.occupant?requested:current||seats.find(s=>!s.occupant)
   if(!seat)return null
   if(current)current.occupant=null
   seat.occupant=person
   return seat
  },
  release(person){
   const seat=seats.find(s=>s.occupant===person)
   if(seat)seat.occupant=null
  }
 }
}
function coach(){
 const g=group(world)
 g.userData.kind='Bus'
 const saloon=cabin(),shell=group(g),inside=group(g)
 // Lower the solid body to the floor and keep the belt line at the sides.
 box(g,0x706357,0,.91,0,4.84,.09,1.69)
 for(const k of [-1,1]){
  box(g,teal,0,1.11,k*.84,4.95,.44,.073)
  box(g,gold,0,1.19,k*.85,4.98,.13,.064)
  box(g,cream,0,1.33,k*.84,4.96,.049,.081)
  box(inside,0xf7c55a,-.41,.965,k*.166,3.93,.015,.018)
  box(g,teal,k*2.43,1.11,0,.09,.42,1.64)
 }
 for(const {x,z} of saloon.seats){
  box(inside,navy,x,1.045,z,.31,.18,.36)
  box(inside,0x214474,x,1.155,z,.58,.135,.586)
  box(inside,0x3777ad,x+.02,1.23,z,.54,.06,.54)
  box(inside,navy,x-.286,1.483,z,.105,.66,.6).rotation.z=.075
  box(inside,0x397ab1,x-.22,1.49,z,.09,.54,.54).rotation.z=.075
  box(inside,0xffca67,x-.282,1.765,z,.16,.127,.47)
  box(inside,cream,x,1.32,z-Math.sign(z)*.292,.405,.06,.046)
 }
 box(inside,navy,2.19,1.24,0,.35,.56,1.56)
 box(inside,0x448889,2.16,1.535,.38,.29,.045,.49)
 tube(inside,gold,1.59,1.48,-.72,.034,1.07)
 box(inside,gold,1.58,1.99,-.48,.066,.069,.53)
 box(inside,navy,1.79,1.19,.41,.48,.42,.5)
 box(inside,navy,1.55,1.52,.41,.08,.52,.51)
 tube(inside,dark,2.01,1.533,.41,.157,.045).rotation.z=.66
 box(g,-2,0,.012,0,5.06,.01,1.79)
 box(g,navy,0,.53,0,4.86,.39,1.61)
 box(g,teal,0,.7,0,4.95,.46,1.74)
 box(shell,cream,0,2.45,0,4.97,.23,1.79)
 box(shell,white,-.46,2.63,0,2.02,.2,1.14)
 for(let j=-3;j<=3;j++)box(shell,navy,-.46+j*.22,2.74,0,.085,.02,.74)
 for(const k of [-1,1]){
  box(shell,navy,k*2.39,1.85,0,.15,1.12,1.66)
  box(g,cream,k*2.46,.52,0,.12,.13,1.69)
  box(g,gold,k*2.54,.67,0,.04,.17,.49)
  for(const a of [-1,1]){
   tube(g,0x232630,k*1.56,.4,a*.82,.4,.18,1,16).rotation.x=PI/2
   tube(g,0xd7dfdc,k*1.56,.4,a*.82,.22,.21,1,12).rotation.x=PI/2
   box(g,k>0?-1:0xf44933,k*2.49,.86,a*.61,.06,.19,.29)
  }
  for(let j=0;j<=5;j++)box(shell,navy,-2.36+j*.946,1.85,k*.823,.09,1.13,.083)
  box(shell,navy,0,2.28,k*.845,4.87,.16,.08)
  for(const a of [-1.9,-.94,.94,1.89])box(shell,0x315966,a,1.81,k*.809,.84,.88,.05)
  label(g,'01 · WELUM', '#097575','#fff9dd',0,.839,k*.883,1.99,.49,k<0?PI:0)
  box(shell,navy,2.33,1.92,k*.97,.13,.28,.16)
 }
 label(shell,'01 KELILING','#143544','#ffdb68',2.476,2.17,0,1.52,.32,PI/2)
 const door=group(shell,1.25,0,-.91)
 box(door,navy,0,1.42,0,.87,1.81,.06)
 box(door,0x85b8bf,0,1.72,-.042,.69,.91,.04)
 box(door,gold,0,.69,-.042,.66,.09,.04)
 box(g,dark,1.25,.89,-.89,.82,.73,.04)
 function cutaway(active){
  shell.visible=!active;shell.scale.setScalar(active?0:1)
  inside.visible=active;inside.scale.setScalar(active?1:0)
 }
 cutaway(false)
 return {g,door,saloon,inside,cutaway}
}
const end=86
export function createBus(lanes){
 const find=dir=>lanes.find(l=>l.outer&&!l.axis&&l.dir===dir)
 const b={...coach(),bus:true,pace:.89,drift:0,s:stops[0].s,v:0,dir:1,at:stops[0],next:stops[1],wait:9,turn:0}
 function insert(l){
  l.list.push(b)
  l.list.sort((a,c)=>a.s-c.s)
 }
 // Leave the station bay clear when starting a session.
 const l=find(1)
 for(const p of l.list)if(Math.abs(p.s-b.s)<5.8){
  const others=l.list.filter(q=>q!==p).concat(b).sort((a,c)=>a.s-c.s)
  const gaps=others.map((q,i)=>i===others.length-1?0:others[i+1].s-q.s)
  const j=gaps.indexOf(Math.max(...gaps))
  p.s=others[j].s+gaps[j]/2
 }
 insert(l)
 b.limit=dt=>{
  if(b.at){
   b.wait=Math.max(0,b.wait-dt)
   if(b.wait)return 0
   b.at=null
  }
  if(b.dir!==b.next.dir)return Infinity
  if(b.next.s-b.s>.001)return b.next.s-b.s
  b.at=b.next;b.next=stops[(b.at.i+1)%stops.length];b.wait=6
  return 0
 }
 b.updateTurn=dt=>{
  b.door.position.x=1.25+Math.min(1,b.wait*2)*.85
  if(!b.turn)return
  b.turn=Math.min(PI,b.turn+dt*1.12)
  b.g.position.set(b.dir*(end+3.04*Math.sin(b.turn)),.106,7.3-b.dir*3.04*Math.cos(b.turn))
  b.g.rotation.y=(b.dir>0?0:PI)-b.turn
  if(b.turn<PI)return
  const back=find(-b.dir)
  if(back.list.some(p=>Math.abs(p.s)>end-5.8))return
  b.s=-end;b.v=0;b.dir*=-1;b.turn=0
  insert(back)
 }
 b.reverse=()=>{
  const current=find(b.dir)
  current.list.splice(current.list.indexOf(b),1)
  b.turn=.001
 }
 return b
}
