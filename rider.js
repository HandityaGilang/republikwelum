import * as T from 'three'
import {preset} from './wardrobe.js'
let make
export function enableRiders(factory){make=factory}
export function ride(group,x,y,id,helmet,paint){
 // The headless road simulation runs without graphics or an avatar library.
 if(!make)return
 const bike=helmet==null
 const avatar=make({...preset(id%18),height:1,body:1,hair:5,glasses:0,hat:0,detail:0,bag:0,outfit:bike?0:3,leg:0,bottom:0,top:id%9})
 const {root,body,bone}=avatar
 const size=bike?.89:1
 root.rotation.y=Math.PI/2
 root.position.set(x+.055,y-.54*size,0)
 root.scale.setScalar(size)
 group.add(root)
 bone('Hips').position.set(0,.54,0)
 bone('Chest').rotation.set(.19,0,0)
 bone('Head').rotation.set(-.16,0,0)
 const material=new T.MeshStandardMaterial({color:helmet??(id===1?0xeab866:0x3181ac)})
 function cap(geometry,y,z,mat=material){
  const obj=new T.Mesh(geometry,mat)
  obj.position.set(0,y,z)
  bone('Head').add(obj)
  return obj
 }
 if(bike){
  cap(new T.CylinderGeometry(.064,id===1?.51:.421,.22,14),.682,0)
 }else{
  cap(new T.SphereGeometry(.428,16,10,0,2*Math.PI,0,1.74),.353,0).scale.z=.94
  cap(new T.SphereGeometry(.432,16,5,-.98,1.96,1.13,.82),.353,0,new T.MeshStandardMaterial({color:0x253349,transparent:true,opacity:.68})).scale.z=.96
 }
 const cloth=new T.Color(paint)
 body.traverse(m=>{
  if(!m.isSkinnedMesh)return
  if(m.geometry.name.startsWith('03_')){
   const pos=m.geometry.attributes.position
   for(let j=0;j<pos.count;j++){
    const f=T.MathUtils.smoothstep(pos.getY(j),1.32,1.57)
    pos.setXYZ(j,pos.getX(j)*(1-.12*f),pos.getY(j)-.063*f,pos.getZ(j)*(1-.12*f))
   }
  }
  if(!m.geometry.name.startsWith('04_'))return
  const {color,position}=m.geometry.attributes
  for(let j=0;j<color.count;j++)if(position.getY(j)<1.01)color.setXYZ(j,cloth.r,cloth.g,cloth.b)
 })
 const legs=[]
 for(const s of [-1,1]){
  const k=s>0?'L':'R'
  bone('Arm_'+k).rotation.set(-1.09,0,.025*s)
  bone('Elbow_'+k).rotation.set(-.44,0,0)
  legs.push({s,hip:bone('Thigh_'+k),knee:bone('Knee_'+k),ankle:bone('Foot_'+k)})
 }
 function pedal(phase){
  for(const {s,hip,knee,ankle} of legs){
   const forward=bike?.16+s*.116*Math.cos(phase):.245
   const drop=bike?.335-s*.116*Math.sin(phase):.319
   const length=Math.max(.192,Math.hypot(forward,drop)/2+.001)
   const bend=Math.acos(Math.min(1,Math.hypot(forward,drop)/(length*2)))
   knee.position.y=ankle.position.y=-length
   hip.rotation.set(-Math.atan2(forward,drop)-bend,0,s*(bike?.13:.29))
   knee.rotation.x=2*bend
   ankle.rotation.x=-hip.rotation.x-knee.rotation.x
  }
 }
 pedal(0)
 return pedal
}
