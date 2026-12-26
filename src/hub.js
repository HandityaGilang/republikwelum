import {station} from './fm.js'
import {flight} from './flight.js'
import {nextArrivals,onChange,online,serverNow,state} from './online.js'
const $=id=>document.getElementById(id)
const paths={
 train:'M5 16V6Q5 3 9 3H15Q19 3 19 6V16Q19 18 17 18H7Q5 18 5 16ZM5 11H19M12 4V11M8 14V14.4M16 14V14.4M8 18L5 21M16 18L19 21',
 plane:'M2 14V11L10 8V4Q12 -1 14 4V8L22 11V14L14 12V17L17 19V21L12 20L7 21V19L10 17V12Z',
 pin:'M12 22C10 19 4 14 4 9A8 8 0 0 1 20 9C20 14 14 19 12 22ZM15 9A3 3 0 1 1 9 9A3 3 0 1 1 15 9',
 paper:'M5 19V3H21V18Q21 21 18 21H5Q2 21 2 18V8M9 8H17M9 12H17M9 16H13',
 play:'M7 4L20 12L7 20Z',pause:'M6 5H9V19H6ZM15 5H18V19H15Z',
 muted:'M3 9H7L12 5V19L7 15H3ZM16 10L21 15M21 10L16 15',
 sound:'M3 9H7L12 5V19L7 15H3ZM16 8Q20 12 16 16M19 5Q25 12 19 19',
 arrow:'M9 6L15 12L9 18'
}
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'
const stamp=s=>[Math.floor(s/60),Math.floor(s%60)].map(a=>String(a).padStart(2,'0')).join(':')
export function radio(notify,panel,renderer){
 return station(RADIO_TRACKS,notify,panel,renderer,icon)
}
export const schedule=[
 {type:'train',name:'KA Mampir',place:'Stasiun Welum',area:1,count:5,first:24,period:90},
 {type:'plane',name:'Welum Air',place:'Bandara Langit',area:3,count:8,first:69,period:90}
]
export function journey(route,t){
 const n=Math.floor((t-route.first)/route.period)+1
 return {number:n+1,left:route.first+n*route.period-t,age:n===0?-Infinity:t-route.first-(n-1)*route.period}
}
export function position(route,time,object,index=0){
 if(route.type==='plane')return flight(time-route.first-index*route.period,object,index)
 const {age,left}=journey(route,time)
 const approach=Math.max(0,1-left/17),depart=age===-Infinity?1:Math.max(0,(age-10)/18)
 object.position.x=approach>0?2-128*(1-approach)**1.6:2+137*Math.min(1,depart)**1.55
}
const escape=s=>s.replace(/[&<>"]/g,c=>'&#'+c.charCodeAt()+';')
const wib=at=>new Date(at).toLocaleString('id-ID',{timeZone:'Asia/Jakarta',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})+' WIB'
export function cityHub({city,panel,notify,travel,arrive,coordinates}){
 const popup=$('popup')
 const items=[
 ['Kota','Tugu Welakarta jadi titik temu baru','Cari puncak emas di simpang empat Jalan Welioboro. Pedagang bakpia di sebelah barat siap menunjukkan jalan.','',0],
 ['Radio','Dimas Frekuensi mengudara di 99.9','Tekan putar di Welum FM untuk mendengar sapaannya. Buat yang sedang pura-pura kerja, Dimas titip salam.','',2],
 ['Wilayah','Griya Wetan buka gerbang','Lewati taman di belakang Kedai Wetan untuk melihat tiga tipe rumah, Kos Melati dan Apartemen Surya.','',6],
 ['Hiburan','Bioskop Welum hadir di Padang Kidul','Dua poster sudah terpajang di depan bioskop. Warga masih berdebat soal rasa berondong jagung terbaik.','',18]
 ]
 let time=0,second=-1
 const last=schedule.map(()=>0),warned=schedule.map(()=>0)
 // Online, the news and the timetable are the server's. The two rows are the next arrivals, soonest first.
 const stories=()=>online&&state.city?.news.length?state.city.news.map(({at,kind,text,district})=>
  [kind==='arrival'?'Kedatangan':'Kota',escape(text),'',wib(at),city.areas.findIndex(([name])=>name===district)]):items
 const trips=()=>!online?schedule.map(r=>({...r,left:Math.ceil(journey(r,time).left)})):!state.city?[]:
  nextArrivals(state.city.next,serverNow()).map(a=>({...schedule[a.vehicle==='kereta'?0:1],count:a.count,left:Math.ceil((a.arriveAt-serverNow())/1000)}))
 let shown=''
 const timetable=()=>trips().map(r=>r.type+r.count).join()
 if(online){
  let newest=state.city&&(state.city.news[0]?.at??0)
  onChange(what=>{
   if(what!=='city')return
   const last=state.city.news[0],fresh=newest!==null&&last?.at>newest
   newest=last?.at??0
   if(!fresh)return
   notify(last.text)
   if(popup.open&&$('newsList'))news();else $('press').classList.add('unread')
  })
 }
 $('area').innerHTML=icon('pin')+city.name+icon('arrow')
 $('press').innerHTML=icon('paper')+'Berita'
 $('press').classList.add('unread')
 function linkAreas(){
 for(const b of $('content').querySelectorAll('[data-loc]'))b.onclick=()=>{popup.close();travel(+b.dataset.loc)}
 }
 $('area').onclick=()=>{
 const [x,z]=coordinates()
 const near=city.areas.map(a=>Math.hypot(a[2]-x,a[3]-z))
 const selected=near.indexOf(Math.min(...near))
 const sc=(v,k)=>k+v*1.55
 // Offset the two close downtown pins on this schematic so both remain tappable.
 const pins=[[96,77],[132,65],[183,82],[221,24],[130,14],[107,128],[256,101],[256,130],[196,121],[133,110],[152,36],[77,103],[157,89],[43,116],[101,44],[41,36],[72,35],[126,38],[153,128],[39,76],[207,74],[250,71],[180,108],[174,131],[176,52],[217,49],[250,25],[205,98],[62,131],[103,14]]
 panel('<small>REPUBLIK WELUM · PETA WILAYAH</small><h2>'+city.name+'</h2>'+
 '<div class="mini"><svg viewBox="0 0 300 142" aria-label="Peta Welakarta"><path stroke="#72c3ce" stroke-width="10" d="M172 0V142"/><path stroke="#fff6d9" stroke-width="5" d="M99 0V142M221 142V31M0 82H300M155 48H222M145 104H222"/><path stroke="#69675e" stroke-width="2.4" stroke-dasharray="3 3" d="M0 62H300"/><path d="M188 9H290" stroke="#888f87" stroke-width="7"/><path d="M120 24H156M120 32H156M120 40H156" stroke="#97b34f" stroke-width="6"/>'+
 '<circle cx="'+sc(x,150)+'" cy="'+Math.max(5,Math.min(137,sc(z,71)))+'" r="7" fill="#ffbf39" stroke="#fff"/>'+
 '</svg>'+city.areas.map(([name,,x,z],i)=>'<button class="'+(i===selected?'current':'')+'" data-loc="'+i+'" aria-label="Ke '+name+'" style="left:'+pins[i][0]/3+'%;top:'+pins[i][1]/1.42+'%">'+(i+1)+'</button>').join('')+'</div>'+
 '<div id="places">'+city.areas.map(([name,desc],i)=>'<button data-loc="'+i+'" class="'+(i===selected?'here':'')+'"><b>'+(i+1)+'</b><span>'+name+'<em>'+desc+'</em></span>'+icon('arrow')+'</button>').join('')+'</div>')
 linkAreas()
 }
 function tabs(tab){
 const info=tab==='news'
 panel('<small>'+city.name.toUpperCase()+(online?'':' · SIMULASI KOTA')+'</small><h2>Kabar Welum</h2><div id="tabs"><button id="bulletin" aria-pressed="'+info+'">Berita</button><button id="arrivals" aria-pressed="'+!info+'">Kedatangan</button></div><section id="'+(info?'newsList':'board')+'"></section>')
 $('bulletin').onclick=()=>tabs('news')
 $('arrivals').onclick=()=>tabs('arrival')
 if(info)news();else{
 shown=timetable()
 $('board').innerHTML=online&&!state.city?'<p>Jadwal belum bisa dimuat.</p>':trips().map(({name,place,count,area,type},i)=>'<button data-loc="'+area+'">'+icon(type)+'<span>'+name+'<em>'+place+(count===null?'':' · '+count+' warga')+'</em></span><strong id="timer'+i+'"></strong></button>').join('')+'<p>Ketuk perjalanan untuk melihat lokasinya. Angka ini menghitung waktu sampai rombongan berikutnya tiba.</p>'
 linkAreas();timers()
 }
 }
 function news(){
 $('press').classList.remove('unread')
 $('newsList').innerHTML=stories().map(([tag,head,body,when,area])=>'<article><small>'+tag.toUpperCase()+' · '+(when||'REDAKSI WELUM')+'</small><h3>'+head+'</h3>'+(body&&'<p>'+body+'</p>')+(area<0?'':'<button data-loc="'+area+'">'+icon('pin')+city.areas[area][0]+icon('arrow')+'</button>')+'</article>').join('')
 linkAreas()
 }
 function timers(){
 const rows=trips(),times=rows.map(r=>r.left)
 if(!rows.length){$('nextName').textContent='Kedatangan';$('eta').textContent='--:--';return}
 const i=times[0]<times[1]?0:1
 $('vehicle').innerHTML=icon(rows[i].type)
 $('nextName').textContent=rows[i].type==='train'?'Kereta tiba':'Pesawat tiba'
 $('eta').textContent=stamp(times[i])
 $('arrival').classList.toggle('soon',times[i]<=10)
 if(popup.open&&$('board'))times.forEach((n,j)=>$('timer'+j).textContent=stamp(n))
 }
 $('arrival').onclick=()=>tabs('arrival')
 $('press').onclick=()=>tabs('news')
 return t=>{
 time=t
 if(second===Math.floor(t))return
 second=Math.floor(t)
 if(online){
  if(popup.open&&$('board')&&shown!==timetable())tabs('arrival')
  timers();return
 }
 schedule.forEach((r,i)=>{
 const {number,left}=journey(r,t)
 if(left<=10&&warned[i]!==number){warned[i]=number;notify(r.name+' segera tiba di '+r.place)}
 if(number-1<=last[i])return
 const delta=number-1-last[i]
 last[i]=number-1
 const total=arrive(r.count*delta,r.name)
 const prev=items.findIndex(([tag,,,,place])=>tag==='Kedatangan'&&place===r.area)
 if(prev>=0)items.splice(prev,1)
 const title=r.name+' tiba di '+r.place
 items.unshift(['Kedatangan',title,(r.count*delta)+' warga baru terdaftar. Kini ada '+total+' penduduk di Welakarta.',new Date().toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'})+' · waktu lokal',r.area])

 if(popup.open&&$('newsList'))news();else $('press').classList.add('unread')
 notify(title+' · +'+r.count+' warga')
 })
 timers()
 }
}
