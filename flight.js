const pi=Math.PI
export const gates=[40,56]
// The arrival clock reaches zero at the parking stand. The two aircraft alternate.
export function flight(offset,p,i){
 const t=((offset%180)+180)%180-180,gate=gates[i]
 let x=gate,z=-40,y=0,yaw=-pi/2,pitch=0
 if(t<-65){
  p.phase='parkir'
 }else if(t<-60){
  p.phase='mundur'
  z-=6*((t+65)/5)**2
 }else if(t<-55){
  p.phase='mundur'
  const a=(t+60)*pi/10
  x+=5*(1-Math.cos(a));z=-46-5*Math.sin(a);yaw-=a
 }else if(t<-45){
  const f=(t+55)/10
  x=gate+5-(gate+5-31)*f*f*(3-2*f);z=-51;yaw=-pi
  p.phase='menuju landasan'
 }else if(t<-40){
  p.phase='menuju landasan'
  const a=(t+45)*pi/5
  x=31-5*Math.sin(a);z=-56+5*Math.cos(a);yaw=-pi-a
 }else if(t<-25){
  const f=(t+40)/15
  x=31+163*f*f;z=-61;yaw=0
  y=Math.max(0,x-66)*.27;pitch=Math.min(.16,y*.08)
  p.phase='lepas landas'
 }else if(t<-9){
  const f=(-9-t)/16
  x=gate-5-24*f-134*f*f;z=-61;yaw=0
  y=Math.max(0,19-x)*.24;pitch=Math.min(.09,y*.05)
  p.phase='mendarat'
 }else if(t<-5){
  const a=(t+9)*pi/8
  x=gate-5+5*Math.sin(a);z=-56-5*Math.cos(a);yaw=-a
  p.phase='menuju gerbang'
 }else{
  const u=-t/5
  z=-40-16*u*u*(2.36-1.36*u)
  p.phase='menuju gerbang'
 }
 p.position.x=x;p.position.y=y+.09;p.position.z=z
 p.rotation.y=yaw;p.rotation.z=pitch
}
