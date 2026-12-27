import {cafes} from './cafe-sites.js'
// The starter option lists never include shop stock. IDs follow the starter
// range for each slot. Only equipped items live on the active citizen.
import {options,normalize} from './wardrobe.js'
import {T,shapes,geo,mat} from './engine.js'

export const stock={
 hair:['Pixie sapu','Bob Paris','Gelombang panjang','Cepol kembar','Mohawk','Kepang dua','Afro','Kuncir tinggi','Wolf cut','Pompadour','Poni hati','Kepang samping'],
 outfit:['Pelaut','Bomber','Rugbi','Rompi rajut','Kimono','Denim','Batik mega','Lurik','Tunik','Jaket trek','Batik bunga','Beskap'],
 leg:['Rok maxi','Jogger','Bermuda','Rok tenis'],
 hat:['Kupluk','Bucket','Fedora','Mahkota','Bando kucing','Headphone'],
 glasses:['Aviator','Retro','Bintang','Monokel'],
 bag:['Tas pinggang','Kamera','Ransel kelinci','Tas pos']
}
export const stores={
 salon:{name:'Salon Ayu',tabs:{Rambut:['hair','tint']},color:'#ac3d60'},
 baju:{name:'Toko Baju',tabs:{Atasan:['outfit','top','inner','fit'],Bawahan:['leg','bottom']},color:'#126b62'},
 batik:{name:'Batik Lurik',tabs:{Atasan:['outfit','top','inner','fit'],Bawahan:['leg','bottom']},color:'#995127'},
 aksesori:{name:'Aksesori',tabs:{Kepala:['hat','extra'],Kacamata:['glasses','extra'],Tas:['bag','extra']},color:'#74437b'}
}
export function first(key){return ({hair:8,outfit:10,leg:6})[key]??options[key].length-1}
export function exclusive(key,value){return !!stock[key]?.[value-first(key)]}
export const blocksHat=hair=>[4,6,7,11,12,14,15,17,20,21,22,23,24,25,27,28,29].includes(hair)
export function tryLook(look,id,changed){
 const next=normalize(look,id)
 if(changed==='leg'||changed==='outfit')next.ensemble=0
 for(const key of Object.keys(stock))if(exclusive(key,look[key]))next[key]=look[key]
 if(changed==='hat'&&next.hat&&blocksHat(next.hair))next.hair=0
 if(blocksHat(next.hair))next.hat=0
 return next
}

// Reuse the buildings' actual geometry for picking without adding draw calls.
export function shopPicker(canvas,camera){
 const doors=new Map()
 const parts=[],ray=new T.Raycaster(),pointer=new T.Vector2()
 for(const {a,key} of shapes){
  let node=a
  while(node&&!node.userData.store)node=node.parent
  if(!node)continue
  if(!doors.has(node.userData.store))doors.set(node.userData.store,new T.Vector3(0,1.32,2.64).applyMatrix4(node.matrixWorld))
  const mesh=new T.Mesh(geo.get(key),mat)
  mesh.matrixWorld.copy(a.matrixWorld)
  mesh.userData.store=node.userData.store
  parts.push(mesh)
 }
 function pick(x,y,fallback){
  const rect=canvas.getBoundingClientRect()
  pointer.set((x-rect.left)/rect.width*2-1,1-(y-rect.top)/rect.height*2)
  ray.near=camera.near;ray.far=camera.far
  ray.setFromCamera(pointer,camera)
  return ray.intersectObjects(parts,false)[0]?.object.userData.store??fallback?.(ray.ray)
 }
 return {pick,doors}
}

export function entranceArrows(camera,doors,activate){
 const markers=new Map(),point=new T.Vector3()
 function add(id,anchor,title){
  const el=document.createElement('button')
  el.className='entrance';el.dataset.door=id;el.title=title
  el.setAttribute('aria-label',title)
  el.innerHTML='<svg viewBox="0 0 36 36"><path d="M12 3H24V15H32L18 32 4 15H12Z" stroke="#153d39" stroke-width="3.3" stroke-linejoin="round" fill="currentColor"/><path d="M15 7H21" stroke="#fff8cb" stroke-width="3" stroke-linecap="round"/></svg>'
  el.onclick=()=>activate(id)
  document.body.append(el)
  markers.set(id,{el,anchor})
 }
 for(const [id,pos] of doors)add(id,pos,id.startsWith('work-')?'Kerja di sini':cafes.has(id)?'Masuk '+cafes.get(id).name:'Buka '+stores[id].name)
 return (home,hide,width)=>{
  if(home&&!markers.has('home')){
   const x=home.site.x+(home.kind?-.78:home.type===1?1.3:-1.15)
   add('home',new T.Vector3(x,1.36,home.site.z+(home.kind?3.65:2.97)),'Buka '+home.address)
  }
  for(const {el,anchor} of markers.values()){
   point.copy(anchor).project(camera)
   el.hidden=hide||Math.abs(point.x)>.97||Math.abs(point.y)>.96||Math.abs(point.z)>1
   if(el.hidden)continue
   el.style.left=(point.x+1)*innerWidth/2+'px'
   el.style.top=(1-point.y)*innerHeight/2+'px'
   el.style.setProperty('--arrow-size',Math.min(39,Math.max(23,innerWidth/width*.89))+'px')
  }
 }
}
