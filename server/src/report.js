// A campaign's report, for whoever holds its link. Definitions: spec S8.3 and S8.4.
import {fail,json} from './http.js'
import {SQL_DAY} from './ads.js'

const MINE='placement_id IN (SELECT id FROM placements WHERE campaign_id=?1)'

// One statement reads both tables, so a roll-up can never fall between the two reads.
// Sessions are distinct per day and placement, the grain ad_daily keeps.
const FIGURES=`SELECT day,slot,kind,SUM(n) AS n FROM (
  SELECT day,placement_id,kind,n FROM ad_daily WHERE ${MINE}
  UNION ALL SELECT ${SQL_DAY},placement_id,kind,COUNT(*) FROM ad_events WHERE ${MINE} GROUP BY 1,2,3
  UNION ALL SELECT ${SQL_DAY},placement_id,'sessions',COUNT(DISTINCT session) FROM ad_events WHERE ${MINE} GROUP BY 1,2
 ) AS f JOIN placements p ON p.id=f.placement_id GROUP BY day,slot,kind ORDER BY day,slot`

const rate=(part,whole)=>whole?part/whole:null

function figures(count){
 const rendered=count.rendered??0,viewable=count.viewable??0,unmeasured=count.unmeasured??0
 const impressions=rendered+unmeasured
 return {impressions,viewable,nonviewable:rendered-viewable,undetermined:unmeasured,
  measuredRate:rate(rendered,impressions),viewableRate:rate(viewable,rendered),
  sessions:count.sessions??0,clicks:count.click??0,played:count.played??0,completed:count.completed??0,muted:count.muted??0}
}

export async function reportData(db,token,now){
 const campaign=await db.prepare(`SELECT c.id,c.name,c.starts_at,c.ends_at,a.name AS advertiser
  FROM campaigns c JOIN advertisers a ON a.id=c.advertiser_id WHERE c.report_token=?1`).bind(token).first()
 if(!campaign)return null
 const {results}=await db.prepare(FIGURES).bind(campaign.id).all()
 const groups=new Map(),sum={}
 for(const {day,slot,kind,n} of results){
  const key=day+' '+slot
  if(!groups.has(key))groups.set(key,{day,slot,count:{}})
  groups.get(key).count[kind]=n
  sum[kind]=(sum[kind]??0)+n
 }
 return {campaign:campaign.name,advertiser:campaign.advertiser,from:campaign.starts_at,to:campaign.ends_at,timeZone:'WIB',sessionsNote:'daily',
  rows:[...groups.values()].map(({day,slot,count})=>({day,slot,...figures(count)})),totals:figures(sum)}
}

async function report(env,{params,now}){
 return await reportData(env.DB,params.token,now)??fail(404,'not_found')
}

// The headings are the report page's own terms (server/pages/laporan.js): one name per figure.
const COLUMNS=[['Tanggal (WIB)','day'],['Penempatan','slot'],['Tayangan','impressions'],['Terlihat','viewable'],
 ['Tidak terlihat','nonviewable'],['Tidak terukur','undetermined'],['Rasio terukur','measuredRate'],
 ['Rasio terlihat','viewableRate'],['Sesi unik (per hari per penempatan)','sessions'],['Klik','clicks'],['Diputar','played'],
 ['Selesai','completed'],['Dibisukan','muted']]

// Every value is a day, a slot id or a number, so none needs quoting. A missing rate is left empty.
async function csv(request,env,ctx){
 const data=await report(env,ctx)
 const lines=[COLUMNS.map(([title])=>title),...data.rows.map(row=>COLUMNS.map(([,key])=>row[key]??''))]
 return new Response(lines.map(line=>line.join(',')+'\r\n').join(''),{headers:{
  'Content-Type':'text/csv; charset=utf-8','Content-Disposition':'attachment; filename="laporan.csv"','Cache-Control':'no-store'
 }})
}

export const routes=[
 {method:'GET',path:'/api/report/:token',handler:async(request,env,ctx)=>json(await report(env,ctx))},
 {method:'GET',path:'/laporan/:token.csv',handler:csv}
]
