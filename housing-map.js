import {T} from './engine.js'
import {plots,buildings} from './housing.js'

export const sites=[...plots,...buildings]
export const occupancyKey='welum.occupied.v1'
export function addresses(site){
 if(!site.kind)return [site.name]
 const floors=site.kind==='Kos'?2:5
 return Array.from({length:floors*10},(_,i)=>site.name+' · '+(101+100*Math.floor(i/10)+i%10))
}
export function vacancies(site,taken){
 return addresses(site).filter(name=>!taken.has(name))
}
export function occupied(home){
 // Local occupancy snapshot excludes the current profile. Never release other residents' units.
 const list=JSON.parse(localStorage.getItem(occupancyKey)||'[]')
 if(!Array.isArray(list))throw Error('Invalid occupancy')
 const taken=new Set(list)
 if(home)taken.add(home.unit)
 for(const p of plots)if(p.built)taken.add(p.name)
 return taken
}
const zones=[
 ['Kavling Wetan',plots.slice(0,8),68.5,52,33,25],
 ['Griya Kulon',plots.slice(8),-61.5,42,33,19],
 ['Griya Wetan',buildings.slice(0,2),75.3,14.5,27,26],
 ['Taman Kali',buildings.slice(2),29.8,32.6,29,33]
]
export function housingMap(camera,focus,finish,select,getHome){
 const el=document.createElement('section')
 el.id='housingMap';el.hidden=true
 el.innerHTML='<div class="mapHeading card"><small>WELAKARTA · LEVEL 1</small><strong></strong><span></span></div><button class="card" id="exitSelection">× &nbsp; Batal</button><div id="sitePins"></div><div class="card" id="districts"></div>'
 document.body.append(el)
 const tabs=el.querySelector('#districts'),pins=el.querySelector('#sitePins')
 const point=new T.Vector3(),ray=new T.Raycaster()
 let active=-1,markers=[]
 function stop(){
  if(active<0)return
  for(const p of plots)if(p.badge)p.badge.visible=!p.built
  active=-1;el.hidden=true;document.body.classList.remove('findingHome')
  pins.replaceChildren();finish()
 }
 function choose(site){
  if(!site)return
  select(site)
 }
 function refresh(){
  if(active<0)return
  const home=getHome(),taken=occupied(home)
  for(const p of plots)if(p.badge)p.badge.visible=false
  el.querySelector('strong').textContent=home?'Pilih hunian baru':'Pilih tempat tinggal'
  el.querySelector('span').textContent=active<2?'Ketuk kavling kosong untuk memilih desain rumah.':'Ketuk gedung untuk memilih kamar atau unit kosong.'
  const [,list,x,z,width,height]=zones[active]
  const ratio=innerWidth/innerHeight
  focus({x,z,w:Math.max(width,height*ratio),pitch:active<2?1.05:1.01,yaw:-.075})
  for(const [i,tab] of [...tabs.children].entries()){
   const zone=zones[i],count=zone[1].reduce((n,s)=>n+vacancies(s,taken).length,0)
   tab.setAttribute('aria-pressed',i===active)
   tab.innerHTML='<b>'+zone[0]+'</b><small>'+(count?count+(i<2?' kavling':' slot'):'Penuh')+'</small>'
  }
  pins.replaceChildren()
  markers=list.map(site=>{
   const {x,z,name,kind}=site
   const n=vacancies(site,taken).length
   const button=document.createElement('button')
   button.dataset.site=name
   button.className=kind?'buildingPin':'plotPin'
   button.disabled=!n
   button.innerHTML='<b>'+name+'</b><small>'+(n?(kind?n+' / '+addresses(site).length+' kosong':'Kosong'):home?.unit===name?'Milikmu':kind?'Penuh':'Terisi')+'</small>'
   button.onclick=()=>choose(site)
   pins.append(button)
   const h=kind==='Apartemen'?15:kind?7:.5
   const dx=kind?5.15:3.17,dz=kind?3:3.6
   const box=new T.Box3(new T.Vector3(x-dx,0,z-dz),new T.Vector3(x+dx,h,z+dz))
   return {button,site,box,anchor:new T.Vector3(x,kind?h*.6:.4,z+(kind?2.7:0))}
  })
 }
 function start(index=0){
  document.getElementById('popup').close()
  active=index;el.hidden=false;document.body.classList.add('findingHome')
  refresh()
 }
 zones.forEach((zone,i)=>{
  const b=document.createElement('button')
  b.dataset.zone=i;b.onclick=()=>start(i);tabs.append(b)
 })
 el.querySelector('#exitSelection').onclick=stop
 window.addEventListener('resize',()=>{if(active>=0)requestAnimationFrame(refresh)})
 window.addEventListener('storage',e=>{if(e.key===occupancyKey)refresh()})
 return {start,stop,refresh,get active(){return active>=0},
  tap(x,y){
   ray.setFromCamera({x:2*x/innerWidth-1,y:1-2*y/innerHeight},camera)
   const hit=markers.find(m=>ray.ray.intersectsBox(m.box))
   if(hit&&!hit.button.disabled)choose(hit.site)
  },
  update(){
   if(active<0)return
   for(const {button,anchor} of markers){
    point.copy(anchor).project(camera)
    button.style.left=(1+point.x)*innerWidth/2+'px'
    button.style.top=(1-point.y)*innerHeight/2+'px'
   }
  }
 }
}
