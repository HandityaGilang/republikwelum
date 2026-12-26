const key='welum.economy.v1', interval=7200000
export const jobNames={farm:'Petani',bar:'Barista',fast:'Cepat saji',warteg:'Warteg'}
const date=now=>new Date(now+7*3600000).toISOString().slice(0,10)
function entry(s,label,kr=0,energy=0){
 if(!Number.isSafeInteger(s.balance+kr)||s.balance+kr<0)throw Error('Saldo tidak valid.')
 s.balance+=kr
 s.log.unshift({at:Date.now(),label,kr,energy})
 s.log.length=Math.min(100,s.log.length)
}
function create(today){
 const s={balance:0,energy:100,anchor:Date.now(),day:today,items:{bekal:1},log:[],jobs:{},active:null}
 for(const id of Object.keys(jobNames)){
  const best=Number(localStorage.getItem('welum.daily.'+today+'.'+(id==='fast'?'burger':id)))
  s.jobs[id]={today:0,all:0,best:Number.isSafeInteger(best)&&best>0?best:0}
 }
 for(const k of Object.keys(localStorage)){
  const match=/^welum\.pay\.v1\.(farm|bar|fast|warteg)\.(\d{4}-\d\d-\d\d)\./.exec(k)
  if(!match)continue
  const amount=Number(localStorage.getItem(k)),j=s.jobs[match[1]]
  if(!Number.isSafeInteger(amount)||amount<=0)continue
  j.all+=amount
  if(match[2]===today)j.today+=amount
 }
 const old=Object.values(s.jobs).reduce((a,j)=>a+j.all,0)
 if(old)entry(s,'Gaji sebelumnya',old)
 entry(s,'Modal warga baru',500)
 return s
}
function reset(s,today){
 s.day=today
 for(const j of Object.values(s.jobs))j.today=j.best=0
 s.ate=false
}
function update(action){
 const now=Date.now(),today=date(now),raw=localStorage.getItem(key)
 const s=raw===null?create(today):JSON.parse(raw)
 if(!Number.isSafeInteger(s.balance)||!Number.isInteger(s.energy)||s.energy<0||s.energy>100)throw Error('Data dompet tidak valid.')
 if(s.day!==today)reset(s,today)
 if(s.energy<100&&now>=s.anchor+interval){
  const steps=Math.floor((now-s.anchor)/interval),gain=Math.min(100-s.energy,steps*10)
  s.anchor+=steps*interval;s.energy+=gain
  entry(s,'Energi pulih',0,gain)
 }
 if(s.active&&now>=s.active.until){s.active=null;entry(s,'Sesi kedaluwarsa')}
 action?.(s,now)
 const next=JSON.stringify(s)
 if(next!==raw)localStorage.setItem(key,next)
 return s
}
// One atomic snapshot per local profile. Replace this boundary with server calls for online play.
function commit(action){
 return navigator.locks.request(key,async()=>update(action))
}
export const wallet=()=>commit()
export const startJob=id=>commit((s,now)=>{
 if(!Object.hasOwn(jobNames,id))throw Error('Pekerjaan tidak tersedia.')
 if(s.active)throw Error('Masih ada sesi kerja aktif. Coba lagi dalam '+Math.ceil((s.active.until-now)/1000)+' detik.')
 if(s.energy<10)throw Error('Energi kurang. Buka Dompet untuk cek bekal atau waktu pemulihan.')
 if(s.energy===100)s.anchor=now
 s.energy-=10
 s.active={token:crypto.randomUUID(),id,day:s.day,until:now+180000}
 entry(s,'Mulai · '+jobNames[id],0,-10)
})
export const closeJob=(token,result)=>commit(s=>{
 const a=s.active
 if(!a||a.token!==token)throw Error('Sesi sudah ditutup atau kedaluwarsa.')
 s.active=null
 if(!result){entry(s,'Batal · '+jobNames[a.id]);return}
 const {total,pay}=result,j=s.jobs[a.id]
 if(![total,pay].every(n=>Number.isSafeInteger(n)&&n>=0))throw Error('Hasil tidak valid.')
 j.all+=pay
 if(a.day===s.day){j.today+=pay;j.best=Math.max(total,j.best)}
 entry(s,'Gaji · '+jobNames[a.id],pay)
})
export const eat=()=>commit(s=>{
 if(!s.items.bekal||s.ate||s.energy>90)throw Error('Bekal belum bisa digunakan.')
 s.items.bekal--;s.ate=true;s.energy+=10
 entry(s,'Bekal nasi',0,10)
})
export const debugWallet=(op,value)=>commit((s,now)=>{
 if(op==='kr'&&Number.isSafeInteger(value)&&value>0&&value<=100000)entry(s,'Debug · Tambah KR',value)
 else if(op==='energy'&&Number.isInteger(value)&&value>=0&&value<=100){
  entry(s,'Debug · Energi',0,value-s.energy);s.energy=value;s.anchor=now
 }else if(op==='item'){s.items.bekal++;entry(s,'Debug · +1 bekal')}
 else if(op==='day'){
  if(s.active)throw Error('Selesaikan sesi kerja dahulu.')
  reset(s,s.day);entry(s,'Debug · Reset harian')
 }else throw Error('Periksa angka yang dimasukkan.')
})

