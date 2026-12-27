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
const frames=[]
for(let body=0;body<5;body++)for(let shirt=0;shirt<6;shirt++){
 await edit({body,shirt,tone:[3,1,2,0,5,4][shirt],pants:shirt===4?4:body%4,hair:body===3?11:2})
 await snap(process.argv[2]||'Diam',.06,+(process.argv[3]||0))
 frames.push(Buffer.from(await p.evaluate(()=>document.querySelector('canvas').toDataURL().split(',')[1]),'base64'))
}
run('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-i','-','-vf','crop=380:340:(iw-380)/2:(ih-340)/2+'+(process.argv[2]==='Duduk'?80:0)+',scale=250:-2,tile=6x5','-frames:v','1','previews/Fit-'+(process.argv[2]||'Diam')+'.png'],{input:Buffer.concat(frames)})
assert.deepEqual(errors,[])
}finally{await browser.close()}
})()