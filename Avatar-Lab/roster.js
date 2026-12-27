import {remake} from './influencers.js'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {profiles} from '../tokoh.js'
import {makeAvatar} from './legacy.js'
import {preset,colors} from '../wardrobe.js'

const $=s=>document.querySelector(s)
const stage=$('main'),scene=new T.Scene(),camera=new T.OrthographicCamera(-2,2,2,-2,.01,20)
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
renderer.setClearColor(0xf6ead4)
renderer.setPixelRatio(Math.min(devicePixelRatio,2))
stage.append(renderer.domElement)
const light=new T.DirectionalLight(0xfff4e6,1.85)
light.position.set(-3,6,5)
scene.add(light,new T.HemisphereLight(0xfffaff,0xffe4c3,1.85))
camera.position.set(0,1.34,6)
camera.lookAt(0,1.13,0)
const cache=new Map()
let close=false,current,angle=0,spin=false,paused=false,elapsed=0,prev=0,drag
const loader=new GLTFLoader()
Promise.all(ASSETS.map(x=>loader.parseAsync(Uint8Array.from(atob(x),c=>c.charCodeAt(0)).buffer,''))).then(source=>{
 function select(i){
  if(current)for(const a of current)scene.remove(a.root)
  const p=profiles[i]
  if(!cache.has(i)){
   const old=makeAvatar({...preset(0),hat:0,bag:0,detail:0,...p.look},p.design)
   cache.set(i,[old,remake(source,p)])
  }
  current=cache.get(i)
  for(const a of current)scene.add(a.root)
  elapsed=current[0].clock||0;angle=0
  $('h1').textContent=p.name
  $('small').textContent=p.role+' · '+p.place
  ;[...$('nav').children].forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
  draw(0)
 }
 function draw(dt){
  elapsed+=dt
  current[0].animate(dt,0,true);current[0].clock=elapsed
  current[1].animate(elapsed)
  current.forEach(({root},i)=>{root.rotation.y=angle;root.position.x=(i-.5)*(close?1.12:1.57);root.position.y=close?1.13-(i?current[1].eyeLevel:current[0].height-.48):0})
  renderer.render(scene,camera)
 }
 function resize(){
  const w=stage.clientWidth,h=stage.clientHeight,a=w/h,r=close?Math.max(.58,1.12/a):Math.max(1.30,1.57/a)
  Object.assign(camera,{left:-a*r,right:a*r,top:r,bottom:-r})
  camera.updateProjectionMatrix();renderer.setSize(w,h)
  $('section').style.width=((close?1.12:1.57)*h/r)+'px'
 }
 profiles.forEach((p,i)=>{
  const b=document.createElement('button')
  b.textContent=p.name;b.onclick=()=>select(i);$('nav').append(b)
 })
 resize();select(0)
 new ResizeObserver(()=>{resize();draw(0)}).observe(stage)
 const turn=v=>{spin=false;angle=v;$('#spin').textContent='Putar 360°';draw(0)}
 $('#face').onclick=()=>{close=!close;$('#face').setAttribute('aria-pressed',close);resize();draw(0)}
 $('#front').onclick=()=>turn(0);$('#side').onclick=()=>turn(Math.PI/2);$('#back').onclick=()=>turn(Math.PI)
 $('#spin').onclick=()=>{spin=!spin;$('#spin').textContent=spin?'Stop rotasi':'Putar 360°'}
 $('#pause').onclick=()=>{paused=!paused;$('#pause').textContent=paused?'Lanjut':'Jeda'}
 stage.onpointerdown=e=>{drag=[e.clientX,angle];stage.setPointerCapture(e.pointerId)}
 stage.onpointermove=e=>{if(drag)turn(drag[1]+(e.clientX-drag[0])*.013)}
 stage.onlostpointercapture=()=>drag=null
 window.sampleRoster=(i,t=0,deg=0)=>{paused=true;if(current!==cache.get(i)||!current)select(i);angle=deg*Math.PI/180;draw(t)}
 renderer.setAnimationLoop(t=>{
  const dt=Math.min(.067,(t-prev)/1000);prev=t
  if(spin)angle+=dt*.8
  if(!paused||spin)draw(paused?0:dt)
 })
})
