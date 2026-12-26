// Short synthesized effects, initialized by the start button.
export function workSounds(job){
 let ctx
 function start(){
  try{ctx=new AudioContext();ctx.resume().catch(()=>{})}catch{}
 }
 function pop(from,to,len,volume,delay=0){
  if(!ctx||ctx.state!=='running')return
  const t=ctx.currentTime+delay,o=ctx.createOscillator(),g=ctx.createGain()
  o.frequency.setValueAtTime(from,t)
  o.frequency.exponentialRampToValueAtTime(to,t+len)
  g.gain.setValueAtTime(.0001,t)
  g.gain.exponentialRampToValueAtTime(volume,t+.006)
  g.gain.exponentialRampToValueAtTime(.0001,t+len)
  o.connect(g);g.connect(ctx.destination)
  o.start(t);o.stop(t+len+.01)
 }
 function success(){
  if(job==='farm'){
   for(let i=0;i<6;i++)pop(240+Math.random()*350,1300,.145,.11,i*.057)
  }else if(job==='bar'){
   pop(1380,1375,.46,.105);pop(2940,2930,.28,.045)
  }else if(job==='warteg'){
   pop(810,1880,.105,.13);pop(1770,1760,.37,.095,.095);pop(3440,3400,.17,.03,.095)
  }else{
   pop(210,84,.13,.13);pop(1110,1120,.44,.115,.08);pop(2520,2500,.25,.04,.08)
  }
 }
 return {start,success,land:()=>pop(320,110,.12,.1)}
}
