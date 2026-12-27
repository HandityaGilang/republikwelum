import {turnTowards} from './life.js'
import {jobBoard} from './work.js'
import {T,world,batch,sync} from './engine.js'
import {readSession,changeScene,trackRenderer} from './scenes.js'
import {furnishCafe} from './cafe-room.js'
import {localChat} from './chat.js'
import {tryLook} from './shopping.js'
import {makeAvatar} from './avatar.js'
import {preset} from './wardrobe.js'
import {pathTo} from './interior.js'
import {bindCamera} from './camera.js'
const $=id=>document.getElementById(id)
const drinks=[
 ['Kopi susu',0xce8856],['Amerikano',0x653321],['Cappuccino',0xb47748],['Matcha latte',0x92ba58],
 ['Cokelat',0x834233],['Es teh lemon',0xe59d29],['Susu stroberi',0xf997aa],['Air mineral',0x78cde5]
]
function person(look){
 const model=makeAvatar(look),g=model.root
 world.add(g);g.userData.close=true
 return {g,model,look}
}
function hold(p,index){
 if(p.drink===index&&p.cup?.parent===p.model.bone('Elbow_L'))return
 p.drink=index
 if(p.cup){
  p.cup.removeFromParent()
  p.cup.children.forEach(o=>{o.geometry.dispose();o.material.dispose()})
  p.cup=null
 }
 if(!drinks[index])return
 const cup=p.cup=new T.Group()
 p.model.bone('Elbow_L').add(cup)
 cup.position.set(.036,-.28,.035)
 for(const [r,h,y,c] of [[.112,.278,.05,drinks[index][1]],[.118,.04,.2,0xfff4cf],[.113,.073,.061,0xffedcf],[.014,.12,.279,0x285548]]){
  const o=new T.Mesh(new T.CylinderGeometry(r,r*(h>.2?.78:1),h,14),new T.MeshLambertMaterial({color:c}))
  o.position.y=y;cup.add(o)
 }
}
function carry(p){
 if(!p.cup)return
 const t=Math.max(0,Math.min(1,1-(p.until-performance.now())/1500))
 const sip=Math.sin(Math.PI*t)**2
 const arm=p.model.handArm
 const elbow=p.model.bone('Elbow_L')
 arm.rotation.set(-.74-.48*sip,0,-.12-.28*sip)
 elbow.rotation.set(-.94-.64*sip,0,-.26-.2*sip)
 p.cup.quaternion.copy(arm.quaternion).multiply(elbow.quaternion).invert()
 p.cup.rotateX(-sip*.31)
 p.model.head.rotation.x+=.23*sip
}
export async function cafe(){
 const session=readSession(),site=session.cafe,visitor=session.visitor
 await document.fonts.load('700 20px Welum')
 const saved=['chatToggle','nearChat','note','popup'].map($)
 document.title=site.name+' · Republik Welum'
 document.body.className='cafe'
 document.body.innerHTML=`<div id="map"></div>
 <div class="cafeTitle card"><div><small>WELAKARTA &nbsp; / &nbsp; KAFE</small><strong>${site.name}</strong></div><button id="workBar">Kerja</button><button id="exitCafe">Keluar</button></div>
 <div class="cafeTools card"><button id="zoomIn">+</button><button id="resetCafe">Atur ulang</button><button id="zoomOut">−</button></div>
 <div id="cafeActions" class="card"><button id="order">Pesan minum</button><button id="stand" hidden></button><button id="sip" hidden></button></div>
 <div id="cafeTip">Klik meja untuk duduk • Klik lantai untuk berjalan</div>`
 document.body.append(...saved)
 const scope=document.createElement('button')
 scope.id='scope'
 document.querySelector('.chatHead small').replaceWith(scope)
 document.querySelector('.chatHead strong').textContent='Chat kafe'
 $('chatInput').setAttribute('aria-label','Pesan kafe')
 $('chatToggle').title='Chat kafe (Enter)'
 $('workBar').onclick=()=>jobBoard(html=>{
  $('content').innerHTML=html;$('popup').showModal()
 },'bar',job=>changeScene('kerja',{...session,work:{job}}))
 $('exitCafe').onclick=()=>changeScene(false,session)
 $('close').onclick=()=>$('popup').close()
 let timer
 function tell(text){$('note').textContent=text;clearTimeout(timer);timer=setTimeout(()=>$('note').textContent='',2600)}
 const renderer=trackRenderer(new T.WebGLRenderer({antialias:true,alpha:true}))
 renderer.setPixelRatio(Math.min(2,devicePixelRatio))
 const canvas=renderer.domElement
 $('map').append(canvas)
 const camera=new T.OrthographicCamera(-10,10,8,-8,.1,90)
 const {tables,seats}=furnishCafe(site)
 const sun=new T.DirectionalLight(0xffeed5,2)
 sun.position.set(-5,12,7)
 world.add(sun,new T.HemisphereLight(0xfffaf1,0xffd2b3,1.97))
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true
 sun.castShadow=true;sun.shadow.mapSize.set(1024,1024)
 Object.assign(sun.shadow.camera,{left:-11,right:11,top:11,bottom:-11,near:.1,far:40})
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.0006;sun.shadow.normalBias=.022
 batch();sync()
 const barista=person({...preset(2),outfit:7,hat:2,hair:1,top:1,extra:1,inner:4,mouth:1,glasses:0,bag:0,height:2})
 barista.g.position.set(0,.21,-4.4)
 const me={...person(tryLook(visitor.look,visitor.id)),id:visitor.id,name:visitor.name,drink:-1,until:0}
 me.g.position.set(0,.103,4.46)
 const room={
  id:site.id,look:tryLook,table:null,private:false,visit:0,
  snapshot:()=>({name:me.name,table:room.table,visit:room.visit,seat:chair?.id,drink:me.drink,sip:Math.max(0,me.until-performance.now())}),
  receive(p,d){
   const seat=seats.find(s=>s.id===d.seat)
   p.seat=seat?.id;p.table=seat?.table;p.visit=d.visit
   p.g.userData.pose=seat?'sit':''
   if(seat)p.g.position.y=.74-p.model.hipHeight
   p.until=performance.now()+Math.min(1500,d.sip||0)
   hold(p,d.drink)
  },animate:carry
 }
 const chat=localChat([me],camera,()=>me,()=>true,()=>{},room)
 let chair=null,path=[],after=null,release=null,keys=new Set()
 const occupied=s=>[...chat.peers.values()].some(p=>p.seat===s.id)
 function mode(){
  document.body.classList.toggle('cafeSeated',!!chair)
  scope.textContent=room.private?'Privat · '+room.table:'Publik'
  scope.title=room.private?'Kirim ke seluruh kafe':'Kirim hanya ke teman semeja'
  scope.setAttribute('aria-pressed',room.private)
  $('chatInput').placeholder=room.private?'Hanya meja '+room.table+'…':'Semua di kafe ini…'
  $('stand').hidden=!chair
  if(chair)$('stand').textContent='Berdiri · '+chair.table
  $('sip').hidden=me.drink<0
  if(me.drink>=0)$('sip').textContent='Minum · '+drinks[me.drink][0]
 }
 scope.onclick=()=>{
  if(!chair){tell('Duduk dulu untuk chat privat semeja.');return}
  room.private=!room.private;mode()
 }
 function leaveSeat(){
  if(!chair)return
  me.g.position.set(chair.approach.x,.103,chair.approach.z)
  me.g.userData.pose='';chair=null;room.table=null;room.visit++
  if(room.private){$('chatInput').value='';tell('Kamu berdiri. Chat kembali publik.')}
  room.private=false;release?.();release=null;mode();chat.announce()
 }
 $('stand').onclick=leaveSeat
 function free(x,z){
  return Math.abs(x)<7.23&&z>-4.77&&z<5.32&&!(Math.abs(x)<4.49&&z< -2.26)&&
   !tables.some(t=>Math.abs(x-t.x)<t.w/2+.24&&Math.abs(z-t.z)<1.93)&&
   !(Math.abs(x)>6.32&&(z< -3.1||z>4))
 }
 function go(target,done){
  leaveSeat()
  path=pathTo(me.g.position,target,free)
  after=done
 }
 function sit(s){
  if(occupied(s)){tell('Kursi ini sudah terisi.');return}
  go(s.approach,()=>{
   if(occupied(s)){tell('Kursi ini sudah terisi.');return}
   function take(){
    chair=s;room.table=s.table;room.visit++
    me.g.position.set(s.x,.74-me.model.hipHeight,s.z)
    me.g.rotation.y=s.yaw;me.g.userData.pose='sit'
    mode();chat.announce();$('note').textContent=''
   }
   if(!navigator.locks){take();return}
   navigator.locks.request('welum.'+site.id+'.'+s.id,{ifAvailable:true},lock=>{
    if(!lock){tell('Kursi ini sudah terisi.');return}
    take();return new Promise(resolve=>release=resolve)
   })
  })
 }
 function choose(t){
  $('content').innerHTML='<small>RUANG BERSAMA</small><h2>Meja '+t.id+' · '+t.n+' orang</h2><p>Pilih kursi, lalu buka Chat untuk mengobrol secara privat dengan teman semeja.</p><div class="choices">'+t.seats.map((s,i)=>'<button data-seat="'+i+'" '+(occupied(s)||chair===s?'disabled':'')+'>'+(chair===s?'Kamu':occupied(s)?'Terisi':'Kursi '+(i+1))+'</button>').join('')+'</div>'
  $('popup').showModal()
  for(const b of document.querySelectorAll('[data-seat]'))b.onclick=()=>{$('popup').close();sit(t.seats[+b.dataset.seat])}
 }
 function menu(){
  go({x:0,z:-2.1},()=>{
   me.g.rotation.y=Math.PI
   $('content').innerHTML='<small>BARISTA &nbsp; / &nbsp; '+site.name+'</small><h2>Mau minum apa?</h2><p>Gratis selama di kafe. '+(me.drink>=0?'Pesanan baru menggantikan minumanmu.':'Minuman hilang saat kamu keluar.')+'</p><div class="choices">'+drinks.map(([name,c],i)=>'<button data-drink="'+i+'"><i style="background:#'+c.toString(16)+'"></i>'+name+'</button>').join('')+'</div>'
   $('popup').showModal()
   for(const b of document.querySelectorAll('[data-drink]'))b.onclick=()=>{
    $('popup').close()
    hold(me,+b.dataset.drink);me.until=0;me.g.rotation.y=0
    mode();chat.announce();tell('Ini '+drinks[me.drink][0]+'. Selamat menikmati!')
   }
  })
 }
 $('order').onclick=menu
 $('sip').onclick=()=>{
  if(me.until>performance.now()||me.drink<0)return
  me.until=performance.now()+1500;chat.announce()
 }
 mode()
 const labels=[]
 function marker(text,x,y,z,action){
  const el=document.createElement('button');el.className='cafeMarker';el.textContent=text;el.onclick=action
  document.body.append(el);labels.push({el,pos:new T.Vector3(x,y,z)})
  return el
 }
 marker('Barista',0,2.49,-4.4,menu)
 for(const t of tables)t.label=marker('',t.x,1.15,t.z+.5,()=>choose(t))
 let yaw=-.125,pitch=.69,zoom=1,cx=0,cz=0,span
 const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
 function resize(){renderer.setSize(innerWidth,innerHeight)}
 resize();addEventListener('resize',resize)
 function lens(k){
  zoom=clamp(zoom/k,.72,2.5)
  if(zoom<=1){cx=cz=0}
  else if(chair){cx=tables.find(t=>t.id===chair.table).x;cz=chair.z}
 }
 $('zoomIn').onclick=()=>lens(.82);$('zoomOut').onclick=()=>lens(1.22)
 $('resetCafe').onclick=()=>{yaw=-.125;pitch=.69;zoom=1;cx=cz=0}
 canvas.onwheel=e=>lens(Math.exp(e.deltaY*.001))
 const ray=new T.Raycaster(),ground=new T.Plane(new T.Vector3(0,1,0),-.1)
 bindCamera(canvas,{
  start(){},zoom:lens,
  rotate(dx,dy){yaw=clamp(yaw-dx*.005,-1.1,1.1);pitch=clamp(pitch+dy*.005,.36,1.25)},
  pan(dx,dy){const f=span/innerWidth;cx=clamp(cx-f*(dx*Math.cos(yaw)+dy*Math.sin(yaw)/Math.sin(pitch)),-7,7);cz=clamp(cz-f*(dy*Math.cos(yaw)/Math.sin(pitch)-dx*Math.sin(yaw)),-5,5)},
  tap(x,y){
   ray.setFromCamera({x:2*x/innerWidth-1,y:1-2*y/innerHeight},camera)
   const hit=ray.ray.intersectPlane(ground,new T.Vector3())
   if(!hit)return
   if(ray.intersectObject(barista.g,true).length||ray.ray.intersectsBox(new T.Box3(new T.Vector3(-4,.1,-4),new T.Vector3(4,1.34,-2.8)))){menu();return}
   for(const t of tables)if(ray.ray.intersectsBox(new T.Box3(new T.Vector3(t.x-t.w/2,.1,t.z-1.67),new T.Vector3(t.x+t.w/2,1.29,t.z+1.67)))){choose(t);return}
   go(hit)
  }
 })
 addEventListener('keydown',e=>{
  if($('popup').open||e.target.closest('button')&&e.key==='Enter'||chat.key(e))return
  keys.add(e.code)
 })
 addEventListener('keyup',e=>keys.delete(e.code))
 addEventListener('blur',()=>keys.clear())
 const tick=new T.Clock(),point=new T.Vector3()
 function frame(){
  const dt=Math.min(tick.getDelta(),.09),pos=me.g.position
  const pressed=(a,b)=>Number(keys.has(a)||keys.has(b))
  let dx=pressed('KeyD','ArrowRight')-pressed('KeyA','ArrowLeft'),dz=pressed('KeyS','ArrowDown')-pressed('KeyW','ArrowUp')
  if($('popup').open||document.activeElement===$('chatInput')){keys.clear();dx=dz=0}
  const speed=dt*(keys.has('ShiftLeft')?6:4)
  const oldX=pos.x,oldZ=pos.z
  if(dx||dz){
   leaveSeat();path=[];after=null
   const f=speed/Math.hypot(dx,dz)
   ;[dx,dz]=[f*(dx*Math.cos(yaw)+dz*Math.sin(yaw)),f*(dz*Math.cos(yaw)-dx*Math.sin(yaw))]
   if(free(pos.x+dx,pos.z))pos.x+=dx
   if(free(pos.x,pos.z+dz))pos.z+=dz
  }else if(path.length){
   let left=speed
   while(path.length&&left>0){
    const [x,z]=path.at(-1),d=Math.hypot(x-pos.x,z-pos.z)
    dx=x-pos.x;dz=z-pos.z
    if(d<=left){pos.x=x;pos.z=z;path.pop();left-=d}
    else{pos.x+=dx*left/d;pos.z+=dz*left/d;left=0}
   }
  }else if(after){const action=after;after=null;action()}
  const distance=Math.hypot(pos.x-oldX,pos.z-oldZ)
  if(distance>1e-6)turnTowards(me.g,Math.atan2(pos.x-oldX,pos.z-oldZ),dt)
  me.model.animate(dt,dt>0?distance/dt:0);carry(me)
  barista.model.animate(dt,0)
  barista.g.rotation.y=.21*Math.sin(tick.elapsedTime*1.4)
  barista.model.handArm.rotation.x=-.9+.28*Math.sin(tick.elapsedTime*3)
  span=Math.max(18.8,innerWidth/innerHeight*14.2)/zoom
  const h=span*innerHeight/innerWidth
  Object.assign(camera,{left:-span/2,right:span/2,top:h/2,bottom:-h/2})
  camera.position.set(cx+30*Math.sin(yaw)*Math.cos(pitch),1.05+30*Math.sin(pitch),cz+30*Math.cos(yaw)*Math.cos(pitch))
  camera.lookAt(cx,1.05,cz);camera.updateProjectionMatrix();camera.updateMatrixWorld()
  for(const t of tables){
   const count=t.seats.filter(s=>chair===s||occupied(s)).length
   const title='Meja '+t.id+'  ·  '+count+'/'+t.n
   if(t.label.textContent!==title)t.label.textContent=title
  }
  if(!chair)for(const {el,pos} of labels){
   point.copy(pos).project(camera);el.style.left=(1+point.x)*innerWidth/2+'px';el.style.top=(1-point.y)*innerHeight/2+'px'
  }
  chat.update(dt);renderer.render(world,camera)
  requestAnimationFrame(frame)
 }
 frame()
}
