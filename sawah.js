import {T,town,box,group,tube,ball,beam,roof,label,wall,PI,brown,cream} from './engine.js'
import {palm} from './town.js'

// A single static mesh for the rice. Keep the city's random sequence untouched.
function rice(){
 const coords=[],colors=[]
 let seed=472
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const color=new T.Color()
 function tri(a,b,c,tint){
  coords.push(...a,...b,...c)
  color.setHex(tint)
  for(let j=0;j<3;j++)colors.push(color.r,color.g,color.b)
 }
 function field(x,z,ripe){
  for(let i=0;i<17;i++)for(let j=0;j<12;j++){
   const a=x+(i-8)*.464+rand()*.08,b=z+(j-5.5)*.486+rand()*.08
   const h=(ripe?.73:.46)+rand()*.17
   const base=ripe?0x939621:0x439442,tip=ripe?0xffcf3e:0x9cda32
   for(let k=0;k<6;k++){
    const r=k*PI/3+rand()*.54,u=Math.cos(r),v=Math.sin(r)
    const spread=.25+rand()*.095,y=h*(.64+rand()*.35)
    const left=[a-v*.085,.065,b+u*.085],right=[a+v*.085,.065,b-u*.085]
    const end=[a+u*spread,y,b+v*spread]
    tri(left,right,end,k%2?base:tip)
   }
   if(ripe){
    const p=[a+.04,h*.82,b],q=[a+.16,h+.03,b+.05],r=[a+.24,h-.12,b+.13]
    tri([a-.04,.075,b],[a+.06,.075,b],q,0xd79a22)
    tri(p,q,r,rand()<.5?0xffdf65:0xffba29)
   }
  }
 }
 function finish(){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(coords,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide}))
  mesh.receiveShadow=true;town.add(mesh)
 }
 return {field,finish}
}
function shelter(x,z){
 const g=group(town,x,0,z)
 g.userData.store='work-farm'
 wall(x,z,3.36,2.36)
 for(const s of [-1,1])for(const k of [-1,1]){
  tube(g,brown,s*1.48,1.25,k*.98,.085,2.5)
  beam(g,brown,[s*1.48,1.78,k*.98],[s*.94,2.37,k*.98],.059)
 }
 for(let i=-5;i<=5;i++)box(g,i%2?0xc38442:0xde9f56,i*.3,.52,0,.294,.14,2.36)
 for(const y of [.77,1.06])box(g,brown,0,y,-.98,3,.1,.09)
 roof(g,0,2.49,0,4.22,1.08,3.04,0xc48336)
 for(let i=-8;i<=8;i++)box(g,i%2?0xf2be63:0xe7a54d,i*.237,2.33,1.49,.235,.31+.06*Math.cos(i),.1)
 for(const k of [-1,1])box(g,brown,0,.3+k*.095,1.51-k*.15,1.57,.154,.41)
 tube(g,cream,-.96,.96,0,.312,.72,.85)
 tube(g,0xeaae3d,-.96,1.32,0,.257,.087,.56)
}
function scarecrow(x,z){
 const g=group(town,x,0,z,.19)
 tube(g,brown,0,1,0,.056,2)
 box(g,brown,0,1.52,0,2,.077,.08)
 tube(g,0xc44b32,0,1.29,0,.356,.73,.74)
 for(const k of [-1,1]){
  box(g,0xe25838,k*.48,1.5,0,.53,.26,.31,k*-.12)
  ball(g,brown,k*.1,1.99,.256,.05)
 }
 ball(g,0xffde93,0,1.95,0,.62,.62,.58)
 tube(g,0xf6af3c,0,2.29,0,.56,.36,.08)
 box(g,0xffeabc,0,1.684,0,.59,.126,.58)
}
export function sawahKulon(){
 const crop=rice()
 const slab=(x,z,w,d,y,c)=>box(town,c,x,y-.025,z,w,.05,d)
 slab(-61.5,55.75,39.8,17.4,.044,0x85ad46)
 for(const x of [-80.3,-70.9,-61.5,-52.1,-42.7])slab(x,55.6,1.17,17.6,.087,0xc99b57)
 for(const z of [56,64])slab(-61.5,z,38.94,1.05,.09,0xe5b876)
 for(const [i,x] of [-75.6,-66.2,-56.8,-47.4].entries())for(const z of [52,60]){
  if(i===1&&z===52){
   slab(x,z,8.1,6.46,.069,0x98bf50)
   shelter(x-.65,z-.5)
   slab(x-.65,54.64,1.29,2.52,.085,0xe3b36d)
   continue
  }
  const ripe=(i===2||i===0)===(z===52)
  slab(x,z,8.14,6.47,.065,ripe?0x9fa74a:0x71bca1)
  crop.field(x,z,ripe)
  wall(x,z,7.72,6.19)
 }
 crop.finish()
 for(const x of [-70.9,-52.1]){
  slab(x,55.74,1.1,16.96,.095,0x37a9b0)
  for(const s of [-1,1])slab(x+s*.53,55.7,.12,17,.11,0x926d3b)
  for(let j=0;j<16;j++){
   const dx=Math.sin(j*19)*.26
   slab(x+dx,48.4+j,.24,.072,.098,0x84dcd3)
  }
  for(const z of [51.55,60])wall(x,z,.82,6.9)
  for(let i=-3;i<=3;i++)slab(x+i*.242,56,.225,1.45,.14,i%2?0xa56532:0xc68644)
  for(const s of [-1,1]){
   for(const j of [-1,1])tube(town,brown,x+j*.71,.424,56+s*.71,.055,.7)
   box(town,0xeabb74,x,.724,56+s*.71,1.58,.076,.088)
  }
 }
 scarecrow(-55.55,53.74);scarecrow(-76,58.63)
 for(const [x,z] of [[-79.5,48.55],[-64,50],[-69.69,53.74],[-43.5,48.32],[-80.8,62]]){
  palm(x,z);wall(x,z,.38,.38)
 }
 const sign=group(town,-63.41,0,54.43,.18)
 for(const k of [-1,1])box(sign,brown,k*.89,.745,0,.1,1.43,.11)
 box(sign,brown,0,1.39,0,2.46,.69,.11)
 label(sign,'SAWAH KULON','#13634f','#fff3be',0,1.39,.062,2.33,.56)
 wall(-63.41,54.43,2.39,.38)
}
