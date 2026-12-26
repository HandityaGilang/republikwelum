import {teaKiosk} from './tea-kiosk.js'
import {plazaShops} from './plaza-shops.js'
import {town as G,group,box,tube,ball,beam,roof,label,wall,teal,dark,red,cream,gold,brown,PI,tau,sin,cos} from './engine.js'
import {bench,lamp,tree,shrub,windowPane} from './town.js'
const white=0xfff6de,wood=0xb96735,brick=0xc46a45,blue=0x254477
const B=(...a)=>box(G,...a)
function board(g,name,x,y,z,w,bg='#134f50',h=.67){
 box(g,cream,x,y,z,w+.14,h+.13,.12)
 label(g,name,bg,'#fff8d9',x,y,z+.068,w,h)
}
function terminal(){
 for(const k of [-1,1]){
  const x=-12+k*6.39,g=group(G,x,0,-2.52)
  g.scale.z=.74
  wall(x,-2.52,4.18,3.3)
  box(g,cream,0,1.83,0,4.22,3.6,4.1)
  box(g,teal,0,.47,0,4.27,.85,4.2)
  roof(g,0,3.68,0,4.82,1.23,4.65,0xb95034)
  for(const s of [-1,1]){
   windowPane(g,s*.9,1.75,2.06,1.27,1.47)
   box(g,-3,s*.9,1.79,-2.08,1.21,1.58,.09)
   box(g,teal,s*1.94,1.73,2.21,.21,3.44,.34)
  }
  board(g,k<0?'LOKET':'KEDATANGAN',0,2.95,2.4,3.71)
 }
 // The platform sits flush with the walking surface. The track edge stays closed.
 B(0xd4b692,-12,.027,-8.29,31,.12,2.85)
 B(gold,-12,.095,-7.29,31,.018,.17)
 for(let i=-27;i<=3;i++)B(i%2?cream:dark,i,.096,-7.01,.99,.02,.17)
 for(const x of [-23,-10,1]){
  const g=group(G,x,0,-8.47)
  const w=x===-10?15:5.9
  box(g,teal,0,3.33,0,w,.19,2.43)
  box(g,cream,0,3.21,1.17,w,.13,.14)
  for(const k of [-1,1]){
   const a=k*(w/2-.47)
   box(g,dark,a,1.62,-.55,.14,3.24,.15);wall(x+a,-9.02,.16,.16)
   beam(g,dark,[a,2.22,-.55],[a,3.23,.85],.07)
   box(g,-1,a,3.17,.14,.8,.08,.19)
  }
  board(g,x===-10?'WELUM  •  PERON 1':'KEDATANGAN',0,2.84,1.25,x===-10?6:4.25)
 }
 B(0xe7ca9f,-14,.04,-1.08,26.4,.089,6)
 B(0x62616a,-13.8,.085,1.91,14.6,.044,2.2)
 for(const x of [-20.4,-7.2]){
  B(0x62616a,x,.086,2.68,5.2,.046,2.22)
  for(const k of [-1,1])B(white,x+k*.37,.121,2.37,.78,.015,.09).rotation.y=-k*.54
 }
 for(let i=-18;i<=-10;i++)B(i%2?white:dark,i,.11,.79,.99,.09,.16)
 B(gold,-12,.12,2.92,5,.018,.08)
 const pickup=group(G,-17.8,0,.44)
 for(const k of [-1,1])box(pickup,dark,k*1.8,1.24,0,.09,2.48,.09)
 board(pickup,'JEMPUT',0,2.37,0,3.68)
 bench(-24,-10.75,PI)
 tree(-20.9,-11.4,.9);wall(-20.9,-11.4,.55,.55)
 bicycleRack()
}
function police(){
 const g=group(G,-45,0,22)
 wall(-45,22,4.61,3.51)
 box(g,cream,0,1.62,0,4.6,3.12,3.5)
 box(g,blue,0,.57,0,4.68,1,3.59)
 box(g,gold,0,1.06,0,4.7,.14,3.61)
 box(g,blue,0,3.2,0,5.1,.28,4.26)
 for(const k of [-1,1]){
  windowPane(g,k*1.41,1.74,1.76,1.09,1.17)
  box(g,k>0?red:0x2388ee,k*.41,3.52,0,.79,.34,.46)
 }
 box(g,dark,0,1.16,1.79,1.07,2.19,.12)
 board(g,'POS POLISI',0,2.81,2.17,4.11,'#17345d')
 board(group(g,0,0,0,PI),'POLISI',0,2.6,1.83,3.54,'#17345d')
 tube(g,cream,3.02,2.4,0,.059,4.8)
 for(const k of [0,1])box(g,k?red:white,3.81,4.02+k*.43,0,1.54,.43,.06)
}
export function forecourt(){
 terminal();plaza();police()
 for(const k of [-1,1]){
  for(let x=-93;x<=93;x+=2)B(cream,x,.019,k*66,1.31,.032,.17)
  for(let z=-66;z<=66;z+=2)if(Math.abs(z-7.3)>5)B(cream,k*93,.019,z,.17,.032,1.31)
 }
}

function bicycleRack(){
 const g=group(G,-23.96,0,-2.5)
 wall(-23.96,-2.5,6.04,2.95)
 box(g,teal,0,2.89,0,6.29,.22,3.08)
 box(g,cream,0,1.32,-1.32,6,2.59,.14)
 for(const s of [-1,1])box(g,dark,s*2.92,1.42,1.26,.14,2.84,.14)
 board(g,'TITIP SEPEDA',0,2.59,1.55,5.31)
 for(let i=-3;i<=3;i++){
  const h=group(g,i*.79,0,.07,-1.19)
  for(const k of [-1,1]){
   tube(h,dark,k*.61,.44,0,.335,.09,1,16).rotation.x=PI/2
   tube(h,0xb7cdc3,k*.61,.44,0,.263,.099,1,16).rotation.x=PI/2
   for(let j=0;j<4;j++)box(h,dark,k*.61,.44,0,.51,.02,.105).rotation.z=j*PI/4
  }
  const c=[teal,red,gold,blue][(i+3)%4]
  for(const [a,b] of [[[-.61,.44,0],[-.26,.94,0]],[[-.26,.94,0],[.35,.92,0]],[[.35,.92,0],[.61,.44,0]],[[.35,.92,0],[-.06,.4,0]],[[-.06,.4,0],[-.26,.94,0]],[[-.61,.44,0],[-.06,.4,0]],[[.35,.92,0],[.4,1.23,0]]])beam(h,c,a,b,.04)
  box(h,dark,-.26,1,0,.33,.1,.22)
  box(h,dark,.4,1.24,0,.09,.08,.62)
  tube(h,dark,.68,.43,.15,.042,.66)
 }
}
function plaza(){
 B(0xe9bb89,-16,.022,23.68,22.8,.118,21.15)
 for(let i=-11;i<=11;i++)for(let j=-10;j<=10;j++)
  if((i+j)%3!==0)B(0xf5d6a8,-16+i,.084,23.68+j,.965,.006,.965)
 plazaShops()
 teaKiosk(-6.54,25,-1.08)
 for(const k of [-1,1]){
  for(const z of [22.1,28]){
   const x=-16+k*5.65
   tube(G,wood,x,.87,z,.92,.15);tube(G,brown,x,.44,z,.14,.84)
   wall(x,z,1.66,1.66)
   for(const s of [-1,1]){
    tube(G,teal,x,.39,z+s*1.29,.37,.56)
    wall(x,z+s*1.29,.6,.6)
   }
   tube(G,brown,x,1.59,z,.056,3.11)
   tube(G,k<0?0xe95138:teal,x,2.78,z,1.55,.64,.05,8)
   ball(G,gold,x,3.14,z,.21)
  }
  const lightX=k>0?-5.13:-23.86
  for(const z of [20.76,32.42]){
   const x=lightX
   lamp(x,z);wall(x,z,.19,.19)
   tube(G,dark,x,3.11,z,.05,1.09)
  }
  for(let i=0;i<12;i++){
   const pt=n=>[lightX,3.61-.68*sin(n*PI/12),20.76+11.66*n/12]
   beam(G,dark,pt(i),pt(i+1),.021)
   const [x,y,z]=pt(i+.5)
   ball(G,i%3===1?gold:-1,x,y-.11,z,.18,.25,.18)
  }
  bench(-16+k*3.8,31.45,PI)
  for(let i=0;i<6;i++)shrub(-16+k*(2.46+i*.57),32.32)
  tree(-16+k*8.62,33,1.15);wall(-16+k*8.62,33,.54,.54)
  for(let i=0;i<5;i++){
   const x=-16+k*(1.62+i*1.16)
   B(teal,x,.48,33.91,.18,.85,.18);wall(x,33.91,.18,.18)
   B(gold,x,.81,33.91,.2,.11,.2)
  }
 }
 const center=group(G,-16,0,25)
 for(const [r,y,c] of [[3.91,.094,brick],[3.67,.101,white],[3.38,.108,teal],[3.1,.115,0xf5c276]])
  tube(center,c,0,y,0,r,.009,1,48)
 for(let i=0;i<16;i++)box(group(center,0,0,0,i*tau/16),i%2?brick:white,0,.125,2.46,.61,.012,.61).rotation.y=PI/4
 tube(center,cream,0,.32,0,1.77,.44,1,24)
 tube(center,0x4cbdbe,0,.56,0,1.52,.07,1,24)
 wall(-16,25,3.31,3.31)
 tube(center,teal,0,1,0,.58,.92,.59)
 tube(center,gold,0,1.54,0,.94,.25,1.22)
 for(let i=0;i<8;i++){
  const g=group(center,0,0,0,i*PI/4)
  beam(g,0xaffafa,[0,1.61,.96],[0,.6,1.31],.048)
  ball(g,0xffad26,.36,1.87,0,.74,.72,.8)
 }
 board(center,'PLAZA RASA',0,.61,4.26,4.83,'#ad4027',.89);wall(-16,29.26,4.9,.17)
}
