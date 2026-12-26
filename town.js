import {radio} from './radio-studio.js'
import {kiosk,soto,bakery,laundry,pulsa} from './storefronts.js'
import {warteg} from './warteg.js'
import {forecourt} from './forecourt.js'
import {town as G,world,group,box,ball,tube,beam,roof,label,wall,teal,dark,red,cream,gold,brown,PI,tau,cos,sin,pick,rnd} from './engine.js'
let hourHand,minuteHand
export function stationTime(minute){
 hourHand.rotation.z=-tau*(minute%720)/720
 minuteHand.rotation.z=-tau*(minute%60)/60
}
const stone=0xe7c9a7, tar=0x505561, grass=0x96be50,wood=0xbd6b37
const B=(...a)=>box(G,...a)
export function tree(x,z,s=1){
 let a=group(G,x,0,z,rnd()*6);a.scale.setScalar(s)
 tube(a,brown,0,1.1,0,.23,2.2,.6,7)
 for(let i=0;i<3;i++){
 let u=cos(i*2.1),v=sin(i*2.1)
 beam(a,brown,[0,1.3,0],[u*.8,2.3,v*.8],.115)
 ball(a,[0x76a932,0x99bb34,0x528c38][i],u*.61,2.65+rnd()*.35,v*.61,2.35,1.96,2.27)
 }
 ball(a,0xa4c534,0,3.5,0,2.25,1.55,2.16)
 tube(a,-2,0,.095,0,1.3,.009)
}
export function palm(x,z){
 let t=3+rnd()*2;tube(G,wood,x,t/2,z,.16,t,.6,7)
 for(let i=0;i<8;i++){
 const g=group(G,x,t,z,tau*i/8)
 ball(g,i%2?0x488638:0x73a832,.74,.26,0,1.98,.42,.75).rotation.z=.38
 ball(g,i%2?0x488638:0x73a832,1.88,.06,0,1.39,.24,.58).rotation.z=-.78
 }
}
export function shrub(x,z,s=.85){
 ball(G,pick([0x5a9b45,0x358147,0x99bd34]),x,.35,z,s,.82,s)
 for(let j=0;j<3;j++)ball(G,pick([0xff6742,0xffca32,0xff928e]),x+.46*(rnd()-.5),.65+rnd()*.14,z+.45*(rnd()-.5),.169)
}
export function lamp(x,z){
 tube(G,teal,x,.31,z,.18,.6,.8,8);tube(G,dark,x,1.33,z,.074,2.5)
 tube(G,-1,x,2.5,z,.19,.46,1.3,6);tube(G,dark,x,2.86,z,.34,.27,0,6)
 tube(G,dark,x,2.25,z,.23,.09)
}
export function bench(x,z,ry=0){
 let g=group(G,x,0,z,ry)
 for(const k of [-.8,.8]){box(g,dark,k,.25,0,.1,.48,.58);box(g,dark,k,.69,-.22,.1,.75,.1)}
 for(let i=0;i<3;i++)box(g,wood,0,.5,i*.2-.2,2,.105,.18)
 for(let i=0;i<2;i++)box(g,wood,0,.77+.2*i,-.25,2,.17,.08)
 wall(x,z,2,.6)
}
export function windowPane(g,x,y,z,w,h){
 box(g,brown,x,y,z,w+.19,h+.18,.18);box(g,-3,x,y,z+.104,w,h,.05)
 box(g,cream,x,y,z+.136,.065,h,.05);box(g,cream,x,y+.18*h,z+.136,w,.065,.05)
}
function station(){
 const g=group(G,-12,0,-2.52);wall(-12,-2.52,8.7,3.3)
 g.scale.z=.74
 g.scale.y=1.18
 box(g,cream,0,1.7,0,8.5,3.4,4)
 box(g,teal,0,.48,0,8.59,.96,4.09)
 box(g,red,0,1.1,0,8.61,.14,4.12)
 for(let i of [-1,1]){
 windowPane(g,i*2.88,1.87,2.05,1.48,1.53)
 box(g,-3,i*4.27,1.91,0,.09,1.51,2)
 }
 box(g,0x452e25,0,1.5,2.15,2.8,3,.16)
 for(let i of [-1,1]){
 box(g,wood,i*1.22,1.5,2.23,.29,3,.18)
 for(let j of [1.62,4.02]){
 box(g,cream,j*i,1.57,2.35,.38,3.14,.38)
 box(g,teal,j*i,.44,2.35,.48,.88,.48)
 box(g,red,j*i,1.05,2.35,.4,.14,.4)
 }
 tube(g,-1,i*2.3,2.54,2.45,.15,.32)
 }
 box(g,brown,0,3.18,2.12,9.48,.14,1.64)
 roof(g,0,3.5,0,9.65,2,5.56)
 box(g,teal,0,4,1.9,2.24,2.42,.74)
 box(g,teal,0,5.13,1.91,1.45,.57,.72)
 box(g,cream,0,4.23,2.33,1.67,1.77,.27)
 box(g,brown,0,4.35,2.49,1.25,1.25,.11)
 box(g,0xfff2c9,0,4.35,2.56,1.11,1.11,.06)
 for(let i=0;i<12;i++)box(g,brown,sin(i*PI/6)*.46,4.35+cos(i*PI/6)*.46,2.6,.035,.11,.025).rotation.z=-i*PI/6
 const face=group(world,-12,4.35*1.18,-2.52+2.635*.74)
 face.scale.set(1,1.18,.74)
 hourHand=group(face);minuteHand=group(face,0,0,.034)
 box(hourHand,dark,0,.136,0,.069,.32,.042)
 box(minuteHand,dark,0,.19,0,.044,.43,.04)
 ball(face,red,0,0,.08,.109)
 // Share the sign's local centerline and width with the entrance canopy.
 const entranceWidth=5.32
 box(g,teal,0,2.51,3.25,entranceWidth,.15,2.4)
 box(g,gold,0,2.425,4.42,entranceWidth,.07,.12)
 box(g,cream,0,3.11,2.97,entranceWidth,.89,.18)
 label(g,'STASIUN WELUM','#115353','#fff4d8',0,3.11,3.068,5.18,.77)
}
function square(){
 const g=group(G,1,0,0)
 wall(1,0,3.75,3.75)
 tube(g,cream,0,.21,0,2,.36,1,24)
 tube(g,0x34b8b8,0,.42,0,1.82,.086,1,24)
 tube(g,teal,0,.55,0,.98,.25,1,12)
 tube(g,cream,0,1.76,0,.74,2.2,.44,8)
 for(let i=0;i<8;i++){
 let k=group(g,0,0,0,i*PI/4)
 beam(k,teal,[.68,.66,0],[.38,2.56,0],.074)
 for(let j=0;j<6;j++){
 let pos=n=>[.83+n*.137,.51+sin(PI*n/6)*.52,0]
 beam(k,0xaffbf4,pos(j),pos(j+1),.036)
 }}
 tube(g,gold,0,2.89,0,.43,.16)
 const b=group(g,0,3.75,0,-.48);b.rotation.x=-.47;b.rotation.z=.33
 ball(b,0xf09413,0,0,0,2.49,1.9,.97)
 for(let i=0;i<22;i++){
 let x=1.04*cos(tau*i/22),y=.8*sin(tau*i/22)
 ball(b,pick([0xffba18,0xffcf37,0xe79712]),x,y,0,.38+rnd()*.32,.49,.54)}
 for(let i=0;i<37;i++){
 let a=i*2.4,r=Math.sqrt(i/40)
 ball(b,i%6===0?0x649238:pick([0xffdc52,0xffbe22,0xffad12]),1.03*r*cos(a),.85*r*sin(a),.43*Math.sqrt(1-r*r),.29,.18,.16).rotation.z=a
 }
 for(const i of [-1,1]){
 bench(1+i*3.29,-1.23,-i*.42)
 for(let j=0;j<4;j++)shrub(1+i*(2.45+.59*j),1.74)
 }
}
function shop(){
 const g=group(G,-2.7,0,13.06,-.16);wall(-2.7,13.06,3.4,1.66)
 box(g,wood,0,.85,0,2.57,.91,1.15);box(g,brown,0,1.29,0,2.84,.12,1.36)
 for(const k of [-1,1]){
 for(const v of [-1,1])box(g,brown,1.18*k,1.38,v*.51,.095,2.21,.095)
 tube(g,dark,k*.91,.42,.56,.42,.13,1,12).rotation.x=PI/2
 tube(g,stone,k*.91,.42,.64,.29,.14,1,12).rotation.x=PI/2
 box(g,gold,0,2.52,k*.46,3.25,.12,1.15).rotation.x=k*.36
 box(g,0xe48212,0,2.27,k*.98,3.28,.26,.1)
 }
 for(let i=-1;i<=1;i++){
 ball(g,-1,i,2,.73,.19,.25,.19)
 tube(g,cream,i*.69,1.42,.21,.24,.15)
 for(let k=0;k<4;k++)ball(g,pick([red,gold,0x71aa42]),i*.69+rnd()*.31-.15,1.56,.14+rnd()*.15,.2)
 }
 label(g,'NASI KUCING','#9d3a26','#fff3c4',0,.96,.59,1.84,.42)
 for(let i=0;i<2;i++){
 let x=2.4+1.5*i
 box(g,wood,x,.83,0,1.13,.1,1.08);tube(g,brown,x,.43,0,.09,.82)
 for(let k of [-1,1]){tube(g,wood,x,.43,.8*k,.24,.1);tube(g,brown,x,.22,.8*k,.093,.44);tube(g,red,x,.995,.24*k,.088,.25)}
 }
 wall(.55,12.8,3.1,2.4)
 const cat=group(G,-1.12,.102,14.18,-.71)
 ball(cat,0xf5862d,0,.21,0,.45,.43,.72)
 ball(cat,0xff9b39,0,.47,.29,.54,.46,.46)
 for(const k of [-1,1]){
 tube(cat,0xf68b35,.16*k,.69,.29,.107,.21,0,5)
 ball(cat,dark,.102*k,.51,.497,.04,.068,.032)
 ball(cat,cream,k*.088,.35,.479,.158,.117,.081)
 }
 beam(cat,0xf5862d,[0,.14,-.26],[.32,.32,-.61],.065)
 for(let i of [0,1]){
 const s=group(G,3.95+i*1.37,.11,13.49,-.57)
 const paint=i?red:teal
 for(let k of [-1,1]){
 tube(s,0x24252b,0,.26,k*.61,.264,.156,1,10).rotation.z=PI/2
 tube(s,stone,0,.26,k*.61,.133,.166,1,10).rotation.z=PI/2
 }
 box(s,dark,0,.37,0,.38,.105,1.21)
 ball(s,paint,0,.58,-.36,.61,.68,1.03)
 ball(s,0x392f32,0,.85,-.31,.576,.215,.94)
 box(s,paint,0,.76,.506,.42,.781,.18).rotation.x=-.21
 ball(s,paint,0,1.15,.48,.55,.36,.32)
 ball(s,-1,0,1.16,.59,.28,.23,.12)
 box(s,dark,0,1.15,.47,.81,.06,.06)
 wall(3.95+i*1.37,13.49,.88,1.33)
 }
}
export function landscape(){
 B(grass,0,-1.005,0,370,2,335)
 for(const side of [-1,1]){
 const x=14.5+side*23

 B(0xf0d0af,x,.021,2.5,40,.08,29)

 B(0xbba58c,14.5+side*2.99,-.339,0,.15,.8,55)
 for(let i=-32;i<=32;i++)if(Math.abs(i+5.66)>1.6&&Math.abs(i-7.3)>6.5&&Math.abs(i+15)>2.6&&Math.abs(i-21)>2.6&&i%2===0)shrub(14.5+side*3.6,i)
 }
 for(const k of [-1,1]){
 B(cream,14.5,.47,7.3+k*5.46,6.38,.13,.19)
 for(let j=0;j<15;j++)B(j%2?cream:red,11.63+j*.41,.26,7.3+k*5.46,.29,.45,.18)
 for(const i of [-1,1]){
 B(cream,14.5+i*3.1,.5,7.3+k*5.5,.49,1,.49)
 B(teal,14.5+i*3.1,1,7.3+k*5.5,.56,.13,.56)
 }
 }
 B(0xc1a68b,14.5,-.08,7.3,6.4,.31,11.1)
 for(let x=-15;x<12;x+=1.12)for(let z of [1.59,2.7,11.97])if(x>-5||z>10)B(0xe9c69f,x,.064,z,1.09,.012,1.09)
 for(let x of [12,14.5,17])B(0x9c7762,x,-.12,-5.66,.65,.56,3)
 B(0x84776b,0,.097,-5.66,240,.18,2.69)
 for(let x=-98;x<99;x+=.55)B(brown,x,.22,-5.66,.2,.11,2)
 for(let k of [-1,1])B(0x363b40,0,.3,-5.66+k*.65,240,.12,.105)
 station();forecourt();radio();square();shop()
 for(let [x,z,scale=1] of [[3.1,-2.79,.76],[7.86,13.92],[10.3,13.8],[19,17.5],[19,13.8]]){
 tree(x,z,scale);wall(x,z,.42,.42)}
 for(let i of [-13,-6.14,4.93,10.75,18.26])for(let j of [2.82,11.8]){if(i<0&&j<3||i===-13)continue;lamp(i,j);wall(i,j,.27,.27)}
 for(let x of [8.4])for(let j=0;j<4;j++)shrub(x+j*.57,15.57)
 for(let i=-4;i<=4;i++){
 const x=i*6
 if(x===0)kiosk(x,24.7,soto)
 if(x===6)kiosk(x,24.7,bakery)
 if(x===24)kiosk(x,24.7,laundry)

 if(x>=6&&x!==18)palm(x-2.62,24.45)
 }
 warteg()
 kiosk(24,15.4,pulsa,-PI/2,1.25)
 B(tar,24,.078,-15,44,.11,3.08)
 B(tar,21,.06,21,50,.11,3.24)
 for(let x=-4;x<12;x+=1.5){
 B(0xd7aa87,x,.055,17.1,1.45,.32,.3)
 if(x>3||x<-5)shrub(x,17.1,1.34)
 }
 for(let i=-4;i<=4;i++)for(let k=0;k<4;k++){
 let x=i*6.4,z=-36-k*4.8;if(i>=2)continue
 B(pick([0xc7cb44,0x98bf37,0xacc936]),x,.012*k,z,6.27,.11,4.57)
 if(k===3||rnd()>.78){tree(x,z,1.23);wall(x,z,.5,.5)}
 if(k===0)palm(x-1.45,z)
 }
}
