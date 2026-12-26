import {stops} from './transit.js'
import {makeAvatar} from './avatar.js'
import {preset} from './wardrobe.js'
import {PI} from './engine.js'

const scale=.54
export function passengers(bus){
 const cabin=bus.saloon
 const locals=['Mira','Adit','Sari','Tono','Putri','Danu','Bayu','Nisa'].map((name,i)=>({name,id:i+1}))
 const driver={id:12}
 let seat=null,lastStop=null,lastYaw=0
 function place(p,x,z,y=1.29){
  if(!p.model){
   p.model=makeAvatar(preset(p.id))
   const root=p.model.root
   bus.inside.add(root)
   root.userData.pose='sit'
   root.scale.setScalar(scale)
   root.rotation.y=PI/2
   p.model.animate(.016,0)
  }
  p.model.root.visible=true
  p.model.root.position.set(x,y-scale*p.model.hipHeight,z)
 }
 function refresh(){
  for(const p of locals)if(p.model)p.model.root.visible=false
  if(!seat)return
  place(driver,1.78,.41,1.41)
  for(const s of cabin.seats)if(locals.includes(s.occupant))place(s.occupant,s.x,s.z)
 }
 function stop(){
  if(bus.at&&bus.at!==lastStop){
   const first=!lastStop
   lastStop=bus.at
   const leaving=locals.filter(p=>p.to===bus.at.i)
   for(const p of leaving){cabin.release(p);p.to=null}
   const target=first?4:2+Math.floor(Math.random()*7)
   for(const p of locals){
    if(cabin.count>=target)break
    if(leaving.includes(p)||cabin.seats.some(s=>s.occupant===p))continue
    const free=cabin.seats.filter(s=>!s.occupant)
    cabin.assign(p,free[Math.floor(Math.random()*free.length)].id)
    p.to=(bus.at.i+1+Math.floor(Math.random()*3))%stops.length
   }
   refresh()
   return true
  }
 }
 stop()
 return {stop,get seat(){return seat},
  board(player){
   seat=cabin.assign(player)
   if(!seat)return false
   lastYaw=bus.g.rotation.y
   player.model.root.userData.pose='sit'
   player.g.scale.setScalar(scale)
   bus.cutaway(true)
   refresh()
   return true
  },
  change(player,id){seat=cabin.assign(player,id)},
  leave(player){
   cabin.release(player);seat=null
   delete player.model.root.userData.pose
   player.g.scale.setScalar(1)
   bus.cutaway(false)
  },
  update(player,dt,goal){
   const yaw=bus.g.rotation.y,delta=yaw-lastYaw
   goal.yaw+=Math.atan2(Math.sin(delta),Math.cos(delta))
   lastYaw=yaw
   bus.g.localToWorld(player.g.position.set(seat.x,1.29-scale*player.model.hipHeight,seat.z))
   player.g.rotation.y=yaw+PI/2
   player.move(dt,0,0)
   for(const p of locals)if(p.model?.root.visible)p.model.animate(dt,0)
   driver.model.animate(dt,0)
  }
 }
}
