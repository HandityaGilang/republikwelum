// A resident's saved look, and the public sample of residents the city walks around.
// A look holds wardrobe catalogue indices only, so the named characters cannot be saved.
import {fail,json,readJson} from './http.js'
import {formatKtw} from './queue.js'
import {normalize} from '../../src/wardrobe.js'
import {districtOf} from '../../shared/addresses.js'

const LOOK_BYTES=4096
const ROSTER_SIZE=38

async function save(request,env,{resident,now}){
 const body=await readJson(request,LOOK_BYTES).catch(error=>{
  if(error.code==='too_large')fail(422,'look_invalid')
  throw error
 })
 const sent=body?.look
 if(typeof sent!=='object'||sent===null||Array.isArray(sent))fail(422,'look_invalid')
 // Unknown keys are dropped; a missing or unknown id takes the resident's preset.
 const look=normalize(sent,resident.id)
 await env.DB.prepare(`INSERT INTO looks (resident_id,look,saved_at) VALUES (?1,?2,?3)
  ON CONFLICT (resident_id) DO UPDATE SET look=?2,saved_at=?3`).bind(resident.id,JSON.stringify(look),now).run()
 return json({look})
}

async function roster(request,env,{url}){
 const asked=Number(url.searchParams.get('limit'))
 const limit=Number.isInteger(asked)&&asked>0?Math.min(asked,ROSTER_SIZE):ROSTER_SIZE
 const {results}=await env.DB.prepare(`SELECT r.name,r.ktw,l.look,h.address FROM residents r
  JOIN looks l ON l.resident_id=r.id LEFT JOIN homes h ON h.resident_id=r.id
  WHERE r.arrived_at IS NOT NULL ORDER BY random() LIMIT ?1`).bind(limit).all()
 return json({residents:results.map(row=>({
  name:row.name,ktw:formatKtw(row.ktw),look:JSON.parse(row.look),district:districtOf(row.address)
 }))},200,{'Cache-Control':'public, max-age=60'})
}

export const routes=[
 {method:'POST',path:'/api/me/look',auth:'session',handler:save},
 {method:'GET',path:'/api/roster',handler:roster}
]
