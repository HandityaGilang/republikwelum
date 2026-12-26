import {pollConversations} from './instagram.js'
import {processArrivals} from './queue.js'
import {rollup} from './ads.js'
import {cleanupLinks} from './links.js'
import {cleanupSessions} from './sessions.js'
import {cleanupSearches} from './residents.js'

export async function tick(env,now){
 await pollConversations(env,now)
 await processArrivals(env.DB,now)
 await rollup(env.DB,now)
 await cleanupLinks(env.DB,now)
 await cleanupSessions(env.DB,now)
 await cleanupSearches(env.DB,now)
}
