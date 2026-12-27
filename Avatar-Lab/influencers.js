import * as T from 'three'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {imprint} from './portraits.js'
import {piece} from '../avatar.js'
import {colors} from '../wardrobe.js'
import {starter} from './starter.js'
const fittings={
 'Bapak Negara':{body:3,height:2,face:3,hair:2,specs:1,shirt:5,pants:0,formal:true,print:8},
 'Dimas Frekuensi':{body:0,height:2,hair:12,shirt:5,pants:2,print:9},
 'Rara Rasa':{body:2,height:0,face:1,hair:3,shirt:0,pants:4,print:10},
 'Ki Padi':{body:4,height:0,face:1,hair:2,shirt:0,pants:3,closed:true,print:10},
 'Nila Jepret':{body:0,height:1,face:2,hair:3,shirt:0,pants:4,print:10}
}
export function remake(source,p){
 if(!fittings[p.name])throw Error('Model belum tersedia: '+p.name)
 const {print,closed,...look}=fittings[p.name]
 const {design,look:original}=p
 const models=source.map(g=>{
  const scene=clone(g.scene)
  scene.traverse(o=>{if(o.isMesh){const partName=o.geometry.name||o.name;o.geometry=o.geometry.clone();o.geometry.name=partName;if(o.geometry.name==='01_Wajah')imprint(o,p.name)}})
  return {scene}
 })
 const {model,skeleton}=starter(models,null,null,{look,print,closed,colors:{
  skin:colors.skin[original.skin+1],dye:design.hair,tone:design.top,
  cloth:colors.bottom[original.bottom+1],kicks:colors.extra[original.extra+1]
 }})
 const scale=model.scale.clone()
 // Match the original silhouettes without changing any player presets.
 if(print===8){scale.x*=.94;scale.y*=1.025}
 if(look.pants===4)scale.y*=1.035
 if(closed){scale.x*=.90;scale.y*=1.045}
 const bob=look.hair===3
 model.traverse(o=>{
  if(!o.isSkinnedMesh||!o.visible)return
  const attr=o.geometry.attributes.position
  const name=o.geometry.name
  if(/^02_(Eye|Lip|Brow|Nose)/.test(name)){o.visible=false;return}
  for(let j=0;j<attr.count;j++){
   let x=attr.getX(j),y=attr.getY(j),z=attr.getZ(j)
   if(name==='03_Cepak'){
    const f=T.MathUtils.smoothstep(y,1.27,1.44)
    x*=1-f*(print===8?.25:.16)
    z*=1-f*(print===8?.34:.25)
   }
   if(name==='03_Bob'&&y<1.32)x*=1-.065*T.MathUtils.smoothstep(1.32-y,0,.13)
   if(name==='03_Bob'&&look.body===2){
    const tuck=T.MathUtils.smoothstep(y,1.36,1.446)
    x*=1-.29*tuck
    z*=1-.26*tuck
   }
   if(name==='11_Rok'){
    const end=1-T.MathUtils.smoothstep(y,.32,.58)
    y-=end*(look.body===2?.09:.035)
    x*=1+end*(look.body===2?.1:.14)
   }
   attr.setXYZ(j,x,y,z)
  }
  attr.needsUpdate=true
 })

 const portraitMeshes=[]
 model.traverse(o=>{
  if(!o.isMesh||!o.visible)return
  if(/^02_(Eye|Lip|Brow|Nose)/.test(o.geometry.name))throw Error('Wajah pemain aktif pada '+p.name)
  if(o.material.map?.name==='Tokoh / '+p.name)portraitMeshes.push(o)
 })
 if(portraitMeshes.length!==1)throw Error('Periksa aset wajah '+p.name)
 model.scale.setScalar(1)
 model.updateMatrixWorld(true)
 const bone=n=>skeleton.getBoneByName(n)
 function mount(parent,origin,ratio,fn){
  const holder=new T.Group()
  holder.position.fromArray(origin);holder.scale.fromArray(ratio)
  const m=piece(holder)
  fn(m);m.done()
  parent.attach(holder)
  return holder
 }
 mount(bone('Head'),[0,1.29,0],[.83/scale.x,.8/scale.y,.81/scale.z],m=>{
  // Preserve the source props, with clearances for the wider chibi hair.
  if(print===8){
   // A narrow band of grey hair between the temples and the peci.
   m.cone(design.hair,0,.119,-.058,.852,.142,.755,.968)
  }
  if(look.body===2){
   m.cone(design.hair,0,.164,-.025,.844,.096,.78,.97)
   for(let j=-3;j<=3;j++)m.ell(design.hair,j*.091,.166+.004*Math.abs(j),.325-.014*j*j,.119,.111,.09,-j*.15)
  }
  design.head({...m,
   add(geo,c,x,y,z,...rest){
    if(print===8&&geo.type==='ExtrudeGeometry'){z=.368;y=.369}
    if(print===9&&geo.type==='TorusGeometry')y-=.035
    m.add(geo,c,x,y,z,...rest)
   },
   ell(c,x,y,z,w,h,d,...r){
    if(bob&&y<-.12){x*=1.09;z=.20}
    if(print===9&&y===.257)z-=.011
    m.ell(c,x,y,z,w,h,d,...r)
   },
   cone(c,x,y,z,w,h,d,...r){
    if(print===8){w*=.963;d*=.965;y=.183+(y-.183)*.86;h*=.86}
    m.cone(c,x,y,z,w,h,d,...r)
   }
  })
 })
 const depth=closed?.32:.221
 if(!design.prop)mount(bone('Chest'),[0,look.body===2?.56:.59,0],[closed?.69:.82,look.body===2?.9:.8,.8],m=>design.body(m,.55,depth))
 let cameraProp
 if(design.prop)cameraProp=mount(bone('Chest'),[0,.59,0],[.82,.8,.8],m=>design.prop(m,depth))
 const baseProp=cameraProp?.position.clone()
 // Work in the chest's rest coordinates. Solve shoulder and elbow rotations
 // for the two palm centers, including the slope of the original forearm.
 const grips=[]
 const vec=(x,y,z)=>new T.Vector3(x,y,z)
 for(const k of [-1,1]){
  const id=k===1?'L':'R'
  const upper=bone('Arm_'+id),lower=bone('Elbow_'+id)
  if(look.body===2&&k===1){
   // Round the elbow underneath the short sleeve at the peak of the wave.
   const joint=new T.Mesh(new T.SphereGeometry(.071,12,8),new T.MeshStandardMaterial({color:colors.skin[original.skin+1],roughness:.94}))
   lower.add(joint)
  }
  if(cameraProp){
   const cord=new T.Mesh(new T.CylinderGeometry(.014,.014,1,7),new T.MeshStandardMaterial({color:0x172238}))
   bone('Chest').add(cord)
   const u=lower.position.clone(),v=vec(k*.052,-.192,.004)
   const A=u.length(),B=v.length()
   grips.push(()=>{
    const palm=vec(k*.248,.146,.111).multiply(cameraProp.scale).applyQuaternion(cameraProp.quaternion).add(cameraProp.position)
    const axis=palm.clone().sub(upper.position)
    const d=axis.length()
    axis.normalize()
    const along=(A*A-B*B+d*d)/(2*d)
    const pole=vec(k*.62,-1,-.2)
    pole.addScaledVector(axis,-pole.dot(axis)).normalize()
    const elbow=axis.multiplyScalar(along).addScaledVector(pole,Math.sqrt(Math.max(0,A*A-along*along)))
    upper.quaternion.setFromUnitVectors(u.clone().normalize(),elbow.clone().normalize())
    const fore=palm.sub(upper.position).sub(elbow).applyQuaternion(upper.quaternion.clone().invert())
    lower.quaternion.setFromUnitVectors(v.clone().normalize(),fore.normalize())
    const end=vec(k*.19,.301,.09).multiply(cameraProp.scale).applyQuaternion(cameraProp.quaternion).add(cameraProp.position)
    const start=vec(k*.071,.372,.104)
    cord.position.lerpVectors(start,end,.5)
    cord.scale.y=start.distanceTo(end)
    cord.quaternion.setFromUnitVectors(vec(0,1,0),end.sub(start).normalize())
   })
  }
 }
 const proxy=new T.Group(),h=new T.Group(),b=new T.Group()
 const arms=[-1,1].map(k=>({k,arm:new T.Group(),elbow:new T.Group()}))
 const bind={}
 for(const joint of skeleton.bones){
  const q=joint.getWorldQuaternion(new T.Quaternion())
  bind[joint.name]={q,local:joint.quaternion.clone()}
 }
 model.scale.copy(scale)
 function pose(name,o,amount=1){
  const {q,local}=bind[name]
  const delta=new T.Quaternion().identity().slerp(o.quaternion,amount)
  bone(name).quaternion.copy(local).multiply(q.clone().invert()).multiply(delta).multiply(q)
 }
 return {root:model,skeleton,eyeLevel:1.01*scale.y+.25,animate(t){
  for(const obj of [h,b,...arms.flatMap(a=>[a.arm,a.elbow])])obj.rotation.set(0,0,0)
  design.gesture(arms,t,h,b,proxy)
  if(design.speech)portraitMeshes[0].material.map.speak(design.speech())
  pose('Head',h);pose('Chest',b)
  for(const a of arms){
   const s=a.k===1?'L':'R'
   if(look.body===2&&a.k===1){
    // Keep the elbow clear of the sleeve and wave with the forearm.
    const up=T.MathUtils.clamp(-a.arm.rotation.x/.41,0,1)
    const wave=1.02+.32*Math.sin(8.6*(t%5.35-.91))
    a.arm.rotation.set(-.54*up,0,.96*up)
    pose('Arm_'+s,a.arm)
    // Aim the palm in chest space so it stays forward even at full bend.
    const fore=vec(.052,-.192,.004)
    const rest=fore.clone().applyAxisAngle(vec(1,0,0),-.19).applyQuaternion(a.arm.quaternion).normalize()
    const raised=vec(Math.cos(wave)*.62,Math.sin(wave),.55)
    const bend=new T.Quaternion().setFromUnitVectors(rest,raised.normalize())
    const aim=rest.applyQuaternion(new T.Quaternion().slerp(bend,up)).applyQuaternion(a.arm.quaternion.clone().invert())
    bone('Elbow_L').quaternion.setFromUnitVectors(fore.normalize(),aim)
   }else if(!cameraProp){
    pose('Arm_'+s,a.arm,.83);pose('Elbow_'+s,a.elbow,.88)
   }
  }
  if(cameraProp){
   cameraProp.position.copy(baseProp).add(new T.Vector3(0,proxy.position.y,proxy.position.z).multiplyScalar(.8).applyQuaternion(bind.Chest.q.clone().invert()))
   cameraProp.quaternion.copy(bind.Chest.q).invert().multiply(proxy.quaternion)
   for(const grip of grips)grip()
  }
 }}
}
