// The live city. state holds the server's answers; the game reads them and never sends back a result of its own.
// Offline nothing here starts: online is false, allowed() is always true and state stays empty.
import {api,events,online} from './api.js'
import {preset} from './wardrobe.js'
import {DEFAULTS,vehicleFor} from '../shared/queue.js'
export {online}

const POLL_MS=30000,SLOW_MS=300000,STEP_MS=DEFAULTS.interval*60000

export const state={city:null,me:null,roster:[],taken:null}
// Set by the interface. visitorAction(name): a visitor, or a resident still on the way, tried 'jalan', 'avatar',
// 'hunian', 'kerja' or 'chat'. changed(what): after every change. adsReady(ads): after every good /city answer.
export const ui={visitorAction:null,changed:null,adsReady:null}

const listeners=[]
// fn(what), what being 'city', 'me', 'roster', 'home' or 'look'. Runs before ui.changed.
export function onChange(fn){listeners.push(fn)}
function emit(what){
 for(const fn of listeners)fn(what)
 ui.changed?.(what)
}

export const arrived=()=>state.me?.state==='resident'
export function allowed(name){
 if(!online||arrived())return true
 ui.visitorAction?.(name)
 return false
}

// A failed request keeps the last good answer; the next poll asks again.
// Every request for state.me and every change to it takes a number: an answer older than the latest is dropped.
let latest=0,known=false
// The server ended this browser's session: a 401, a logout or a deleted account.
export function endSession(){
 known=true;latest++
 if(!state.me)return
 state.me=null
 emit('me')
}
events.noSession=endSession
export async function refreshMe(){
 const mine=++latest
 let me
 try{me=await api('/me')}catch{return state.me}
 if(mine!==latest)return state.me
 known=true;state.me=me
 emit('me')
 return state.me
}

let offset=0
export const serverNow=()=>Date.now()+offset
export async function refreshCity(){
 try{state.city=await api('/city')}catch{return state.city}
 offset=state.city.now-Date.now()
 emit('city')
 ui.adsReady?.(state.city.ads)
 return state.city
}

let rosterAt=-Infinity
async function refreshRoster(){
 try{state.roster=(await api('/roster?limit=38')).residents}catch{return}
 rosterAt=Date.now()
 emit('roster')
}
export async function refreshTaken(){state.taken=(await api('/homes/taken')).taken}

export async function takeHome(address){
 let home
 try{home=(await api('/me/home',{method:'POST',body:{address}})).home}catch(error){
  if(error.code==='home_taken')await refreshTaken().catch(()=>{})
  throw error
 }
 latest++
 if(state.me)state.me.home=home
 emit('home')
}
export async function sendLook(look){
 const saved=(await api('/me/look',{method:'POST',body:{look}})).look
 latest++
 if(state.me)state.me.look=saved
 emit('look')
 return saved
}
export const endDevice=id=>api('/me/sessions/'+id,{method:'DELETE'})
export const handoffLink=()=>api('/me/handoff',{method:'POST'})
export const logout=()=>api('/logout',{method:'POST'})
export const deleteAccount=()=>api('/me',{method:'DELETE'})
// Follows the KTW number, so a resident who never saved a look gets the same starter look on every device.
export const starterLook=()=>preset(Number(state.me.ktw.slice(4)))
export const myLook=()=>state.me.look??starterLook()

// The next two arrivals. /city names the next departure only, so the vehicle already on its way comes from
// the shared schedule, without a passenger count.
export function nextArrivals(next,now){
 const ride=next.arriveAt-next.departAt,rows=[]
 for(let at=next.departAt-STEP_MS;rows.length<2;at+=STEP_MS){
  if(at+ride>now)rows.push({vehicle:vehicleFor(at),arriveAt:at+ride,count:at===next.departAt?next.count:null})
 }
 return rows
}

let timer=0,busy=false,polledAt=0
function plan(){
 clearTimeout(timer)
 if(!document.hidden)timer=setTimeout(poll,Math.max(0,polledAt+POLL_MS-Date.now()))
}
async function poll(){
 if(busy)return
 busy=true;polledAt=Date.now()
 const slow=polledAt-rosterAt>=SLOW_MS
 const me=!known||state.me&&(slow||!arrived())
 try{await Promise.all([refreshCity(),slow&&refreshRoster(),me&&refreshMe()])}finally{busy=false;plan()}
}
// Resolves once the first answers are in, or have failed. hooks: any of the fields of ui.
export async function start(hooks){
 Object.assign(ui,hooks)
 document.addEventListener('visibilitychange',()=>{
  if(!document.hidden&&!state.me)known=false // Another tab may have logged in meanwhile.
  plan()
 })
 await poll()
}
