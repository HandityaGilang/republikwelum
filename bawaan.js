import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {piece} from './avatar.js'

const ink='#263344',brass='#ffcb72',silver='#b5c3c5'
function rounded(m,c,x,y,z,w,h,d,r){
 m.add(new RoundedBoxGeometry(w,h,d,1,r),c,x,y,z,1,1,1)
}
function strap(m,points,width){
 const curve=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)))
 const geo=new T.TubeGeometry(curve,points.length*2,width/2,6,false)
 m.add(geo,ink,0,0,0,1,1,1)
}
export function baggage(model,bone,p,look,color){
 if(p.bag===3)return suitcase(model,bone,look,color)
 const pack=p.bag===1||p.bag===6
 const group=new T.Group(),m=piece(group)
 // Sample the fitted shirt at rest, before attaching the entire accessory to the chest.
 let shirt
 model.traverseVisible(o=>{if(o.isSkinnedMesh&&o.geometry.name.startsWith('04_'))shirt=o})
 const ray=new T.Raycaster()
 function surface(x,y,s=1){
  ray.set(new T.Vector3(x,y,s),new T.Vector3(0,0,-s))
  const hit=shirt&&ray.intersectObject(shirt,false)[0]
  return (hit?.point.z??s*.15)+s*.013
 }
 const wide=look.body===4,shoulder=look.body===3?.19:.166
 if(pack){
  const long=[8,9,10,16].includes(look.hair)
  const z=surface(0,.74,-1)-(long?.107:.075)
  rounded(m,ink,0,.716,z,.415,.409,.172,.058)
  rounded(m,color,0,.716,z-.022,.399,.395,.183,.055)
  rounded(m,ink,0,.644,z-.117,.333,.17,.066,.03)
  rounded(m,color,0,.636,z-.13,.318,.144,.062,.025)
  m.box(brass,.101,.702,z-.165,.026,.043,.012)
  m.box('#f7e7bd',0,.821,z-.117,.099,.049,.011)
  m.box(ink,0,.821,z-.124,.062,.012,.006)
  for(const s of [-1,1]){
   const x=s*shoulder,side=s*(wide?.319:.266)
   const path=[[x,.854,z],[x,.942,-.149],[x,.996,-.065],[x,1.003,.045]]
   for(const y of [.962,.91,.845,.779,.71])path.push([x,y,surface(x,y)])
   path.push([x*1.24,.653,surface(x*1.24,.653)],[side,.619,.064],[side,.604,-.087],[s*.169,.605,z])
   strap(m,path,.043)
   m.box(brass,x,.752,surface(x,.752)+.019,.053,.034,.012)
   if(p.bag===6)m.ell(color,s*.1,.968,z-.083,.085,.24,.07,-s*.26)
  }
 }else{
  const x=wide?.129:.106,y=.663,z=surface(x,y)+.064
  const side=wide?.323:.273
  const path=[[x+.107,y,z],[side*.88,.632,surface(side*.88,.632)],[side,.626,.078],[side,.626,-.074],[side*.88,.63,surface(side*.88,.63,-1)]]
  for(const s of [-1,1]){
   const pts=[]
   for(let j=0;j<=10;j++){
    const f=j/10,u=-shoulder+f*(shoulder+.197),v=.966-.341*f
    pts.push([u,v,surface(u,v,s)])
   }
   if(s<0)path.push(...pts.reverse(),[-shoulder,1.002,-.06],[-shoulder,1.002,.055])
   else path.push(...pts)
  }
  path.push([x+.11,y,z])
  strap(m,path,.037)
  rounded(m,ink,x,y,z,.31,.19,.118,.031)
  rounded(m,color,x,y,z+.013,.302,.177,.119,.029)
  rounded(m,color,x,y+.038,z+.062,.306,.105,.046,.018)
  m.box(ink,x,y-.016,z+.087,.062,.063,.014)
  m.box(brass,x,y-.012,z+.096,.045,.025,.01)
 }
 m.done()
 bone('Chest').attach(group)
 return pose=>{group.visible=pose!=='sleep'&&!(pack&&pose==='sit')}
}

function suitcase(model,bone,look,color){
 const g=new T.Group(),m=piece(g),handle=new T.Group(),h=piece(handle)
 model.add(g);g.add(handle)
 rounded(m,ink,0,.228,-.056,.32,.397,.192,.044)
 rounded(m,color,0,.229,-.068,.333,.382,.195,.041)
 for(const x of [-.094,0,.094])rounded(m,color,x,.234,-.168,.034,.28,.022,.01)
 for(const s of [-1,1]){
  m.add(new T.CylinderGeometry(.044,.044,.047,10),ink,s*.119,0,0,1,1,1,0,0,Math.PI/2)
  h.box(silver,s*.063,.5,0,.017,1,.018)
 }
 m.box(brass,.097,.338,-.183,.061,.038,.013)
 m.done()
 h.box(ink,0,1,0,.175,.068,.043)
 h.done()
 const arm=bone('Arm_R'),elbow=bone('Elbow_R'),point=new T.Vector3()
 const offset=look.body===4?.052:0
 return (pose,motion)=>{
  g.visible=!['sit','sleep','cook'].includes(pose)
  if(!g.visible)return
  arm.rotation.set(.32+.22*motion,0,-.295)
  elbow.rotation.set(-.13,0,0)
  point.set(-.052-offset,-.192,.005)
  for(let o=elbow;o!==model;o=o.parent){
   o.updateMatrix()
   point.applyMatrix4(o.matrix)
  }
  const tilt=.34+.32*motion
  const height=Math.max(.01,point.y-.044)
  g.position.set(point.x,.044,point.z-height*Math.tan(tilt))
  g.rotation.x=tilt
  handle.scale.y=height/Math.cos(tilt)
 }
}
