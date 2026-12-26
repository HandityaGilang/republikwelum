import raraTurns from '../assets/audio/Kurang-Siji-2.json' with {type:'json'}
import raraLevels from '../assets/audio/Kurang-Siji-2-levels.json' with {type:'json'}
import welcomeLevels from '../assets/audio/Dimas-Selamat-Datang-1.json' with {type:'json'}
import soloLevels from '../assets/audio/Welum-FM-01.json' with {type:'json'}
import {T} from './engine.js'
import interview from '../assets/audio/Mikrofonnya-Sudah-Nyala-2.json' with {type:'json'}
import {radioHost,radioGuest} from './tokoh.js'

const $=id=>document.getElementById(id)
// Set by ads.js, online only. spot: the placement to air after the presenter's break.
// count(id,kind) answers whether counting is on, so an uncounted start never gets a counted end.
export const sponsor={spot:null,count:()=>false}

// RMS levels in 25 ms windows. Follow the media clock through pauses and seeks.
export function opening(t,levels=soloLevels){
 const i=Math.floor(t*40)
 const value=((levels[i-1]||0)+2*(levels[i]||0)+(levels[i+1]||0))/1020
 return Math.round(value*8)/8
}
function presenter(renderer,voice){
 const box=$('djGreeting'),portrait=$('djPortrait')
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-.82,.82,.92,-.92,.1,20)
 const light=new T.DirectionalLight(0xfff3de,2.1)
 light.position.set(-3,6,5)
 scene.add(light,new T.HemisphereLight(0xfffaf2,0xffdbbd,1.94))
 cam.position.set(0,2.23,7);cam.lookAt(0,1.36,0)
 const guests=new Map()
 let model,guest,previous=0,duo=false,talking=false,programData
 let levels=soloLevels
 const mouth=isGuest=>isGuest!==talking||voice.currentTime<(programData.turns?.[0].at??0)?0:opening(voice.currentTime,levels)
 function hide(){box.hidden=true}
 function display(program){
  levels=program.levels
  programData=program;duo=!!program.guest;box.classList.toggle("duo",duo)
  if(!model){
   model=radioHost(()=>voice.currentTime,()=>mouth(false))
   scene.add(model.root)
  }
  if(guest)guest.root.visible=false
  guest=guests.get(program.guest)
  if(duo&&!guest){
   guest=radioGuest(()=>voice.currentTime,()=>mouth(true),program.guest)
   guests.set(program.guest,guest)
   scene.add(guest.root)
  }
  if(guest)guest.root.visible=duo
  cam.right=duo?1.49:.82;cam.left=-cam.right;cam.updateProjectionMatrix()
  model.root.position.x=duo?-.69:0
  previous=voice.currentTime
  box.hidden=false
 }
 function draw(){
  if(box.hidden)return
  const t=voice.currentTime
  if(voice.paused){hide();return}
  if(document.body.classList.contains('findingHome'))return
  talking=duo&&programData.turns.findLast(mark=>t>=mark.at)?.speaker===programData.guest
  const name=box.querySelector('strong'),speaker=talking?programData.guest:'Dimas Frekuensi'
  if(name.textContent!==speaker)name.textContent=speaker
  const f=Math.max(0,Math.min(1,t/.4,(voice.duration-t)/.46))
  const scale=f*f*(3-2*f)
  const {left,bottom,width,height}=portrait.getBoundingClientRect()
  if(!width)return
  const dt=Math.min(.12,Math.max(0,t-previous))
  model.animate(dt,0)
  if(duo){
   guest.animate(dt,0)
   guest.root.position.x=.69
   guest.root.rotation.y=-.24+.06*Math.sin(t*1.6)
   guest.root.scale.setScalar(scale*(talking?1:.94))
   if(talking)model.head.rotation.x+=.06*Math.sin(4*t)
  }
  previous=t
  model.root.rotation.y=.22+.12*Math.sin(t*1.8)
  model.root.scale.setScalar(scale*(talking?.94:1))
  box.style.opacity=scale
  renderer.autoClear=false
  renderer.setViewport(left,innerHeight-bottom,width,height)
  renderer.clearDepth()
  renderer.render(scene,cam)
  renderer.setViewport(0,0,innerWidth,innerHeight)
  renderer.autoClear=true
 }
 return {display,hide,draw}
}
export function station(tracks,notify,panel,renderer,icon){
 const songs=tracks.filter(t=>t.file.startsWith('Track_'))
 const programs=[
  {file:'Welum-FM-01.mp3',button:'callDj',label:'Dimas · Sapaan · 00:41',levels:soloLevels},
  {file:'Dimas-Selamat-Datang-1.mp3',button:'callWelcome',label:'Dimas · Panduan Welakarta · 01:27',levels:welcomeLevels},
  {file:'Mikrofonnya-Sudah-Nyala-2.mp3',button:'callGuest',label:'Dimas & Bapak Negara · 00:39',guest:'Bapak Negara',turns:interview.starts.map((at,i)=>({at,speaker:i%2?'Dimas':'Bapak Negara'})),levels:interview.levels},
  {file:'Kurang-Siji-2.mp3',button:'callRara',label:'Dimas & Mbak Rara · Kurang Siji · 01:08',guest:'Mbak Rara',turns:raraTurns,levels:raraLevels}
 ].map(p=>({...p,src:tracks.find(t=>t.file===p.file)?.src})).filter(p=>p.src)
 const randomProgram=()=>programs[Math.floor(Math.random()*programs.length)]
 if(!songs.length||!programs.length)return ()=>{}
 const music=new Audio(),voice=new Audio()
 for(const [el,id] of [[music,'fmMusic'],[voice,'fmVoice']]){
  el.id=id;el.preload='none';el.volume=.82;document.body.append(el)
 }
 const dj=presenter(renderer,voice)
 let index=0,speaking=false,resume=false,currentProgram
 // airing: the spot on air, {ad, started, counted}; counted ends when the spot is muted while it plays.
 // inBreak: this presenter break was opened by the song count.
 let airing=null,inBreak=false
 const key='welum.fm.settings'
 let auto=true,completed=0
 try{auto=JSON.parse(localStorage.getItem(key))?.auto!==false}catch{}
 function debugStatus(){
  if(!$('fmCount'))return
  $('fmCount').textContent=auto?completed+' / 3 lagu selesai · Jeda setelah '+(3-completed)+' lagu lagi':'Jeda otomatis mati'
  $('skipDj').hidden=!speaking
 }
 const active=()=>speaking?voice:music
 const audible=()=>!voice.muted&&voice.volume>0
 function showSpot(){
  const left=Math.ceil(voice.duration-voice.currentTime)
  $('radio').classList.toggle('spot',!!airing)
  $('fmTicker').textContent=!airing?'99.9 Welum FM':left>=0?'Iklan '+left+' detik':'Iklan'
  const heard=!!airing?.started&&!voice.paused&&audible()
  if(heard&&$('adSpot').hidden)$('adSpot').querySelector('b').textContent=airing.ad.brand
  $('adSpot').hidden=!heard
 }
 function show(){
  const a=active()
  for(const [id,image,label] of [['listen',a.paused?'play':'pause',a.paused?'Putar radio':'Jeda radio'],['mute',a.muted?'muted':'sound',a.muted?'Aktifkan suara':'Bisukan radio']]){
   $(id).innerHTML=icon(image);$(id).title=label;$(id).setAttribute('aria-label',label)
  }
  $('radio').classList.toggle('playing',!a.paused)
  $('mute').setAttribute('aria-pressed',a.muted)
  showSpot()
  debugStatus()
 }
 const gestures=['pointerdown','keydown','touchend','click']
 function unlock(e){
  if(!e.isTrusted||e.target.closest?.('#listen')||e.type==='pointerdown'&&e.pointerType==='touch')return
  play(active())
 }
 function play(a){
  for(const type of gestures)document.removeEventListener(type,unlock,true)
  a.play().catch(err=>{
   if(err.name==='AbortError'||a!==active())return
   if(err.name==='NotAllowedError'){
    for(const type of gestures)document.addEventListener(type,unlock,true)
    show();return
   }
   if(!airing)notify('Siaran belum bisa diputar. Coba lagi.')
   if(a===voice&&speaking)finish()
   show()
  })
 }
 function finish(){
  if(!speaking)return
  speaking=false;airing=null;inBreak=false;dj.hide();voice.pause()
  if(resume)play(music)
  show()
 }
 function speak(shouldResume,program,ad){
  currentProgram=program;airing=ad?{ad}:null;inBreak=false
  resume=shouldResume;music.pause();voice.pause();dj.hide()
  speaking=true
  voice.src=program.src
  play(voice);show()
 }
 music.src=songs[0].src
 music.onended=()=>{
  if(speaking)return
  index=(index+1)%songs.length
  music.src=songs[index].src
  if(auto&&++completed===3){
   completed=0
   speak(true,randomProgram())
   inBreak=true
  }else play(music)
  show()
 }
 voice.onended=()=>{
  if(airing?.counted)sponsor.count(airing.ad.id,'completed')
  const ad=inBreak&&sponsor.spot
  if(ad)speak(resume,{src:ad.file},ad)
  else finish()
 }
 const checkHeard=()=>{if(airing?.started&&!voice.paused&&!audible())airing.counted=false}
 voice.onvolumechange=checkHeard
 voice.onplaying=()=>{
  if(!speaking||voice.paused)return
  if(!airing){dj.display(currentProgram);return}
  if(!airing.started){
   airing.started=true
   airing.counted=sponsor.count(airing.ad.id,audible()?'played':'muted')&&audible()
  }
  checkHeard()
  showSpot()
 }
 voice.ontimeupdate=()=>{if(airing)showSpot()}
 for(const a of [voice,music]){
  a.onplay=show
  a.onpause=()=>{if(a===voice&&voice.paused)dj.hide();show()}

 }
 $('listen').onclick=()=>active().paused?play(active()):active().pause()
 $('mute').onclick=()=>{music.muted=voice.muted=!music.muted;show()}
 $('fmDebug').onclick=()=>{
  panel('<section id="fmPanel"><small>99.9 WELUM FM</small><h2>Debug radio</h2>'+
   '<label><input id="autoDj" type="checkbox" '+(auto?'checked':'')+'> Siaran acak setiap 3 lagu</label>'+
   '<p id="fmCount"></p><h3>Uji siaran</h3>'+
   programs.map(p=>'<button id="'+p.button+'">'+p.label+'</button>').join('')+
   '<button id="randomDj">Putar siaran acak</button><button id="skipDj">Akhiri siaran</button>'+
   '<p>Uji manual tidak mengubah hitungan lagu.</p></section>')
  debugStatus()
  $('autoDj').onchange=()=>{
   auto=$('autoDj').checked
   completed=0
   debugStatus()
   try{localStorage.setItem(key,JSON.stringify({auto}))}catch{}
  }
  function test(program){
   $('popup').close()
   speak(speaking?resume:!music.paused,program)
  }
  for(const p of programs)$(p.button).onclick=()=>test(p)
  $('randomDj').onclick=()=>test(randomProgram())
  $('skipDj').onclick=()=>{$('popup').close();finish()}
 }
 play(music);show()
 return dj.draw
}
