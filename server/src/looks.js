// A resident's saved look.
// A look holds wardrobe catalogue indices only, so the named characters cannot be saved.
import {fail,json,readJson} from './http.js'
import {normalize} from '../../src/wardrobe.js'

const LOOK_BYTES=4096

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

export const routes=[
 {method:'POST',path:'/api/me/look',auth:'session',handler:save}
]
