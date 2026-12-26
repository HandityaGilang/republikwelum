// The public state of the city, polled by every open page: few queries, nothing about any one person.
import {json} from './http.js'
import {activePlacements} from './ads.js'
import {minAge} from './residents.js'
import {DEFAULTS,nextDeparture,vehicleFor} from '../../shared/queue.js'

async function city(request,env,{now}){
 const departAt=nextDeparture(now)
 const [[population,next,news],ads]=await Promise.all([
  env.DB.batch([
   env.DB.prepare('SELECT COUNT(*) AS n FROM residents WHERE arrived_at IS NOT NULL'),
   env.DB.prepare('SELECT COUNT(*) AS n FROM tickets WHERE depart_at=?1').bind(departAt),
   env.DB.prepare('SELECT at,kind,text,district FROM news ORDER BY at DESC,id DESC LIMIT 20')
  ]),
  activePlacements(env.DB,now)
 ])
 return json({
  now,
  config:{followRequired:env.FOLLOW_REQUIRED!=='0',minAge:minAge(env),igHandle:env.IG_HANDLE,adContact:env.AD_CONTACT},
  population:population.results[0].n,
  next:{departAt,arriveAt:departAt+DEFAULTS.duration*60000,vehicle:vehicleFor(departAt),count:next.results[0].n},
  news:news.results,
  ads
 },200,{'Cache-Control':'public, max-age=15'})
}

export const routes=[{method:'GET',path:'/api/city',handler:city}]
