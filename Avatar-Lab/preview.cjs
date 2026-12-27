const {chromium}=require('playwright'),fs=require('fs'),run=require('child_process').execFileSync
;(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
const p=await b.newPage({viewport:{width:480,height:820}})
p.on('pageerror',console.error)
await p.goto(require('url').pathToFileURL(require('path').resolve('Avatar-Lab.html')).href)
await p.waitForFunction(()=>window.pose!==undefined)
await p.waitForSelector('canvas')
const grab=async deg=>Buffer.from(await p.evaluate(d=>{window.pose(d);return document.querySelector('canvas').toDataURL().split(',')[1]},deg),'base64')
for(const [i,d] of [0,90,180,35].entries())fs.writeFileSync('previews/view'+i+'.png',await grab(d))
await p.setViewportSize({width:720,height:1700})
await p.waitForFunction(()=>document.querySelector('canvas').width===720)
for(const [i,d] of [0,35].entries()){
 await p.evaluate(d=>window.pose(d),d)
 const {x,y}=await p.locator('canvas').boundingBox()
 await p.screenshot({path:'previews/face'+i+'.png',clip:{x,y:y+168,width:720,height:560}})
}
run('ffmpeg',['-loglevel','error','-y','-i','previews/face0.png','-i','previews/face1.png','-filter_complex','hstack=inputs=2','previews/Wajah-A.png'])
run('ffmpeg',['-loglevel','error','-y',...Array.from({length:3},(_,i)=>['-i','previews/view'+i+'.png']).flat(),'-filter_complex','hstack=inputs=3','previews/Warga-A.png'])
await p.setViewportSize({width:1100,height:800})
await p.click('#spin');await p.waitForTimeout(850);await p.click('#spin')
await p.screenshot({path:'previews/Lab.png'})
await p.click('#wire')
await p.click('[data-a="90"]')
if(process.argv.includes('video')){
await p.setViewportSize({width:640,height:820})
await p.click('#wire');await p.waitForTimeout(250)
const frames=[]
for(let i=0;i<180;i++)frames.push(await grab(i*2))
run('ffmpeg',['-loglevel','error','-y','-framerate','30','-f','image2pipe','-i','-','-vf','pad=ceil(iw/2)*2:ceil(ih/2)*2','-c:v','libx264','-pix_fmt','yuv420p','-crf','16','-movflags','+faststart','previews/Warga-A-360.mp4'],{input:Buffer.concat(frames)})
}
}finally{await b.close()}
})()

