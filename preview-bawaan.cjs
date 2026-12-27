const {chromium}=require('playwright'),{buildSync}=require('esbuild'),{spawn}=require('child_process')
const code=buildSync({stdin:{resolveDir:process.cwd(),contents:`
import * as T from 'three'
import {prepareCitizens} from './citizens.js'
import {makeAvatar} from './avatar.js'
import {preset} from './wardrobe.js'
window.ready=prepareCitizens().then(()=>{
const render=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
render.setSize(1200,550)
const world=new T.Scene(),camera=new T.OrthographicCamera(-2.48,2.48,1.137,-1.137,.1,20)
const sun=new T.DirectionalLight(0xfff3dc,2.22)
sun.position.set(-4,7,5)
world.add(sun,new T.HemisphereLight(0xfffaff,0xffdfca,1.94))
world.background=new T.Color(0xf7ebda)
camera.position.set(0,2.31,8)
camera.lookAt(0,.895,0)
let actors=[]
window.setup=body=>{
 for(const m of actors)m.dispose()
 actors=[1,2,3].map((bag,i)=>{
  const m=makeAvatar({...preset(2),bag,body,height:1,hat:0,glasses:0,hair:1,top:[6,4,1][i],outfit:0,leg:0,extra:[2,3,0][i]})
  world.add(m.root)
  m.root.position.x=(i-1)*1.54
  const shadow=new T.Mesh(new T.CircleGeometry(.45,32),new T.MeshBasicMaterial({color:0xe5cfb8}))
  shadow.rotation.x=-Math.PI/2
  m.root.add(shadow)
  return m
 })
}
window.setup(0)
window.draw=i=>{
 actors.forEach((m,j)=>{
  m.root.rotation.y=[3.78,-.44,1.02][j]+(i<0?0:Math.PI*2*i/240)
  m.root.userData.pose=i===-2?'sit':''
  m.animate(1/60,i<0?0:i<154?1.22:3.3)
 })
 render.render(world,camera)
 return render.domElement.toDataURL('image/png').split(',')[1]
}
})
`},define:{CITY_GLB:require('./model-assets.cjs')},bundle:true,write:false}).outputFiles[0].text
;(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const page=await browser.newPage()
 await page.addScriptTag({content:code})
 await page.evaluate(()=>window.ready)
 for(const [name,body,i] of [['Bawaan',0,-1],['Bawaan-Besar',4,-1],['Bawaan-Duduk',1,-2]]){
  await page.evaluate(b=>window.setup(b),body)
  require('fs').writeFileSync(name+'.png',Buffer.from(await page.evaluate(i=>window.draw(i),i),'base64'))
 }
 if(!process.argv.includes('--video'))return
 await page.evaluate(()=>window.setup(0))
 const ff=spawn('ffmpeg',['-loglevel','error','-y','-framerate','60','-f','image2pipe','-i','-','-pix_fmt','yuv420p','-crf','17','-movflags','+faststart','Bawaan.mp4'],{stdio:['pipe','ignore','inherit']})
 const done=new Promise(r=>ff.on('close',r))
 for(let i=0;i<240;i++){
  const data=Buffer.from(await page.evaluate(i=>window.draw(i),i),'base64')
  if(!ff.stdin.write(data))await new Promise(r=>ff.stdin.once('drain',r))
 }
 ff.stdin.end()
 if(await done)throw Error('ffmpeg')
}finally{await browser.close()}
})()
