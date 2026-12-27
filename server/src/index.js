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
// Two pages whose address is not their file's. The assets binding drops '.html' (it answers 307 to
// '/admin.html'), so the names here have none. A report's address holds its token: never cached, never a referrer.
const page=async(env,name)=>{
 const {body,status}=await env.ASSETS.fetch('https://assets.local/'+name)
 return new Response(body,{status,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Referrer-Policy':'no-referrer'}})
}
const pages={routes:[
 {method:'GET',path:'/admin',auth:'admin',handler:async(request,env,ctx)=>new HTMLRewriter()
  .on('#email',{element:element=>{element.setInnerContent(ctx.admin.email)}}).transform(await page(env,'admin'))},
 {method:'GET',path:'/laporan/:token',handler:(request,env)=>page(env,'laporan')}
]}
const modules=[links,sessions,residents,queue,city,homes,looks,instagram,ads,admin,report,pages]

const pattern=path=>new RegExp('^'+path.replace(/[.+?^${}()|[\]\\]/g,'\\$&').replace(/:(\w+)/g,'(?<$1>[^/.]+)').replace(/\*$/,'.*')+'$')

function match(method,pathname){
 for(const route of [health,...modules.flatMap(m=>m.routes)]){
  if(route.method!==method)continue
  const found=pattern(route.path).exec(pathname)
  if(found)return {route,params:{...found.groups}}
 }
 return null
}

// A HEAD request finds the GET route: the assets layer would answer it without the route's checks.
async function handle(request,env){
 if(!['GET','HEAD','OPTIONS'].includes(request.method)&&!sameOrigin(request,env))fail(403,'bad_origin')
 const url=new URL(request.url)
 const found=match(request.method==='HEAD'?'GET':request.method,url.pathname)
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

async function answer(request,env){
 try{return await handle(request,env)}
 catch(error){
  if(error instanceof HttpError)return json({error:{code:error.code}},error.status)
  console.error(error)
  return json({error:{code:'server_error'}},500)
 }
}

export default {
 async fetch(request,env){
  const response=await answer(request,env)
  return request.method==='HEAD'?new Response(null,response):response
 },
 scheduled(controller,env,context){context.waitUntil(tick(env,Date.now()))}
}
