import {salonHair,headwear,eyewear} from './boutique.js'
import {dress} from './tailoring.js'
import * as T from 'three'
import {colors} from './wardrobe.js'
const pi=Math.PI, tau=2*pi
const normal=new T.MeshLambertMaterial({vertexColors:true})
const solid=(key,index)=>colors[key][index+1]
const dark='#32212a',white='#fff3d7'
const tone=(c,m)=>new T.Color(c).multiplyScalar(m)
const pairs=[-1,1]
// Paint the features onto the head UVs so they follow the cheeks and turn in profile.
function portrait(p,skin){
 const canvas=document.createElement('canvas')
 canvas.width=640;canvas.height=240
 const c=canvas.getContext('2d')
 c.scale(.625,.625);c.translate(512,192);c.fillStyle=skin;c.fillRect(-512,-192,1024,384)
 function oval(x,y,w,h,color){
 c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fillStyle=color;c.fill()
 }
 function arc(x,y,m,n,a,b,w,color=dark){
 c.strokeStyle=color;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(m,n,a,b);c.stroke()
 }
 function draw(shut,opening=1){
 c.fillStyle=skin;c.fillRect(-512,-192,1024,384)
 for(const k of pairs){
 c.save();c.scale(k,1)
 const blush=c.createRadialGradient(93,56,2,93,56,39)
 blush.addColorStop(0,'#ed584887');blush.addColorStop(1,'#f7785700')
 c.save();c.translate(0,21);c.scale(1,.62);oval(93,56,39,39,blush);c.restore()
 if(p.detail===1)for(const [x,y] of [[83,52],[98,60],[114,49],[95,45]])oval(x,y,2.4,2.6,'#733722a6')
 const s=p.eyes,ey=18
 arc(39,s===1?-19:-25,62,s===2?-26:-37,88,s===1?-32:-27,s===1?9:6)
 if(shut===true||shut===1||s===3)arc(42,22,63,s===3?-12:32,85,21,8)
 else{
 if(shut){c.translate(0,ey);c.scale(1,1-shut);c.translate(0,-ey)}
 const h=[28,20,17,0,28][s],w=[18,20,17,0,20][s]
 oval(63,ey,w+5,h+1,'#fff4e1')
 oval(62,ey-1,w,h,dark);oval(62,ey+5,w-3,h-7,'#774328')
 oval(62,ey-4,w-5,h-4,'#251e27')
 oval(62-k*6,ey-h*.51,5.9,6.7,'white');oval(62+k*6,ey+h*.48,2.9,3.3,'#ffdd96')
 arc(42,ey-h*.61,61,ey-h*1.48,84,ey-h*.57,6)
 if(s===4){arc(75,ey-h*.79,91,-3,94,-12,6);arc(78,ey-h*.42,88,5,94,0,4)}
 }
 c.restore()
 }
 oval(0,47,6,3.6,'#9b472b80')
 if(p.mouth===0)arc(-21,68,-1,91,21,68,5)
 if(p.mouth===1){
 c.save();c.translate(0,65);c.scale(.8+.2*opening,.14+.86*opening);c.translate(0,-65)
 c.beginPath();c.moveTo(-28,65);c.quadraticCurveTo(0,70,28,65);c.bezierCurveTo(24,105,-24,105,-28,65)
 c.fillStyle='#622733';c.fill();c.save();c.clip();oval(0,95,19,12,'#ff817b');oval(0,64,24,10,'#fff6e0');c.restore();c.restore()
 }
 if(p.mouth===2)arc(-13,74,0,71,13,74,5)
 if(p.mouth===3)arc(-20,74,4,84,22,65,5)
 if(p.mouth===4){oval(0,78,11,13,'#692c30');oval(0,85,6,4,'#e16c63')}
 if(p.detail===2)oval(-43,87,3.9,4.2,dark)
 if(p.detail===3)for(const k of pairs)arc(5*k,57,21*k,52,37*k,67,12)
 if(p.detail===4)arc(-84,80,0,157,84,80,18)
 }
 draw(false)
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace
 const mat=new T.MeshLambertMaterial({map:tex});let closed=false,lastOpening=1
 return {mat,blink(b,opening=1){if(closed!==b||lastOpening!==opening){closed=b;lastOpening=opening;draw(b,opening);tex.needsUpdate=true}},dispose(){mat.dispose();tex.dispose()}}
}
function group(parent,x=0,y=0,z=0){
 const part=new T.Group();parent.add(part);part.position.set(x,y,z);return part
}
// Join rigid shapes by moving part, with one vertex colour per surface.
function piece(parent){
 const pos=[],rgb=[],indices=[],normals=[]
 function add(geo,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
 const m=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(w,h,d))
 const col=new T.Color(c),v=new T.Vector3(),attr=geo.attributes.position
 // Keep shared vertices and smooth normals, including the seam around each sleeve.
 if(!geo.attributes.normal)geo.computeVertexNormals()
 const nm=new T.Matrix3().getNormalMatrix(m),base=pos.length/3
 const index=geo.index?.array
 for(let i=0;i<(index?.length??attr.count);i++)indices.push(base+(index?index[i]:i))
 for(let i=0;i<attr.count;i++){
  v.fromBufferAttribute(attr,i).applyMatrix4(m)
  pos.push(v.x,v.y,v.z);rgb.push(col.r,col.g,col.b)
  v.fromBufferAttribute(geo.attributes.normal,i).applyNormalMatrix(nm)
  normals.push(v.x,v.y,v.z)
 }
 geo.dispose()
 }
 function ell(c,x,y,z,w,h,d,rz=0,rx=0,ry=0){add(new T.SphereGeometry(.5,9,6),c,x,y,z,w,h,d,rx,ry,rz)}
 function box(c,x,y,z,w,h,d,rz=0,rx=0,ry=0){add(new T.BoxGeometry(),c,x,y,z,w,h,d,rx,ry,rz)}
 function cone(c,x,y,z,w,h,d,t=1,rz=0){add(new T.CylinderGeometry(t*.5,.5,1,10),c,x,y,z,w,h,d,0,0,rz)}
 function done(){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(indices);g.setAttribute('normal',new T.Int16BufferAttribute(normals.map(v=>Math.round(v*32767)),3,true))
 parent.add(new T.Mesh(g,normal))
 return g
 }
 return {ell,box,cone,done,add}
}
function faceGeo(form){
 const pos=[],uv=[],idx=[]
 const profile=[[0,-.34],[.144,-.321],[.254,-.271],[.333,-.198],[.376,-.105],[.391,.01],[.382,.147],[.322,.246],[.204,.31],[0,.351]]
 if(form===1)profile.splice(1,4,[.093,-.324],[.196,-.284],[.29,-.207],[.357,-.105])
 if(form===2)profile.splice(1,4,[.165,-.319],[.28,-.254],[.377,-.181],[.4,-.105])
 if(form===3)profile.splice(1,4,[.202,-.333],[.313,-.295],[.351,-.231],[.371,-.105])
 for(let j=0;j<profile.length;j++)for(let i=0;i<=32;i++){
 const [r,y]=profile[j],a=i*tau/32-pi
 pos.push(Math.sin(a)*r,y,Math.cos(a)*r*.924)
 uv.push(i/32,y/.8+.5)
 let n=j*33+i
 if(j&&i)idx.push(n-34,n-33,n,n-34,n,n-1)
 }
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals()
 return geo
}
function hairMesh(H,p,c,cloth){
 const scarf=p.hair===6, short=p.hair===5, cap=p.hat>0
 const volume=scarf?1.17:short?1.11:1.1
 const darkHair=tone(c,.69)
 // Variable hairline above forehead, lower at ears and nape.
 const positions=[],indices=[]
 for(let j=0;j<=7;j++)for(let i=0;i<=24;i++){
 const a=i*tau/24-pi, f=Math.min(1,Math.max(0,(Math.abs(a)-.78)/.62))
 const angle=(1.17+f*(scarf?1.6:short?.85:.91))*j/7
 const r=Math.sin(angle)*volume*(scarf?1:1-.178*Math.max(0,j-6))
 positions.push(.395*r*Math.sin(a),.02+Math.cos(angle)*(cap?.396:short?.405:.438),-.018+.382*r*Math.cos(a))
 const n=j*25+i
 if(j&&i)indices.push(n-26,n-1,n,n-26,n,n-25)
 }
 const hair=new T.BufferGeometry()
 hair.setAttribute('position',new T.Float32BufferAttribute(positions,3));hair.setIndex(indices)
 H.add(hair,c,0,0,0,1,1,1)
 if(scarf){
 for(const k of pairs){
 H.ell(c,k*.348,-.133,.023,.222,.69,.513,k*.12)
 H.ell(tone(c,1.12),k*.19,.232,.256,.484,.17,.209,-k*.36)
 }
 H.ell(c,0,-.282,-.16,.81,.48,.47)
 H.ell(c,0,-.349,.03,.735,.187,.636,-.14)
 H.ell(0xfeca4c,-.252,-.328,.285,.052,.052,.039)
 }else{
 for(const k of pairs){
 if(!short)H.ell(darkHair,k*.332,.062,.126,.126,.322,.206,-k*.24)
 if([2,7].includes(p.hair))H.ell(c,k*.342,-.042,-.101,.24,.64,.493,k*.16)
 }
 if(cap){
 for(const k of pairs)H.ell(c,k*.225,.155,.206,.228,.142,.198,-k*.4)
 }else if(p.hair===0){
 H.ell(c,-.089,.251,.274,.599,.24,.248,.31)
 H.ell(tone(c,1.13),-.155,.186,.313,.43,.135,.171,.35)
 H.ell(c,.265,.229,.224,.283,.209,.219,-.69)
 }else if(p.hair===1||p.hair===4||p.hair===7){
 for(const k of pairs)H.ell(c,k*.19,.23,.249,.447,.226,.223,-k*.59)
 }else if(p.hair===2){
 H.ell(c,0,-.057,-.188,.85,.643,.527)
 for(let i=-3;i<=3;i++)H.ell(c,i*.095,.206+Math.abs(i)*.008,.301-i*i*.012,.167,.214,.169,-i*.108)
 }else if(p.hair===3){
 for(let i=0;i<11;i++){
 const a=tau*i/11;H.ell(i%2?c:tone(c,1.15),.341*Math.sin(a),.228+.021*Math.cos(5*a),.318*Math.cos(a),.255,.24,.242)
 }
 if(!cap)H.ell(c,0,.339,0,.685,.365,.612)
 }
 if(p.hair===4){
 H.ell(cloth,0,.368,-.18,.345,.128,.338)
 H.ell(c,0,.48,-.215,.459,.379,.425)
 }
 if(p.hair===7)for(const k of pairs){
 H.ell(cloth,k*.416,.012,-.18,.147,.149,.156)
 H.ell(c,k*.464,-.194,-.19,.245,.451,.227,k*.27)
 }
 }
 if(p.hair>=8)salonHair(H,p.hair,c,cloth,cap)
 if(p.hat>=4)headwear(H,p.hat,cloth)
 if(p.hat===1){
 H.add(new T.SphereGeometry(.5,16,6,0,tau,0,pi/2),cloth,0,.264,-.024,.96,.543,.94)
 H.cone(cloth,0,.256,-.019,.961,.111,.946,.964)
 H.ell(cloth,0,.211,.345,.816,.081,.543,0,.094)
 H.ell(white,0,.337,.414,.118,.101,.053)
 H.ell(cloth,0,.539,-.03,.075,.036,.075)
 }else if(p.hat===2){
 H.cone('#211e2a',0,.363,-.025,.934,.292,.838,.914)
 H.cone('#493e4c',0,.256,-.025,.939,.032,.84)
 }else if(p.hat===3){
 H.ell(cloth,0,.348,-.024,1.006,.315,.94,.115)
 H.ell(white,-.243,.365,.368,.093,.093,.046)
 }
}
export function makeAvatar(p,signature){
 const root=new T.Group(),skin=solid('skin',p.skin),hair=signature?.hair??solid('tint',p.tint),top=signature?.top??solid('top',p.top),pants=solid('bottom',p.bottom),accent=solid('extra',p.extra)
 const [wide,shoulders,depth,thick]=[[1,1,1,1],[.81,.86,.86,.85],[1.32,1.17,1.3,1.19],[1.03,1.35,1.04,1.16],[1.49,1.25,1.43,1.32]][p.body]
 const h=[.83,1,1.22][p.height], L=.53*h,H=.57*(.55+.45*h),r=.24*wide,b=.194*depth
 const torso=group(root,0,L),head=group(torso,0,H+.315,.019)
 const body=piece(torso),skull=piece(head)
 head.scale.set(...[[1,1,1],[.91,1.09,.98],[1.08,.966,1.02],[1.018,.987,.988]][p.face])
 head.scale.multiplyScalar(.965)
 const mask=portrait(p,skin)
 head.add(new T.Mesh(faceGeo(p.face),mask.mat))
 for(const k of pairs)if(p.hair!==6&&p.hair!==2&&p.hair!==7){
 skull.ell(skin,k*.381,-.057,.003,.15,.195,.126)
 skull.ell(tone(skin,.72),k*.405,-.059,.056,.071,.105,.035)
 }
 hairMesh(skull,p,hair,accent)
 if(p.glasses>=4)eyewear(skull,p.glasses,accent)
 else if(p.glasses){
 const frame=p.glasses===1?'#60372a':'#23232c'
 for(const k of pairs){
 let x=.149*k
 if(p.glasses===1)skull.add(new T.TorusGeometry(.128,.012,5,18),frame,x,-.039,.354,1,1,.94,0,k*.23,0)
 else{
 for(let j of pairs){
 skull.box(frame,x,-.039+.095*j,.354,.256,.023,.024,0,0,k*.23)
 skull.box(frame,x+j*.122,-.039,.354-j*.028*k,.021,.191,.025)
 }
 if(p.glasses===3)skull.box('#263747',x,-.04,.353,.237,.18,.012,0,0,k*.23)
 }
 skull.box(frame,k*.326,-.015,.198,.022,.027,.312,0,0,-k*.309)
 }
 skull.box(frame,0,-.018,.384,.068,.021,.026)
 }
 signature?.head(skull)
 skull.done()
 const cut=dress(body,p,{H,L,r,b,shoulders,thick,top,pants,skin,accent})
 const limbs=[]
 for(const k of pairs){
 const segment=(L-.086)/2
 const leg=group(root,k*.114*thick,L,0),arm=group(torso,k*cut.armX,H*.807,0)
 const knee=group(leg,0,-segment),ankle=group(knee,0,-segment)
 const A=piece(arm),F=piece(leg),shin=piece(knee),shoe=piece(ankle)
 let elbow
 if(signature){
  const length=H*.399,covered=p.outfit===3,cloth=covered?top:skin
  elbow=group(arm,0,-length,0)
  const fore=piece(elbow)
  A.ell(top,0,0,0,.205*thick,.218,.217*thick)
  A.cone(top,0,-length*.47,0,.186*thick,length*.97,.202*thick)
  A.cone(tone(top,.7),0,-length*.89,0,.19*thick,.037,.203*thick)
  const dia=(covered?.18:.135)*thick
  fore.ell(cloth,0,0,0,dia,dia,dia)
  fore.cone(cloth,0,-length*.43,0,dia*.87,length*.86,dia)
  fore.ell(skin,0,-length,.019,.15*thick,.173,.161*thick)
  fore.done()
 }else cut.sleeve(A)
 A.done()
 const cargo=p.leg===3||p.leg===7
 const flared=p.leg===5
 const fabric=p.leg===0||cargo||flared?pants:skin
 if(p.leg===7)F.cone(pants,0,-segment*.52,0,.216*thick,segment*1.29,.221*thick,1.04)
 if(p.leg===3){
  F.cone(pants,0,-segment*.56,0,.208*thick,segment*1.24,.237*thick)
  F.box(tone(pants,.8),k*.097*thick,-segment*.614,0,.059,.124,.161)
  F.box(tone(pants,1.24),k*.111*thick,-segment*.42,0,.057,.038,.173)
 }
 F.cone(fabric,0,-segment*.48,0,.166*thick,segment+.026,.19*thick,1.11)
 if(p.leg===8)F.cone(pants,0,-L*.23,0,.223*thick,L*.521,.244*thick,.96)
 if(p.leg===1)F.cone(pants,0,-L*.169,0,.21*thick,L*.412,.23*thick)
 F.ell(fabric,0,-segment,0,.17*thick,.157,.184*thick)
 shin.cone(fabric,0,-segment*.5,0,(flared?.247:.158)*thick,segment+.018,(flared?.282:.176)*thick,flared?.68:1.06)
 if(!flared)shin.cone(p.leg===0||cargo?tone(pants,.75):white,0,-segment+.064,0,.188*thick,.081,.192*thick)
 shoe.ell(accent,0,0,.038,.217*thick,.159,.316)
 shoe.cone(white,0,-.05,.041,.218*thick,.05,.316)
 for(const j of [-1,1])shoe.box(white,0,.055-j*.009,.117+j*.021,.112,.018,.024)
 shoe.box(white,k*.099*thick,0,.029,.013,.026,.106,0,-.29)
 F.done();shin.done();shoe.done()
 limbs.push({leg,knee,ankle,arm,elbow,k})
 }
 if(p.bag===6)for(const k of pairs)body.ell(accent,k*.105,H*.914,-cut.depth-.058,.107,.28,.088,-k*.21)
 if(p.bag===1||p.bag===6){
 body.box(accent,0,H*.5,-cut.depth-.036,.39,.392,.203)
 body.box(tone(accent,.73),0,H*.41,-cut.depth-.145,.295,.187,.067)
 }
 if(p.bag===3){
 const casePart=piece(root),x=r+.233
 casePart.box(accent,x,.317,-.377,.379,.5,.277)
 for(const k of pairs){
 casePart.box(dark,x+k*.109,.636,-.244,.024,.299,.024,0,.56)
 casePart.box(tone(accent,.72),x+k*.109,.309,-.52,.024,.365,.027)
 casePart.ell(dark,x+k*.139,.067,-.371,.093,.123,.12)
 }
 casePart.box(dark,x,.756,-.175,.253,.043,.047);casePart.done()
 }
 signature?.body(body,H,cut.depth)
 let prop
 if(signature?.prop){
  prop=group(torso)
  const mesh=piece(prop)
  signature.prop(mesh,cut.depth);mesh.done()
 }
 const garment=body.done()
 // Only loose hems need deformation. Keep the original vertices for idle frames.
 const hem=[]
 const coords=garment.attributes.position
 if(cut.drape)for(let i=0;i<coords.count;i++){
  const y=coords.getY(i)
  if(y<-.028)hem.push([i,coords.getX(i),y,coords.getZ(i),Math.min(1,-y/(L*.48))])
 }
 let settled=true
 let t=0,phase=0,blend=0,pace=0
 const reach=L-.086
 return {root,head,handArm:limbs.find(l=>l.k===1).arm,armLength:H*.798,hipHeight:L,height:L+H+.78+(p.hair===4?.21:p.hat?.103:0),
 openEyes(){mask.blink(false)},
 animate(dt,speed=0,preview=false){
 t+=dt
 // Blend independently of frame rate. Keep the last stride shape while settling.
 const moving=speed>.035
 blend+=((moving?1:0)-blend)*(1-Math.exp(-dt*(moving?17:20)))
 if(moving)pace=pace===0?speed:pace+(speed-pace)*(1-Math.exp(-dt*16))
 if(blend<.001&&!moving){blend=0;pace=0;phase=0}
 const run=T.MathUtils.smoothstep(pace,1.18,3.3)
 const cadence=(.78+.39*pace)/Math.sqrt(h)
 const stride=pace/cadence
 const contact=Math.min(.5-.24*run,reach*1.14/Math.max(.01,stride))
 phase=(phase+dt*cadence*blend)%1
 const a=tau*phase,weight=Math.cos(a),swing=Math.sin(a)
 const breath=Math.sin(t*2.64),drive=blend*Math.min(1,pace*1.25)
 const hip=drive*(-.032+(.021-.035*run)*Math.cos(2*a))
 torso.position.y=L+hip+.009*breath*(1-blend)
 torso.position.x=.018*weight*drive
 torso.rotation.set((.038+.074*run)*drive,.091*swing*drive,-.026*weight*drive)
 head.rotation.x=(preview?-.065:-.21)+.016*breath-.072*drive
 head.rotation.y=-torso.rotation.y*.68
 head.rotation.z=.023*Math.sin(2*t)-torso.rotation.z*.56
 for(const {leg,knee,ankle,arm,k}of limbs){
 // In stance the shoe moves back at ground speed. The swing curve matches
 // that velocity at both ends, then lifts the heel before the toe passes.
 const u=(phase+(k===1?.5:1))%1-.5
 const half=contact*.5
 const v=T.MathUtils.clamp((u-half)/(1-contact),0,1)
 const pass=u< -half?(u+1-half)/(1-contact):v
 const lift=Math.sin(pi*pass)**2
 const offset=stride*blend*(-u+pass*pass*(3-2*pass)-(u< -half?1:0))
 const excess=Math.max(0,Math.abs(offset)/reach-.57)
 const z=excess?Math.sign(offset)*reach*(.57+.19*Math.tanh(excess/.19)):offset
 const y=reach+hip-lift*drive*reach*(.21+.18*run)-excess*reach*.47
 const length=Math.hypot(y,z)
 const extension=.5*(length+reach+Math.hypot(length-reach,.014*drive))
 const bend=Math.acos(Math.min(1,length/extension))
 const angle=-Math.atan2(z,y)
 leg.position.y=L+hip
 leg.rotation.x=angle-bend
 knee.rotation.x=2*bend
 // A small extension at full reach keeps the sole on the pavement.
 knee.position.y=ankle.position.y=-extension*.5
 ankle.rotation.x=-angle-bend+drive*lift*(.13+.24*Math.sin(tau*pass))
 const rest=.054*Math.sin(t*2)
 arm.rotation.x=p.bag===3&&k===1?.29:rest*(1-blend)-k*drive*(.4+.18*run)*Math.sin(a-.14)
 arm.rotation.z=k*(.124+(wide-shoulders)*.48+.05*thick+.027*drive)
 }
 const pose=root.userData.pose
 if(pose==='sit'){
  for(const {leg,knee,ankle,arm} of limbs){
   leg.rotation.x=-1.48;knee.rotation.x=1.32;ankle.rotation.x=.16;arm.rotation.x=-.56
  }
 }else if(pose==='cook'){
  for(const {arm,k} of limbs)arm.rotation.x=-1.24+k*.33*Math.sin(t*6)
 }else if(pose==='sleep'){
  head.rotation.x=.04
  torso.position.y=L+.008*Math.sin(t*1.9)
 }
 if(hem.length&&(blend||!settled||pose==='sit')){
  const left=-Math.sin(limbs[0].leg.rotation.x),right=-Math.sin(limbs[1].leg.rotation.x)
  for(const [i,x,y,z,w] of hem){
   const f=T.MathUtils.clamp(.5+3*x,0,1)
   const advance=(1-f)*left+f*right
   const flare=Math.max(0,advance)*Math.max(0,z)*.65
   coords.setXYZ(i,x-.019*w*swing*drive,y+w*.042*advance*advance,z+w*(advance*.11+flare))
  }
  coords.needsUpdate=true
  settled=!blend&&pose!=='sit'
 }
 if(signature)signature.gesture(limbs,t,head,torso,prop)
 if(signature){
  const b=t%4.09
  mask.blink(root.userData.close&&b<.21?Math.round(5*Math.sin(b*pi/.21)**2)/5:0,signature.speech?.())
 }else if(preview||root.userData.close)mask.blink(pose==='sleep'||t%3.72>3.56)
 },dispose(){
 root.removeFromParent()
 root.traverse(o=>o.geometry?.dispose())
 mask.dispose()
 }}
}
