import {coffeeShop} from './storefronts.js'
import {stops} from './transit.js'
import {T,town as G,world,group,box,ball,tube,beam,roof,label,wall,teal,dark,red,cream,gold,brown,PI,tau,cos,sin} from './engine.js'
import {bench,lamp,tree,palm,shrub,windowPane} from './town.js'
import {car} from './traffic.js'
const W=0xfff8df,navy=0x223b56,brick=0xaf4231,sand=0xe6bb8f
const B=(...args)=>box(G,...args)
function sign(g,text,x,y,z,w,h,bg='#135757',fg='#fff9dc'){
 box(g,W,x,y,z,w+.17,h+.16,.14)
 label(g,text,bg,fg,x,y,z+.078,w,h)
}
function base(x,z,w,d,c,h,west=false){
 const g=group(G,x,0,z,west?-PI/2:0)
 wall(x,z,west?d:w,west?w:d)
 box(g,c,0,h/2,0,w,h,d)
 box(g,W,0,h,0,w+.34,.2,d+.29)
 return g
}
function entrance(g,z,c){
 box(g,c,0,1.4,z,3.04,2.83,.22)
 for(const k of [-1,1]){
  box(g,-3,k*.64,1.24,z+.14,1.19,2.46,.1)
  box(g,W,k*.18,1.21,z+.23,.064,.66,.08)
 }
 box(g,c,0,2.88,z+.6,3.9,.18,1.71)
}
function flag(x,z){
 tube(G,W,x,2.91,z,.058,5.82);wall(x,z,.15,.15)
 for(const k of [0,1])for(let i=0;i<4;i++)B(k?red:W,x+.27+i*.51,4.8+k*.56+.05*sin(i*2),z+.1*sin(i),.53,.57,.09)
 ball(G,gold,x,5.88,z,.18)
}
function plaza(x,z,w,d){
 B(sand,x,.034,z,w,.093,d)
 for(const k of [-1,1]){
  const tx=x+k*(w/2-1.28)
  for(const a of [-1,1]){
   tree(tx,z+a*(d/2-1.82),1.06);wall(tx,z+a*(d/2-1.82),.51,.51)
  }
  bench(tx-k*2.76,z+d/2-1.35,PI)
  for(let j=0;j<5;j++)shrub(tx,z-1.4+j*.7)
 }
}
function school(){
 plaza(-66,-22,26,20)
 const g=base(-66,-27,20,5.5,0xffe1a3,4)
 roof(g,0,4.13,0,20.93,2.09,6.52,brick)
 box(g,brick,0,.54,0,20.09,1.08,5.58)
 for(let i=-4;i<=4;i++)if(i){
  windowPane(g,i*2.15,1.99,2.78,1.54,1.55)
  box(g,W,i*2.15,1.98,2.97,.08,1.46,.09)
  box(g,brick,i*2.15+1,1.6,3.58,.14,3.2,.14)
 }
 box(g,red,0,3.26,3.13,20.2,.21,1.82)
 entrance(g,2.8,brick)
 sign(g,'SD NEGERI WELAKARTA 01',0,3.99,3.58,10.45,1.13,'#a02c2a')
 const court=group(G,-66,0,-18.07)
 box(court,0x54937c,0,.089,0,12,.015,6.9)
 for(const k of [-1,1]){
  box(court,W,0,.101,k*3.25,11.6,.012,.08)
  box(court,W,k*5.76,.101,0,.08,.012,6.53)
  box(court,0xd98150,k*4.55,.101,0,2.29,.012,2.43)
  box(court,navy,k*5.91,1.48,0,.11,2.9,.11);wall(-66+k*5.91,-18.07,.16,.16)
  box(court,W,k*5.79,3,0,.14,1.01,1.69)
  tube(court,red,k*5.39,2.78,0,.31,.072,1,14)
 }
 box(court,W,0,.102,0,.09,.015,6.52)
 tube(court,W,0,.105,0,1.13,.013,1,28);tube(court,0x54937c,0,.117,0,1.04,.014,1,28)
 flag(-74,-21.67)
 for(const k of [-1,1]){
  B(cream,-66+k*6.85,.47,-12.37,9.3,.88,.36)
  wall(-66+k*6.85,-12.37,9.3,.36)
  for(let j=0;j<5;j++)B(brick,-66+k*(2.33+j*2.25),.76,-12.37,.38,1.46,.48)
 }
}
function hall(){
 B(sand,-19,.032,-22.4,19.4,.092,22.6)
 const g=base(-14,-22.5,21,6,W,6.7,true)
 for(const k of [-1,1]){
  for(let i=0;i<3;i++)for(let j=0;j<2;j++)
   windowPane(g,k*(4.74+i*1.96),1.8+j*3,3.03,1.35,1.78)
  for(let j=0;j<2;j++){
   const x=k*(1.97+j*1.31)
   tube(g,W,x,3.26,4.46,.34,6.15,1,12)
   tube(g,0xd4a567,x,.47,4.46,.46,.7)
   tube(g,gold,x,6.24,4.46,.49,.24)
   wall(-18.46,-22.5+x,.67,.67)
  }
  box(g,teal,k*7.32,3.32,3.12,6.72,.34,.53)
 }
 entrance(g,3.1,teal)
 roof(g,0,6.93,0,22.33,2.73,7.95,brick)
 box(g,teal,0,6.87,4.2,9.34,1.21,2.5)
 roof(g,0,7.61,3.6,10.2,2.18,4.51,red)
 sign(g,'BALAI KOTA WELAKARTA',0,6.92,5.94,8.92,1.12)
 tube(g,gold,0,5.01,3.26,.74,.2,1,8).rotation.x=PI/2
 tube(g,teal,0,5.01,3.4,.57,.15,1,8).rotation.x=PI/2
 label(g,'W','#146b62','#ffe298',0,5,3.49,.78,.77)
 for(const z of [-30,-15]){
  palm(-21,z);wall(-21,z,.33,.33)
  bench(-24,z)
  for(let i=-3;i<=3;i++)shrub(-24+i*.66,z-1)
 }
 flag(-24.6,-25.2)
 B(cream,-23,.091,-22.5,10,.024,3.76)
 for(const k of [-1,1])for(let i=0;i<4;i++)shrub(-26.6,-22.5+k*(3.42+i*.76))
}
function hospital(){
 plaza(-46,-23,16.5,20)
 const g=base(-46,-26,13,8,0xf7edda,4.12)
 const aqua=0x338e97,brass=0xe3b66e
 // Terraced patient wings with a curved glass lobby.
 for(const k of [-1,1]){
  const wing=group(g,k*3.64,4.18,-.53)
  const floors=k<0?4:3
  box(wing,W,0,1.43*floors,0,5.74,2.86*floors,6.88)
  for(let j=0;j<floors;j++){
   const y=j*2.86
   box(wing,-3,0,y+1.34,0,5.88,1.83,7.02)
   box(wing,W,0,y+2.64,0,6.19,.39,7.33)
   box(wing,brass,0,y+2.41,0,6.21,.085,7.35)
   for(let i=-2;i<=2;i++){
    box(wing,W,i*1.19,y+1.31,3.54,.09,2.09,.18)
    box(wing,W,k*2.95,y+1.31,i*1.38,.15,2.09,.08)
   }
   box(wing,aqua,k*2.16,y+1.36,3.6,.64,2.78,.29)
  }
  const top=floors*2.86
  box(wing,0x80ac68,0,top,0,5.62,.18,6.49)
  for(let j=-2;j<=2;j++)ball(wing,0x4b945d,j,top+.29,2.46,.92,.74,.72)
 }
 tube(g,-3,0,7.52,2.42,2.38,14.92,1,24)
 wall(-46,-21.91,4.4,1.36)
 for(let i=0;i<=4;i++)tube(g,W,0,4.31+i*2.67,2.42,2.56,.22,1,24)
 for(let j=-3;j<=3;j++)box(g,brass,2.38*sin(j*.32),8.7,2.42+2.38*cos(j*.32),.1,10.4,.14)
 tube(g,W,0,14,4.86,1.55,.28,1,24).rotation.x=PI/2
 for(const k of [-1,1])box(g,red,0,14,5.04,k<0?.74:2.18,k>0?.74:2.18,.15)
 // Rooftop landing pad and lit entrance canopy.
 tube(g,navy,3.69,13.02,-.67,3.17,.28,1,32)
 tube(g,gold,3.69,13.18,-.67,2.67,.06,1,32)
 tube(g,0x477274,3.69,13.23,-.67,2.47,.06,1,32)
 for(const k of [-1,1])box(g,W,3.69+k*.73,13.28,-.67,.41,.07,2.67)
 box(g,W,3.69,13.29,-.67,1.71,.07,.44)
 for(const k of [-1,1]){
  box(g,-3,k*4.47,1.95,4.06,3.55,2.78,.19)
  tube(g,brass,k*2.56,1.83,6,.14,3.55)
  wall(-46+k*2.56,-20,.25,.25)
 }
 entrance(g,4.86,teal)
 box(g,aqua,0,3.63,5.53,6.18,.37,2.47)
 sign(g,'RS WELUM',0,4.13,6.83,6.16,1.09)
 sign(g,'IGD',4.74,2.98,4.32,2.7,.93,'#b32131')
 B(0x69767c,-44.8,.09,-17.32,15.2,.044,4.03)
 for(let j=0;j<7;j++)B(W,-49+.42*j,.122,-17.34,.22,.018,3.55)
 const a=group(G,-44,.117,-17.23)
 car(a,0);wall(-44,-17.23,3.6,1.62)
 box(a,W,-.33,1.14,0,2.6,1.27,1.53)
 box(a,red,0,1.89,0,.49,.23,.83)
 for(const k of [-1,1])box(a,red,-.42,1.22,.78,k<0?.23:.79,k>0?.23:.79,.05)
}
function cinema(){
 B(0xdba879,-18,.032,45.45,21.36,.091,19.46)
 const g=base(-14,45.5,15,8,0x32253f,7.3,true)
 for(const s of [-1,1]){
  tube(g,0x872138,s*6.74,4.05,3.35,1.24,8.1,1,16)
  for(const y of [1,3.3,5.6,7.8])tube(g,gold,s*6.74,y,3.35,1.32,.18,1,16)
 }
 for(let j=0;j<3;j++)box(g,j===1?gold:brick,0,7.45+j*.5,2.3,12-j*1.64,.51,4.39)
 const reel=group(g,0,9.37,3.68)
 for(const [r,z,c] of [[2.13,0,navy],[1.94,.19,gold],[.41,.42,brick]])tube(reel,c,0,0,z,r,.37,1,32).rotation.x=PI/2
 for(let j=0;j<5;j++)tube(reel,navy,1.19*sin(j*tau/5),1.19*cos(j*tau/5),.41,.51,.06,1,16).rotation.x=PI/2
 for(const s of [-1,1])for(let i=0;i<6;i++)box(g,cream,s*(2.71+i*.53),8.13,4.55,.21,.21,.1)
 const front=group(g,0,0,.54)
 for(const k of [-1,1]){
  for(let i=0;i<3;i++)box(front,i===1?gold:brick,k*(6.43+i*.4),4.06,3.61,.27,8.02,.41)
  const f=group(front,k*4.37,0,3.6)
  box(f,gold,0,2.23,0,2.45,3.6,.18)
  box(f,k<0?teal:0x61335d,0,2.23,.1,2.16,3.34,.11)
  tube(f,k<0?gold:0xff8d55,0,2.72,.18,.72,.13,1,18).rotation.x=PI/2
  label(f,k<0?'SENJA':'ORBIT',k<0?'#0c5955':'#432b50','#fff6dc',0,1.33,.23,2.06,.58)
 }
 box(front,red,0,4.56,4.13,12.75,.48,1.74)
 for(let i=-12;i<=12;i++)ball(front,-1,i*.49,4.56,5,.17)
 sign(front,'BIOSKOP WELUM',0,5.94,3.71,11.66,1.56,'#902636','#ffdc7a')
 entrance(front,3.55,red)
 for(let i=-2;i<=2;i++)B(i%2?brick:red,-23.45,.106,45.5+i*.72,10.1,.03,.72)
 for(const z of [42.8,48.2]){lamp(-20.3,z);wall(-20.3,z,.16,.16)}
 for(const z of [40.25,51.1]){
  B(0x50545c,-24.45,.09,z,8.69,.032,5.54)
  for(let j=0;j<4;j++)B(W,-27.89+j*2.35,.118,z,.073,.015,4.09)
  for(let i=0;i<3;i++)if(i!==1||z<45){
   const x=-26.7+i*2.35
   car(group(G,x,.116,z,z<45?-PI/2:PI/2),i+(z<45?1:4))
   wall(x,z,1.57,3.56)
  }
  const post=group(G,-20.42,0,z,-PI/2)
  tube(post,dark,0,1.25,0,.076,2.5)
  sign(post,'P',0,2.57,0,1,1,'#224888')
 }
}
export function civic(){
 // Paths connect the public buildings to the boulevard and station.
 B(sand,-54.9,.03,-10.67,35.1,.088,1.81)
 B(sand,-65,.028,-11.91,2.27,.084,2.78)
 B(sand,-46,.028,-11.94,2.28,.084,2.89)
 B(sand,-17.96,.03,-11.66,22.72,.083,1.71)
 B(sand,-15,.028,-12.62,2.24,.081,3.59)
 B(sand,-16,.03,35.92,3,.087,4.47)
 B(sand,-16,.03,55,6,.085,2.18)
 for(const z of [36.56,54.79]){
  B(0x50545c,-24.59,.063,z,8.92,.076,2.69)
  for(const x of [-28,-26,-24,-22])B(W,x,.11,z,.99,.014,.065)
 }
 // Two-way access to the cinema bus stop, with a turning circle at the end.
 B(0x555968,-20.2,.045,58.5,18.8,.091,4.42)
 for(let x=-28;x<=-13;x+=2)B(W,x,.103,58.5,1.05,.012,.064)
 tube(G,0x555968,-10.85,.045,58.5,3.62,.098,1,28)
 tube(G,0x93b954,-10.85,.103,58.5,1.05,.09,1,24)
 shrub(-10.85,58.5,1.45)
 B(sand,1.68,.029,31,1.71,.086,8.73)
 B(sand,1.68,.029,47.76,1.71,.086,25.16)
 for(const z of [40,59])B(sand,5.58,.028,z,9.42,.082,1.86)
 school();hall();hospital();cinema()
 strip()
 for(const s of stops.slice(1))halt(s.x,12.9,s.name.toUpperCase(),PI)

 B(teal,-12.85,3.03,3.06,4.65,.14,.85)
 for(const x of [-14.96,-10.74]){
  B(dark,x,1.51,3.04,.09,2.96,.09)
  wall(x,3.04,.1,.1)
 }
 sign(group(G,-12.85,0,3.34),'BUS 01  ·  STASIUN',0,3.46,0,4.26,.58,'#164980')
 halt(78,-23,'BANDARA',0);halt(-16,55,'BIOSKOP',0)
 for(const [x,z,n] of [[-81,-13,1],[-23,-38,2],[7,-11,0],[78,-1,3],[-6,50,4]])billboard(x,z,n)
 hydro(36,'PLTA KALI I');hydro(55,'PLTA KALI II')
}
function strip(){
 const stores=[
  [-80,'KOPI KULON',0x875136],[-70,'AYAM KRIUK',0xb43329],[-61,'KAFE SORE',0x346f64],
  [34,'BURGER BUNDER',0xd45322],[57,'KAFE LANGIT',0x455a87],[67,'PIZZA KILAT',0xb42335]
 ]
 stores.forEach(([x,name,c],i)=>{
  const style=['kulon',null,'sore',null,'langit'][i]
  B(sand,x,.042,-.53,8.73,.086,6.91)
  if(style)return coffeeShop(x,-1.4,name,c,style)
  const g=base(x,-1.4,7.38,4.76,W,4.16)
  g.userData.store='work-fast-'+i
  box(g,c,0,4.22,0,7.77,.52,5.09)
  for(const k of [-1,1]){
   windowPane(g,k*2.21,1.64,2.43,2.26,1.75)
   box(g,c,k*3.54,1.66,2.5,.25,3.25,.27)
  }
  box(g,brown,0,1.37,2.42,1.42,2.67,.14)
  box(g,-3,0,1.68,2.52,1.12,1.76,.08)
  for(let j=-6;j<=6;j++){
   box(g,j%2?c:cream,j*.55,2.91,2.9,.55,.13,1.05).rotation.x=.21
   box(g,j%2?c:cream,j*.55,2.69,3.42,.55,.26,.08)
  }
  sign(g,name,0,3.68,2.59,6.48,.92,'#'+c.toString(16))
   if(i===3){
    for(const [y,r,color] of [[4.67,1.05,gold],[4.95,1.15,brown],[5.14,1.19,0x66a942],[5.27,1.13,gold]])tube(g,color,0,y,0,r,.23,1,14)
    ball(g,0xed9b31,0,5.45,0,2.29,1.16,2.29)
   }else if(i===1){
    box(g,cream,.79,5.7,0,1.29,.32,.32).rotation.z=.56
    ball(g,cream,1.38,6,0,.61);ball(g,cream,1.19,6.28,0,.56)
    ball(g,0xe58b26,-.22,5.16,0,2.32,1.69,1.62).rotation.z=.45
   }else{
    for(const [r,z,color] of [[1.46,0,0xbe5823],[1.26,.11,gold]])tube(g,color,0,5.7,z,r,.21,1,18).rotation.x=PI/2
    for(let j=0;j<6;j++)ball(g,red,.81*sin(j*PI/3),5.7+.81*cos(j*PI/3),.24,.48,.48,.1)
   }
 })
}
function halt(x,z,name,angle){
 const g=group(G,x,0,z,angle)
 if(angle===PI){
  wall(x,z+.62,5.13,.17)
  wall(x,z,3.18,.59)
  wall(x-2.5,z-.56,.12,.12)
 }else wall(x,z,5.35,1.55)
 box(g,W,0,.16,0,5.51,.22,1.84)
 box(g,teal,0,2.82,0,5.78,.21,2.19)
 for(const k of [-1,1]){
  box(g,navy,k*2.49,1.51,-.6,.14,2.7,.15)
  box(g,navy,k*1.14,.52,0,.14,.62,.49)
 }
 box(g,0x7cb3b1,0,1.55,-.62,4.86,1.77,.11)
 box(g,brown,0,.79,0,3.18,.14,.64)
 box(g,brown,0,1.09,-.27,3.18,.54,.12)
 sign(g,'HALTE  ·  '+name,0,2.54,.97,4.88,.57)
 tube(g,navy,2.5,1.71,.56,.054,3.33)
 sign(g,angle?'01':'BUS',2.5,3.28,.57,1.08,.72,'#175293')
}
// Slot id -> the faces a creative can cover: a rectangle inside `at`, and the city's own art it replaces.
export const boards=new Map()
function billboard(x,z,n){
 const g=group(G,x,0,z),w=n?8.04:12,lift=n===2?1.65:0
 for(const k of [-1,1]){
  // The post ends just inside the frame: higher up, its edge shows through the face.
  box(g,navy,k*w*.3,1.99+lift/2,0,.32,3.94+lift,.35)
  wall(x+k*w*.3,z,.44,.44)
  box(g,0xa79783,k*w*.3,.47,0,.78,.91,.8)
 }
 const panel=group(g,0,lift,0)
 box(panel,navy,0,6,0,w+.44,4.45,.38)
 let poster
 if(n===2&&typeof LEADER_POSTER!=='undefined'){
  const map=new T.TextureLoader().load(LEADER_POSTER)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  poster=new T.Mesh(new T.PlaneGeometry(w,4),new T.MeshBasicMaterial({map}))
 }
 const faces=[]
 if(n)boards.set('billboard-'+n,faces)
 for(const k of [0,PI]){
  const f=group(panel,0,6,0,k),bg=n?['','#874b52','#2f587f','#805399','#b6502b'][n]:'#106459'
  faces.push({at:panel,x:0,y:6,z:k?-.204:.204,ry:k,w,h:4,own:f.children})
  if(poster){const face=poster.clone();face.position.z=.204;f.add(face);continue}
  label(f,n?'RUANG IKLAN  0'+n:'Selamat datang',bg,'#ffdc74',0,.92,.204,w,2.15)
  label(f,n?'PASANG IKLAN DI SINI':'Rakyat Republik Welum',bg,'#fff7db',0,-1.04,.204,w,1.8)
 }
 for(let j=-1;j<=1;j++){
  box(panel,navy,j*w*.345,8.33,.31,.12,.15,1.12)
  box(panel,-1,j*w*.345,8.29,.88,.71,.16,.28)
 }
}
const wheels=[]
function hydro(z,name){
 const g=base(7,z,7,6,cream,4.21)
 roof(g,0,4.39,0,7.91,1.72,6.52,0x33627c)
 entrance(g,3.07,teal)
 sign(g,name,0,3.63,3.27,5.62,.98)
 for(const k of [-1,1]){
  windowPane(g,k*2.51,1.93,3.03,1.05,1.46)
  B(0x8b9391,14.5+k*2.51,.65,z,1,1.25,5.52)
  for(let i=-2;i<=2;i++)B(i%2?dark:gold,14.5+k*2.51,1.38,z+i,.46,.29,.98)
 }
 B(0x939c93,14.5,.51,z-2.1,5.66,.91,.66)
 B(0x6ed0ca,14.5,.99,z-2.1,4,.12,.77)
 B(0x83e3dc,14.5,.56,z-1.54,3.91,.15,1.13).rotation.x=.91
 tube(G,dark,13.58,1.38,z, .18,6.54).rotation.z=PI/2
 const wheel=group(world,14.5,1.38,z)
 wheels.push(wheel)
 for(let i=0;i<12;i++){
  const paddle=group(wheel)
  paddle.rotation.x=i*PI/6
  box(paddle,i%2?teal:0x2b6478,0,1.54,0,3.33,.62,.13)
  for(const k of [-1,1]){
   box(paddle,0xd9762c,k*1.62,.82,0,.11,1.66,.1)
   box(paddle,gold,k*1.62,1.54,0,.17,.13,.85)
  }
 }
 for(let i=-3;i<=3;i++)ball(G,0xc6fff5,14.5+i*.52,.16,z+1.97,.7,.34,.81)
 for(const x of [1,-5]){
  tube(G,brown,x,3,z,.11,6)
  B(navy,x,5.69,z,.16,.14,2.43);wall(x,z,.25,.25)
 }
 for(const k of [-1,1])for(let j=0;j<8;j++){
  const pt=i=>[-5+.75*i,5.75-.51*sin(i*PI/8),z+k*.96]
  beam(G,dark,pt(j),pt(j+1),.034)
 }
}
export function turbines(t){
 for(const w of wheels)w.rotation.x=-t*1.43
}
