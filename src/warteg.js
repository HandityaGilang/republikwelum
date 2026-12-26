import {T,town,group,box,ball,tube,beam,wall,PI} from './engine.js'

const green=0x098449, yellow=0xffde36, charcoal=0x263039
// The board on the canopy, as in civic.js boards. The two signs under the canopy keep the warteg's own name.
export const sign=[]
function lettering(g,x,w,badge,board){
 const tall=board?board.h:1
 const canvas=document.createElement('canvas')
 canvas.width=1024
 canvas.height=Math.round(1024*tall/w)
 const c=canvas.getContext('2d'), h=canvas.height
 c.textAlign='center';c.textBaseline='middle';c.lineJoin='round'
 function line(text,y,size,font,color='#bd1b26',outline=true){
  c.font=font.replace('@',Math.round(h*size)+'px')
  if(outline){
   c.strokeStyle='#fff6de';c.lineWidth=h*size*.075
   c.strokeText(text,512,h*y,972)
  }
  c.fillStyle=color;c.fillText(text,512,h*y,972)
 }
 if(board){
  c.fillStyle='#ffe07a';c.fillRect(0,0,1024,h)
  line('NASI RAMES',.44,.5,'bold @ Georgia')
 }else if(badge){
  c.beginPath();c.ellipse(512,h*.35,422,h*.26,0,0,2*PI)
  c.strokeStyle='#ffce50';c.lineWidth=13;c.stroke()
  line('WKB',.36,.34,'italic 900 @ Arial Black')
  line('WARTEG KARUNIA BARU',.74,.136,'italic 900 @ Arial')
 }else{
  line('WARTEG',.15,.24,'bold @ Georgia')
  line('KARUNIA',.46,.41,'bold @ Georgia')
  line('B A R U',.735,.185,'900 @ Arial Black')
 }
 c.fillStyle='#087448';c.fillRect(0,h*.835,1024,h*.165)
 line(board?'LAUK LENGKAP SETIAP HARI':badge?'E X E C U T I V E':'SEDIA SOTO AYAM',.922,.144,'bold @ Arial','#ffdc62',false)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const m=new T.Mesh(new T.PlaneGeometry(w,tall),new T.MeshBasicMaterial({map,transparent:true}))
 m.position.set(x,board?.y??1.5,board?.z??2.067);g.add(m)
 return m
}
// Stands on the canopy's front edge: under it, the canopy hides two thirds of a sign from every camera.
function canopyBoard(g){
 const w=3.2,h=1.1,y=3.42,z=3.36
 box(g,green,0,y,z-.07,w+.16,h+.16,.1)
 for(const k of [-1.2,1.2]){
  box(g,charcoal,k,2.75,z-.07,.09,.26,.09)
  beam(g,charcoal,[k,3.62,z-.1],[k,2.66,2.45],.028)
 }
 sign.push({at:g,x:0,y,z,ry:0,w,h,own:[lettering(g,0,w,false,{y,z,h})]})
}

function scooter(g){
 const s=group(g,2.07,.135,2.86,-.28)
 const silver=0x9ba4aa
 ball(s,-2,0,.012,0,1.78,.018,.67)
 for(const x of [-.54,.54]){
  for(const [r,d,c] of [[.242,.144,0x171921],[.155,.15,silver],[.106,.16,charcoal],[.05,.18,silver]])
   tube(s,c,x,.245,0,r,d,1,16).rotation.x=PI/2
 }
 box(s,charcoal,-.08,.284,0,.88,.1,.32)
 ball(s,charcoal,-.35,.52,0,1,.44,.46)
 ball(s,0x161722,-.36,.71,0,.87,.16,.43)
 box(s,0xd22f2c,-.78,.57,0,.12,.09,.28)
 ball(s,silver,-.5,.26,.155,.59,.133,.13)
 beam(s,silver,[.54,.24,0],[.31,.97,0],.05)
 ball(s,charcoal,.36,.64,0,.31,.68,.43).rotation.z=.26
 ball(s,charcoal,.36,.96,0,.37,.23,.48)
 ball(s,0xffefc2,.49,.97,0,.13,.15,.32)
 beam(s,charcoal,[.31,.97,-.36],[.31,.97,.36],.037)
 for(const k of [-1,1]){
  beam(s,charcoal,[.32,1,k*.2],[.29,1.21,k*.33],.018)
  ball(s,charcoal,.29,1.21,k*.33,.14,.1,.09)
 }
}

export function warteg(){
 const x=24,z=-1.65
 const g=group(town,x,0,z)
 g.userData.store='work-warteg'
 const b=(...args)=>box(g,...args)
 wall(x,z,6.4,4)
 wall(x+2.07,z+2.86,1.58,.6)
 b(0x916850,0,.083,.79,6.6,.064,5.6)
 for(let i=0;i<13;i++)for(let j=0;j<5;j++)
  b((i+j)%3?0xdeaa7a:0xe4b786,(i-6)*.5,.12,1.31+j*.5,.486,.025,.486)
 b(0x40504a,0,1.36,-1.92,6.4,2.55,.16)
 for(const k of [-1,1]){
  b(yellow,k*3.12,1.36,0,.16,2.55,4)
  b(0xfff3cc,k*3.21,1.74,0,.025,1.37,4)
 }
 // Counter and dining benches visible through both entrances.
 b(0x875230,0,.53,.34,5.74,.82,.7)
 b(0xffebbf,0,.97,.34,5.82,.08,.76)
 for(let i=-3;i<=3;i++){
  tube(g,0xf4efca,i*.76,1.05,.38,.26,.09,1.18)
  ball(g,[0xd96b24,0x6c9e34,0xffffff][(i+3)%3],i*.76,1.115,.38,.46,.15,.43)
  tube(g,charcoal,i*.76,.36,1.1,.065,.5)
  tube(g,green,i*.76,.61,1.1,.22,.09)
 }
 b(yellow,0,2.395,1.92,6.4,.43,.18)
 for(const x of [-3.025,-2.23,.33,1.13,3.03])b(green,x,1.17,2,.078,2.12,.115)
 b(green,0,2.19,2,6.16,.07,.12)
 for(const [x,w,badge] of [[-.95,2.56,false],[2.08,1.9,true]]){
  b(badge?green:0xeab932,x,.57,1.94,w,.88,.16)
  if(!badge)for(let j=0;j<4;j++)for(let i=0;i<5;i++)
   b(0xffe345,x+(i-2)*.5,.244+j*.21,2.02,.486,.193,.03)
  b(0x224e44,x,1.59,1.96,w-.08,1.15,.09)
  for(const y of [.99,2.02])b(green,x,y,2.035,w,.06,.11)
  lettering(g,x,w-.09,badge)
 }
 // Ventilated gable and ribbed metal roof.
 const triangle=new T.Shape()
 triangle.moveTo(-3.2,0);triangle.lineTo(0,1.45);triangle.lineTo(3.2,0)
 const attic=new T.Mesh(new T.ExtrudeGeometry(triangle,{depth:4,bevelEnabled:false}),new T.MeshLambertMaterial({color:0xb5b6a9}))
 attic.position.set(0,2.58,-2);g.add(attic)
 for(const k of [-1,1]){
  for(let j=0;j<3;j++)b(charcoal,k*(.36+j*.24),3,2.012,.202,.078,.04)
  const slope=group(g,k*1.73,3.27,0)
  slope.rotation.z=-k*Math.atan(.453)
  box(slope,0x58606a,0,0,0,3.84,.14,4.62)
  box(slope,0x969995,0,.01,2.31,3.86,.172,.088)
  for(let j=-10;j<=10;j++)box(slope,0x727a81,0,.077,j*.215,3.84,.05,.056)
 }
 b(0x81878a,0,4.085,0,.22,.14,4.69)
 b(0x71857e,0,2.56,2.65,6.8,.153,1.61)
 for(let i=-22;i<=22;i++)b(0x84978d,i*.15,2.637,2.65,.095,.066,1.6)
 b(0x16c17a,0,2.56,3.45,6.82,.245,.1)
 for(const x of [-2.7,-.9,.9,2.7]){
  tube(g,charcoal,x,2.426,2.99,.045,.14)
  ball(g,-1,x,2.315,2.99,.117,.157,.117)
 }
 canopyBoard(g)
 scooter(g)
}
