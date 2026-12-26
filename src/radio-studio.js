import {T,town,group,wall,box,tube,ball,beam,label,PI} from './engine.js'

export const booth={x:7.68,y:.29,z:-.61}
export function radio(){
 const g=group(town,8,0,-1.8)
 const ink=0x17283c,sea=0x116369,mint=0x52e4cd,coral=0xf45542,ivory=0xffe8bc,oak=0xc77644
 const B=(...a)=>box(g,...a)
 const disc=(c,x,y,z,r,d)=>{tube(g,c,x,y,z,r,d,1,24).rotation.x=PI/2}
 wall(8,-1.8,5.4,4.36)
 // Rounded bands wrap the facade like the housing of a tabletop radio.
 function band(c,y,h,w,d,r){
  B(c,0,y,0,w-2*r,h,d)
  for(const k of [-1,1]){
   B(c,k*(w-r)/2,y,0,r,h,d-2*r)
   for(const j of [-1,1])tube(g,c,k*(w/2-r),y,j*(d/2-r),r,h,1,24)
  }
 }
 band(ink,.15,.3,5.48,4.4,.24)
 band(oak,.32,.06,5.4,4.32,.2)
 B(sea,0,1.73,-1.25,5.34,2.84,1.62)
 B(ink,0,1.73,-.4,5.22,2.8,.1)
 for(const k of [-1,1]){
  B(ink,k*2.59,1.72,.8,.15,2.82,2.6)
  for(let i=0;i<9;i++)B(i%2?oak:0xeea868,k*2.49,1.7,-.24+i*.26,.09,2.66,.12)
  for(let i=0;i<8;i++)B(sea,k*2.69,1.75,-1.86+i*.32,.09,2.78,.17)
  B(0x205361,k*2.68,1.74,1.26,.05,2.73,1.52)
  label(g,'99.9','#205361','#fff2c9',k*2.713,1.77,1.24,1.36,.63,k*PI/2)
  for(let i=0;i<6;i++)B(oak,k*(2.32-i*.135),1.69,-.29,.075,2.62,.1)
  B(-1,k*1.5,1.7,-.28,.04,2.6,.08)
 }
 for(let i=-9;i<=9;i++)B(i%3?mint:coral,i*.14,1.76,-.31,.074,.16+.68*Math.sin(i*1.18)**2,.06)
 // Entry and the speaker column
 B(sea,-2.13,1.72,1.99,1.08,2.83,.23)
 B(ink,-2.12,1.42,2.12,.91,2.43,.08)
 B(-3,-2.12,1.55,2.17,.75,1.94,.03)
 B(ivory,-1.84,1.31,2.22,.04,.46,.06)
 label(g,'STUDIO 01','#116369','#ffedc7',-2.12,2.85,2.12,.94,.27)
 B(ink,-2.12,.12,2.34,1.17,.24,.49)
 B(sea,2.21,1.7,1.98,.94,2.8,.27)
 for(const [y,r] of [[1,.36],[1.87,.31],[2.61,.21]]){
  disc(ink,2.21,y,2.14,r,.09);disc(0x395060,2.21,y,2.196,r*.75,.04);disc(ink,2.21,y,2.23,r*.45,.07)
 }
 // Desk, swivel chair and suspended microphone
 const x=booth.x-8,z=booth.z+1.8
 tube(g,ink,x,.39,z,.35,.08);tube(g,ink,x,.61,z,.07,.45)
 B(0x393249,x,.81,z,.85,.15,.66)
 B(coral,x,1.22,z-.32,.91,.98,.16)
 B(ink,x,1.22,z-.22,.79,.88,.08)
 B(0x633728,.065,.73,1.79,3.22,.79,.52)
 for(let i=-10;i<=10;i++)B(oak,.06+i*.15,.74,2.055,.09,.74,.037)
 B(oak,.065,1.155,1.7,3.23,.1,.78)
 B(-1,.065,1.087,2.07,3.22,.025,.02)
 B(ink,-.24,1.234,1.78,.79,.07,.45)
 for(let i=0;i<6;i++)B(i%2?mint:coral,-.54+i*.12,1.281,1.8,.055,.026,.11)
 B(0x485467,1.12,1.58,1.78,.8,.53,.08).rotation.y=-.28
 disc(mint,1.12,1.58,1.84,.059,.02)
 tube(g,0x485467,1.12,1.34,1.76,.055,.26)
 tube(g,ivory,-1.19,1.36,1.75,.114,.31,.85);tube(g,ink,-1.19,1.52,1.75,.1,.03)
 const joints=[[.58,1.22,1.87],[.49,1.98,1.83],[.07,1.89,1.76]]
 for(let i=0;i<2;i++){
  for(const dy of [-.028,.028])beam(g,0x738599,joints[i].map((v,j)=>j===1?v+dy:v),joints[i+1].map((v,j)=>j===1?v+dy:v),.017)
  disc(coral,...joints[i],.06,.09)
 }
 tube(g,ink,.043,1.764,1.75,.095,.26).rotation.z=-.27
 ball(g,ink,.008,1.68,1.75,.193)
 tube(g,mint,.052,1.795,1.75,.098,.03).rotation.z=-.27
 // Thin transparent pane with angled reflections along the edges
 const glass=new T.Mesh(new T.PlaneGeometry(3.31,2.7),new T.MeshBasicMaterial({color:0xa6f4ff,transparent:true,opacity:.085,depthWrite:false}))
 glass.position.set(.07,1.73,2.12);g.add(glass)
 for(const k of [-1,1]){
  B(ink,.07+k*1.64,1.73,2.125,.08,2.78,.1)
  for(const d of [0,.12]){
   const glint=new T.Mesh(new T.PlaneGeometry(d?.035:.09,.92),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.32,depthWrite:false}))
   glint.position.set(k*1.24+d,k===1?1.9:2.44,2.13);glint.rotation.z=-.42;g.add(glint)
  }
 }
 B(ink,.07,.46,2.14,3.39,.19,.1)
 B(ink,1,2.67,2.15,1.28,.48,.12)
 label(g,'● ON AIR','#ed2441','#fff6db',1,2.67,2.22,1.17,.38)
 // Marquee, broadcast mast and vintage microphone
 band(ink,3.17,.2,5.7,4.56,.32)
 band(ivory,3.64,.76,5.64,4.49,.32)
 band(coral,4.06,.12,5.79,4.62,.36)
 band(sea,4.16,.11,5.59,4.42,.32)
 label(g,'WELUM FM','#ffe8bc','#12394a',-.59,3.64,2.251,3.58,.73)
 label(g,'99.9','#12394a','#70ffe1',1.82,3.64,2.254,1.06,.48)
 for(const k of [-1,1])for(let i=0;i<3;i++)B(coral,2.825*k,3.44+i*.2,0,.04,.066,3.78)
 tube(g,ink,-.3,4.29,.44,.57,.17,1,24)
 tube(g,ivory,-.3,4.54,.44,.11,.48)
 const m=group(g,-.3,5.37,.44);m.rotation.z=-.16
 box(m,ink,0,0,0,.92,1.03,.64)
 for(const k of [-1,1]){
  tube(m,ink,0,k*.51,0,.46,.64,1,24).rotation.x=PI/2
  box(m,coral,k*.62,-.35,0,.11,1.13,.18)
  tube(m,ivory,k*.59,0,0,.13,.39).rotation.z=PI/2
  for(let j=0;j<3;j++){
   const a=.56+j*.4
   beam(m,mint,[k*(.88+j*.21),.02-a*.45,.02],[k*(.96+j*.21),.02,.02],.04)
   beam(m,mint,[k*(.96+j*.21),.02,.02],[k*(.88+j*.21),.02+a*.45,.02],.04)
  }
 }
 box(m,coral,0,-.92,0,1.34,.12,.18)
 for(let i=-4;i<=4;i++)box(m,ivory,0,i*.176,.335,.81-.017*i*i,.085,.07)
 box(m,ink,0,0,.38,.09,1.56,.05)
 for(const k of [-1,1])beam(g,ivory,[1.87+k*.42,4.2,-1.16],[1.87,7.48,-1.16],.04)
 for(let i=0;i<6;i++)beam(g,coral,[1.87+(.42-i*.07)*(-1)**i,4.2+i*.54,-1.16],[1.87-(.35-i*.07)*(-1)**i,4.74+i*.54,-1.16],.042)
 ball(g,coral,1.87,7.52,-1.16,.23)
}
