import {pollConversations,refreshToken,cleanupDms} from './instagram.js'
import {processArrivals} from './queue.js'
import {rollup} from './ads.js'
import {cleanupLinks} from './links.js'
import {cleanupSessions} from './sessions.js'
import {cleanupSearches} from './residents.js'

// Each step runs even if an earlier one failed: a broken roll-up must not stop arrivals.
export async function tick(env,now){
 const steps=[
  ['token',()=>refreshToken(env,now)],
  ['poll',()=>pollConversations(env,now)],
  ['arrivals',()=>processArrivals(env.DB,now)],
  ['rollup',()=>rollup(env.DB,now)],
  ['links',()=>cleanupLinks(env.DB,now)],
  ['sessions',()=>cleanupSessions(env.DB,now)],
  ['searches',()=>cleanupSearches(env.DB,now)],
  ['dms',()=>cleanupDms(env.DB,now)]
 ]
 for(const [name,step] of steps){
  try{await step()}
  catch(error){console.error('cron step failed',name,error.name)}
 }
}
