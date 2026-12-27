const {spawn}=require('child_process')
const {chromium}=require('playwright'),{buildSync}=require('esbuild')
const code=buildSync({stdin:{resolveDir:process.cwd(),contents:`
import * as T from 'three'
import {makeAvatar} from './avatar.js'
import {preset} from './wardrobe.js'
import {prepareCitizens} from './citizens.js'
window.ready=prepareCitizens().then(()=>{
const render=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
render.setSize(320,384)
const camera=new T.OrthographicCamera(-.98,.98,2.222,-.111,.1,20)
const stage=new T.Scene()
const sun=new T.DirectionalLight(0xfff1e0,1.91),rim=new T.DirectionalLight(0xffedd3,2.12)
sun.position.set(-3,4,5);rim.position.set(3,3,-3)
stage.add(sun,rim,new T.HemisphereLight(0xfffafa,0xffe2cf,1.8))
camera.position.set(0,.73,5)
camera.lookAt(0,0,0)
const cv=document.createElement('canvas')
cv.width=960;cv.height=384
const ctx=cv.getContext('2d')
const looks=[
 [2,{outfit:6,fit:2,leg:3,top:6,extra:0,bottom:4,bag:0,height:1,hat:1},0xf9cb87],
 [1,{outfit:8,leg:4,fit:0,height:1},0xf0d8db],
 [3,{body:1,outfit:9,inner:4,top:1,bottom:0,leg:2,tint:6,extra:2},0xa9d3e6]]
for(const r of [.24,.33,.405]){
 const shadow=new T.Mesh(new T.CircleGeometry(r,26),new T.MeshBasicMaterial({color:0x624b49,transparent:true,opacity:.118,depthWrite:false}))
 shadow.rotation.x=-Math.PI/2;stage.add(shadow)
}
const models=looks.map(([id,tweaks])=>makeAvatar({...preset(id),...tweaks}))
window.frame=i=>{
 for(const [j,m] of models.entries()){
 stage.add(m.root)
 m.root.rotation.y=.23+Math.PI*2*(i/180-Math.sin(i/180*Math.PI*2)/(2*Math.PI))
 m.animate(1/30,i>=8&&i<165?1.19:0,true)
 stage.background=new T.Color(looks[j][2])
 render.render(stage,camera)
 ctx.drawImage(render.domElement,j*320,0)
 stage.remove(m.root)
 }
 return cv.toDataURL().split(',')[1]
}
})
`},define:{CITY_GLB:require('./model-assets.cjs')},bundle:true,write:false}).outputFiles[0].text
;(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const page=await browser.newPage()
 await page.addScriptTag({content:code})
 await page.evaluate(()=>window.ready)
 const ff=spawn('ffmpeg',['-loglevel','error','-y','-framerate','30','-f','image2pipe','-i','-','-pix_fmt','yuv420p','-crf','17','-movflags','+faststart','Fashion-Welum.mp4'],{stdio:['pipe','ignore','inherit']})
 const done=new Promise(r=>ff.on('close',r))
 for(let i=0;i<180;i++){
  const data=Buffer.from(await page.evaluate(i=>window.frame(i),i),'base64')
  if(!ff.stdin.write(data))await new Promise(r=>ff.stdin.once('drain',r))
 }
 ff.stdin.end()
 if(await done)throw Error('ffmpeg')
}finally{await browser.close()}
})()
