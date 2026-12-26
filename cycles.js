import {box,ball,tube,beam,group,teal,red,cream,dark,PI,cos,sin} from './engine.js'

export function cycle(g,becak){
 g.userData.kind=becak?'Becak':'Sepeda'
 const ink=0x25303c,paint=becak?0xdf4332:teal,skin=0xd68a5b
 const wheel=(x,z)=>{
  const h=group(g,x,.34,z)
  tube(h,ink,0,0,0,.34,.085,1,16).rotation.x=PI/2
  tube(h,0xaac3b9,0,0,0,.271,.092,1,16).rotation.x=PI/2
  for(let j=0;j<4;j++)box(h,dark,0,0,0,.51,.025,.099).rotation.z=j*PI/4
  wheels.push(h)
 }
 const wheels=[]
 wheel(-.65,0)
 if(becak){
  for(const s of [-1,1]){
   wheel(.54,s*.58)
   beam(g,teal,[.17,.38,s*.5],[.17,1.52,s*.5],.043)
   box(g,paint,.53,.73,s*.51,.81,.21,.09)
  }
  box(g,paint,.56,.4,0,.88,.25,1.04)
  box(g,0xffc748,.34,.63,0,.52,.21,.96)
  box(g,teal,.18,.94,0,.14,.64,1.03)
  box(g,0xffcc49,.47,1.56,0,.91,.13,1.22).rotation.z=-.12
  box(g,red,.88,1.45,0,.12,.18,1.21)
  box(g,cream,.95,.53,0,.07,.13,.89)
 }else{
  wheel(.65,0)
  beam(g,paint,[-.32,.87,0],[.39,.85,0],.044)
  beam(g,paint,[.39,.85,0],[.65,.34,0],.053)
 }
 const x=becak?-.48:-.23
 for(const [a,b] of [[[-.65,.34,0],[x,.88,0]],[[x,.88,0],[x+.16,.38,0]],[[x+.16,.38,0],[-.65,.34,0]],[[x+.16,.38,0],[x+.58,.86,0]],[[x+.58,.86,0],[x+.5,1.18,0]]])beam(g,paint,a,b,.044)
 box(g,ink,x,.91,0,.34,.106,.28)
 box(g,ink,x+.51,1.19,0,.08,.07,.72)
 ball(g,becak?teal:0xf48b29,x+.06,1.23,0,.46,.69,.49).rotation.z=-.24
 ball(g,skin,x+.15,1.72,0,.56,.55,.55)
 ball(g,ink,x+.09,1.86,0,.59,.38,.58)
 tube(g,becak?0xeab866:blueHat,x+.12,1.99,0,becak?.46:.31,.23,.23,12)
 const feet=[]
 for(const s of [-1,1]){
  ball(g,ink,x+.397,1.76,s*.11,.05)
  beam(g,skin,[x+.15,1.38,s*.18],[x+.51,1.18,s*.31],.072)
  const ankle=group(g,x+.16,.46,s*.19)
  box(ankle,cream,0,0,0,.23,.1,.12)
  const leg=[0,1].map(()=>tube(g,ink,0,0,0,.079,1))
  feet.push({s,ankle,leg})
 }
 box(g,-2,0,.015,0,1.94,.01,becak?1.27:.51)
 let angle=0
 g.userData.pedal=distance=>{
  angle+=distance*2.15
  for(const h of wheels)h.rotation.z-=distance/.34
  for(const {s,ankle,leg} of feet){
   const ax=x+.16+s*.131*cos(angle),ay=.46+s*.131*sin(angle)
   ankle.position.set(ax,ay,s*.19)
   const dx=ax-x,dy=ay-.96,len=Math.hypot(dx,dy)
   const bend=Math.sqrt(Math.max(0,.36**2-len*len/4))/len
   const kx=x+dx/2-dy*bend,ky=.96+dy/2+dx*bend
   for(const [m,a,b,c,d] of [[leg[0],x,.96,kx,ky],[leg[1],kx,ky,ax,ay]]){
    m.position.set((a+c)/2,(b+d)/2,s*.19)
    m.scale.y=Math.hypot(a-c,b-d);m.rotation.z=Math.atan2(d-b,c-a)-PI/2
   }
  }
 }
}
const blueHat=0x3181ac
