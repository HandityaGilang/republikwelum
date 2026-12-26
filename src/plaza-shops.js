import {town,group,box,tube,beam,ball,label,wall,PI,tau,cos,sin,teal,gold,cream,dark} from './engine.js'

const ivory=0xfff5db, brass=0xe4a342, rose=0xbb395c, plum=0x58385e, oak=0x975332
const sides=[-1,1]
function shop(x,colour){
 const g=group(town,x,0,15.89)
 wall(x,15.89,6.18,4.16)
 box(g,colour,0,1.93,0,6.16,3.82,4)
 box(g,ivory,0,.24,0,6.23,.32,4.09)
 box(g,ivory,0,.13,2.34,1.75,.12,.64)
 return g
}
function door(g,trim){
 box(g,trim,0,1.49,2.045,1.43,2.69,.14)
 for(const k of sides){
  box(g,-3,k*.321,1.49,2.14,.59,2.41,.073)
  box(g,brass,k*.103,1.36,2.21,.05,.46,.068)
 }
}
function fascia(g,text,w,y,z,trim,bg){
 box(g,trim,0,y,z,w+.2,1.02,.17)
 label(g,text,bg,'#fff9dc',0,y,z+.091,w,.84)
}
function disc(g,c,x,y,z,r,d=.1,n=24){
 tube(g,c,x,y,z,r,d,1,n).rotation.x=PI/2
}
function arc(g,c,x,y,z,r,start,end,thick){
 const pt=a=>[x+r*cos(a),y+r*sin(a),z]
 for(let i=0;i<16;i++)beam(g,c,pt(start+(end-start)*i/16),pt(start+(end-start)*(i+1)/16),thick)
}

function salon(){
 const g=shop(-23,0xfda4aa)
 g.userData.store='salon'
 door(g,rose)
 // The rounded bays are mirrored dressing stations with lit vanity mirrors.
 for(const k of sides){
  const x=k*1.91
  for(const [y,r,h,c] of [[.53,1.17,.64,rose],[1.8,1.14,1.94,0xfbced0],[2.83,1.23,.19,ivory],[3.09,1.18,.34,rose],[3.38,1.11,.23,0xf98e98]])
   tube(g,c,x,y,1.56,r,h,1,20)
  disc(g,rose,x,1.88,2.68,.84)
  disc(g,ivory,x,1.88,2.76,.75)
  disc(g,0x77bfc4,x,1.88,2.84,.61)
  for(let j=0;j<12;j++)ball(g,-1,x+.719*cos(j*PI/6),1.88+.719*sin(j*PI/6),2.846,.109)
  for(const a of [-.13,.13])box(g,0xd5faf5,x+a,1.94,2.9,.078,.68,.023).rotation.z=-.48
  box(g,rose,x,1.14,2.81,1.62,.13,.55)
  for(let j=0;j<3;j++){
   tube(g,[gold,teal,rose][j],x+k*(.25+j*.19),1.36,2.93,.078,.29)
   tube(g,ivory,x+k*(.25+j*.19),1.54,2.93,.045,.079)
  }
  wall(-23+x,18.44,2.19,.98)
  for(let i=0;i<3;i++)box(g,ivory,k*3.093,2,-1.7+i*.29,.1,3.6,.12)
 }
 box(g,rose,0,3.84,0,6.45,.24,4.2)
 box(g,0xffc6bf,0,4,0,6.25,.15,4.07)
 for(const [r,z,c] of [[1.62,1.53,ivory],[1.47,1.67,rose]])disc(g,c,0,4.85,z,r,.29,32)
 // Open scissors on the circular pediment.
 for(const k of sides){
  arc(g,gold,k*.42,4.52,1.95,.266,0,tau,.066)
  beam(g,ivory,[k*.31,4.72,1.95],[-k*.68,5.88,1.95],.093)
 }
 ball(g,gold,0,5.09,2,.22)
 fascia(g,'SALON AYU',4.92,3.56,2.44,ivory,'#a82c50')
 for(let i=-5;i<=5;i++)ball(g,i%2?rose:0xff8c94,i*.45,3.02,2.36,.53,.45,.64)
}

function clothing(){
 const g=shop(-16,0xffda8f)
 g.userData.store='baju'
 door(g,oak)
 // Timber gable and a full-width rail below the shop sign.
 for(let j=0;j<15;j++)box(g,teal,0,3.87+j*.139,0,6.18-j*.41,.15,4)
 for(const k of sides){
  const slope=-k*.59
  box(g,0x144e50,k*1.67,4.96,0,4.05,.24,4.6).rotation.z=slope
  box(g,oak,k*1.67,4.95,2.36,4.1,.27,.17).rotation.z=slope
  beam(g,ivory,[0,5.01,2.17],[k*1.15,4.43,2.17],.062)
  const f=group(g,k*1.89,0,2.05)
  box(f,oak,0,1.61,0,2.21,2.53,.18)
  box(f,dark,0,1.64,.11,1.99,2.21,.09)
  box(f,ivory,0,.48,.24,2.23,.16,.48)
  const cloth=k<0?0xf59f20:0xf2614f
  tube(f,brass,0,1.13,.32,.041,1.09)
  tube(f,cream,0,.59,.32,.34,.08)
  ball(f,cream,0,2.29,.32,.46)
  box(f,cloth,0,1.81,.32,.78,.81,.29)
  for(const s of sides)box(f,cloth,s*.47,2,.32,.34,.46,.29).rotation.z=s*.6
  if(k<0){
   for(let j=0;j<3;j++)box(f,ivory,0,1.49+j*.19,.48,.78,.056,.02)
   for(const s of sides)box(f,0x446899,s*.21,1.08,.32,.36,.61,.26)
  }else{
   tube(f,cloth,0,1.23,.32,.68,.73,.51,10)
   box(f,cream,0,1.57,.47,.78,.081,.12)
  }
  box(g,oak,k*3,1.72,2.15,.19,3.38,.28)
 }
 beam(g,ivory,[-1.15,4.43,2.17],[1.15,4.43,2.17],.064)
 arc(g,gold,0,5.25,2.16,.236,1.5*PI,3.04*PI,.056)
 fascia(g,'TOKO BAJU',4.69,3.69,2.21,brass,'#0b5454')
 for(let j=-6;j<=6;j++){
  const c=j%2?teal:ivory
  box(g,c,j*.48,3,2.52,.48,.11,1.02).rotation.x=.27
  box(g,c,j*.48,2.75,3,.48,.25,.1)
 }
}

function accessories(){
 const g=shop(-9,plum)
 g.userData.store='aksesori'
 door(g,brass)
 // A jewellery box with a stepped lid and a faceted stone.
 for(const [y,w,d,c] of [[3.95,6.52,4.32,brass],[4.17,6.36,4.21,plum],[4.39,5.91,3.9,0x915594],[4.59,5.43,3.53,brass]])
  box(g,c,0,y,0,w,.23,d)
 tube(g,plum,0,4.79,.32,1.31,.23,1,8)
 tube(g,gold,0,4.94,.32,1.14,.14,1,8)
 tube(g,0x16859b,0,5.46,.32,1.39,1.1,.27,8).rotation.z=PI
 tube(g,0x57e4db,0,6.21,.32,1.39,.41,.65,8)
 tube(g,0xbffff2,0,6.43,.32,.91,.035,1,8)
 for(let j=0;j<8;j++){
  const a=j*PI/4
  beam(g,0xafffff,[.38*sin(a),4.93,.32+.38*cos(a)],[1.4*sin(a),6.01,.32+1.4*cos(a)],.027)
 }
 for(const k of sides){
  const f=group(g,k*1.85,0,2.02)
  for(const [c,r,z] of [[brass,1.06,.04],[0x292038,.93,.13]]){
   disc(f,c,0,1.92,z,r)
   box(f,c,0,1.27,z,2*r,1.37,.1)
  }
  box(f,brass,0,.63,.29,2.19,.18,.57)
  if(k<0){
   tube(f,ivory,0,1.39,.28,.45,1.25,1.48,12).scale.z=.22
   for(let j=0;j<=14;j++){
    const x=(j-7)/12
    ball(f,gold,x,1.41+1.53*x*x,.55,.128)
   }
   box(f,0x14c2cd,0,1.24,.59,.29,.29,.1).rotation.z=PI/4
  }else{
   arc(f,brass,0,1.67,.34,.47,0,PI,.078)
   box(f,0xf69470,0,1.33,.33,1.43,.93,.36)
   box(f,0xfeaf8a,0,1.62,.53,1.45,.32,.085)
   box(f,brass,0,1.46,.6,.24,.21,.06)
  }
  for(const x of [.81,2.99]){
   box(g,brass,k*x,1.82,2.16,.106,3.35,.16)
   ball(g,-1,k*x,2.85,2.3,.245)
  }
  box(g,0xb66f9e,k*2.7,3.05,2.23,.33,.33,.16).rotation.z=PI/4
 }
 fascia(g,'AKSESORI',4.66,3.51,2.18,brass,'#57315d')
}
export function plazaShops(){
 salon();clothing();accessories()
}
