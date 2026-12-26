import {T} from './engine.js'
import {makeAvatar} from './avatar.js'
import {first,stock,tryLook} from './shopping.js'

// Draw the catalog with the same renderer and avatar parts as the fitting room.
export function catalog({renderer,stage,model,draft,citizen,store,key,select}){
 const grid=document.createElement('div')
 grid.className='shopGrid'
 const isHead=['hat','hair','glasses'].includes(key)
 const order=stock[key].map((_,i)=>i)
 if(store==='batik'&&key==='outfit')order.sort((a,b)=>Number([6,7,10,11].includes(b))-Number([6,7,10,11].includes(a)))
 const cam=new T.OrthographicCamera(-1,1,1,-1,.1,15)
 const size=renderer.getSize(new T.Vector2())
 const zoom=renderer.getPixelRatio()
 renderer.setPixelRatio(1)
 renderer.setSize(216,144,false)
 stage.remove(model.root)
 try{
 for(const i of order){
  const id=first(key)+i
  const name=stock[key][i],button=document.createElement('button')
  button.dataset.item=key+'-'+id
  button.setAttribute('aria-pressed',String(draft[key]===id))
  button.setAttribute('aria-label',name+' · Harga 0')
  const canvas=document.createElement('canvas')
  canvas.width=216;canvas.height=144
  const look=tryLook({...draft,[key]:id},citizen.id,key)
  if(key==='hair')look.hat=0
  if(key==='outfit'||key==='leg')look.bag=0
  const sample=makeAvatar(look)
  stage.add(sample.root)
  sample.root.rotation.y=key==='bag'&&id===6?2.62:key==='hair'?[8,12,15,16,17].includes(id)?.89:.34:-.19
  sample.animate(.01,0,true)
  const waist=sample.head.parent.position.y
  const y=isHead?waist+sample.head.position.y+(key==='hat'?.176:.06):key==='leg'?waist*.66:waist+.241
  const half=isHead?.618:key==='leg'?.476:.526
  cam.top=half;cam.bottom=-half;cam.right=half*1.5;cam.left=-half*1.5
  cam.position.set(0,y+.46,5);cam.lookAt(0,y,0);cam.updateProjectionMatrix()
  renderer.render(stage,cam)
  canvas.getContext('2d').drawImage(renderer.domElement,0,0)
  sample.dispose()
  const title=document.createElement('span'),price=document.createElement('small')
  title.textContent=name;price.textContent='0'
  button.append(canvas,title,price)
  button.onclick=()=>select(key,id)
  grid.append(button)
 }
 }finally{
 stage.add(model.root);renderer.setPixelRatio(zoom);renderer.setSize(size.x,size.y,false)
 }
 return grid
}
