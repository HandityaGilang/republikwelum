import {batch,shapes,town as G,group,box,ball,tube,roof,label,wall,cream,brown,teal,gold,dark,PI} from './engine.js'
import {windowPane,tree,palm,bench,shrub,lamp} from './town.js'

const white=0xfff8dc, tile=0xc34e35, wood=0xb76a37, sand=0xeac596
const ground=(x,z,w,d,c,y=.06)=>box(G,c,x,y,z,w,.04,d)
function sign(g,name,x,y,z,w,c='#18645d'){
 box(g,brown,x,y,z,w+.16,.84,.15)
 label(g,name,c,'#fff6d2',x,y,z+.084,w,.73)
}
function door(g,x,y,z,c){
 box(g,brown,x,y+1.09,z,1.12,2.17,.16)
 box(g,c,x,y+1.07,z+.08,.94,2,.06)
 box(g,-3,x,y+1.54,z+.13,.67,.68,.04)
 ball(g,gold,x+.33,y+.97,z+.17,.12)
}
function home(x,z,type,n,block='A'){
 const g=group(G,x,0,z),trim=[teal,0x914331,0x426080][type]
 const facade=[0xffda8d,0xffb495,0xbce3d1,0xffeccd,0xc4deec,0xfad785,0xf6af81,0xfde1b7][n]
 wall(x,z,4.86,4)
 ground(x,z+.25,6.8,7.55,n%2?0x99c565:0xabcd6a)
 box(g,facade,0,1.49,0,4.8,2.86,4)
 box(g,trim,0,.32,0,4.87,.45,4.05)
 for(const k of [-1,1]){
  windowPane(group(g,k*2.4,0,0,k*PI/2),0,1.58,0,1.3,1.2)
  windowPane(group(g,0,0,-2,PI),k*1.14,1.58,0,1.24,1.14)
 }
 const entry=type===1?1.3:-1.15
 door(g,entry,.15,2,trim)
 windowPane(g,-entry*.83,1.56,2,1.77,1.22)
 box(g,sand,entry,.17,2.43,1.83,.22,.84)
 for(let j=0;j<3;j++)box(g,white,entry,.108,3.04+j*.41,1.19,.06,.32)
 if(type===0){
  roof(g,0,3,0,5.62,1.59,4.84,tile)
  for(const a of [-2.13,-.14])box(g,wood,a,1.35,2.87,.16,2.56,.16)
  box(g,teal,-1.14,2.57,2.51,2.44,.15,1.43).rotation.x=.21
 }else if(type===1){
  // Twin pitched planes, with stepped timber infill below the ridge.
  for(let i=0;i<12;i++)box(g,i%2?wood:0xd78c50,0,3.01+i*.144,0,4.55-i*.394,.15,4)
  for(const k of [-1,1])box(g,0x394e60,k*1.42,3.71,0,3.51,.21,4.88).rotation.z=-k*.62
  tube(g,white,0,3.52,2.08,.38,.1,1,16).rotation.x=PI/2
  tube(g,dark,0,3.52,2.15,.27,.1,1,16).rotation.x=PI/2
  box(g,tile,0,2.52,2.45,4.9,.17,1.11).rotation.x=.19
 }else{
  box(g,white,0,3,0,5.18,.25,4.44)
  box(g,trim,1,3.36,0,2.95,.64,4.17)
  box(g,white,1,3.72,0,3.17,.14,4.39)
  for(let i=0;i<5;i++)box(g,wood,-2.34+i*.135,1.67,2.09,.084,2.8,.19)
  box(g,white,-1.1,2.54,2.5,2.68,.18,1.34)
 }
 const side=entry<0?1:-1
 for(let i=0;i<4;i++)shrub(x+side*(.43+i*.59),z+3.31,.73)
 box(g,white,side*1.45,.32,3.77,3,.46,.15)
 box(g,trim,side*2.83,.66,3.77,.4,1.15,.41)
 label(g,block+(n+1),'#234951','#ffffde',side*2.83,.86,3.99,.39,.29)
}
function lodging(x,z,high,name,accent){
 const g=group(G,x,0,z),floors=high?5:2,trim=accent
 wall(x,z+.47,10,5.88)
 box(g,high?0xffefcc:0xffce85,0,floors*1.4,0,10,floors*2.8,4.8)
 for(let i=0;i<floors;i++){
  const y=i*2.8
  box(g,white,0,y+.12,2.84,10.45,.22,1.57)
  for(const k of [-1,1]){
   windowPane(group(g,k*5,y,0,k*PI/2),0,1.61,0,2.15,1.32)
   box(g,trim,k*4.88,y+1.45,3.37,.26,2.8,.32)
   windowPane(group(g,0,y,-2.4,PI),k*2.4,1.62,0,2.3,1.45)
  }
  for(const j of [-1,0,1]){
   door(g,j*3.12-.78,y+.19,2.42,high?wood:teal)
   windowPane(g,j*3.12+.62,y+1.59,2.43,1.21,1.18)
   if(i){
    box(g,trim,j*3.12,y+1.12,3.47,3.12,.13,.13)
    for(let a=-3;a<=3;a++)box(g,dark,j*3.12+a*.44,y+.64,3.47,.055,.86,.06)
    if((j+i)%2){box(g,wood,j*3.12,y+.39,3.59,1.54,.36,.43)
     for(let b=-1;b<=1;b++)ball(g,0x609542,j*3.12+b*.44,y+.69,3.59,.66,.54,.59)}
   }
  }
 }
 const h=floors*2.8
 if(high){
  box(g,teal,0,h,0,10.8,.43,7.47)
  box(g,white,-2,h+.75,0,4,1.22,3.3)
  for(const a of [2,3.56])tube(g,0xee8836,a,h+.97,0,.69,1.58)
  for(let i=0;i<4;i++)box(g,0xeb9239,-5.08,h/2,-1.96+i*.24,.32,h,.14)
 }else roof(g,0,h+.18,.48,11.18,2,6.94,tile)
 sign(g,name.toUpperCase(),0,h-.19,3.86,high?7.4:5.3,high?'#155358':'#a54029')
}
function ronda(x,z){
 const g=group(G,x,0,z)
 wall(x,z,3.39,2.64)
 box(g,0x907766,0,.2,0,3.48,.33,2.72)
 for(let i=-5;i<=5;i++)box(g,sand,i*.31,.4,0,.298,.09,2.63)
 for(const k of [-1,1]){
  for(const j of [-1,1])box(g,brown,k*1.52,1.51,j*1.14,.16,2.48,.16)
  for(let i=0;i<3;i++)box(g,wood,k*1.52,.58+i*.21,0,.11,.17,2.38)
  box(g,teal,k*1.52,1.18,0,.21,.1,2.4)
 }
 box(g,wood,0,1.42,-1.16,3,2,.12)
 box(g,brown,0,.64,-.81,2.86,.4,.45)
 box(g,sand,0,.88,-.81,2.95,.1,.51)
 box(g,teal,0,1.8,-1.06,1.87,.94,.09)
 for(let i=-1;i<=1;i++){
  box(g,white,i*.52,1.8,-1,.43,.66,.03)
  for(let j=0;j<4;j++)box(g,j?brown:tile,i*.52,2-j*.12,-.978,.29,.041,.02)
 }
 box(g,brown,0,.64,.09,1.08,.4,.55)
 box(g,wood,0,.87,.09,1.32,.1,.69)
 for(const a of [-.3,.27]){
  tube(g,white,a,1.03,.1,.1,.21)
  tube(g,brown,a,1.14,.1,.085,.01)
 }
 tube(g,brown,1.08,2.05,.99,.024,.69)
 tube(g,gold,1.08,1.58,.99,.139,.91)
 box(g,brown,1.08,1.59,1.128,.061,.56,.018)
 for(const y of [1.19,1.97])tube(g,brown,1.08,y,.99,.145,.05)
 ball(g,-1,0,2.34,0,.33)
 roof(g,0,2.87,0,4.06,1.03,3.35,tile)
 sign(g,'POS RONDA',0,2.5,1.46,2.83)
 tube(g,brown,-1.72,2.12,1.26,.046,4.19)
 for(const i of [0,1])box(g,i?tile:white,-1.21,3.71+i*.29,1.26,1.02,.29,.045)
}
export function housing(){
 ronda(-44.25,32)
 ronda(51.55,25.66)
 ground(67,28,35.8,31,0x91bc57,.026)
 // Public green and continuous footpaths from the airport boulevard.
 ground(66,30.88,34,1.73,sand)
 ground(66,40.97,34,1.87,sand)
 ground(69,22.32,28,1.4,sand)
 for(const x of [54.1,68.5,82.96])ground(x,31.45,1.32,21,0xe5b888,.065)
 ground(54.1,19.43,1.32,5,0xe5b888,.065)
 kulon()
 expansion()
 for(const site of buildings)lodging(site.x,site.z,site.kind==='Apartemen',site.name,site.color)
 for(const [i,type] of [0,1,2,0,2,0,1,2].entries())home(58+i%4*7,i<4?26:36,type,i)
 for(const z of [20,34,39]){
  tree(51.4,z,1.13);wall(51.4,z,.52,.52)
  for(let a=-1;a<=1;a++)shrub(50.44,z+a*.71)
 }
 for(const z of [23,36.6])bench(51.8,z)
 for(const x of [55.36,68.5,81.52]){
  tree(x,42.53,.91);wall(x,42.53,.47,.47)
  for(const z of [29.67,39.61]){lamp(x-.63,z);wall(x-.63,z,.16,.16)}
 }
 for(const x of [56.2,62.5,64.05,74.95,86.4]){palm(x,19.9);wall(x,19.9,.32,.32)}
 const gate=group(G,53,0,30.88,-PI/2)
 for(const k of [-1,1]){
  box(gate,cream,k*1.71,1.49,0,.48,2.94,.49)
  box(gate,teal,k*1.71,.43,0,.61,.79,.61)
  wall(53,30.88+k*1.71,.6,.6)
 }
 roof(gate,0,3.53,0,4.57,.87,1.62,tile)
 sign(gate,'GRIYA WETAN',0,3,.3,3.91)
}

export const buildings=[
 ['Kos Melati',69.7,17.57,tile],['Apartemen Surya',80.9,17.57,teal],
 ['Apartemen Aruna',24,30,0xbe583e],['Apartemen Nila',35.6,30,0x45578d],
 ['Kos Kenanga',24,40,0x49855b],['Kos Anggrek',35.6,40,0x934967]
].map(([name,x,z,color])=>({name,x,z,color,kind:name.split(' ')[0]}))
export const plots=Array.from({length:12},(_,i)=>i<8
 ? {name:'B'+(i+1),x:58+i%4*7,z:i<4?47:57}
 : {name:'D'+(i-7),x:-72+i%4*7,z:42})
function kulon(){
 ground(-60,31,37.6,35.2,0x9fc864,.03)
 for(const z of [27,37,47])ground(-57.6,z,40.7,1.85,sand)
 for(const x of [-76,-61.5,-47])ground(x,31,1.28,34,0xe6bd88,.065)
 ground(-58,16.72,33,1.72,sand)
 for(const [i,type] of [2,1,0,1,0,2,1,0].entries())home(-72+i%4*7,i<4?22:32,type,i,'C')
 for(const x of [-74,-60,-53]){
  tree(x,14.03,1.12);wall(x,14.03,.5,.5)
  for(let j=0;j<5;j++)shrub(x+1+j*.62,13.4)
  bench(x+2.2,15.1)
 }
 for(const z of [25,35,45]){
  for(const x of z===25?[-77.35]:[-77.35,-46.08]){tree(x,z);wall(x,z,.49,.49)}
  for(const x of [-62.25,-48.24]){lamp(x,z);wall(x,z,.2,.2)}
 }
 for(const z of [31,34,40,44]){palm(-42,z);wall(-42,z,.31,.31)}
 const gate=group(G,-40.9,0,27,PI/2)
 for(const k of [-1,1]){
  box(gate,cream,k*1.69,1.51,0,.4,3,.48)
  wall(-40.9,27+k*1.69,.48,.41)
 }
 roof(gate,0,3.47,0,4.68,.92,1.67,tile)
 sign(gate,'GRIYA KULON',0,2.98,.28,4.16)
}
function expansion(){
 ground(30,36,23.8,20.8,0x8bc35e,.03)
 for(const z of [35,45])ground(30.6,z,24.8,1.9,sand)
 for(const x of [18.5,29.8,41.35])ground(x,35,1.05,21,0xe7bd88,.065)
 for(const z of [33,38,43]){
  palm(42,z);wall(42,z,.35,.35)
  for(const x of [19.6,28.2,31.5,39.8])shrub(x,z+1.02)
 }
 for(const x of [21,34,38])bench(x,46)
 ground(67,53,35.8,21,0x93bc5c,.031)
 for(const x of [54.1,68.5,82.96])ground(x,52,1.32,22,0xe5b888,.065)
 for(const z of [51.9,61.9]){
  ground(66,z,34,1.87,sand)
  for(const x of [54,68.5,83]){lamp(x,z-1.27);wall(x,z-1.27,.2,.2)}
  for(const x of [51.8,85]){tree(x,z-2);wall(x,z-2,.55,.55)}
  bench(51.8,z+1.34)
 }
 for(const p of plots){
  const {x,z,name}=p
  ground(x,z+.2,6.65,7.69,0xb2ce73,.057)
  for(const k of [-1,1]){
   ground(x+k*3.2,z+.22,.095,7.54,white,.083)
   ground(x,z+.22+k*3.74,6.45,.095,white,.083)
   for(const j of [-1,1]){
    box(G,wood,x+k*3.2,.38,z+.22+j*3.74,.16,.64,.16)
    box(G,white,x+k*3.2,.73,z+.22+j*3.74,.17,.14,.17)
   }
  }
  p.badge=label(G,name,'#16685c','#fffbcc',x,.111,z+.5,2.05,1.18)
  p.badge.rotation.x=-PI/2
  for(let i=0;i<3;i++)shrub(x-2.7,z-2.95+i*.58,.53)
 }
}
export function buildHouse(i,type){
 const p=plots[i]
 if(p.built)throw Error('Kavling telah terisi')
 const start=shapes.length
 p.built=true
 p.badge.visible=false
 home(p.x,p.z,type,i%8,p.name[0])
 batch(start)
}
