import {open,world,group,box,ball,tube,beam,teal,dark,red,cream,gold,brown,PI,tau,cos,sin,pick,rnd} from './engine.js'
import {phase} from './roads.js'
const ink=0x2a272a
export const folks=[]
import {loadLook,preset} from './wardrobe.js'
import {online} from './api.js'
import {makeAvatar} from './avatar.js'
export function citizen(name,id,x,z){
 const g=group(world,x,.103,z)
 const p={name,id,g,
 apply(look){
 const model=makeAvatar(look)
 this.model?.dispose();this.model=model;this.look={...look}
 g.add(model.root);model.animate(id*.534,0)
 },
 move(dt,dx,dz){
 const distance=Math.hypot(dx,dz)
 if(distance>1e-6){
 const delta=Math.atan2(dx,dz)-g.rotation.y
 g.rotation.y+=Math.atan2(sin(delta),cos(delta))*(1-Math.exp(-dt*18))
 }
 this.model.animate(dt,dt>0?distance/dt:0)
 }}
 p.apply(online?preset(id):loadLook(id))
 tube(g,-2,0,.011,0,.388,.01)
 folks.push(p);return p
}
export const routes=[
 [[-10,.13],[-3.5,.13],[-3.5,11.81],[-5.42,11.81],[-3.5,11.81],[-3.5,.13]],
 [[-3.5,2.31],[4.2,2.31],[8.2,1.41],[10.3,2.28],[4.3,2.31]],
 [[-2,2.23],[1,2.24],[3.7,2.24],[1,2.24]],
 [[-9,12.25],[-5.5,12.25],[-5.5,14.62],[-2.6,14.62],[-5.5,14.62],[-5.5,12.25]],
 [[-8.25,.12],[-6,.12],[-3.55,.12],[-3.55,11.81],[-3.55,.12],[-6,.12]],
 [[4.3,12.28],[7,12.28],[10.3,12.28],[18.8,12.28],[20,12.28]],
 [[8,.98],[8,2.29],[4.3,2.29],[8,2.29]],
 [[-19,.05],[-16,.05],[-13,.05],[-16,.05]]
]
routes.push(
 [[-44,2.24],[-39.25,2.24],[-39.25,12.25],[-44,12.25],[-39.25,12.25],[-39.25,2.24]],
 [[-25,2.24],[-26.75,2.24],[-26.75,12.25],[-22,12.25],[-26.75,12.25],[-26.75,2.24]],
 [[-37.73,1.05],[-27.9,1.05],[-27.9,-3.5],[-27.9,1.05],[-37.73,1.05]],
 [[40,-25.45],[45,-25.45],[51,-25.45],[46,-25.45]]
)
// Short loops keep the crossing logic confined to actual zebra crossings.
export const walks=[
 [[-22,19.68],[-16,19.68],[-10,19.68],[-16,19.68]],
 [[-19.35,21.6],[-19.35,28],[-12.65,28],[-12.65,21.6]],
 [[-23.28,20.1],[-23.28,24.6],[-23.28,30.1],[-21,30.1],[-23.28,30.1],[-23.28,24.6]],
 [[-8.72,20.1],[-8.72,24.6],[-8.72,30.1],[-11,30.1],[-8.72,30.1],[-8.72,24.6]],
 [[-15,-8],[-9,-8],[-3,-8],[-9,-8]],
 [[-19,-8],[-25,-8],[-19,-8],[-19,-13],[-19,-8]],
 [[-20,30.5],[-16,30.5],[-12,30.5],[-16,30.5],[-16,34],[-16,30.5]],
 [[-2,-8],[1,-8],[1.72,-13],[1.72,-15],[1.72,-13],[1,-8]],
 [[56,31],[62,31],[68.65,31],[68.65,36],[68.65,41],[68.65,36],[68.65,31],[62,31]],
 [[21,35],[25,35],[29.8,35],[29.8,40],[29.8,45],[29.8,40],[29.8,35],[25,35]],
 [[68.5,52],[74,52],[80,52],[74,52],[68.5,52],[63,52],[57,52],[63,52]],
 [[57,22.3],[63,22.3],[69,22.3],[76,22.3],[81,22.3],[76,22.3],[69,22.3],[63,22.3]],
 [[-38.28,14.1],[-38.28,18.1],[-38.28,22],[-38.28,18.1]],
 [[-43,26.96],[-49,26.96],[-55,26.96],[-49,26.96]],
 [[43,-25],[49,-25],[50,-23],[43,-23]],
 [[-68,27],[-61.5,27],[-61.5,32],[-61.5,37],[-54,37],[-61.5,37],[-61.5,32],[-61.5,27]],
 [[-24,-8.1],[-19,-8.1],[-14,-8.1],[-19,-8.1]],
 [[-20,24],[-20,26],[-19,28],[-20,26]],
 [[-12,24],[-12,26],[-13,28],[-12,26]],
 [[-9,-8.2],[-4,-8.2],[1,-8.2],[-4,-8.2]]
]
// Horizontal stretches of pedestrian paths, away from traffic and the tracks.
export const spawnZones=[
 ['Plaza Rasa',-22,-10,19.68],
 ['Griya Wetan',56,68,31],
 ['Taman Kali',23,29,45],
 ['Kavling Wetan',57,80,52],
 ['Griya Kulon',-68,-55,27],
 ['Pos Polisi',-51,-43,26.96],
 ['Trotoar Tugu',-44,-42.7,2.24]
]
export function spawnPoint(others,last,random=Math.random){
 const zones=spawnZones.filter(([name])=>name!==last)
 while(zones.length){
  const [name,left,right,z]=zones.splice(Math.floor(random()*zones.length),1)[0]
  const count=Math.ceil((right-left)*2),start=Math.floor(random()*count)
  for(let i=0;i<count;i++){
   const x=left+((start+i)%count+.5)*(right-left)/count
   if(!open(x,z)||!open(x-.4,z)||!open(x+.4,z))continue
   if(others.some(p=>Math.hypot(x-p.x,z-p.z)<1.25))continue
   return {name,x,z}
  }
 }
}
const names='Han Sinta Banyu Arum Ningsih Doni Tini Ujang Lala Tio Niko Dwi Intan Nala Udin Iwan Agus Ratna Ayu Wira Fira Andi Oki Rio Mei Reza Rini Bayu Eka Salma Citra Raka Eko Tika Dian Ari Joko Farah'.split(' ')
export function residents(){
 names.forEach((n,i)=>{
 const slot=i===0?14:i===14?0:i
 const path=i>=18?walks[i-18]:routes[slot<14?slot%8:slot-6],j=(i>=18?i:Math.floor(i/8))%path.length
 const a=path[j],b=path[(j+1)%path.length],f=Math.abs(b[1]-a[1])>8.6||a[1]===1.05?0:i===0?.95:rnd()
 const p=citizen(n,i,a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f)
 Object.assign(p,{path,j:(j+1)%path.length,pause:i===0?3:0,speed:.68+rnd()*.73})
 })
}
// Online only. Without a person, the avatar is the sample it started as.
export function become(p,{name,ktw,look}={name:names[p.id],look:preset(p.id)}){
 p.name=name;p.ktw=ktw
 if(Object.keys(look).some(k=>look[k]!==p.look[k]))p.apply(look)
}
// Gives the walkers the names and looks of real residents, as far as the roster reaches. The player's own
// slot is never cast, and nobody changes while seen(p): those wait for the next roster.
export function cast(roster,seen){
 const left=new Map(roster.map(r=>[r.ktw,r])),free=[]
 for(const p of folks.slice(1)){
  const r=left.get(p.ktw)
  if(!r)free.push(p)
  else{left.delete(r.ktw);if(!seen(p))become(p,r)}
 }
 for(const p of free){
  if(seen(p))continue
  const [r]=left.values()
  if(r)left.delete(r.ktw)
  if(r||p.ktw)become(p,r)
 }
}
export function wander(p,dt,time){
 if(p.parked){p.move(dt,0,0);return}
 const pos=p.g.position,[x,z]=p.path[p.j],dx=x-pos.x,dz=z-pos.z,d=Math.hypot(dx,dz)
 p.pause-=dt
 if(d<.04){pos.x=x;pos.z=z;p.j=(p.j+1)%p.path.length;p.pause=rnd()*2+.6}
 const [ax,az]=p.path[(p.j+p.path.length-1)%p.path.length]
 const across=Math.abs(z-az)>8.6||Math.abs(x-ax)>8.6&&z===1.05
 const signal=phase(time,Math.abs(x-ax)>8.6?1:0)
 const wait=across&&Math.hypot(pos.x-ax,pos.z-az)<.015&&(signal<15.4||signal>22.7)
 const walk=d>.04&&p.pause<=0&&!wait
 const f=walk?Math.min(1,dt*(across?2.05:p.speed)/d):0
 pos.x+=dx*f;pos.z+=dz*f
 p.move(dt,dx*f,dz*f)
}
function wheel(g,x,y,z,r){
 tube(g,ink,x,y,z,r,.216,1,12).rotation.x=PI/2
 tube(g,0xadb5ad,x,y,z,r*.54,.23,1,10).rotation.x=PI/2
}
export function transport(){
 const train=group(world,0,.34,-5.66)
 for(let i=0;i<5;i++){
 let g=group(train,-6.88*i,0,0)
 box(g,0x32383e,0,.51,0,6.44,.49,1.79)
 box(g,cream,0,1.46,0,6.5,1.75,1.95)
 box(g,red,0,1.11,0,6.55,.314,1.98)
 box(g,teal,0,2.36,0,6.58,.19,2.03)
 box(g,0x97b3ad,0,2.51,0,5.96,.18,1.69)
 if(i===0){
 box(g,teal,-.78,1.91,0,4.96,1.04,1.99)
 for(let a=0;a<13;a++)box(g,dark,-3+a*.264,1.89,1,.13,.58,.035)
 for(const k of [-1,1]){
 box(g,dark,3.26,1.81,k*.46,.065,.67,.73)
 ball(g,-1,3.335,1.16,k*.66,.22)
 box(g,dark,2.42,1.79,k*.99,1.11,.66,.061)
 }
 box(g,red,3.26,.57,0,.41,.56,2.04)
 for(let a=0;a<8;a++)box(g,dark,3.48,.54,-.78+a*.223,.042,.32,.094).rotation.x=.25
 }else for(let k of [-1,1]){
 box(g,teal,-2.63,1.48,k*.988,.68,1.6,.071)
 for(let j=0;j<7;j++)box(g,dark,-2.67+j*.86,1.81,k, .595,.68,.069)
 }
 for(let k of [-1,1])for(let a of [-2.42,-1.68,1.68,2.42])wheel(g,a,.32,k*.78,.327)
 }
 return {train}
}
