import {changeScene,readSession,trackRenderer} from './scenes.js'
import {T,town,world,group,box,ball,tube,beam,batch,sync,PI,shapes,geo,mat} from './engine.js'
import {studio} from './studio.js'
import {citizen} from './life.js'
import {myHome,roomKey,watchHome} from './residences.js'
import {tryLook} from './shopping.js'

const oak=0xb46638,honey=0xe39b54,walnut=0x73432c,paper=0xfff4d5,white=0xfffcf0,
 ink=0x263744,blue=0x307786,leaf=0x45945c,coral=0xd75937,yellow=0xffb835
export function furnish(home){
 const house=home.kind===0,kos=home.kind===1
 const [w,d]=[[12,8.4],[5.6,4.8],[9.2,6.5]][home.kind]
 const accent=kos?0x5089ac:house?[0x278374,0xcb6041,0x406886][home.type]:0x445682
 const trim=kos?0x9bccdf:house?0x9dcf9f:0xc2badb
 let g=town
 const items=[],obstacles=[],back=group(world),side=group(world),front=group(world),right=group(world)
 function item(id,name,action,x,z,build,stored=false,turn=0){
  if(home.moveId){
   stored=true
  }
  const root=group(world,x,0,z),offset=group(root,-x,0,-z)
  const first=shapes.length,n=obstacles.length
  g=offset;build();g=town
  const bounds=obstacles.splice(n).map(([a,b,u,v])=>[a-x,b-z,u,v])
  const meshes=shapes.slice(first).map(({a,key})=>{
   const m=new T.Mesh(geo.get(key),mat)
   m.matrixWorld=a.matrixWorld
   return m
  })
  if(home.moveId){x=w/2;z=d/2}
  items.push({id,name,action,root,bounds,meshes,x,z,turn,stored})
 }
 const B=(...args)=>box(g,...args)
 const block=(x,z,width,depth)=>obstacles.push([x,z,width/2,depth/2])
 function rug(x,z,width,depth,c){
  B(c,x,.024,z,width,.03,depth)
  for(const k of [-1,1])for(const off of [.13,.21])
   B(paper,x,.043,z+k*(depth/2-off),width-.09,.009,.032)
 }
 // Open cutaway, with two finished walls and a staggered plank floor.
 B(walnut,w/2,-.252,d/2,w+.32,.39,d+.32)
 B(honey,w/2,-.106,d/2,w+.36,.084,d+.36)
 const rows=Math.ceil(d/.42)
 for(let j=0;j<rows;j++){
  const count=Math.ceil(w/2.4)
  for(let i=0;i<=count;i++){
   const a=Math.max(0,(i-j%2*.5)*w/count),b=Math.min(w,(i+1-j%2*.5)*w/count)
   if(b>a)B([0xe7b679,0xedbd85,0xe4ac6c,0xeab57a][(i*3+j)%4],(a+b)/2,-.029,(j+.5)*d/rows,b-a-.012,.066,d/rows-.008)
  }
 }
 const height=3.45
 for(const [y,h,col] of [[height/2,height,paper],[.52,1.04,trim],[.105,.21,oak],[1.053,.085,oak],[height,.136,honey]]){
  const t=col===paper?.15:col===trim?.182:.238
  box(back,col,w/2,y,0,w+.21,h,t)
  box(side,col,0,y,d/2,t,h,d+.18)
  box(front,col,w/2,y,d,w+.21,h,t)
  box(right,col,w,y,d/2,t,h,d+.18)
 }
 for(const [x,z] of [[0,d],[w,0],[0,0]])box(z?side:back,oak,x,1.72,z,.18,3.5,.18)
 box(right,oak,w,1.72,d,.18,3.5,.18)
 const entry=group(front,w*.59,0,d,PI)
 box(entry,walnut,0,1.361,.128,1.67,2.717,.119)
 box(entry,honey,0,1.312,.205,1.485,2.585,.078)
 for(const y of [.71,1.905])box(entry,oak,0,y,.254,1.208,1.041,.041)
 ball(entry,yellow,.562,1.256,.339,.154)
 function windowAt(x,width){
  const f=group(back,x,2.09,.13)
  box(f,oak,0,0,0,width+.21,1.98,.105)
  box(f,0x92def1,0,0,.06,width,1.79,.052)
  for(let j=0;j<3;j++){
   const px=(j-1)*width*.29
   ball(f,white,px,.33+(j%2)*.25,.106,.46,.16,.046)
   ball(f,white,px+.04,.39+(j%2)*.25,.104,.23,.185,.046)
   box(f,0x76b6c4,px,-.624,.123,width*.28,.52+(j%2)*.34,.055)
   ball(f,leaf,px+.09,-.756,.166,width*.37,.519,.095)
  }
  box(f,paper,0,0,.224,.066,1.86,.053)
  box(f,paper,0,.18,.226,width,.053,.047)
  box(f,honey,0,-.961,.137,width+.36,.119,.382)
  box(f,walnut,0,1.029,.233,width+.54,.052,.058)
  for(const k of [-1,1])for(let i=0;i<3;i++)box(f,i%2?trim:accent,k*(width/2-.18+i*.132),.024,.27+i%2*.063,.157,1.99,.107)
 }
 function plant(x,z,s=1,y=.01){
  const f=group(g,x,y,z);f.scale.setScalar(s)
  tube(f,0xc65e40,0,.223,0,.2,.446,1.33)
  tube(f,0xffb576,0,.422,0,.292,.087)
  tube(f,walnut,0,.465,0,.237,.024)
  for(let i=0;i<7;i++){
   const stem=group(f,0,.438,0,i*2.4)
   const len=.44+(i%3)*.095
   beam(stem,leaf,[0,0,0],[.17,len,0],.018)
   ball(stem,[leaf,0x89bf4d,0x277d55][i%3],.214,len,0,.259,.605,.156).rotation.z=.48+i*.085
  }
  if(y<.1)block(x,z,s*.56,s*.56)
 }
 function lamp(x,y,z,s=1){
  const f=group(g,x,y,z);f.scale.setScalar(s)
  tube(f,walnut,0,.048,0,.184,.087)
  tube(f,honey,0,.327,0,.034,.563)
  tube(f,0xffbc4d,0,.591,0,.277,.339,.659,16)
  tube(f,-1,0,.434,0,.269,.047)
 }
 function books(x,y,z){
  for(let i=0;i<5;i++){
   const h=.234+(i%3)*.061
   B([coral,blue,yellow,paper,leaf][i],x+i*.103,y+h/2,z,.092,h,.242)
   B(paper,x+i*.103,y+.073,z+.122,.075,.019,.009)
  }
 }
 function bed(x,z,width){
  block(x,z,width,2.89)
  B(walnut,x,.252,z,width,.427,2.88)
  B(oak,x,.663,z-1.36,width+.063,1.245,.173)
  for(let i=-3;i<=3;i++)B(honey,x+i*width/7,.781,z-1.257,width/7-.02,.866,.071)
  B(white,x,.528,z,width-.053,.296,2.707)
  B(accent,x,.724,z+.417,width+.048,.18,1.953)
  B(trim,x,.847,z-.429,width+.047,.083,.364)
  for(const i of [0,1,2])B(paper,x,.823,z+.865+i*.116,width+.043,.014,.039)
  const n=kos?1:2
  for(let j=0;j<n;j++)ball(g,white,x+(j-(n-1)/2)*width*.464,.817,z-.925,width*.914/n,.356,.781)
 }
 function nightstand(sx,z){
  B(oak,sx,.367,z-1,.632,.707,.674)
  B(honey,sx,.74,z-1,.696,.088,.711)
  for(let j=0;j<2;j++){
   B(paper,sx,.212+j*.306,z-.649,.556,.254,.044)
   ball(g,walnut,sx,.212+j*.306,z-.603,.083)
  }
  lamp(sx,.784,z-1,.79);block(sx,z-1,.71,.71)
 }
 function wardrobe(x,z){
  block(x,z,1.46,.748)
  B(oak,x,1.226,z,1.455,2.416,.731)
  for(const k of [-1,1]){
   B(honey,x+k*.344,1.239,z+.382,.66,2.224,.062)
   B(walnut,x+k*.104,1.192,z+.457,.042,.326,.048)
  }
  B(walnut,x,2.444,z,1.525,.094,.78)
 }
 function desk(x,z){
  block(x,z,2.054,.77)
  B(oak,x,.853,z,2.064,.123,.816)
  for(const k of [-1,1])B(walnut,x+k*.894,.437,z,.134,.843,.704)
  B(ink,x,.956,z,.781,.054,.478)
  B(ink,x,1.198,z-.206,.79,.508,.057)
  B(0x6dbdc9,x,1.199,z-.17,.704,.427,.021)
  books(x-.936,.92,z-.125);lamp(x+.723,.914,z,.762)

 }
 function chair(x,z){
  block(x,z,.646,.63)
  for(const k of [-1,1])for(const l of [-1,1])B(walnut,x+k*.234,.273,z+l*.217,.066,.512,.068)
  B(oak,x,.538,z,.654,.118,.613)
  B(trim,x,.623,z,.59,.085,.54)
  B(oak,x,.857,z+.268,.629,.713,.104)
  B(honey,x,1.078,z+.336,.51,.092,.052)
 }
 function couch(x,z){
  block(x,z,2.989,1.119)
  B(walnut,x,.243,z,2.822,.311,.976)
  B(accent,x,.759,z-.427,2.916,1.147,.346)
  for(const k of [-1,1]){
   B(accent,x+k*1.365,.581,z,.283,.843,1.105)
   B(trim,x+k*.61,.482,z+.111,1.182,.346,.854)
   B(trim,x+k*.61,.973,z-.237,1.182,.699,.273).rotation.x=-.147
   B(k<0?yellow:coral,x+k*.91,.955,z+.047,.512,.511,.242).rotation.z=k*.192
  }
 }
 function coffee(x,tz){
  block(x,tz,1.422,.8)
  for(const k of [-1,1])B(walnut,x+k*.561,.307,tz,.137,.497,.58)
  B(honey,x,.572,tz,1.586,.137,.827)
  B(blue,x-.312,.674,tz,.453,.071,.339)
  tube(g,white,x+.374,.742,tz,.109,.199)
  tube(g,walnut,x+.374,.843,tz,.092,.01)
 }
 function kitchen(center,scale=1){
  const unit=group(g,center,0,0),x=0
  unit.scale.x=scale
  const B=(...args)=>box(unit,...args)
  block(center+.5*scale,.617,3.269*scale,1.049)
  B(oak,x,1.54,.153,2.215,2.61,.086)
  B(paper,x,1.6,.199,2.135,1.044,.031)
  B(accent,x,.532,.586,2.201,1.053,.936)
  B(white,x,1.089,.61,2.283,.125,1.012)
  for(let i=-1;i<=1;i++){
   const u=x+i*.716
   B(trim,u,.532,1.059,.682,.904,.058)
   B(walnut,u,.799,1.113,.214,.044,.037)
   B(oak,u,2.427,.396,.701,.839,.572)
   B(paper,u,2.44,.708,.631,.743,.062)
   B(honey,u,2.155,.763,.149,.038,.047)
  }
  B(ink,x-.518,1.165,.622,.781,.033,.681)
  for(const k of [-1,1])tube(unit,0x878a8c,x-.518+k*.18,1.191,.632,.156,.031)
  tube(unit,coral,x-.69,1.312,.631,.183,.233)
  tube(unit,paper,x-.69,1.437,.632,.201,.059,.73)
  B(0x90acae,x+.548,1.164,.643,.725,.039,.567)
  B(blue,x+.548,1.185,.646,.572,.016,.415)
  B(ink,x+.55,1.353,.317,.057,.412,.056)
  B(ink,x+.55,1.542,.442,.055,.059,.302)
  B(white,x+1.635,1.167,.627,.939,2.314,1.008)
  B(ink,x+1.635,1.604,1.136,.93,.042,.029)
  B(ink,x+1.314,1.216,1.153,.053,.443,.055)
  for(let i=0;i<3;i++)B([yellow,coral,blue][i],x+1.486+i*.192,1.928+i%2*.112,1.151,.147,.176,.027).rotation.z=i*.24
 }
 function divider(x,length){
  const z=length/2
  block(x,z,.19,length)
  B(oak,x,.552,z,.17,1.106,length)
  B(honey,x,1.134,z,.24,.119,length)
  for(let i=0;i<8;i++)B(oak,x,2.073,.163+i*.268,.119,2.118,.074)
  B(oak,x,3.145,1.074,.193,.118,2.204)

 }
 const bx=kos?1.09:house?1.74:1.347,bw=kos?1.49:house?2.38:1.92
 const split=house?4.47:3.51
 windowAt(kos?1.383:house?1.967:1.598,kos?1.765:2.174)
 if(house)windowAt(6.959,2.695)
 if(!kos)divider(split,house?3.742:3.21)
 item('bed','Tempat tidur','Tidur',bx,1.677,()=>bed(bx,1.677,bw))
 const wz=kos?.66:house?5.037:4.56,wx=kos?3.22:1.049
 item('wardrobe','Lemari','Ganti baju',wx,wz,()=>wardrobe(wx,wz))
 if(!kos||home.kit>=2){
  const center=house?w-2.407:7.615,scale=house?1:.645
  item('stove','Dapur','Masak',center+.5*scale,.617,()=>kitchen(center,scale))
  const sx=house?6.69:5.17,sz=house?1.41:1.407
  item('sofa','Sofa','Duduk',sx,sz,()=>couch(sx,sz))
  item('coffee','Meja tamu',null,sx,sz+1.62,()=>coffee(sx,sz+1.62),true)
 }
 const dx=kos?4.137:3.106,dz=kos?.675:5.041
 const cx=kos?4.913:dx,cz=kos?2.44:dz+.91
 item('chair','Kursi','Duduk',cx,cz,()=>chair(cx,cz),!kos,kos?1:0)
 item('desk','Meja belajar',null,dx,dz,()=>desk(dx,dz),true)
 const nx=bx+bw*.5+.401
 item('lamp','Nakas dan lampu',null,nx,.677,()=>nightstand(nx,1.677),true)
 item('plant','Tanaman hias',null,w-.69,d-.69,()=>plant(w-.69,d-.69),true)
 item('rug','Karpet',null,w*.6,d*.65,()=>{
  rug(w*.6,d*.65,2.34,1.68,accent);block(w*.6,d*.65,2.34,1.68)
 },true)
 if(house||home.kit>=3){
  const x=9.78,z=4.19
  item('table','Meja makan',null,x,z,()=>{
   block(x,z,1.964,1.221)
   B(oak,x,.928,z,1.964,.145,1.221)
   for(const k of [-1,1])for(const j of [-1,1]){
    B(walnut,x+k*.807,.455,z+j*.442,.123,.886,.125)
    tube(g,white,x+k*.593,1.027,z+j*.338,.207,.041)
   }
  },true)
  item('tv','Televisi',null,7,7.66,()=>{
   B(oak,7,.374,7.66,3.697,.664,.613)
   block(7,7.66,3.697,.613)
   for(const k of [-1,1])B(ink,7+k*.73,.8,7.66,.086,.253,.104)
   B(ink,7,1.414,7.66,2.116,1.132,.094)
   B(0x43596b,7,1.428,7.604,1.979,1.021,.021)
  },true)
 }
 const start=new T.Vector3(kos?3.23:house?4.38:4.471,.019,d-(kos?1.145:1.39))
 function boxes(it){
  const c=Math.round(Math.cos(it.turn*PI/2)),s=Math.round(Math.sin(it.turn*PI/2))
  return it.bounds.map(([x,z,a,b])=>[it.x+x*c+z*s,it.z+z*c-x*s,s?b:a,s?a:b])
 }
 function syncItem(it){
  it.root.position.set(it.x,0,it.z)
  it.root.rotation.y=it.turn*PI/2
  it.root.scale.setScalar(it.stored?0:1)
  it.blocks=it.stored?[]:boxes(it)
 }
 const all=except=>obstacles.concat(items.filter(it=>it.id!==except&&it.id!=='rug').flatMap(it=>it.blocks))
 const contains=([a,b,u,v],x,z)=>Math.abs(x-a)<u+.273&&Math.abs(z-b)<v+.273
 const free=(x,z)=>x>.35&&x<w-.32&&z>.35&&z<d-.32&&!obstacles.some(rect=>contains(rect,x,z))&&!items.some(it=>it.id!=='rug'&&it.blocks.some(rect=>contains(rect,x,z)))
 function fits(it,player=start){
  return boxes(it).every(([x,z,u,v])=>{
   if(x-u<.115||x+u>w-.04||z-v<.085||z+v>d-.04)return false
   if(it.id!=='rug'&&[start,player].some(p=>contains([x,z,u,v],p.x,p.z)))return false
   return !(it.id==='rug'?obstacles:all(it.id)).some(([a,b,r,t])=>Math.abs(x-a)<u+r+.035&&Math.abs(z-b)<v+t+.035)
  })
 }
 items.forEach(syncItem)
 return {w,d,start,free,items,syncItem,boxes,fits,back,side,front,right}
}

// Route taps around furniture using a small floor grid.
export function pathTo(from,to,free){
 const step=.18,queue=[[from.x,from.z,-1]],seen=new Set([Math.round(from.x/step)*100+Math.round(from.z/step)])
 let last=0,best=Infinity
 for(let i=0;i<queue.length;i++){
  const [x,z]=queue[i],distance=Math.hypot(x-to.x,z-to.z)
  if(distance<best){last=i;best=distance}
  if(best<step*.74)break
  for(const [a,b] of [[step,0],[-step,0],[0,step],[0,-step]]){
   const id=Math.round((x+a)/step)*100+Math.round((z+b)/step)
   if(seen.has(id)||!free(x+a,z+b))continue
   seen.add(id);queue.push([x+a,z+b,i])
  }
 }
 const route=[]
 for(let i=last;i>0;i=queue[i][2])route.push(queue[i])
 return route
}

export async function interior(){
 const home=myHome()
 document.body.className='inside'
 document.title=(home?.address||'Hunian')+' · Republik Welum'
 document.body.innerHTML='<div id="room"></div><section id="roomBar"><div><small>WELAKARTA &nbsp; / &nbsp; LEVEL 1</small><h2 id="roomTitle"></h2></div><button id="exitHome">Keluar</button></section><div id="roomTools"></div><div id="roomPanel"></div><div id="roomKeys"></div><dialog id="studio"></dialog>'
 const session=readSession()||{}
 document.getElementById('exitHome').onclick=()=>changeScene(false,session)
 const title=document.getElementById('roomTitle')
 title.textContent=home?.address||'Pilih hunian di kota terlebih dahulu'
 if(!home){document.getElementById('roomKeys').remove();return}
 const renderer=trackRenderer(new T.WebGLRenderer({alpha:true,antialias:true}))
 renderer.setPixelRatio(Math.min(devicePixelRatio,2))
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFSoftShadowMap
 renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true
 const canvas=renderer.domElement
 document.getElementById('room').append(canvas)
 const room=furnish(home)
 const {w,d,start,free,items,syncItem,boxes,fits,back,side,front,right}=room
 const visitor=session.visitor
 const id=Number.isInteger(visitor?.id)&&visitor.id>=0&&visitor.id<38?visitor.id:0
 const p=citizen(visitor?.name||'Warga',id,start.x,start.z)
 if(visitor?.look)p.apply(tryLook(visitor.look,id))
 p.g.position.copy(start);p.model.root.userData.close=true
 const sun=new T.DirectionalLight(0xffefd8,2.01)
 sun.position.set(w+3,14,d+2);sun.target.position.set(w/2,0,d/2)
 sun.castShadow=true;sun.shadow.mapSize.set(1536,1536)
 const span=.77*w+1
 Object.assign(sun.shadow.camera,{left:-span,right:span,top:span,bottom:-span,near:.1,far:40})
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00037;sun.shadow.normalBias=.018
 world.add(sun,sun.target,new T.HemisphereLight(0xfff8ef,0xffd8ad,1.86))
 batch()
 world.children.forEach(o=>{if(o.isInstancedMesh&&o.receiveShadow)o.castShadow=true})
 const $=id=>document.getElementById(id)
 const storageKey=roomKey(home)
 watchHome(home,()=>changeScene(false,session))
 const snapshot=it=>({x:it.x,z:it.z,turn:it.turn,stored:it.stored})
 const reset=items.map(snapshot)
 function restore(){
  let data
  try{data=JSON.parse(localStorage.getItem(storageKey))}catch{}
  if(!data)return
  for(const it of items){
   const a=data[it.id]
   if(a&&Number.isFinite(a.x)&&Number.isFinite(a.z)&&Number.isInteger(a.turn)&&a.turn>=0&&a.turn<4&&typeof a.stored==='boolean'){
    it.x=a.x;it.z=a.z;it.turn=a.turn;it.stored=a.stored;syncItem(it)
   }
  }
  if(items.some(it=>!it.stored&&!fits(it)))items.forEach((it,i)=>{Object.assign(it,reset[i]);syncItem(it)})
 }
 restore()
 const cam=new T.OrthographicCamera(-1,1,1,-1,.1,90)
 let yaw=.414,pitch=.653,zoom=1,c,s
 const center=new T.Vector3(w/2,1.47,d/2)
 function camera(){
  c=Math.cos(yaw);s=Math.sin(yaw)
  cam.position.set(s*Math.cos(pitch),Math.sin(pitch),c*Math.cos(pitch)).multiplyScalar(32).add(center)
  cam.lookAt(center);cam.updateMatrixWorld()
  const width=w*Math.abs(c)+d*Math.abs(s)+1.13
  const height=(w*Math.abs(s)+d*Math.abs(c))*Math.sin(pitch)+3.75
  const scale=Math.min(innerWidth/width,Math.max(125,innerHeight-177)/height)*zoom
  cam.left=-innerWidth/(2*scale);cam.right=-cam.left
  cam.top=(innerHeight/2-9)/scale;cam.bottom=cam.top-innerHeight/scale
  cam.updateProjectionMatrix()
  back.scale.setScalar(c<-.06?0:1);side.scale.setScalar(s<-.06?0:1)
  front.scale.setScalar(c<-.06?1:0);right.scale.setScalar(s<-.06?1:0)
  renderer.shadowMap.needsUpdate=true
 }
 function resize(){renderer.setSize(innerWidth,innerHeight);camera()}
 resize();window.addEventListener('resize',resize)
 const ray=new T.Raycaster(),floor=new T.Plane(new T.Vector3(0,1,0),0)
 const panel=$('roomPanel'),hint=$('roomKeys'),keys=new Set()
 let route=[],prev=performance.now(),editing=false,selected=null,original=null,action=null,arrival=null,drag=null
 const pos=p.g.position
 const shadow=p.g.children.find(child=>child!==p.model.root)
 const mark=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:0x20bb90,transparent:true,opacity:.52,depthWrite:false}))
 mark.rotation.x=-PI/2;mark.visible=false;world.add(mark)
 const steam=Array.from({length:6},()=>{
  const puff=new T.Mesh(new T.SphereGeometry(.081,7,5),new T.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false}))
  puff.visible=false;world.add(puff);return puff
 })
 function say(text){hint.textContent=text}
 function help(){say(editing?'Pilih perabot untuk memindahkan atau menyimpan':'Ketuk lantai atau perabot · Geser untuk memutar kamera')}
 function button(parent,id,label,fn){
  const b=document.createElement('button')
  b.type='button';b.id=id;b.textContent=label;b.onclick=fn;parent.append(b)
  return b
 }
 const tools=$('roomTools')
 button(tools,'camLeft','↶',()=>{yaw-=PI/4;camera()}).title='Putar kamera ke kiri (Q)'
 button(tools,'camRight','↷',()=>{yaw+=PI/4;camera()}).title='Putar kamera ke kanan (E)'
 button(tools,'camReset','Awal',()=>{yaw=.414;pitch=.653;zoom=1;camera()}).title='Atur ulang kamera'
 const edit=button(tools,'editRoom','Edit ruangan',()=>mode(!editing))
 const store=button(tools,'roomStore','',inventory)
 function count(){store.textContent='Gudang · '+items.filter(it=>it.stored).length}
 count();help()
 function cancel(){
  if(selected&&original){Object.assign(selected,original);syncItem(selected)}
  selected=original=null;mark.visible=false
  panel.replaceChildren();panel.className=''
  renderer.shadowMap.needsUpdate=true
  help()
 }
 function mode(on){
  stop();cancel();route=[];arrival=null;keys.clear()
  editing=on;edit.textContent=on?'Selesai':'Edit ruangan'
  edit.setAttribute('aria-pressed',String(on));help()
 }
 function heading(name){
  panel.replaceChildren()
  const title=document.createElement('strong');title.textContent=name;panel.append(title)
 }
 function inventory(){
  mode(true)
  panel.className='inventory'
  const stock=items.filter(it=>it.stored)
  heading(stock.length?'Gudang furnitur':'Gudang kosong')
  button(panel,'closeStore','Tutup',cancel)
  for(const it of stock)button(panel,'take-'+it.id,it.name+'  +',()=>select(it))
  say('Pilih barang, lalu ketuk lantai untuk menaruhnya')
 }
 function commit(stored){
  if(!stored&&!fits(selected,pos))return
  const it=selected
  it.stored=stored;syncItem(it)
  original=null;cancel();count()
  try{
   localStorage.setItem(storageKey,JSON.stringify(Object.fromEntries(items.map(o=>[o.id,snapshot(o)]))))
   say(it.name+(stored?' masuk gudang':' ditempatkan')+' · Tata letak tersimpan')
  }catch{say('Penyimpanan browser tidak tersedia. Perubahan hanya berlaku di tab ini.')}
 }
 function preview(){
  const it=selected
  it.stored=false;syncItem(it)
  const valid=fits(it,pos)
  const [x,z,u,v]=it.blocks[0]
  mark.position.set(x,.061,z);mark.scale.set(2*u+.12,2*v+.12,1)
  mark.material.color.setHex(valid?0x21cf8c:0xf14236);mark.visible=true
  $('placeItem').disabled=!valid
  say(valid?'Ketuk lantai untuk pindah · R untuk memutar':'Pilih ruang kosong di dalam lantai, jauh dari avatar dan titik masuk')
  renderer.shadowMap.needsUpdate=true
 }
 function select(it){
  cancel();selected=it;original=snapshot(it)
  heading(it.name)
  button(panel,'turnItem','Putar 90°',()=>{it.turn=(it.turn+1)%4;preview()})
  if(!it.stored)button(panel,'stashItem','Simpan di gudang',()=>commit(true))
  button(panel,'cancelItem','Batal',cancel)
  button(panel,'placeItem','Taruh',()=>commit(false))
  preview()
 }
 function local(it,x,z){
  const a=it.turn*PI/2
  return new T.Vector3(x,0,z).applyAxisAngle(new T.Vector3(0,1,0),a).add(it.root.position)
 }
 const dress=studio((person,saved)=>{
  p.model.root.userData.close=true
  session.visitor={id,look:p.look,name:p.name}
  history.replaceState({welum:session},'')
  say(saved?'Baju diganti · Barang toko tetap khusus sesi ini':'Baju diganti untuk sesi ini')
 })
 function stop(){
  arrival=null;route=[]
  if(!action)return
  const old=action
  action=null;steam.forEach(v=>v.visible=false)
  pos.copy(old.from);p.g.rotation.set(0,old.yaw,0)
  p.apply(old.look);p.model.root.userData.close=true
  shadow.scale.set(.388,.01,.388)
  panel.replaceChildren();help()
 }
 function begin(it){
  arrival=null;keys.clear()
  if(it.id==='wardrobe'){panel.replaceChildren();help();dress(p,null,'Busana');return}
  const a=it.turn*PI/2
  action={it,from:pos.clone(),yaw:p.g.rotation.y,look:p.look,time:0}
  p.apply({...p.look,bag:0})
  const root=p.model.root
  root.userData.close=true
  if(it.id==='bed'){
   root.userData.pose='sleep'
   pos.copy(local(it,0,1.025));pos.y=1.147
   p.g.rotation.set(-PI/2,a,0,'YXZ')
   shadow.scale.setScalar(0)
   heading('Tidur · Zzz')
  }else if(it.id==='stove'){
   root.userData.pose='cook'
   p.g.rotation.y=a+PI
   heading('Memasak sup…')
  }else{
   root.userData.pose='sit'
   const sofa=it.id==='sofa'
   pos.copy(local(it,0,sofa?.279:-.059))
   pos.y=.745-p.model.hipHeight
   p.g.rotation.y=a+(sofa?0:PI)
   shadow.scale.setScalar(0)
   heading('Duduk di '+it.name.toLowerCase())
  }
  button(panel,'endAction',it.id==='bed'?'Bangun':it.id==='stove'?'Berhenti':'Berdiri',stop)
  say('Tekan Esc atau tombol arah untuk berhenti')
 }
 function approach(it){
  route=[];arrival=null
  const [,,u,v]=it.bounds[0]
  const spots=it.id==='stove'?[[home.kind===0?-1.169:-.752,v+.46]]:
   it.id==='wardrobe'?[[0,v+.55],[-.45,v+.56],[.45,v+.56]]:
   [[0,v+.46],[u+.44,0],[-u-.44,0],[0,-v-.46]]
  for(const [x,z] of spots){
   const target=local(it,x,z),steps=pathTo(pos,target,free)
   const [tx,tz]=steps[0]||[pos.x,pos.z]
   if(Math.hypot(tx-target.x,tz-target.z)>.235)continue
   route=steps;arrival=it;panel.replaceChildren();say('Menuju '+it.name.toLowerCase()+'…');return
  }
  say('Jalur terhalang. Geser perabot di mode edit.')
 }
 function inspect(it){
  route=[];arrival=null
  heading(it.name)
  if(it.action)button(panel,'useItem',it.action,()=>approach(it))
  else say('Dekorasi · Bisa dipindahkan atau disimpan')
  button(panel,'adjust','Atur',()=>{mode(true);select(it)})
  button(panel,'dismiss','Tutup',cancel)
 }
 function pick(e){
  ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam)
  const target=ray.ray.intersectPlane(floor,new T.Vector3())
  if(selected){
   if(target){
    selected.x=Math.round(target.x*10)/10;selected.z=Math.round(target.z*10)/10
    preview()
   }
   return
  }
  let best=Infinity,hit
  for(const it of items)if(!it.stored){
   const first=ray.intersectObjects(it.meshes,false)[0]
   if(first&&first.distance<best){best=first.distance;hit=it}
  }
  if(action)stop()
  cancel()
  if(hit&&(editing||hit.id!=='rug')){if(editing)select(hit);else inspect(hit);return}
  if(target&&!editing&&target.x>=0&&target.z>=0&&target.x<=w&&target.z<=d){
   arrival=null;route=pathTo(pos,target,free)
  }
 }
 canvas.oncontextmenu=e=>e.preventDefault()
 canvas.onpointerdown=e=>{
  if(drag)return
  canvas.setPointerCapture(e.pointerId)
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch,moved:false}
 }
 canvas.onpointermove=e=>{
  if(!drag||e.pointerId!==drag.id)return
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  if(!drag.moved&&Math.hypot(dx,dy)<6)return
  drag.moved=true
  yaw=drag.yaw-dx*.009;pitch=T.MathUtils.clamp(drag.pitch+dy*.006,.33,1.38);camera()
 }
 canvas.onpointerup=e=>{
  if(e.pointerId!==drag?.id)return
  if(!drag.moved&&e.button===0)pick(e)
  drag=null
 }
 canvas.onlostpointercapture=canvas.onpointercancel=e=>{if(e.pointerId===drag?.id)drag=null}
 canvas.onwheel=e=>{zoom=T.MathUtils.clamp(zoom*Math.exp(-e.deltaY*.001),.72,1.85);camera()}
 window.onkeydown=e=>{
  if($('studio').open)return
  const k=e.key.toLowerCase()
  if(k==='escape'){
   if(action)stop()
   else if(panel.childElementCount)cancel()
   else if(editing)mode(false)
   else if(arrival)stop()
   else $('exitHome').click()
   return
  }
  if(k==='q'||k==='e'){yaw+=k==='q'?-.105:.105;camera()}
  if(k==='r'&&selected)$('turnItem').click()
  if(editing)return
  if(k==='shift')keys.add(k)
  if(['a','s','d','w','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){
   stop();cancel();keys.add(k)
  }
 }
 window.onkeyup=e=>keys.delete(e.key.toLowerCase())
 window.onblur=()=>keys.clear()
 function frame(now){
  const dt=Math.min(.066,(now-prev)/1000)
  prev=now
  const key=(a,b)=>keys.has(a)||keys.has(b)?1:0
  const u=key('d','arrowright')-key('a','arrowleft'),v=key('s','arrowdown')-key('w','arrowup')
  const x=pos.x,z=pos.z
  let step=dt*2.72
  if(u||v){
   step*=(keys.has('shift')?1.65:1)/Math.hypot(u,v)
   const dx=step*(c*u+s*v),dz=step*(c*v-s*u)
   if(free(x+dx,z))pos.x+=dx
   if(free(pos.x,z+dz))pos.z+=dz
  }else if(route.length){
   const [a,b]=route.at(-1),len=Math.hypot(a-x,b-z)
   const f=Math.min(1,step/Math.max(len,.00001))
   pos.x+=(a-x)*f;pos.z+=(b-z)*f
   if(f===1)route.pop()
  }
  p.move(dt,pos.x-x,pos.z-z)
  if(!route.length&&arrival)begin(arrival)
  if(action?.it.id==='stove'){
   action.time+=dt
   const pot=local(action.it,home.kind===0?-1.19:-.768,0)
   steam.forEach((puff,i)=>{
    const t=(action.time*.77+i/steam.length)%1
    puff.visible=true
    puff.position.set(pot.x+Math.sin(t*7)*.084,1.52+t*.864,pot.z+Math.cos(t*5)*.084)
    puff.scale.setScalar(.58+t*.914);puff.material.opacity=.87*(1-t)
   })
   if(action.time>=5){stop();say('Sup hangat sudah matang!')}
  }
  world.updateMatrixWorld(true);sync();renderer.render(world,cam)
  requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
}
