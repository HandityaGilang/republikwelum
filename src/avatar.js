import {hairstyle,headwear,eyewear} from './boutique.js'
import {dress} from './tailoring.js'
import {piece,faceShape,onFace,tone,mix,pair} from './sculpt.js'
import * as T from 'three'
import {colors} from './wardrobe.js'
const pi=Math.PI, tau=2*pi
const solid=(key,index)=>colors[key][index+1]
const dark='#2a1a1c',white='#fff3d7'
// Flat ink features on the front plane of the head. One unit is a thousandth
// of a head unit; the eye line sits below the middle of the face.
const stroke=17,eyeX=150,eyeY=48
function portrait(p,skin,hair){
 const canvas=document.createElement('canvas')
 canvas.width=480;canvas.height=320
 const c=canvas.getContext('2d')
 c.scale(.48,.48);c.translate(500,307)
 const bristle=mix(hair,dark,.55).getStyle()
 function oval(x,y,w,h,color){
 c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fillStyle=color;c.fill()
 }
 function arc(x,y,m,n,a,b,w=stroke,color=dark){
 c.strokeStyle=color;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(m,n,a,b);c.stroke()
 }
 // Closed outline from curve segments of [control x, control y, x, y].
 function form(x,y,curves,color){
 c.beginPath();c.moveTo(x,y);for(const q of curves)c.quadraticCurveTo(...q);c.fillStyle=color;c.fill()
 }
 function eye(s,k,shut){
 if(shut===true||shut===1||s===3){
 if(s===3)arc(eyeX-40,eyeY+14,eyeX,eyeY-40,eyeX+40,eyeY+14)
 else arc(eyeX-38,eyeY+4,eyeX,eyeY+30,eyeX+38,eyeY+4)
 return
 }
 c.save()
 if(shut){c.translate(0,eyeY);c.scale(1,1-shut);c.translate(0,-eyeY)}
 const [w,h]=[[36,46],[34,36],[36,40],[],[34,43]][s]
 oval(eyeX,eyeY,w,h,dark)
 if(s===1)form(eyeX-36,eyeY+4,[[eyeX-20,eyeY-48,eyeX+58,eyeY-34],[eyeX+44,eyeY+6,eyeX+22,eyeY+26]],dark)
 if(s===2){
 c.fillStyle=skin;c.fillRect(eyeX-60,eyeY-60,120,41)
 arc(eyeX-40,eyeY-18,eyeX,eyeY-22,eyeX+42,eyeY-16)
 }
 if(s===4){arc(eyeX+22,eyeY-30,eyeX+42,eyeY-34,eyeX+56,eyeY-48,11);arc(eyeX+30,eyeY-10,eyeX+48,eyeY-12,eyeX+62,eyeY-22,11)}
 // The light comes from the same side on both eyes.
 oval(eyeX-k*11,eyeY-(s===2?-2:h*.36),s===2?9:12,s===2?9:13,white)
 if(s===0)oval(eyeX+k*13,eyeY+19,6,7,white)
 c.restore()
 }
 function draw(shut,opening=1){
 c.fillStyle=skin;c.fillRect(-510,-310,1020,690)
 const s=p.eyes
 for(const k of pair){
 c.save();c.scale(k,1)
 oval(226,122,42,25,'#e2513a42')
 if(p.detail===1)for(const [x,y] of [[200,112],[226,130],[250,110]])oval(x,y,7,7,'#6b332073')
 eye(s,k,shut)
 const [a,b,d]=[[-24,-46,-28],[-24,-49,-32],[-22,-26,-20],[-34,-62,-38],[-28,-54,-36]][s]
 arc(eyeX-42,eyeY-48+a+24,eyeX,eyeY-54+b+24,eyeX+44,eyeY-48+d+24,22,bristle)
 c.restore()
 }
 // A scarf leaves no room for a solid beard, so this one is painted on its line.
 if(p.detail===4&&p.hair===6)form(-450,78,[[-330,138,-220,170],[-150,188,-122,200],[-84,264,0,264],[84,264,122,200],[150,188,220,170],[330,138,450,78],[450,380,450,380],[-450,380,-450,380]],bristle)
 const m=184
 if(p.mouth===0)arc(-46,m,0,m+44,46,m)
 if(p.mouth===1){
 c.save();c.translate(0,m-8);c.scale(.86+.14*opening,.16+.84*opening);c.translate(0,8-m)
 const lips=[[0,m+2,58,m-10],[54,m+58,0,m+58],[-54,m+58,-58,m-10]]
 form(-58,m-10,lips,'#64232b');c.save();c.clip();oval(0,m+58,36,24,'#e5735f');c.fillStyle=white;c.fillRect(-60,m-14,120,19);c.restore();c.restore()
 }
 if(p.mouth===2)arc(-30,m+4,0,m+16,30,m+4)
 if(p.mouth===3)arc(-36,m+12,14,m+30,46,m-8)
 if(p.mouth===4){oval(0,m+10,23,27,'#64232b');oval(0,m+22,14,10,'#e5735f')}
 if(p.detail===2)oval(92,m+22,9,9,dark)
 if(p.detail===3)for(const k of pair){
 c.save();c.scale(k,1);form(0,138,[[34,122,62,142],[80,158,104,150],[92,184,58,174],[24,166,0,164]],bristle);c.restore()
 }
 }
 draw(false)
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 const mat=new T.MeshLambertMaterial({map:tex});let closed=false,lastOpening=1
 return {mat,blink(b,opening=1){if(closed!==b||lastOpening!==opening){closed=b;lastOpening=opening;draw(b,opening);tex.needsUpdate=true}},dispose(){mat.dispose();tex.dispose()}}
}
function group(parent,x=0,y=0,z=0){
 const part=new T.Group();parent.add(part);part.position.set(x,y,z);return part
}
// A beard is one carved shell from sideburn to sideburn. Its upper edge dips
// under the mouth; its lower edge turns in below the jaw of each face shape.
const cheek=[[0,-.264],[.17,-.256],[.31,-.198],[.55,-.17],[.82,-.138],[1.08,-.08],[1.3,-.045]]
function beard(H,form,c){
 const line=[...cheek.slice(1).reverse().map(([a,y])=>[-a,y]),...cheek]
 const grid=[0,.35,.7,1].map(t=>line.map(([a,top])=>{
  const near=1-Math.abs(a)/1.3,low=Math.max(-.38+.1*(1-near)**3,onFace(form,a,-1)[1])
  return onFace(form,a,top+(low-top)*t,(.026+.028*Math.sin(Math.PI*Math.min(1,t*.8)))*(.42+.58*near**.5+.35*t*t))
 }))
 H.sheet(c,grid,{thick:.08,from:[0,-.1,0],limit:.5})
}
function shoe(S,c,thick,tongue){
 const w=.068*thick
 S.stack(white,[[-.08,w*.94,.112,0,.036],[-.066,w*1.04,.122,0,.036],[-.034,w*1.04,.122,0,.036]],{n:12,p:2.6})
 S.stack(c,[[-.034,w*.96,.113,0,.034],[0,w*.96,.108,0,.029],[.034,w*.98,.08,0,.013],[.062,w,.066,0,.001]],{n:12,p:2.5})
 if(tongue)S.block(white,0,.03,.107,.06*thick,.022,.056,{cut:.3,rx:.66})
}
function trouser(F,S,p,k,seg,thick,cloth,skin){
 const style=p.leg,skirt=[2,4,6,9].includes(style),t=thick
 const rings=(m,rows,c,n=8)=>m.stack(c,rows.map(([y,w,d=w*1.08])=>[y,w*t,d*t]),{n,p:2.5})
 const bare=()=>{
 rings(F,[[-seg-.02,.05],[-seg,.063],[0,.072]],skin)
 rings(S,[[-seg+.03,.05],[-.012,.063],[.02,.05]],skin)
 rings(S,[[-seg+.03,.06],[-seg+.1,.061]],white)
 }
 if(skirt)return bare()
 if(style===1||style===8){
 bare()
 const end=style===1?-seg*.74:-seg*.96
 rings(F,[[end,.1],[end+.03,.101],[-.01,.09,.088],[.035,.066,.06]],cloth)
 return
 }
 const roomy=style===3?1.12:style===7?1.08:1,flare=style===5
 rings(F,[[-seg-.026,.066*roomy],[-seg,(flare?.08:.086)*roomy],[-.01,.092*roomy,.092],[.035,.068,.062]],cloth)
 rings(S,flare?[[-seg-.012,.122],[-seg+.03,.118],[-seg*.4,.097],[0,.082],[.026,.062]]:
  style===7?[[-seg+.08,.074],[-seg+.11,.09],[0,.092],[.026,.07]]:[[-seg,.079*roomy],[0,.086*roomy],[.026,.066*roomy]],cloth)
 if(style===7)rings(S,[[-seg+.045,.078],[-seg+.1,.078]],tone(cloth,.74))
 else if(!flare)rings(S,[[-seg-.006,.084*roomy],[-seg+.044,.085*roomy]],tone(cloth,.8))
 if(style===3)F.block(tone(cloth,.86),k*.104*t,-seg*.72,0,.034,.112,.12)
}
export function makeAvatar(p,signature){
 const root=new T.Group(),skin=solid('skin',p.skin),hair=signature?.hair??solid('tint',p.tint),top=signature?.top??solid('top',p.top),pants=solid('bottom',p.bottom),accent=solid('extra',p.extra)
 // One skeleton. A body type changes breadth, never the head or the joints.
 const [wide,shoulders,depth,thick]=[[1,1,1,1],[.84,.88,.9,.88],[1.22,1.08,1.24,1.13],[1.07,1.24,1.08,1.13],[1.38,1.2,1.4,1.26]][p.body]
 const h=[.83,1,1.22][p.height], L=.53*h,H=.57*(.55+.45*h),r=.222*wide,b=.2*depth
 const torso=group(root,0,L),head=group(torso,0,H+.334,.012)
 const body=piece(torso),skull=piece(head)
 const mask=portrait(p,skin,p.hair===6?dark:hair)
 head.add(new T.Mesh(faceShape(p.face),mask.mat))
 skull.loft(skin,[[0,-.102,.34,.034,.026],[0,-.104,.38,.02,.015]],{n:6})
 if(p.hair===14?p.hat||signature?.covered:![2,6,9,10,16,18].includes(p.hair))for(const k of pair)
 skull.loft(skin,[[k*.35,-.052,-.012,.05,.07],[k*.402,-.05,-.016,.058,.082],[k*.43,-.048,-.02,.038,.058]],{n:8})
 if(p.detail===4&&p.hair!==6)beard(skull,p.face,mix(hair,dark,.25))
 hairstyle(skull,p,hair,accent,signature?.covered)
 if(p.glasses)eyewear(skull,p.glasses,accent)
 if(p.hat)headwear(skull,p.hat,accent)
 signature?.head(skull)
 skull.done()
 const cut=dress(body,p,{H,L,r,b,shoulders,thick,top,pants,skin,accent,plain:!!signature})
 const limbs=[]
 for(const k of pair){
 const segment=(L-.086)/2
 const leg=group(root,k*Math.min(.112*thick,r*.95-.097*thick),L,0),arm=group(torso,k*cut.armX,H*.807,0)
 const knee=group(leg,0,-segment),ankle=group(knee,0,-segment)
 const A=piece(arm),F=piece(leg),shin=piece(knee),foot=piece(ankle)
 let elbow
 if(signature){
  elbow=group(arm,0,-H*.399,0)
  const fore=piece(elbow)
  cut.sleeve(A,k,fore);fore.done()
 }else cut.sleeve(A,k)
 A.done()
 trouser(F,shin,p,k,segment,thick,pants,skin)
 shoe(foot,accent,thick,p.leg!==5)
 F.done();shin.done();foot.done()
 limbs.push({leg,knee,ankle,arm,elbow,k})
 }
 if(p.bag===3){
 const casePart=piece(root),x=r+.2
 casePart.block(accent,x,.315,-.36,.32,.46,.22,{cut:.16})
 casePart.block(tone(accent,.72),x,.315,-.36,.33,.07,.23,{cut:.1})
 for(const j of pair){
 casePart.block(dark,x+j*.1,.62,-.3,.022,.26,.022)
 casePart.block(dark,x+j*.12,.055,-.36,.05,.07,.09)
 }
 casePart.block(dark,x,.75,-.3,.24,.036,.034);casePart.done()
 }
 signature?.body(body,H,cut)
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
 return {root,head,handArm:limbs.find(l=>l.k===1).arm,armLength:H*.798,hipHeight:L,height:L+H+.8+(p.hair===4?.2:p.hat?.1:0),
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
 arm.rotation.z=k*(cut.hang+.027*drive)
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
