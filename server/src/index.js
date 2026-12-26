// Route entry: { method, path, auth, handler(request, env, ctx) }. path takes ':name' segments (no dot
// inside a value) and a trailing '*'. auth is undefined, 'session', 'admin' or 'dev'.
import {HttpError,fail,json,sameOrigin} from './http.js'
import {tick} from './cron.js'
import * as links from './links.js'
import * as sessions from './sessions.js'
import * as residents from './residents.js'
import * as queue from './queue.js'
import * as city from './city.js'
import * as homes from './homes.js'
import * as looks from './looks.js'
import * as instagram from './instagram.js'
import * as ads from './ads.js'
import * as admin from './admin.js'
import * as report from './report.js'

const health={method:'GET',path:'/api/health',handler:(request,env,ctx)=>json({ok:true,now:ctx.now})}
const modules=[links,sessions,residents,queue,city,homes,looks,instagram,ads,admin,report]

const pattern=path=>new RegExp('^'+path.replace(/[.+?^${}()|[\]\\]/g,'\\$&').replace(/:(\w+)/g,'(?<$1>[^/.]+)').replace(/\*$/,'.*')+'$')

function match(method,pathname){
 for(const route of [health,...modules.flatMap(m=>m.routes)]){
  if(route.method!==method)continue
  const found=pattern(route.path).exec(pathname)
  if(found)return {route,params:{...found.groups}}
 }
 return null
}

async function handle(request,env){
 if(!['GET','HEAD','OPTIONS'].includes(request.method)&&!sameOrigin(request,env))fail(403,'bad_origin')
 const url=new URL(request.url)
 const found=match(request.method,url.pathname)
 if(!found)return env.ASSETS.fetch(request)
 const {route,params}=found
 const ctx={now:Date.now(),params,url,resident:null,session:null,admin:null}
 switch(route.auth){
  case undefined:break
  case 'dev':
   if(env.ENVIRONMENT!=='development')fail(404,'not_found')
   break
  case 'session':{
   const signedIn=await sessions.resolveSession(env.DB,request,ctx.now)
   if(!signedIn)fail(401,'no_session')
   ctx.resident=signedIn.resident
   ctx.session=signedIn.session
   break
  }
  case 'admin':
   ctx.admin=await admin.requireAdmin(request,env)
   if(!ctx.admin)fail(403,'not_admin')
   break
  default:throw Error('unknown route auth: '+route.auth)
 }
 return route.handler(request,env,ctx)
}

export default {
 async fetch(request,env){
  try{return await handle(request,env)}
  catch(error){
   if(error instanceof HttpError)return json({error:{code:error.code}},error.status)
   console.error(error)
   return json({error:{code:'server_error'}},500)
  }
 },
 scheduled(controller,env,context){context.waitUntil(tick(env,Date.now()))}
}
