import * as T from 'three'
const pi=Math.PI,tau=2*pi,cream='#fff0cb',gold='#ffbd43',ink='#222338'
const tone=(c,m)=>new T.Color(c).multiplyScalar(m)
const sides=[-1,1]

export function salonHair(H,id,c,accent,cap){
 const gloss=tone(c,1.32)
 const lock=(x,y,z,w,h,d,tilt=0,col=c)=>H.ell(col,x,y,z,w,h,d,tilt)
 if(id===12&&!cap){
  for(let i=0;i<8;i++){
   const a=i*.35
   lock(0,.04+.42*Math.sin(a),.34*Math.cos(a),.17,.31,.21,0,i%2?gloss:c)
  }
  return
 }
 if(id===14&&!cap){
  for(let j=0;j<2;j++)for(let i=0;i<12;i++){
   const a=i*tau/12+j*.23
   lock(Math.sin(a)*(.405-.14*j),.16+j*.212,Math.cos(a)*(.36-.16*j),.31,.349,.289,0,i%4?c:gloss)
  }
  lock(0,.47,0,.42,.29,.42)
  return
 }
 if(id===17&&!cap){
  lock(0,.366,.21,.76,.383,.481,-.14)
  lock(.08,.426,.291,.57,.18,.31,-.22,gloss)
 }else if(id===8){
  for(let i=0;i<5;i++)lock(-.206+i*.094,.207+i*.019,.285,.179,.383,.19,-.88,i===2?gloss:c)
 }else if(id===9||id===13){
  for(let i=-3;i<=3;i++)lock(i*.092,.205,.336-i*i*.011,.153,.235,.132,-i*.063)
 }else if(!cap||id===18){
  for(const k of sides)lock(.162*k,.242,.31,.416,.186,.164,(id===18?1:-1)*k*.48)
 }
 for(const k of sides){
  if([9,10,16].includes(id)){
   lock(0,-.164,-.183,.869,id===9?.48:.79,.49)
   lock(k*.363,-.081,.087,.229,.61,.414,.11*k)
   if(id===10)for(let j=0;j<4;j++)lock(k*(.369+.041*Math.sin(j*2)),-.209-j*.096,.052,.221,.296,.257,k*(j%2?.44:-.44))
   if(id===16)for(let j=0;j<4;j++)lock(k*(.342+j*.024),-.084-j*.076,-.101,.197,.372,.291,k*.67)
  }
  if(id===11){
   lock(.342*k,.339,-.067,.35,.351,.33)
   lock(.307*k,.251,.063,.234,.082,.147,.38*k,accent)
  }
  if(id===13||id===19&&k===1){
   for(let j=0;j<6;j++)lock(k*(.404+(j%2)*.046),-.084-j*.088,.024+j*.029,.171-j*.008,.218,.177,k*(j%2?.61:-.61),j%2?gloss:c)
   lock(k*.43,-.575,.191,.15,.074,.141,0,accent)
   lock(k*.44,-.662,.196,.12,.144,.12)
  }
 }
 if(id===15){
  lock(0,.325,-.29,.269,.19,.268,0,accent)
  lock(.119,.231,-.45,.456,.654,.436,.44)
  lock(.238,-.146,-.455,.362,.552,.333,.36)
 }
}
export function headwear(H,id,c){
 if(id===4){
  H.ell(c,0,.325,0,.991,.562,.948)
  H.cone(tone(c,.76),0,.231,0,1.007,.155,.959,.991)
  H.ell(cream,0,.644,0,.226,.224,.226)
 }else if(id===5||id===6){
  H.cone(c,0,.342,0,.925,.31,.906,.815)
  H.cone(id===6?ink:cream,0,.257,0,.935,.072,.914,.977)
  H.cone(c,0,.183,0,id===6?1.262:1.116,id===6?.039:.108,1.109,id===6?1:.821)
 }else if(id===7){
  H.cone(gold,0,.407,0,.592,.139,.557,1.13)
  for(let j=0;j<8;j++){
   const a=j*tau/8,x=.302*Math.sin(a),z=.298*Math.cos(a)
   H.cone(gold,x,.515,z,.217,.201,.12,.04)
   H.ell(c,x*1.132,.438,z*1.132,.078,.086,.075)
  }
 }else{
  H.add(new T.TorusGeometry(.45,.032,6,22,pi),c,0,.013,0,1,1,1)
  for(const k of sides){
   if(id===8){
    H.cone(c,.311*k,.424,0,.281,.307,.226,.03,-k*.25)
    H.cone('#ff9ca5',.321*k,.418,.061,.169,.191,.139,.03,-k*.25)
   }else{
    H.ell(ink,k*.44,-.033,0,.162,.351,.317)
    H.ell(c,k*.499,-.033,0,.137,.292,.271)
    H.ell(cream,k*.554,-.033,0,.04,.141,.131)
   }
  }
 }
}
export function eyewear(H,id,c){
 for(const k of sides){
  if(id===7&&k<0)continue
  const x=.15*k
  if(id===6){
   for(let j=0;j<5;j++){
    const a=j*tau/5
    H.cone(gold,x-.078*Math.sin(a),-.035+.078*Math.cos(a),.378,.149,.151,.038,.02,a)
   }
   H.ell(c,x,-.035,.392,.159,.159,.042)
  }else{
   H.add(new T.TorusGeometry(.124,id===5?.023:.013,5,18),id===5?c:gold,x,-.036,.365,1,id===4?.8:1,1,0,k*.21)
   if(id===4)H.ell('#343855',x,-.036,.366,.245,.192,.024,0,0,k*.21)
   if(id===7)H.box(gold,.263,-.17,.337,.01,.237,.01)
  }
  if(id!==7)H.box(ink,k*.336,-.02,.192,.023,.021,.32,0,0,-k*.31)
 }
 if(id!==7)H.box(gold,0,-.023,.39,.071,.023,.019)
}
