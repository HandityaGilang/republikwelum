const {chromium}=require('playwright'),{buildSync}=require('esbuild'),{spawn}=require('child_process')
const code=buildSync({stdin:{resolveDir:require('path').resolve('src'),contents:`
import {T,world,batch,sync} from './engine.js'
import {citizen} from './life.js'
import {warteg} from './warteg.js'
import {box,town} from './engine.js'
const render=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
render.setSize(640,400)
const camera=new T.OrthographicCamera(-1.95,1.95,1.219,-1.219,.1,20)
const sun=new T.DirectionalLight(0xffebc7,1.86)
sun.position.set(-17,26,11)
world.add(sun,new T.HemisphereLight(0xfff8f1,0xffdfcd,1.86))
world.background=new T.Color(0xffe1ad)
warteg()
box(town,0xf0d0af,24,.021,2.5,40,.08,29)
box(town,0x505561,24,.04,7.3,40,.092,8.5)
for(let i=0;i<24;i++)box(town,i%2?0xffedc7:0x173c41,18+i*.5,.095,3.06,.495,.095,.13)
const p=citizen('Banyu',2,21.55,2.46)
${process.argv.includes('--style')?'p.apply({...p.look,outfit:6,leg:3,top:6,extra:0,bottom:4,bag:0,height:1,hat:1})':''}
p.g.rotation.y=Math.PI/2
p.model.root.userData.close=true
batch();sync()
window.draw=i=>{
 const dt=1/30,speed=i>=12&&i<124?1.21:0
 p.g.position.x+=speed*dt
 p.move(dt,speed*dt,0)
 const x=p.g.position.x+.16
 camera.position.set(x+3.55,2.19,10)
 camera.lookAt(x,1.045,2.46)
 render.render(world,camera)
 return render.domElement.toDataURL('image/png').split(',')[1]
}
`},bundle:true,write:false}).outputFiles[0].text
;(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const page=await browser.newPage()
 await page.addScriptTag({content:code})
 const ff=spawn('ffmpeg',['-loglevel','error','-y','-framerate','30','-f','image2pipe','-i','-','-pix_fmt','yuv420p','-crf','17','-movflags','+faststart',process.argv.includes('--style')?'docs/screenshots/Busana-Welum.mp4':'docs/screenshots/Jalan-Welum.mp4'],{stdio:['pipe','ignore','inherit']})
 const done=new Promise(r=>ff.on('close',r))
 for(let i=0;i<146;i++){
  const data=Buffer.from(await page.evaluate(i=>window.draw(i),i),'base64')
  if(!ff.stdin.write(data))await new Promise(r=>ff.stdin.once('drain',r))
 }
 ff.stdin.end()
 if(await done)throw Error('ffmpeg')
}finally{await browser.close()}
})()
