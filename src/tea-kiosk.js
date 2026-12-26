import {T,town,group,box,tube,wall,PI} from './engine.js'

const ink=0x212823,steel=0x424c43
// The kiosk's printed panels but the price strip, as in civic.js boards.
export const sign=[]

// One shared print sheet for the fascia, menu, cabinet and counter panels.
function prints(){
 const sheet=document.createElement('canvas')
 sheet.width=1024;sheet.height=1024
 const c=sheet.getContext('2d')
 if(!c.createLinearGradient)return ()=>{} // Geometry-only Node checks.
 function leaf(x,y,size,angle,color){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(size,size)
  c.fillStyle=color;c.beginPath();c.moveTo(0,0)
  c.quadraticCurveTo(.02,-.7,1,0);c.quadraticCurveTo(.3,.54,0,0);c.fill()
  c.strokeStyle='#dfff9666';c.lineWidth=.034;c.beginPath();c.moveTo(0,0);c.lineTo(.77,-.04);c.stroke()
  c.restore()
 }
 function sprig(x,y,s){
  leaf(x,y,s,-2.32,'#116a39');leaf(x,y,s*1.16,-1.06,'#258c36');leaf(x,y,s*.84,-.28,'#88b532')
 }
 function base(x,y,w,h){
  c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
  const g=c.createLinearGradient(0,0,w*.45,h)
  g.addColorStop(0,'#ffbc22');g.addColorStop(.66,'#ffeb49');g.addColorStop(1,'#fff57d')
  c.fillStyle=g;c.fillRect(0,0,w,h)
  for(const [n,color] of [[0,'#83c72c'],[.08,'#00a34d'],[.23,'#087448']]){
   c.fillStyle=color;c.beginPath();c.moveTo(0,h*(.68+n))
   c.bezierCurveTo(w*.3,h*(.4+n),w*.63,h*(1.12+n),w,h*(.47+n))
   c.lineTo(w,h);c.lineTo(0,h);c.fill()
  }
  for(let i=0;i<6;i++)leaf((i+.12)*w/6,h*(i%2?.96:.86),Math.min(w*.13,h*.17),i%2?-.82:-.35,i%2?'#95d341':'#49bd4c')
 }
 function text(t,x,y,s,color='#154b27'){
  c.fillStyle=color;c.font='700 '+s+'px Welum, sans-serif';c.textAlign='center';c.fillText(t,x,y)
 }
 function tea(x,y,scale,angle){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale)
  sprig(-10,-186,58)
  c.fillStyle='#326139';c.fillRect(21,-237,7,61)
  const g=c.createLinearGradient(0,-184,0,0)
  g.addColorStop(0,'#ffbd31');g.addColorStop(.5,'#d8560d');g.addColorStop(1,'#8b2509')
  c.fillStyle=g;c.strokeStyle='#fffae2';c.lineWidth=5
  c.beginPath();c.moveTo(-56,-183);c.lineTo(56,-183);c.lineTo(40,0);c.lineTo(-40,0);c.closePath();c.fill();c.stroke()
  for(let j=0;j<3;j++)for(let i=-1;i<=1;i++){
   c.save();c.translate(i*29,-164+j*25);c.rotate(.7*i+j*.34)
   c.fillStyle=j%2?'#ffcf6077':'#fff8b49c';c.fillRect(-11,-10,22,21);c.restore()
  }
  c.fillStyle='#fff3bd';c.fillRect(-60,-186,120,9)
  c.fillStyle='#ffffff70';c.fillRect(-37,-173,6,146)
  c.fillStyle='#fffbe7';c.beginPath();c.ellipse(0,-84,43,24,0,0,PI*2);c.fill()
  text('LOKAL',0,-78,18);c.restore()
 }
 base(0,0,704,320)
 sprig(163,71,45);text('ES TEH',164,151,85);text('L O K A L',164,197,38)
 tea(534,271,1.02,.17);tea(422,294,1.02,-.11);c.restore()
 base(704,0,320,512)
 sprig(157,67,42);text('ES TEH',160,130,65);text('L O K A L',160,167,31)
 tea(198,416,1,.15);tea(110,446,1.03,-.13);c.restore()
 base(0,320,704,184)
 sprig(78,117,68);text('ES TEH',299,123,98);text('LOKAL',576,116,54)
 leaf(615,54,63,-.54,'#228b39');c.restore()
 base(0,512,1024,110)
 text('REGULER   3.000',282,64,48);text('JUMBO   5.000',757,64,48);c.restore()
 const map=new T.CanvasTexture(sheet);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const mat=new T.MeshBasicMaterial({map})
 return (g,x,y,z,w,h,u,v,a,b,angle=0)=>{
  const geo=new T.PlaneGeometry(w,h),uv=geo.attributes.uv
  for(let i=0;i<4;i++)uv.setXY(i,(u+2+uv.getX(i)*(a-4))/1024,1-(v+2+(1-uv.getY(i))*(b-4))/1024)
  const panel=new T.Mesh(geo,mat);panel.position.set(x,y,z);panel.rotation.y=angle;g.add(panel)
  if(v!==512)sign.push({at:g,x,y,z,ry:angle,w,h,own:[panel]})
 }
}

export function teaKiosk(x,z,yaw){
 const g=group(town,x,0,z,yaw),print=prints()
 // Narrow collision strips follow the rotated counter and leave the aisle open.
 for(let i=-2;i<=2;i++)wall(x+i*.54*Math.cos(yaw),z-i*.54*Math.sin(yaw),1.16,1.07)
 box(g,ink,0,.763,0,2.68,1.135,1.09)
 print(g,0,.77,.549,2.54,1.012,0,0,704,320)
 print(g,0,.77,-.549,2.54,1.012,0,0,704,320,PI)
 for(const s of [-1,1]){
  print(g,s*1.344,.77,0,.98,1.012,704,0,320,512,s*PI/2)
  for(const j of [-1,1])box(g,ink,s*1.305,.755,j*.51,.085,1.34,.085)
  box(g,ink,s*1.297,2.19,.465,.066,1.78,.067)
  box(g,steel,s*1.296,1.49,.465,.089,.25,.086)
 }
 box(g,ink,0,1.356,0,2.89,.108,1.26)
 box(g,0xebe9d2,0,1.415,0,2.73,.021,1.13)
 box(g,ink,0,1.565,.545,2.68,.3,.074)
 print(g,0,1.565,.586,2.57,.225,0,512,1024,110)
 box(g,ink,0,3.204,.467,2.81,.766,.126)
 print(g,0,3.205,.535,2.68,.644,0,320,704,184)
 print(g,0,3.205,.399,2.68,.644,0,320,704,184,PI)
 for(const a of [.14,.86]){
  box(g,ink,a,1.965,-.105,.71,1.08,.648)
  print(g,a,1.965,.224,.625,.994,704,0,320,512)
  print(g,a,1.965,-.433,.625,.994,704,0,320,512,PI)
 }
 for(const s of [-1,1])print(g,.5+s*.72,1.965,-.105,.565,.994,704,0,320,512,s*PI/2)
 for(const a of [-.98,-.55]){
  tube(g,0xbb5117,a,1.64,-.04,.125,.425,1.24,12)
  tube(g,0xffefce,a,1.63,-.04,.146,.115,1.057,12)
  tube(g,0xfff7e4,a,1.862,-.04,.171,.034,1,12)
  tube(g,0x15744a,a+.023,1.964,-.04,.017,.204).rotation.z=-.22
 }
}
