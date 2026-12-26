import {registerCafe} from './cafe-sites.js'
import {T,town,group,box,ball,tube,beam,wall,label,pick,PI,cream,gold,brown} from './engine.js'

const milk=0xfff7e1,oak=0xc48247,ink=0x233939,leaf=0x337259
function disc(g,c,x,y,z,r,d=.06){
 tube(g,c,x,y,z,r,d,1,24).rotation.x=PI/2
}
function pot(g,x,z,s=1){
 const p=group(g,x,.1,z)
 p.scale.setScalar(s)
 tube(p,0xc76d42,0,.24,0,.21,.48,1.33)
 tube(p,0xe79b67,0,.46,0,.31,.09)
 for(let i=-2;i<=2;i++)ball(p,i%2?leaf:0x78a843,i*.119,.81-Math.abs(i)*.06,i%2*.09,.21,.77,.22).rotation.z=-i*.42
 return p
}
function door(g,x,c){
 box(g,c,x,1.14,1.8,1.04,2.24,.11)
 box(g,-3,x,1.29,1.87,.86,1.78,.035)
 box(g,gold,x+.32,1.14,1.93,.046,.39,.068)
}
function glass(g,x,y,z,w,h){
 const pane=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:0xa2ebff,transparent:true,opacity:.23,depthWrite:false}))
 pane.position.set(x,y,z);g.add(pane)
}
function pulsa(g){
 const red=0xd3262e,metal=0xb8c5c7
 box(g,red,0,1.31,.33,4.42,2.62,.12)
 label(g,'5G','#bc1823','#fff5e8',0,1.88,.408,1.26,.72)
 label(g,'PAKET DATA    /    VOUCHER    /    GAME','#aa1621','#fff5df',0,1.18,.41,3.76,.33)
 for(const k of [-1,1]){
  box(g,ink,k*2.07,1.3,1.1,.26,2.56,1.6)
  for(let j=0;j<14;j++)box(g,0x656368,k*2.07,.24+j*.16,1.92,.27,.11,.07)
  for(let j=0;j<2;j++){
   box(g,metal,k*1.3,2.22-j*.51,.65,1.31,.023,.03)
   for(let i=0;i<5;i++){
    const x=k*(.78+i*.262),y=2.01-j*.51+(i%2)*.033
    const c=[gold,0x48b4ce,milk,0x9675ba,0x86b843,0xff7846,0x3a62ab][(i+3*j+(k+1))%7]
    box(g,milk,x,y,.66,.21,.412,.04)
    box(g,c,x,y-.024,.691,.197,.335,.034)
    box(g,ink,x-.049,y+.071,.714,.066,.082,.022)
    box(g,ink,x,y+.174,.698,.057,.019,.018)
   }
  }
 }
 box(g,red,0,.22,1.52,3.81,.36,.81)
 label(g,'PULSA    •    KUOTA    •    TOKEN LISTRIK','#c51d29','#ffffff',0,.23,1.94,3.69,.26)
 for(const y of [.41,.71,1.01]){
  box(g,y===1.01?red:metal,0,y,1.51,3.82,.055,.86)
  for(let j=0;j<10;j++){
   const x=(j-4.5)*.37
   if(y<1){
    box(g,[milk,red,gold,0x2995cb,leaf][(j+(y>.5?2:0))%5],x,y+.116,1.71,.315,.194,.082).rotation.x=-.22
    box(g,milk,x,y+.1,1.77,.25,.038,.03)
   }
  }
 }
 for(const x of [-1.88,0,1.88])box(g,metal,x,.71,1.935,.046,.6,.046)
 glass(g,0,.71,1.946,3.81,.58)
 box(g,milk,-1.33,1.42,1.56,.75,.79,.06)
 for(let i=0;i<3;i++)label(g,['PROMO','5 GB   10K','15 GB   25K'][i],i?'#fff7eb':'#ce1827',i?'#b21c22':'#ffffff',-1.33,1.67-i*.246,1.6,.68,.2)
 for(let j=0;j<4;j++)box(g,j%2?gold:leaf,1.01+j*.19,1.19,1.49,.15,.31,.23)
 tube(g,metal,1.7,1.22,1.5,.137,.34)
 tube(g,0x319bb3,1.7,1.41,1.5,.15,.06)
 box(g,red,0,2.68,0,4.79,.46,4.2)
 label(g,'KIOS PULSA','#c81926','#ffffff',0,2.68,2.11,4.32,.44)
 box(g,0x962029,0,2.404,2.05,4.83,.095,.67)
 box(g,-1,0,2.34,1.77,2.66,.04,.068)
}
function laundry(g){
 const blue=0x238fbe,foam=0x9ce6ee
 box(g,milk,0,1.43,1.1,4.46,2.8,1.36)
 door(g,-1.46,blue)
 box(g,foam,.62,1.16,1.79,2.93,2.06,.09)
 for(let j=0;j<3;j++){
  const x=-.31+j*.926
  box(g,0xffffff,x,.823,1.88,.874,1.23,.236)
  disc(g,blue,x,.735,2.012,.364)
  disc(g,ink,x,.735,2.051,.29)
  ball(g,0x70cce1,x,.651,2.087,.48,.276,.03)
  disc(g,blue,x+.266,1.281,2.013,.078)
  box(g,ink,x-.145,1.28,2.01,.33,.07,.04)
  for(let t=0;t<3;t++)box(g,[blue,milk,0xffb574][(j+t)%3],x,1.5+t*.11,1.862,.62,.096,.26)
 }
 box(g,blue,0,2.66,0,4.68,.68,3.91)
 label(g,'LAUNDRY','#238fbe','#ffffff',.22,2.67,1.97,3.08,.59)
 for(const [x,y,r] of [[-1.76,2.7,.244],[-1.43,2.92,.141],[-1.44,2.5,.074]])disc(g,milk,x,y,1.988,r)
 box(g,foam,0,2.29,1.95,4.68,.095,.63)
 box(g,milk,0,3.03,0,4.75,.12,4.02)
}
function bread(g,x,y,z,s){
 const loaf=group(g,x,y,z)
 loaf.scale.setScalar(s)
 ball(loaf,0xef9d39,0,0,0,1.38,.63,.65)
 for(const k of [-1,0,1])box(loaf,cream,k*.266,.13,.237,.078,.28,.068).rotation.z=-.48
}
function bakery(g){
 box(g,cream,0,1.38,.995,4.46,2.76,1.39)
 door(g,1.44,brown)
 box(g,0x633924,-.66,1.21,1.729,2.81,1.76,.092)
 for(let j=0;j<3;j++){
  box(g,oak,-.66,.55+j*.484,1.94,2.78,.068,.39)
  for(let i=0;i<4;i++)bread(g,-1.66+i*.663,.73+j*.484,1.96,.435)
 }
 glass(g,-.66,1.22,2.15,2.76,1.62)
 for(const k of [-1,1]){
  box(g,brown,k*1.16,3.16,0,2.62,.159,4.23).rotation.z=-k*.461
  for(let j=-6;j<=6;j++)box(g,0xb95931,k*1.16,3.24,j*.32,2.62,.095,.28).rotation.z=-k*.461
 }
 for(let i=0;i<12;i++)box(g,cream,0,2.745+i*.09,0,4.18-i*.36,.097,3.48)
 bread(g,0,3.064,1.88,1.03)
 label(g,'ROTI','#ffedc7','#803c20',0,2.485,1.768,2.8,.551)
 for(let j=-5;j<=5;j++)box(g,j%2?0xe99c3b:milk,j*.4,2.149,1.966,.4,.09,.715).rotation.x=.21
}
function soto(g){
 box(g,leaf,0,1.32,.66,4.47,2.57,.19)
 for(let i=-3;i<=3;i++)box(g,oak,i*.556,1.51,.79,.055,1.38,.07)
 box(g,oak,0,.54,1.56,4.17,.99,.64)
 for(let i=-10;i<=10;i++)box(g,brown,i*.197,.57,1.9,.052,.86,.052)
 box(g,cream,0,1.066,1.59,4.35,.12,.87)
 for(let j=-1;j<=1;j++){
  tube(g,milk,j*.52,1.223,1.64,.121,.203,1.83)
  tube(g,gold,j*.52,1.33,1.64,.187,.017)
 }
 tube(g,0xbec9c7,-1.41,1.397,1.49,.371,.541)
 tube(g,milk,-1.41,1.69,1.49,.404,.116,.45)
 ball(g,ink,-1.41,1.79,1.49,.124)
 for(const k of [-1,1]){
  box(g,brown,k*2.13,1.37,1.83,.17,2.7,.18)
  tube(g,ink,k*1.68,2.24,1.96,.022,.385)
  ball(g,-1,k*1.68,1.995,1.96,.36,.453,.36)
  box(g,oak,k*1.04,2.97,0,2.18,.452,3.68)
 }
 box(g,leaf,0,3.19,0,4.71,.21,3.88)
 box(g,leaf,0,2.67,0,4.88,.29,4.38)
 label(g,'SOTO','#255942','#ffe9b3',0,2.857,2.213,2.45,.633)
 pot(g,1.47,1.54,.82).position.y=1.13
}
export function kiosk(x,z,build,ry=PI,scale=1.03){
 const side=ry===-PI/2
 wall(x,z,(side?3.8:4.5)*scale,(side?4.5:3.8)*scale)
 const g=group(town,x,0,z,ry)
 g.scale.setScalar(scale)
 box(g,pick([milk,cream,0xffdfb4]),0,1.28,-.813,4.5,2.55,2.05)
 for(const k of [-1,1])box(g,milk,k*2.151,1.28,.988,.194,2.55,1.741)
 box(g,pick([0xcdab87,0xd7b894]),0,.088,.16,4.58,.14,4.13)
 build(g)
}
export {soto,bakery,laundry,pulsa}

function cup(g,x,y,z,s){
 const mug=group(g,x,y,z)
 mug.scale.setScalar(s)
 tube(mug,milk,0,.23,0,.24,.46,1.32,16)
 tube(mug,0x59301d,0,.465,0,.268,.012,1,16)
 tube(mug,milk,0,.028,0,.419,.056)
 for(let j=0;j<7;j++){
  const a=j*PI/7,b=(j+1)*PI/7
  beam(mug,milk,[.24+.19*Math.sin(a),.26+.145*Math.cos(a),0],[.24+.19*Math.sin(b),.26+.145*Math.cos(b),0],.035)
 }
}
// Kopi Lor's name board, as in civic.js boards.
export const sign=[]
export function coffeeShop(x,z,name,c,style){
 const small=style==='lor',g=group(town,x,0,z),s=small?.72:1
 g.scale.set(s,s,small?.84:1)
 registerCafe(g,style,x,z,name,c)
 wall(x,z,7.38*s,small?4.1:4.76)
 const b=(...args)=>box(g,...args)
 const bg='#'+c.toString(16)
 b(0xe0b78d,0,.063,.83,7.64,.122,6.42)
 b(milk,0,1.91,-.52,7.38,3.82,3.68)
 for(const k of [-1,1]){
  b(milk,k*3.51,1.93,1.73,.36,3.86,1.26)
  b(ink,k*1.98,1.62,1.355,2.7,3,.09)
  for(let j=0;j<3;j++){
   const u=k*(1.09+j*.875)
   b(0x9c6041,u,1.6,1.414,.047,2.96,.04)
   tube(g,ink,u,2.78,1.99,.015,.87)
   tube(g,c,u,2.374,1.99,.213,.194,.43)
   ball(g,-1,u,2.245,1.99,.166)
  }
  b(0x8c5536,k*2.02,.605,1.89,2.58,.98,.58)
  b(oak,k*2.02,1.117,1.89,2.66,.106,.68)
  for(let j=0;j<3;j++)cup(g,k*(1.27+j*.39),1.168,1.95,.387)
  for(const u of [.69,2.03,3.34])b(ink,k*u,1.6,2.27,.069,3.02,.09)
  b(ink,k*2,2.695,2.27,2.68,.075,.084)
  glass(g,k*2.016,1.64,2.278,2.64,2.89)
  for(let j=0;j<4;j++)b(oak,k*(3.371+.086*j),1.66,2.423,.052,3.11,.11)
  const u=k*2.37
  tube(g,ink,u,.522,3.56,.067,.8)
  tube(g,oak,u,.944,3.56,.519,.108,1,18)
  for(const j of [-1,1]){
   tube(g,ink,u+j*.819,.35,3.55,.06,.47)
   tube(g,c,u+j*.819,.581,3.55,.247,.112)
   b(c,u+j*1.007,.801,3.55,.074,.49,.408)
   cup(g,u+j*.225,1,3.56,.4)
  }
  wall(x+u*s,z+3.56*g.scale.z,2.07*s,.8*g.scale.z)
  pot(g,k*3.478,2.837,1.1)
 }
 b(oak,0,1.56,2.26,1.31,3,.174)
 b(-3,0,1.674,2.358,1.072,2.439,.052)
 b(gold,.424,1.53,2.429,.048,.532,.066)
 b(c,0,3.593,1.93,7.38,1.052,1.17)
 b(oak,0,3.079,2.51,7.65,.123,.842)
 const board=label(g,name,bg,'#fff0ce',.42,3.601,2.528,4.57,.817)
 if(small)sign.push({at:g,x:.42,y:3.601,z:2.528,ry:0,w:4.57,h:.817,own:[board]})
 disc(g,0x392d24,-2.428,3.579,2.572,.494,.099)
 cup(g,-2.45,3.311,2.668,1.02)
 b(ink,0,3.963,0,7.63,.23,5.06)
 if(style==='sore'){
  // Garden terrace with a timber pergola.
  b(0xdcb57f,0,4.087,0,7.51,.109,4.93)
  for(const k of [-1,1]){
   for(const j of [-1,1])b(oak,k*3.39,4.86,j*1.975,.139,1.49,.139)
   b(oak,0,5.551,k*1.975,7.27,.168,.154)
   b(0xad613a,k*2.19,4.343,2.172,2.89,.494,.484)
   for(let j=0;j<8;j++)ball(g,j%2?leaf:0x7d9e42,k*(.964+j*.351),4.655,2.166,.622,.533,.614)
   b(ink,0,4.93,k*2.34,7.25,.081,.071)
   for(let j=-6;j<=6;j++)b(ink,j*.586,4.53,k*2.34,.039,.81,.039)
  }
  for(let j=-7;j<=7;j++)b(oak,j*.499,5.682,0,.206,.104,4.47)
 }else if(style==='langit'){
  b(milk,0,4.076,0,7.61,.136,4.9)
  b(c,0,4.687,0,7.85,.212,5.21).rotation.z=.126
  for(let i=-7;i<=7;i++)b(milk,i*.49,4.375+i*.031,0,.492,.494+i*.062,4.97)
  for(let j=-7;j<=7;j++)b(ink,0,4.79,j*.356,7.91,.054,.056).rotation.z=.126
 }else if(small){
  b(milk,0,4.44,0,7.42,.84,4.8)
  for(let i=-17;i<=17;i++)b(oak,i*.21,4.436,2.43,.105,.82,.13)
  b(c,0,4.932,0,7.72,.161,5.08)
  for(const k of [-1,1])for(let j=0;j<7;j++)
   ball(g,j%2?leaf:0x78a843,k*(3.41-j*.29),4.96,2.39,.52,.4+j%3*.29,.495)
 }else{
  for(const k of [-1,1]){
   b(c,k*1.94,4.907,0,4.283,.21,5.46).rotation.z=-k*.439
   for(let j=-8;j<=8;j++)b(ink,k*1.94,5.022,j*.333,4.271,.047,.055).rotation.z=-k*.439
  }
  for(let j=0;j<16;j++)b(oak,0,4.098+j*.104,0,7.23-j*.447,.107,4.94)
  disc(g,ink,0,4.749,2.506,.52)
  disc(g,-1,0,4.749,2.55,.434)
  b(ink,0,4.749,2.59,.058,.905,.038)
  b(ink,0,4.749,2.59,.905,.058,.038)
 }
}
