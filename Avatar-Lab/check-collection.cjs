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

const looks=[
 {hair:12,eyes:8,set:2,tone:7,shoes:1,kicks:3},
 {hair:13,eyes:7,shirt:2,tone:3,pants:2,skin:3},
 {hair:14,eyes:7,iris:4,dye:4,shirt:3,tone:2,pants:3},
 {hair:15,eyes:6,iris:3,dye:1,set:2,tone:3},
 {hair:16,eyes:6,iris:4,dye:2,set:1,tone:4,shoes:2,detail:1},
 {hair:17,eyes:9,iris:2,shirt:4,tone:5,pants:5,cloth:1,detail:1},
 {hair:9,body:4,eyes:9,detail:1,set:1,tone:2},
 {hair:8,body:4,eyes:8,set:2,tone:4},
 {hair:11,eyes:6,detail:1,scarf:1,pants:5,shirt:5,tone:6,cloth:5},
 {hair:9,body:4,set:2,tone:1},
 {hair:9,body:4,set:1,tone:5},
 {hair:16,body:4,pants:5,shirt:4,tone:2}]
const gallery=(frames,name,vf)=>run('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-i','-','-vf',vf,'-frames:v','1','previews/'+name+'.png'],{input:Buffer.concat(frames)})
const frames=[],faces=[],motion=[]
const capture=async()=>Buffer.from(await p.evaluate(()=>document.querySelector('canvas').toDataURL().split(',')[1]),'base64')
for(const [i,look] of looks.entries()){
 await p.click('#reset')
 await edit(look)
 await snap('Diam',0,[0,12,-15,10,0,0,10,-16,0,90,145,35][i])
 frames.push(await capture())
 if([0,2,4,5].includes(i)){
  await p.click('#tabs button:text-is("Wajah")')
  await snap()
  faces.push(await capture())
  await p.click('#tabs button:text-is("Tubuh")')
 }
 if([4,6,9,11].includes(i))for(const mode of ['Jalan','Duduk','Lari']){
  await snap(mode,.06,i===9?85:28)
  motion.push(await capture())
 }
}
gallery(frames,'Koleksi','crop=380:ih,scale=260:-2,tile=6x2')
gallery(faces,'Mata-Baru','crop=420:220:(iw-420)/2:(ih-220)/2+38,scale=320:-2,tile=4x1')
gallery(motion,'Koleksi-Gerak','crop=400:ih,scale=210:-2,tile=3x4')
await p.click('#reset')
await edit({pants:5,set:1,hair:9,eyes:9})
await p.click('#save')
await p.reload()
await p.waitForFunction(()=>window.sampleMotion)
await p.click('#tabs button:text-is("Busana")')
assert.equal(await p.getAttribute('[data-slot=set][data-index="1"]','aria-pressed'),'true')
await edit({set:0})
await p.click('#tabs button:text-is("Busana")')
assert.equal(await p.getAttribute('[data-slot=pants][data-index="5"]','aria-pressed'),'true')
assert.deepEqual(errors,[])
}finally{await browser.close()}
})()