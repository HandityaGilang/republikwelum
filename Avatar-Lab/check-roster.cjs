const {chromium}=require('playwright'),assert=require('node:assert/strict'),run=require('child_process').execFileSync
;(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
const p=await browser.newPage({viewport:{width:900,height:846}})
const errors=[]
p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
await p.goto(require('url').pathToFileURL(require('path').resolve('Tokoh-Welum.html')).href)
await p.waitForFunction(()=>window.sampleRoster,null,{timeout:6000})
const frames=[],angles=[]
for(let i=0;i<5;i++){
 for(const deg of [0,55]){
 const frame=await p.evaluate(([i,deg])=>{
 window.sampleRoster(i,deg?1.8:0,deg)
 return document.querySelector('canvas').toDataURL().split(',')[1]
 },[i,deg])
 ;(deg?angles:frames).push(Buffer.from(frame,'base64'))
 }
}
const gallery=(frames,name,vf)=>run('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-i','-','-vf',vf,'-frames:v','1','previews/'+name+'.png'],{input:Buffer.concat(frames)})
gallery(frames,'Tokoh-Banding','crop=trunc(ih*1.21/2)*2:ih,scale=512:-2,split[l][r];[l]crop=256:ih:0:0,tile=5x1[old];[r]crop=256:ih:256:0,tile=5x1[new];[old][new]vstack')
for(const [list,name] of [[frames,'Tokoh'],[angles,'Tokoh-Pose']])gallery(list,name,'crop=trunc(ih*.64/2)*2:ih:iw/2:0,scale=272:-2,tile=5x1')
await p.click('#face')
const portraits=[]
for(let i=0;i<5;i++){
 await p.click('nav button:nth-child('+(i+1)+')')
 portraits.push(Buffer.from(await p.evaluate(()=>document.querySelector('canvas').toDataURL().split(',')[1]),'base64'))
}
gallery(portraits,'Wajah-Tokoh','crop=iw/2:350:iw/2:(ih-350)/2,scale=300:-2,tile=5x1')
await p.screenshot({path:'previews/Detail-Tokoh.png'})
await p.click('#face')
await p.click('nav button:nth-child(2)')
assert.equal(await p.locator('nav button').count(),5)
await p.click('#side')
await p.click('#front')
await p.evaluate(()=>window.sampleRoster(1,5.6))
await p.click('#pause')
await p.waitForTimeout(150)
await p.screenshot({path:'previews/Studio-Tokoh.png'})
assert.deepEqual(errors,[])
}finally{await browser.close()}
})()
