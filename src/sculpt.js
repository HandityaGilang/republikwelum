import * as T from 'three'

// The avatar mesh kit. Every part is a stack, a loft or a sheet of a few broad
// planes; see docs/avatar-style.md for the rules these shapes follow.
const pi=Math.PI,tau=2*pi
const crease=Math.cos(.66)
const paint=new T.MeshLambertMaterial({vertexColors:true})
export const tone=(c,m)=>new T.Color(c).multiplyScalar(m)
export const mix=(a,b,t)=>new T.Color(a).lerp(new T.Color(b),t)
export const pair=[-1,1]
const lerp=(a,b,t)=>a+(b-a)*t

// Rounded square with flat faces and bevelled corners. The angle is polar and
// starts at the front; p=2 is an ellipse, larger values are squarer.
export function ring(a,p=2.7){
 const s=Math.sin(a),c=Math.cos(a),r=(Math.abs(s)**p+Math.abs(c)**p)**(-1/p)
 return [s*r,c*r]
}
// Angle on that ring for a sideways position between -1 and 1.
export const across=(x,p=2.7)=>Math.atan2(x,(1-Math.min(.999,Math.abs(x))**p)**(1/p))

// Join rigid shapes by moving part, with one vertex colour per surface.
export function piece(parent){
 const pos=[],rgb=[],indices=[],normals=[]
 // Edges sharper than the crease angle stay hard, softer ones are smoothed.
 function mesh(points,faces,c,limit=crease){
  const col=new T.Color(c),ids=[],keys=new Map(),around=[],plane=[]
  points.forEach(([x,y,z],i)=>{
   const k=Math.round(x*5e3)+'/'+Math.round(y*5e3)+'/'+Math.round(z*5e3)
   if(!keys.has(k)){keys.set(k,around.length);around.push([])}
   ids[i]=keys.get(k)
  })
  for(let i=0;i<faces.length;i+=3){
   const [p,q,r]=[points[faces[i]],points[faces[i+1]],points[faces[i+2]]]
   const a=q[0]-p[0],b=q[1]-p[1],e=q[2]-p[2],f=r[0]-p[0],g=r[1]-p[1],h=r[2]-p[2]
   const n=[b*h-e*g,e*f-a*h,a*g-b*f],l=Math.hypot(...n)
   if(l<1e-9)continue
   const face={n,l,v:[faces[i],faces[i+1],faces[i+2]]}
   plane.push(face)
   for(const v of face.v)around[ids[v]].push(face)
  }
  const made=new Map()
  for(const {n,l,v} of plane)for(const i of v){
   let x=0,y=0,z=0
   for(const o of around[ids[i]])if((n[0]*o.n[0]+n[1]*o.n[1]+n[2]*o.n[2])>limit*l*o.l){x+=o.n[0];y+=o.n[1];z+=o.n[2]}
   const d=Math.hypot(x,y,z)||1
   const q=[x,y,z].map(u=>Math.round(u/d*32767)),k=ids[i]+'/'+q
   if(!made.has(k)){
    made.set(k,pos.length/3)
    pos.push(...points[i]);rgb.push(col.r,col.g,col.b);normals.push(...q)
   }
   indices.push(made.get(k))
  }
 }
 function add(geo,c,x=0,y=0,z=0,w=1,h=1,d=1,rx=0,ry=0,rz=0,limit){
  const m=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(w,h,d))
  const v=new T.Vector3(),attr=geo.attributes.position,points=[]
  for(let i=0;i<attr.count;i++)points.push(v.fromBufferAttribute(attr,i).applyMatrix4(m).toArray())
  mesh(points,geo.index?[...geo.index.array]:points.map((_,i)=>i),c,limit)
  geo.dispose()
 }
 function skin(rows,c,lids=[true,true]){
  const points=rows.flat(),faces=[],n=rows[0].length
  for(let j=1;j<rows.length;j++)for(let i=0;i<n;i++){
   const a=(j-1)*n+i,b=(j-1)*n+(i+1)%n
   faces.push(a,b,b+n,a,b+n,a+n)
  }
  for(const end of [0,1])if(lids[end]){
   const row=end?rows.at(-1):rows[0],o=end?(rows.length-1)*n:0
   points.push([0,1,2].map(k=>row.reduce((s,p)=>s+p[k],0)/n))
   for(let i=0;i<n;i++)end?faces.push(o+i,o+(i+1)%n,points.length-1):faces.push((i+1)%n,i,points.length-1)
  }
  mesh(points,faces,c)
 }
 // Level rings [y, half width, half depth, x, z, p], listed from the bottom up.
 function stack(c,rows,{n=12,p=2.7,turn=0,lids}={}){
  skin(rows.map(([y,w,d,x=0,z=0,q=p])=>Array.from({length:n},(_,i)=>{
   const [s,o]=ring(turn+i*tau/n,q);return [x+s*w,y,z+o*d]
  })),c,lids)
 }
 // Rings that follow a path of [x, y, z, half width, half depth].
 function loft(c,path,{n=6,p=2.2,turn=0,lids}={}){
  const side=new T.Vector3(),other=new T.Vector3(),t=new T.Vector3()
  skin(path.map(([x,y,z,w,d=w],j)=>{
   const a=path[Math.max(0,j-1)],b=path[Math.min(path.length-1,j+1)]
   t.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize()
   side.set(1,0,0).addScaledVector(t,-t.x)
   if(side.lengthSq()<.02)side.set(0,0,-1).addScaledVector(t,t.z)
   side.normalize();other.crossVectors(side,t)
   return Array.from({length:n},(_,i)=>{
    const [s,o]=ring(turn+i*tau/n,p)
    return [x+side.x*s*w+other.x*o*d,y+side.y*s*w+other.y*o*d,z+side.z*s*w+other.z*o*d]
   })
  }),c,lids)
 }
 // A thick patch from a grid of points. Its edges turn in towards the body.
 function sheet(c,grid,{thick=.02,back=false,inner=.7,from,limit}={}){
  const m=grid.length,n=grid[0].length,points=grid.flat(),faces=[]
  for(let j=1;j<m;j++)for(let i=1;i<n;i++){
   const a=(j-1)*n+i-1
   faces.push(a,a+1,a+n+1,a,a+n+1,a+n)
  }
  // Pole rows give empty triangles, so the direction comes from all of them.
  const centre=from??[0,points.reduce((s,p)=>s+p[1],0)/points.length,0]
  const facing=(p,q,r)=>{
   const u=q.map((v,k)=>v-p[k]),w=r.map((v,k)=>v-p[k])
   return [u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]]
  }
  const push=points.map(()=>[0,0,0]);let sign=0
  for(let i=0;i<faces.length;i+=3){
   const v=faces.slice(i,i+3),f=facing(...v.map(k=>points[k]))
   for(const k of v)f.forEach((x,q)=>{push[k][q]+=x})
   sign+=f.reduce((s,x,q)=>s+x*(points[v[0]][q]-centre[q]),0)
  }
  const out=Math.sign(sign)||1
  const under=points.map((p,i)=>{
   const l=Math.hypot(...push[i])||1
   return p.map((x,k)=>x-out*thick*push[i][k]/l)
  })
  const edge=[]
  for(let i=0;i<n;i++)edge.push(i)
  for(let j=1;j<m;j++)edge.push(j*n+n-1)
  for(let i=n-2;i>=0;i--)edge.push((m-1)*n+i)
  for(let j=m-2;j>0;j--)edge.push(j*n)
  const all=[...points,...under],o=points.length
  const closed=Math.hypot(...grid[1][0].map((x,k)=>x-grid[1][n-1][k]))<1e-6
  const rim=edge.flatMap((a,i)=>{
   const b=edge[(i+1)%edge.length]
   if(closed&&(a%n===b%n))return []
   return [a,a+o,b+o,a,b+o,b]
  })
  const flip=f=>{const r=[];for(let i=0;i<f.length;i+=3)r.push(f[i],f[i+2],f[i+1]);return r}
  mesh(all,out>0?[...faces,...rim]:flip([...faces,...rim]),c,limit)
  if(back)mesh(all,(out>0?flip(faces):faces).map(i=>i+o),tone(c,inner))
 }
 // Box with cut corners, for pockets, soles, packs and hardware.
 function block(c,x,y,z,w,h,d,{cut=.2,rx=0,ry=0,rz=0}={}){
  const e=cut*Math.min(w,h,d),a=w/2,b=d/2,rows=[]
  for(const [t,k] of [[-h/2,e],[-h/2+e,0],[h/2-e,0],[h/2,e]]){
   const u=a-k,v=b-k
   rows.push([[u-e,t,v],[u,t,v-e],[u,t,e-v],[u-e,t,-v],[e-u,t,-v],[-u,t,e-v],[-u,t,v-e],[e-u,t,v]])
  }
  const m=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(1,1,1)),q=new T.Vector3()
  skin(rows.map(r=>r.map(p=>q.set(...p).applyMatrix4(m).toArray())),c)
 }
 // Small round parts: buttons, studs, berries.
 function ell(c,x,y,z,w,h,d,rz=0,rx=0,ry=0){add(new T.IcosahedronGeometry(.5,1),c,x,y,z,w,h,d,rx,ry,rz)}
 function stud(c,x,y,z,size,deep,ry=0,rx=0,n=8){add(new T.CylinderGeometry(.42,.5,1,n),c,x,y,z,size,deep,size,pi/2+rx,0,-ry)}
 function box(c,x,y,z,w,h,d,rz=0,rx=0,ry=0){add(new T.BoxGeometry(),c,x,y,z,w,h,d,rx,ry,rz)}
 function cone(c,x,y,z,w,h,d,t=1,rz=0,n=12){add(new T.CylinderGeometry(t*.5,.5,1,n),c,x,y,z,w,h,d,0,0,rz)}
 function done(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(indices);g.setAttribute('normal',new T.Int16BufferAttribute(normals,3,true))
  parent.add(new T.Mesh(g,paint))
  return g
 }
 return {add,mesh,stack,loft,sheet,block,ell,stud,box,cone,done}
}

// Head outline from chin to crown: height, half width, squareness.
export const headDepth=.95
const heads=[
 [[-.345,.17,2.3],[-.326,.232,2.4],[-.268,.31,2.5],[-.175,.364,2.6],[-.05,.382,2.6],[.07,.382,2.6],[.175,.362,2.5],[.262,.306,2.4],[.322,.205,2.2],[.35,0,2]],
 [[-.372,.135,2.2],[-.35,.205,2.3],[-.282,.288,2.4],[-.175,.344,2.5],[-.05,.37,2.6],[.07,.378,2.6],[.175,.361,2.5],[.262,.306,2.4],[.322,.205,2.2],[.35,0,2]],
 [[-.342,.2,2.3],[-.32,.28,2.4],[-.255,.36,2.5],[-.165,.4,2.6],[-.05,.397,2.6],[.07,.384,2.6],[.175,.362,2.5],[.262,.306,2.4],[.322,.205,2.2],[.35,0,2]],
 [[-.35,.225,2.9],[-.332,.294,3],[-.262,.347,3],[-.17,.37,2.9],[-.05,.381,2.7],[.07,.382,2.6],[.175,.362,2.5],[.262,.306,2.4],[.322,.205,2.2],[.35,0,2]]
]
// Only the face changes shape. The back of the skull is shared, so all hair fits.
function skinAt(form,j,a){
 const [y0,r0,p0]=heads[0][j],[y,r,p]=heads[form][j],k=Math.min(1,Math.max(0,1.2+2*Math.cos(a)))
 const [s,c]=ring(a,lerp(p0,p,k)),w=lerp(r0,r,k);return [s*w,lerp(y0,y,k),c*w*headDepth]
}
// A point above the skin of one face shape, from its chin line upwards.
export function onFace(form,a,y,off=0){
 let j=1
 while(j<heads[form].length-2&&skinAt(form,j,a)[1]<y)j++
 const p=skinAt(form,j-1,a),q=skinAt(form,j,a),t=Math.max(0,(y-p[1])/(q[1]-p[1]))
 const run=Math.hypot(q[0],q[2])-Math.hypot(p[0],p[2]),rise=q[1]-p[1],l=Math.hypot(run,rise)
 const [x,h,z]=p.map((v,i)=>lerp(v,q[i],t)),d=Math.hypot(x,z)
 return [x+x/d*off*rise/l,h-off*run/l,z+z/d*off*rise/l]
}
export function faceShape(form){
 const n=28,rows=heads[form],pos=[],uv=[],idx=[]
 rows.forEach((_,j)=>{
  const line=Array.from({length:n+1},(_,i)=>skinAt(form,j,i*tau/n-pi))
  // Texture runs by distance from the nose, so paint is never stretched.
  const run=[0]
  for(let i=1;i<=n;i++)run[i]=run[i-1]+Math.hypot(line[i][0]-line[i-1][0],line[i][2]-line[i-1][2])
  line.forEach((q,i)=>{pos.push(...q);uv.push(.5+run[i]-run[n/2],(q[1]+.36)/.667)})
  for(let i=1;j&&i<=n;i++){const k=j*(n+1)+i;idx.push(k-n-2,k-n-1,k,k-n-2,k,k-1)}
 })
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals()
 const nm=geo.attributes.normal
 for(let j=0;j<rows.length;j++){
  const a=j*(n+1),b=a+n,v=new T.Vector3(nm.getX(a)+nm.getX(b),nm.getY(a)+nm.getY(b),nm.getZ(a)+nm.getZ(b)).normalize()
  nm.setXYZ(a,v.x,v.y,v.z);nm.setXYZ(b,v.x,v.y,v.z)
 }
 return geo
}
const line=heads[0],crown=line.at(-1)[0]
function outline(y){
 let j=1
 while(j<line.length-1&&line[j][0]<y)j++
 const a=line[j-1],b=line[j],t=Math.max(0,Math.min(1,(y-a[0])/(b[0]-a[0])))
 // Above the widest point the surface leans in; the offset follows its normal.
 const dr=b[1]-a[1],dy=b[0]-a[0],l=Math.hypot(dr,dy)
 return {r:lerp(a[1],b[1],t),p:lerp(a[2],b[2],t),nr:y>=crown?0:dy/l,ny:y>=crown?1:y>.07?-dr/l:0}
}
// A point above the scalp. Hanging cloth and hair ignore the narrowing jaw.
export function onHead(a,y,off=0,hang=1){
 const o=outline(y),r=y<0?lerp(o.r,.382,hang):o.r,p=y<0?2.6:o.p
 const [s,c]=ring(a,p),w=r+off*o.nr
 return [s*w,y+off*o.ny,c*(r*headDepth+off*o.nr)]
}
