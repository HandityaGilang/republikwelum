const {chromium}=require('playwright'),{buildSync}=require('esbuild'),{spawn}=require('child_process')
const code=buildSync({stdin:{resolveDir:process.cwd(),contents:`
import {T,world,batch,sync} from './engine.js'
import {cityFigures} from './tokoh.js'
import {box,town,tube} from './engine.js'
import {prepareCitizens} from './citizens.js'
window.ready=prepareCitizens().then(()=>{
const render=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
render.setSize(1200,480)
const camera=new T.OrthographicCamera(-4.5,4.5,1.8,-1.8,.1,40)
camera.position.set(0,4.6,16);camera.lookAt(0,1.11,0)
const sun=new T.DirectionalLight(0xffebc7,2.1)
sun.position.set(-8,13,10)
world.add(sun,new T.HemisphereLight(0xfff8f1,0xffdfcd,1.91))
world.background=new T.Color(0xffe7b6)
const {cast}=cityFigures(camera)
for(const [i,p] of cast.entries()){
 const x=(i-2)*1.77
 p.g.position.set(x,.103,0);p.g.rotation.y=(2-i)*.09
 const c=[0x327373,0x67478c,0xc9543f,0x59823d,0x28769c][i]
 tube(town,c,x,-.02,0,.845,.234,1,40)
 tube(town,0xffedbd,x,.084,0,.822,.028,1,40)
}
batch();sync()
const frame=document.createElement('canvas');frame.width=1200;frame.height=480
const ctx=frame.getContext('2d')
window.draw=i=>{
 for(const p of cast)p.model.animate(1/30,0)
 render.render(world,camera)
 ctx.drawImage(render.domElement,0,0)
 ctx.textAlign='center';ctx.fillStyle='#144347';ctx.font='bold 22px Arial'
 cast.forEach((p,i)=>ctx.fillText(p.name,600+(i-2)*236,457))
 return frame.toDataURL('image/png').split(',')[1]
}
})
`},define:{CITY_GLB:require('./model-assets.cjs')},bundle:true,write:false}).outputFiles[0].text
;(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const page=await browser.newPage()
 await page.addScriptTag({content:code})
 await page.evaluate(()=>window.ready)
 const ff=spawn('ffmpeg',['-loglevel','error','-y','-framerate','30','-f','image2pipe','-i','-','-pix_fmt','yuv420p','-crf','17','-movflags','+faststart','Gerak-Tokoh.mp4'],{stdio:['pipe','ignore','inherit']})
 const done=new Promise(r=>ff.on('close',r))
 for(let i=0;i<240;i++){
  const data=Buffer.from(await page.evaluate(i=>window.draw(i),i),'base64')
  if(i===33)require("fs").writeFileSync("Gerak-Tokoh.png",data)
  if(!ff.stdin.write(data))await new Promise(r=>ff.stdin.once('drain',r))
 }
 ff.stdin.end()
 if(await done)throw Error('ffmpeg')
}finally{await browser.close()}
})()
