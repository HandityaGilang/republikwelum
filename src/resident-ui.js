// The resident screens of the live city: how to move in, the ticket, the arrival, the KTW card, the account,
// the resident book and the walkers' names. Built only online; the design is docs/prototype/index.html.
import {T} from './engine.js'
import {folks} from './life.js'
import {makeAvatar} from './avatar.js'
import {schedule} from './hub.js'
import {sites,vacancies,occupied} from './housing-map.js'
import {districtOf} from '../shared/addresses.js'
import {api} from './api.js'
import {arrived,deleteAccount,endDevice,endSession,handoffLink,logout,myLook,refreshCity,refreshMe,refreshTaken,sendLook,serverNow,state,switchedKey,ui} from './online.js'

const $=id=>document.getElementById(id)
const paths={
 train:'M5 16V6Q5 3 9 3H15Q19 3 19 6V16Q19 18 17 18H7Q5 18 5 16ZM5 11H19M12 4V11M8 14V14.4M16 14V14.4M8 18L5 21M16 18L19 21',
 plane:'M2 14V11L10 8V4Q12 -1 14 4V8L22 11V14L14 12V17L17 19V21L12 20L7 21V19L10 17V12Z',
 ticket:'M3 6H21V10A2 2 0 0 0 21 14V18H3V14A2 2 0 0 0 3 10ZM14 6V18',
 right:'M9 6L15 12L9 18',left:'M15 6L9 12L15 18',down:'M6 9L12 15L18 9',
 copy:'M8 8H20V20H8ZM16 8V4H4V16H8',check:'M4 12L10 18L20 6',
 out:'M10 4H4V20H10M15 8L19 12L15 16M19 12H9',
 trash:'M4 6H20M9 6V3H15V6M6 6L7 21H17L18 6M10 10V17M14 10V17'
}
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'
const esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt()+';')
const number=n=>n.toLocaleString('id-ID')
const wib=(at,options)=>new Date(at).toLocaleString('id-ID',{timeZone:'Asia/Jakarta',...options})
const day=at=>wib(at,{day:'numeric',month:'short',year:'numeric'})
const clock=at=>wib(at,{hour:'2-digit',minute:'2-digit'})
const span=ms=>{
 const s=Math.max(0,Math.ceil(ms/1000)),h=Math.floor(s/3600),two=n=>String(n).padStart(2,'0')
 return (h?h+':':'')+two(Math.floor(s/60)%60)+':'+two(s%60)
}
const LINK_MS=600000,WALK_MS=20000
// Set while a ticket is seen, so a resident who comes back after the landing is still greeted, once.
const waitingKey='welum.tiket.v1',invitedKey='welum.ajakan.v1'
// Blocked storage throws on the first look at it, and costs no more than a greeting.
const recall=(store,key)=>{try{return window[store].getItem(key)}catch{return null}}
const keep=(store,key,value)=>{try{value===null?window[store].removeItem(key):window[store].setItem(key,value)}catch{}}

const openings={
 umum:['Pindah ke Welakarta','Punya KTW, hunian, dan avatar sendiri untuk keliling kota. Semuanya gratis.'],
 jalan:['Keliling kota dengan avatarmu','Warga bebas jalan kaki, naik bus, dan mampir ke warung. Daftarnya gratis.'],
 avatar:['Atur gaya avatarmu','Wajah, rambut, sampai baju bisa kamu ganti begitu jadi warga. Gratis.'],
 hunian:['Pilih tempat tinggalmu','Rumah, kos, atau apartemen yang masih kosong bisa langsung kamu tempati begitu jadi warga. Gratis.'],
 kerja:['Coba kerja di Welakarta','Jadi petani, barista, atau pegawai warteg, lalu kumpulkan Kredit Welum. Khusus warga, gratis.'],
 chat:['Sapa warga lain','Obrolan kota terbuka untuk semua warga. Daftar dulu, gratis.']
}
const vehicles={
 kereta:{...schedule[0],icon:'train',moving:'Keretamu sedang melaju ke Welakarta.',landed:'Keretamu baru sampai.'},
 pesawat:{...schedule[1],icon:'plane',moving:'Pesawatmu sedang terbang ke Welakarta.',landed:'Pesawatmu baru mendarat.'}
}

// One picture per look, drawn by a renderer that lives only as long as the shot.
let drawn=null,picture=''
function portrait(){
 const look={...myLook(),bag:0},key=JSON.stringify(look)
 if(key===drawn)return picture
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true})
 renderer.setSize(276,324,false)
 const stage=new T.Scene(),cam=new T.OrthographicCamera(-.6,.6,.704,-.704,.1,15)
 const sun=new T.DirectionalLight(0xfff0dd,1.79),rim=new T.DirectionalLight(0xffebd0,2.24)
 sun.position.set(-3,4,5);rim.position.set(3,3,-3)
 const model=makeAvatar(look)
 stage.add(sun,rim,new T.HemisphereLight(0xfffafa,0xffe2cf,1.79),model.root)
 model.animate(.01,0,true)
 const y=model.head.parent.position.y+model.head.position.y-.06
 cam.position.set(0,y+.18,5);cam.lookAt(0,y,0)
 renderer.render(stage,cam)
 picture=renderer.domElement.toDataURL();drawn=key
 model.dispose();renderer.dispose();renderer.forceContextLoss()
 return picture
}

export function residentUI({panel,notify,camera,player,walking,busy,arrival,walk,homes,directory}){
 const popup=$('popup'),content=$('content')
 document.body.classList.add('online')
 const slot=document.createElement('button'),sheet=document.createElement('section'),names=document.createElement('div')
 slot.id='slot';slot.className='card'
 sheet.id='sheet';sheet.className='card rw';sheet.hidden=true
 names.id='walkerNames'
 $('map').after(names);document.body.append(slot,sheet)
 // The city reads Enter as "open the chat"; on these controls it presses the button.
 for(const el of [slot,sheet])el.addEventListener('keydown',e=>{
  if(e.key==='Enter'||e.key===' ')e.stopPropagation()
  if(e.key==='Escape'&&el===sheet&&sheet.querySelector('[data-close]')){e.stopPropagation();sheet.querySelector('[data-close]').click()}
 })

 // ---- Dialogs, in the game's own popup ----
 let onClose=null
 function dialog(html,{bare=false,closed=null}={}){
  panel('<div class="rw'+(bare?' bare':'')+'">'+html+'</div>')
  onClose=closed
  const first=content.querySelector('[data-first]')??content.querySelector('h2')
  first.focus({preventScroll:true})
 }
 popup.addEventListener('close',()=>{
  if(popup.open)return
  const then=onClose
  onClose=link=null
  if(content.querySelector('.rw'))content.replaceChildren() // A login link must not stay behind in the page.
  then?.()
 })
 const on=(id,fn)=>{$(id).onclick=fn}
 // Puts an answer where the text stood, at the same height, so the buttons stay put.
 function answer(el,text){
  el.style.minHeight=getComputedStyle(el).height
  el.className+=' err';el.setAttribute('role','alert');el.textContent=text
 }

 // ---- Moving in ----
 const handle=()=>state.city?.config.igHandle
 async function moveIn(name){
  const [title,lead]=openings[name]??openings.umum
  const head='<div><h2 tabindex="-1">'+title+'</h2><p class="lead">'+lead+'</p></div>'
  if(!handle())await refreshCity()
  if(state.me)return
  if(!handle()&&state.city){
   // The city answers but names no account to write to: moving in is not open yet.
   dialog('<div><h2 tabindex="-1">Pendaftaran warga belum dibuka</h2><p class="lead">Nanti kamu bisa punya kartu warga, hunian, dan avatar sendiri. Semuanya gratis. Sambil menunggu, kota sudah bisa kamu jelajahi.</p></div><button class="act" id="later">Keliling kota dulu</button>')
   on('later',()=>popup.close())
   return
  }
  if(!handle()){
   dialog(head+'<p class="lead err" role="alert">Koneksi ke kota sedang terputus, jadi DM Instagram belum bisa dibuka dari sini.</p><button class="act" id="retry">Coba lagi</button>')
   on('retry',()=>moveIn(name))
   return
  }
  const ig=esc(handle())
  dialog(head+'<ol class="steps">'+
   '<li><i>1</i><div><b>Ikuti @'+ig+'</b><span>'+(state.city.config.followRequired?'Supaya tautan masuk dan kabar kota langsung sampai.':'Supaya kabar kota langsung sampai.')+'</span></div></li>'+
   '<li><i>2</i><div><b>Kirim DM “MASUK”</b><span>Dari akun Instagram yang kamu pakai.</span></div></li>'+
   '<li><i>3</i><div><b>Buka tautan dari balasan DM</b><span>Berlaku 10 menit, sekali pakai.</span></div></li></ol>'+
   '<a class="act" target="_blank" rel="noopener noreferrer" href="https://ig.me/m/'+encodeURIComponent(handle())+'">Buka DM Instagram</a>'+
   '<p class="small">Sudah jadi warga? Kirim MASUK lagi untuk masuk dari perangkat ini.</p>')
 }

 // ---- The sheet: one at a time, and the city stays usable behind it ----
 let shown=null
 function showSheet(kind,html,label){
  shown=kind
  sheet.innerHTML=html??''
  sheet.className='card rw '+(kind??'')
  sheet.hidden=!kind
  if(label)sheet.setAttribute('aria-label',label)
  document.body.classList.toggle('sheetOpen',!!kind)
  document.body.classList.toggle('arriving',kind==='tiba')
 }
 let folded=false,asked=0
 function ticket(){
  const {departAt,arriveAt,vehicle,seat}=state.me.ticket,v=vehicles[vehicle]
  showSheet('tiket','<div class="tkTop">'+icon(v.icon)+v.name+'<button data-close aria-label="Kecilkan tiket" title="Kecilkan tiket">'+icon('down')+'</button></div>'+
   '<div class="tkMain"><div class="tkRoute"><div><b>'+clock(departAt)+'</b><span>Berangkat</span></div><div class="track">'+icon(v.icon)+'</div><div><b>'+clock(arriveAt)+'</b><span>Tiba, WIB</span></div></div>'+
   '<dl class="tkData"><div><dt>Penumpang</dt><dd>'+esc(state.me.name)+'</dd></div><div><dt>Kursi</dt><dd>'+seat+'</dd></div></dl></div>'+
   '<div class="stub"><div class="count"><span id="tkLabel"></span><span class="num" id="tkCount"></span></div><p class="small" id="tkNote"></p><button class="soft wide" id="tkAccount">Akun saya</button></div>','Tiket ke Welakarta')
  sheet.querySelector('[data-close]').onclick=()=>{folded=true;render();slot.focus()}
  on('tkAccount',openAccount)
  countdown()
 }
 const put=(el,text)=>{if(el&&el.textContent!==text)el.textContent=text}
 function countdown(){
  const {departAt,arriveAt,vehicle}=state.me.ticket,now=serverNow(),v=vehicles[vehicle],left=arriveAt-now
  put($('slotCount'),span(left))
  if(shown==='tiket'){
   put($('tkCount'),span(left))
   put($('tkLabel'),left>0?'Tiba dalam':'Sudah tiba')
   put($('tkNote'),left<=0?v.landed+' KTW-mu sedang dicetak. Tunggu sebentar, ya.':
    (now<departAt?'Sambil menunggu, lihat-lihat kotanya dulu.':v.moving)+' Kamu tetap tiba meski halaman ini ditutup.')
   sheet.querySelector('.track').style.setProperty('--part',Math.min(1,Math.max(0,(now-departAt)/(arriveAt-departAt))))
  }
  // The server hands out the KTW on its next minute, so ask a little more often until then.
  if(left<=0&&now-asked>10000){asked=now;refreshMe()}
 }

 // ---- Arrival and the KTW card ----
 async function greet(){
  keep('localStorage',waitingKey,null)
  await refreshCity()
  if(!arrived())return
  if(popup.open)popup.close()
  if($('studio').open)$('studio').close()
  const {name,arrivedAt}=state.me,v=vehicles[state.me.ticket?.vehicle]??vehicles.kereta
  // The server gives the size of the group only inside the news text.
  const group=state.city?.news.find(n=>n.kind==='arrival'&&n.at===arrivedAt)?.text.match(/tiba: ([\d.]+) warga/)?.[1]
  arrival()
  showSheet('tiba','<h2 tabindex="-1">'+esc(name)+', kamu sudah sampai</h2><p class="lead">'+v.name+' tiba'+(group?' membawa '+group+' warga baru':' di Welakarta')+'.'+
   (state.city?' Welakarta kini dihuni '+number(state.city.population)+' warga, termasuk kamu.':'')+'</p><button class="act" id="takeCard">Ambil KTW</button>','Tiba di Welakarta')
  sheet.querySelector('h2').focus({preventScroll:true})
  on('takeCard',()=>{
   showSheet(null)
   const start=()=>{if(arrived())walk(v.type)}
   dialog('<h2 tabindex="-1">KTW-mu sudah jadi</h2>'+card()+'<button class="act" id="startWalk">Mulai jalan-jalan</button>',{bare:true,closed:start})
   on('startWalk',()=>popup.close())
  })
 }
 function card(){
  const {name,ktw,arrivedAt,home,ticket}=state.me
  const rows=[['Nama',esc(name)],['Tiba',day(arrivedAt)],['Naik',(vehicles[ticket?.vehicle]??vehicles.kereta).name],['Hunian',home?districtOf(home):'Belum dipilih'],['Berlaku','Seumur Welum']]
  return '<div class="ktw"><header>REPUBLIK WELUM<b>Kartu Tanda Warga</b></header><p class="no">'+ktw+'</p><div class="fields"><dl>'+
   rows.map(([k,v])=>'<dt>'+k+'</dt><dd>'+v+'</dd>').join('')+'</dl><img src="'+portrait()+'" alt="Avatar '+esc(name)+'"></div></div>'+
   '<p class="small">Nomor ini milikmu dan tidak akan diberikan ke warga lain.</p>'
 }

 // ---- Account ----
 let sessions=null,link=null
 const device=s=>s.agent==='Peramban lain'?'Browser lain':s.agent.replace(', ',' di ')
 const openAccount=()=>{sessions=null;account()}
 // Also for a resident still on the way, who has a seat but no KTW, home or portrait yet.
 async function account(){
  const {name,ktw,ticket}=state.me
  dialog('<h2 tabindex="-1">Akun saya</h2>'+
   (ktw?'<div class="self"><img src="'+portrait()+'" alt=""><div><b>'+esc(name)+'</b><span class="small">'+ktw+'</span></div><button class="soft" id="showCard">Lihat KTW</button></div>':
   '<div class="self plain"><div><b>'+esc(name)+'</b><span class="small">Kursi '+ticket.seat+', tiba '+clock(ticket.arriveAt)+' WIB</span></div></div>')+
   '<section class="part"><h3>Sedang masuk di</h3><div id="devices"></div></section>'+
   '<section class="part"><h3>Buka di browser lain</h3><div class="message"><p class="small" id="linkNote"></p></div><div id="linkBox"></div></section>'+
   '<section class="part ends"><button class="soft" id="logout">'+icon('out')+'Keluar</button><button class="risk" id="erase">'+icon('trash')+'Hapus akun</button></section>')
  if(ktw)on('showCard',()=>{dialog('<h2 tabindex="-1">KTW saya</h2>'+card()+'<button class="alt" id="toAccount">'+icon('left')+'Kembali ke akun</button>');on('toAccount',account)})
  on('logout',signOut);on('erase',erase)
  drawLink();drawDevices()
  if(sessions)return
  try{sessions=(await api('/me/sessions')).sessions}catch{}
  drawDevices(!sessions)
 }
 function drawDevices(failed){
  const box=$('devices')
  if(!box)return
  if(!sessions){
   box.innerHTML='<ul class="devices"><li><div><span role="status">'+(failed?'Daftar perangkat belum bisa dimuat.':'Memuat daftar perangkat…')+'</span></div>'+(failed?'<button class="soft" id="reload">Coba lagi</button>':'')+'</li></ul>'
   if(failed)on('reload',account)
   return
  }
  const list=[...sessions].sort((a,b)=>b.current-a.current)
  box.innerHTML='<ul class="devices">'+list.map(s=>'<li'+(s.ended?' class="ended"':'')+'><div><b>'+esc(device(s))+'</b><span'+(s.ended?' role="status"':'')+'>'+
   (s.current?'Perangkat ini':s.ended?'Sudah dikeluarkan':'Terakhir '+wib(s.seenAt,{day:'numeric',month:'short'})+', '+clock(s.seenAt)+' WIB')+'</span></div>'+
   (s.current||s.ended?'':'<button class="risk" data-session="'+s.id+'" aria-label="Keluarkan '+esc(device(s))+'">Keluarkan</button>')+'</li>').join('')+'</ul>'
  for(const b of box.querySelectorAll('[data-session]'))b.onclick=()=>askEnd(sessions.find(s=>String(s.id)===b.dataset.session))
 }
 // A failed write, in words. None when the page is about to say something itself: the session ended, or it starts over.
 const failed=(e,text)=>state.me&&e.code!=='other_resident'?text:null
 // A question before an act that cannot be taken back. The filled button keeps things as they are.
 function confirm({title,lead,note='',stay,go,glyph,act,back}){
  dialog('<h2 tabindex="-1">'+title+'</h2><p class="lead" id="askLead">'+lead+'</p>'+(note&&'<p class="small" id="askNote">'+note+'</p>')+
   '<div class="pair"><button class="act" id="askStay" data-first>'+stay+'</button><button class="risk" id="askGo">'+icon(glyph)+go+'</button></div>',{bare:true})
  on('askStay',back)
  on('askGo',async()=>{
   $('askGo').disabled=true
   const problem=await act()
   if(!problem||!$('askGo'))return
   answer($('askNote')??$('askLead'),problem)
   $('askGo').disabled=false
  })
 }
 function askEnd(s){
  confirm({title:'Keluarkan '+esc(device(s))+'?',lead:'Akunmu langsung keluar dari perangkat itu. Kalau mau masuk lagi di sana, kirim MASUK lewat DM.',
   stay:'Biarkan tetap masuk',go:'Keluarkan perangkat',glyph:'out',back:account,
   act:async()=>{
    try{await endDevice(s.id)}catch(e){
     if(e.code!=='not_found')return failed(e,'Akunmu belum keluar dari perangkat itu karena koneksi terputus. Coba sekali lagi.')
    }
    s.ended=true;link=null // The server cancels open login links together with the session.
    if($('askGo'))account()
   }})
 }
 function erase(){
  const {name,ktw}=state.me
  confirm({title:'Hapus akun '+esc(name)+'?',lead:(ktw?'Nama, KTW '+ktw+', hunian, dan tampilan avatarmu':'Nama dan tiketmu')+' langsung terhapus dan tidak bisa dikembalikan. Persetujuan penggunaan datamu ikut dicabut.',
   note:(ktw?'Dompet dan tataan perabot di browser ini ikut terhapus. ':'')+'Catatan tayangan iklan tidak memuat identitasmu, jadi tetap tersimpan sampai 90&nbsp;hari.',stay:ktw?'Tetap jadi warga':'Jangan hapus',go:'Hapus akun selamanya',glyph:'trash',back:account,
   act:async()=>{
    try{await deleteAccount()}catch(e){
     return failed(e,e.unsure?'Koneksi terputus, jadi penghapusan akunmu belum bisa dipastikan. Coba sekali lagi.':'Akun belum terhapus karena koneksi terputus. Coba sekali lagi.')
    }
   }})
 }
 function leave(text){
  leaving=text
  endSession()
  // Another answer may have ended the session a moment earlier, with its own words.
  if(leaving)notify(leaving,9000)
  leaving=null
 }
 async function signOut(){
  $('logout').disabled=true
  try{await logout()}catch(e){
   if(!failed(e,true))return
   dialog('<h2 tabindex="-1">Kamu belum keluar</h2><p class="lead">Koneksi terputus, jadi akunmu masih aktif di perangkat ini.</p><div class="pair"><button class="act" id="again" data-first>Coba keluar lagi</button><button class="alt" id="toAccount">'+icon('left')+'Kembali ke akun</button></div>')
   on('again',()=>{account();signOut()});on('toAccount',account)
   return
  }
  leave('Kamu sudah keluar. Kapan pun mau kembali, kirim MASUK lewat DM'+(handle()?' @'+handle():'')+'.')
 }
 const linkIntro='Lanjut main di browser atau perangkat lain tanpa kirim DM lagi. Tautannya berlaku 10 menit dan sekali pakai.'
 function drawLink(problem){
  const note=$('linkNote'),box=$('linkBox')
  if(!box)return
  note.className='small'+(problem?' err':'')
  if(problem)note.setAttribute('role','alert');else note.removeAttribute('role')
  if(!link){
   note.textContent=problem??linkIntro
   box.innerHTML='<button class="soft wide" id="makeLink">Buat tautan</button>'
   on('makeLink',makeLink)
   return
  }
  note.innerHTML='Sisa waktu <span class="num" id="linkLeft"></span>, sekali pakai. Siapa pun yang membuka tautan ini bisa masuk ke akunmu, jadi jangan bagikan.'
  box.innerHTML='<div class="copyRow"><input id="linkUrl" readonly aria-label="Tautan masuk"><button class="ib" id="copyLink" aria-label="Salin tautan" title="Salin tautan">'+icon('copy')+'</button></div>'
  $('linkUrl').value=link.url
  $('linkUrl').onfocus=()=>$('linkUrl').select()
  on('copyLink',async()=>{
   const b=$('copyLink')
   try{await navigator.clipboard.writeText(link.url)}catch{ // Instagram's browser may refuse the clipboard.
    $('linkUrl').focus()
    if(!document.execCommand('copy'))return
   }
   b.innerHTML=icon('check');b.title='Tautan tersalin';b.setAttribute('aria-label','Tautan tersalin');b.focus()
  })
  linkLeft()
 }
 function linkLeft(){
  if(!link)return
  if(link.until<=serverNow()){link=null;drawLink('Tautan tadi sudah tidak berlaku. Buat yang baru kalau masih perlu.');return}
  put($('linkLeft'),span(link.until-serverNow()))
 }
 async function makeLink(){
  $('makeLink').disabled=true
  const until=serverNow()+LINK_MS
  try{
   const {url}=await handoffLink()
   if(!$('linkBox'))return // Closed meanwhile: the link is forgotten.
   link={url,until}
   drawLink();$('copyLink').focus()
  }catch(e){
   if(!failed(e,true))return
   drawLink(e.code==='slow_down'?'Kamu sudah minta lima tautan dalam satu jam terakhir. Tunggu satu jam, lalu coba lagi, ya.':'Tautan belum bisa dibuat karena koneksi terputus. Coba sekali lagi.')
   $('makeLink')?.focus()
  }
 }

 // ---- Homes ----
 const free=()=>sites.reduce((n,site)=>n+vacancies(site,occupied(null)).length,0)
 function invite(){
  showSheet('hunian','<button class="x" data-close aria-label="Nanti saja" title="Nanti saja">×</button><h2>Pilih hunian pertamamu</h2><p class="lead">Rumah, kos, atau apartemen, semuanya gratis. Masih ada '+free()+' tempat kosong, satu untuk tiap warga.</p><button class="act" id="seeHomes">Lihat peta hunian</button>','Ajakan pilih hunian')
  sheet.querySelector('[data-close]').onclick=()=>showSheet(null)
  on('seeHomes',()=>{showSheet(null);homes().show()})
 }
 function full(){
  if(popup.open)popup.close()
  showSheet('penuh','<h2 tabindex="-1">Semua hunian sedang terisi</h2><p class="lead">Kamu tetap warga Welakarta dan bebas keliling kota. Hunian terbuka lagi saat ada warga yang pergi, jadi sempatkan menengok sesekali.</p><button class="act" id="goOn" data-close>Lanjut jalan-jalan</button>','Hunian penuh')
  on('goOn',()=>showSheet(null))
  $('goOn').focus()
 }
 let walked=0
 const canInvite=()=>arrived()&&!state.me.home&&!shown&&walking()&&!busy()&&!popup.open&&!$('studio').open
 async function countWalk(ms){
  if(walked>=WALK_MS||!canInvite())return
  walked+=ms
  if(walked<WALK_MS||recall('sessionStorage',invitedKey))return
  try{await refreshTaken()}catch{return}
  if(!canInvite()||!free())return
  keep('sessionStorage',invitedKey,'1')
  invite()
 }

 // ---- Resident book ----
 const cards=new Map()
 let query='',turn=0,timer=0
 const area=r=>r.district??'Belum punya hunian'
 function rows(list){
  return '<ul class="people">'+list.map(r=>'<li><button data-ktw="'+r.ktw+'">'+esc(r.name)+'<span>'+area(r)+icon('right')+'</span></button></li>').join('')+'</ul>'
 }
 function book(){
  dialog('<h2 tabindex="-1">Buku warga</h2><p class="lead">Welakarta kini dihuni <b class="num" id="citizenCount">'+(state.city?number(state.city.population):'–')+'</b> warga.</p>'+
   '<button class="soft wide gold" id="toFigures">Tokoh Welum'+icon('right')+'</button>'+
   '<div class="field"><label for="find">Cari nama warga</label><input id="find" type="search" maxlength="24" autocomplete="off" placeholder="Minimal 2 huruf"></div><div id="found" aria-live="polite"></div>')
  on('toFigures',directory)
  $('find').value=query
  $('find').oninput=()=>{
   query=$('find').value
   clearTimeout(timer);turn++
   if(query.trim().length<2)around()
   else timer=setTimeout(search,350)
  }
  around()
  if(query.trim().length>=2)search()
 }
 function list(title,people){
  $('found').innerHTML='<h3>'+title+'</h3>'+rows(people)
  for(const r of people)cards.set(r.ktw,{...cards.get(r.ktw),...r})
  for(const b of $('found').querySelectorAll('[data-ktw]'))b.onclick=()=>person(b.dataset.ktw)
 }
 const message=(text,failed)=>{$('found').innerHTML='<p class="lead'+(failed?' err" role="alert':'')+'">'+text+'</p>'}
 function around(){
  const others=state.roster.filter(r=>r.ktw!==state.me?.ktw)
  if(others.length)list('Sedang keliling kota',others)
  else message('Belum ada warga lain yang sedang keliling. Cari nama warga di sini, ya.')
 }
 const find=async q=>(await api('/residents?q='+encodeURIComponent(q))).residents
 async function search(){
  const mine=++turn,q=query.trim()
  let people,problem
  try{people=await find(q)}catch(e){problem=e.code}
  if(mine!==turn||!$('found'))return // A newer search, or the book is closed.
  if(problem==='slow_down')message('Terlalu banyak pencarian dalam waktu singkat. Tunggu satu menit, lalu coba lagi.',true)
  else if(problem){
   message('Pencarian gagal karena koneksi terputus. Coba sebentar lagi, ya.',true)
   $('found').insertAdjacentHTML('beforeend','<button class="soft wide" id="searchAgain">Coba lagi</button>')
   on('searchAgain',search)
  }
  else if(people.length)list('Nama berawalan “'+esc(q)+'”',people)
  else message('Belum ada warga dengan nama itu. Periksa ejaannya, atau ajak dia pindah ke Welakarta.')
 }
 async function person(ktw){
  const r=cards.get(ktw)
  dialog('<h2 tabindex="-1">'+esc(r.name)+'</h2><dl class="facts"><dt>KTW</dt><dd>'+ktw+'</dd><dt>Tiba</dt><dd id="since">'+(r.arrivedAt?day(r.arrivedAt):'…')+'</dd><dt>Kawasan</dt><dd>'+area(r)+'</dd></dl><button class="alt" id="toBook">'+icon('left')+'Kembali ke Buku warga</button>')
  on('toBook',book)
  if(r.arrivedAt)return
  // The roster has no arrival date; the public card does.
  const since=$('since'),known=(await find(r.name).catch(()=>[])).find(p=>p.ktw===ktw)
  if(known)cards.set(ktw,known)
  since.textContent=known?day(known.arrivedAt):'Belum bisa dimuat'
 }

 // ---- Names over the walkers cast from the roster ----
 const tags=new Map(),point=new T.Vector3()
 let sortedAt=0
 function labels(hide,width){
  const now=performance.now(),sort=now-sortedAt>200
  names.hidden=hide||width>19
  if(names.hidden)return
  const seen=[]
  for(const p of folks){
   let t=tags.get(p)
   if(!p.ktw||p===player()){if(t)t.el.className='';continue}
   if(!t){
    const el=document.createElement('span')
    names.append(el);tags.set(p,t={el,w:0,on:false})
   }
   if(t.name!==p.name){t.el.textContent=t.name=p.name;t.w=t.el.offsetWidth;t.h=t.el.offsetHeight}
   point.copy(p.g.position);point.y+=p.model.height+.12;point.project(camera)
   const x=(point.x+1)*innerWidth/2,y=(1-point.y)*innerHeight/2
   if(Math.abs(point.x)>1.1||Math.abs(point.y)>1.1){t.on=false;t.el.className='';continue}
   t.el.style.transform='translate('+(x-t.w/2).toFixed(1)+'px,'+(y-t.h).toFixed(1)+'px)'
   seen.push({t,x,y})
  }
  if(!sort)return
  sortedAt=now
  // A name that would cover another one waits. Those already showing go first, so names do not take turns blinking.
  const taken=[...document.querySelectorAll('.nameTag,.figureTag:not([hidden]),.entrance')].map(el=>el.getBoundingClientRect())
  for(const {t,x,y} of seen.sort((a,b)=>b.t.on-a.t.on||b.y-a.y)){
   const r={left:x-t.w/2-4,right:x+t.w/2+4,top:y-t.h-3,bottom:y+3}
   t.on=!taken.some(o=>o.left<r.right&&o.right>r.left&&o.top<r.bottom&&o.bottom>r.top)
   if(t.on)taken.push(r)
   t.el.className=t.on?'on':''
  }
 }

 // ---- What the page shows for who is here ----
 let phase=null,leaving=null,who=null,slotKey=''
 function render(){
  const {me}=state
  if(!me)slotFor('visitor','','Jadi warga')
  else if(!arrived()){
   slotFor('waiting','',icon('ticket')+'Tiket <span class="num" id="slotCount"></span>')
   if(folded){if(shown)showSheet(null)}else if(shown!=='tiket')ticket()
   countdown()
  }else slotFor('me',me.name,'<img src="'+portrait()+'" alt=""><span>'+esc(me.name)+'</span>')
 }
 function slotFor(kind,name,html){
  const key=kind+html
  if(key===slotKey)return
  slotKey=key
  slot.className='card '+kind;slot.innerHTML=html
  for(const a of ['title','aria-label'])if(name)slot.setAttribute(a,'Akun '+name);else slot.removeAttribute(a)
 }
 slot.onclick=()=>{
  if(!state.me)moveIn('umum')
  else if(!arrived()){folded=false;render();sheet.querySelector('[data-close]').focus()}
  else openAccount()
 }
 function changed(what){
  if(what==='look'||what==='home'){render();return}
  if(what!=='me')return
  const {me}=state,before=phase
  phase=!me?'visitor':arrived()?'resident':'waiting'
  if(before!==phase||who!==me?.name){
   if(shown)showSheet(null)
   if(before&&popup.open&&content.querySelector('.rw'))popup.close()
   sessions=link=null;folded=false;who=me?.name
  }
  render()
  if(phase==='waiting')keep('localStorage',waitingKey,me.name)
  if(phase==='resident'){
   // Without a saved look the resident would be missing from everybody's city.
   if(!me.look)sendLook(myLook()).catch(()=>{}) // The next answer of the server tries again.
   if(recall('localStorage',waitingKey)===me.name||before==='waiting')greet()
  }
  if(phase==='visitor'&&before&&before!=='visitor'){
   if(popup.open)popup.close()
   notify(leaving??(state.deleted?before==='waiting'?'Akun dan tiketmu sudah dihapus.':'Akunmu sudah dihapus. Terima kasih pernah tinggal di Welakarta.':
    'Kamu sudah keluar dari perangkat ini. Kirim MASUK lewat DM'+(handle()?' @'+handle():'')+' untuk masuk lagi.'),9000)
   leaving=null
  }
 }
 Object.assign(ui,{changed,visitorAction(name){
  if(!state.me){moveIn(name);return}
  folded=false;render()
  notify('Terbuka begitu kamu tiba di Welakarta.')
 }})
 let last=Date.now(),startedOver=recall('sessionStorage',switchedKey)
 setInterval(()=>{
  const now=Date.now(),ms=Math.min(1000,now-last)
  last=now
  if(phase==='waiting')countdown()
  linkLeft()
  countWalk(ms)
  // Said once the city is on the screen: loading it can outlast the notice.
  if(startedOver&&!$('wait')){
   startedOver=false;keep('sessionStorage',switchedKey,null)
   if(state.me)notify('Akun di browser ini berganti ke '+state.me.name+'.',9000)
  }
 },500)
 changed('me')
 return {book,full,labels}
}
