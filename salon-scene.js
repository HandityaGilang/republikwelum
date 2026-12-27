import {T,world,group,beam,tube,box,PI} from './engine.js'
import {makeAvatar} from './avatar.js'
import {preset} from './wardrobe.js'

export function salonScene(){
 const room=group(world,-23,0,15.89)
 function person(id,x,z,yaw,hair,top,seated){
  const actor=makeAvatar({...preset(id),hair,top,body:0,height:seated?1:2,eyes:0,hat:0,ear:0,bag:0,glasses:0,
   detail:0,outfit:seated?0:1,inner:0,ensemble:0,leg:0,bottom:0})
  room.add(actor.root)
  actor.root.position.set(x,seated?.781:.474,z)
  actor.root.rotation.y=yaw
  if(seated)actor.root.userData.pose='sit'
  actor.animate(.1)
  return actor
 }
 const cut=person(3,-2.214,1.451,.46,3,4,true)
 const dryer=person(5,1.78,1.451,-.65,2,6,true)
 const stylist=person(2,-1.48,1.392,-1.446,4,3,false)
 const arm=stylist.bone('Arm_L'),elbow=stylist.bone('Elbow_L')
 const scissors=group(elbow,.049,-.195,.014)
 scissors.rotation.set(.04,.1,0)
 const blades=[-1,1].map(s=>{
  const blade=group(scissors,0,-.084,0)
  beam(blade,0xc9e6eb,[0,.077,0],[0,-.218,0],.018)
  const ring=tube(blade,0x253041,0,.087,0,.04,.025,1,10)
  ring.rotation.x=PI/2
  box(blade,0xffbe46,0,0,.021,.035,.035,.023)
  return blade
 })
 return (dt,t)=>{
  cut.animate(dt);dryer.animate(dt);stylist.animate(dt)
  cut.head.rotation.z=-.082+.023*Math.sin(t)
  dryer.head.rotation.x=-.063
  stylist.head.rotation.y=-.012
  stylist.head.rotation.x=.09
  arm.rotation.set(-2.525+.078*Math.sin(t*1.8),.13,.08)
  elbow.rotation.x=-.22+.056*Math.cos(t*1.8)
  stylist.bone('Arm_R').rotation.x=-1.93+.07*Math.cos(t*1.8)
  stylist.bone('Elbow_R').rotation.x=-.481
  for(let i=0;i<2;i++)blades[i].rotation.z=(i?1:-1)*(.224+.18*Math.sin(13*t))
 }
}
