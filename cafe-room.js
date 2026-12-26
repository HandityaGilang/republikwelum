import {town as g,group,box,tube,ball,beam,label,PI,cream,gold} from './engine.js'
const wood=0x955235,oak=0xe0a16a,iron=0x3a3330,green=0x246453,linen=0xffefd4
const B=(...a)=>box(g,...a)
function plant(x,y,z,s){
 const p=group(g,x,y,z);p.scale.setScalar(s)
 tube(p,0xb95736,0,.28,0,.32,.54,1.24,12)
 tube(p,linen,0,.51,0,.42,.1)
 for(let i=0;i<8;i++){
  const leaf=group(p,0,.52,0,i*2.4)
  const h=i%3*.17
  beam(leaf,green,[0,0,0],[.28,.74+h,0],.024)
  ball(leaf,[0x638d43,0x338162,0x94ad49][i%3],.31,.85+h,0,.45,.95,.24).rotation.z=-.46
 }
}
export function furnishCafe(site){
 const accent=site.color
 B(wood,0,-.18,0,15.8,.43,11.8)
 for(let i=0;i<26;i++)B([0xf3c592,0xeeb784,0xeebf8e,0xedbb89][i%4],0,.064,-5.625+i*.45,15.68,.06,.442)
 B(linen,0,2.17,-5.79,15.8,4.2,.2)
 B(accent,0,2.32,-5.64,7.6,3.92,.18)
 B(wood,0,4.32,-5.74,15.96,.15,.36)
 label(g,site.name,'#'+accent.toString(16),'#fff2da',0,3.44,-5.54,5.24,.82)
 label(g,'K O P I    /    T E H    /    S U S U','#'+accent.toString(16),'#ffe1ad',0,2.87,-5.53,3.54,.32)
 for(const k of [-1,1]){
  B(wood,k*7.8,.48,0,.22,.85,11.6)
  B(oak,k*7.8,.95,0,.27,.11,11.6)
  B(0x87c8c0,k*5.8,2.28,-5.65,3.44,3.42,.09)
  for(let i=0;i<4;i++)ball(g,[0xa1ca69,0x73a54b][i%2],k*(4.5+i*.8),1.49+.22*(i%3),-5.55,1.08,1.43,.17)
  for(let i=0;i<4;i++)B(wood,k*(4.1+i*1.13),2.26,-5.4,.09,3.48,.14)
  for(const y of [.54,2.97,3.96])B(wood,k*5.8,y,-5.36,3.54,.1,.14)
  B(oak,k*5.8,1,-5.27,3.63,.17,.56)
  for(let i=0;i<3;i++)plant(k*(4.62+i*1.13),1.08,-5.22,.45)
  plant(k*6.96,.1,-3.96,1.48)
  plant(k*7.07,.1,4.85,1.16)
  for(let i=0;i<2;i++){
   const x=k*(1.54+i*1.7)
   tube(g,iron,x,3.96,-3.47,.026,1.27)
   tube(g,0xc97039,x,3.29,-3.47,.4,.36,.31,18)
   ball(g,-1,x,3.08,-3.47,.24)
  }
 }
 // Slatted counter, espresso machine, pastry vitrine and till
 B(wood,0,.63,-3.4,8.04,1.08,1.06)
 for(let i=-24;i<=24;i++)B(oak,i*.16,.64,-2.85,.108,1.01,.08)
 B(linen,0,1.23,-3.4,8.28,.17,1.32)
 B(accent,0,.73,-2.758,1.43,.68,.09)
 label(g,'BAR','#'+accent.toString(16),'#ffeed0',0,.74,-2.7,1.1,.49)
 B(iron,-2.76,1.67,-3.46,1.7,.68,.76)
 B(0x87969a,-2.76,1.83,-3.05,1.7,.24,.09)
 for(let i=0;i<5;i++){
  const x=-3.39+i*.31
  ball(g,i%2?gold:green,x,1.84,-2.99,.09)
  tube(g,cream,x,2.12,-3.43,.115,.21,1.18)
 }
 for(const y of [1.36,1.71,2.06]){
  B(wood,2.81,y,-3.35,1.92,.061,.8)
  if(y<2)for(let i=0;i<4;i++)ball(g,i%2?0xe8a244:0xad5632,2.15+i*.44,y+.146,-3.3,.41,.25,.37)
 }
 for(const k of [-1,1])B(iron,2.81+k*.92,1.7,-3.1,.04,.75,.04)
 B(iron,1.08,1.55,-3.31,.63,.48,.1).rotation.x=-.24
 plant(-1.45,1.32,-3.16,.42)
 const tables=[],seats=[]
 for(const [id,x,n,color] of [['A',-5.43,2,0xba5943],['B',-1.12,4,green],['C',4.32,6,0x3d6174]]){
  const z=1.18,w=n*.67+.29
  const table={id,x,z,n,w,seats:[]};tables.push(table)
  B(color,x,.106,z,w+1.12,.022,4.25)
  for(const k of [-1,1]){
   for(const offset of [1.91,1.99])B(cream,x,.12,z+k*offset,w+1,.008,.036)
   for(let j=0;j<n/2;j++){
    const sx=x+(j-(n/2-1)/2)*1.34,sz=z+k*1.22
    const seat={id:id+(seats.length%2)+'-'+j+'-'+k,table:id,x:sx,z:sz,yaw:k===1?PI:0,approach:{x:sx,z:z+k*2.21}}
    seats.push(seat);table.seats.push(seat)
    const chair=group(g,sx,0,sz,seat.yaw)
    for(const a of [-1,1])for(const b of [-1,1])box(chair,wood,a*.31,.35,b*.29,.083,.47,.09)
    box(chair,wood,0,.56,0,.86,.12,.83)
    box(chair,color,0,.65,0,.834,.114,.8)
    box(chair,wood,0,.94,-.39,.84,.67,.108)
    box(chair,oak,0,1.27,-.39,.88,.089,.145)
   }
   for(const side of [-1,1])B(wood,x+k*(w/2-.2),.63,z+side*.44,.12,1,.12)
  }
  B(wood,x,1.105,z,w,.12,1.35)
  B(oak,x,1.194,z,w+.04,.084,1.39)
  B(linen,x,1.246,z,.49,.012,1.37)
  plant(x,1.25,z,.35)
 }
 return {tables,seats}
}
