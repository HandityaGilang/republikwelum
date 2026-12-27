import {housingMap,addresses,sites,vacancies,occupied} from './housing-map.js'
import {plots,buildings,buildHouse} from './housing.js'
import {T} from './engine.js'
import {allowed,arrived,onChange,online,refreshTaken,state,takeHome} from './online.js'

const styles=['Limasan','Pelana','Minimalis']
const kinds=['Rumah','Kos','Apartemen']
const details=['Kamar tidur, ruang keluarga, dapur dan ruang untuk meja makan','Satu kamar dengan tempat tidur, lemari dan kursi','Studio dengan area tidur, sofa dan dapur kecil']
const liveDetails=['Rumah dengan kamar tidur, ruang keluarga, dapur, dan ruang makan.','Satu kamar berisi tempat tidur, lemari, dan kursi.','Studio dengan area tidur, sofa, dan dapur kecil.']
const key='welum.hunian.v1',heldKey='welum.pindah.v1'
const $=id=>document.getElementById(id)
const units=buildings.flatMap(b=>addresses(b).map(name=>({...b,name})))
function choices(kind){return kind===0?plots:units.filter(u=>u.kind===kinds[kind])}
function resolve(data){
 if(!data||!Number.isInteger(data.kind)||!kinds[data.kind]||!Number.isInteger(data.type)||!styles[data.type])return null
 const site=choices(data.kind).find(u=>u.name===data.unit)
 if(!site)return null
 const address=data.kind?site.name:'Rumah '+styles[data.type]+' · '+site.name
 return {...data,site,address,title:kinds[data.kind]}
}
// Online the server says which address is ours. The browser only remembers what it does not store: the house
// design, the furniture kit and the move id, and only for that same address.
function serverHome(){
 const unit=state.me?.home
 if(!unit)return null
 try{
  const kept=JSON.parse(localStorage.getItem(key))
  if(kept?.unit===unit&&resolve(kept))return resolve(kept)
  // The server made a move whose answers were both lost: what was chosen for it waited here.
  const held=JSON.parse(localStorage.getItem(heldKey))
  if(held?.unit===unit&&resolve(held)){keep(held);return resolve(held)}
 }catch{} // Unreadable storage: the plain home below.
 return resolve({kind:Math.max(0,kinds.indexOf(unit.split(' ')[0])),type:0,unit})
}
function keep(data){
 try{localStorage.setItem(key,JSON.stringify(data));localStorage.removeItem(heldKey)}catch(e){if(!online)throw e} // Online the address is already safe.
}
// Before a request for a home: the choice outlives a lost answer. A refusal drops it.
function hold(data){try{data?localStorage.setItem(heldKey,JSON.stringify(data)):localStorage.removeItem(heldKey)}catch{}}
// The home was changed on another device.
function onServerMove(home,moved){
 if(online)onChange(what=>{if(what==='me'&&arrived()&&myHome()?.address!==home()?.address)moved()})
}
export function myHome(){
 if(online)return serverHome()
 try{return resolve(JSON.parse(localStorage.getItem(key)))}catch{return null}
}
export function roomKey(home){
 return 'welum.room.v1.'+home.address+(home.moveId?'.'+home.moveId:'')
}
export function watchHome(home,moved){
 onServerMove(()=>home,moved)
 window.addEventListener('storage',e=>{
  if(e.key!==key)return
  const now=myHome()
  if(now?.address!==home?.address||now?.moveId!==home?.moveId)moved()
 })
}
export function residences({panel,visit,enter,moved,camera,focus,finish,notify,full}){
 let owned=null,hit
 const content=$('content')
 function restore(){
  const data=myHome()
  if(!data||owned)return
  owned=data
  const {x,z}=data.site
  if(!data.kind)buildHouse(plots.indexOf(data.site),data.type)
  const w=data.kind?5.2:2.5,h=[4.3,7.1,14.4][data.kind]
  hit=new T.Box3(new T.Vector3(x-w,0,z-(data.kind?2.5:2)),new T.Vector3(x+w,h,z+(data.kind?3.6:2.2)))
 }
 restore()
 onServerMove(()=>owned,()=>location.reload())
 window.addEventListener('storage',e=>{
  if(e.key===key){
   const now=myHome()
   if(now?.address!==owned?.address||now?.moveId!==owned?.moveId)location.reload()
  }
 })
 const map=housingMap(camera,focus,finish,choose,()=>owned)
 function start(){
  if(online){
   // The answer may come late: never open over the avatar editor, a bus ride or an ended session.
   const late=()=>!arrived()||$('studio').open||document.body.classList.contains('riding')
   refreshTaken().then(()=>{
    if(late())return
    if(sites.some(site=>vacancies(site,occupied(owned)).length))map.start()
    else full()
   },()=>{
    if(!late())panel('<h2>Hunian</h2><p>Data hunian belum bisa dimuat. Coba lagi sebentar lagi.</p>')
   })
   return
  }
  try{occupied(owned);map.start()}catch{
   panel('<h2>Hunian</h2><p>Data ketersediaan tidak dapat dibaca. Periksa penyimpanan browser sebelum memilih hunian.</p>')
  }
 }
 function show(){
  if(!allowed('hunian'))return
  restore()
  if(!owned){start();return}
  panel('<div id="residence"><small>WELAKARTA · LEVEL 1</small><h2>Hunian saya</h2><h3>'+owned.address+'</h3><p>'+details[owned.kind]+'.</p>'+
   '<button id="enterHome">Masuk '+owned.title.toLowerCase()+'</button><button id="visit">Lihat di kota</button><button id="moveHome">Pindah hunian</button>'+
   '<p id="housingStatus" role="status">Kamu akan berpindah ke dalam hunian. Keluar untuk kembali ke depan hunianmu.</p></div>')
  $('moveHome').onclick=start
  $('visit').onclick=()=>visit(owned)
  $('enterHome').onclick=()=>enter(owned)
 }
 const isTaken=e=>e.message==='occupied'||e.code==='home_taken'
 function checkAvailable(site,choice,current){
  if(!vacancies(site,occupied(current)).includes(choice.unit))throw Error('occupied')
 }
 // Online: the dialogs of the live city. lost is a room another resident took a moment ago.
 const say=unit=>{
  const [site,room]=unit.split(' · ')
  return room?site+', '+(site.startsWith('Kos')?'kamar ':'unit ')+room:'Kavling '+site
 }
 const offlineText='karena koneksi terputus. Coba sekali lagi.'
 const unsureText=what=>'Koneksi terputus, jadi '+what+' belum bisa dipastikan. Coba sekali lagi.'
 function chooseOnline(site,lost=null){
  const kind=site.kind?kinds.indexOf(site.kind):0,word=['kavling','kamar','unit'][kind]
  const rooms=vacancies(site,occupied(owned)),next=rooms.find(name=>name>lost)??rooms[0]
  if(!rooms.length&&!lost){map.refresh();return}
  const room=name=>name.split(' · ')[1]
  const lead=!lost?liveDetails[kind]+(kind?' Masih kosong '+rooms.length+' dari '+addresses(site).length+' '+word+'.':''):
   !kind?'Kavling ini baru saja diambil warga lain. Pilih kavling lain di peta, ya.':
   rooms.length?word[0].toUpperCase()+word.slice(1)+' '+room(lost)+' baru saja diambil warga lain, jadi kami pilihkan '+word+' '+room(next)+' yang masih kosong.':
   'Kamar terakhir di '+site.name+' baru saja diambil warga lain. Pilih tempat lain di peta, ya.'
  panel('<div class="rw"><h2 tabindex="-1">'+(kind?site.name:'Kavling '+site.name)+'</h2><p class="lead three'+(lost?' err" role="alert':'')+'" id="homeLead">'+lead+'</p>'+
   (!rooms.length?'':kind?'<div class="field"><label for="freeUnit">'+(kind===1?'Kamar':'Unit')+' kosong</label><select id="freeUnit">'+rooms.map(name=>'<option value="'+name+'"'+(name===next?' selected':'')+'>'+(kind===1?'Kamar ':'Unit ')+room(name)+'</option>').join('')+'</select></div>':
   '<div class="field"><label for="homeDesign">Desain rumah</label><select id="homeDesign">'+styles.map((s,i)=>'<option value="'+i+'">'+s+'</option>').join('')+'</select></div>')+
   (rooms.length?'<button class="act" id="takeHome">'+(owned?'Pindah ke sini':kind?'Tempati '+word+' ini':'Bangun rumah di sini')+'</button>':'')+
   '<button class="alt" id="toMap">Kembali ke peta</button></div>')
  content.querySelector('h2').focus()
  $('toMap').onclick=()=>{$('popup').close();map.refresh()}
  if(!rooms.length)return
  $('takeHome').onclick=async()=>{
   const choice={kind,type:kind?0:+$('homeDesign').value,unit:kind?$('freeUnit').value:rooms[0]}
   if(owned){moveOnline(choice);return}
   $('takeHome').disabled=true
   try{
    await locked(async()=>{
     if(myHome())throw Error('changed')
     hold(choice)
     await takeHome(choice.unit)
     keep(choice)
     restore()
    })
   }catch(e){
    if(!e.unsure)hold()
    if(!$('takeHome')||e.code==='other_resident')return
    if(isTaken(e)){chooseOnline(site,choice.unit);return}
    $('homeLead').className='lead three err';$('homeLead').setAttribute('role','alert')
    $('homeLead').textContent=e.unsure?unsureText('pilihan hunianmu'):'Pilihan hunianmu belum tersimpan '+offlineText
    $('takeHome').disabled=false
    return
   }
   map.stop();$('popup').close()
   notify(say(choice.unit)+(kind?',':'')+' sekarang jadi hunianmu.',6000)
  }
 }
 function moveOnline(choice){
  const from=say(owned.unit),name=from.split(',')[0],to=say(choice.unit),word=['Kavling','Kamar','Unit'][choice.kind]
  panel('<div class="rw"><h2 tabindex="-1">Pindah ke sini?</h2><dl class="route"><dt>Dari</dt><dd>'+from+'</dd><dt>Ke</dt><dd>'+to+'</dd></dl>'+
   '<p class="lead four" id="homeLead">'+['Rumah lamamu akan dibongkar dan kavlingnya kembali kosong.','Kamar lamamu akan dikosongkan.','Unit lamamu akan dikosongkan.'][owned.kind]+' Semua perabotmu masuk Gudang dan bisa ditata lagi di tempat baru.</p>'+
   '<button class="act" id="moveGo">Pindah dan simpan perabot</button><button class="alt" id="moveBack">Kembali ke peta</button></div>')
  content.querySelector('h2').focus()
  const toMap=()=>{$('popup').close();map.refresh()}
  $('moveBack').onclick=toMap
  $('moveGo').onclick=async()=>{
   $('moveGo').disabled=$('moveBack').disabled=true
   try{await locked(()=>transfer(choice,()=>takeHome(choice.unit)))}catch(e){
    if(!e.unsure)hold()
    if(!$('moveGo')||e.code==='other_resident')return
    const taken=isTaken(e)
    $('homeLead').className='lead four err';$('homeLead').setAttribute('role','alert')
    $('homeLead').textContent=e.unsure?unsureText('kepindahanmu'):'Kamu tetap tinggal di '+name+'. '+(taken?(choice.kind?word+' '+choice.unit.split(' · ')[1]:to)+' baru saja ditempati warga lain, jadi pilih '+word.toLowerCase()+' lain di peta.':'Perpindahan belum berhasil '+offlineText)
    $('moveGo').disabled=$('moveBack').disabled=false
    if(!taken)return
    $('moveGo').textContent='Pilih '+word.toLowerCase()+' lain';$('moveGo').onclick=toMap
    $('moveBack').textContent='Tetap di '+name;$('moveBack').onclick=()=>{map.stop();$('popup').close()}
    return
   }
   moved()
  }
 }
 const locked=fn=>navigator.locks?navigator.locks.request(key,fn):fn()
 async function transfer(choice,take){
  const next=resolve(choice),current=myHome()
  if(current?.address!==owned.address||current.moveId!==owned.moveId)throw Error('changed')
  // The starter furniture is nested by size. Keep the largest set acquired.
  const kit=Math.max(current.kit||0,[3,1,2][current.kind],[3,1,2][next.kind])
  const moveId=crypto.randomUUID?.()??crypto.getRandomValues(new Uint32Array(4)).join('-')
  if(online)hold({...choice,kit,moveId})
  await take(current)
  keep({...choice,kit,moveId})
  try{localStorage.removeItem(roomKey(current))}catch{} // The move is made; the old layout is only left over.
 }
 function choose(site){
  if(online){chooseOnline(site);return}
  const kind=site.kind?kinds.indexOf(site.kind):0
  const free=vacancies(site,occupied(owned))
  if(!free.length){map.refresh();return}
  const label=kind===1?'Kamar':'Unit'
  panel('<div id="residence"><small>HUNIAN LEVEL 1</small><h2>'+(kind?site.name:'Kavling '+site.name)+'</h2>'+
   (kind?'<b>'+free.length+' dari '+addresses(site).length+' '+label.toLowerCase()+' tersedia</b>':'')+
   '<p>'+details[kind]+'.</p>'+
   (kind?'<label>'+label+' tersedia<select id="unit">'+free.map((name,i)=>'<option value="'+i+'">'+label+' '+name.split(' · ')[1]+'</option>').join('')+'</select></label>':
   '<label>Desain rumah<select id="design">'+styles.map((s,i)=>'<option value="'+i+'">Tipe '+'ABC'[i]+' · '+s+'</option>').join('')+'</select></label>')+
   '<button id="assign">'+(owned?'Tinjau perpindahan':kind?'Pilih dan tempati':'Bangun dan tempati')+'</button><button id="backMap">Kembali ke peta</button>'+
   '<p id="housingStatus" role="status">'+(owned?'Hunian sekarang · '+owned.address:'Satu hunian per profil browser. Pilihan tersimpan di perangkat ini.')+'</p></div>')
  $('backMap').onclick=()=>{$('popup').close();map.refresh()}
  $('assign').onclick=async()=>{
   const choice={kind,type:kind?0:+$('design').value,unit:free[kind?+$('unit').value:0]}
   if(owned){confirmMove(choice,site);return}
   $('assign').disabled=true
   const claim=async()=>{
    const current=myHome()
    if(current)throw Error('changed')
    checkAvailable(site,choice,current)
    keep(choice)
    restore()
    if(!owned)throw Error('storage')
   }
   try{
    await locked(claim)
    map.stop();show()
   }catch(e){
    $('housingStatus').textContent=isTaken(e)?'Sudah terisi. Kembali ke peta untuk memilih lokasi lain.':'Hunian belum tersimpan. Periksa penyimpanan browser.'
    $('assign').disabled=false
   }
  }
 }
 function confirmMove(choice,site){
  const next=resolve(choice)
  panel('<div id="residence"><small>PINDAH HUNIAN</small><h2>Pindah ke sini?</h2>'+
   '<div class="moveSummary"><small>DARI</small><strong>'+owned.address+'</strong><small>KE</small><strong>'+next.address+'</strong></div>'+
   '<p>'+(owned.kind?'Kamar atau unit lama akan dilepas.':'Rumah lama akan hilang dan kavlingnya kembali kosong.')+
   ' Semua perabot masuk Gudang, termasuk yang sudah ditata. Hunian baru akan kosong.</p>'+
   '<button id="confirmMove">Pindah dan simpan perabot</button><button id="cancelMove">Batal</button><p id="housingStatus" role="status"></p></div>')
  $('cancelMove').onclick=()=>{map.stop();show()}
  $('confirmMove').onclick=async()=>{
   $('confirmMove').disabled=true
   $('cancelMove').disabled=true
   try{await locked(()=>transfer(choice,current=>checkAvailable(site,choice,current)))}catch(e){
    $('housingStatus').textContent=isTaken(e)?'Sudah terisi. Batalkan dan pilih lokasi lain.':'Perpindahan gagal. Periksa penyimpanan browser dan muat ulang.'
    $('cancelMove').disabled=false
    return
   }
   moved()
  }
 }
 $('housing').onclick=()=>show()
 return {map,show,get home(){return online&&!arrived()?null:owned},contains:ray=>!!hit&&ray.intersectsBox(hit)}
}
