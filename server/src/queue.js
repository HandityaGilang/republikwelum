// Tickets and arrivals on D1; the schedule rules are shared/queue.js.
import {json} from './http.js'
import {DEFAULTS,capacityFor,pickSeat,vehicleFor} from '../../shared/queue.js'

export const STEP_MS=DEFAULTS.interval*60000

// Where a new registrant starts looking. capacity follows everyone not yet departed, the newcomer included.
export async function ticketFor(db,now){
 const {results}=await db.prepare('SELECT depart_at,COUNT(*) AS n FROM tickets WHERE depart_at>?1 GROUP BY depart_at').bind(now).all()
 const load=new Map(results.map(row=>[row.depart_at,row.n]))
 const waiting=results.reduce((sum,row)=>sum+row.n,1)
 return {...pickSeat(now,load,waiting),capacity:capacityFor(waiting)}
}

// The seat is taken here, never read first. A full departure selects NULL as depart_at, so NOT NULL rolls the
// batch back. Full means the highest seat number, so a seat freed by deletion never pushes one past capacity.
export function ticketStatement(db,{departAt,capacity,nonce}){
 const last='(SELECT COALESCE(MAX(seat),0) FROM tickets WHERE depart_at=?2)'
 return db.prepare(`INSERT INTO tickets (resident_id,depart_at,arrive_at,vehicle,seat)
  SELECT r.id,CASE WHEN ${last}<?5 THEN ?2 END,?3,?4,${last}+1
  FROM login_links l JOIN residents r ON r.igsid=l.igsid WHERE l.used_by=?1`)
  .bind(nonce,departAt,departAt+DEFAULTS.duration*60000,vehicleFor(departAt),capacity)
}

const ARRIVING='tickets t JOIN residents r ON r.id=t.resident_id WHERE r.arrived_at IS NULL AND t.arrive_at<=?1'

// One batch, so two overlapping runs cannot number anyone twice. The news goes first, while the arriving
// residents can still be told apart; the counter never goes down, so a deleted number stays unused.
export async function processArrivals(db,now){
 const [,numbered]=await db.batch([
  db.prepare(`INSERT INTO news (at,kind,text) SELECT arrive_at,'arrival',
    CASE vehicle WHEN 'kereta' THEN 'Kereta' ELSE 'Pesawat' END||' tiba: '||n||' warga baru. Kini ada '||
    replace(printf('%,d',(SELECT COUNT(*) FROM residents WHERE arrived_at IS NOT NULL)+SUM(n) OVER (ORDER BY arrive_at)),',','.')||
    ' penduduk di Welakarta.'
   FROM (SELECT t.arrive_at,MIN(t.vehicle) AS vehicle,COUNT(*) AS n FROM ${ARRIVING} GROUP BY t.arrive_at)
   ORDER BY arrive_at`).bind(now),
  db.prepare(`UPDATE residents SET ktw=(SELECT value FROM counters WHERE key='ktw')+a.n,arrived_at=a.arrive_at
   FROM (SELECT t.resident_id,t.arrive_at,ROW_NUMBER() OVER (ORDER BY t.arrive_at,t.seat) AS n FROM ${ARRIVING}) AS a
   WHERE residents.id=a.resident_id`).bind(now),
  db.prepare("UPDATE counters SET value=MAX(value,(SELECT COALESCE(MAX(ktw),0) FROM residents)) WHERE key='ktw'")
 ])
 return numbered.meta.changes
}

export function formatKtw(n){return 'WLM-'+String(n).padStart(6,'0')}

export const routes=[
 {method:'POST',path:'/api/dev/arrive',auth:'dev',handler:async(request,env,{now})=>{
  // Every waiting ticket shifts by the same amount, so departures keep their order, and takes a seat past
  // those of the arrived, whose departure it may now share.
  await env.DB.prepare(`UPDATE tickets SET depart_at=depart_at-w.delta,arrive_at=arrive_at-w.delta,seat=seat+w.taken
   FROM (SELECT MAX(t.arrive_at) FILTER (WHERE r.arrived_at IS NULL)-?1 AS delta,
    COALESCE(MAX(t.seat) FILTER (WHERE r.arrived_at IS NOT NULL),0) AS taken
    FROM tickets t JOIN residents r ON r.id=t.resident_id) AS w
   WHERE w.delta>0 AND resident_id IN (SELECT id FROM residents WHERE arrived_at IS NULL)`).bind(now).run()
  return json({arrived:await processArrivals(env.DB,now)})
 }}
]
