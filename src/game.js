import {jobBoard,shift} from './work.js'
import {cafes} from './cafe-sites.js'
import {cafe} from './cafe.js'
import {cityFigures} from './tokoh.js'
import {localChat} from './chat.js'
import {passengers} from './passengers.js'
import {changeScene,readSession,trackRenderer} from './scenes.js'
import {stationTime} from './town.js'
import {welumClock,stageFor} from './welum-clock.js'
import {interior,pathTo} from './interior.js'
import {entranceArrows,shopPicker,stores,tryLook} from './shopping.js'
import {stops as haltes} from './transit.js'
import {turbines} from './civic.js'
import {makeAvatar} from './avatar.js'
import {preset} from './wardrobe.js'
import {river} from './river.js'
import {residences,myHome} from './residences.js'
import {T,world,lit,glass,batch,sync,open,PI,sin,cos} from './engine.js'
import {landscape} from './town.js'
import {traffic} from './traffic.js'
import {spawnPoint,residents,transport,folks,wander,become,cast} from './life.js'
import {cities} from './welakarta.js'
import {radio,cityHub,schedule,position} from './hub.js'
import {bindCamera} from './camera.js'
import {carry,studio} from './studio.js'
import {allowed,arrived,myLook,onChange,online,start,state} from './online.js'
import {residentUI} from './resident-ui.js'
import {showAds} from './ads.js'
const $=id=>document.getElementById(id)
const paths={
 avatar:'M8 3H6L1 7 4 11 6 10V21H18V10L20 11 23 7 18 3H16C16 8 8 8 8 3Z',
 home:'M3 11 12 3 21 11M5 10V21H10V14H14V21H19V10',
 people:'M16 21V19A7 5 0 0 0 2 19V21M13 7A4 4 0 1 1 5 7A4 4 0 1 1 13 7M17 4Q23 7 17 11M18 15Q22 16 22 21',
 time:'M17 12A5 5 0 1 1 7 12A5 5 0 1 1 17 12M12 1V3M12 21V23M1 12H3M21 12H23M4 4L5 5M19 19L20 20M19 5L20 4M4 20L5 19',
 moon:'M20 15A9 9 0 0 1 9 3A9.5 9.5 0 1 0 20 15Z',
 view:'M2 5 9 2 15 5 22 2V19L15 22 9 19 2 22ZM9 2V19M15 5V22',
 walk:'M16 4A2 2 0 1 1 12 4A2 2 0 1 1 16 4M5 12 7 8 12 8 16 12 20 12M12 8 10 14 15 17 16 22M10 14 8 19 4 21',
 tour:'M3 6H15V18H3ZM15 11 22 7V17L15 13',
 dial:'M3 8H21V21H3ZM4 8 18 2M14 12H18M14 16H17M11 14A2.5 2.5 0 1 1 6 14A2.5 2.5 0 1 1 11 14'}
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'
for(const id of ['view','walk','tour','home','avatar'])$(id).innerHTML=icon(id)+$(id).textContent
let timeout
function notify(s,ms=3200){$('note').textContent=s;clearTimeout(timeout);timeout=setTimeout(()=>$('note').textContent='',ms)}
async function main(){
 await document.fonts.load('700 20px Welum')
 const renderer=trackRenderer(new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'}))
 $('map').append(renderer.domElement)
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true
 const camera=new T.OrthographicCamera(-20,20,12,-12,.1,150)
 const ambient=new T.HemisphereLight(0xfff8f1,0xffdfcd,1.86)
 const light=new T.DirectionalLight(0xffebc7,1.86)
 light.position.set(-17,26,11);light.castShadow=true;light.shadow.mapSize.set(2048,2048)
 Object.assign(light.shadow.camera,{left:-27,right:27,top:27,bottom:-27,near:2,far:72})
 light.shadow.camera.updateProjectionMatrix();light.shadow.bias=-.00042;light.shadow.normalBias=.039
 world.add(ambient,light,light.target)
 world.background=new T.Color(0xffe1ad);world.fog=new T.Fog(0xffe1ad,52,86)
 const city=cities[0]
 landscape()
 const planes=city.build()
 const {train}=transport()
 const flow=river()
 const fleet=traffic(Math.random,folks)
 const rider=makeAvatar(preset(7))
 world.add(rider.root)
 function boarding(dt){
  const {s,wait,served}=fleet.pickup
  // The passenger waits by the door, then walks to the rear seat.
  rider.root.visible=(!served&&s>=-26&&s<=-12)||wait>1
  if(!rider.root.visible)return
  const progress=wait?Math.min(1,(3.8-wait)/2.65):0
  rider.root.position.set(-12.42,.105,-.39+progress*1.44)
  rider.animate(dt,progress>0&&progress<1?1.44/2.65:0)
 }
 residents()
 const figures=cityFigures(camera)
 batch()
 const canvas=renderer.domElement, clamp=(v,a,b)=>Math.max(a,Math.min(v,b))
 const home=()=>({x:-33,z:6.85,pitch:.61,yaw:-.34,w:Math.min(33,24*innerWidth/innerHeight+3)})
 let goal=home(),cam=home(),mode='view',player=folks[0],ticks=0,run=0,clock=0,elapsed=0,pop=online?state.city?.population??'–':86,drag=null,nextLight=70
 let keys={},joy=[0,0],visited=new Set(),spawnPitch=null
 const chat=localChat(folks,camera,()=>player,()=>mode==='walk',()=>{
  if(mode!=='walk')setMode('walk')
  keys={};joy=[0,0];follow=true
 })
 const openChat=$('chatToggle').onclick
 $('chatToggle').onclick=()=>{if(allowed('chat'))openChat()}
 const texture=document.createElement('canvas')
 texture.width=texture.height=128
 const ctx=texture.getContext('2d'),rad=ctx.createRadialGradient(64,64,0,64,64,64)
 rad.addColorStop(0,'#ffe594');rad.addColorStop(.28,'#ffb53e77');rad.addColorStop(1,'#ff992300')
 ctx.fillStyle=rad;ctx.fillRect(0,0,128,128)
 const glow=new T.SpriteMaterial({map:new T.CanvasTexture(texture),transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:0})
 function bulb(x,y,z,size){
 const a=new T.Sprite(glow);a.position.set(x,y,z);a.scale.set(size,size,1);world.add(a)
 }
 for(const x of [-13,-6.14,4.93,10.75,18.26])for(const z of [2.82,11.8])if(x!==-13&&(x>0||z>10))bulb(x,2.55,z+.17,2.62)
 for(const x of [-14.3,-9.7])bulb(x,3,-.64,1.88)
 for(const x of [-3.7,-2.7,-1.7])bulb(x,2,13.8,1.48)
 for(const x of [5.6,10.4])bulb(x,1.89,.54,1.4)
 for(const x of [-38.19,-27.81])for(const z of [1.93,12.67])bulb(x,2.52,z,3.1)
 let stages=[[16,0xfff8f1,0xffdfcd,1.75,0xffe3ac,2.02,0xffe7ba],[18,0xffd7da,0xb5849b,1.33,0xffa451,1.66,0xf9a176],[21,0x96acff,0x7380a3,.84,0x779eff,.96,0x23385c],[8,0xfffdf8,0xffead4,1.82,0xfff0d2,1.92,0xd9f4f9]]
 const stops=[[-12,0,'Stasiun Welum'],[1,2.49,'Monumen Bakwan'],[8,1.35,'Welum FM'],[-2.2,14.27,'Angkringan'],[-33,9.5,'Tugu Welakarta'],[46,-25,'Bandara Langit']]
 function updateStage(){
 const [hour,sky,ground,a,l,b,fog]=stages[clock]
 ambient.color.setHex(sky);ambient.groundColor.setHex(ground);ambient.intensity=a
 light.color.setHex(l);light.intensity=b;world.background.setHex(fog);world.fog.color.setHex(fog)
 glass.emissive.setHex(clock===2?0xffad43:clock===1?0xc06721:0)
 glow.opacity=[.15,.58,.93,.06][clock]
 }
 const timeSource=welumClock(location.protocol.startsWith('http')&&new URLSearchParams(location.search).get('clock')==='server')
 let lastMinute=-1
 function showTime(){
  const m=timeSource.minute(elapsed,clock,nextLight)
  if(timeSource.live&&clock!==stageFor(m)){clock=stageFor(m);updateStage()}
  if(m===lastMinute)return
  lastMinute=m
  stationTime(m)
  $('time').title=timeSource.live?'Jam server · WIB':'Simulasi · klik untuk ganti waktu'
  $('time').innerHTML=icon(clock===2?'moon':'time')+[Math.floor(m/60),m%60].map(v=>String(v).padStart(2,'0')).join(':')
 }
 updateStage()
 $('time').onclick=()=>{if(timeSource.live)return notify("Jam server · WIB");nextLight=elapsed+70;clock=(clock+1)%4;updateStage();notify(['Sore','Senja','Malam','Pagi'][clock]+' di Welum')}
 function resize(){
 renderer.setPixelRatio(Math.min(1.6,devicePixelRatio,1900/innerWidth))
 renderer.setSize(innerWidth,innerHeight)
 if(mode==='view'&&!document.body.classList.contains('findingHome'))goal.w=home().w
 else if(mode==='walk')goal.w=player.riding?Math.max(7,innerWidth/innerHeight*4.7):(innerWidth<620?8:14)
 }
 resize();window.addEventListener('resize',resize)
 const touch=()=>matchMedia('(pointer:coarse)').matches||innerWidth<=720
 const bus=fleet.bus,riders=passengers(bus)
 const capacity=()=>bus.saloon.count+'/'+bus.saloon.seats.length
 function seats(){
  panel('<small>WELUM TRANS · 01</small><h2>Kursi bus</h2><p>'+capacity()+' terisi · Pilih kursi kosong untuk pindah.</p><div id="seatGrid">'+bus.saloon.seats.map(s=>
   '<button data-seat="'+s.id+'" '+(s.occupant?'disabled':'')+' class="'+(s.occupant===player?'mine':'')+'"><b>'+s.id+'</b>'+(s.occupant===player?'Kamu':s.occupant?.name||'Kosong')+'</button>'
  ).join('')+'</div>')
  for(const b of content.querySelectorAll('[data-seat]'))b.onclick=()=>{
   if(!player.riding)return
   riders.change(player,b.dataset.seat)
   popup.close()
   notify('Duduk di kursi '+riders.seat.id)
  }
 }
 $('seatMenu').onclick=seats
 let waiting=null,exitAt=null,fullAt=null
 let follow=true
 function setMode(m){
 if(m==='walk'&&!allowed('jalan'))return
 $('figureCard').hidden=true
 waiting=null
 follow=true
 if(mode==='walk'&&m!=='walk'&&player.manual)player.parked=true
 mode=m;run=0;keys={};joy=[0,0];document.body.classList.toggle('play',m==='walk')
 for(const k of ['view','walk','tour']){$(k).classList.toggle('on',m===k);$(k).setAttribute('aria-pressed',m===k)}
 if(m==='walk'){
 goal.w=innerWidth<620?8:14;goal.pitch=spawnPitch??.684;spawnPitch=null

 notify(player.name+' · '+(touch()?'Pakai joystick':'Gunakan WASD atau panah'))
 }else{
 $('tip').textContent=m==='tour'?'Tur otomatis · Geser untuk berhenti':''
 if(m==='view'){goal.w=home().w;goal.pitch=home().pitch}
 }
 }
 for(const k of ['view','tour','walk'])$(k).onclick=()=>setMode(k)
 setMode('view')
 $('home').onclick=()=>{setMode('view');goal=home()}
 function zoom(f){if(homes.map.active)return;if(mode==='tour')setMode('view');goal.w=clamp(goal.w*f,5,Math.min(92,innerWidth/innerHeight*82))}
 $('plus').onclick=()=>zoom(.78);$('minus').onclick=()=>zoom(1.28)
 canvas.onwheel=e=>{e.preventDefault();zoom(Math.exp(clamp(e.deltaY,-140,140)*.002))}
 const {pick:shopAt,doors}=shopPicker(canvas,camera)
 function activateDoor(store){
  if(!store||player.riding||popup.open||$('studio').open)return
  if(store.startsWith('work-')){jobs(store.split('-')[1]);return}
  if(cafes.has(store)){if(allowed('jalan'))travelHome('kafe',cafes.get(store));return}
  if(store==='home'){homes.show();return}
  if(!allowed('avatar'))return
  keys={};joy=[0,0];openStudio(player,store)
 }
 const arrows=entranceArrows(camera,doors,activateDoor)
 const pickShop=(x,y)=>shopAt(x,y,ray=>homes.contains(ray)?'home':null)
 canvas.addEventListener('pointermove',e=>{
  if(e.pointerType==='mouse'&&!e.buttons)canvas.style.cursor=figures.pick(e.clientX,e.clientY)||pickShop(e.clientX,e.clientY)?'pointer':''
 })
 bindCamera(canvas,{
 tap(x,y){
 if(player.riding)return
  if(homes.map.active){homes.map.tap(x,y);return}
  const person=figures.pick(x,y)
  if(person){meet(person);return}
  activateDoor(pickShop(x,y))
 },
 start(){
 $('figureCard').hidden=true
 if(mode==='tour'){const v={...cam};setMode('view');goal=v}
 },
 pan(dx,dy){
 if(homes.map.active)return
 if(player.riding)return
 if(mode==='walk')follow=false
 const f=cam.w/innerWidth
 goal.x-=(dx*cos(cam.yaw)+dy*sin(cam.yaw)/sin(cam.pitch))*f
 goal.z-=(dy*cos(cam.yaw)/sin(cam.pitch)-dx*sin(cam.yaw))*f
 },
 rotate(dx,dy){
 if(homes.map.active)return
 goal.yaw-=dx*.006;goal.pitch=clamp(goal.pitch+dy*.004,player.riding?.51:waiting?.46:.29,1.32)
 },
 zoom
 })
 const stick=$('stick')
 const joystick=e=>{
 if(e.pointerId!==drag)return
 const r=stick.getBoundingClientRect(),x=e.clientX-r.x-50,z=e.clientY-r.y-50,f=Math.max(33,Math.hypot(x,z))
 joy=[x/f,z/f];stick.firstChild.style.transform='translate('+joy[0]*32+'px,'+joy[1]*32+'px)'
 }
 stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);drag=e.pointerId;joystick(e)}
 stick.onpointermove=joystick
 stick.onlostpointercapture=()=>{drag=null;joy=[0,0];stick.firstChild.style.transform=''}
 const popup=$('popup'),content=$('content')
 const openStudio=studio((p,saved,store,temporary)=>{
 if(store){notify(stores[store].name+' · Dipakai oleh '+p.name+' selama sesi ini');return}
 setMode('walk')
 p.g.rotation.y=goal.yaw
 goal.pitch=.407;goal.w=touch()?5:7.4
 notify(temporary?'Barang toko hanya dipakai selama sesi ini':saved?'Avatar '+p.name+(online?' tersimpan':' tersimpan di browser'):'Avatar berlaku untuk sesi ini saja')
 })
 $('avatar').onclick=()=>{if(!allowed('avatar'))return;keys={};joy=[0,0];openStudio(player)}
 function panel(html){content.innerHTML=html;if(!popup.open)popup.showModal();keys={};joy=[0,0]}
 let approach=[]
 function waitAt(s){
  waiting=s
  player.manual=true;follow=true
  approach=pathTo(player.g.position,{x:s.wx,z:s.wz},(x,z)=>Math.abs(x-s.x)<9&&Math.abs(z-s.sz)<6&&open(x,z))
 }
 function standAt(stop){
  player.g.position.set(stop.sx,.103,stop.sz)
  player.manual=true;player.parked=true;follow=true
  player.g.rotation.y=stop.dir>0?0:PI
  goal={...home(),x:stop.sx,z:stop.dir===1?2:10,w:touch()?8:12,yaw:stop.dir===1?-.17:PI-.23,pitch:.46}
  cam={...goal}
 }
 function boardBus(){
  if(!riders.board(player)){
   fullAt=bus.at
   notify('Bus penuh · Tetap menunggu bus berikutnya')
   return
  }
  waiting=null;exitAt=null;keys={};joy=[0,0]
  player.riding=true;player.manual=true

  document.body.classList.add('riding')
  goal={...home(),x:bus.g.position.x,z:bus.g.position.z,yaw:bus.g.rotation.y+.52,pitch:.83,w:Math.max(7,innerWidth/innerHeight*4.7)}
  cam={...goal}
  if(popup.open)popup.close()
  notify(player.name+' naik Bus 01 · Kursi '+riders.seat.id)
 }
 function leaveBus(){
  const stop=bus.at||bus.next
  player.riding=false;exitAt=null
  riders.leave(player)
  document.body.classList.remove('riding')
  standAt(stop)
  if(popup.open)popup.close()
  notify('Turun di '+stop.name)
 }
 function nearStop(){
  const {x,z}=player.g.position
  return mode==='walk'&&haltes.find(s=>Math.hypot(x-s.sx,z-s.sz)<4.5||Math.hypot(x-s.wx,z-s.wz)<3)
 }
 function routeMenu(){
  panel('<div id="busRoute"><small>WELUM TRANS · 01</small><h2>Bus keliling</h2><p id="busLive"></p><p>'+(player.riding?'Pilih halte untuk turun otomatis.':'Pilih halte untuk pindah ke sana. Avatarmu akan naik saat bus berhenti.')+'</p>'+
   haltes.map((s,i)=>'<button data-halte="'+i+'"><b>'+(i+1)+'</b>'+s.name+'<span></span></button>').join('')+'</div>')
  for(const button of content.querySelectorAll('[data-halte]'))button.onclick=()=>{
   const s=haltes[+button.dataset.halte]
   popup.close()
   if(!allowed('jalan'))return
   if(player.riding){
    if(bus.at===s)leaveBus()
    else exitAt=s
   }else{
    setMode('walk');standAt(s);waitAt(s)
    if(bus.at===s)boardBus()
    else notify('Menunggu di '+s.name)
   }
  }
  rideUI()
 }
 $('busMenu').onclick=routeMenu
 $('rideAction').onclick=()=>{
  if(player.riding){
   if(bus.at)leaveBus()
   else exitAt=exitAt?null:bus.next
  }else if(waiting)waiting=null
  else if(nearStop()){
   waitAt(nearStop())
   if(bus.at===waiting)boardBus()
  }
 }
 function rideUI(){
  if(riders.stop()&&player.riding&&popup.open&&$('seatGrid'))seats()
  const status=bus.at?bus.at.name+' · '+Math.ceil(bus.wait)+' dtk':'Menuju '+bus.next.name
  if(popup.open&&$('busLive')){
   $('busLive').textContent='Bus 01 · '+capacity()+' terisi · '+status
   for(const el of content.querySelectorAll('[data-halte]')){
    const s=haltes[+el.dataset.halte]
    el.querySelector('span').textContent=s===bus.at?(player.riding?'Turun':'Naik'):(s===bus.next?'Berikutnya':'')
    el.classList.toggle('here',s===bus.at)
   }
  }
  const near=nearStop()
  if(waiting&&mode!=='walk')waiting=null
  if(!bus.at)fullAt=null
  if(waiting&&bus.at===waiting&&fullAt!==waiting)boardBus()
  if(player.riding&&exitAt&&bus.at===exitAt)leaveBus()
  $('seatMenu').hidden=!player.riding
  if(player.riding)$('seatMenu').textContent='Kursi '+riders.seat.id+' · '+capacity()
  $('rideStrip').hidden=!player.riding&&!near&&!waiting
  if($('rideStrip').hidden)return
  $('rideText').textContent=player.riding?(exitAt?'Turun di '+exitAt.name:status):waiting?(fullAt===waiting?'Bus penuh · ':approach.length?'Menuju halte · ':'Menunggu · ')+waiting.name:near.name
  $('rideAction').textContent=player.riding?(bus.at?'Turun':exitAt?'Batal turun':'Turun berikutnya'):waiting?'Batal':near===bus.at?(bus.saloon.count===bus.saloon.seats.length?'Bus penuh':'Naik bus'):'Tunggu bus'
 }
 const drawHost=radio(notify,panel,renderer)
 function jobs(key){
  if(!allowed('kerja'))return
  if(player.riding){notify('Turun dari bus dulu untuk bekerja.');return}
  jobBoard(panel,key,job=>{
   const {x,z}=player.g.position
   travelHome('kerja',null,{job,x,z})
  })
 }
 $('work').onclick=()=>jobs()
 function travelHome(inside,site,work){
  if(player.riding){notify('Turun dari bus sebelum masuk hunian');return}
  changeScene(inside,{
   cafe:site,work,
   visitor:{id:player.id,name:player.name,look:player.look},
   residents:folks.map(p=>({look:p.look,stamps:[...(p.visited||[])]})),
   clock,elapsed,nextLight,
   ...online&&{savedLook:JSON.stringify(myLook())}
  })
 }
 let beforeMap
 const homes=residences({panel,camera,notify,full:()=>warga.full(),focus:target=>{
  if(!beforeMap)beforeMap={mode,goal:{...goal},cam:{...cam},follow}
  setMode('view')
  goal={...target};cam={...target}
 },finish:()=>{
  if(!beforeMap)return
  setMode(beforeMap.mode);goal=beforeMap.goal;cam=beforeMap.cam;follow=beforeMap.follow
  beforeMap=null
 },enter:()=>travelHome(true),moved:()=>travelHome(false),visit:person=>{
  popup.close()
  const {x,z,kind}=person.site
  for(const p of folks){
   const pos=p.g.position
   if(!open(pos.x,pos.z)&&Math.abs(pos.x-x)<3&&Math.abs(pos.z-z)<3)pos.z=z+4.8
  }
  setMode('view')
  const tall=kind==='Apartemen'
  goal={...home(),x,z:z-(tall?7:kind?2:0),yaw:-.24,pitch:.59,w:Math.max(kind?19:12,(innerWidth/innerHeight)*(tall?23:kind?14:9))}
  cam={...goal};renderer.shadowMap.needsUpdate=true
  notify(person.address)
 }})
 const travel=i=>{
 if(player.riding)return
 waiting=null
 const [name,,x,z,sx,sz,width]=city.areas[i]
 if(mode==='walk'){
 follow=true;player.g.position.set(sx,.103,sz);player.g.rotation.y=-.35;player.manual=true
 goal={...home(),yaw:i===17||i===18?-PI/2:i===27?0:home().yaw,x:sx,z:sz,w:touch()?9:16,pitch:.62}
 }else{
 setMode('view')
 goal={...home(),x,z,yaw:i===27?-.09:i===17||i===18?-1.73:i===3||i===26?-.07:i===1||i>=6?-.14:home().yaw,pitch:i===28?.83:i===27?.44:i===9?.82:i===17?.86:i===18?.75:i===26?.98:i===1?.55:i>=6?.68:i===3?.815:.555,w:i===28?Math.min(46,innerWidth/innerHeight*37):i===27?Math.max(width,6.25*innerWidth/innerHeight):Math.min(width,innerWidth/innerHeight*(i===3?48:i>=6||i===1?35:22)+2)}
 if(i===29)goal={...home(),x:-21.05,z:-56.3,yaw:-.105,pitch:.32,w:Math.max(12,innerWidth/innerHeight*10)}
 if(i===1)goal={...home(),x:-12,z:-3.85,yaw:0,pitch:.53,w:Math.max(21,innerWidth/innerHeight*16)}
 if(i===2)goal={...home(),x:9.12,z:-7.5,yaw:-.22,pitch:.405,w:Math.max(10,innerWidth/innerHeight*11.7)}
 }
 cam={...goal};notify(name+' · '+city.name)
 }
 const updateCity=cityHub({city,panel,notify,travel,coordinates:()=>[cam.x,cam.z],arrive:n=>{pop+=n;refreshPop();return pop}})
 if(online){
  const point=new T.Vector3()
  const seen=p=>{const {x,y}=point.copy(p.g.position).project(camera);return Math.abs(x)<1.05&&Math.abs(y)<1.05}
  const walkers=()=>state.roster.filter(r=>r.ktw!==state.me?.ktw)
  let resident=null,saved // Whose avatar this is, and the saved look it is based on.
  // The session ended or changed hands: back to watching, whatever was open.
  const release=()=>{
   if(player.riding)leaveBus()
   beforeMap=null;homes.map.stop()
   $('studio').close();popup.close();document.querySelector('[data-door=home]')?.remove()
   setMode('view')
  }
  const identify=()=>{
   const ktw=arrived()?state.me.ktw:null,same=ktw===resident
   if(resident&&!same)release()
   if(!ktw){if(!same)become(player);resident=null;return}
   const look=myLook(),now=JSON.stringify(look)
   if(same&&now===saved)return // Colours tried on in a shop stay until the saved look really changes.
   become(player,{name:state.me.name,ktw,look:same?tryLook(carry(look,player.look),player.id):look})
   resident=ktw;saved=now
  }
  identify();cast(walkers(),()=>false)
  onChange(what=>{
   if(what==='me')identify()
   if(what==='look'&&arrived())saved=JSON.stringify(myLook())
   if(what==='city'){pop=state.city.population;refreshPop()}
   if(what==='roster')cast(walkers(),seen)
  })
 }
 const session=online&&!arrived()?null:readSession(),site=session?.work?{...session.work,name:"Kembali ke kota"}:cafes.get(session?.cafe?.id),address=site?{site,address:site.name}:myHome()
 if(session?.visitor&&address){
  history.replaceState(null,'')
  for(const [i,data] of (session.residents||[]).entries()){
   const resident=folks[i]
   if(!resident||online&&i)continue // Online the others are cast from the roster.
   resident.visited=new Set(data.stamps)
   if(Object.keys(resident.look).some(k=>resident.look[k]!==data.look[k]))resident.apply(tryLook(data.look,i))
  }
  player=folks[session.visitor.id]||folks[0]
  player.apply(tryLook(session.visitor.look,player.id))
  visited=player.visited??=new Set()
  const {x,z}=address.site
  const sx=site?x:x+(address.kind?-.78:address.type===1?1.3:-1.15)
  const sz=site?z:z+(address.kind?4.23:3.53)
  player.g.position.set(sx,.103,sz)
  player.g.rotation.y=0;player.manual=true
  setMode('walk')
  goal={...home(),x:sx,z:sz,w:touch()?8:13,yaw:-.14,pitch:.55}
  cam={...goal}
  clock=session.clock??0;elapsed=session.elapsed??0;nextLight=session.nextLight??70
  updateStage()
 }else if(!online||arrived()){
  let previous
  try{previous=sessionStorage.getItem('welum.lastSpawn')}catch{}
  const spawn=spawnPoint(folks.filter(p=>p!==player).map(p=>p.g.position),previous)
  if(spawn){
   try{sessionStorage.setItem('welum.lastSpawn',spawn.name)}catch{}
   player.g.position.set(spawn.x,.103,spawn.z)
   player.parked=true
   spawnPitch=spawn.z>15?1.08:.76
   goal={...home(),x:spawn.x,z:spawn.z,pitch:spawnPitch}
   cam={...goal}
  }
 }
 updateCity(elapsed)
 if(session?.visitor&&address)notify(player.name+' · '+address.address)
 $('close').onclick=()=>popup.close()
 popup.onclick=e=>{if(e.target===popup)popup.close()}
 $('help').onclick=()=>panel('<small>REPUBLIK WELUM</small><h2>Keliling Welakarta</h2><p><b>Welakarta</b> membuka peta. Pilih wilayah untuk memindahkan kamera. Dalam mode Jalan, avatarmu ikut pindah.</p><p><b>Kota</b> · Tahan klik kiri dan seret untuk menggeser kamera. Tahan klik kanan dan seret untuk memutar dan memiringkan kamera. Gunakan roda mouse untuk zoom. Di layar sentuh, seret untuk memutar dan cubit untuk zoom.</p><p><b>Jalan</b> · Gunakan WASD, tombol panah atau joystick. Di desktop, tahan Shift sambil bergerak untuk berlari. Setelah kamera digeser, gerakkan avatar untuk mengikutinya lagi. Tekan Enter atau Chat untuk menulis pesan. Hanya warga dalam jarak 8 satuan yang bisa membacanya. Kumpulkan enam cap. Dua perlintasan rel berada di utara Tugu dan di jalan menuju bandara.</p><p><b>Tur</b> · Kamera mengunjungi setiap lokasi. Ketuk jam untuk mengganti cahaya.</p><p>Pilih Bus 01 untuk naik dari halte dan memilih tempat turun. Ada delapan kursi penumpang. Tekan nomor kursi untuk pindah ke kursi kosong. Tekan putar di Welum FM untuk mendengarkan musik dan Dimas. Tombol ••• membuka daftar lagu dan debug penyiar. Ketuk hitung mundur untuk jadwal kereta dan pesawat. Berita memuat kabar kota dan kedatangan terbaru.</p><p>Ketuk jumlah penduduk lalu Tokoh Welum untuk menyapa lima tokoh kota.'+(online?'':' Ketuk jumlah penduduk untuk memilih warga, lalu Avatar untuk mengedit tampilannya. Data warga, berita dan perjalanan adalah simulasi lokal yang direset saat halaman dimuat ulang.')+'</p>')
 function refreshPop(){
  const shown=online&&Number.isInteger(pop)?pop.toLocaleString('id-ID'):pop
  $('people').innerHTML=icon('people')+(online?'<span class="num">'+shown+'</span>':shown)
  if($('citizenCount')){$('citizenCount').textContent=shown;if(!online)$('passiveCount').textContent=pop-folks.length}
 }
 refreshPop()
 function meet(p){
  if(player.riding)return
  popup.close();setMode('view')
  const yaw=p.yaw-.15
  goal={...home(),x:p.x,z:p.z,w:Math.max(4.2,innerWidth/innerHeight*4.16),yaw,pitch:[.64,.43,.45,.39,.56][p.index]}
  if(p.seated)goal={...home(),x:8.09,z:-2.25,w:Math.max(5.6,innerWidth/innerHeight*5.05),pitch:.29,yaw:-.12}
  cam={...goal}
  const card=$('figureCard')
  card.hidden=false
  $('figureName').textContent=p.name
  $('figureRole').textContent=p.role+' · '+p.place
  $('figureQuote').textContent=p.lines[p.line++%p.lines.length]
 }
 for(const p of figures.cast)p.badge.onclick=()=>meet(p)
 $('figureClose').onclick=()=>$('figureCard').hidden=true
 function directory(){
  panel('<small>WELAKARTA</small><h2>Tokoh Welum</h2><p>Pilih tokoh untuk menyapa mereka di kota.</p><div id="castList"></div>')
  for(const p of figures.cast){
   const b=document.createElement('button')
   b.innerHTML='<b>'+p.name+'</b><span>'+p.place+' ›</span>'
   b.onclick=()=>meet(p)
   $('castList').append(b)
  }
 }
 $('people').onclick=()=>{
 if(online){warga.book();return}
 panel('<small>SIMULASI LOKAL</small><h2>Buku warga</h2><p><span id="citizenCount">'+pop+'</span> penduduk · '+folks.length+' avatar aktif<br><span id="passiveCount">'+(pop-folks.length)+'</span> warga pasif tanpa avatar</p><button id="figures">★ &nbsp; Tokoh Welum &nbsp; ›</button><input id="filter" placeholder="Cari avatar warga…" aria-label="Cari avatar warga"><div id="names"></div>')
 $('figures').onclick=directory
 const list=()=>{
 $('names').replaceChildren()
 folks.forEach((p,i)=>{
 if(!p.name.toLowerCase().includes($('filter').value.trim().toLowerCase()))return
 const b=document.createElement('button');b.innerHTML=p.name+' <span>KTW '+String(i+1).padStart(3,'0')+' →</span>'
 b.onclick=()=>{popup.close();if(player.manual)player.parked=true;player=p;visited=p.visited??=new Set();setMode('walk')}
 $('names').append(b)
 })
 if(!$('names').children.length)$('names').textContent='Avatar tidak ditemukan.'
 };$('filter').oninput=list;list()
 }
 const crowded=()=>homes.map.active||player.riding||!$('figureCard').hidden
 const warga=online?residentUI({panel,notify,camera,directory,player:()=>player,walking:()=>mode==='walk',busy:crowded,homes:()=>homes,
  // The welcome sign stands between the station and the airport, so it greets both.
  arrival:()=>{
   setMode('view')
   const wide=Math.max(25,14*innerWidth/innerHeight)
   // The sheet lies under the sign on an upright phone and to its left everywhere else.
   goal={...home(),...(innerWidth<881&&innerHeight>560?{x:7,z:-11,w:15}:{x:5.8+192*wide/innerWidth,z:-8,w:wide}),yaw:PI-.2,pitch:.55}
   cam={...goal}
  },
  walk:type=>{setMode('walk');travel(type==='plane'?3:1)}
 }):null
 window.onkeydown=e=>{
 if(homes.map.active){
  if(e.key==='Escape'&&!popup.open)homes.map.stop()
  return
 }
 if(online&&!arrived()&&e.key==='Enter'&&!popup.open&&!$('studio').open){
  if(e.target===document.body&&!e.repeat)allowed('chat')
  return
 }
 if(popup.open||$('studio').open||chat.key(e))return
 const key=e.key.toLowerCase()
 if(key==='b'){routeMenu();return}
 if(player.riding&&key==='escape'){routeMenu();return}
 if(key.startsWith('arrow'))e.preventDefault()
 keys[key]=true
 if(key==='escape')$('home').click()
 }
 window.onkeyup=e=>keys[e.key.toLowerCase()]=false
 window.onblur=()=>keys={}
 function control(dt){
 const k=(a,b)=>keys[a]||keys[b]?1:0
 const u=k('d','arrowright')-k('a','arrowleft')+joy[0],v=k('s','arrowdown')-k('w','arrowup')+joy[1],f=Math.max(1,Math.hypot(u,v))
 const dx=(u*cos(cam.yaw)+v*sin(cam.yaw))/f,dz=(-u*sin(cam.yaw)+v*cos(cam.yaw))/f
 if(keys.q)goal.yaw+=dt
 if(keys.e)goal.yaw-=dt
 if(mode==='view'){goal.x+=dx*dt*8;goal.z+=dz*dt*8}
 if(player.riding){
  riders.update(player,dt,goal)
  goal.x=bus.g.position.x;goal.z=bus.g.position.z
 }else if(mode==='walk'){
 player.visited=visited
 const pos=player.g.position,oldX=pos.x,oldZ=pos.z
 const step=dt*3.3*(keys.shift?1.65:1)
 let x=pos.x+step*dx,z=pos.z+step*dz
 if(Math.abs(dx)+Math.abs(dz)>.04){player.manual=true;follow=true;waiting=null}
 if(waiting&&approach.length){
  const [tx,tz]=approach.at(-1)
  const t=Math.min(1,dt*2.65/Math.hypot(tx-pos.x,tz-pos.z))
  x=pos.x+(tx-pos.x)*t;z=pos.z+(tz-pos.z)*t
  if(t===1)approach.pop()
 }
 const clear=(a,b)=>open(a,b)&&(Math.abs(b+5.66)>1.5||a>train.position.x+4||a<train.position.x-31.8)
 if(clear(x,pos.z))pos.x=x
 if(clear(pos.x,z))pos.z=z
 pos.y=haltes.some(s=>s.dir<0&&Math.abs(pos.x-s.x)<2.75&&Math.abs(pos.z-12.9)<.92)?.27:.103
 player.move(dt,pos.x-oldX,pos.z-oldZ)
 if(waiting&&!approach.length)player.g.rotation.y=waiting.dir>0?0:PI
 if(follow){goal.x=pos.x;goal.z=pos.z}
 const idx=stops.findIndex(([x,z])=>Math.hypot(pos.x-x,pos.z-z)<1.9)
 if(idx>=0&&!visited.has(idx)){visited.add(idx);notify(visited.size===stops.length?'Lengkap! Kamu resmi jadi Anak Welum.':'Cap baru · '+stops[idx][2])}
 const tip=player.name+' · '+visited.size+'/'+stops.length+' cap · '+(idx>=0?stops[idx][2]:stops.find((s,j)=>!visited.has(j))?.[2]||'Anak Welum')
 if($('tip').textContent!==tip)$('tip').textContent=tip
 }
 if(mode==='tour'){
 const i=Math.floor(run/8)%stops.length,a=stops[i]
 goal.x=a[0];goal.z=a[1]-.8;goal.yaw=.6*sin(run*.17);goal.pitch=.53+.09*cos(run*.23);goal.w=(touch()?10:18)+2*sin(run*.38)
 const tip='Tur kota · '+a[2]
 if($('tip').textContent!==tip)$('tip').textContent=tip
 }
 if(mode==='walk'&&(Math.abs(player.g.position.x)>92.6||Math.abs(player.g.position.z)>65.6))$('tip').textContent='Batas Welakarta · Wilayah belum dibuka'
 goal.x=clamp(goal.x,-93,93);goal.z=clamp(goal.z,-66,66)
 const t=1-Math.exp(-dt*(mode==='tour'?1.12:9))
 for(let i of Object.keys(cam))cam[i]+=(goal[i]-cam[i])*t
 if(player.riding){cam.x=goal.x;cam.z=goal.z}
 const {x,z,w,yaw,pitch}=cam
 if(Math.hypot(light.target.position.x-x,light.target.position.z-z)>10){
 light.target.position.set(x,0,z);light.position.set(x-17,26,z+11);renderer.shadowMap.needsUpdate=true
 }
 // Leave enough depth for the ground at the bottom of the viewport, even
 // at low angles on tall screens. Orthographic zoom is independent of distance.
 const halfHeight=w*innerHeight/innerWidth/2
 const distance=Math.max(49+Math.max(0,w-34)*.52,halfHeight/Math.tan(pitch)+4)
 camera.near=.1
 camera.far=distance+Math.max(101,halfHeight/Math.tan(pitch)+8)
 camera.position.set(x+sin(yaw)*cos(pitch)*distance,1.32+distance*sin(pitch),z+cos(yaw)*cos(pitch)*distance)
 world.fog.near=distance+5;world.fog.far=distance+Math.max(38,w*.88)
 camera.lookAt(x,1.32,z)
 camera.right=w/2;camera.left=-w/2;camera.top=halfHeight;camera.bottom=-camera.top;camera.updateProjectionMatrix()
 }
 if(online)showAds(camera,canvas)
 const ticker=new T.Timer();ticker.connect(document)
 function frame(now){
 ticker.update(now)
 if($('studio').open){if(!(ticks++%12))renderer.render(world,camera);requestAnimationFrame(frame);return}
 let dt=Math.min(.065,ticker.getDelta())
 const simStep=Math.min(.5,ticker.getDelta())
 run+=dt;elapsed+=simStep
 if(!timeSource.live&&elapsed>=nextLight){clock=(clock+1)%4;updateStage();nextLight=elapsed+70}
 showTime()
 position(schedule[0],elapsed,train)
 planes.forEach((plane,i)=>position(schedule[1],elapsed,plane,i))
 turbines(elapsed)
 flow(elapsed)
 fleet.update(elapsed,simStep)
 boarding(simStep)
 updateCity(elapsed)
 rideUI()
 for(const p of folks){
 const selected=mode==='walk'&&p===player
 if(selected||cam.w<10)p.model.root.userData.close=true
 else if(p.model.root.userData.close){p.model.root.userData.close=false;p.model.openEyes()}
 if(!selected)wander(p,simStep,elapsed)
 }
 control(dt)
 camera.updateMatrixWorld()
 homes.map.update()
 arrows(homes.home,crowded(),cam.w)
 figures.update(dt,cam.w,crowded())
 warga?.labels(crowded(),cam.w)
 world.updateMatrixWorld();sync();renderer.render(world,camera)
 drawHost()
 chat.update(dt)
 if(!ticks++){
  $('wait').remove()
  if(online&&!state.city)notify('Data kota belum bisa dimuat. Kamu tetap bisa melihat-lihat dulu.',9000)
 }
 requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
}
// Who the page belongs to is the server's answer. What the last scene left in this tab counts only for the same
// resident, and its look only while the saved look is still the one it started from.
function identity(){
 const {name}=state.me,left=readSession(),same=left?.visitor?.name===name
 if(!same&&location.hash!=='#hunian'){history.replaceState(null,'');return}
 const saved=myLook(),look=!same?saved:left.savedLook===JSON.stringify(saved)?left.visitor.look:carry(saved,left.visitor.look)
 history.replaceState({welum:{...same&&left,savedLook:JSON.stringify(saved),visitor:{id:0,name,look}}},'')
}
async function live(){
 await start({switched:()=>changeScene(false)})
 if(!arrived())return main()
 identity()
 const room=scene(),{ktw}=state.me
 let saved=JSON.stringify(myLook())
 if(room!==main)onChange(what=>{
  if(state.me?.ktw!==ktw){changeScene(false);return}
  const now=JSON.stringify(myLook())
  // Saved on another device: the wardrobe at home must not start from the old look.
  if(what==='me'&&now!==saved&&room===interior)changeScene(true,readSession())
  saved=now
 })
 return room()
}
const scene=()=>location.hash==='#kerja'&&readSession()?.work?shift:location.hash==='#kafe'&&readSession()?.cafe?cafe:location.hash==='#hunian'?interior:main
;(online?live():scene()()).catch(e=>{const status=$('wait')||$('roomTitle');if(status)status.textContent='Kota belum bisa dibuka. Aktifkan WebGL 2 di browser. '+e.message;console.error(e)})
