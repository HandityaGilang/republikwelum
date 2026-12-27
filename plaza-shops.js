import {T,town,group,box,tube,beam,ball,label,wall,PI,tau,cos,sin,teal,gold,cream,dark} from './engine.js'

const ivory=0xfff5db, brass=0xe4a342, rose=0xbb395c, plum=0x58385e, oak=0x975332
const sides=[-1,1]
let glazing
function pane(g,x,y,w,h){
 if(!glazing){
  const c=document.createElement('canvas');c.width=c.height=256
  const ctx=c.getContext('2d')
  if(!ctx.createLinearGradient)return // Geometry-only checks
  const sky=ctx.createLinearGradient(0,0,0,256)
  sky.addColorStop(0,'rgba(191,243,255,.27)');sky.addColorStop(.55,'rgba(202,239,255,.055)');sky.addColorStop(1,'rgba(123,215,222,.19)')
  ctx.fillStyle=sky;ctx.fillRect(0,0,256,256)
  ctx.transform(1,0,-.44,1,0,0)
  ctx.fillStyle='rgba(255,255,255,.17)'
  for(const [u,d] of [[64,24],[95,5],[282,11],[300,39]])ctx.fillRect(u,0,d,256)
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
  glazing=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false})
 }
 const glass=new T.Mesh(new T.PlaneGeometry(w,h),glazing)
 glass.position.set(x,y,2.063);g.add(glass)
}
function shop(x,colour,trim,lining){
 const g=group(town,x,0,15.89)
 wall(x,15.89,6.18,4.16)
 box(g,colour,0,1.93,-.86,6.16,3.82,2.28)
 box(g,colour,0,3.38,1.18,6.16,.92,1.82)
 box(g,ivory,0,.169,0,6.23,.16,4.09)
 box(g,ivory,0,.13,2.34,1.75,.12,.64)
 box(g,trim,0,1.55,.32,1.43,2.76,.11)
 box(g,-3,0,1.58,.39,1.29,2.56,.05)
 pane(g,0,1.55,1.37,2.66)
 for(const k of sides){
  const u=k*1.86
  box(g,colour,k*3.014,1.59,1.16,.132,2.79,1.83)
  box(g,lining,u,1.61,.305,2.25,2.65,.045)
  box(g,trim,u,.335,1.21,2.29,.199,1.84)
  box(g,ivory,u,.447,1.21,2.32,.055,1.88)
  box(g,trim,k*.718,1.58,1.21,.109,2.73,1.84)
  box(g,trim,k*3,1.62,2.06,.118,2.74,.119)
  box(g,trim,u,2.892,2.06,2.23,.087,.119)
  box(g,-1,u,2.844,1.63,1.96,.048,.12)
  pane(g,u,1.661,2.2,2.4)
  box(g,brass,k*.109,1.36,2.16,.044,.47,.065)
  box(g,trim,k*.346,.299,2.059,.675,.134,.085)
 }
 box(g,trim,0,1.54,2.06,.04,2.65,.083)
 box(g,trim,0,2.557,2.06,1.42,.054,.09)
 label(g,'BUKA','#203e42','#fff3ce',0,1.947,2.105,.566,.239)
 return g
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
 const g=shop(-23,0xffadb1,rose,0xf9c7b5)
 g.userData.store='salon'
 for(const k of sides){
  const x=k*1.86
  disc(g,rose,x,1.997,.412,.789)
  disc(g,brass,x,1.997,.48,.712)
  disc(g,0x89c8cd,x,1.997,.548,.647)
  for(let j=0;j<14;j++)ball(g,-1,x+.724*cos(j*tau/14),1.997+.724*sin(j*tau/14),.59,.092)
  for(const a of [-.23,-.09,.245])box(g,0xc3edef,x+a,2.194,.607,.058,.67,.017).rotation.z=-.48
  box(g,rose,x,1.125,.538,2.12,.133,.414)
  for(let j=0;j<4;j++){
   const bx=x+(j<2?-.928:.785)+.142*(j%2)
   tube(g,[teal,brass,rose,ivory][j],bx,1.31,.615,.057,.223)
   tube(g,plum,bx,1.453,.615,.03,.068)
  }
  const chair=group(g,k<0?-2.214:1.78,0,1.451,k<0?.46:-.65)
  chair.position.y=.113
  tube(chair,brass,0,.448,0,.085,.189)
  tube(chair,plum,0,.403,0,.381,.08)
  tube(chair,brass,0,.69,0,.089,.31)
  box(chair,rose,0,.885,-.042,.755,.158,.494)
  box(chair,rose,0,1.128,-.275,.741,.592,.134)
  for(const s of sides)box(chair,plum,s*.385,1.077,0,.093,.095,.55)
  if(k<0){
   tube(chair,0x55709b,0,1.34,.05,.413,.536,.43,16)
   tube(chair,ivory,0,1.612,.05,.184,.052,1,16)
  }
  if(k>0){
   tube(chair,brass,0,1.48,-.417,.041,1.98)
   box(chair,brass,0,2.443,-.193,.077,.076,.51)
   ball(chair,rose,0,2.341,0,1.012,.66,.985)
   tube(chair,plum,0,2.242,0,.492,.098,1,20)
   tube(chair,ivory,0,2.308,0,.492,.045,1,20)
  }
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
 const g=shop(-16,0xffda8f,oak,0x397b76)
 g.userData.store='baju'
 // Timber gable and a full-width rail below the shop sign.
 for(let j=0;j<15;j++)box(g,teal,0,3.87+j*.139,0,6.18-j*.41,.15,4)
 for(const k of sides){
  const slope=-k*.59
  box(g,0x144e50,k*1.67,4.96,0,4.05,.24,4.6).rotation.z=slope
  box(g,oak,k*1.67,4.95,2.36,4.1,.27,.17).rotation.z=slope
  beam(g,ivory,[0,5.01,2.17],[k*1.15,4.43,2.17],.062)
  fashionWindow(g,k)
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
 const g=shop(-9,plum,brass,0x392841)
 g.userData.store='aksesori'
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
  jewelWindow(g,k)
  box(g,0xb66f9e,k*2.7,3.05,2.23,.33,.33,.16).rotation.z=PI/4
 }
 fascia(g,'AKSESORI',4.66,3.51,2.18,brass,'#57315d')
}
export function plazaShops(){
 salon();clothing();accessories()
}

function fashionWindow(g,k){
 const x=k*1.86
 // Garment rail, folded shirts and a raised dress form.
 beam(g,brass,[x-.995,2.38,.67],[x+.995,2.38,.67],.032)
 for(let j=0;j<7;j++){
  const u=x-.87+j*.29
  const c=[0xf3a751,0xe75c38,ivory,0x35958d,0x1a484c,0xcc6045,0xefac58][j]
  beam(g,brass,[u,2.38,.67],[u,2.21,.67],.018)
  box(g,c,u,1.76,.67,.219,.86,.49)
  box(g,c,u,2.076,.932,.224,.285,.16).rotation.x=-.33
 }
 box(g,oak,x,.984,.617,2.13,.083,.566)
 for(let j=0;j<3;j++)for(const side of sides)box(g,[ivory,teal,0xfd9666][j],x+side*.764,1.078+.095*j,.624,.49,.084,.481)
 const f=group(g,x,0,1.523,-k*.251)
 f.scale.y=.89;f.position.y=.054
 tube(f,brass,0,.518,0,.55,.085,1,20)
 tube(f,ivory,0,.584,0,.515,.058,1,20)
 const jacket=k<0,c=jacket?0xffab26:0xdf3d50
 for(const s of sides){
  tube(f,jacket?0x263658:ivory,s*.134,.983,0,jacket?.093:.068,.683,1.18)
  ball(f,jacket?ivory:plum,s*.134,.678,.048,.239,.143,.329)
  const arm=group(f,s*.258,1.94,0,s*.073)
  arm.rotation.z=s*.283
  tube(arm,c,0,-.208,0,.098,jacket?.531:.267,1.29)
  tube(arm,jacket?0x203653:ivory,0,-.479,0,.087,.105)
  tube(arm,ivory,0,-.548,0,.069,.513)
  ball(arm,ivory,0,-.782,0,.146,.217,.162)
 }
 tube(f,c,0,1.716,0,.222,.533,1.4,14).scale.z*=.735
 tube(f,c,0,1.379,0,jacket?.277:.48,jacket?.198:.558,jacket?.84:.46,16).scale.z*=.742
 tube(f,ivory,0,2.048,0,.101,.264)
 ball(f,ivory,0,2.376,0,.507,.603,.486)
 if(jacket){
  box(f,ivory,0,1.732,.196,.126,.503,.041).rotation.x=.101
  for(const s of sides)box(f,0x264763,s*.108,1.896,.202,.108,.299,.055).rotation.z=-s*.52
  box(f,0x264763,.16,1.695,.175,.106,.052,.047)
 }else{
  tube(f,plum,0,1.588,0,.25,.088,1,16).scale.z*=.81
  box(f,brass,0,1.59,.21,.097,.068,.029)
  for(const s of sides)ball(f,ivory,s*.096,1.959,.203,.206,.118,.061)
 }
}

function jewelWindow(g,k){
 const x=k*1.86
 arc(g,brass,x,1.801,.379,.944,0,PI,.032)
 for(const s of sides)box(g,brass,x+s*.944,1.186,.379,.055,1.241,.06)
 if(k<0){
  for(const j of [-1,0,1]){
   const f=group(g,x+j*.65,0,j===0?1.108:1.524,-j*.248)
   const y=j?1.015:1.445,r=j?.265:.429
   tube(f,brass,0,y-.049,0,r+.037,.077,1,16)
   tube(f,0x86558b,0,(y+.403)/2,0,r,y-.548,1,16)
   tube(f,0x171933,0,y+.203,0,r,.412,.92,16).scale.z*=.66
   tube(f,0x171933,0,y+.542,0,r*.92,.298,.452,16).scale.z*=.66
   for(let i=-8;i<=8;i++){
    const u=i/8
    ball(f,j?ivory:gold,u*r*.79,y+.216+.361*u*u,r*(.691-.332*u*u),j?.044:.059)
   }
   box(f,brass,0,y+.144,r*.72,.154,.154,.053).rotation.z=PI/4
   box(f,j?0xff7280:0x23ddd0,0,y+.144,r*.82,.113,.113,.044).rotation.z=PI/4
  }
  for(const side of sides){
   const u=x+side*.707
   box(g,brass,u,2.151,.651,.491,.039,.051)
   for(const s of sides){
    const v=u+s*.131
    arc(g,gold,v,2.025,.657,.081,0,tau,.015)
    ball(g,ivory,v,1.881,.66,.102,.158,.114)
   }
  }
 }else{
  for(const row of [0,1]){
   const y=.612+row*1.021
   box(g,brass,x,y,1.15,2.123,.078,1.216)
   box(g,ivory,x,y+.051,1.15,2.086,.048,1.196)
   for(const s of sides){
    const f=group(g,x+s*.515,y+.08,1.27,-s*.221)
    const c=[0xf28a62,0x188e89,0xb83c56,0xffc05e][2*row+(s+1)/2]
    arc(f,brass,0,.465,0,.202,0,PI,.034)
    box(f,c,0,.238,0,.748,.468,.347)
    box(f,plum,0,.319,.183,.749,.048,.04)
    box(f,c,0,.401,.195,.768,.159,.055)
    box(f,brass,0,.309,.237,.135,.119,.034)
    for(const side of sides)box(f,brass,side*.292,.079,.186,.094,.042,.024)
   }
  }
 }
}
