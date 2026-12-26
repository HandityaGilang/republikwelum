import {booth} from './radio-studio.js'
import {T,world,PI,group,tube} from './engine.js'
import {makeAvatar} from './avatar.js'
import {preset} from './wardrobe.js'
import {arch,headwear,lock,peci} from './boutique.js'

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
// Sashes and straps run over the shoulder and lie on the garment.
function diagonal(cut,c,H,shift,width,off){
 for(const side of sides)cut.strap(c,[[-.2,.06,.02],[-.13,.3,.022],[-.02,.56,.026],[.08,.78],[.12,.94]].map(([x,y,near])=>[x+shift,H*y,near]),width,{side,off:side>0?off:.024,over:.024})
}
const leader={
 hair:'#a1a5af',covered:true,top:'#122843',
 head(m){
  peci(m,'#1d1a26')
  m.stack(gold,[[.142,.422,.44],[.17,.422,.439]],{n:20,p:2})
  star(m,0,.265,.412,.09,gold)
  for(const k of sides)m.loft('#d0d2cc',[[k*.008,-.142,.366,.024,.03],[k*.07,-.15,.362,.026,.034],[k*.135,-.148,.342,.008,.012]],{n:6})
 },
 body(m,H,cut){
  diagonal(cut,red,H,-.034,.07,.055);diagonal(cut,ivory,H,.034,.07,.055)
  for(const k of sides)m.block(gold,k*.262,H*.905,0,.16,.045,.18,{rz:-k*.42})
  m.stud(ivory,...cut.place(-.125,H*.66,.02),.1,.024,.25)
  star(m,...cut.place(-.125,H*.66,.05),.054,gold)
 },gesture(arms,t,h,b){greet(arms,t,h,b,false)}
}
const radio={
 hair:'#422058',top:'#57268b',
 head(m){
  arch(m,ink,.075,.07,.03);arch(m,aqua,.085,.03,.026)
  for(const k of sides){
   m.loft(ink,[[k*.385,-.05,0,.13,.15],[k*.45,-.05,0,.135,.155]],{n:10,p:2.4})
   m.loft(aqua,[[k*.445,-.05,0,.12,.14],[k*.49,-.05,0,.118,.138]],{n:10,p:2.4})
   m.loft('#382959',[[k*.485,-.05,0,.085,.1],[k*.51,-.05,0,.075,.09]],{n:10,p:2.4})
   for(let i=-1;i<=1;i++)m.box(ivory,k*.514,-.05,i*.05,.014,i?.06:.12,.024)
  }
  m.loft(ink,[[-.45,.06,-.02,.028],[-.485,.52,-.02,.02]],{n:6})
  m.ell('#ff5164',-.488,.56,-.02,.115,.115,.115)
  m.loft(ink,[[.45,-.12,.05,.02],[.4,-.2,.25,.018],[.25,-.215,.385,.018],[.17,-.205,.41,.018]],{n:6})
  m.ell(ink,.13,-.2,.412,.13,.1,.09);m.ell(aqua,.125,-.198,.442,.07,.06,.05)
 },
 body(m,H,cut){
  for(let j=-2;j<=2;j++)cut.patch(j%2?aqua:'#ff71a8',j*.062-.02,j*.062+.02,H*.45-[.1,.075,.04][Math.abs(j)],H*.45+[.1,.075,.04][Math.abs(j)],{off:.02})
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
 top:'#d63945',hair:'#582337',covered:true,
 head(m){
  m.stack(ivory,[[.14,.415,.4],[.37,.4,.385]],{n:16,p:2.4})
  m.stack(red,[[.135,.424,.408],[.2,.422,.406]],{n:16,p:2.4})
  m.sheet(ivory,[[.33,.38],[.42,.5],[.55,.53],[.65,.4],[.68,0]].map(([y,w],j)=>Array.from({length:25},(_,i)=>{
   const a=i*PI/12-PI,r=w*(i%2?.9:1);return [Math.sin(a)*r,y,Math.cos(a)*r*.96]
  })),{thick:.05,from:[0,.4,0]})
  m.ell(red,.2,.25,.4,.19,.17,.13)
  for(const k of [-1,0,1])m.loft('#2b975b',[[.2,.33,.42,.02,.014],[.2+k*.06,.345-Math.abs(k)*.02,.45,.022,.012],[.2+k*.09,.325-Math.abs(k)*.02,.46,.006]],{n:4})
 },
 body(m,H,cut){
  const low=-.19
  cut.patch(ivory,-.165,.165,low,.06,{rows:cut.skirt,off:.022,thick:.03})
  cut.patch(ivory,-.15,.15,.03,H*.74,{off:.022,thick:.03,taper:.2})
  for(let i=-2;i<=2;i++)cut.patch(red,i*.064-.018,i*.064+.018,low+.02,-.06,{rows:cut.skirt,off:.032})
  for(const k of sides){
   cut.strap(ivory,[[k*.11,H*.7],[k*.11,H*.82],[k*.085,H*.94]],.04,{off:.022,over:.024})
   m.block(ivory,k*.075,H*.17,-cut.depth-.045,.12,.075,.04,{rz:k*.35})
  }
  cut.patch(ivory,-.2,.2,H*.12,H*.21,{side:-1,off:.02})
  m.block(red,0,H*.165,-cut.depth-.05,.05,.055,.05)
  m.ell(red,...cut.place(0,H*.42,.035),.18,.16,.06)
  for(const k of [-1,0,1])m.loft('#2b975b',[[0,H*.42+.07,cut.depth+.052,.018,.012],[k*.055,H*.42+.085-Math.abs(k)*.02,cut.depth+.068,.02,.012],[k*.08,H*.42+.06,cut.depth+.07,.006]],{n:4})
 },gesture(arms,t,h,b){greet(arms,t,h,b,true)}
}
const farmer={
 hair:'#e5d6b7',covered:true,top:'#196755',
 head(m){
  m.stack('#88532e',[[.1,.7,.7],[.13,.7,.7]],{n:16,p:2})
  m.stack('#f2b549',[[.115,.715,.715],[.15,.715,.715],[.3,.43,.43],[.31,.4,.4],[.47,.07,.07]],{n:16,p:2})
  m.stack('#d08f35',[[.292,.45,.45],[.318,.4,.4]],{n:16,p:2})
  m.loft('#34974b',[[0,.45,0,.02],[0,.56,0,.016]],{n:5})
  for(const k of sides)m.loft(k>0?'#6fc943':'#34974b',[[0,.54,0,.014,.012],[k*.08,.61+k*.02,0,.05,.014],[k*.19,.62+k*.03,0,.008]],{n:4})
  lock(m,ivory,[[-1.12,-.04,.012],[-.7,-.17,.02],[-.3,-.225,.026],[0,-.235,.026],[.3,-.225,.026],[.7,-.17,.02],[1.12,-.04,.012]],
   [[-1.0,-.2,.02],[-.66,-.37,.03],[-.33,-.385,.03],[0,-.5,.012],[.33,-.385,.03],[.66,-.37,.03],[1.0,-.2,.02]],.05,{rows:3,thick:.13,hang:.45})
  for(const k of sides)m.loft(ivory,[[k*.006,-.14,.372,.026,.034],[k*.08,-.155,.37,.032,.038],[k*.165,-.185,.34,.008,.012]],{n:6})
 },
 body(m,H,cut){
  const z=-cut.depth-.15
  diagonal(cut,'#b55625',H,0,.1,.02)
  for(const [x,y] of [[-.165,.2],[-.075,.44],[.03,.67]])m.stud(gold,...cut.place(x,H*y,.036),.05,.018)
  m.stack('#a06331',[[.02,.17,.13,0,z+.03],[.44,.27,.17,0,z]],{n:8,p:3,turn:PI/8})
  for(const [y,w,q] of [[.1,.196,.142],[.26,.234,.158],[.41,.27,.176]])m.stack('#c98a45',[[y,w,q,0,z+.03-.07*y],[y+.05,w+.008,q+.004,0,z+.03-.07*y]],{n:8,p:3,turn:PI/8})
  for(let j=-2;j<=2;j++){
   const x=j*.09,top=.8-.05*Math.abs(j),q=z-.03*(j%2)
   m.loft('#98c342',[[x*.7,.38,q,.016],[x,top-.16,q,.014]],{n:4})
   m.loft('#dda339',[[x,top-.2,q,.02],[x*1.1,top-.04,q,.05,.045],[x*1.3,top,q-.06,.045,.04],[x*1.45,top-.1,q-.13,.012]],{n:5})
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
 hair:'#195477',covered:true,top:'#f18123',
 head(m){
  headwear(m,3,'#e23a63')
  star(m,.2,.31,.385,.1,gold)
 },
 body(m,H,cut){
  for(const k of sides)cut.strap(ink,[[k*.17,H*.36],[k*.15,H*.62],[k*.1,H*.93]],.04,{off:.03,over:.024})
 },prop(m,d){
  m.block(ink,0,.175,d+.109,.36,.24,.16)
  m.block('#c6e1ce',0,.262,d+.109,.366,.07,.166)
  m.block(ink,.02,.318,d+.109,.14,.06,.1);m.block(red,-.125,.31,d+.109,.06,.04,.06)
  for(const [z,r,c] of [[.215,.108,ink],[.25,.09,'#98abb6'],[.268,.074,'#153754'],[.276,.052,'#28b8cc']])m.stud(c,.02,.165,d+z,2*r,.06,0,0,14)
  m.ell(ivory,0,.19,d+.308,.032,.032,.014)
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
