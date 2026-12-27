const {chromium}=require('playwright'),fs=require('fs'),run=require('child_process').execFileSync
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:400,height:760}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(require('url').pathToFileURL(require('path').resolve('Avatar-Lab.html')).href)
 await p.waitForFunction(()=>!!window.sampleMotion)
 const modes=['Diam','Jalan','Lari','Duduk']
 const grab=async (mode,t,a)=>Buffer.from(await p.evaluate(([name,time,angle])=>{
 window.sampleMotion(name,time,angle)
 return document.querySelector('canvas').toDataURL().split(',')[1]
 },[mode,t,a]),'base64')
 const shots=[]
 for(const [i,mode] of modes.entries()){
 await p.click('[data-clip="'+mode+'"]')
 await p.waitForTimeout(250)
 assert.equal(await p.getAttribute('[data-clip="'+mode+'"]','aria-pressed'),'true')
 const path='previews/'+mode+'.png';shots.push('-i',path)
 fs.writeFileSync(path,await grab(mode,[0,0,.04,0][i],[22,65,72,48][i]))
 }
 run('ffmpeg',['-loglevel','error','-y',...shots,'-filter_complex','hstack=inputs=4','previews/Gerak-A.png'])
 if(process.argv.includes('video')){
 await p.setViewportSize({width:640,height:960})
 await p.waitForFunction(()=>document.querySelector('canvas').width===640)
 const frames=[]
 for(const [i,mode] of modes.entries()){
 const count=[60,96,88,84][i]
 for(let j=0;j<count;j++){
 const u=j/count
 frames.push(await grab(mode,j/30,[25*u,25+65*u,90-62*u,28+62*u][i]))
 }}
 run('ffmpeg',['-loglevel','error','-y','-framerate','30','-f','image2pipe','-i','-','-vf','pad=ceil(iw/2)*2:ceil(ih/2)*2','-c:v','libx264','-pix_fmt','yuv420p','-crf','16','-movflags','+faststart','previews/Gerak-A.mp4'],{input:Buffer.concat(frames)})
 }
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
