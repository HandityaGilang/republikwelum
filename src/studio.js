import {trackRenderer} from './scenes.js'
import {catalog} from './catalog.js'
import {stores,tryLook,exclusive,stock,blocksHat} from './shopping.js'
import * as T from 'three'
import {groups,options,colors,normalize,saveLook,loadLook,preset} from './wardrobe.js'
import {makeAvatar} from './avatar.js'
import {myLook,online,sendLook,starterLook} from './online.js'
const $=id=>document.getElementById(id)
const swatchNames={skin:['Porselen','Kuning langsat','Madu','Sawo matang','Karamel','Cokelat','Kopi'],tint:['Hitam','Cokelat tua','Kastanye','Keemasan','Abu perak','Burgundi','Biru tua','Ungu'],top:['Kunyit','Toska','Merah','Salem','Krem','Biru','Arang','Ungu','Hijau'],bottom:['Gelap','Denim','Cokelat','Khaki','Zaitun','Mawar','Laut','Putih'],extra:['Merah','Hijau','Emas','Kopi','Biru tua','Krem','Mawar','Langit']}
swatchNames.inner=swatchNames.top
// The saved look, with the shop items being worn on top: those last for the session and are never saved.
export function carry(look,worn){
 const next={...look}
 for(const key of Object.keys(stock))if(exclusive(key,worn[key]))next[key]=worn[key]
 return next
}
export function studio(onSave){
 const dialog=$('studio')
 dialog.innerHTML=`<div class="sHead"><div><small>REPUBLIK WELUM</small><h2>Studio warga</h2></div><button id="sCancel" aria-label="Batal" title="Batal">×</button></div>
 <div class="sGrid"><div class="sScene">
 <div id="portrait"></div><span id="sName"></span>
 <div class="sPreview"><button aria-label="Putar kiri" id="sL">↶</button><button id="sWalk" aria-pressed="false">Jalan</button><button id="sZoom">Detail wajah</button><button id="sR" aria-label="Putar kanan">↷</button></div>
 </div><div id="sRight"><div id="sTabs"></div><div id="sFields"></div></div></div>
 <div class="sFoot"><span id="shopInfo" role="status"></span><button id="sRandom">⤨ Acak</button><button id="sReset">Atur ulang</button><button id="sSave">Simpan avatar</button></div>`
 const wrap=$('portrait'),tabs=$('sTabs'),fields=$('sFields')
 let store=null,sections=groups,walking=false,citizen,draft,tab,renderer,stage,cam,model,yaw,tight,lastX,raf,prev,dirty
 function init(){
 renderer=trackRenderer(new T.WebGLRenderer({antialias:true,alpha:true}))
 renderer.setPixelRatio(Math.min(2,devicePixelRatio))
 const cv=renderer.domElement
 wrap.append(cv)
 cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);lastX=e.clientX}
 cv.onpointermove=e=>{if(cv.hasPointerCapture(e.pointerId)){yaw+=(e.clientX-lastX)*.019;lastX=e.clientX}}
 stage=new T.Scene();cam=new T.OrthographicCamera(-1,1,1,-1,.1,15)
 const sun=new T.DirectionalLight(0xfff0dd,1.79),rim=new T.DirectionalLight(0xffebd0,2.24)
 sun.position.set(-3,4,5);rim.position.set(3,3,-3)
 stage.add(sun,rim,new T.HemisphereLight(0xfffafa,0xffe2cf,1.79))
 for(const [y,r,h,color] of [[-.093,.747,.164,0x397974],[-.033,.767,.055,0xffc058],[-.01,.748,.045,0xfff4d3]]){
 const pedestal=new T.Mesh(new T.CylinderGeometry(r,r,h,48),new T.MeshLambertMaterial({color}))
 pedestal.position.y=y;stage.add(pedestal)
 }
 for(const r of [.26,.37,.51]){
 const shadow=new T.Mesh(new T.CircleGeometry(r,32),new T.MeshBasicMaterial({color:0x62361d,transparent:true,opacity:.1,depthWrite:false}))
 shadow.rotation.x=-Math.PI/2;shadow.position.y=.015+r*.001;stage.add(shadow)
 }
 new ResizeObserver(()=>{dirty=true}).observe(wrap)
 }
 function render(now){
 if(!dialog.open)return
 if(dirty){
 const w=wrap.clientWidth||300,h=wrap.clientHeight||340
 renderer.setSize(w,h,false)
 const scale=Math.max(tight?.695:1.44,(tight?.614:.804)*h/w)
 cam.top=scale;cam.bottom=-scale;cam.right=scale*w/h;cam.left=-cam.right
 const y=tight?model.head.parent.position.y+model.head.position.y+.047:1.073
 cam.position.set(0,y+(tight?.18:.88),5);cam.lookAt(0,y,0);cam.updateProjectionMatrix()
 dirty=false
 }
 model.root.rotation.y=yaw
 model.animate(Math.min(.04,(now-prev)/1000),walking?1.2:0,true)
 renderer.render(stage,cam);prev=now
 raf=requestAnimationFrame(render)
 }
 function rebuild(){
 model?.dispose();model=makeAvatar(store==='salon'&&draft.hair===citizen.look.hair?{...draft,hat:0}:draft);stage.add(model.root);dirty=true
 }
 function select(key,i){
  const input={...draft,[key]:i}
  if(store==='aksesori'&&key==='hat')input.hair=citizen.look.hair
  draft=tryLook(input,citizen.id,key)
  if(store==='salon'&&key==='hair')draft.hat=blocksHat(i)?0:citizen.look.hat
  rebuild()
  if(!store){
   showFields()
   fields.querySelector('[data-value="'+key+'-'+i+'"]')?.focus({preventScroll:true})
   return
  }
  if(key==='bag'){yaw=i===6?2.64:-.18;tight=false;$('sZoom').textContent='Detail wajah'}
  if(key==='hair')yaw=[8,12,15,16,17].includes(i)?.81:0
  const scroll=fields.scrollTop
  const needsRefresh=!stock[key]||key==='outfit'&&!!fields.querySelector('[data-value="inner-0"]')!==[13,14,15,19].includes(i)
  if(needsRefresh){showFields();fields.scrollTop=scroll}
  for(const b of fields.querySelectorAll('[data-item]')){
   const slot=b.dataset.item.split('-')[0]
   b.setAttribute('aria-pressed',String(b.dataset.item===slot+'-'+draft[slot]))
  }
  updatePrice()
 }
 function updatePrice(){
  const items=Object.keys(stock).filter(k=>draft[k]!==citizen.look[k]&&exclusive(k,draft[k]))
  const changed=Object.keys(draft).some(k=>draft[k]!==citizen.look[k])
  $('sSave').disabled=!changed
  $('sSave').textContent='Beli & pakai · 0'
  const conflict=store==='aksesori'&&draft.hair!==citizen.look.hair?'Rambut berganti':store==='salon'&&draft.hat!==citizen.look.hat?'Topi dilepas':''
  $('shopInfo').textContent=(conflict||(items.length?items.length+' pilihan':'Harga 0'))+' · Sesi ini saja'
 }
 function showFields(){
 fields.replaceChildren()
 for(const key of sections[tab]){
 if(store&&stock[key]){
  fields.append(catalog({renderer,stage,model,draft,citizen,store,key,select}))
  continue
 }
 if(key==='inner'&&![1,8,9,13,14,15,19].includes(draft.outfit))continue
 const row=document.createElement('div')
 row.className='sRow'
 const palette=colors[key],index=draft[key]
 const heading=key==='tint'&&draft.hair===6?'Warna hijab':options[key][0]
 row.innerHTML='<strong>'+heading+'</strong>'+(palette?'<span>'+swatchNames[key][index]+'</span>':'')
 const values=document.createElement('div');values.className=palette?'palette':'choices'
 for(const [i,name] of options[key].slice(1).entries()){
 const b=document.createElement('button')
 const s=palette?swatchNames[key][i]:name
 b.setAttribute('aria-pressed',index===i);b.setAttribute('aria-label',heading+' · '+s);b.title=s
 b.dataset.value=key+'-'+i
 if(palette)b.style.backgroundColor=name
 else b.textContent=name
 b.onclick=()=>select(key,i)
 values.append(b)
 }
 if(key==='hat'&&blocksHat(draft.hair)){
 values.replaceChildren('Pilih gaya rambut lain untuk memakai topi.');values.className='sHint'
 }
 row.append(values);fields.append(row)
 }
 }
 function change(k){
 tab=k
 for(const b of tabs.children)b.setAttribute('aria-pressed',b.textContent===k)
 tight=k==='Wajah'||k==='Rambut'||k==='Kepala'||k==='Kacamata';yaw=tight?0:-.18
 $('sZoom').textContent=tight?'Seluruh tubuh':'Detail wajah'
 dirty=true;showFields();fields.scrollTop=0
 }
 function buildTabs(){
 tabs.replaceChildren()
 for(const k of Object.keys(sections)){
 const b=document.createElement('button');b.textContent=k;b.onclick=()=>change(k);tabs.append(b)
 }
 }
 $('sL').onclick=()=>yaw-=Math.PI/4
 $('sR').onclick=()=>yaw+=Math.PI/4
 function walkPreview(active){
 walking=active
 $('sWalk').textContent=active?'Diam':'Jalan'
 $('sWalk').setAttribute('aria-pressed',String(active))
 if(active){tight=false;dirty=true;$('sZoom').textContent='Detail wajah'}
 }
 $('sWalk').onclick=()=>walkPreview(!walking)
 $('sZoom').onclick=()=>{tight=!tight;$('sZoom').textContent=tight?'Seluruh tubuh':'Detail wajah';dirty=true}
 $('sRandom').onclick=()=>{
 const p={}
 for(const k of Object.keys(options))p[k]=Math.floor(Math.random()*(options[k].length-1))
 draft=normalize(p,citizen.id);yaw=0;rebuild();showFields()
 }
 $('sReset').onclick=()=>{draft=store?{...citizen.look}:online?starterLook():preset(citizen.id);yaw=0;rebuild();showFields();if(store)updatePrice()}
 $('sSave').onclick=async()=>{
 const sent=draft
 let saved=false,worn=draft
 if(!store){
  const basic={...worn},previous=online?myLook():loadLook(citizen.id)
  for(const key of Object.keys(stock))if(exclusive(key,worn[key]))basic[key]=previous[key]
  if(online){
   $('sSave').disabled=true
   try{worn=carry(await sendLook(basic),worn);saved=true}catch{} // onSave says it was not saved.
   if(!dialog.open||draft!==sent){ // Closed, reopened, or changed further while saving.
    if(saved)citizen.apply(worn)
    if(!store)$('sSave').disabled=false
    return
   }
  }else saved=saveLook(citizen.id,basic)
 }
 citizen.apply(worn)
 dialog.close();onSave(citizen,saved,store,Object.keys(stock).some(k=>exclusive(k,worn[k])))
 }
 $('sCancel').onclick=()=>dialog.close()
 dialog.onclose=()=>{if(dialog.open)return;cancelAnimationFrame(raf);model?.dispose();model=null}
 return (p,shop=null,initialTab=null)=>{
 cancelAnimationFrame(raf)
 store=shop
 const info=stores[store]
 sections=info?.tabs||groups
 dialog.classList.toggle('shopping',!!store)
 dialog.style.setProperty('--shop',info?.color||'#126b62')
 dialog.querySelector('.sHead h2').textContent=info?.name||'Studio warga'
 dialog.querySelector('.sHead small').textContent=store?'WELAKARTA   /   KOLEKSI TOKO':'REPUBLIK WELUM'
 $('sSave').disabled=false;$('sSave').textContent='Simpan avatar'
 $('shopInfo').textContent=''
 buildTabs()
 citizen=p;draft={...citizen.look};$('sName').textContent=p.name
 walkPreview(false);dialog.showModal()
 if(!renderer)init()
 rebuild();change(initialTab||Object.keys(sections)[0]);if(store)updatePrice();prev=performance.now()
 raf=requestAnimationFrame(render)
 }
}
