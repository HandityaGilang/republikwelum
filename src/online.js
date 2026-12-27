// The live city. state holds the server's answers; the game reads them and never sends back a result of its own.
// Offline nothing here starts: online is false, allowed() is always true and state stays empty.
import {api,events,online} from './api.js'
import {preset} from './wardrobe.js'
import {DEFAULTS,vehicleFor} from '../shared/queue.js'
export {online}

const POLL_MS=30000,SLOW_MS=300000,STEP_MS=DEFAULTS.interval*60000

// deleted: the last session ended because the account was deleted.
export const state={city:null,me:null,roster:[],taken:null,deleted:false}
// Set in a tab that showed another resident before, until the page says who is signed in now.
export const switchedKey='welum.ganti.v1'
// Set by the interface. visitorAction(name): a visitor, or a resident still on the way, tried 'jalan', 'avatar',
// 'hunian', 'kerja' or 'chat'. changed(what): after every change. adsReady(ads): after every good /city answer.
// switched(): this browser is now signed in as somebody else, so the page has to start over.
export const ui={visitorAction:null,changed:null,adsReady:null,switched:null}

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
// While a home is being written they are dropped too: the page would reload for the new address before the house
// design and the furniture are kept.
let latest=0,known=false,moving=false
// What this browser keeps for a resident: wallet and work (the older pay records would refill a new wallet), house
// design, furniture, the ticket to greet; and per tab the ad session, the invitation, the spawn and the scene left.
const kept={
 localStorage:/^welum\.((economy|hunian|pindah|tiket)\.v1$|room\.v1\.|pay\.v1\.|daily\.)/,
 sessionStorage:/^welum\.((page|ajakan)\.v1|lastSpawn)$/
}
const ownerKey='welum.warga.v1'
// Leaves the kept data to me, the resident now signed in, or to nobody. Another resident's goes; data without an
// owner is taken over. A logout does not come here: the same person usually returns.
function keepFor(me){
 for(const [name,mine] of Object.entries(kept))try{
  const store=globalThis[name],owner=store.getItem(ownerKey),now=me&&ticketOf(me)
  if(now&&owner===now)continue
  if(!now||owner!==null){
   for(const key of Object.keys(store))if(mine.test(key)&&!(me&&store.getItem(key)===me.name))store.removeItem(key) // A ticket in this very name is theirs.
   if(name==='sessionStorage'){
    history.replaceState(null,'')
    if(now&&localStorage.getItem('welum.tiket.v1')!==me.name)store.setItem(switchedKey,'1')
   }
  }
  now?store.setItem(ownerKey,now):store.removeItem(ownerKey)
 }catch{} // Blocked storage kept nothing.
}
// A deletion is on its way, or was sent and never answered: a session that ends now ended by it.
let deleting=false,erasing=false
// The server ended this browser's session: a 401, a logout or a deleted account.
export function endSession(){
 known=true;latest++
 if(!state.me)return
 const {ktw}=state.me
 state.deleted=deleting;deleting=false
 state.me=null
 if(state.deleted)keepFor(null)
 emit('me')
 if(!state.deleted)return
 state.roster=state.roster.filter(r=>r.ktw!==ktw)
 emit('roster')
}
events.noSession=endSession
// The server gives no id. Its ticket (departure and seat) stays with a resident for good, and no two residents share
// a name; together they tell people apart even when a name or a seat is given out again after a deletion.
// While the vehicle is on its way the name decides alone, because the development arrival moves the departure.
const ticketOf=me=>me.ticket.departAt+'.'+me.ticket.seat
const same=(shown,now)=>shown.name===now.name&&(!shown.ktw||ticketOf(shown)===ticketOf(now))
// The cookie belongs to the whole browser, so a login in another tab changes who this page speaks for.
// Nothing on this page is theirs: it keeps showing the first resident, and writes nothing, until ui.switched()
// has it start over.
// Every write for the resident comes through here. An account must not change because of another one's button.
async function confirmMe(){
 const shown=state.me,now=await api('/me')
 if(shown&&same(shown,now)){deleting=false;return}
 if(shown)ui.switched?.()
 throw Object.assign(Error('other_resident'),{status:409,code:'other_resident'})
}
async function asMe(path,options){
 await confirmMe()
 return api(path,options)
}
export async function refreshMe(){
 const mine=++latest
 let me
 try{me=await api('/me')}catch{return state.me}
 if(mine!==latest||moving)return state.me
 known=true
 if(state.me&&!same(state.me,me)){ui.switched?.();return state.me}
 if(!erasing)deleting=false // The account answers, so no deletion reached it.
 keepFor(me)
 state.me=me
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

// Rejects with unsure set when nobody could say whether the server made the move.
export async function takeHome(address){
 await confirmMe()
 moving=true
 try{
  try{await api('/me/home',{method:'POST',body:{address}})}catch(error){
   if(error.code==='home_taken')await refreshTaken().catch(()=>{})
   if(error.status>=400&&error.status<500)throw error
   // A lost answer is not a refusal: the server knows where the resident lives now.
   const now=await api('/me').catch(()=>{throw Object.assign(error,{unsure:true})})
   if(now.home!==address)throw error
  }
  latest++
  if(state.me)state.me.home=address
  emit('home')
 }finally{moving=false}
}
export async function sendLook(look){
 const saved=(await asMe('/me/look',{method:'POST',body:{look}})).look
 latest++
 if(state.me)state.me.look=saved
 emit('look')
 return saved
}
export const endDevice=id=>asMe('/me/sessions/'+id,{method:'DELETE'})
export const handoffLink=()=>asMe('/me/handoff',{method:'POST'})
export const logout=()=>asMe('/logout',{method:'POST'})
// Rejects with unsure set when nobody could say whether the account is gone.
export async function deleteAccount(){
 await confirmMe()
 deleting=erasing=true
 try{await api('/me',{method:'DELETE'})}catch(error){
  erasing=false
  // A lost answer is not a refusal. If the account is gone, this question ends the session.
  if(state.me)await api('/me').then(()=>{deleting=false},e=>{error.unsure=e.status!==401})
  if(state.me)throw error
  return
 }
 erasing=false
 endSession()
}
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
  // Another tab may have logged in, or in as somebody else, meanwhile.
  if(!document.hidden)state.me?refreshMe():known=false
  plan()
 })
 await poll()
}
