import * as T from 'three'
const {sin,cos,PI,atan2,acos,hypot}=Math
const tau=2*PI, smooth=T.MathUtils.smoothstep
const frames=96
// Generate shared, cyclic clips once. Distances are in rig space, before outfit scaling.
export function gait(name,stride,stance,run){
 const curves=new Map(),times=[]
 function key(id,x,y=0,z=0){
  if(!curves.has(id))curves.set(id,[])
  curves.get(id).push([x,y,z])
 }
 const reach=stride*stance/2
 for(let i=0;i<frames;i++){
  const u=i/frames,t=tau*u
  times.push(u)
  const sway=sin(t-.15),twist=cos(t-.1)
  const hip=.509-.013*run-(.020+.025*run)*cos(2*t-.94)
  const yaw=(.052+.03*run)*twist
  key('Hips.position',(.025-.013*run)*sway,hip,0)
  key('Hips',0,yaw,.027*sway)
  key('Chest',.048+.15*run+.017*sin(2*t-.6),-2.25*yaw,-.051*sway)
  key('Head',-.038-.119*run-.012*sin(2*t-1),1.03*yaw,.019*sin(t-.46))
  for(const side of [1,-1]){
   const k=side===1?'_R':'_L',p=(u+(side===1?0:.5))%1
   const a=tau*p
   const swing=Math.max(0,(p-stance)/(1-stance))
   // During support the sole travels backwards at ground speed. Roll from heel to toe.
   const heel=-.105*(1-.6*run),toe=.23+.18*run
   const pitch=p<stance?heel*(1-smooth(p/stance,0,.22))+toe*smooth(p/stance,.65,1):
     toe+(.075+.14*run)*sin(PI*swing)**2+(heel-toe)*smooth(swing,.24,.84)
   const pivot=pitch<0?-.14:.212
   // Fold the trailing leg early, then extend gently for the next heel strike.
   const release=Math.max(0,(p-.83*stance)/(1-.83*stance))
   const lift=(.029+.045*run)*sin(PI*swing)**2
     +(.018+.098*run)*sin(PI*Math.min(1,release/.46))**2
     +.034*run*sin(PI*Math.max(0,(swing-.58)/.42))**2
   const ankle=.152*cos(pitch)+pivot*sin(pitch)+lift
   let z=reach-stride*p
   if(p>=stance){
    // Match the speed at toe-off and landing without overextending the short legs.
    const s=swing-(.032+.08*run)*sin(PI*swing)**2
    z=-reach+2*reach*smooth(s,0,1)-stride*(1-stance)*s*(1-s)*(1-2*s)*Math.exp(-9*s*(1-s))
   }
   z+=(.152*sin(pitch)+pivot*(1-cos(pitch)))*(1-sin(PI*swing)**2)-.128*side*yaw
   const h=hip-ankle
   const knee=2*acos(Math.min(.998,hypot(z,h)/.384))
   const thigh=-atan2(z,h)-knee/2
   key('Thigh'+k,thigh,-yaw,-.019*sway)
   key('Knee'+k,knee)
   key('Foot'+k,pitch-thigh-knee)
   const fold=Math.max(0,(-thigh-.12)/1.43)
   key('Hem'+k+'.position',-side*(.128+fold*.016),.012+fold*.1,fold*.032)
   key('Arm'+k,.078+.24*run+(.355+.224*run)*cos(a-.24),0,-side*(.04+.033*run))
   key('Elbow'+k,-.21-.67*run+.104*cos(a-.66))
  }
 }
 times.push(1)
 const tracks=[]
 for(const [id,keys] of curves){
  const position=id.endsWith('.position'),values=[]
  for(let i=0;i<=frames;i++){
   const v=[0,0,0]
   // Circular filtering keeps the first and final pose and their velocities continuous.
   for(let j=-4;j<=4;j++){
    const sample=keys[(i+j+frames)%frames]
    for(let d=0;d<3;d++)v[d]+=sample[d]*(5-Math.abs(j))/25
   }
   if(position)values.push(...v)
   else new T.Quaternion().setFromEuler(new T.Euler(...v)).toArray(values,values.length)
  }
  tracks.push(position?new T.VectorKeyframeTrack(id,times,values):new T.QuaternionKeyframeTrack(id+'.quaternion',times,values))
 }
 return new T.AnimationClip(name,1,tracks)
}
