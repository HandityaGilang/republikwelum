// Brand placements, online only: creatives on their faces, the ad card, and the counts a brand is billed on.
// Counting rules: spec S8.3. The verdict on one face is shared/viewability.js.
import {T,world,town,shapes,geo,mat} from './engine.js'
import {boards} from './civic.js'
import {sign as kiosk} from './tea-kiosk.js'
import {sign as warteg} from './warteg.js'
import {sign as kopiLor} from './storefronts.js'
import {sponsor} from './fm.js'
import {api,pageSession} from './api.js'
import {state,ui} from './online.js'
import {LIMITS,createTracker,inView,onScreen} from '../shared/viewability.js'
import {slotById} from '../shared/slots.js'

const IDLE_MS=5*60000,SAMPLE_MS=200,POST_MS=15000,BATCH=50,KEPT=200

// Which events leave the page, and when. post(events) resolves once the server has answered. Times are
// milliseconds on one steady clock. Nothing is counted before the first touch().
export function createCounter(post){
 const counted=new Set(),trackers=new Map()
 let queue=[],busy=false,hidden=false,last=-Infinity
 const counting=t=>!hidden&&t-last<IDLE_MS
 const has=(p,k)=>counted.has(p+' '+k)
 const breakSecond=()=>{for(const tracker of trackers.values())tracker.sample(0,false)}
 // Answers whether counting is on, also for an event that was counted before.
 function add(t,p,k){
  if(!counting(t))return false
  if(!has(p,k)){
   counted.add(p+' '+k);queue.push({p,k})
   if(queue.length>KEPT)queue.shift()
  }
  return true
 }
 return {
  add,counting,has,
  pending:()=>[...queue],
  touch(t){
   if(!counting(t))breakSecond()
   last=t
  },
  hide(now){hidden=now;breakSecond()},
  // One look at placement p. check() is the whole measurement, judge()'s answer: whatever throws in it is caught here.
  sample(t,p,check){
   if(!counting(t))return
   if(!trackers.has(p))trackers.set(p,createTracker())
   let ok=false
   try{
    const now=check()
    ok=now.ok
    if(now.seen)add(t,p,'rendered')
   }catch{
    if(!has(p,'rendered'))add(t,p,'unmeasured')
   }
   if(trackers.get(p).sample(t,ok))add(t,p,'viewable')
  },
  // A failed post keeps its events: the server stores a repeat once. A refused one would be refused for ever.
  async flush(){
   if(busy||!queue.length)return
   const batch=queue.slice(0,BATCH)
   busy=true
   try{await post(batch)}
   catch({status}){if(!(status>=400&&status<500)||status===408||status===429)return}
   finally{busy=false}
   queue=queue.filter(event=>!batch.includes(event))
  }
 }
}

// Points of a face, from -1 to 1: its corners in drawing order, and 5 x 3 evenly spread over it.
const CORNERS=[[-1,1],[1,1],[1,-1],[-1,-1]],GRID=[-.8,-.4,0,.4,.8].flatMap(x=>[-2/3,0,2/3].map(y=>[x,y]))

// The verdict on a placement's faces. seen: some part of one shows. ok: one fits the rest of the rule and at least half
// of its grid is clear. The corners would not do for that: some touch a wall and are hidden from every side.
// clear(face) counts the clear points and is the costly part: once seen is known, it runs only for a face that fits.
export function judge(faces,fits,clear,seen){
 let ok=false
 for(const face of faces){
  const fit=fits(face)
  if(seen&&!fit)continue
  const points=clear(face)
  if(points)seen=true
  if(fit&&points*2>=GRID.length){ok=true;break}
 }
 return {seen,ok}
}

// A placement keeps its id when its creative is replaced, so every field decides.
export const sameAd=(a,b)=>JSON.stringify(a)===JSON.stringify(b)

export function safeLink(url){
 try{return new URL(url).protocol==='https:'?url:null}catch{return null}
}

const venues={'venue-es-teh':{faces:kiosk,label:'Kios di Plaza Rasa'},'venue-warteg':{faces:warteg,label:'Warteg di dekat jembatan'},'venue-kopi-lor':{faces:kopiLor,label:'Kafe di Simpang Tugu'}}
const ink='#133f43',paper='#fff9e9'

// ---------- Creatives ----------
function pill(c,right,top,h){
 const w=h*2.35
 c.fillStyle=paper;c.beginPath();c.roundRect(right-w,top,w,h,h/2);c.fill()
 c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle'
 c.font='600 '+h*.62+'px Welum, sans-serif';c.fillText('Iklan',right-w/2,top+h*.54)
}
// The largest size at which text fits w, on one line or on two when that lets it be bigger.
function fitText(c,text,x,y,w,h){
 const words=text.split(' ')
 const options=[[text],...words.slice(1).map((_,i)=>[words.slice(0,i+1).join(' '),words.slice(i+1).join(' ')])].map(lines=>{
  c.font='700 100px Welum, sans-serif'
  return {lines,size:Math.min(h/lines.length/1.08,w/Math.max(...lines.map(line=>c.measureText(line).width))*100)}
 })
 const {lines,size}=options.reduce((a,b)=>b.size>a.size?b:a)
 c.font='700 '+size+'px Welum, sans-serif'
 lines.forEach((line,i)=>c.fillText(line,x,y+(i-(lines.length-1)/2)*size*1.08))
}
function drawImage(c,image,x,y,w,h){
 const {naturalWidth:iw,naturalHeight:ih}=image,wide=w/iw,tall=h/ih
 // Whole and unstretched; a sliver under 3% is cropped so that a 2:1 image leaves no hairline.
 const s=Math.max(wide,tall)/Math.min(wide,tall)<1.03?Math.max(wide,tall):Math.min(wide,tall)
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip()
 c.drawImage(image,x+(w-iw*s)/2,y+(h-ih*s)/2,iw*s,ih*s);c.restore()
}
function drawFace(ad,image,w,h){
 const canvas=document.createElement('canvas'),c=canvas.getContext('2d')
 const W=canvas.width=ad.kind==='billboard'?1536:w<h?384:1024,H=canvas.height=Math.round(W*h/w)
 // An unusable colour is ignored by the canvas, which keeps the one set before it.
 const fill=(preset,color)=>{c.fillStyle=preset;if(color)c.fillStyle=color}
 if(ad.kind==='billboard'){
  fill('#223b56');c.fillRect(0,0,W,H)
  drawImage(c,image,0,0,W,H)
  pill(c,W-H*.05,H*.85,H*.1) // At the foot: the board's lamps hang over its top edge.
  return canvas
 }
 fill('#135757',ad.colorA);c.fillRect(0,0,W,H)
 c.textAlign='center';c.textBaseline='middle'
 if(w<h){
  drawImage(c,image,0,0,W,W/2)
  fill('#fff9dc',ad.colorB);fitText(c,ad.brand,W/2,(W/2+H*.68)/2,W*.86,H*.26)
  pill(c,W/2+H*.09*1.175,H*.7,H*.09) // Not lower: the price strip stands in front of the foot.
 }else{
  // A long board stands under an eave that hides its top edge, so there the label goes beside the name.
  const long=w>h*3,size=H*(long?.34:.2),box=Math.min(W*(long?.36:.44),H*2),end=long?W-size*2.35-H*.3:W
  drawImage(c,image,0,0,box,H)
  fill('#fff9dc',ad.colorB);fitText(c,ad.brand,(box+end)/2,H*(long?.52:.62),(end-box)*.9,H*.56)
  pill(c,W-H*(long?.15:.09),long?(H-size)/2:H*.09,size)
 }
 return canvas
}
function paint(ad,image,faces){
 const materials=new Map()
 return faces.map(({at,x,y,z,ry,w,h,own})=>{
  const key=w+' '+h
  if(!materials.has(key)){
   const map=new T.CanvasTexture(drawFace(ad,image,w,h))
   map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
   materials.set(key,new T.MeshBasicMaterial({map}))
  }
  const plane=new T.Mesh(new T.PlaneGeometry(w,h),materials.get(key))
  plane.position.set(x,y,z);plane.rotation.y=ry
  plane.userData={w,h,own}
  at.add(plane);plane.updateMatrixWorld(true)
  for(const mesh of own)mesh.visible=false
  return plane
 })
}
function unpaint(planes){
 for(const plane of planes){
  plane.removeFromParent();plane.geometry.dispose();plane.material.map.dispose();plane.material.dispose()
  for(const mesh of plane.userData.own)mesh.visible=true
 }
}

// Interface drawn over the city that lets the pointer through, so elementFromPoint does not see it. Only what is painted:
// their full-window holders would cover everything. The radio presenter's portrait, drawn into the canvas, lies in #djGreeting.
const OVERLAYS='#brand,#note,#tip,#djGreeting,#adSpot,.nameBadge,.speech,#walkerNames .on,#housingMap .card'

// ---------- What stands in front ----------
// The city's solid shapes, still and moving, as bounding balls; only those near the line of sight get a real ray.
// Avatars are not city shapes and hide nothing here.
function sight(camera){
 const balls=[],probe=new T.Mesh(undefined,mat),ray=new T.Raycaster(),rel=new T.Vector3(),dir=new T.Vector3()
 const place=ball=>ball.sphere.copy(ball.geometry.boundingSphere).applyMatrix4(ball.a.matrixWorld)
 // Shapes are only ever added (a home is built), so the list is brought up to date, not made again.
 function collect(){
  while(balls.length<shapes.length){
   const {a,c,key,dynamic}=shapes[balls.length],geometry=geo.get(key)
   if(!geometry.boundingSphere)geometry.computeBoundingSphere()
   const ball={a,geometry,moves:dynamic,painted:c===-2,sphere:new T.Sphere()} // -2 is a painted shadow
   place(ball);balls.push(ball)
  }
 }
 collect() // While the city is still loading: the first look must not make a frame late.
 // How many of the points a shape hides from the camera. They lie within reach of the first.
 return (points,reach)=>{
  collect()
  camera.getWorldDirection(dir)
  const near=balls.filter(ball=>{
   if(ball.painted)return false
   if(ball.moves)place(ball)
   const along=rel.copy(ball.sphere.center).sub(points[0]).dot(dir),r=ball.sphere.radius+reach
   return along<r&&rel.lengthSq()-along*along<r*r
  })
  return points.filter(point=>{
   // The view is parallel: every ray runs along dir and starts on the camera's own plane.
   const depth=rel.copy(point).sub(camera.position).dot(dir),hits=[]
   ray.set(rel.copy(point).addScaledVector(dir,-depth),dir);ray.near=0;ray.far=depth-.02
   return near.some(({a,geometry})=>{
    probe.geometry=geometry;probe.matrixWorld=a.matrixWorld
    probe.raycast(ray,hits)
    return hits.length>0
   })
  }).length
 }
}

export function showAds(camera,canvas){
 const $=id=>document.getElementById(id),clock=()=>performance.now()
 const send=events=>({session:pageSession,events})
 const counter=createCounter(events=>api('/ads/events',{method:'POST',body:send(events)}))
 const places=new Map([...boards,...Object.entries(venues).map(([slot,{faces}])=>[slot,faces])])
 const live=new Map() // slot -> {ad, planes}; planes only once the creative has been drawn
 const hides=sight(camera)

 // ---------- Placements ----------
 function show(ads){
  sponsor.spot=ads.find(({slot})=>slot==='radio-break')??null
  for(const [slot,faces] of places){
   const ad=ads.find(ad=>ad.slot===slot),old=live.get(slot)
   if(sameAd(old?.ad,ad))continue
   if(old){live.delete(slot);unpaint(old.painted)}
   if(!ad)continue
   const entry={ad,painted:[],planes:null},image=new Image()
   live.set(slot,entry)
   image.src=ad.file
   image.decode().then(()=>{
    if(live.get(slot)!==entry)return
    entry.painted=paint(ad,image,faces)
    // Two frames on, the creative has been on the canvas once: only then can it be seen and counted.
    requestAnimationFrame(()=>requestAnimationFrame(()=>{entry.planes=entry.painted}))
   }).catch(()=>{if(live.get(slot)===entry)live.delete(slot)}) // The next answer tries again.
  }
 }
 ui.adsReady=show
 show(state.city?.ads??[])

 // ---------- Measurement ----------
 const dir=new T.Vector3(),normal=new T.Vector3()
 // The placement's faces that show on screen, turned towards the camera and not lost in the fog.
 function facing(planes){
  camera.getWorldDirection(dir)
  const viewport={w:innerWidth,h:innerHeight},found=[]
  for(const plane of planes){
   const {w,h}=plane.userData
   const depth=plane.getWorldPosition(normal).sub(camera.position).dot(dir)
   if(depth<camera.near||depth>Math.min(camera.far,world.fog.far))continue
   const spots=list=>list.map(([x,y])=>{
    const point=plane.localToWorld(new T.Vector3(x*w/2,y*h/2,0)),seen=point.clone().project(camera)
    return {point,x:(seen.x+1)/2*viewport.w,y:(1-seen.y)/2*viewport.h}
   })
   const corners=spots(CORNERS)
   normal.setFromMatrixColumn(plane.matrixWorld,2).normalize()
   const angleDeg=Math.acos(Math.min(1,Math.max(-1,-normal.dot(dir))))*180/Math.PI
   if(onScreen({corners,viewport,angleDeg}))found.push({corners,viewport,angleDeg,near:depth<(world.fog.near+world.fog.far)/2,grid:()=>spots(GRID)})
  }
  return found
 }
 // How many of the grid's points are inside the window, clear of the interface and not behind the city.
 function clear({grid,corners,viewport:{w,h}}){
  const overlays=[...document.querySelectorAll(OVERLAYS)].map(el=>el.getBoundingClientRect())
  const open=grid().filter(({x,y})=>x>=0&&x<w&&y>=0&&y<h&&document.elementFromPoint(x,y)===canvas&&!overlays.some(o=>x>=o.left&&x<o.right&&y>=o.top&&y<o.bottom)).map(({point})=>point)
  return open.length&&open.length-hides(open,corners[0].point.distanceTo(corners[2].point))
 }
 const fits=face=>face.near&&inView({...face,occluded:false})
 function look(){
  const t=clock()
  if(!counter.counting(t))return
  for(const {ad,planes} of live.values())
   if(planes&&!counter.has(ad.id,'viewable'))counter.sample(t,ad.id,()=>judge(facing(planes),fits,clear,counter.has(ad.id,'rendered')))
 }
 setInterval(look,SAMPLE_MS)
 setInterval(counter.flush,POST_MS)
 sponsor.count=(p,k)=>counter.add(clock(),p,k)

 for(const type of ['pointerdown','pointermove','pointerup','wheel','keydown'])window.addEventListener(type,()=>counter.touch(clock()),{capture:true,passive:true})
 counter.touch(clock())
 // Sent events stay queued: a beacon gives no answer, and the server stores a repeat once.
 function beacon(){
  const events=counter.pending()
  for(let i=0;i<events.length;i+=BATCH)navigator.sendBeacon(document.querySelector('meta[name="welum-api"]').content+'/ads/events',JSON.stringify(send(events.slice(i,i+BATCH))))
 }
 const hidden=()=>{
  counter.hide(document.hidden)
  if(document.hidden)beacon()
 }
 document.addEventListener('visibilitychange',hidden)
 window.addEventListener('pagehide',beacon)
 counter.hide(document.hidden)

 // ---------- Cards ----------
 const card=$('adCard')
 let clicked=null
 function close(){card.hidden=true}
 function fill(id,text){$(id).textContent=text??'';$(id).hidden=!text}
 function open(title,{mark,place,headline,body,link,action,icon,tab}){
  $('adTitle').textContent=title
  card.querySelector('.adMark').hidden=!mark
  fill('adPlace',place);fill('adHeadline',headline);fill('adBody',body)
  const a=$('adLink')
  a.hidden=!link
  if(link)a.href=link
  else a.removeAttribute('href')
  if(tab){a.target='_blank';a.rel='noopener noreferrer'}else{a.removeAttribute('target');a.removeAttribute('rel')}
  a.firstElementChild.textContent=action
  a.querySelector('path').setAttribute('d',icon)
  card.hidden=false;card.scrollTop=0;card.focus({preventScroll:true})
 }
 function openAd(slot,{id,brand,headline,body,clickUrl}){
  clicked=id
  open(brand,{mark:true,place:venues[slot]?.label,headline,body,link:safeLink(clickUrl),action:'Buka situs '+brand,icon:'M14 4H20V10M20 4L11 13M18 14V20H4V6H10',tab:true})
 }
 function contact(){
  const to=state.city?.config.adContact
  return to?.includes('@')?'mailto:'+to:safeLink(to)
 }
 function openEmpty(slot){
  clicked=null
  open('Tampilkan merek Anda di papan ini',{body:'Warga melihatnya setiap kali melintas di '+slotById(slot).place+'. Anda akan menerima laporan tayangan harian yang tercatat langsung dari permainan.',
   link:contact(),action:'Hubungi tim iklan',icon:'M3 5H21V19H3ZM3 6L12 13L21 6'})
 }
 $('adClose').onclick=close
 const click=()=>{if(clicked!==null)counter.add(clock(),clicked,'click')}
 $('adLink').onclick=click
 $('adLink').onauxclick=e=>{if(e.button===1)click()} // The middle button opens the link too, without a click event.
 // Enter and Space press the card's own controls; elsewhere Enter opens the chat.
 card.onkeydown=e=>{
  if(e.key==='Escape')close()
  if(['Escape','Enter',' '].includes(e.key))e.stopPropagation()
 }

 // ---------- Taps ----------
 const pointer=new T.Vector2(),ray=new T.Raycaster()
 // The slot under a point of the window: a creative, or a board that is for sale. people: a figure in front wins.
 function slotAt(x,y,people){
  if(document.body.classList.contains('findingHome'))return null
  pointer.set(x/innerWidth*2-1,1-y/innerHeight*2)
  ray.setFromCamera(pointer,camera)
  let best=null
  for(const [slot,faces] of places){
   const entry=live.get(slot)
   if(!entry&&(!boards.has(slot)||!contact()))continue
   const hit=ray.intersectObjects(entry?entry.painted:faces.flatMap(({own})=>own),false)[0]
   if(hit&&(!best||hit.distance<best.distance))best={slot,...hit}
  }
  if(!best||hides([best.point],0))return null
  if(people&&world.children.some(node=>node!==town&&node.visible&&!node.isInstancedMesh&&!node.isSprite&&ray.intersectObject(node,true).some(({distance})=>distance<best.distance)))return null
  return best.slot
 }
 let down=null
 const map=canvas.parentElement
 map.addEventListener('pointerdown',e=>{down=e.isPrimary&&e.button===0?e:null},true)
 map.addEventListener('pointermove',e=>{if(down&&Math.hypot(e.clientX-down.clientX,e.clientY-down.clientY)>5)down=null},true)
 // Before the game's own tap: a sponsored sign opens its card, not the venue's door.
 map.addEventListener('pointerup',e=>{
  if(!down||e.pointerId!==down.pointerId)return
  down=null
  const slot=slotAt(e.clientX,e.clientY,true)
  if(!slot){close();return}
  e.stopPropagation()
  const entry=live.get(slot)
  if(entry)openAd(slot,entry.ad)
  else openEmpty(slot)
 },true)
 canvas.addEventListener('pointermove',e=>{
  if(e.pointerType==='mouse'&&!e.buttons&&slotAt(e.clientX,e.clientY))canvas.style.cursor='pointer'
 })
}
