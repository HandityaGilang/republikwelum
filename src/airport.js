import {town as G,world,group,box,ball,tube,roof,label,wall,teal,gold,cream,red,dark,PI} from './engine.js'
import {palm} from './town.js'
import {car} from './traffic.js'
const W=0xfffcdf,B=(...args)=>box(G,...args)
function jet(gate,accent,stripe){
 const p=group(world,gate,.09,-40)
 ball(p,W,0,1.35,0,9,1.88,1.89)
 ball(p,stripe,0,.986,0,8.02,1.37,1.76)
 box(p,accent,-3.3,2.03,0,1.08,2.08,.24).rotation.z=.39
 for(const k of [-1,1]){
 box(p,cream,-.61,1.24,2.57*k,1.55,.2,5.01).rotation.y=-k*.36
 box(p,accent,-1.46,1.36,4.94*k,1.41,.37,.22)
 box(p,stripe,-3.28,1.54,k*1.1,1.1,.16,2.15).rotation.y=-k*.3
 tube(p,accent,.37,.97,k*2.18,.39,1.35).rotation.z=PI/2
 tube(p,dark,1.055,.97,k*2.18,.31,.03).rotation.z=PI/2
 for(let j=-4;j<5;j++)ball(p,dark,.44*j,1.62,k*(.91-j*j*.006),.25,.32,.12)
 ball(p,dark,3,1.68,k*.42,1.32,.46,.76)
 for(const x of [2.55,-1])tube(p,dark,x,.35,k*.52,.246,.16).rotation.x=PI/2
 }
 p.rotation.y=-PI/2
 return p
}
export function airport(){
 B(0xb3af9e,53,.018,-44,67,.107,42)
 B(0x505866,55,.053,-61,72,.085,7)
 for(let i=21;i<91;i+=3){
  B(W,i,.104,-61,1.55,.012,.13)
  for(const k of [-1,1])B(-1,i,.118,-61+k*3.28,.24,.06,.15)
 }
 for(const x of [23,87])for(let i=-3;i<=3;i++)B(W,x,.11,-61+i*.78,3,.01,.39)
 B(0x848887,54,.049,-45.96,64,.071,22.88)
 B(gold,50,.1,-51,46,.014,.11)
 for(const gate of [40,56]){
  B(gold,gate,.1,-48,.11,.015,24)
  for(const s of [-1,1])B(W,gate+s*6,.1,-41,.1,.015,11)
  B(W,gate,.101,-36,12,.012,.096)
  for(const side of [-1,1])B(gold,gate+side*1.4,.116,-38,1.72,.014,.11)
 }
 const g=group(G,48,0,-30.6)
 wall(48,-30.6,34,6.2)
 box(g,cream,0,2.26,0,34,4.4,6)
 for(const s of [-1,1]){
  const face=group(g,0,0,0,s<0?PI:0)
  box(face,-3,0,2.22,3.04,33.9,3.96,.1)
  for(let i=-16;i<=16;i++)box(face,W,i,2.19,3.11,.085,4.16,.14)
  box(face,teal,0,2.86,3.56,34.5,.2,1.31)
  for(const k of [-1,1]){
   box(face,dark,k*8,1.45,3.19,3.26,2.71,.22)
   box(face,gold,k*8,2.69,3.34,3.3,.12,.14)
   label(face,s===1?(k<0?'KEDATANGAN':'KEBERANGKATAN'):(k<0?'B2':'A1'),'#17475a','#fff6cf',k*8,3.47,3.23,5.42,.81)
  }
 }
 box(g,teal,0,4.46,0,34.88,.35,6.91)
 for(let i=-2;i<=2;i++){
  const canopy=group(g,i*6.88,4.66,0)
  for(let j=-4;j<=4;j++){
   const a=j*.29
   box(canopy,j%2?W:0xe2e1c4,3.37*Math.sin(a),1.57*Math.cos(a),0,1.15,.17,6.85).rotation.z=-.48*a
  }
 }
 box(g,cream,0,5.05,3.56,14.13,1.67,.22)
 label(g,'BANDARA LANGIT','#106b69','#ffefba',0,5.05,3.69,13.87,1.48)
 const tower=group(G,70,0,-32)
 wall(70,-32,3,3)
 tube(tower,W,0,4,0,1.45,8,.74,8)
 tube(tower,teal,0,8,0,1.25,.8,1.73,8)
 tube(tower,-3,0,9,0,2.11,1.32,1.14,8)
 tube(tower,red,0,9.81,0,2.54,.38,.84,8)
 tube(tower,dark,0,10.61,0,.07,1.52);ball(tower,-1,0,11.5,0,.23)
 B(0x535862,48,.045,-22,54,.097,8.87)
 B(0xecd2ad,48,.046,-25.88,54,.101,2.29)
 for(const x of [24,32,59,68]){palm(x,-26);wall(x,-26,.34,.34)}
 for(const x of [24,26.6,29.2,31.8,34.4,37,39.6,52,54.6,57.2,59.8,62.4,65,67.6,70.2]){
  B(W,x-1.3,.101,-19.8,.07,.013,4.2)
  if([29.2,37,54.6,59.8,67.6].includes(x))continue
  const parked=group(G,x,.105,-19.8,PI/2)
  car(parked,Math.round(x*2));wall(x,-19.8,1.6,3.6)
 }
 for(const x of [41.8,73]){
  tube(G,dark,x,1.35,-19,.08,2.7)
  box(G,teal,x,2.5,-19,1.18,1.22,.12)
  label(G,'P','#17518f','#ffffff',x,2.5,-18.93,1.12,1.12)
 }
 return [jet(40,red,teal),jet(56,gold,0x3458a0)]
}
