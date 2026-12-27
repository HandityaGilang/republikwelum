import {starter} from './starter.js'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
const $=id=>document.getElementById(id),stage=$('stage')
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
renderer.setPixelRatio(Math.min(devicePixelRatio,2))
renderer.setClearColor(0xf5ead7)
stage.append(renderer.domElement)
const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,15)
cam.position.set(0,.95,6);cam.lookAt(0,.86,0)
const sun=new T.DirectionalLight(0xffedd7,1.78)
sun.position.set(-3,5,5)
const rim=new T.DirectionalLight(0xffe4b8,1.1)
rim.position.set(2,3,-3)
scene.add(sun,rim,new T.HemisphereLight(0xfff9f0,0xffd9bd,1.8))
const pad=document.createElement('canvas')
pad.width=pad.height=256
const ctx=pad.getContext('2d'),g=ctx.createRadialGradient(128,128,0,128,128,127)
g.addColorStop(0,'#67432680');g.addColorStop(.5,'#794b2c38');g.addColorStop(1,'#81472600')
ctx.fillStyle=g;ctx.fillRect(0,0,256,256)
const map=new T.CanvasTexture(pad)
const root=new T.Group()
scene.add(root)
const shadow=new T.Mesh(new T.PlaneGeometry(1.12,.115),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}))
shadow.position.set(0,.008,-.32)
scene.add(shadow)
const stool=new T.Group()
function wood(x,y,z,w,h,d,color){
 const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color}))
 mesh.position.set(x,y,z)
 stool.add(mesh)
}
wood(0,.228,-.015,.65,.05,.34,0xbc7644)
for(const x of [-.26,.26])for(const z of [-.16,.076])wood(x,.1015,z,.05,.203,.05,0x854d32)
root.add(stool)
stool.visible=false
let angle=0,zoom=1,moving=false,drag,last=0,mixer,current,paused=false
let closeup=false,heightScale=1
function toggle(id,v){$(id).setAttribute('aria-pressed',v)}
$('closeup').onclick=()=>{closeup=!closeup;toggle('closeup',closeup);draw()}
const draw=()=>{
 cam.position.y=.95+(closeup?(stool.visible?.26:.45):0)+(heightScale-1)*(closeup?1:.48)
 const a=stage.clientWidth/stage.clientHeight,h=(closeup?Math.max(.54,.59/a):Math.max(1.075,.72/a))/zoom
 Object.assign(cam,{left:-a*h,right:a*h,top:h,bottom:-h})
 cam.updateProjectionMatrix()
 root.rotation.y=angle
 renderer.render(scene,cam)
 for(const b of document.querySelectorAll('[data-a]'))b.setAttribute('aria-pressed',Math.cos(angle-Number(b.dataset.a)*Math.PI/180)>.9999)
}
new ResizeObserver(()=>{renderer.setSize(stage.clientWidth,stage.clientHeight);draw()}).observe(stage)
function frame(t){
 const dt=Math.min(.08,(t-last)/1000)
 last=t
 if(moving)angle+=dt*.85
 if(!paused)mixer.update(dt*Number($('speed').value))
 if(moving||!paused)draw()
}
function spin(on){
 if(on===moving)return
 moving=on;$('spin').textContent=on?'Stop rotasi':'Putar 360°'
}
$('spin').onclick=()=>spin(!moving)
function pose(deg){spin(false);angle=deg*Math.PI/180;draw()}
for(const b of document.querySelectorAll('[data-a]'))b.onclick=()=>pose(+b.dataset.a)
stage.onpointerdown=e=>{spin(false);drag=[e.clientX,angle];stage.setPointerCapture(e.pointerId)}
stage.onpointermove=e=>{if(drag){angle=drag[1]+(e.clientX-drag[0])*.012;draw()}}
stage.onlostpointercapture=()=>drag=null
$('zoom').oninput=e=>{zoom=+e.target.value;draw()}
const loader=new GLTFLoader()
Promise.all([GLB,HIJAB,EXTRAS].map(encoded=>loader.parseAsync(Uint8Array.from(atob(encoded),c=>c.charCodeAt(0)).buffer,''))).then(models=>{
 const model=models[0].scene,animations=models[0].animations
 root.add(model)
 mixer=new T.AnimationMixer(model)
 starter(models,tall=>{heightScale=tall;stool.scale.y=tall;draw()},on=>{closeup=on;toggle('closeup',on);draw()})
 const buttons=new Map()
 function play(name,instant=false){
  const next=mixer.clipAction(T.AnimationClip.findByName(animations,name))
  const lastAction=current
  current=next
  if(instant||paused||next===lastAction)mixer.stopAllAction()
  next.reset().play()
  if(lastAction&&next!==lastAction&&!paused&&!instant){
   const gait=n=>n==='Jalan'||n==='Lari'
   if(gait(name)&&gait(lastAction.getClip().name))next.time=lastAction.time/lastAction.getClip().duration*next.getClip().duration
   next.crossFadeFrom(lastAction,name==='Duduk'||lastAction.getClip().name==='Duduk'?.42:.28,false)
  }
  stool.visible=name==='Duduk'
  for(const [key,button] of buttons)button.setAttribute('aria-pressed',name===key)
  mixer.update(0);draw()
 }
 for(const clip of models[0].animations){
  const b=document.createElement('button')
  b.textContent=clip.name;b.dataset.clip=clip.name
  b.onclick=()=>play(clip.name)
  buttons.set(clip.name,b)
  $('motions').insertBefore(b,$('pause'))
 }
 function pause(value){
  paused=value
  $('pause').textContent=paused?'Lanjut':'Jeda'
 }
 $('pause').onclick=()=>pause(!paused)
 pause(matchMedia('(prefers-reduced-motion: reduce)').matches)
 play("Diam")
 window.sampleMotion=(name,time,deg)=>{
  pause(true)
  if(current.getClip().name!==name)play(name,true)
  mixer.setTime(time);pose(deg)
 }
 renderer.setAnimationLoop(frame)
 $('wire').onclick=()=>{const on=$('wire').getAttribute('aria-pressed')!=='true'
 $('wire').setAttribute('aria-pressed',on);model.traverse(o=>{if(o.isMesh)o.material.wireframe=on});draw()}
 draw();window.pose=pose
},console.error)

