// The admin API, behind Cloudflare Access. The Worker verifies the Access token itself, so a
// request that reaches it around Access is refused.
import {createRemoteJWKSet,jwtVerify} from 'jose'
import {fail,json,readJson} from './http.js'
import {SLOTS,slotById} from '../../shared/slots.js'
import {serveFile} from './ads.js'

const STATUSES=['draft','active','paused','ended']
const IMAGE={types:['image/jpeg','image/png','image/webp'],maxBytes:400*1024}
const FILES={billboard:IMAGE,venue:IMAGE,radio:{types:['audio/mpeg'],maxBytes:900*1024}}

// Local development only: ENVIRONMENT=development in server/.dev.vars stands in for Access.
// The deployed value, and no value at all, ask for a token.
export async function requireAdmin(request,env){
 if(env.ENVIRONMENT==='development')return {email:'dev@localhost'}
 const token=request.headers.get('Cf-Access-Jwt-Assertion')
 const team=env.ACCESS_TEAM_DOMAIN,audience=env.ACCESS_AUD
 // jose skips a check whose option is undefined, so unset settings must refuse here.
 if(!token||!team||!audience)return null
 try{
  // Built per request, as in Cloudflare's sample: a pending key fetch cannot be shared between requests.
  const keys=createRemoteJWKSet(new URL(`https://${team}/cdn-cgi/access/certs`))
  const {payload}=await jwtVerify(token,keys,{issuer:`https://${team}`,audience,algorithms:['RS256'],requiredClaims:['exp']})
  return typeof payload.email==='string'&&payload.email?{email:payload.email}:null
 }catch(error){
  console.warn('Access token refused:',error.code??error.message)
  return null
 }
}

const text=(value,code)=>typeof value==='string'&&value.trim()?value.trim():fail(422,code)
const optional=value=>typeof value==='string'&&value.trim()?value.trim():null
const time=value=>Number.isSafeInteger(value)&&value>=0?value:fail(422,'bad_dates')
const period=(from,to)=>{if(time(to)<=time(from))fail(422,'bad_dates')}
const list=async(env,sql)=>(await env.DB.prepare(sql).all()).results
const byId=(env,table,id)=>env.DB.prepare(`SELECT * FROM ${table} WHERE id=?1`).bind(id).first()

const advertisers=async(request,env)=>json({advertisers:await list(env,'SELECT id,name,contact,created_at AS createdAt FROM advertisers ORDER BY id')})

async function addAdvertiser(request,env,{now}){
 const body=await readJson(request)
 const {meta}=await env.DB.prepare('INSERT INTO advertisers (name,contact,created_at) VALUES (?1,?2,?3)')
  .bind(text(body?.name,'bad_name'),optional(body.contact),now).run()
 return json({id:meta.last_row_id},201)
}

const campaigns=async(request,env)=>json({campaigns:await list(env,`SELECT id,advertiser_id AS advertiserId,name,
 starts_at AS startsAt,ends_at AS endsAt,status,report_token AS reportToken,created_at AS createdAt FROM campaigns ORDER BY id`)})

async function addCampaign(request,env,{now}){
 const body=await readJson(request)
 const name=text(body?.name,'bad_name'),status=body.status??'draft'
 period(body.startsAt,body.endsAt)
 if(!STATUSES.includes(status))fail(422,'bad_status')
 if(!await byId(env,'advertisers',body.advertiserId??null))fail(422,'unknown_advertiser')
 const reportToken=[...crypto.getRandomValues(new Uint8Array(32))].map(b=>b.toString(16).padStart(2,'0')).join('')
 const {meta}=await env.DB.prepare(`INSERT INTO campaigns (advertiser_id,name,starts_at,ends_at,status,report_token,created_at)
  VALUES (?1,?2,?3,?4,?5,?6,?7)`).bind(body.advertiserId,name,body.startsAt,body.endsAt,status,reportToken,now).run()
 return json({id:meta.last_row_id,reportToken},201)
}

async function changeCampaign(request,env,{params}){
 const body=await readJson(request)
 const old=await byId(env,'campaigns',params.id)
 if(!old)fail(404,'not_found')
 const name=body?.name===undefined?old.name:text(body.name,'bad_name')
 const startsAt=body?.startsAt??old.starts_at,endsAt=body?.endsAt??old.ends_at,status=body?.status??old.status
 period(startsAt,endsAt)
 if(!STATUSES.includes(status))fail(422,'bad_status')
 // A placement outside its campaign is never shown, so dates that would leave one there are refused.
 const {meta}=await env.DB.prepare(`UPDATE campaigns SET name=?2,starts_at=?3,ends_at=?4,status=?5 WHERE id=?1
  AND ((starts_at=?3 AND ends_at=?4) OR NOT EXISTS (SELECT 1 FROM placements WHERE campaign_id=?1 AND (starts_at<?3 OR ends_at>?4)))`)
  .bind(old.id,name,startsAt,endsAt,status).run()
 if(!meta.changes)fail(422,'campaign_excludes_placement')
 return json({ok:true})
}

function clickUrl(value){
 if(!value)return null
 try{if(new URL(value).protocol==='https:')return value}catch{}
 fail(422,'bad_click_url')
}

async function addCreative(request,env){
 let form
 try{form=await request.formData()}catch{fail(400,'bad_form')}
 const kind=form.get('kind'),file=form.get('file')
 if(!Object.hasOwn(FILES,kind))fail(422,'bad_kind')
 const brand=text(form.get('brand'),'bad_brand'),link=clickUrl(optional(form.get('click_url')))
 if(!(file instanceof File))fail(422,'no_file')
 if(!FILES[kind].types.includes(file.type))fail(422,'bad_type')
 if(file.size===0||file.size>FILES[kind].maxBytes)fail(422,'file_too_large')
 const campaign=await byId(env,'campaigns',form.get('campaign_id'))
 if(!campaign)fail(422,'unknown_campaign')
 const [stored,made]=await env.DB.batch([
  env.DB.prepare('INSERT INTO creative_files (mime,bytes) VALUES (?1,?2)').bind(file.type,await file.arrayBuffer()),
  env.DB.prepare(`INSERT INTO creatives (campaign_id,kind,brand,headline,body,click_url,color_a,color_b,file_id)
   VALUES (?1,?2,?3,?4,?5,?6,?7,?8,last_insert_rowid())`).bind(campaign.id,kind,brand,optional(form.get('headline')),
   optional(form.get('body')),link,optional(form.get('color_a')),optional(form.get('color_b')))
 ])
 return json({id:made.meta.last_row_id,file:'/ads/file/'+stored.meta.last_row_id},201)
}

// What the admin page needs to approve and place after a reload.
async function creatives(request,env,{url}){
 const {results}=await env.DB.prepare(`SELECT id,campaign_id AS campaignId,kind,brand,headline,body,click_url AS clickUrl,
  '/ads/file/'||file_id AS file,color_a AS colorA,color_b AS colorB,approved_at IS NOT NULL AS approved
  FROM creatives WHERE ?1 IS NULL OR campaign_id=?1 ORDER BY id DESC`).bind(url.searchParams.get('campaign')).all()
 return json({creatives:results.map(row=>({...row,approved:row.approved===1}))})
}

async function approve(request,env,{params,now,admin}){
 if(!await byId(env,'creatives',params.id))fail(404,'not_found')
 await env.DB.prepare('UPDATE creatives SET approved_at=?2,approved_by=?3 WHERE id=?1 AND approved_at IS NULL')
  .bind(params.id,now,admin.email).run()
 return json({ok:true})
}

// The preview before approval: any uploaded file, never cached.
const file=async(request,env,{params})=>serveFile(await env.DB.prepare('SELECT mime,bytes FROM creative_files WHERE id=?1').bind(params.id).first(),request,'private, no-store')

const placements=async(request,env)=>json({placements:await list(env,`SELECT id,campaign_id AS campaignId,
 creative_id AS creativeId,slot,starts_at AS startsAt,ends_at AS endsAt FROM placements ORDER BY id`)})

// The campaign is the creative's, so one campaign's events can never be reported to another.
async function addPlacement(request,env){
 const body=await readJson(request)
 period(body?.startsAt,body?.endsAt)
 const slot=slotById(body.slot)
 if(!slot)fail(422,'unknown_slot')
 const creative=await byId(env,'creatives',body.creativeId??null)
 if(!creative)fail(422,'unknown_creative')
 if(creative.kind!==slot.kind)fail(422,'wrong_slot_kind')
 try{
  const {meta}=await env.DB.prepare(`INSERT INTO placements (campaign_id,creative_id,slot,starts_at,ends_at)
   SELECT id,?2,?3,?4,?5 FROM campaigns WHERE id=?1 AND starts_at<=?4 AND ends_at>=?5`)
   .bind(creative.campaign_id,creative.id,slot.id,body.startsAt,body.endsAt).run()
  if(!meta.changes)fail(422,'placement_outside_campaign')
  return json({id:meta.last_row_id},201)
 }catch(error){
  const code=/creative_not_approved|slot_taken/.exec(error.message)?.[0]
  if(code)fail(409,code)
  throw error
 }
}

// A placement with recorded figures stays, because a campaign's report is read through it: a running one
// ends now instead, which frees its slot. The second statement finds a row only if the first left it.
async function removePlacement(request,env,{params,now}){
 const [{meta},{results:[ended]}]=await env.DB.batch([
  env.DB.prepare(`DELETE FROM placements WHERE id=?1
   AND NOT EXISTS (SELECT 1 FROM ad_events WHERE placement_id=placements.id)
   AND NOT EXISTS (SELECT 1 FROM ad_daily WHERE placement_id=placements.id)`).bind(params.id),
  env.DB.prepare('UPDATE placements SET ends_at=MAX(?2,starts_at+1) WHERE id=?1 AND ends_at>MAX(?2,starts_at+1) RETURNING ends_at').bind(params.id,now)
 ])
 if(meta.changes)return json({ok:true})
 if(ended)return json({ended:true,endsAt:ended.ends_at})
 if(await byId(env,'placements',params.id))fail(409,'placement_has_events')
 fail(404,'not_found')
}

export const routes=[
 ['GET','advertisers',advertisers],
 ['POST','advertisers',addAdvertiser],
 ['GET','campaigns',campaigns],
 ['POST','campaigns',addCampaign],
 ['PATCH','campaigns/:id',changeCampaign],
 ['GET','creatives',creatives],
 ['POST','creatives',addCreative],
 ['POST','creatives/:id/approve',approve],
 ['GET','files/:id',file],
 ['GET','placements',placements],
 ['POST','placements',addPlacement],
 ['DELETE','placements/:id',removePlacement],
 ['GET','slots',()=>json({slots:SLOTS})]
].map(([method,path,handler])=>({method,path:'/api/admin/'+path,auth:'admin',handler}))
