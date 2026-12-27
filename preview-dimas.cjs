const {chromium}=require('playwright'),{buildSync}=require('esbuild'),{spawn}=require('child_process')
const code=buildSync({stdin:{resolveDir:process.cwd(),contents:`
import {T} from './engine.js'
import {radioHost} from './tokoh.js'
import {opening} from './fm.js'
import {prepareCitizens} from './citizens.js'
window.ready=prepareCitizens().then(()=>{
const render=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
render.setSize(560,560)
const camera=new T.OrthographicCamera(-.78,.78,.78,-.78,.1,40)
camera.position.set(0,2.23,7);camera.lookAt(0,1.46,0)
const scene=new T.Scene(),sun=new T.DirectionalLight(0xfff3de,2.1)
sun.position.set(-3,6,5)
scene.add(sun,new T.HemisphereLight(0xfffaf2,0xffdbbd,1.94))
scene.background=new T.Color(0xffe7b6)
let t=0
const model=radioHost(()=>t,()=>opening(t))
scene.add(model.root)
window.draw=i=>{
 t=i/30
 model.animate(1/30,0)
 model.root.rotation.y=.22+.12*Math.sin(t*1.8)
 render.render(scene,camera)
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
 const ff=spawn('ffmpeg',['-loglevel','error','-y','-framerate','30','-f','image2pipe','-i','-','-i','audio/Welum-FM-01.mp3','-t','8','-pix_fmt','yuv420p','-crf','17','-movflags','+faststart','Dimas-FM.mp4'],{stdio:['pipe','ignore','inherit']})
 const done=new Promise(r=>ff.on('close',r))
 for(let i=0;i<240;i++){
  const data=Buffer.from(await page.evaluate(i=>window.draw(i),i),'base64')
  if(i===33)require("fs").writeFileSync("Dimas-FM.png",data)
  if(!ff.stdin.write(data))await new Promise(r=>ff.stdin.once('drain',r))
 }
 ff.stdin.end()
 if(await done)throw Error('ffmpeg')
}finally{await browser.close()}
})()
