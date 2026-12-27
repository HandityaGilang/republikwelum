const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),run=require('child_process').execFileSync
;(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
const p=await browser.newPage({viewport:{width:1150,height:790}})
const errors=[]
p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
p.setDefaultTimeout(6000)
const url=require('url').pathToFileURL(require('path').resolve('Avatar-Lab.html')).href
await p.goto(url)
await p.waitForFunction(()=>window.sampleMotion)
const snap=async(mode='Diam',time=0,deg=0)=>p.evaluate(args=>window.sampleMotion(...args),[mode,time,deg])
const edit=options=>p.evaluate(options=>{
 for(const [slot,value] of Object.entries(options)){
  for(const tab of document.querySelectorAll('#tabs button')){
   tab.click()
   const b=document.querySelector('[data-slot="'+slot+'"][data-index="'+value+'"]')
   if(b){if(b.disabled)throw Error(slot+' disabled');b.click();break}
   if(tab===tab.parentElement.lastChild)throw Error(slot+' missing')
  }
 }
 document.querySelector('#tabs button').click()
},options)
await snap()
await p.screenshot({path:'previews/Starter.png'})
const outfits=[
 {hair:0,eyes:0,iris:3,shirt:3,pants:2},
 {hair:2,body:4,eyes:2,nose:1,iris:2,lip:4,shirt:2,tone:2,pants:3,shoes:3},
 {hair:5,eyes:5,iris:4,nose:3,lip:1,skin:3,shirt:1,tone:1},
 {hair:6,dye:1,eyes:1,iris:2,lip:2,skin:4,shirt:0,tone:3,pants:3,shoes:3},
 {hair:7,eyes:3,lip:3,iris:5,dye:4,shirt:2,tone:4,pants:2,cloth:3},
 {hair:3,eyes:4,iris:3,detail:1,nose:2,lip:5,shirt:4,pants:4,tone:5,shoes:3},
 {hair:8,eyes:1,iris:4,detail:1,nose:2,lip:4,dye:2,skin:1,shirt:5,tone:2,pants:4,cloth:4},
 {hair:9,eyes:3,iris:2,detail:1,lip:2,skin:3,shirt:4,tone:6,pants:1,cloth:2},
 {hair:10,eyes:2,iris:5,detail:1,lip:0,dye:1,shirt:3,tone:3,pants:3,shoes:3},
 {hair:1,shirt:1,tone:1,pants:1,cloth:2,eyes:4,detail:1,iris:3},
 {hair:11,scarf:1,eyes:3,iris:2,detail:1,shirt:5,tone:6,pants:1,cloth:5,shoes:2},
 {hair:4,body:4,eyes:1,iris:3,shirt:4,tone:5,pants:4,ear:1,lip:4}
]
const frames=[],video=[],faces=[]
for(const [i,opts] of outfits.entries()){
 await p.click('#reset')
 await edit(opts)
 await snap('Diam',0,[0,-32,20,-10,10,0][i%6])
 console.log(i,await p.innerText('#count'))
 frames.push(await p.locator('#stage').screenshot())
 if(i<6){
  await p.click('#tabs button:text-is("Wajah")')
  await snap()
  faces.push(await p.locator('#stage').screenshot())
  await p.click('#tabs button:text-is("Tubuh")')
 }
 if(process.argv.includes('video')&&[1,4,6,10,11].includes(i)){
  const mode=['Jalan','Lari','Jalan','Diam','Duduk'][[1,4,6,10,11].indexOf(i)]
  for(let j=0;j<48;j++){
   const data=await p.evaluate(([mode,j])=>{
    window.sampleMotion(mode,j/24,-40+j*80/47)
    return document.querySelector('canvas').toDataURL().split(',')[1]
   },[mode,j])
   video.push(Buffer.from(data,'base64'))
  }
  await snap('Diam',0,20)
 }
 if(i===2){
 await p.click('#tabs button:text-is("Busana")')
 await p.screenshot({path:'previews/Starter-Busana.png'})
 }
}
const gallery=(frames,name)=>run('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-i','-','-vf','crop=380:ih,scale=270:-2,tile=6x2','-frames:v','1','previews/'+name+'.png'],{input:Buffer.concat(frames)})
gallery(frames,'Starter-Pilihan')
run('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-i','-','-vf','crop=420:280:(iw-420)/2:(ih-280)/2+50,tile=3x2','-frames:v','1','previews/Starter-Wajah.png'],{input:Buffer.concat(faces)})
if(video.length)run('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','24','-i','-','-vf','crop=512:trunc(ih/2)*2','-c:v','libx264','-pix_fmt','yuv420p','-crf','16','-movflags','+faststart','previews/Starter.mp4'],{input:Buffer.concat(video)})
await p.click('#save')
const saved=await p.evaluate(()=>localStorage.getItem('welum.lab.starter.v1'))
assert.equal(JSON.parse(saved).hair,4)
await p.reload()
await p.waitForFunction(()=>window.sampleMotion)
await p.click('#tabs button:text-is("Rambut")')
assert.equal(await p.getAttribute('[data-slot=hair][data-index="4"]','aria-pressed'),'true')
await p.setViewportSize({width:390,height:844})
await p.click('#tabs button:text-is("Busana")')
await snap('Duduk',.1,30)
await p.screenshot({path:'previews/Starter-mobile.png'})
assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth))
await p.click('#random')
await p.click('#reset')
assert.equal(await p.inputValue('#citizen'),'0')
assert.deepEqual(errors,[])
}finally{await browser.close()}
})()
