import * as T from 'three'
export {T}
export const PI=Math.PI, tau=PI*2, sin=Math.sin,cos=Math.cos, teal=0x117975, dark=0x173c41, red=0xdf5133, cream=0xffedc7, gold=0xffb629, brown=0x784632, pane=0x286071
export const world=new T.Scene(), geo=new Map(), moving=[],shapes=[]
let seed=371
export function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
export function pick(arr){return arr[Math.floor(rnd()*arr.length)]}
export function group(g,x=0,y=0,z=0,ry=0){
 const a=new T.Object3D();a.position.set(x,y,z);a.rotation.y=ry;g.add(a);return a
}
export const town=group(world)
function shape(g,key,fn,c,x,y,z,w,h,d){
 const a=group(g,x,y,z);a.scale.set(w,h,d)
 if(!geo.has(key))geo.set(key,fn())
 shapes.push({a,key,c});return a
}
export function box(g,c,x,y,z,w,h,d){return shape(g,'b',()=>new T.BoxGeometry(),c,x,y,z,w,h,d)}
export function ball(g,c,x,y,z,w,h=w,d=w){return shape(g,'s',()=>new T.DodecahedronGeometry(.5),c,x,y,z,w,h,d)}
export function tube(g,c,x,y,z,r,h,top=1,n=10){return shape(g,'c'+top+'_'+n,()=>new T.CylinderGeometry(top,1,1,n),c,x,y,z,r,h,r)}
export function beam(g,c,a,b,r){
 const v=new T.Vector3(...a),w=new T.Vector3(...b),l=v.distanceTo(w)
 const m=tube(g,c,...v.clone().lerp(w,.5).toArray(),r,l,1,6)
 m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),w.sub(v).normalize());return m
}
export function roof(g,x,y,z,w,h,d,c=red){
 const r=group(g,x,y,z)
 box(r,0x8a4027,0,-.08,0,w,.16,d)
 const a=w/2,b=d/2,u=(w-d*.8)/2
 const vertices=[-a,0,b,a,0,b,a,0,-b,-a,0,-b,-u,h,0,u,h,0]
 shape(r,'roof'+[w,h,d].join('_'),()=>{
  let q=new T.BufferGeometry()
  q.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  q.setIndex([0,1,5,0,5,4,1,2,5,2,3,4,2,4,5,3,0,4])
  q=q.toNonIndexed();q.computeVertexNormals();return q
 },c,0,0,0,1,1,1)
 for(let i=0;i<8;i++){
  const f=i/8,t=a-(a-u)*f
  for (let k of [-1,1]){
   box(r,c,0,f*h,k*b*(1-f),t*2,.048,.05)
   box(r,c,k*t,f*h,0,.05,.048,(1-f)*d)
  }
 }
 for(let i=-Math.floor(a*3);i<=Math.floor(a*3);i++){
  const l=Math.min(1,(a-Math.abs(i/3))/(a-u))
  if(l>.04)for(const k of [-1,1])beam(r,c,[i/3,0,k*b],[i/3,h*l,k*b*(1-l)],.024)
 }
 box(r,0xf08a50,0,h,0,w-d*.80,.13,.22)
 for(const j of [-1,1]) for(const k of [-1,1])beam(r,0xf28853,[w*j*.5,0,d*k*.5],[j*u,h,0],.075)
}
export function label(g,s,bg,fg,x,y,z,w,h,ry=0){
 const a=document.createElement('canvas');a.width=768;a.height=Math.max(72,Math.round(a.width*h/w))
 const ctx=a.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,a.width,a.height);ctx.textAlign='center';ctx.textBaseline='middle'
 ctx.font='700 '+Math.round(a.height*.72)+'px Welum, sans-serif';ctx.fillStyle=fg;ctx.fillText(s,384,a.height*.505,712)
 const map=new T.CanvasTexture(a);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
 g.add(m);m.position.set(x,y,z);m.rotation.y=ry;return m
}
export const lit=new T.MeshBasicMaterial({color:0xffefb0}), shade=new T.MeshBasicMaterial({color:0x402825,opacity:.18,transparent:true,depthWrite:false})
export const glass=new T.MeshLambertMaterial({color:pane,emissive:0x000000})
export const mat=new T.MeshLambertMaterial({flatShading:true})
export function batch(start=0){
 world.updateMatrixWorld(true)
 const dict=new Map()
 for(const s of shapes.slice(start)){
   let p=s.a;while(p.parent!==world)p=p.parent
   s.dynamic=p!==town
   let k=s.key+(s.c===-1?'light':s.c===-2?'shadow':s.c===-3?'glass':'std')+s.dynamic
   if(!dict.has(k))dict.set(k,[])
   dict.get(k).push(s)
 }
 for(const list of dict.values()){
   const {key,c,dynamic}=list[0]
   const m=new T.InstancedMesh(geo.get(key),c===-1?lit:c===-2?shade:c===-3?glass:mat,list.length)
   m.castShadow=c>=0&&!dynamic;m.receiveShadow=c>=0
   if(dynamic){m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);moving.push([m,list])}
   list.forEach(({a,c},i)=>{m.setMatrixAt(i,a.matrixWorld);if(c>=0)m.setColorAt(i,new T.Color(c))})
   world.add(m)
 }
 town.traverse(a=>{a.matrixAutoUpdate=false;a.matrixWorldAutoUpdate=false})
}
export function sync(){
 for(const [m,items] of moving){
 items.forEach(({a},i)=>m.setMatrixAt(i,a.matrixWorld));m.instanceMatrix.needsUpdate=true
 }
}
export const blockers=[]
export function wall(x,z,w,d){blockers.push([x,z,w/2,d/2])}
export function open(x,z){
 if(Math.abs(x)>93||Math.abs(z)>66)return false
 if(Math.abs(x-14.5)<3.14&&Math.abs(z)<72&&Math.abs(z-7.3)>5.14&&Math.abs(z+15)>1.25&&Math.abs(z-21)>1.48)return false
 if(Math.abs(z+5.66)<1.48&&Math.abs(x+33)>3.9&&Math.abs(x-46)>2.8)return false
 return  !blockers.some(([a,b,r,s])=>Math.abs(x-a)<r+.26&&Math.abs(z-b)<s+.26)
}
