// Keep the initial button for the entire gesture. Pointer moves normally carry button = -1.
export function bindCamera(canvas,{start,pan,rotate,zoom,tap}){
 const pointers=new Map()
 function gap(){
  const [a,b]=pointers.values()
  return Math.hypot(a.x-b.x,a.y-b.y)
 }
 canvas.oncontextmenu=e=>e.preventDefault()
 canvas.onpointerdown=e=>{
  if(e.button!==0&&e.button!==2)return
  canvas.setPointerCapture(e.pointerId)
  if(!pointers.size)start()
  for(const p of pointers.values())p.tap=false
  pointers.set(e.pointerId,{tap:!pointers.size&&e.button===0,x0:e.clientX,y0:e.clientY,x:e.clientX,y:e.clientY,orbit:e.pointerType==='touch'||e.button===2})
 }
 canvas.onpointermove=e=>{
  const p=pointers.get(e.pointerId)
  if(!p)return
  if(Math.hypot(e.clientX-p.x0,e.clientY-p.y0)>5)p.tap=false
  const before=pointers.size===2?gap():0
  const dx=e.clientX-p.x,dy=e.clientY-p.y
  p.x=e.clientX;p.y=e.clientY
  if(pointers.size===2){
   const after=gap()
   if(before>1&&after>1)zoom(before/after)
  }else if(pointers.size===1&&(dx||dy)){
   if(p.orbit)rotate(dx,dy)
   else pan(dx,dy)
  }
 }
 canvas.onpointerup=e=>{
  const p=pointers.get(e.pointerId)
  pointers.delete(e.pointerId)
  if(p?.tap&&Math.hypot(e.clientX-p.x0,e.clientY-p.y0)<=5)tap?.(e.clientX,e.clientY)
 }
 canvas.onpointercancel=canvas.onlostpointercapture=e=>pointers.delete(e.pointerId)
}
