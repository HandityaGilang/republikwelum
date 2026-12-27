import {booth} from './radio-studio.js'
import {T,world,PI,group,tube} from './engine.js'
import {makeAvatar} from './avatar.js'
import {preset} from './wardrobe.js'

// These meshes are attached only at construction, outside the wearable catalog.
const gold='#ffbf39',ivory='#fff5d9',ink='#172238',red='#c93243',aqua='#26e5dc'
const sides=[-1,1]
function star(m,x,y,z,r,c){
 const shape=new T.Shape()
 for(let i=0;i<10;i++){
  const a=i*PI/5,k=i%2?.47:1
  shape[i?'lineTo':'moveTo'](Math.sin(a)*k,Math.cos(a)*k)
 }
 m.add(new T.ExtrudeGeometry(shape,{depth:.13,bevelEnabled:false}),c,x,y,z,r,r,r)
}
// Quintic easing preserves velocity and acceleration across holds and loops.
function ease(v){
 const x=Math.min(1,Math.max(0,v))
 return x*x*x*(10+x*(6*x-15))
}
function hold(t,start,up,end,down){
 return ease((t-start)/up)*(1-ease((t-end)/down))
}
function rest(arms,t,h,body){
 const sway=Math.sin(t*1.32)
 body.rotation.y=.055*sway
 body.rotation.z=.021*Math.sin(t*1.32-.5)
 h.rotation.y+=.093*Math.sin(t*1.32-.83)
 for(const {arm,elbow,k} of arms){
  arm.rotation.z+=k*.034*Math.sin(t*1.92+.27*k)
  elbow.rotation.set(-.19-.066*Math.sin(t*1.92-.42),0,0)
 }
}
function greet(arms,t,h,body,quick){
 rest(arms,t,h,body)
 const u=t%(quick?5.35:6.6),a=arms[1]
 const up=hold(u,0,quick?.78:1.06,quick?2.33:2.9,1.04)
 const bend=hold(u,.13,.83,quick?2.45:3.04,.97)
 const swing=Math.sin((quick?8.6:6.1)*(u-.91))
 a.arm.rotation.z+=up*(1.04+.055*swing)
 a.arm.rotation.x-=up*.41
 a.elbow.rotation.z=bend*(1.17+(quick?.38:.29)*swing)
 a.elbow.rotation.x-=bend*.19
 h.rotation.z+=up*(quick?.13:.042)
 h.rotation.x+=hold(u,.37,.58,1.01,.63)*.12
 body.rotation.y+=up*.12
 if(quick){
  body.rotation.x+=up*.075
  arms[0].elbow.rotation.x-=.69*up
 }
}
const leader={
 name:'Bapak Negara',
 hair:'#a1a5af',top:'#122843',
 head(m){
  m.cone('#11192c',0,.364,-.025,.924,.414,.84,.925)
  m.cone('#1e3048',0,.202,-.025,.933,.066,.852)
  m.cone(gold,0,.241,-.025,.93,.018,.851)
  star(m,0,.39,.382,.099,gold)
  for(const k of sides){
   m.ell('#494553',k*.078,-.153,.334,.175,.067,.062,-k*.23)
   m.ell('#d0d2cc',k*.383,.042,-.014,.1,.21,.15)
  }
 },
 body(m,H,d){
  m.box(gold,0,H*.4,d+.026,.141,.70,.035,-.78)
  m.box(red,0,H*.4,d+.047,.108,.705,.022,-.78)
  m.box(ivory,0,H*.4,d+.06,.031,.7,.012,-.78)
  for(const k of sides){
   m.ell(gold,k*.306,H*.88,0,.25,.093,.32)
   for(let j=-1;j<=1;j++)m.box(gold,k*.396,H*.8,j*.074,.026,.09,.03)
  }
  star(m,-.156,H*.51,d+.05,.066,gold)
  m.ell(gold,-.224,.019,d+.07,.157,.157,.041)
  m.ell(ink,-.224,.019,d+.092,.101,.101,.024)
  star(m,-.224,.019,d+.107,.04,gold)
 },gesture(arms,t,h,b){greet(arms,t,h,b,false)}
}
const radio={
 name:'Dimas Frekuensi',
 hair:'#422058',top:'#57268b',
 head(m){
  for(const k of sides){
   m.ell(ink,k*.45,-.006,0,.222,.406,.36)
   m.ell(aqua,k*.496,0,.014,.172,.335,.327)
   m.ell('#382959',k*.534,0,.02,.133,.261,.24)
   for(let i=-1;i<=1;i++)m.box(ivory,k*.602,0,.015+i*.048,.01,i?.073:.15,.023)
  }
  m.add(new T.TorusGeometry(.473,.049,6,24,PI),ink,0,.039,0,1,1,1)
  m.add(new T.TorusGeometry(.473,.022,6,24,PI),aqua,0,.039,.048,1,1,1)
  m.box(ink,-.49,.229,0,.03,.56,.03,.19)
  m.ell('#ff5164',-.544,.52,0,.105,.105,.105)
  m.box(ink,.393,-.11,.212,.035,.041,.404,0,.31,-.46)
  m.box(ink,.214,-.167,.388,.223,.031,.032,.04,0,-.28)
  m.ell(ink,.106,-.165,.418,.15,.106,.094)
  m.ell(aqua,.11,-.16,.464,.066,.055,.025)
  for(let j=0;j<3;j++)m.ell(j===1?aqua:'#9053da',-.2+j*.113,.257,.306,.136,.296,.127,-.87)
 },
 body(m,H,d){
  m.box(ink,0,.216,d+.032,.392,.226,.053)
  for(let j=-3;j<=3;j++)m.box(j%2?aqua:'#ff71a8',j*.05,.212,d+.063,.03,[.065,.124,.178,.097][Math.abs(j)],.014)
 },gesture(arms,t,h,b){
  rest(arms,t,h,b)
  const u=t%7.4,listen=hold(u,.08,1.15,4.54,1.22),beat=Math.sin(t*4.56)
  h.rotation.z+=.072*beat-.11*listen
  h.rotation.x+=.055*Math.sin(t*4.56-.58)
  b.rotation.z+=.04*Math.sin(t*4.56-.93)
  arms[0].arm.rotation.z-=listen*1.81
  arms[0].elbow.rotation.z=-hold(u,.19,1.19,4.64,1.23)*1.18
  arms[1].elbow.rotation.x-=.25*(1+beat)
 }
}
const cook={
 name:'Rara Rasa',
 top:'#d63945',hair:'#582337',
 head(m){
  m.cone(ivory,0,.389,0,.862,.384,.836,1.07)
  m.cone(red,0,.252,0,.872,.112,.856,1.02)
  for(let i=0;i<7;i++){
   const a=i*2*PI/7
   m.ell(ivory,.313*Math.cos(a),.59,.298*Math.sin(a),.46,.432,.436)
  }
  m.ell(ivory,0,.667,0,.737,.46,.748)
  m.ell(red,.23,.33,.427,.218,.221,.148)
  for(const k of sides)m.ell('#2b975b',.23+k*.062,.446,.437,.16,.072,.08,k*.48)
  for(const k of sides)m.ell(gold,k*.434,-.158,.048,.092,.145,.087)
 },
 body(m,H,d){
  m.box(ivory,0,.147,d+.028,.394,.45,.044)
  for(const k of sides)m.box(ivory,k*.169,.42,d+.023,.053,.238,.03,-k*.14)
  for(let i=-2;i<=2;i++)m.box('#e45151',i*.076,.034,d+.055,.038,.148,.018)
  m.ell(red,0,.236,d+.069,.184,.176,.043)
  m.ell('#358855',.036,.323,d+.091,.116,.048,.026,.51)
 },gesture(arms,t,h,b){greet(arms,t,h,b,true)}
}
const farmer={
 name:'Ki Padi',
 hair:'#e5d6b7',top:'#196755',
 head(m){
  m.cone('#88532e',0,.324,0,1.49,.286,1.49,.26)
  m.cone('#f2b549',0,.38,0,1.485,.403,1.485,.088)
  m.cone('#ffe3a1',0,.204,0,1.513,.046,1.513,.94)
  m.cone('#258053',0,.54,0,.441,.078,.441,.48)
  for(let i=0;i<12;i++){
   const a=i*PI/6
   m.ell('#f7d172',.641*Math.sin(a),.243,.641*Math.cos(a),.047,.026,.047)
  }
  for(const k of sides)m.ell(ivory,k*.119,-.172,.342,.268,.103,.097,-k*.35)
  m.ell(ivory,0,-.314,.204,.387,.335,.229)
  m.ell('#6fc943',.086,.651,0,.251,.094,.083,.64)
  m.ell('#34974b',-.08,.647,0,.212,.095,.083,-.69)
 },
 body(m,H,d){
  m.box('#b55625',0,.142,d+.036,.143,.656,.053,.81)
  for(let j=-2;j<=2;j++)m.box(gold,j*.087,.142-j*.084,d+.065,.072,.026,.018,.81)
  m.cone('#a06331',0,.268,-.345,.6,.59,.45,1.29)
  for(let j=-2;j<=2;j++){
   m.ell('#dda339',j*.181,.874,-.36,.118,.68,.115,-.22*j)
   m.ell('#98c342',j*.16,.74,-.34,.101,.55,.083,-.31*j)
  }
 },gesture(arms,t,h,b){
  rest(arms,t*.69,h,b)
  const u=t%7.7,turn=hold(u,.62,1.52,3.12,1.88)
  h.rotation.x+=-.22+.155*hold(u,2.21,.85,3.16,1.12)
  h.rotation.y-=turn*.26
  b.rotation.y-=.128*hold(u,.86,1.49,3.3,1.77)
  arms[0].elbow.rotation.x-=turn*.83
  arms[0].arm.rotation.z-=.34*turn
 }
}
const photo={
 name:'Nila Jepret',
 hair:'#195477',top:'#f18123',
 head(m){
  m.ell('#ba2453',0,.334,-.022,1.04,.471,.963,.19)
  m.ell('#fb4874',-.06,.435,-.013,1.03,.388,.904,.19)
  m.box(ink,-.109,.624,0,.061,.133,.054,.23)
  star(m,.232,.415,.425,.106,gold)
  for(const k of sides)m.ell(aqua,k*.416,-.152,0,.088,.164,.094)
 },
 body(m,H,d){
  for(const k of sides)m.box(ink,k*.131,.383,d+.022,.037,.32,.035,-k*.46)
 },prop(m,d){
  m.box(ink,0,.175,d+.109,.46,.289,.208)
  m.box('#c6e1ce',0,.263,d+.151,.465,.08,.167)
  m.box(ink,.026,.338,d+.119,.157,.063,.092)
  m.box(red,-.154,.329,d+.147,.061,.066,.062)
  for(const [z,r,c] of [[.228,.13,ink],[.27,.107,'#98abb6'],[.301,.086,'#153754'],[.313,.056,'#28b8cc']])
   m.add(new T.CylinderGeometry(r,r,.056,16),c,.026,.16,d+z,1,1,1,PI/2)
  m.ell(ivory,.007,.186,d+.345,.033,.033,.013)
 },gesture(arms,t,h,b,camera){
  rest(arms,t,h,b)
  const u=t%6.9,raise=hold(u,.46,1.26,3.38,1.35)
  const snap=hold(u,2.36,.13,2.5,.28)
  h.rotation.z+=.114*hold(u,.03,1,3.55,1.17)
  h.rotation.x+=.13*raise
  camera.position.set(0,.225*raise-.009*snap,.123*raise)
  camera.rotation.x=-.08*raise+.032*snap
  for(const {arm,elbow,k} of arms){
   arm.rotation.x=-.34-.43*raise
   arm.rotation.z=k*(.07+.14*raise)
   elbow.rotation.x=-.73-.81*raise+.034*snap
   elbow.rotation.z=-k*(.21+.18*raise)
  }
 }
}
export const profiles=[
 {name:'Bapak Negara',role:'Kepala Republik Welum',place:'Balai Kota',x:-20.48,z:-21.17,yaw:-1.57,size:1.09,design:leader,
  look:{body:3,height:2,face:3,hair:5,eyes:1,skin:3,outfit:2,bottom:0,extra:4,glasses:1},
  lines:['Rapat hari ini diundur. Warganya masih antre es teh.','Kota ini milik kita semua. Trotoarnya juga, ya.']},
 {name:'Dimas Frekuensi',role:'Penyiar 99.9 Welum FM',place:'Tepi Kali',...booth,seated:true,yaw:.12,size:1,design:radio,
  look:{body:1,height:2,hair:0,skin:4,eyes:0,outfit:3,leg:3,bottom:0,extra:1,mouth:1},
  lines:['Tes, satu, dua… siapa yang lagi pura-pura kerja?','Dari tepi kali, salam buat yang baru turun kereta!']},
 {name:'Rara Rasa',role:'Pengulas jajanan',place:'Plaza Rasa',x:-7.69,z:26.24,yaw:-1.89,size:.97,design:cook,
  look:{body:2,height:0,face:2,hair:2,skin:2,eyes:4,outfit:0,leg:2,bottom:2,extra:0,mouth:1},
  lines:['Es teh jumbo, esnya sedikit. Biar tehnya kebagian tempat!','Kalau mau coba jajanan baru, ajak aku dulu, ya.']},
 {name:'Ki Padi',role:'Pekebun dan pencerita',place:'Sawah Kulon',x:-61.5,z:55.9,yaw:.45,size:.95,design:farmer,
  look:{body:4,height:0,face:2,hair:5,skin:5,eyes:3,outfit:0,leg:1,bottom:2,extra:2},
  lines:['Padi makin berisi makin merunduk. Aku merunduk cari sandal.','Pagi-pagi ke pematang, kamu bisa dengar konser katak.']},
 {name:'Nila Jepret',role:'Fotografer perjalanan',place:'Stasiun Welum',x:-18.42,z:.47,yaw:-.06,size:1.02,design:photo,
  look:{body:1,height:1,face:1,hair:2,skin:3,eyes:4,outfit:0,leg:4,bottom:5,extra:0,mouth:3},
  lines:['Tahan senyumnya… tunggu keretanya masuk bingkai!','Foto terbaikku di sini? Seorang ibu yang akhirnya ketemu anaknya.']}
]
export function radioGuest(clock,speech,name){
 if(name==='Mbak Rara'){
  const p=profiles.find(p=>p.design===cook)
  const model=makeAvatar({...preset(0),hat:0,bag:0,detail:0,...p.look},{...cook,speech,gesture(arms,t,h,b){
   cook.gesture(arms,clock(),h,b)
   h.rotation.x+=.08
  }})
  model.root.userData.close=true
  return model
 }
 const p=profiles.find(p=>p.design===leader)
 const design={...leader,speech,gesture(arms,t,h,b){
  t=clock()
  rest(arms,t,h,b)
  const nod=hold(t,6.7,.4,9.4,.6)+hold(t,29.5,.4,33.8,.55)
  h.rotation.x+=.12+nod*.09*Math.sin(4*t)
  h.rotation.y-=.13*nod
  arms[0].arm.rotation.x-=.46*hold(t,10,.65,28,1)
 }}
 const model=makeAvatar({...preset(0),hat:0,bag:0,detail:0,...p.look,mouth:1},design)
 model.root.userData.close=true
 return model
}
export function radioHost(clock,speech){
 const p=profiles.find(p=>p.design===radio)
 const design={...radio,speech,gesture(arms,t,h,b){
  t=clock()
  radio.gesture(arms,t,h,b)
  const up=hold(t,0,.62,2.85,.87)
  arms[1].arm.rotation.z+=up*1.18
  arms[1].arm.rotation.x=-up*.35
  arms[1].elbow.rotation.z=up*(1.17+.4*Math.sin(t*8))
  h.rotation.x+=.08
 }}
 const model=makeAvatar({...preset(0),hat:0,bag:0,detail:0,...p.look},design)
 model.root.userData.close=true
 return model
}
function podcast(){
 let time=0
 return {...radio,gesture(arms,t,h,b){
  time=t
  rest(arms,t,h,b)
  h.rotation.x+=.055+.052*Math.sin(t*4)
  const up=hold(t%8,.6,1.1,3.42,.93)
  for(const {arm,elbow,k} of arms){
   arm.rotation.x=-1.15
   arm.rotation.z=k*.23
   elbow.rotation.x=-.37
   if(k===-1){
    arm.rotation.z-=.92*up
    elbow.rotation.z=-up*(1.09+.14*Math.sin(t*5))
   }
  }
 },speech(){
  return Math.round(6*hold(time%5,0,.28,3.9,.24)*(.5+.31*Math.sin(time*16)+.19*Math.sin(time*23)))/6
 }}
}
export function cityFigures(camera){
 const ray=new T.Raycaster(),aim=new T.Vector2(),pos=new T.Vector3()
 const cast=profiles.map((p,i)=>{
  const model=makeAvatar({...preset(0),hat:0,bag:0,detail:0,...p.look},p.seated?podcast():p.design)
  model.root.userData.close=true
  if(p.seated)model.root.userData.pose='sit'
  const g=group(world,p.x,p.y??.103,p.z,p.yaw)
  g.scale.setScalar(p.size);g.add(model.root)
  if(!p.seated)tube(g,-2,0,.011,0,.43,.01)
  model.animate(i*.28,0)
  const badge=document.createElement('button')
  badge.className='figureTag';badge.textContent=p.name;badge.hidden=true
  document.body.append(badge)
  return {...p,g,model,badge,index:i,line:0}
 })
 function pick(x,y){
  aim.set(x/innerWidth*2-1,1-y/innerHeight*2)
  ray.setFromCamera(aim,camera)
  return cast.find(p=>ray.ray.distanceSqToPoint(p.model.head.getWorldPosition(pos))<4&&ray.intersectObject(p.model.root,true).length)
 }
 function update(dt,w,hide){
  for(const p of cast){
   pos.copy(p.g.position);pos.y+=p.size*(p.model.height+(p.design===cook?.55:.33))
   pos.project(camera)
   const visible=Math.abs(pos.x)<1.15&&Math.abs(pos.y)<1.18&&Math.abs(pos.z)<1
   if(visible){p.model.root.userData.close=w<14;p.model.animate(dt,0)}
   p.badge.hidden=hide||!visible||w>(p.seated?10:19)||Math.abs(pos.x)>.93||Math.abs(pos.y)>.9
   if(!p.badge.hidden){
    p.badge.style.left=(1+pos.x)*innerWidth/2+'px'
    p.badge.style.top=(1-pos.y)*innerHeight/2+'px'
   }
  }
 }
 return {cast,pick,update}
}
