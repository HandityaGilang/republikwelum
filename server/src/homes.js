// One home per resident, one resident per address: the homes table's keys decide who gets it.
import {fail,json,readJson} from './http.js'
import {isAddress} from '../../shared/addresses.js'

async function take(request,env,{resident,now}){
 const address=(await readJson(request))?.address
 if(!isAddress(address))fail(422,'no_such_address')
 if(resident.arrived_at===null)fail(409,'not_arrived')
 try{
  // Moving: a refused insert rolls the delete back, so the old home is kept.
  await env.DB.batch([
   env.DB.prepare('DELETE FROM homes WHERE resident_id=?1').bind(resident.id),
   env.DB.prepare('INSERT INTO homes (address,resident_id,taken_at) VALUES (?1,?2,?3)').bind(address,resident.id,now)
  ])
 }catch(error){
  if(/homes\.address/.test(error.message))fail(409,'home_taken')
  throw error
 }
 return json({home:address})
}

async function leave(request,env,{resident}){
 await env.DB.prepare('DELETE FROM homes WHERE resident_id=?1').bind(resident.id).run()
 return json({home:null})
}

async function taken(request,env){
 const {results}=await env.DB.prepare('SELECT address FROM homes').all()
 return json({taken:results.map(row=>row.address)},200,{'Cache-Control':'public, max-age=15'})
}

export const routes=[
 {method:'POST',path:'/api/me/home',auth:'session',handler:take},
 {method:'DELETE',path:'/api/me/home',auth:'session',handler:leave},
 {method:'GET',path:'/api/homes/taken',handler:taken}
]
