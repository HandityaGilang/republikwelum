import {makeAvatar} from '../../src/avatar.js'
import {preset,sets} from '../../src/wardrobe.js'
import assert from 'node:assert/strict'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>o[k]??(()=>{})})})}
function measure(looks){
 const total={avatars:looks.length,triangles:0,geometryBytes:0,meshes:0,facePixels:0}
 for(const look of looks){
  const model=makeAvatar(look)
  for(const speed of [0,.8,1.5,3.3,0]){
   model.animate(1/30,speed)
   model.root.updateMatrixWorld()
   model.root.traverse(o=>assert(o.matrixWorld.elements.every(Number.isFinite)))
  }
  model.root.traverse(o=>{
   if(!o.isMesh)return
   const g=o.geometry
   total.meshes++
   total.triangles+=(g.index?.count??g.attributes.position.count)/3
   total.geometryBytes+=(g.index?.array.byteLength??0)+Object.values(g.attributes).reduce((n,v)=>n+v.array.byteLength,0)
   const tex=o.material.map?.image
   if(tex)total.facePixels+=tex.width*tex.height
  })
  model.dispose()
 }
 console.log(total)
}
measure(Array.from({length:38},(_,i)=>preset(i)))
measure(sets.fit.slice(1).flatMap((_,fit)=>sets.outfit.slice(1).flatMap((_,outfit)=>
 sets.leg.slice(1).map((_,leg)=>({...preset(outfit+leg),outfit,leg,fit,body:(fit+leg)%5})))))
import {stock,first,tryLook,exclusive} from '../../src/shopping.js'
import {normalize} from '../../src/wardrobe.js'
const purchases=[]
for(const [key,names] of Object.entries(stock)){
 for(const [i,name] of names.entries()){
  const value=first(key)+i
  const look=tryLook({...preset(0),[key]:value},0,key)
  assert.equal(look[key],value,name)
  assert(exclusive(key,value))
  assert(!exclusive(key,normalize(look,0)[key]),name)
  purchases.push(look)
 }
}
measure(purchases)
