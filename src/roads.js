import {T,town,world,group,box,tube,wall,PI,cream,gold,dark} from './engine.js'

export const TX=-33,TZ=7.3
const paint=0xfff3d0, asphalt=0x505561
const B=(...args)=>box(town,...args)
const bulbs=[]
const lens=new T.SphereGeometry(.13,8,6)
const colors=[0xff3429,0xffbf22,0x23ff9a].map(color=>new T.MeshBasicMaterial({color}))
function signal(x,z,axis,yaw){
 const g=group(town,x,0,z,yaw)
 wall(x,z,.23,.23)
 tube(g,dark,0,1.3,0,.075,2.6)
 tube(g,gold,0,.44,0,.123,.76)
 box(g,0x253336,0,2.75,0,.47,1.18,.34)
 for(const k of [-1,1])box(g,gold,.20*k,2.75,0,.045,1.18,.355)
 const f=group(world,x,2.75,z,yaw)
 for(let i=0;i<3;i++){
  const m=new T.Mesh(lens,colors[i])
  f.add(m);m.position.set(0,(1-i)*.35,.175)
  bulbs.push({m,axis,i})
  box(g,dark,0,3.24-i*.35,.22,.32,.04,.19)
 }
}
// The offset keeps the north–south green interval clear of the scheduled train.
export const phase=(time,axis)=>(time+21+15*axis)%30
export function lights(time){
 for(const {m,axis,i} of bulbs){
  const t=phase(time,axis)
  m.visible=i===(t<10?2:t<11?1:0)
 }
}
function zebra(g,x){
 for(let i=-7;i<=7;i++)box(g,paint,x,.123,i*.53,1.27,.014,.285)
 box(g,paint,x-1.08,.124,-2.06,.13,.015,3.98)
}
function avenue(axis,length){
 const g=group(town,TX,0,TZ,-axis*PI/2)
 const center=axis?-TZ:-TX
 box(g,asphalt,center,axis?.047:.052,0,length,.091,8.4)
 for(const side of [-1,1]){
  for(let n=-length/2;n<length/2;n++){
   const a=n+center
   if(!axis&&Math.abs(n)>83)continue
   if(Math.abs(a)<5.2||(!axis&&Math.abs(n-46)<3.5)||axis&&(Math.abs(n+15)<2||Math.abs(n-21)<2||Math.abs(n+5.66)<1.8))continue
   if(axis&&side===1&&(n>=54&&n<=61||n>=35&&n<=38))continue
   if(!axis&&side<0&&((n>=-23&&n<=-18)||(n>=-10&&n<=-5)))continue
   box(g,paint,a,.111,side*3.99,.999,.012,.063)
   if(Math.abs(n)<54)box(g,n%2?cream:dark,a,.125,4.23*side,1,.136,.16)
   if(Math.abs(a)<7.9||!axis&&Math.abs(n+3.5)<2)continue
   if(n%3===0)box(g,paint,a,.114,side*2.06,1.27,.012,.083)
   box(g,0xffcb58,a,.115,.09*side,1,.012,.07)
  }
 }
 for(const s of [-1,1]){
  const branch=group(g,0,0,0,s===1?0:PI)
  zebra(branch,-6.25)
  for(const side of [-1,1])for(let j=0;j<5;j++)if(s!==-1||side!==1||j<4)
   box(branch,0xe1b993,-5.16-j*.986,.083,side*4.8,.952,.02,.91)
 }
}
export function boulevards(){
 avenue(0,208);avenue(1,168)
 for(const side of [-1,1]){
  tube(town,asphalt,side*86,.076,TZ,5.36,.055,1,40)
  for(let j=0;j<16;j++){
   const a=j*PI/15
   box(town,gold,side*(86+4.64*Math.sin(a)),.118,TZ+4.64*Math.cos(a),.64,.015,.1).rotation.y=side*a
  }
 }
 tube(town,asphalt,TX,.079,TZ,5.6,.053,1,48)
 tube(town,0xffcc57,TX,.111,TZ,2.23,.008,1,32)
 tube(town,asphalt,TX,.116,TZ,2.14,.007,1,32)
 for(const k of [-1,1]){
  const g=group(town,-3.54,0,TZ,k<0?PI:0)
  if(k>0)for(let i=-7;i<=7;i++)box(g,paint,0,.123,i*.53,1.27,.014,.285)
  signal(TX-k*7.49,TZ-k*4.53,0,-k*PI/2)
  signal(TX+k*4.53,TZ-k*7.49,1,k>0?PI:0)
 }
 B(asphalt,46,.042,25,6,.084,100)
 for(let z=-24;z<=72;z+=2){
  if(Math.abs(z-TZ)<5||Math.abs(z+5.66)<2)continue
  B(cream,46,.104,z,.085,.015,1.09)
  for(const s of [-1,1])B(paint,46+s*2.82,.104,z,.06,.014,2)
 }
 for(const [x,w] of [[TX,8.43],[46,6]]){
  B(0x737275,x,.198,-5.66,w,.3,2.71)
  for(const sign of [-1,1]){
   B(0x737275,x,.15,-5.66+sign*1.95,w,.1,1.26).rotation.x=sign*.202
   for(let j=0;j<5;j++)B(j%2?gold:dark,x+sign*(w/2+.2),.28+j*.19,-5.66,.18,.19,.18)
  }
 }
 lights(0)
}
