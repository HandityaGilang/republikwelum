import {wallet,startJob,closeJob} from './economy.js'
import {openWallet} from './purse.js'
import {workSounds} from './work-sounds.js'
import {fast} from './burger.js'
import {food,guest,rice,coffee} from './work-art.js'
import {readSession,changeScene} from './scenes.js'
const $=id=>document.getElementById(id)
const rnd=n=>Math.floor(Math.random()*n)
const duration=90

const jobs={
 farm:{rate:40,fine:5,name:'Petani',place:'Sawah Kulon',icon:rice,title:'Air untuk sawah',goal:3,unit:'petak',hint:'Klik ubin untuk memutar saluran. Hubungkan air ke padi. Setiap 24 putaran tanpa menyambung air kena penalti.',play:farm},
 bar:{rate:24,fine:6,name:'Barista',place:'Kafe Welakarta',icon:coffee,title:'Racik minuman',goal:5,unit:'gelas',hint:'Tahan Tuang atau spasi, lalu lepas di zona hijau. Kecepatan berubah tiap lapisan. Terlambat atau terlalu cepat kena penalti.',play:bar},
 warteg:{rate:15,fine:5,name:'Pegawai warteg',place:'Warteg Karunia Baru',icon:food(2),title:'Pesanan berurutan',goal:8,unit:'pelanggan',hint:'Pilih makanan sesuai urutan pesanan dari kiri ke kanan. Salah satu saja, susun kembali dari awal.',play:warteg},
 fast:{rate:40,fine:3,name:'Pegawai cepat saji',place:'Restoran cepat saji',icon:food(6),title:'Menara burger',goal:3,unit:'burger',hint:'Geser nampan dengan mouse, sentuhan, atau tombol ← →. Tangkap bahan sesuai urutan. Salah atau luput kena penalti, tumpukan tetap aman.',play:fast}
}
export async function jobBoard(panel,only,start){
 let state
 try{state=await wallet()}catch{panel('<p>Dompet tidak tersedia. Cek izin penyimpanan browser.</p>');return}
 const {jobs:sums,balance,energy}=state
 const list=Object.entries(jobs).filter(([id])=>!only||id===only)
 panel('<section id="jobList"><small>WELAKARTA &nbsp; / &nbsp; 90 DETIK</small><h2>Pekerjaan harian</h2><button id="openWallet">Dompet <b>'+balance.toLocaleString('id-ID')+' KR</b><span>⚡ '+energy+'/100</span> ›</button>'+list.map(([id,j])=>{
  const n=sums[id].best
  return '<button data-job="'+id+'"><i>'+j.icon+'</i><span><b>'+j.name+'</b><small>+'+j.rate+' / '+j.unit+' &nbsp; · &nbsp; −'+j.fine+' / salah</small><em>'+(n>=j.goal?'✓ Tuntas · ':'')+n+' / '+j.goal+' '+j.unit+'</em><small class="earned">Hari ini '+sums[id].today+' &nbsp; · &nbsp; Total '+sums[id].all+' kredit</small></span>›</button>'
 }).join('')+'<p>Total gaji '+Object.values(sums).reduce((n,j)=>n+j.all,0).toLocaleString('id-ID')+' KR · 10 energi per sesi.<br>Pulih 10 tiap 2 jam. Target berganti 00.00 WIB.</p></section>')
 $("popup").scrollTop=0
 $("openWallet").onclick=()=>openWallet(panel,()=>jobBoard(panel,only,start))
 for(const b of document.querySelectorAll('[data-job]'))b.onclick=()=>start(b.dataset.job)
}
export async function shift(){
 const session=readSession(),id=session.work.job,j=jobs[id]
 await document.fonts.load('700 20px Welum')
 document.title=j.name+' · Republik Welum'
 document.body.className='onShift '+id
 document.body.innerHTML=`<main id="workScene"><div class="workHud"><div><small>${j.place}</small><b>${j.name}</b></div><div class="workStats"><strong id="score"></strong><strong id="netPay"></strong><strong id="timer">01:30</strong><button id="quit">Keluar</button></div></div>
 <div id="workBoard"><div id="playfield"></div><div id="feedback" role="status"></div></div>
 <div id="task">${j.hint}</div></main><dialog id="brief"></dialog>`
 const sounds=workSounds(id)
 const modal=$('brief'),field=$('playfield')
 let slip,total=0,errors=0,start,active=false,update,feedbackTimer,workDay
 let busy=false
 const exit=async()=>{
  if(busy)return
  if(active){
   if(elapsed()>=duration){end();return}
   active=false
   try{await closeJob(slip)}catch{}
  }
  if(session.cafe)delete session.work
  changeScene(session.cafe?'kafe':false,session)}
 const net=()=>Math.max(0,total*j.rate-errors*j.fine)
 function tally(){
  $('netPay').innerHTML=net()+' kredit<small>'+errors+' salah · −'+errors*j.fine+'</small>'
  $('score').textContent=(total>=j.goal?'✓ ':'')+total+' / '+j.goal+' '+j.unit
 }
 function feedback(text,bad=false){
  const f=$('feedback');f.textContent=text;f.classList.toggle('bad',bad)
  clearTimeout(feedbackTimer);feedbackTimer=setTimeout(()=>f.textContent='',930)
 }
 const elapsed=()=>(performance.now()-start)/1000
 async function end(){
  if(!active)return
  active=false
  $('timer').textContent='00:00'
  busy=true
  let state
  try{state=await closeJob(slip,{total,pay:net()})}
  catch(e){
   busy=false
   intro('Gaji belum tersimpan','Periksa penyimpanan atau masa berlaku sesi.','Coba simpan lagi')
   $('startShift').onclick=()=>{modal.close();active=true;end()}
   return
  }
  busy=false
  const earned=state.jobs[id]
  const receipt='<div class="paySlip"><span>'+total+' '+j.unit+' × '+j.rate+'</span><b>'+total*j.rate+'</b><span>'+errors+' salah × '+j.fine+'</span><b>−'+errors*j.fine+'</b><span>Gaji bersih</span><b id="paid">'+net()+' kredit</b></div>'
  intro(total>=j.goal?'Target tercapai!':'Sesi selesai',receipt+'Saldo <b>'+state.balance+' KR</b> · Energi '+state.energy+'/100<br>Total '+j.name.toLowerCase()+' '+earned.all+' kredit<br>'+(workDay===state.day?'Terbaik hari ini '+earned.best+' / '+j.goal:'Sesi hari sebelumnya'),'Main lagi')

 }
 function live(){
  if(active&&elapsed()>=duration)end()
  return active
 }
 function win(){if(live()){total++;tally();sounds.success();feedback(total===j.goal?'Target tercapai!':'+1 '+j.unit)}}
 function fail(msg){if(live()){errors++;tally();feedback(msg+' −'+j.fine+' kredit',true)}}
 function frame(){
  if(!live())return
  const left=Math.ceil(duration-elapsed())
  $('timer').textContent='0'+Math.floor(left/60)+':'+String(left%60).padStart(2,'0')
  $('timer').classList.toggle('urgent',left<=10)
  update?.(elapsed())
  requestAnimationFrame(frame)
 }
 function intro(title,desc,label){
  modal.innerHTML='<i>'+j.icon+'</i><small>'+j.place+'</small><h2>'+title+'</h2><p>'+desc+'</p><button id="startShift">'+label+'</button><button id="exitShift">Kembali ke '+(session.cafe?'kafe':'kota')+'</button>'
  modal.showModal()
  $('exitShift').onclick=exit
  $('startShift').onclick=async()=>{
   if(start!==undefined){location.reload();return}
   sounds.start()
   const btn=$('startShift')
   btn.disabled=busy=true
   try{
    const state=await startJob(id)
    workDay=state.day;slip=state.active.token
   }catch(e){
    modal.querySelector('p').textContent=e.message
    return
   }finally{btn.disabled=busy=false}
   modal.close();active=true;start=performance.now();frame()
  }
 }
 modal.oncancel=e=>e.preventDefault()
 $('quit').onclick=exit
 tally()
 update=j.play({field,sounds,job:j,win,fail,feedback,live,elapsed})
 intro(j.title,j.hint+'<br><br><b>+'+j.rate+' kredit / '+j.unit+' · −'+j.fine+' / salah</b><br>Mulai memakai 10 energi. Keluar lebih awal membatalkan gaji dan energi tetap terpakai.<br><br><b>Target '+j.goal+' '+j.unit+' · 90 detik</b>','Mulai kerja')
}
function warteg({field,job,win,fail,live}){
 const names=['Nasi','Ayam','Telur','Tempe','Sayur','Sambal']
 let count=0,order=[],step=0
 field.innerHTML='<div class="awning"></div><div id="customer"></div><div id="receipt"></div><div id="buffet">'+names.map((name,i)=>'<button data-food="'+i+'">'+food(i)+'<b>'+name+'</b></button>').join('')+'</div>'
 function ticket(){
  $('receipt').innerHTML='<small>PESANAN &nbsp; #'+String(count+1).padStart(2,'0')+'</small><div>'+order.map((n,i)=>'<span class="'+(i<step?'done':i===step?'next':'')+'"><em>'+(i<step?'✓':i+1)+'</em>'+food(n)+names[n]+'</span>').join('')+'</div>'
 }
 function customer(){
  const options=[1,2,3,4,5]
  const previous=order
  order=[0]
  const size=Math.min(5,3+Math.floor(count/3)+rnd(2))
  while(order.length<size)order.push(options.splice(rnd(options.length),1)[0])
  if(order.length===previous.length&&order.every((n,i)=>n===previous[i]))[order[1],order[2]]=[order[2],order[1]]
  $('customer').innerHTML=guest(count%12)
  step=0;ticket()
 }
 let reacting=false
 function react(ok){
  reacting=true
  const mood=ok?'happy':'sad',face=$('customer')
  face.className=mood
  face.innerHTML=guest(count%12,mood)+'<b class="change">'+(ok?'+'+job.rate:'−'+job.fine)+' kredit</b>'
  $('netPay').animate([{background:ok?'#80e8a3':'#ff9586',scale:'1.12'},{background:'#ffe08e',scale:'1'}],{duration:650})
  setTimeout(()=>{
   reacting=false;face.className=''
   if(ok){count++;customer()}
   else face.innerHTML=guest(count%12)
  },ok?1010:800)
 }
 function pick(i){
  if(!live()||reacting)return
  if(order[step]!==i){step=0;fail('Urutan salah! Ulangi dari nasi.');react(false)}
  else if(++step===order.length){win();react(true)}
  ticket()
 }
 for(const b of field.querySelectorAll('[data-food]'))b.onclick=()=>pick(+b.dataset.food)
 customer()
}
function farm({field,win,live,fail}){
 // Each route starts at the left sluice and ends at the bottom right paddy.
 const routes=[[0,4,5,1,2,6,10,11],[0,1,5,4,8,9,10,6,7,11],[0,1,2,3,7,6,5,9,10,11],[0,4,8,9,5,1,2,6,7,11],[0,1,5,6,2,3,7,11]]
 const delta=[-4,1,4,-1]
 let cells,turns=0,last=rnd(routes.length)
 field.innerHTML='<div id="terrace"></div><div id="turns"></div><div id="sluice">AIR →</div><div id="paddy">'+rice+'</div><div id="pipes"></div>'
 for(let i=0;i<12;i++){
  const plant=document.createElement('div')
  plant.style.left=(i<6?1:82)+(i%2)*7+'%'
  plant.style.top=(i<6?37:1)+Math.floor(i%6/2)*20+'%'
  plant.innerHTML=rice
  $('terrace').append(plant)
 }
 function connected(){
  const wet=new Set(),queue=cells[0].includes(3)?[0]:[]
  while(queue.length){
   const i=queue.pop()
   if(wet.has(i))continue
   wet.add(i)
   for(const d of cells[i]){
    if(d===1&&i%4===3||d===3&&i%4===0)continue
    const n=i+delta[d]
    if(cells[n]?.includes((d+2)%4))queue.push(n)
   }
  }
  return wet
 }
 function paint(){
  const wet=connected()
  for(const [i,b] of [...$('pipes').children].entries()){
   b.classList.toggle('wet',wet.has(i))
   const ends=['50 0','100 50','50 100','0 50']
   const path=cells[i].map(d=>'M50 50L'+ends[d]).join(' ')
   b.innerHTML='<svg viewBox="0 0 100 100"><path stroke="#9c562f" stroke-width="40" d="'+path+'"/><path stroke="currentColor" stroke-width="27" d="'+path+'"/></svg>'
  }
  return wet.has(11)&&cells[11].includes(1)
 }
 function puzzle(){
  turns=0;$('turns').textContent='0 / 24'
  last=(last+1)%routes.length
  const path=routes[last]
  cells=Array.from({length:12},()=>[0,1+rnd(2)])
  path.forEach((n,i)=>cells[n]=[i?delta.indexOf(path[i-1]-n):3,i===path.length-1?1:delta.indexOf(path[i+1]-n)])
  cells=cells.map((pair,i)=>{const r=rnd(4);return pair.map(d=>(d+r)%4)})
  if(paint()){cells[0]=cells[0].map(d=>(d+2)%4);if(paint())cells[0]=cells[0].map(d=>(d+1)%4);paint()}
 }
 $('pipes').innerHTML=Array.from({length:12},(_,i)=>'<button aria-label="Putar kanal '+(i+1)+'"></button>').join('')
 let flowing=false
 Array.from($('pipes').children).forEach((b,i)=>b.onclick=()=>{
  if(!live()||flowing)return
  cells[i]=cells[i].map(d=>(d+1)%4)
  if(paint()){
   flowing=true;win()
   // Each channel has exactly two ends, so the connected set is ordered from the inlet.
   const route=[...connected()]
   const line='M0 50 '+route.map(i=>'L'+(i%4*100+50)+' '+(Math.floor(i/4)*100+50)).join(' ')+' L400 250'
   const duration=route.length*145
   $('pipes').classList.add('flowing')
   field.insertAdjacentHTML('beforeend','<svg id="waterRun" viewBox="0 0 400 300" preserveAspectRatio="none" style="--run:'+duration+'ms"><g fill="none" stroke-linejoin="round"><path d="'+line+'" pathLength="1" stroke="#26cee6" stroke-width="27"/><path d="'+line+'" stroke="#ceffff" stroke-linecap="round" stroke-width="5" stroke-dasharray="10 27"/></g></svg>')
   setTimeout(()=>$('paddy').classList.add('watered'),duration)
   setTimeout(()=>{
    $('waterRun').remove();$('pipes').classList.remove('flowing')
    flowing=false;$('paddy').classList.remove('watered');puzzle()
   },duration+690)
  }else{
   if(++turns===24){fail('Air belum tersambung.');turns=0}
   $('turns').textContent=turns+' / 24'
  }
 })
 puzzle()
}
function bar({field,win,fail,live,elapsed,feedback}){
 const recipes=[
  ['Kopi susu','Gula aren','#a35729','Susu','#fff3da','Espreso','#552d22'],
  ['Matcha latte','Susu','#fff1d6','Matcha','#8aae51','Krim','#ffe4ae'],
  ['Cokelat','Cokelat','#633321','Susu','#fff1d6','Karamel','#bf6833'],
  ['Susu stroberi','Stroberi','#e66267','Susu','#fff1d6','Krim beri','#ffa6ac']
 ]
 field.innerHTML='<div id="espresso"><div class="dial"></div><div id="nozzle"></div><div id="stream"></div><div id="cup"><div id="pour"></div><div id="band"></div></div><div id="base"></div></div><div id="recipe"><small id="flow"></small><h2></h2><div id="layers"></div><button id="hold">Tahan untuk tuang</button></div>'
 let recipe=-1,layer,base,amount,held=null,source,target,liquid,speed=0,tolerance
 const hold=$('hold')
 function display(){
  $('pour').style.height=amount+'%'
  $('pour').style.bottom=base+'%'
  $('band').style.bottom=target-tolerance+'%'
  $('band').style.height=2*tolerance+'%'
  $('band').classList.toggle('hit',Math.abs(base+amount-target)<=tolerance)
 }
 function setup(){
  const r=recipes[recipe]
  target=[20,49,81][layer]+rnd(10)
  tolerance=[3.5,3,2.5][layer]
  speed=speed===0?31:31+((speed-31+5+rnd(9))%17)
  $('flow').textContent='Aliran '+(speed<36?'pelan':speed<42?'sedang':'cepat')+' · '+speed+'% / detik'
  liquid=r[2+layer*2]
  $('recipe').querySelector('h2').textContent=r[0]
  $('layers').innerHTML=[0,1,2].map(i=>'<div class="'+(i===layer?'current':'')+'"><i style="background:'+r[2+i*2]+'"></i>'+(i<layer?'✓ ':i+1+'. ')+r[1+i*2]+'</div>').join('')
  $('pour').style.background=$('stream').style.background=liquid
  amount=0;display()
 }
 function next(){
  recipe=(recipe+1+rnd(3))%4
  layer=base=0
  $('cup').querySelectorAll('.filled').forEach(e=>e.remove())
  setup()
 }
 function down(key){
  if(!live()||held!==null)return
  source=key;held=elapsed();$('espresso').classList.add('pouring')
  hold.textContent='Lepas di zona hijau'
 }
 function up(key,cancel=false){
  if(held===null||source!==key||!live())return
  amount=(elapsed()-held)*speed
  held=null;$('espresso').classList.remove('pouring')
  hold.textContent='Tahan untuk tuang'
  if(cancel||Math.abs(base+amount-target)>tolerance){
   fail(cancel?'Tuangan terputus!':base+amount<target?'Terlalu cepat!':'Terlambat!')
   amount=0;display();return
  }
  if(layer===2){win();next();return}
  const fill=document.createElement('div')
  fill.className='filled'
  Object.assign(fill.style,{background:liquid,bottom:base+'%',height:amount+'%'})
  $('cup').prepend(fill)
  base+=amount;layer++;feedback('Pas! Lanjut lapisan '+(layer+1));setup()
 }
 hold.onpointerdown=e=>{
  if(e.button!==0)return
  hold.setPointerCapture(e.pointerId);down(e.pointerId)
 }
 hold.onpointerup=e=>up(e.pointerId)
 hold.onlostpointercapture=hold.onpointercancel=e=>up(e.pointerId,true)
 window.onkeydown=e=>{if(e.code==='Space'&&!e.repeat&&live()){e.preventDefault();down('space')}}
 window.onkeyup=e=>{if(e.code==='Space')up('space')}
 window.onblur=()=>up(source,true)
 next()
 return t=>{
  if(held===null)return
  amount=(t-held)*speed
  if(amount+base>target+tolerance){up(source);return}
  display()
 }
}
