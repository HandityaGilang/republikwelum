import {wallet,debugWallet,eat} from './economy.js'
import {myHome,roomKey} from './residences.js'
const $=id=>document.getElementById(id)
const format=n=>n.toLocaleString('id-ID')
const signed=n=>(n>0?'+':'')+format(n)
const time=new Intl.DateTimeFormat('id-ID',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',timeZone:'Asia/Jakarta'})
const tugu=`<svg viewBox="0 0 140 100" aria-hidden="true">
<circle cx="78" cy="60" r="44" fill="#ffcf54"/>
<path fill="#72c5a0" d="M0 100V80h13V60h14v13h10V52h13v36h40V65h16V48h10v28h10V61h14v39"/>
<path fill="#14635c" d="M0 100Q42 74 140 88V100"/>
<path fill="#fff5d9" stroke="#164b46" stroke-width="2" d="M52 90h49v-9H52zM59 81h35V69H59zM65 69h23l-6-43H71zM67 26h19v-6H67z"/>
<path fill="#d18b46" d="M77 27h5l5 41H77zM77 70h16v10H77zM77 82h23v7H77z"/>
<path fill="#ff9549" stroke="#164b46" stroke-width="2" d="M77 20Q65 17 78 1Q77 9 83 11Q85 18 77 20"/>
<path fill="#fff5d9" d="M15 34q3-9 11-6q7-13 17 0q9-2 11 6zM103 23q3-6 8-5q5-9 12 0q7-1 8 5z"/></svg>`
function furniture(){
 const h=myHome()
 if(!h)return '<p>Pilih hunian untuk melihat furniturmu di sini.</p>'
 const data=JSON.parse(localStorage.getItem(roomKey(h))||'{}')
 const kit=Math.max(h.kit||0,[3,1,2][h.kind])
 const list=[['bed','Tempat tidur'],['wardrobe','Lemari'],['chair','Kursi',h.kind!==1],['desk','Meja belajar',true],['lamp','Nakas dan lampu',true],['plant','Tanaman hias',true],['rug','Karpet',true]]
 if(kit>=2)list.push(['stove','Dapur'],['sofa','Sofa'],['coffee','Meja tamu',true])
 if(kit>=3)list.push(['table','Meja makan',true],['tv','Televisi',true])
 return '<p>Atur furnitur dari dalam hunian.</p>'+list.map(([id,name,stored])=>'<div class="krRow">'+name+'<small>'+((data[id]?.stored??(stored||h.moveId))?'Disimpan':'Terpasang')+'</small></div>').join('')
}
export async function openWallet(panel,back,tab='Riwayat',note=''){
 try{
 const s=await wallet()
 const next=s.anchor+7200000
 const log=s.log.map(r=>'<div class="krRow"><span>'+r.label+'<small>'+time.format(r.at)+' WIB</small></span><b class="'+(r.energy<0?'spent':'')+'">'+(r.energy?signed(r.energy)+' energi':r.kr||r.label.startsWith('Gaji')?signed(r.kr)+' KR':'')+'</b></div>').join('')
 const inventory=()=>`<div class="krRow"><span>Bekal nasi × ${s.items.bekal}<small>+10 energi · Maks. satu per hari</small></span><button id="eat" ${s.energy>90||s.ate||!s.items.bekal?'disabled':''}>Makan</button></div><small>${s.ate?'Sudah makan hari ini.':s.energy>90?'Gunakan saat energi 90 atau kurang.':''}</small>${furniture()}`
 const debug=`<p>Perubahan uji tersimpan di profil lokal ini.</p>
 <form id="addKr"><label>Tambah KR<input type="number" required min="1" max="100000" value="100" id="amount"></label><button>Tambah</button></form>
 <form id="setPower"><label>Energi (0–100)<input type="number" required min="0" max="100" value="${s.energy}" id="power"></label><button>Atur</button></form>
 <button id="moreFood">Tambah 1 bekal</button>
 <details><summary>Reset harian</summary><p>Hapus rekor dan statistik hari ini serta buka kembali jatah makan. Saldo dan total gaji tetap.</p><button id="resetDay">Konfirmasi reset</button></details>`
 panel(`<section id="purse"><button id="backWork">‹ Pekerjaan</button><h2>Dompet Welum</h2>
 <div class="krNote">${tugu}<span>Saldo tersedia</span><strong>${format(s.balance)} KR</strong></div>
 <div class="krPower"><b>Energi kerja</b><b>${s.energy} / 100</b></div>
 <div class="krBar"><div style="width:${s.energy}%"></div></div>
 <small id="recharge"></small>
 <nav>${['Riwayat','Inventaris','Debug'].map(n=>'<button aria-pressed="'+(tab===n)+'">'+n+'</button>').join('')}</nav>
 <div role="status">${note}</div>
 <div class="krBody">${tab==='Riwayat'?log:tab==='Inventaris'?inventory():debug}</div></section>`)
 $('popup').scrollTop=0
 $('backWork').onclick=back
 const show=(name,msg)=>openWallet(panel,back,name,msg)
 for(const b of document.querySelectorAll('#purse nav button'))b.onclick=()=>show(b.textContent)
 const hint=$('recharge')
 function countdown(){
  if(!hint.isConnected||!$('popup').open)return
  if(s.energy===100){hint.textContent='Energi penuh · 10 energi per sesi';return}
  const left=Math.ceil((next-Date.now())/1000)
  if(left<=0){show(tab);return}
  hint.textContent='+10 dalam '+Math.floor(left/3600)+' j '+Math.floor(left/60%60)+' m '+left%60+' d · Tiap 2 jam'
  setTimeout(countdown,1000)
 }
 countdown()
 async function run(fn){
  try{await fn();await show(tab,'Tersimpan di perangkat ini.')}
  catch(e){$('purse').querySelector('[role=status]').textContent=e.message}
 }
 if(tab==='Inventaris')$('eat').onclick=()=>run(eat)
 if(tab==='Debug'){
  $('addKr').onsubmit=e=>{e.preventDefault();run(()=>debugWallet('kr',$('amount').valueAsNumber))}
  $('setPower').onsubmit=e=>{e.preventDefault();run(()=>debugWallet('energy',$('power').valueAsNumber))}
  $('moreFood').onclick=()=>run(()=>debugWallet('item'))
  $('resetDay').onclick=()=>run(()=>debugWallet('day'))
 }
 }catch{panel('<p>Dompet tidak bisa dibaca. Cek izin penyimpanan browser.</p>')}
}
