// /admin: advertisers, campaigns, creatives and placements, through /api/admin/*. The list is '#', a campaign is '#<id>'.
import {SLOTS} from '../../shared/slots.js'

const $=(selector,root=document)=>root.querySelector(selector)
const main=$('#isi'),dlg=$('#dlg')

// ---------- Markup: h`...` escapes every value except another h`...`, a list of them, or nothing ----------
class Markup{constructor(text){this.text=text}}
const markup=value=>value instanceof Markup?value.text:Array.isArray(value)?value.map(markup).join(''):value===null||value===undefined||value===false?''
 :String(value).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const h=(strings,...values)=>new Markup(strings.reduce((text,part,i)=>text+markup(values[i-1])+part))
const icon=name=>h`<svg aria-hidden="true"><use href="${'#i-'+name}"/></svg>`

// ---------- Names ----------
const slotOf=id=>SLOTS.find(slot=>slot.id===id)
const KINDS={billboard:'Baliho',venue:'Papan tempat',radio:'Spot radio'}
const STATUSES={draft:'Draf',active:'Aktif',paused:'Dijeda',ended:'Selesai'}
const IMAGE={types:['image/jpeg','image/png','image/webp'],kb:400,hint:'JPG, PNG, atau WebP. Rasio 2:1, maksimal 400 KB.'}
const FILES={billboard:IMAGE,venue:IMAGE,radio:{types:['audio/mpeg'],kb:900,hint:'MP3, maksimal 30 detik dan 900 KB. Sebutkan kata “iklan” di awal spot.'}}
const SPOT_SECONDS=30

// ---------- Days: WIB days written YYYY-MM-DD; the browser's own time zone never enters ----------
const DAY_MS=86400000,WIB_MS=7*3600000
const MONTHS=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember']
const dayOf=ms=>new Date(ms+WIB_MS).toISOString().slice(0,10)
const startOf=day=>Date.parse(day+'T00:00:00+07:00')
// The API's endsAt is the first moment after the last day.
const lastDay=endsAt=>dayOf(endsAt-1)
const endOf=day=>startOf(day)+DAY_MS
const parts=day=>{const [y,m,d]=day.split('-').map(Number);return {y,m:MONTHS[m-1],d}}
const dayMonth=day=>{const {m,d}=parts(day);return `${d} ${m}`}
const shortDay=day=>{const {m,d}=parts(day);return `${d} ${m.slice(0,3)}`}
function range(from,to){
 const a=parts(from),b=parts(to),end=`${shortDay(to)} ${b.y}`
 if(from===to)return end
 return (a.y!==b.y?`${shortDay(from)} ${a.y}`:a.m!==b.m?shortDay(from):a.d)+'–'+end
}
const badPeriod=(from,to)=>!(endOf(to)>startOf(from))

// ---------- API ----------
const MESSAGES={
 bad_name:'Nama belum diisi.',
 bad_dates:'Periksa tanggalnya. Hari terakhir tidak boleh lebih awal dari tanggal mulai.',
 bad_status:'Status ini tidak dikenal. Muat ulang halaman, lalu coba lagi.',
 bad_brand:'Merek belum diisi.',
 bad_click_url:'Tautan harus lengkap dan diawali https://.',
 bad_type:'Jenis berkas ini tidak didukung.',
 bad_kind:'Jenis materi ini tidak dikenal. Muat ulang halaman, lalu coba lagi.',
 bad_form:'Kiriman tidak lengkap. Coba unggah lagi.',
 no_file:'Pilih berkas terlebih dahulu.',
 too_large:'Isian terlalu panjang. Persingkat teksnya, lalu coba lagi.',
 unknown_advertiser:'Pengiklan ini tidak ditemukan. Muat ulang halaman, lalu coba lagi.',
 unknown_campaign:'Kampanye ini tidak ditemukan. Muat ulang halaman, lalu coba lagi.',
 unknown_slot:'Slot ini sudah tidak tersedia. Pilih slot lain.',
 unknown_creative:'Materi ini tidak ditemukan. Pilih materi lain.',
 wrong_slot_kind:'Materi ini tidak sesuai dengan jenis slotnya. Pilih materi lain.',
 slot_taken:'Slot sudah terisi pada tanggal ini. Pilih slot atau tanggal lain.',
 creative_not_approved:'Materi ini belum disetujui. Tinjau terlebih dahulu, lalu pasang.',
 placement_has_events:'Penempatan ini sudah selesai tayang dan angkanya tercatat di laporan sehingga tidak bisa dihapus.',
 placement_outside_campaign:'Tanggal ini di luar masa tayang kampanye. Pilih tanggal lain atau ubah dulu masa tayang kampanye.',
 campaign_excludes_placement:'Masih ada penempatan di luar masa tayang ini. Hentikan atau hapus dulu, atau pilih tanggal yang mencakupnya.',
 not_found:'Data ini sudah tidak ada. Muat ulang halaman.',
 not_admin:'Sesi Anda sudah berakhir. Muat ulang halaman untuk masuk lagi.',
 offline:'Tidak tersambung ke server atau sesi Anda sudah berakhir. Muat ulang halaman, lalu coba lagi.',
 timeout:'Server tidak merespons. Periksa koneksi Anda, lalu coba lagi.',
 server:'Server sedang bermasalah. Tunggu sebentar, lalu coba lagi.'
}
// The input each code is about.
const FIELDS={bad_name:'nama',bad_dates:'sampai',bad_brand:'merek',bad_click_url:'tautan',no_file:'berkas',bad_type:'berkas',file_too_large:'berkas',spot_too_long:'berkas',
 unknown_slot:'slot',slot_taken:'slot',unknown_creative:'materi',wrong_slot_kind:'materi',creative_not_approved:'materi',no_advertiser:'pengiklan',unknown_advertiser:'pengiklan',outside_campaign:'sampai',placement_outside_campaign:'sampai'}

class Refused extends Error{constructor(code,text){super(code);this.code=code;this.text=text??MESSAGES[code]??MESSAGES.server}}

// 900 KB, the largest file, takes about two and a half minutes at 50 kbit/s; everything else is a few KB.
const REPLY_MS=60000,UPLOAD_MS=180000
async function api(method,path,body){
 const upload=body instanceof FormData,abort=new AbortController(),timer=setTimeout(()=>abort.abort(),upload?UPLOAD_MS:REPLY_MS)
 let response,data
 try{
  response=await fetch('/api/admin/'+path,{method,body:upload?body:body&&JSON.stringify(body),signal:abort.signal})
  data=await response.json()
 }catch{} // No answer or not JSON: told apart below.
 clearTimeout(timer)
 if(response?.ok&&data)return data
 const code=data?.error?.code??(abort.signal.aborted?'timeout':response?'server':'offline')
 // unsure: without the API's own refusal, a write may have been stored.
 throw Object.assign(new Refused(code),{unsure:method!=='GET'&&!(data?.error&&response.status<500)})
}

let data
async function load(){
 const names=['advertisers','campaigns','creatives','placements']
 const lists=await Promise.all(names.map(name=>api('GET',name)))
 data=Object.assign({},...lists)
}
// Loads the lists after a stored write. A failure here is not the write's: the page says so and never offers the write again.
async function reload(){
 try{await load();return true}
 catch(error){
  textOf(error)
  dlg.close()
  trouble('Perubahan tersimpan','Data terbaru belum bisa dimuat. Tidak perlu menyimpan lagi, cukup muat ulang halaman.')
  return false
 }
}
let stale=false
function trouble(title,text){
 stale=true
 main.innerHTML=h`<div class="judul"><div><h1 tabindex="-1">${title}</h1><p class="sub">${text}</p><button type="button" id="ulang">Muat ulang</button></div></div>`.text
 $('#ulang').addEventListener('click',()=>location.reload())
 $('h1').focus()
}
const campaignOf=id=>data.campaigns.find(campaign=>campaign.id===id)
const advertiserOf=campaign=>data.advertisers.find(advertiser=>advertiser.id===campaign.advertiserId).name
const creativesOf=campaign=>data.creatives.filter(creative=>creative.campaignId===campaign.id)
const titleOf=creative=>creative.headline??creative.brand
const fileOf=creative=>creative.file.replace('/ads/file/','/api/admin/files/')

// Runs one request behind its button; the button keeps its width.
let busy=false
async function during(button,work){
 const face=button.innerHTML
 busy=true
 button.style.width=button.getBoundingClientRect().width+'px'
 button.disabled=true
 button.textContent='Sebentar…'
 try{return await work()}
 finally{busy=false;button.disabled=false;button.innerHTML=face;button.style.width=''}
}

// ---------- The list ----------
function materialState(campaign){
 const all=creativesOf(campaign),waiting=all.filter(creative=>!creative.approved).length
 return !all.length?'Belum ada':waiting?h`<span class="st tunggu">${waiting} menunggu persetujuan</span>`:`${all.length} disetujui`
}

function showList(){
 document.title='Kampanye, Republik Welum'
 const rows=data.campaigns.toReversed().map(campaign=>h`<tr class="baris" data-id="${campaign.id}"><td><b>${campaign.name}</b></td><td>${advertiserOf(campaign)}</td>
  <td class="nw">${range(dayOf(campaign.startsAt),lastDay(campaign.endsAt))}</td><td><span class="${campaign.status==='ended'?'st mati':'st'}">${STATUSES[campaign.status]}</span></td><td>${materialState(campaign)}</td>
  <td class="r">${data.placements.filter(placement=>placement.campaignId===campaign.id).length}</td>
  <td class="r"><button type="button" class="ikon" aria-label="Buka ${campaign.name}" title="Buka ${campaign.name}">${icon('right')}</button></td></tr>`)
 main.innerHTML=h`<div class="judul"><h1 tabindex="-1">Kampanye</h1><button type="button" class="utama" id="baru">${icon('plus')}Kampanye baru</button></div>
  ${rows.length?h`<div class="geser"><table><thead><tr><th>Kampanye</th><th>Pengiklan</th><th>Masa tayang</th><th>Status</th><th>Materi</th><th class="r">Penempatan</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>`
   :h`<p>Belum ada kampanye. Buat yang pertama, lalu unggah materinya untuk disetujui.</p>`}`.text
 $('#baru').addEventListener('click',newCampaign)
 for(const row of main.querySelectorAll('.baris'))row.addEventListener('click',()=>{location.hash=row.dataset.id})
}

// ---------- One campaign ----------
function showDetail(id){
 const saved=()=>campaignOf(id),campaign=saved(),report='/laporan/'+campaign.reportToken
 document.title=campaign.name+', Republik Welum'
 main.innerHTML=h`<div class="judul"><div class="balik"><a class="btn ikon" href="#" aria-label="Semua kampanye" title="Semua kampanye">${icon('left')}</a><div><h1 tabindex="-1">${campaign.name}</h1><p class="sub">Pengiklan: ${advertiserOf(campaign)}</p></div></div>
   <div class="aksi"><button type="button" class="lebar-tetap" id="salin">${COPY}</button><a class="btn" href="${report}" target="_blank" rel="noopener">Buka laporan${icon('ext')}</a></div></div>
  <form class="atur" novalidate><div class="f"><span class="lbl" id="status-lbl">Status</span><div class="pilih" role="group" aria-labelledby="status-lbl">${Object.entries(STATUSES).map(([key,name])=>h`<button type="button" data-status="${key}">${name}</button>`)}</div></div>
   <div class="f"><label for="m1">Mulai tayang</label><input id="m1" name="mulai" type="date" value="${dayOf(campaign.startsAt)}"></div><div class="f"><label for="m2">Hari terakhir</label><input id="m2" name="sampai" type="date" value="${lastDay(campaign.endsAt)}"></div>
   <button type="submit" disabled>Simpan perubahan</button><p class="ket" role="status"></p></form>
  <section class="blok"><div class="kepala"><h2>Materi</h2><button type="button" id="unggah">${icon('plus')}Unggah materi</button></div><div class="geser" id="materi"></div></section>
  <section class="blok"><div class="kepala"><h2>Penempatan</h2><button type="button" id="tambah">${icon('plus')}Tambah penempatan</button></div><div class="geser" id="penempatan"></div></section>`.text
 $('#unggah').addEventListener('click',()=>uploadCreative(saved()))
 $('#tambah').addEventListener('click',()=>addPlacement(saved()))
 $('#salin').addEventListener('click',()=>copyLink($('#salin'),location.origin+report))
 settings($('.atur'),saved)
 showTables(campaign)
}

const COPY=h`${icon('copy')}Salin tautan laporan`
let copied
async function copyLink(button,link){
 let answer=h`${icon('check')}Tautan tersalin`
 try{await navigator.clipboard.writeText(link)}catch{answer=h`Gagal, coba lagi`}
 button.innerHTML=answer.text
 clearTimeout(copied)
 copied=setTimeout(()=>{button.innerHTML=COPY.text},3000)
}

function settings(form,saved){
 const save=$('[type=submit]',form),note=$('[role=status]',form),{mulai,sampai}=form.elements
 let status=saved().status
 // Only what differs from the saved campaign: a changed status never rewrites a date.
 const changes=()=>{
  const campaign=saved(),body={}
  if(status!==campaign.status)body.status=status
  if(mulai.value!==dayOf(campaign.startsAt))body.startsAt=startOf(mulai.value)
  if(sampai.value!==lastDay(campaign.endsAt))body.endsAt=endOf(sampai.value)
  return body
 }
 const tell=(text='',code)=>{
  note.textContent=text
  note.classList.toggle('salah-teks',Boolean(code))
  mark(mulai,code==='campaign_excludes_placement'&&'startsAt' in changes())
  mark(sampai,code==='bad_dates'||code==='campaign_excludes_placement'&&'endsAt' in changes())
 }
 const refresh=()=>{
  for(const button of form.querySelectorAll('[data-status]'))button.setAttribute('aria-pressed',button.dataset.status===status)
  save.disabled=!Object.keys(changes()).length
 }
 for(const button of form.querySelectorAll('[data-status]'))button.addEventListener('click',()=>{status=button.dataset.status;tell();refresh()})
 for(const input of [mulai,sampai])input.addEventListener('input',()=>{tell();refresh()})
 form.addEventListener('submit',async event=>{
  event.preventDefault()
  if(save.disabled)return
  // An emptied date would reach the API as null, which keeps the old one without a word.
  if(badPeriod(mulai.value,sampai.value))return tell(MESSAGES.bad_dates,'bad_dates')
  try{
   if(!await during(save,async()=>{await api('PATCH','campaigns/'+saved().id,changes());return reload()})||!form.isConnected)return
   showTables(saved())
   tell('Tersimpan.')
  }catch(error){tell(textOf(error),error.code)}
  refresh()
 })
 refresh()
}

function showTables(campaign){
 const creatives=creativesOf(campaign)
 $('#materi').innerHTML=creatives.length?h`<table class="tetap"><thead><tr><th style="width:124px">Pratinjau</th><th style="width:19%">Jenis</th><th>Judul dan tautan</th><th style="width:22%">Persetujuan</th><th style="width:60px"></th></tr></thead><tbody>${creatives.map(creative=>h`<tr>
  <td>${creative.kind==='radio'?h`<span class="gbr suara">${icon('sound')}</span>`:h`<img class="gbr" src="${fileOf(creative)}" alt="${KINDS[creative.kind]} ${creative.brand}">`}</td>
  <td>${KINDS[creative.kind]}</td><td>${titleOf(creative)}${creative.clickUrl&&h`<span class="sub">${creative.clickUrl.replace('https://','')}</span>`}</td>
  <td>${creative.approved?'Disetujui':h`<button type="button" class="utama" data-buka="${creative.id}">Tinjau materi</button>`}</td>
  <td class="r">${creative.approved&&h`<button type="button" class="ikon" data-buka="${creative.id}" aria-label="Lihat materi ${titleOf(creative)}" title="Lihat materi ${titleOf(creative)}">${icon('eye')}</button>`}</td></tr>`)}</tbody></table>`.text
  :h`<p>Belum ada materi. Unggah gambar atau spot radio, lalu tinjau sebelum dipasang.</p>`.text
 for(const button of $('#materi').querySelectorAll('[data-buka]'))button.addEventListener('click',()=>review(data.creatives.find(creative=>creative.id===Number(button.dataset.buka))))
 $('#penempatan').innerHTML=calendar(campaign).text
 for(const button of $('#penempatan').querySelectorAll('[data-hapus]'))button.addEventListener('click',()=>removePlacement(data.placements.find(placement=>placement.id===Number(button.dataset.hapus))))
}

// Every slot with who holds it, in whole weeks from the campaign's first day; at least three weeks.
function calendar(campaign){
 const own=data.placements.filter(placement=>placement.campaignId===campaign.id)
 const from=Math.min(campaign.startsAt,...own.map(placement=>placement.startsAt)),to=Math.max(campaign.endsAt,...own.map(placement=>placement.endsAt))
 const weeks=Math.max(3,Math.ceil((to-from)/(7*DAY_MS))),days=weeks*7,every=Math.ceil(weeks/8)
 const bar=placement=>{
  const holder=campaignOf(placement.campaignId),name=advertiserOf(holder)
  const first=Math.max(0,Math.floor((placement.startsAt-from)/DAY_MS)),end=Math.min(days,Math.ceil((placement.endsAt-from)/DAY_MS))
  return end>first&&h`<i class="${holder===campaign?'kita':''}" style="grid-column:${first+1}/${end+1}" title="${name}, ${range(dayOf(placement.startsAt),lastDay(placement.endsAt))}">${name}</i>`
 }
 const labels=Array.from({length:Math.ceil(weeks/every)},(_,i)=>h`<span style="grid-column:${i*every*7+1}/span ${Math.min(every,weeks-i*every)*7}">${shortDay(dayOf(from+i*every*7*DAY_MS))}</span>`)
 const rows=SLOTS.flatMap(slot=>{
  const {name,place}=slot,held=data.placements.filter(placement=>placement.slot===slot.id)
  const mine=held.filter(placement=>placement.campaignId===campaign.id),others=held.filter(placement=>!mine.includes(placement))
  // One row per own placement, so each has its own delete button.
  return (mine.length?mine:[null]).map((placement,i)=>h`<tr><td><b>${name}</b><span class="sub">${place}</span></td><td class="garis"><div class="pita">${i===0&&others.map(bar)}${placement&&bar(placement)}</div></td>
   <td class="nw">${placement&&KINDS[slot.kind]}</td><td class="r">${placement&&h`<button type="button" class="ikon buang" data-hapus="${placement.id}" aria-label="Hapus penempatan ${name}" title="Hapus penempatan ${name}">${icon('trash')}</button>`}</td></tr>`)
 })
 return h`<table class="kal tetap" style="--hari:${days};--minggu:${weeks}"><thead><tr><th style="width:24%">Slot</th><th class="garis"><div class="hari">${labels}</div></th><th>Materi kampanye ini</th><th style="width:60px"></th></tr></thead><tbody>${rows}</tbody></table>`
}

// ---------- Dialogs ----------
const textOf=error=>{if(!(error instanceof Refused))throw error;return error.text}
const mark=(input,wrong)=>{
 input.closest('.f').classList.toggle('salah',wrong)
 wrong?input.setAttribute('aria-invalid','true'):input.removeAttribute('aria-invalid')
}
const feet=(cancel,buttons,left='')=>h`<div class="kaki">${left}<p class="ket salah-teks" role="alert"></p><button type="button" data-tutup>${cancel}</button>${buttons}</div>`

// after runs once a refused or finished request has given the button back.
function openDialog(content,submit,after){
 dlg.innerHTML=h`<form novalidate>${content}</form>`.text
 const form=$('form',dlg),button=$('[type=submit]',form)
 $('[data-tutup]',form).addEventListener('click',()=>busy||dlg.close())
 form.addEventListener('submit',async event=>{
  event.preventDefault()
  if(!button||button.disabled||button.hidden)return // Enter submits through a hidden button too.
  complain(form)
  try{await during(button,submit)}
  catch(error){
   if(!error.unsure)complain(form,error)
   else{
    // Sent, but no answer: only the reloaded lists can tell whether it was stored, so it is not sent again from here.
    button.hidden=true
    $('.kaki [role=alert]',form).textContent='Jawaban server tidak diterima sehingga perubahan belum pasti tersimpan. Tutup untuk memuat ulang data, lalu periksa sebelum mencoba lagi.'
    $('[data-tutup]',form).textContent='Tutup'
    dlg.addEventListener('close',()=>location.reload(),{once:true})
   }
  }
  after?.()
 })
 form.addEventListener('input',()=>button?.hidden||complain(form))
 dlg.showModal()
 return form
}
// Nothing closes the dialog while its request runs. Chrome lets a second Escape past the cancel event, and with the
// button disabled the key press reaches only the document.
addEventListener('keydown',event=>{if(busy&&event.key==='Escape')event.preventDefault()})
dlg.addEventListener('cancel',event=>{if(busy)event.preventDefault()})
dlg.addEventListener('close',()=>{$('audio',dlg)?.pause();dlg.innerHTML=''})

// The message stands in the field's own hint line where it has one (data-galat), else beside the buttons.
function complain(form,error){
 for(const input of form.querySelectorAll('[aria-invalid]'))mark(input,false)
 for(const line of form.querySelectorAll('.salah-teks[data-galat]')){line.classList.remove('salah-teks');line.textContent=line.dataset.biasa}
 $('.kaki [role=alert]',form).textContent=''
 if(!error)return
 const text=textOf(error),input=form.elements[FIELDS[error.code]]
 const line=input&&$(`[data-galat=${input.name}]`,form)
 if(line){line.dataset.biasa=line.textContent;line.classList.add('salah-teks')}
 ;(line??$('.kaki [role=alert]',form)).textContent=text
 if(!input)return
 mark(input,true)
 ;(input.type==='file'?$('#pilih',form):input).focus()
}

async function done(){
 if(!await reload())return
 dlg.close()
 showTables(campaignOf(Number(location.hash.slice(1))))
}

function newCampaign(){
 const today=dayOf(Date.now())
 const form=openDialog(h`<h2 id="dlg-judul">Kampanye baru</h2><div class="dua"><div class="f lebar"><label for="k2">Nama kampanye</label><input id="k2" name="nama" maxlength="80"></div>
  <div class="f"><label for="k3">Pengiklan</label><input id="k3" name="pengiklan" list="k3-list" maxlength="80" autocomplete="off" aria-describedby="k3-ket"><datalist id="k3-list">${data.advertisers.map(({name})=>h`<option value="${name}">`)}</datalist><p class="ket" id="k3-ket" data-galat="pengiklan"></p></div>
  <div class="f"><label for="k4">Kontak pengiklan</label><input id="k4" name="kontak" placeholder="Email atau telepon" maxlength="120"></div>
  <div class="f"><label for="k5">Mulai tayang</label><input id="k5" name="mulai" type="date" value="${today}"></div><div class="f"><label for="k6">Hari terakhir tayang</label><input id="k6" name="sampai" type="date" value="${dayOf(Date.now()+13*DAY_MS)}"></div></div>
  ${feet('Batal',h`<button type="submit" class="utama">Buat kampanye</button>`)}`,async()=>{
   const name=nama.value.trim()
   // Checked before the advertiser is created, so a refused campaign leaves no stray advertiser.
   if(!name)throw new Refused('bad_name','Nama kampanye belum diisi.')
   if(!pengiklan.value.trim())throw new Refused('no_advertiser','Nama pengiklan belum diisi.')
   if(badPeriod(mulai.value,sampai.value))throw new Refused('bad_dates')
   let advertiserId=known()?.id
   if(!advertiserId){
    advertiserId=(await api('POST','advertisers',{name:pengiklan.value.trim(),contact:kontak.value})).id
    data.advertisers.push({id:advertiserId,name:pengiklan.value.trim(),contact:kontak.value})
   }
   const {id}=await api('POST','campaigns',{advertiserId,name,startsAt:startOf(mulai.value),endsAt:endOf(sampai.value)})
   if(await reload())location.hash=id
   // The lists are missing: only the address changes, so the reload opens the new campaign.
   else history.replaceState(null,'','#'+id)
  })
 const {nama,pengiklan,kontak,mulai,sampai}=form.elements,hint=$('#k3-ket')
 const known=()=>data.advertisers.find(({name})=>name.toLowerCase()===pengiklan.value.trim().toLowerCase())
 // The API cannot change an advertiser, so a known one's contact is shown, not edited.
 form.addEventListener('input',({target})=>{
  if(target!==pengiklan)return
  const match=known()
  if(match)kontak.value=match.contact??''
  else if(kontak.readOnly)kontak.value=''
  kontak.readOnly=Boolean(match)
  hint.textContent=!pengiklan.value.trim()?'':match?'Sudah terdaftar.':'Pengiklan baru akan ikut didaftarkan.'
 })
}

const seconds=file=>new Promise(resolve=>{
 const audio=new Audio(URL.createObjectURL(file)),answer=value=>{URL.revokeObjectURL(audio.src);resolve(value)}
 audio.onloadedmetadata=()=>answer(audio.duration)
 audio.onerror=()=>answer(null)
})
const sizeOf=bytes=>bytes>=1024*1000?(bytes/1048576).toLocaleString('id-ID',{maximumFractionDigits:1})+' MB':Math.ceil(bytes/1024)+' KB'

function uploadCreative(campaign){
 const form=openDialog(h`<h2 id="dlg-judul">Unggah materi</h2><div class="dua materi"><div class="f"><label for="u1">Jenis</label><select id="u1" name="jenis">${Object.entries(KINDS).map(([kind,name])=>h`<option value="${kind}">${name}</option>`)}</select></div>
  <div class="f"><label for="u2">Merek</label><input id="u2" name="merek" maxlength="60" value="${advertiserOf(campaign)}"></div>
  <div class="f lebar"><span class="lbl" id="u3-lbl">Berkas</span><div class="berkas"><button type="button" id="pilih" aria-labelledby="u3-lbl pilih" aria-describedby="nama-berkas u3-ket">Pilih berkas</button><span id="nama-berkas">Belum ada berkas</span><input type="file" name="berkas" hidden></div><p class="ket" id="u3-ket" data-galat="berkas"></p><p class="ket" data-untuk="billboard venue">Label “Iklan” ditambahkan otomatis oleh game sehingga tidak perlu ada di gambar.</p></div>
  <div class="f"><label for="u5">Judul</label><input id="u5" name="judul" maxlength="80"></div><div class="f"><label for="u6">Tautan tujuan</label><input id="u6" name="tautan" type="url" placeholder="https://"></div>
  <div class="f lebar" data-untuk="billboard venue"><label for="u7">Teks di kartu</label><textarea id="u7" name="teks" rows="2" maxlength="140" aria-describedby="u7-ket"></textarea><p class="ket" id="u7-ket">Muncul saat warga mengetuk papan. Maksimal 140 karakter.</p></div>
  <div class="f" data-untuk="venue"><label for="u8">Warna utama papan</label><input id="u8" name="warna1" type="color" value="#ffffff"></div><div class="f" data-untuk="venue"><label for="u9">Warna aksen papan</label><input id="u9" name="warna2" type="color" value="#161513"></div></div>
  ${feet('Batal',h`<button type="submit" class="utama">Unggah untuk ditinjau</button>`)}`,async()=>{
   const kind=jenis.value,file=berkas.files[0],{types,kb}=FILES[kind]
   if(!file)throw new Refused('no_file')
   if(!types.includes(file.type))throw wrongType()
   if(file.size>kb*1024)throw tooLarge()
   if(kind==='radio'){
    const length=await seconds(file)
    if(length===null)throw wrongType()
    if(length>SPOT_SECONDS+.5)throw new Refused('spot_too_long',`Spot ini berdurasi ${Math.round(length)} detik. Potong hingga maksimal ${SPOT_SECONDS} detik, lalu unggah lagi.`)
   }
   const body=new FormData()
   for(const [name,value] of Object.entries({campaign_id:campaign.id,kind,brand:merek.value,headline:judul.value,click_url:tautan.value.trim(),file}))body.set(name,value)
   if(kind!=='radio')body.set('body',teks.value)
   if(kind==='venue'){body.set('color_a',warna1.value);body.set('color_b',warna2.value)}
   try{await api('POST','creatives',body)}
   catch(error){throw error.code==='file_too_large'?tooLarge():error.code==='bad_type'?wrongType():error}
   await done()
  })
 const {jenis,merek,berkas,judul,tautan,teks,warna1,warna2}=form.elements
 const tooLarge=()=>new Refused('file_too_large',`Berkas ini berukuran ${sizeOf(berkas.files[0].size)}. Perkecil hingga maksimal ${FILES[jenis.value].kb} KB, lalu unggah lagi.`)
 const wrongType=()=>new Refused('bad_type',jenis.value==='radio'?'Berkas ini bukan MP3 yang bisa diputar. Pilih berkas lain.':'Jenis berkas ini tidak didukung. Pilih JPG, PNG, atau WebP.')
 const nameFile=()=>{const file=berkas.files[0];$('#nama-berkas').textContent=file?`${file.name}, ${sizeOf(file.size)}`:'Belum ada berkas'}
 const setKind=()=>{
  const {types,hint}=FILES[jenis.value]
  berkas.accept=types.join()
  if(berkas.files[0]&&!types.includes(berkas.files[0].type))berkas.value=''
  nameFile()
  $('#u3-ket').textContent=hint
  for(const field of form.querySelectorAll('[data-untuk]'))field.hidden=!field.dataset.untuk.split(' ').includes(jenis.value)
 }
 jenis.addEventListener('change',setKind)
 $('#pilih').addEventListener('click',()=>berkas.click())
 berkas.addEventListener('change',nameFile)
 setKind()
}

function review(creative){
 const spot=creative.kind==='radio',waiting=!creative.approved
 const picture=spot?h`<div class="suara-besar"><button type="button" id="putar"></button><div class="garis-putar"><i></i></div><span id="waktu">0:00</span><audio src="${fileOf(creative)}" preload="metadata"></audio></div>`
  :h`<img class="tinjau" src="${fileOf(creative)}" alt="${KINDS[creative.kind]} ${creative.brand}">`
 openDialog(h`<h2 id="dlg-judul">${titleOf(creative)}</h2>${picture}${creative.body&&h`<p>${creative.body}</p>`}
  ${creative.colorA&&h`<p class="warna"><span><i style="background:${creative.colorA}"></i>Warna utama papan</span><span><i style="background:${creative.colorB}"></i>Warna aksen papan</span></p>`}
  ${waiting?h`<div><h3>Jangan setujui bila materi ini:</h3><ul class="syarat"><li>mengiklankan rokok, alkohol, judi, atau pinjaman;${!spot&&' atau'}</li><li>menyasar anak-anak${spot?'; atau':'.'}</li>${spot&&h`<li>tidak menyebut kata “iklan” di awal spot.</li>`}</ul><p class="sub">Materi yang tidak disetujui tidak akan tayang. Minta berkas pengganti, lalu unggah sebagai materi baru.</p></div>`:h`<p class="sub">Disetujui.</p>`}
  ${feet('Tutup',waiting&&h`<button type="submit" class="utama">${icon('check')}Setujui materi</button>`,creative.clickUrl&&h`<a class="btn" href="${creative.clickUrl}" target="_blank" rel="noopener noreferrer">Buka tautan tujuan${icon('ext')}</a>`)}`,async()=>{
   await api('POST',`creatives/${creative.id}/approve`)
   await done()
  })
 if(spot)player()
}

function player(){
 const audio=$('audio',dlg),button=$('#putar'),bar=$('.garis-putar i',dlg),time=$('#waktu')
 const clock=value=>`${Math.floor(value/60)}:${String(Math.floor(value%60)).padStart(2,'0')}`
 const draw=()=>{
  const name=audio.paused?'Putar spot':'Jeda spot'
  button.innerHTML=icon(audio.paused?'play':'pause').text
  button.title=name
  button.setAttribute('aria-label',name)
  if(!audio.duration)return
  bar.style.width=audio.currentTime/audio.duration*100+'%'
  time.textContent=clock(audio.currentTime||audio.duration)
 }
 button.addEventListener('click',()=>audio.paused?audio.play():audio.pause())
 for(const event of ['play','pause','timeupdate','loadedmetadata','ended'])audio.addEventListener(event,draw)
 draw()
}

function addPlacement(campaign){
 const approved=kind=>creativesOf(campaign).filter(creative=>creative.approved&&creative.kind===kind)
 const first=dayOf(campaign.startsAt),last=lastDay(campaign.endsAt)
 // Who holds the slot on these dates. The database decides; this shows it before the click.
 const holder=(slot,from,to)=>data.placements.find(placement=>placement.slot===slot&&placement.startsAt<to&&placement.endsAt>from)
 const start=(SLOTS.find(slot=>approved(slot.kind).length&&!holder(slot.id,campaign.startsAt,campaign.endsAt))??SLOTS.find(slot=>approved(slot.kind).length)??SLOTS[0]).id
 const form=openDialog(h`<h2 id="dlg-judul">Tambah penempatan</h2><div class="dua"><div class="f lebar"><label for="t1">Slot</label><select id="t1" name="slot" aria-describedby="t1-ket t1-catatan">${SLOTS.map(({id,kind,name,place})=>h`<option value="${id}" ${id===start&&'selected'}>${name}, ${kind==='radio'?place.toLowerCase():place}</option>`)}</select><p class="ket" id="t1-ket" role="status"></p>
   <div class="catatan-slot" id="t1-catatan">${SLOTS.map(({id,note})=>note&&h`<p class="sub" data-slot="${id}">${note}</p>`)}</div></div>
  <div class="f lebar"><label for="t3">Materi</label><select id="t3" name="materi" aria-describedby="t3-ket"></select><p class="ket" id="t3-ket"></p></div>
  <div class="f"><label for="t4">Mulai tayang</label><input id="t4" name="mulai" type="date" value="${first}" min="${first}" max="${last}"></div><div class="f"><label for="t5">Hari terakhir tayang</label><input id="t5" name="sampai" type="date" value="${last}" min="${first}" max="${last}"></div></div>
  ${feet('Batal',h`<button type="submit" class="utama">Pasang di slot ini</button>`)}`,async()=>{
   if(badPeriod(mulai.value,sampai.value))throw new Refused('bad_dates')
   if(mulai.value<first||sampai.value>last)throw new Refused('outside_campaign',`Pilih tanggal dalam masa tayang kampanye, ${range(first,last)}.`)
   try{await api('POST','placements',{creativeId:Number(materi.value),slot:slot.value,startsAt:startOf(mulai.value),endsAt:endOf(sampai.value)})}
   catch(error){
    if(error.code!=='slot_taken')throw error
    // Someone placed there after this page was loaded: fetch who, and say it beside the slot.
    await load()
    showTables(campaignOf(campaign.id))
    taken=true
    return
   }
   await done()
  },()=>taken&&check())
 const {slot,materi,mulai,sampai}=form.elements,hint=$('#t1-ket'),button=$('[type=submit]',form)
 let taken=false
 const fill=()=>{
  const usable=approved(slotOf(slot.value).kind)
  materi.innerHTML=h`${usable.map(creative=>h`<option value="${creative.id}">${creative.kind==='radio'?'Radio':KINDS[creative.kind]}: ${titleOf(creative)}</option>`)}`.text
  materi.disabled=!usable.length
  for(const note of form.querySelectorAll('.catatan-slot p'))note.classList.toggle('tampak',note.dataset.slot===slot.value)
  $('#t3-ket').textContent=usable.length?'Hanya materi yang sudah disetujui.':'Belum ada materi yang disetujui untuk jenis slot ini. Setujui di bagian Materi.'
 }
 const check=()=>{
  const from=startOf(mulai.value),to=endOf(sampai.value),other=holder(slot.value,from,to)
  let text=to>from?'Tersedia sepanjang tanggal tayang ini.':''
  if(other){
   // A stopped placement ends within a day, and a new one starts on a whole day: the day after is the first free one.
   let free=other.endsAt
   for(let next;(next=data.placements.find(placement=>placement.slot===slot.value&&placement.startsAt<=free&&placement.endsAt>free));)free=next.endsAt
   const who=advertiserOf(campaignOf(other.campaignId)),day=dayOf(free+DAY_MS-1)
   text=`Dipakai ${who} ${other.startsAt>from?'mulai '+dayMonth(dayOf(other.startsAt)):'sampai '+dayMonth(lastDay(other.endsAt))}. Pilih slot lain`+(day<=last?` atau mulai ${dayMonth(day)}.`:'.')
  }else if(taken)text=MESSAGES.slot_taken
  const refused=Boolean(other)||taken
  hint.textContent=text
  hint.classList.toggle('salah-teks',refused)
  mark(slot,refused)
  button.disabled=refused||materi.disabled
 }
 slot.addEventListener('change',fill)
 form.addEventListener('input',()=>{taken=false;check()})
 fill()
 check()
}

// Only the server knows whether a placement has figures, so the question names both outcomes and the answer says which it was.
function removePlacement(placement){
 const {name,kind}=slotOf(placement.slot),who=advertiserOf(campaignOf(placement.campaignId)),now=Date.now()
 const running=placement.startsAt<=now&&placement.endsAt>now,act=running?'Hentikan':'Hapus'
 const question=running?h`<p>${kind==='radio'?`Spot ${who} langsung berhenti diputar.`:`Iklan ${who} langsung berhenti tayang.`}</p><ul class="syarat"><li>Bila sudah tercatat di laporan, penempatan dihentikan dan angkanya tetap tersimpan.</li><li>Bila belum tercatat, penempatan dihapus.</li></ul>`
  :placement.endsAt<=now?h`<p>Masa tayangnya sudah berakhir. Penempatan ini hanya bisa dihapus bila belum tercatat di laporan.</p>`
  :h`<p>${kind==='radio'?'Spot':'Iklan'} ${who} batal tayang dan slot ${name} tersedia kembali untuk pengiklan lain.</p>`
 const form=openDialog(h`<h2 id="dlg-judul">${act} penempatan ${name}?</h2><div id="akibat" role="alert">${question}</div>
  ${feet(running?'Biarkan tayang':'Batal',h`<button type="submit" class="hapus">${!running&&icon('trash')}${act} penempatan</button>`)}`,async()=>{
   const answer=(title,text,refused)=>{
    $('#dlg-judul').textContent=title
    $('#akibat').textContent=text
    $('#akibat').classList.toggle('salah-teks',Boolean(refused))
    $('[type=submit]',form).hidden=true
    $('[data-tutup]',form).textContent='Tutup'
    $('[data-tutup]',form).focus()
   }
   let result
   try{result=await api('DELETE','placements/'+placement.id)}
   catch(error){
    if(error.code!=='placement_has_events')throw error
    return answer(`Penempatan ${name} tidak bisa dihapus`,error.text,true)
   }
   if(!await reload())return
   showTables(campaignOf(placement.campaignId))
   if(result.ended)answer(`Penempatan ${name} dihentikan`,`Angkanya tetap tersimpan di laporan. Slot ini tersedia kembali mulai ${dayMonth(dayOf(result.endsAt+DAY_MS-1))}.`)
   else answer(`Penempatan ${name} dihapus`,'Tidak ada angka yang tercatat. Slot ini tersedia kembali untuk pengiklan lain.')
  })
}

// ---------- Start ----------
function render(){
 dlg.close()
 const id=Number(location.hash.slice(1))
 campaignOf(id)?showDetail(id):showList()
 scrollTo(0,0)
}
async function start(){
 try{await load()}
 catch(error){
  return trouble('Data belum bisa dimuat',textOf(error))
 }
 // Never the old lists after a write they do not show.
 addEventListener('hashchange',()=>{if(stale)return location.reload();render();$('h1').focus({preventScroll:true})})
 render()
}
start()
