import {salonHair,headwear} from './boutique.js'
import * as T from 'three'
const pi=Math.PI, tau=2*pi
const normal=new T.MeshLambertMaterial({vertexColors:true})
const white='#fff3d7'
const tone=(c,m)=>new T.Color(c).multiplyScalar(m)
const pairs=[-1,1]
// Paint the features onto the head UVs so they follow the cheeks and turn in profile.
export function piece(parent){
 const pos=[],rgb=[],indices=[],normals=[]
 function add(geo,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
 const m=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(w,h,d))
 const col=new T.Color(c),v=new T.Vector3(),attr=geo.attributes.position
 // Keep shared vertices and smooth normals, including the seam around each sleeve.
 if(!geo.attributes.normal)geo.computeVertexNormals()
 const nm=new T.Matrix3().getNormalMatrix(m),base=pos.length/3
 const index=geo.index?.array
 for(let i=0;i<(index?.length??attr.count);i++)indices.push(base+(index?index[i]:i))
 for(let i=0;i<attr.count;i++){
  v.fromBufferAttribute(attr,i).applyMatrix4(m)
  pos.push(v.x,v.y,v.z);rgb.push(col.r,col.g,col.b)
  v.fromBufferAttribute(geo.attributes.normal,i).applyNormalMatrix(nm)
  normals.push(v.x,v.y,v.z)
 }
 geo.dispose()
 }
 function ell(c,x,y,z,w,h,d,rz=0,rx=0,ry=0){add(new T.SphereGeometry(.5,9,6),c,x,y,z,w,h,d,rx,ry,rz)}
 function box(c,x,y,z,w,h,d,rz=0,rx=0,ry=0){add(new T.BoxGeometry(),c,x,y,z,w,h,d,rx,ry,rz)}
 function cone(c,x,y,z,w,h,d,t=1,rz=0){add(new T.CylinderGeometry(t*.5,.5,1,10),c,x,y,z,w,h,d,0,0,rz)}
 function done(){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(indices);g.setAttribute('normal',new T.Int16BufferAttribute(normals.map(v=>Math.round(v*32767)),3,true))
 parent.add(new T.Mesh(g,normal))
 return g
 }
 return {ell,box,cone,done,add}
}
export function hairMesh(H,p,c,cloth){
 const scarf=p.hair===6, short=p.hair===5, cap=p.hat>0
 const volume=scarf?1.17:short?1.11:1.1
 const darkHair=tone(c,.69)
 // Variable hairline above forehead, lower at ears and nape.
 const positions=[],indices=[]
 for(let j=0;j<=7;j++)for(let i=0;i<=24;i++){
 const a=i*tau/24-pi, f=Math.min(1,Math.max(0,(Math.abs(a)-.78)/.62))
 const angle=(1.17+f*(scarf?1.6:short?.85:.91))*j/7
 const r=Math.sin(angle)*volume*(scarf?1:1-.178*Math.max(0,j-6))
 positions.push(.395*r*Math.sin(a),.02+Math.cos(angle)*(cap?.396:short?.405:.438),-.018+.382*r*Math.cos(a))
 const n=j*25+i
 if(j&&i)indices.push(n-26,n-1,n,n-26,n,n-25)
 }
 const hair=new T.BufferGeometry()
 hair.setAttribute('position',new T.Float32BufferAttribute(positions,3));hair.setIndex(indices)
 H.add(hair,c,0,0,0,1,1,1)
 if(scarf){
 for(const k of pairs){
 H.ell(c,k*.348,-.133,.023,.222,.69,.513,k*.12)
 H.ell(tone(c,1.12),k*.19,.232,.256,.484,.17,.209,-k*.36)
 }
 H.ell(c,0,-.282,-.16,.81,.48,.47)
 H.ell(c,0,-.349,.03,.735,.187,.636,-.14)
 H.ell(0xfeca4c,-.252,-.328,.285,.052,.052,.039)
 }else{
 for(const k of pairs){
 if(!short)H.ell(darkHair,k*.332,.062,.126,.126,.322,.206,-k*.24)
 if([2,7].includes(p.hair))H.ell(c,k*.342,-.042,-.101,.24,.64,.493,k*.16)
 }
 if(cap){
 for(const k of pairs)H.ell(c,k*.225,.155,.206,.228,.142,.198,-k*.4)
 }else if(p.hair===0){
 H.ell(c,-.089,.251,.274,.599,.24,.248,.31)
 H.ell(tone(c,1.13),-.155,.186,.313,.43,.135,.171,.35)
 H.ell(c,.265,.229,.224,.283,.209,.219,-.69)
 }else if(p.hair===1||p.hair===4||p.hair===7){
 for(const k of pairs)H.ell(c,k*.19,.23,.249,.447,.226,.223,-k*.59)
 }else if(p.hair===2){
 H.ell(c,0,-.057,-.188,.85,.643,.527)
 for(let i=-3;i<=3;i++)H.ell(c,i*.095,.206+Math.abs(i)*.008,.301-i*i*.012,.167,.214,.169,-i*.108)
 }else if(p.hair===3){
 for(let i=0;i<11;i++){
 const a=tau*i/11;H.ell(i%2?c:tone(c,1.15),.341*Math.sin(a),.228+.021*Math.cos(5*a),.318*Math.cos(a),.255,.24,.242)
 }
 if(!cap)H.ell(c,0,.339,0,.685,.365,.612)
 }
 if(p.hair===4){
 H.ell(cloth,0,.368,-.18,.345,.128,.338)
 H.ell(c,0,.48,-.215,.459,.379,.425)
 }
 if(p.hair===7)for(const k of pairs){
 H.ell(cloth,k*.416,.012,-.18,.147,.149,.156)
 H.ell(c,k*.464,-.194,-.19,.245,.451,.227,k*.27)
 }
 }
 if(p.hair>=8)salonHair(H,p.hair,c,cloth,cap)
 hats(H,p,cloth)
}
export function hats(H,p,cloth){
 if(p.hat>=4)headwear(H,p.hat,cloth)
 if(p.hat===1){
 H.add(new T.SphereGeometry(.5,16,6,0,tau,0,pi/2),cloth,0,.264,-.024,.96,.543,.94)
 H.cone(cloth,0,.256,-.019,.961,.111,.946,.964)
 H.ell(cloth,0,.211,.345,.816,.081,.543,0,.094)
 H.ell(white,0,.337,.414,.118,.101,.053)
 H.ell(cloth,0,.539,-.03,.075,.036,.075)
 }else if(p.hat===2){
 H.cone('#211e2a',0,.363,-.025,.934,.292,.838,.914)
 H.cone('#493e4c',0,.256,-.025,.939,.032,.84)
 }else if(p.hat===3){
 H.ell(cloth,0,.348,-.024,1.006,.315,.94,.115)
 H.ell(white,-.243,.365,.368,.093,.093,.046)
 }
}
let cityFactory
export function useCityModels(factory){cityFactory=factory}
export function makeAvatar(p,signature){
 if(!cityFactory)throw new Error('Model warga belum dimuat')
 return cityFactory(p,signature)
}
