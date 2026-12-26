import {furnish,pathTo} from '../../src/interior.js'
import assert from 'node:assert/strict'
const goals=[
 [[2.2,3.85],[3.93,1.6],[3,6.9],[7,5.25],[9.72,2.1],[11.5,5.3]],
 [[2.49,1.75],[3.68,2.46],[2.21,3.47]],
 [[2.96,2.01],[2.28,3.75],[5.7,4.15],[7.67,1.86]]]
for(let kind=0;kind<3;kind++){
 const {free,start,items,fits}=furnish({kind,type:0})
 assert(free(start.x,start.z))
 for(const it of items)if(!it.stored)assert(fits(it),it.id)
 for(const [x,z] of goals[kind]){
 const route=pathTo(start,{x,z},free)
 const [a,b]=route[0]
 console.log(kind,x,z,Math.hypot(x-a,z-b).toFixed(3))
 assert(Math.hypot(x-a,z-b)<.19)
 assert(route.every(([u,v])=>free(u,v)))
 }
}
