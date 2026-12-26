import {T,world} from './engine.js'
import {makeAvatar} from './avatar.js'
import {normalize} from './wardrobe.js'

const range=8,life=5000
const $=id=>document.getElementById(id)
function element(tag,cls,text){
 const node=document.createElement(tag)
 node.className=cls
 if(text!==undefined)node.textContent=text
 return node
}
function near(a,b){
 const p=a.g.position,q=b.g.position
 return !!a.riding===!!b.riding&&Math.hypot(p.x-q.x,p.z-q.z)<=range
}

export function localChat(folks,camera,current,walking,focusPlayer,room){
 const within=(a,b)=>room||near(a,b)
 const panel=$('nearChat'),toggle=$('chatToggle'),input=$('chatInput'),log=$('chatLog')
 const point=new T.Vector3(),tags=new Map(),history=[],peers=new Map()
 let owner=current(),lastList='',lastPing=-Infinity,serial=0
 const id=crypto.randomUUID?.()??crypto.getRandomValues(new Uint32Array(4)).join('-'),channel=name=>new BroadcastChannel('welum.chat.v1.'+(room?room.id+'.':'')+name)
 let lobby,inbox
 function open(){
  focusPlayer()
  panel.hidden=false;toggle.hidden=true
  input.focus({preventScroll:true})
  toggle.classList.remove('unread')
  drawLog()
 }
 function close(){
  input.blur();panel.hidden=true;toggle.hidden=false
 }
 toggle.onclick=open
 $('chatClose').onclick=close
 function record(from,text,table){
  const now=performance.now()
  const listeners=new Set(folks.filter(p=>within(p,from)))
  history.push({from,text,table,visit:room?.visit,now,listeners,seq:++serial})
  if(history.length>40)history.shift()
  if(from!==current()&&panel.hidden)toggle.classList.add('unread')
 }
 function visible(m){
  return (!m.table||m.visit===room?.visit&&m.table===room?.table)&&m.listeners.has(current())&&within(current(),m.from)&&(!m.from.peer||peers.get(m.from.peer)===m.from)
 }
 function drawLog(){
  if(panel.hidden)return
  const items=history.filter(visible)
  const key=current().id+'-'+items.map(m=>m.seq).join(',')
  if(key===lastList)return
  lastList=key
  log.replaceChildren()
  if(!items.length)log.append(element('p','chatEmpty',room?'Belum ada pesan di kafe.':'Belum ada pesan di dekatmu.'))
  for(const {from,text,table} of items){
   const line=element('div',from===current()?'mine':'')
   line.append(element('b','',(table?'Privat · ':'')+(from===current()?'Kamu':from.name)),document.createTextNode(text))
   log.append(line)
  }
  log.scrollTop=log.scrollHeight
 }
 $('chatForm').onsubmit=e=>{
  e.preventDefault()
  const text=input.value.trim().slice(0,120)
  if(!text||!walking())return
  const table=room?.private?room.table:null
  if(room?.private&&!table)return
  record(current(),text,table)
  for(const peer of peers.values())if(within(current(),peer)&&!current().riding&&(!table||peer.table===table)){
   const out=channel(peer.peer)
   out.postMessage({...snapshot(),text,privateTable:table,targetVisit:table?peer.visit:null})
   out.close()
  }
  input.value='';drawLog();input.blur()
 }
 function key(e){
  if(e.target===input){
   if(e.key==='Escape'){e.preventDefault();close()}
   return true
  }
  if(e.key==='Escape'&&!panel.hidden){close();return true}
  if(e.key==='Enter'&&!e.repeat&&!e.isComposing){
   e.preventDefault();open();return true
  }
  return false
 }
 // Other tabs on the same origin exchange positions. Send text only to
 // nearby recipients, and check distance again on receipt.
 function snapshot(){
  const p=current(),{x,z}=p.g.position
  return {id,index:p.id,x,z,yaw:p.g.rotation.y,look:p.look,...room?.snapshot()}
 }
 function remove(peer){
  peer.model.dispose();peers.delete(peer.peer)
  for(let i=history.length-1;i>=0;i--)if(history[i].from===peer)history.splice(i,1)
 }
 function receive(d,message){
  if(!d||d.id===id||typeof d.id!=='string'||!Number.isInteger(d.index)||(!room&&!folks[d.index]))return
  if(message&&d.privateTable&&(!room||d.privateTable!==room.table||d.targetVisit!==room.visit||d.table!==room.table))return
  let p=peers.get(d.id)
  if(!walking()||current().riding||d.gone||![d.x,d.z,d.yaw].every(Number.isFinite)||
   !room&&Math.hypot(current().g.position.x-d.x,current().g.position.z-d.z)>range){
   if(p)remove(p)
   return
  }
  const look=room?room.look(d.look,d.index):normalize(d.look,d.index),style=JSON.stringify(look)
  if(p&&p.id!==d.index){remove(p);p=null}
  if(!p){
   if(peers.size>=12)return
   p={peer:d.id,id:d.index,name:room?String(d.name).slice(0,30):folks[d.index].name}
   peers.set(d.id,p)
  }
  if(p.style!==style){
   p.model?.dispose()
   p.model=makeAvatar(look);p.g=p.model.root;world.add(p.g);p.style=style
  }
  p.g.position.set(d.x,.103,d.z);p.g.rotation.y=d.yaw
  room?.receive(p,d)
  p.seen=performance.now()
  if(message&&typeof d.text==='string'&&d.text.trim())record(p,d.text.trim().slice(0,120),d.privateTable)
 }
 try{
  lobby=channel('positions');inbox=channel(id)
  lobby.onmessage=e=>receive(e.data,false)
  inbox.onmessage=e=>receive(e.data,true)
 }catch{lobby?.close();lobby=null}
 let present=false
 function leave(){
  if(present)lobby?.postMessage({...snapshot(),gone:true})
  present=false
  for(const p of peers.values())remove(p)
 }
 window.addEventListener('pagehide',leave)
 function tag(p,msg,now,placed){
  let t=tags.get(p)
  if(!t){
   const root=element('div','nameTag'),badge=element('span','nameBadge',p.name)
   root.append(badge);document.body.append(root)
   t={root,badge};tags.set(p,t)
  }
  t.root.classList.toggle('self',p===current())
  if(t.msg!==msg){
   t.bubble?.remove();t.msg=msg
   if(msg){
    t.bubble=element('div','speech',(msg.table?'🔒 ':'')+msg.text)
    t.bubble.style.animationDelay=-(now-msg.now)+'ms'
    t.root.prepend(t.bubble)
    t.width=t.bubble.offsetWidth;t.height=t.bubble.offsetHeight
   }
  }
  point.copy(p.g.position)
  point.y+=p.riding?p.model.height*.54+.06:p.model.height+.16
  point.project(camera)
  const x=(point.x+1)*innerWidth/2,y=(1-point.y)*innerHeight/2
  t.root.hidden=Math.abs(point.x)>1||Math.abs(point.y)>1
  t.root.style.left=x+'px';t.root.style.top=y+'px'
  if(msg){
   const pad=t.width/2+6
   const center=Math.max(pad,Math.min(innerWidth-pad,x))
   let bottom=y-35
   for(const r of placed)if(Math.abs(center-r.x)<pad+r.pad&&bottom>r.top&&bottom-t.height<r.bottom)bottom=r.top-10
   placed.push({x:center,pad,top:bottom-t.height,bottom})
   t.bubble.style.left=(center-x)+'px'
   t.bubble.style.top=Math.max(6+t.height-y+35,bottom-y+35)+'px'
  }
 }
 function update(dt){
  const now=performance.now(),me=current(),active=walking()
  if(me!==owner||!active&&!panel.hidden){
   close();input.value='';toggle.classList.remove('unread');owner=me
  }
  if(!active||me.riding){if(present||peers.size)leave()}
  else if(lobby&&now-lastPing>250){
   lobby.postMessage(snapshot());lastPing=now;present=true
  }
  const show=new Map()
  for(const p of peers.values()){
   if(now-p.seen>4000||!within(me,p)){remove(p);continue}
   p.model.animate(dt,0);room?.animate(p);show.set(p,undefined)
  }
  if(active){
   show.set(me,undefined)
   for(const m of history)if(now-m.now<life&&visible(m))show.set(m.from,m)
  }
  for(const [p,t] of tags)if(!show.has(p)){t.root.remove();tags.delete(p)}
  const placed=[]
  for(const [p,m] of show)tag(p,m,now,placed)
  drawLog()
 }
 return {update,key,peers,open,announce(){lobby?.postMessage(snapshot())}}
}
