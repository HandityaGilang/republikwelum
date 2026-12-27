// /masuk?t=<token>. The token leaves the address bar before any request and lives only in this variable:
// never in storage, history or a log. Only the button spends it, so a link preview cannot.
import {nameProblem} from '../../shared/names.js'

let token=new URLSearchParams(location.search).get('t')
history.replaceState(null,'','/masuk')

const $=id=>document.getElementById(id)
const form=document.forms[0]
const REPLY_MS=20000
let minAge=18

// Error code -> its field and its message. Each of these leaves the link usable.
const FIELD_ERRORS={
 name_invalid:['nama','Nama ini tidak bisa dipakai. Pakai 2 sampai 24 huruf, angka, spasi, titik, atau garis bawah.'],
 name_taken:['nama','Nama ini sudah dipakai warga lain. Coba tambahkan nama belakang atau angka.'],
 birth_invalid:['lahir','Tanggal ini tidak ada di kalender. Periksa lagi, ya.'],
 consent_required:['setuju','Centang dulu supaya akunmu bisa dibuat.'],
 // Found by the browser only: the server answers these two with name_invalid and birth_invalid.
 name_empty:['nama','Isi nama wargamu dulu, ya.'],
 birth_empty:['lahir','Lengkapi tanggal, bulan, dan tahun lahirmu.']
}
const RETRY={
 queue_full:'Kursi untuk dua jam ke depan sudah habis. Coba lagi nanti, atau kirim MASUK kalau butuh tautan baru.',
 slow_down:'Kamu sudah terlalu sering mencoba. Tunggu sebentar, lalu coba lagi.',
 server:'Server kami sedang bermasalah. Tunggu sebentar, lalu coba lagi.'
}
const controls={nama:[$('nama')],lahir:[$('tgl'),$('bln'),$('thn')],setuju:[$('setuju')]}

function show(id){
 for(const sheet of document.querySelectorAll('main'))sheet.hidden=sheet.id!==id
 document.body.classList.toggle('tinggi',id==='daftar')
 for(const age of document.querySelectorAll('[data-usia]'))age.textContent=minAge
 scrollTo(0,0)
 $(id).querySelector('h1').focus({preventScroll:true})
}

function mark(field,message='',bad=controls[field]){
 $(field+'-galat').textContent=message
 const hint=$(field+'-hint')
 if(hint)hint.hidden=message!==''
 for(const control of controls[field])message&&bad.includes(control)?control.setAttribute('aria-invalid','true'):control.removeAttribute('aria-invalid')
}

function showErrors(codes){
 for(const code of codes){
  const [field,message]=FIELD_ERRORS[code]
  const bad=code==='birth_empty'?controls.lahir.filter(control=>!control.value.trim()):controls[field].slice(0,1)
  mark(field,message,bad)
 }
 form.querySelector('[aria-invalid]').focus()
}

// The person and their answers are gone from the page as well.
function refuse(){
 token=null
 form.reset()
 show('umur')
}

async function deadLink(){
 token=null
 form.reset()
 show('mati')
 const city=await fetch('/api/city').then(response=>response.json()).catch(()=>null)
 const handle=city?.config?.igHandle
 if(handle)$('dm').href='https://ig.me/m/'+encodeURIComponent(handle)
 else $('dm').hidden=true
}

// {ok:true, data} or {ok:false, code}. code is 'offline' when no answer came.
async function post(path,body){
 // AbortSignal.timeout exists only from Safari 16.
 const stop=new AbortController(),timer=setTimeout(()=>stop.abort(),REPLY_MS)
 try{
  const response=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:stop.signal})
  const data=await response.json().catch(()=>null)
  return response.ok&&data?{ok:true,data}:{ok:false,code:data?.error?.code??'server'}
 }catch{return {ok:false,code:'offline'}}finally{clearTimeout(timer)}
}

// Runs one request behind its button, and handles the answers both requests share.
async function send(button,path,body,offline){
 const label=button.textContent,note=$(button.id+'-galat')
 note.textContent=''
 button.disabled=true
 button.textContent='Sebentar…'
 const answer=await post(path,body)
 if(answer.ok&&answer.data.state==='resident'){location.replace('/');return null}
 button.disabled=false
 button.textContent=label
 if(answer.ok)return answer
 if(answer.code==='link_dead')deadLink()
 else if(answer.code==='under_age')refuse()
 else if(FIELD_ERRORS[answer.code])showErrors([answer.code])
 else{
  note.textContent=answer.code==='offline'?offline:RETRY[answer.code]??RETRY.server
  button.focus()
  note.scrollIntoView({block:'nearest'})
 }
 return null
}

// Is it on the calendar? Nothing here reads the phone's clock, which may be wrong: the server decides about age.
const isDate=text=>{const at=Date.parse(text);return !Number.isNaN(at)&&new Date(at).toISOString().startsWith(text)}

$('buka').addEventListener('click',async()=>{
 const answer=await send($('buka'),'/api/entry/open',{token},'Koneksi terputus. Tautanmu masih berlaku. Coba tekan Masuk lagi.')
 if(!answer)return
 minAge=answer.data.minAge
 show('daftar')
})

form.addEventListener('submit',event=>{
 event.preventDefault()
 if($('kirim').disabled)return
 const name=$('nama').value,consent=$('setuju').checked
 const day=$('tgl').value.trim(),month=$('bln').value,year=$('thn').value.trim()
 const birthDate=[year,month,day.padStart(2,'0')].join('-')
 const birth=!(day&&month&&year)?'birth_empty':isDate(birthDate)?null:'birth_invalid'
 for(const field in controls)mark(field)
 const problems=[name.trim()?nameProblem(name):'name_empty',birth,consent?null:'consent_required'].filter(Boolean)
 if(problems.length)return showErrors(problems)
 send($('kirim'),'/api/entry/register',{token,name,birthDate,consent},'Koneksi terputus. Isianmu tidak hilang. Coba daftar lagi.')
})

for(const field in controls)for(const control of controls[field])control.addEventListener('input',()=>mark(field))

if(!token)deadLink()
