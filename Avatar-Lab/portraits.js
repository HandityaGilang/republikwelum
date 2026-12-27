import * as T from 'three'

// Private artwork for the cast. Coordinates are in the head's rest space,
// with y=0 at the eye line. Each side is drawn from nose to temple.
const faces={
 'Bapak Negara':{
  brow:'M15 -20 Q26 -29 43 -27 L48 -23 Q32 -25 17 -17 Z',
  lid:'M-12 1 Q-6 -9 3 -9 Q10 -9 13 -3',
  eye:'M-12 1 Q-6 -9 3 -9 Q10 -9 13 -3 C12 11 -5 12 -12 1Z',
  crease:'M-6 10 Q1 13 9 9',iris:'#91502c',w:8.7,h:9,lash:2.1,
  mouth:'M-10 24 Q0 30 10 24',browColor:'#443033',cheek:.22
 },
 'Dimas Frekuensi':{
  brow:'M15 -17 Q28 -26 46 -17 Q31 -21 16 -14Z',
  lid:'M-10 -5 C-7 -13 6 -14 11 -7',
  eye:'M-10 -5 C-7 -13 6 -14 11 -7 C15 16 -13 18 -10 -5Z',
  iris:'#9b542f',w:8.8,h:12,lash:1.9,cheek:.36,
  mouth:'M-13 20 Q-1 22 13 19 C11 33 -10 34 -13 20Z',open:true
 },
 'Rara Rasa':{
  brow:'M15 -17 C23 -24 40 -24 46 -17 Q31 -22 16 -15Z',
  lid:'M-11 -4 C-8 -13 5 -14 11 -6 Q14 -5 16 -9',
  eye:'M-11 -4 C-8 -13 5 -14 11 -6 C14 14 -11 17 -11 -4Z',
  flick:'M10 -4 Q14 -2 16 -5',iris:'#a55434',w:9.3,h:11.6,lash:2.5,cheek:.72,
  mouth:'M-14 19 Q0 22 14 19 C12 34 -12 34 -14 19Z',open:true
 },
 'Ki Padi':{
  brow:'M17 -15 Q27 -25 43 -18 Q32 -22 18 -12Z',
  lid:'M-10 2 Q-1 -11 11 2',crease:'M12 5 L16 7',lash:3,cheek:.48,
  mouth:'M-8 23 Q0 28 8 23'
 },
 'Nila Jepret':{
  brow:'M16 -17 Q29 -26 44 -20 L48 -16 Q33 -22 16 -15Z',
  lid:'M-9 -6 C-4 -12 4 -13 9 -8 Q12 -7 15 -12',
  eye:'M-9 -6 C-4 -12 4 -13 9 -8 C13 17 -9 16 -9 -6Z',
  flick:'M9 -5 Q13 -4 15 -7',iris:'#854327',w:7.8,h:12.7,lash:2.2,cheek:.44,
  mouth:'M-11 24 Q2 29 12 20'
 }
}
function portrait(name){
 const f=faces[name],canvas=document.createElement('canvas')
 canvas.width=768;canvas.height=384
 const c=canvas.getContext('2d'),ink='#321e24'
 c.scale(4.8,4.8);c.translate(80,40)
 c.lineCap='round'
 function oval(x,y,w,h,color){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,2*Math.PI);c.fill()
 }
 function line(d,width,color=ink){
  c.strokeStyle=color;c.lineWidth=width;c.stroke(new Path2D(d))
 }
 for(const s of [-1,1]){
  c.save();c.scale(s,1)
  const blush=c.createRadialGradient(45,13,0,45,13,16)
  blush.addColorStop(0,'#ed5954');blush.addColorStop(1,'#ed595400')
  c.globalAlpha=f.cheek
  c.save();c.translate(0,6.5);c.scale(1,.5);oval(45,13,16,16,blush);c.restore()
  c.globalAlpha=1;c.fillStyle=f.browColor||ink;c.fill(new Path2D(f.brow))
  c.translate(31,0)
  if(f.eye){
   c.save();c.clip(new Path2D(f.eye));c.fillStyle='#fff2db';c.fillRect(-15,-15,30,30)
   oval(0,-1,f.w,f.h,ink)
   oval(0,2,f.w-1.3,f.h*.72,f.iris)
   oval(0,-2,f.w*.72,f.h*.8,'#271922')
   oval(-s*3.2,-4,2.7,2.9,'#fffaf0')
   oval(s*3.2,4.2,1.45,1.55,'#ffdda3')
   c.restore()
  }
  line(f.lid,f.lash)
  if(f.flick)line(f.flick,1.55)
  if(f.crease)line(f.crease,1.1,'#6a342e')
  c.restore()
 }
 oval(0,13,2.9,1.65,'#80371f80')
 function lips(open){
 c.clearRect(-16,17,32,18)
 c.save()
 c.translate(0,21);c.scale(1,.14+.86*open);c.translate(0,-21)
 if(f.open||name==='Bapak Negara'&&open>0){
 const shape=f.open?f.mouth:'M-9 21 Q0 23 9 21 Q0 36 -9 21Z'
  c.save();c.clip(new Path2D(shape));c.fillStyle='#632330';c.fillRect(-16,17,32,18)
  oval(0,31,9,4.8,'#f87978');oval(0,19,12,4.2,'#fff4dc');c.restore()
 }else line(f.mouth,2.2)
 c.restore()
 }
 lips(f.open?1:0)
 const map=new T.CanvasTexture(canvas)
 let last
 map.speak=value=>{
  if(last===value)return
  last=value;lips(value);map.needsUpdate=true
 }
 map.name='Tokoh / '+name;map.colorSpace=T.SRGBColorSpace;map.flipY=false
 return map
}
export function imprint(mesh,name){
 const g=mesh.geometry,pos=g.attributes.position,uv=[]
 // Map only the front cheek panel. Duplicate vertices on the back sample clear pixels.
 for(let j=0;j<pos.count;j++){
  const x=pos.getX(j)*250,y=pos.getY(j)*250
  if(pos.getZ(j)>.08)uv.push(.5+x/160,.5+(315-y)/80)
  else uv.push(x<0?0:1,0)
 }
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 const mat=mesh.material=mesh.material.clone()
 mat.map=portrait(name)
 mat.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>','')
   .replace('#include <color_fragment>',`#include <color_fragment>
    vec4 faceInk=texture2D(map,vMapUv);
    diffuseColor.rgb=mix(diffuseColor.rgb,faceInk.rgb,faceInk.a);`)
 }
}
