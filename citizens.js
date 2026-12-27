import {baggage} from './bawaan.js'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {starter} from './Avatar-Lab/starter.js'
import {remake} from './Avatar-Lab/influencers.js'
import {piece,hairMesh,hats,useCityModels} from './avatar.js'
import {eyewear} from './boutique.js'
import {colors,preset} from './wardrobe.js'

import {garmentPrint} from './Avatar-Lab/prints.js'
import {gait} from './gait.js'
const textiles=new Map()
let source
export async function prepareCitizens(){
 const loader=new GLTFLoader()
 source=await Promise.all(CITY_GLB.map(data=>loader.parseAsync(Uint8Array.from(atob(data),c=>c.charCodeAt(0)).buffer,'')))
 source[0].animations=[
  ...source[0].animations.filter(c=>c.name==='Duduk'||c.name==='Diam'),
  gait('Jalan',.82,.55,0),gait('Cepat',1.78,.27,.53),gait('Lari',2.52,.20,1)
 ]
 useCityModels(create)

}
const color=(key,k)=>colors[key][k+1]||colors[key][1]
function citizen(p){
 const salon=p.hair>=8&&p.hair<20
 const style=[12,0,3,6,4,2,1,16][p.hair]??[11,5,7,8,9,10,13,14,15,17][p.hair-20]??2
 const shirt=[0,1,5,5,0,3,2,0,5,1,0,2,3,5,1,1,0,0,5,2,0,1,0,4][p.outfit]??0
 const look={body:[1,0,2,3,4][p.body],height:p.height,face:[0,2,1,3][p.face],hair:style,detail:p.brow,
  eyes:[1,0,2,4,9,2,3,4,5,6,7,8,9][p.eyes],nose:p.nose,lip:[0,4,1,2,5,3,1][p.mouth],
  shirt,set:p.ensemble,pants:[0,3,4,2,4,1,5,0,3,4,5][p.leg],shoes:p.shoes,ear:p.ear,
  specs:p.glasses<3?p.glasses:0}
 const tint=color('tint',p.tint),accent=color('extra',p.extra),inner=color('inner',p.inner)
 const models=source.map(({scene})=>({scene:clone(scene)}))
 const print=p.ensemble?5+p.ensemble:p.outfit===22?0:p.outfit===23?4:20+p.outfit
 const lining=!p.ensemble&&[1,8,9,13,14,15,19].includes(p.outfit)?inner:null
 const key=print+':'+lining
 if(!textiles.has(key))textiles.set(key,garmentPrint(lining,2))
 const {model,skeleton}=starter(models,null,null,{look,copy:true,salon,fit:(p.fit-1)*.064,
  print,paint:textiles.get(key),
  inner:[1,8,9,13,14,15,19].includes(p.outfit)&&!p.ensemble,
  colors:{skin:color('skin',p.skin),tone:color('top',p.top),inner,cloth:color('bottom',p.bottom),dye:tint,scarf:tint,kicks:accent,iris:color('iris',p.iris)}})
 const scale=model.scale.clone()
 model.scale.setScalar(1);model.updateMatrixWorld(true)
 const bone=n=>skeleton.getBoneByName(n)
 function mount(parent,y,size,fn){
  const g=new T.Group(),m=piece(g)
  g.position.y=y;g.scale.copy(size)
  fn(m);m.done();parent.attach(g)
 }
 const eyeLevel=1.01*scale.y+.25
 if(salon||p.hat||p.glasses>=3||p.detail||p.eyes===3){
  mount(bone('Head'),1.01+.28/scale.y,new T.Vector3(.84/scale.x,.78/scale.y,.81/scale.z),m=>{
   if(salon)hairMesh(m,p,tint,accent)
   else if(p.hat){
    if(p.hat===3){
     m.ell(accent,0,.306,-.02,1.012,.365,.955,.115)
     m.ell('#fff3d7',-.243,.329,.389,.093,.093,.046)
    }else hats(m,p,accent)
    if(p.hat<=3){
     m.cone(tint,0,.191,-.021,.856,.153,.798,.99)
     for(let j=-3;j<=3;j++)m.ell(tint,j*.092,.165+.005*Math.abs(j),.33-.014*j*j,.125,.104,.083,-.13*j)
    }
   }
   if(p.glasses>=4)eyewear(m,p.glasses,accent)
   for(const k of [-1,1]){
    if(p.glasses===3)m.box('#212836',k*.15,-.037,.374,.28,.17,.04,0,0,k*.18)
    if(p.detail===1)for(const [x,y] of [[.17,-.094],[.22,-.106],[.19,-.117]])m.ell('#924e33',k*x,y,.321-x*.07,.018,.017,.02)
    if(p.detail===3)m.ell('#49302a',k*.064,-.117,.333,.161,.042,.048,k*-.21)
    if(p.eyes===3)m.add(new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3(k*.091,-.04,.335),new T.Vector3(k*.144,.018,.334),new T.Vector3(k*.203,-.04,.318)),8,.012,5,false),'#372124',0,0,0,1,1,1)
   }
   if(p.glasses===3)m.box('#212836',0,-.025,.397,.109,.018,.026)
   if(p.detail===2)m.ell('#392321',-.196,-.118,.318,.025,.025,.016)
   if(p.detail===4)m.ell(tint,0,-.236,.251,.34,.142,.108)
  })
 }
 model.traverse(o=>{
  if(!o.isSkinnedMesh)return
  const name=o.geometry.name,attr=o.geometry.attributes.position
  if(p.eyes===3&&name.startsWith('02_Eye'))o.visible=false
  if(p.brow===1&&name==='02_Brow1'&&p.detail!==2){
   for(let j=0;j<attr.count;j++)if(attr.getY(j)<1.3)attr.setZ(j,0)
  }
  if(p.hat&&!salon&&name.startsWith('03_')&&p.hat!==9){
   for(let j=0;j<attr.count;j++){
    const f=T.MathUtils.smoothstep(attr.getY(j),1.01+.25/scale.y,1.01+.44/scale.y)
    attr.setXYZ(j,attr.getX(j)*(1-.18*f),attr.getY(j)-f*.052,attr.getZ(j)*(1-.20*f))
   }
  }
  if(name.startsWith('11_')&&[2,9].includes(p.leg)&&!p.ensemble){
   for(let j=0;j<attr.count;j++)attr.setY(j,attr.getY(j)-(p.leg===2?.081:-.025)*(1-T.MathUtils.smoothstep(attr.getY(j),.32,.58)))
  }
  if(name.startsWith('08_')&&[5,7,8].includes(p.leg)&&!p.ensemble){
   for(let j=0;j<attr.count;j++){
    const x=attr.getX(j),y=attr.getY(j),center=Math.sign(x)*.144
    const f=1+(p.leg===5?.19:-.13)*(1-T.MathUtils.smoothstep(y,.16,.37))
    attr.setXYZ(j,center+(x-center)*f,y-(p.leg===8?.039:0),attr.getZ(j)*f)
   }
  }
 })
 const carry=[1,2,3,6].includes(p.bag)?baggage(model,bone,p,look,accent):null
 if(p.bag&&!carry)mount(bone('Chest'),.576,new T.Vector3(.88,.88,.88),m=>{
  const d=look.body===4?.32:.226,ink='#263343'
   m.box(ink,0,.234,d+.013,.049,.63,.026,-.79)
   const x=p.bag===5?0:.155,y=p.bag===4?.047:.134
   m.box(accent,x,y,d+.06,p.bag===7?.38:.304,p.bag===4?.124:.213,.131)
   if(p.bag===5)m.add(new T.CylinderGeometry(.083,.083,.096,12),ink,x,y,d+.14,1,1,1,Math.PI/2)
   else m.box('#ffcd67',x,y,d+.13,.09,.032,.02)
 })
 model.scale.copy(scale)
 return {root:model,skeleton,eyeLevel,carry}
}
function create(input,signature){
 const p={...preset(0),...input}
 const npc=signature?remake(source,{name:signature.name,look:p,design:signature}):null
 const {root:body,skeleton,eyeLevel,carry}=npc||citizen(p)
 const root=new T.Group()
 root.add(body)
 // Conservative rest-space bounds cover the full walk, wave and seated poses.
 body.traverse(o=>{
  if(!o.isSkinnedMesh)return
  o.boundingSphere=new T.Sphere(new T.Vector3(0,.89,0),1.29)
  o.frustumCulled=true
 })
 const bone=n=>skeleton.getBoneByName(n)
 const head=bone('Head'),handArm=bone('Arm_L')
 const mixer=new T.AnimationMixer(body)
 const actions=Object.fromEntries(source[0].animations.map(c=>[c.name,mixer.clipAction(c)]))
 const {Diam,Jalan,Cepat,Lari,Duduk}=actions
 let t=0,phase=.25,pace=0,motion=0
 function blend(action,weight,cycle){
  if(weight<=0){
   if(action.isScheduled())action.stop()
   return
  }
  if(!action.isScheduled())action.play()
  action.setEffectiveWeight(weight)
  if(cycle!==undefined){
   action.paused=true
   action.time=cycle*action.getClip().duration
  }
 }
 function animate(dt,speed=0){
  t+=dt
  const pose=root.userData.pose
  if(pose==='sit'){
   motion=pace=0
   blend(Diam,0);blend(Jalan,0);blend(Cepat,0);blend(Lari,0);blend(Duduk,1)
  }else{
   blend(Duduk,0)
   // One shared gait clock keeps the same foot forward when Shift changes.
   const target=Math.min(6,Math.max(0,speed))/body.scale.z
   pace=T.MathUtils.damp(pace,target,16,dt)
   const moving=target>.035
   motion=T.MathUtils.damp(motion,moving?1:0,moving?19:15,dt)
   if(motion<.003&&!moving)motion=pace=0
   if(motion>.997)motion=1
   const brisk=T.MathUtils.smoothstep(pace,1.12,3.05)
   const run=T.MathUtils.smoothstep(pace,3.05,5.35)
   const amount=motion*(.56+.44*T.MathUtils.smoothstep(pace,.25,.95))
   if(motion){
    const stride=.82+.96*brisk+.74*run
    const cadence=T.MathUtils.clamp(pace/(stride*Math.max(.65,amount)),.74,2.28)
    phase=(phase+dt*cadence)%1
   }else if(!t||dt>.4)phase=(.25+t*.71)%1
   blend(Diam,1-amount)
   blend(Jalan,amount*(1-brisk),phase)
   blend(Cepat,amount*(brisk-run),phase)
   blend(Lari,amount*run,phase)
  }
  mixer.update(dt)
  carry?.(pose,motion)
  if(npc){
   npc.animate(t)
   body.position.y=pose==='sit'?.19*body.scale.y:0
  }
  if(pose==='cook')for(const [i,s] of ['L','R'].entries())bone('Arm_'+s).rotation.x=-1.15+(i?1:-1)*.29*Math.sin(t*6)
 }
 animate(0)
 return {root,head,handArm,eyeLevel,armLength:.36,hipHeight:.35*body.scale.y,height:eyeLevel+.403,animate,openEyes(){},
  bone,body,dispose(){
   root.removeFromParent();mixer.stopAllAction();mixer.uncacheRoot(body)
   skeleton.dispose()
   body.traverse(o=>{
    if(!o.isMesh)return
    o.geometry.dispose()
    if(o.material.map){if(o.material.map.speak)o.material.map.dispose();o.material.dispose()}
   })
  }}
}
