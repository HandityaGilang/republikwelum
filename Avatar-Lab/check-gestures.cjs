const {chromium}=require('playwright'),assert=require('node:assert/strict'),run=require('child_process').execFileSync
;(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
const p=await browser.newPage({viewport:{width:900,height:846}})
const errors=[]
p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
await p.goto(require('url').pathToFileURL(require('path').resolve('Tokoh-Welum.html')).href)
await p.waitForFunction(()=>window.sampleRoster,null,{timeout:6000})
const gallery=(frames,name,vf)=>run('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-i','-','-vf',vf,'-frames:v','1','previews/'+name+'.png'],{input:Buffer.concat(frames)})
const frames=[]
for(const i of [0,2,4]){
 let prev=0
 for(const [time,deg] of [[0,0],[.6,35],[1.1,0],[1.5,-40],[2.25,0],[2.6,85],[3.1,140],[4.8,20]]){
 const frame=await p.evaluate(([i,dt,deg])=>{
 window.sampleRoster(i,dt,deg)
 return document.querySelector('canvas').toDataURL().split(',')[1]
 },[i,time-prev,deg])
 frames.push(Buffer.from(frame,'base64'))
 prev=time
 }
}
gallery(frames,'Gerak-Studio','crop=350:400:450:26,scale=245:-2,tile=4x6')
if(process.argv.includes('video')){
 await p.reload()
 await p.waitForFunction(()=>window.sampleRoster)
 const video=[]
 for(let j=0;j<168;j+=8){
  const batch=await p.evaluate(start=>{
   const out=[],c=document.createElement('canvas'),ctx=c.getContext('2d')
   c.width=1050;c.height=480
   for(let i=start;i<start+8;i++){
    for(const [n,index] of [0,2,4].entries()){
     window.sampleRoster(index,1/24,Math.sin(i*Math.PI/84)*[65,20,43][n])
     ctx.drawImage(document.querySelector('canvas'),450,20,350,480,350*n,0,350,480)
    }
    out.push(c.toDataURL().split(',')[1])
   }
   return out
  },j)
  video.push(...batch.map(b=>Buffer.from(b,'base64')))
 }
 run('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','24','-i','-','-pix_fmt','yuv420p','-c:v','libx264','-crf','16','-movflags','+faststart','previews/Gerak-Studio.mp4'],{input:Buffer.concat(video)})
}
assert.deepEqual(errors,[])
}finally{await browser.close()}
})()