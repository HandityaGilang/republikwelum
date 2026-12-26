// /laporan/<token>: one campaign's figures as GET /api/report/<token> returns them. The token goes to that
// API and to the CSV address, nowhere else. The page adds one thing: a sum of the days per placement.
const token=location.pathname.split('/')[2]
const main=document.getElementById('isi')

// Same names as admin.js. A slot without a name here shows its id.
const SLOT_NAMES={'billboard-1':'Baliho 1, Kuliner Kulon','billboard-2':'Baliho 2, Balai Kota','billboard-3':'Baliho 3, Kuliner Wetan','billboard-4':'Baliho 4, Bioskop','radio-break':'Radio'}
const slotName=id=>Object.hasOwn(SLOT_NAMES,id)?SLOT_NAMES[id]:id
const isRadio=id=>id.startsWith('radio')

const escape=value=>String(value).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')

// Days are WIB days written YYYY-MM-DD, so the reader's own time zone never enters.
const WIB_MS=7*3600000
const MONTHS=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember']
const WEEKDAYS=['Min','Sen','Sel','Rab','Kam','Jum','Sab']
const dayOf=ms=>new Date(ms+WIB_MS).toISOString().slice(0,10)
const parts=day=>{const [y,m,d]=day.split('-').map(Number);return {y,m:MONTHS[m-1],d}}
const longDay=day=>{const {y,m,d}=parts(day);return `${d} ${m} ${y}`}
const weekday=day=>{const {m,d}=parts(day);return `${WEEKDAYS[new Date(day).getUTCDay()]}, ${d} ${m.slice(0,3)}`}
function range(from,to,withYear){
 const a=parts(from),b=parts(to)
 const end=`${b.d} ${b.m}`+(withYear||a.y!==b.y?' '+b.y:'')
 if(from===to)return end
 return (a.y!==b.y?`${a.d} ${a.m} ${a.y}`:a.m!==b.m?`${a.d} ${a.m}`:a.d)+'–'+end
}

const count=new Intl.NumberFormat('id-ID').format
const percent=new Intl.NumberFormat('id-ID',{style:'percent',minimumFractionDigits:1,maximumFractionDigits:1}).format
const rate=value=>value===null?'–':percent(value)

const DEFINITIONS=[
 ['Tayangan','Iklan muncul di layar dan menghadap pemain. Dihitung satu kali per sesi untuk tiap penempatan.'],
 ['Terlihat','Minimal 50% bidang iklan tampak tanpa terhalang dan mengisi minimal 1,5% layar, dari sudut pandang maksimal 55 derajat, selama 1 detik tanpa putus.'],
 ['Tidak terlihat','Tayangan terukur yang tidak memenuhi syarat terlihat.'],
 ['Tidak terukur','Tayangan yang keterlihatannya tidak dapat diukur.'],
 ['Rasio terukur','Tayangan terukur dibagi seluruh tayangan.'],
 ['Rasio terlihat','Tayangan terlihat dibagi tayangan terukur.'],
 ['Sesi unik','Sesi bermain yang berbeda, dihitung per hari dan per penempatan sehingga tidak dijumlahkan. Orang yang sama bisa terhitung lagi di hari lain.'],
 ['Klik','Ketukan pada tombol menuju situs pengiklan, paling banyak satu per sesi untuk tiap penempatan.'],
 ['Diputar','Spot mulai diputar saat suara radio menyala dan volumenya di atas nol.'],
 ['Selesai','Spot yang diputar sampai akhir.'],
 ['Dibisukan','Spot tayang saat radio dibisukan. Tidak dihitung sebagai diputar.'],
 ['Pemain diam','Hitungan berhenti saat pemain membuka halaman lain, atau setelah 5 menit tanpa sentuhan, klik, atau ketikan.']
]

// The counts add up over days; a rate is taken from the sums (server/src/report.js), never averaged.
// Sessions are distinct per day only, so they have no sum.
function sumOf(rows){
 const sum={}
 for(const key of ['impressions','viewable','nonviewable','undetermined','clicks','played','completed','muted'])sum[key]=rows.reduce((n,row)=>n+row[key],0)
 const measured=sum.impressions-sum.undetermined
 return {...sum,measuredRate:sum.impressions?measured/sum.impressions:null,viewableRate:measured?sum.viewable/measured:null,sessions:null}
}

// [heading, value, hidden on a phone]. What a phone hides is repeated in the line under the day.
const BOARD=[['Tayangan',r=>count(r.impressions)],['Terlihat',r=>count(r.viewable)],['Tidak terlihat',r=>count(r.nonviewable),true],
 ['Tidak terukur',r=>count(r.undetermined),true],['Rasio terukur',r=>rate(r.measuredRate),true],['Rasio terlihat',r=>rate(r.viewableRate),true],
 ['Sesi unik',r=>r.sessions===null?'–':count(r.sessions),true],['Klik',r=>count(r.clicks)]]
const RADIO=[['Diputar',r=>count(r.played)],['Selesai',r=>count(r.completed)],['Dibisukan',r=>count(r.muted)],BOARD[6]]
const boardLine=r=>`Rasio terlihat ${rate(r.viewableRate)}, rasio terukur ${rate(r.measuredRate)}. Tidak terlihat ${count(r.nonviewable)}, tidak terukur ${count(r.undetermined)}`+(r.sessions===null?'.':`, sesi unik ${count(r.sessions)}.`)
const radioLine=r=>r.sessions===null?'':`Sesi unik ${count(r.sessions)}.`

function table(rows,slot){
 const columns=isRadio(slot)?RADIO:BOARD,line=isRadio(slot)?radioLine:boardLine
 const cell=(tag,text,phoneHides)=>`<${tag} class="r${phoneHides?' d':''}">${text}</${tag}>`
 const row=(name,r,total)=>`<tr${total?' class="total"':''}><td class="nw">${name}</td>${columns.map(([,value,hides])=>cell('td',value(r),hides)).join('')}</tr>`+
  (line(r)?`<tr class="hp"><td colspan="${columns.filter(([,,hides])=>!hides).length+1}">${line(r)}</td></tr>`:'')
 return `<table class="lap"><thead><tr><th>Hari</th>${columns.map(([title,,hides])=>cell('th',title,hides)).join('')}</tr></thead>
  <tbody>${rows.map(r=>row(weekday(r.day),r)).join('')}${row('Jumlah',sumOf(rows),true)}</tbody></table>`
}

function show(report){
 const {rows,totals}=report
 const order=Object.keys(SLOT_NAMES),place=id=>order.includes(id)?order.indexOf(id):order.length
 const slots=[...new Set(rows.map(row=>row.slot))].sort((a,b)=>place(a)-place(b))
 const split=[['',totals.viewable,'terlihat'],['b',totals.nonviewable,'tidak terlihat'],['c',totals.undetermined,'tidak terukur']]
 const now=Date.now()
 document.title=`${report.campaign}, laporan kampanye`
 document.getElementById('sampai').textContent=`Data sampai ${longDay(dayOf(now))}, ${new Date(now+WIB_MS).toISOString().slice(11,16).replace(':','.')} WIB`
 // report.to is the first moment after the campaign.
 main.innerHTML=`<div class="judul"><div><h1>${escape(report.campaign)}</h1><p class="sub">Masa tayang ${range(dayOf(report.from),dayOf(report.to-1),true)}. Semua hari dihitung dalam ${escape(report.timeZone)} (UTC+7).</p></div>
   <a class="btn btn-csv" href="/laporan/${escape(token)}.csv" download><svg aria-hidden="true"><use href="#i-dl"/></svg>Unduh CSV</a></div>
  <section class="blok rapat"><div class="kepala"><h2>Ringkasan${rows.length?' '+range(rows[0].day,rows.at(-1).day):''}</h2></div><div class="ringkas"><div>
   <p class="besar">${count(totals.impressions)}<small>tayangan baliho dan papan tempat</small></p>
   <div class="bagi" role="img" aria-label="${split.map(([,n,name])=>count(n)+' '+name).join(', ')}">${split.filter(([,n])=>n>0).map(([kind,n])=>`<i class="${kind}" style="flex:${n}"></i>`).join('')}</div>
   <div class="kunci">${split.map(([kind,n,name])=>`<span><i class="${kind}"></i>${count(n)} ${name}</span>`).join('')}</div></div>
   <dl class="angka"><div><dt>Rasio terukur</dt><dd>${rate(totals.measuredRate)}</dd></div><div><dt>Rasio terlihat</dt><dd>${rate(totals.viewableRate)}</dd></div><div><dt>Klik</dt><dd>${count(totals.clicks)}</dd></div><div><dt>Spot radio diputar</dt><dd>${count(totals.played)}</dd></div><div><dt>Spot radio diputar sampai selesai</dt><dd>${count(totals.completed)}</dd></div></dl></div></section>
  <section class="blok"><div class="kepala"><h2>Per hari</h2><div class="pilih" role="group" aria-label="Penempatan">${slots.map(id=>`<button type="button" data-slot="${escape(id)}">${escape(slotName(id))}</button>`).join('')}</div></div>
   <div id="harian">${rows.length?'':'<p>Belum ada tayangan yang tercatat. Angka per hari muncul di sini begitu iklan mulai tayang.</p>'}</div></section>
  <section class="blok"><div class="kepala"><h2>Cara menghitung</h2></div><dl class="def">${DEFINITIONS.map(([term,text])=>`<div><dt>${term}</dt><dd>${text}</dd></div>`).join('')}</dl>
   <p class="sub catatan">Definisi mengikuti panduan pengukuran iklan dalam game dari IAB dan MRC, Agustus 2022. Angka di atas langsung dari catatan server dan belum diaudit pihak ketiga. Laporan ini hanya memuat angka total, tanpa data warga.</p></section>`
 const tabs=[...main.querySelectorAll('[data-slot]')]
 const choose=slot=>{
  for(const tab of tabs)tab.setAttribute('aria-pressed',tab.dataset.slot===slot)
  document.getElementById('harian').innerHTML=table(rows.filter(row=>row.slot===slot),slot)
 }
 for(const tab of tabs)tab.addEventListener('click',()=>choose(tab.dataset.slot))
 if(slots.length)choose(slots[0])
}

const message=(title,text,retry='')=>{main.innerHTML=`<div class="judul"><div><h1>${title}</h1><p class="sub">${text}</p>${retry}</div></div>`}

async function load(){
 let response,report
 try{
  response=token?await fetch('/api/report/'+token):null
  report=response?.ok?await response.json():null
 }catch{response={status:0}}
 if(report)return show(report)
 if(!response||response.status===404)return message('Laporan tidak ditemukan','Periksa lagi tautannya atau minta tautan baru kepada tim Republik Welum.')
 message('Laporan belum bisa dimuat','Koneksi terputus atau server sedang bermasalah. Tunggu sebentar, lalu coba lagi.','<button type="button" id="ulang">Muat ulang</button>')
 document.getElementById('ulang').addEventListener('click',()=>location.reload())
}
load()
