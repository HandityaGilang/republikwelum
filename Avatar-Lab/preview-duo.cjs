const {chromium}=require('playwright'),fs=require('fs'),run=require('child_process').execFileSync,assert=require('node:assert/strict')
;(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const p=await b.newPage({viewport:{width:390,height:830}})
 const errors=[]
 p.on('pageerror',e=>{console.error(e);errors.push(e.message)})
 await p.goto(require('url').pathToFileURL(require('path').resolve('Avatar-Lab.html')).href)
 await p.waitForFunction(()=>window.sampleMotion!==undefined)
 const snap=async(mode,time,a)=>Buffer.from(await p.evaluate(args=>{
  window.sampleMotion(...args)
  return document.querySelector('canvas').toDataURL().split(',')[1]
 },[mode,time,a]),'base64')
 const gallery=(frames,name)=>run('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-i','-','-vf','tile='+frames.length+'x1','-frames:v','1','previews/'+name+'.png'],{input:Buffer.concat(frames)})
 await p.selectOption('#citizen','1')
 assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth))
 gallery([await snap('Diam',0,0),await snap('Jalan',.05,60),await snap('Lari',.08,175),await snap('Duduk',.4,32)],'Hijab')
 await p.screenshot({path:'previews/Studio-mobile.png'})
 await p.click('#closeup')
 assert.equal(await p.locator('#mood,#blink,#talk').count(),0)
 const shots=[]
 for(const id of ['0','1']){
  const data=fs.readFileSync('models/Warga-A'+(id==='1'?'-Hijab':'')+'.glb')
  const gltf=JSON.parse(data.subarray(20,20+data.readUInt32LE(12)))
  assert(gltf.meshes.every(m=>m.primitives.every(p=>!p.targets)))
  assert(gltf.animations.every(a=>a.channels.every(c=>c.target.path!=='weights')))
  await p.selectOption('#citizen',id)
  shots.push(await snap('Diam',0,0))
 }
 gallery(shots,'Avatar')
 assert.deepEqual(errors,[])
 console.log('OK: both models have fixed faces')
}finally{await b.close()}
})()
