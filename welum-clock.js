// Accelerated time is the default for offline testing. The optional HTTP
// mode samples the server clock and advances it with a monotonic timer.
export function welumClock(server=false){
 let sample=null,origin=0

 async function sync(){
  const sent=performance.now()
  try{
   const response=await fetch('/welum-time',{cache:'no-store'})
   if(!response.ok)return
   const {epoch}=await response.json()
   if(!Number.isFinite(epoch))return
   origin=(sent+performance.now())/2
   sample=epoch
  }catch{} // Keep the previous sample if the network drops.
 }
 if(server){sync();setInterval(sync,60000)}
 return {
  get live(){return sample!==null},
  minute(elapsed,stage,until){
   if(sample!==null)return Math.floor((sample+performance.now()-origin)/60000+420)%1440
   const base=[960,1080,1260,1920,2400]
   const t=Math.min(1,Math.max(0,1-(until-elapsed)/70))
   return Math.floor(base[stage]+t*(base[stage+1]-base[stage]))%1440
  }
 }
}
export function stageFor(minute){
 return minute<360||minute>=1260?2:minute>=1080?1:minute>=960?0:3
}
