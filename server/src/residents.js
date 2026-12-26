// Entry from a login link, the resident's own account, and the public resident search.
// ctx.resident and the table rows hold igsid and birth_year: build every response field by field.
import {fail,json,readJson} from './http.js'
import {hashToken,newToken,peekLink,spendStatement} from './links.js'
import {clearedCookie,cookieFor,sessionStatement} from './sessions.js'
import {formatKtw,STEP_MS,ticketFor,ticketStatement} from './queue.js'
import {cleanName,nameKey,nameProblem} from '../../shared/names.js'
import {ageProblem} from '../../shared/age.js'
import {districtOf} from '../../shared/addresses.js'

export const CONSENT_VERSION='2026-12-27'
const DEPARTURES_AHEAD=8
const SEARCHES_PER_MINUTE=30
const MINUTE_MS=60000

// An unreadable setting must not let every age through.
export const minAge=env=>Number(env.MIN_AGE)||18

// The statements after spendStatement act only on the link this request spent; the cookie follows the session row.
async function enter(request,env,{token,now},inserts=()=>[]){
 const session=await newToken(),nonce=crypto.randomUUID()
 const results=await env.DB.batch([
  spendStatement(env.DB,token,nonce,now),
  ...inserts(nonce),
  sessionStatement(env.DB,{hash:session.hash,nonce,agent:request.headers.get('User-Agent'),now})
 ])
 if(results.at(-1).meta.changes!==1)fail(410,'link_dead')
 return json({state:'resident'},200,{'Set-Cookie':cookieFor(session.token)})
}

async function liveLink(env,token,now){
 const link=typeof token==='string'&&await peekLink(env.DB,token,now)
 if(!link)fail(410,'link_dead')
 return link
}

async function open(request,env,{now}){
 const token=(await readJson(request))?.token
 const link=await liveLink(env,token,now)
 if(!link.residentId)return json({state:'register',minAge:minAge(env)})
 return enter(request,env,{token,now})
}

async function register(request,env,{now}){
 const body=await readJson(request)??{}
 const {token,name,birthDate,consent}=body
 const link=await liveLink(env,token,now)
 if(link.residentId)return enter(request,env,{token,now})
 if(consent!==true)fail(422,'consent_required')
 if(nameProblem(name))fail(422,'name_invalid')
 const age=typeof birthDate==='string'?ageProblem(birthDate,now,minAge(env)):'birth_invalid'
 if(age)fail(422,age)

 const start=await ticketFor(env.DB,now)
 for(let i=0;i<DEPARTURES_AHEAD;i++){
  const departAt=start.departAt+i*STEP_MS
  try{
   return await enter(request,env,{token,now},nonce=>[
    env.DB.prepare(`INSERT INTO residents (igsid,name,name_key,birth_year,consent_at,consent_version,created_at)
     SELECT igsid,?2,?3,?4,?5,?6,?5 FROM login_links WHERE used_by=?1`)
     .bind(nonce,cleanName(name),nameKey(name),Number(birthDate.slice(0,4)),now,CONSENT_VERSION),
    ticketStatement(env.DB,{departAt,capacity:start.capacity,nonce})
   ])
  }catch(error){
   // The failed batch spent nothing, so the same link tries the next departure.
   if(/tickets\.depart_at/.test(error.message))continue
   if(/residents\.name_key/.test(error.message))fail(422,'name_taken')
   throw error
  }
 }
 fail(503,'queue_full')
}

async function me(request,env,{resident,now}){
 const row=await env.DB.prepare(`SELECT t.depart_at,t.arrive_at,t.vehicle,t.seat,h.address,l.look
  FROM residents r LEFT JOIN tickets t ON t.resident_id=r.id LEFT JOIN homes h ON h.resident_id=r.id
  LEFT JOIN looks l ON l.resident_id=r.id WHERE r.id=?1`).bind(resident.id).first()
 const arrived=resident.arrived_at!==null
 return json({
  name:resident.name,
  state:arrived?'resident':now<row.depart_at?'queued':'travelling',
  ticket:row.depart_at===null?null:{departAt:row.depart_at,arriveAt:row.arrive_at,vehicle:row.vehicle,seat:row.seat},
  ktw:resident.ktw===null?null:formatKtw(resident.ktw),
  arrivedAt:resident.arrived_at,
  home:row.address,
  look:row.look===null?null:JSON.parse(row.look)
 })
}

// Sessions, ticket, home and look go with the resident row by cascade.
async function remove(request,env,{resident}){
 await env.DB.batch([
  env.DB.prepare('DELETE FROM login_links WHERE igsid=?1').bind(resident.igsid),
  env.DB.prepare('DELETE FROM dev_outbox WHERE igsid=?1').bind(resident.igsid),
  env.DB.prepare('DELETE FROM residents WHERE id=?1').bind(resident.id)
 ])
 return json({ok:true},200,{'Set-Cookie':clearedCookie()})
}

async function search(request,env,{url,now}){
 const address=await hashToken(request.headers.get('CF-Connecting-IP')??'local')
 const {n}=await env.DB.prepare(`INSERT INTO rate (key,bucket,n) VALUES (?1,?2,1)
  ON CONFLICT (key,bucket) DO UPDATE SET n=n+1 RETURNING n`).bind('search:'+address,Math.floor(now/MINUTE_MS)).first()
 if(n>SEARCHES_PER_MINUTE)fail(429,'slow_down')
 const query=nameKey(url.searchParams.get('q')??'')
 const length=[...query].length
 if(length<2)return json({residents:[]})
 const {results}=await env.DB.prepare(`SELECT r.name,r.ktw,r.arrived_at,h.address FROM residents r
  LEFT JOIN homes h ON h.resident_id=r.id
  WHERE r.arrived_at IS NOT NULL AND substr(r.name_key,1,?2)=?1 ORDER BY r.name_key LIMIT 20`).bind(query,length).all()
 return json({residents:results.map(row=>({name:row.name,ktw:formatKtw(row.ktw),arrivedAt:row.arrived_at,district:districtOf(row.address)}))})
}

export async function cleanupSearches(db,now){
 await db.prepare("DELETE FROM rate WHERE key LIKE 'search:%' AND bucket<?1").bind(Math.floor(now/MINUTE_MS)).run()
}

export const routes=[
 {method:'POST',path:'/api/entry/open',handler:open},
 {method:'POST',path:'/api/entry/register',handler:register},
 {method:'GET',path:'/api/me',auth:'session',handler:me},
 {method:'DELETE',path:'/api/me',auth:'session',handler:remove},
 {method:'GET',path:'/api/residents',handler:search}
]
