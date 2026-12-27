const {chromium}=require('playwright'),{buildSync}=require('esbuild')
const code=buildSync({stdin:{resolveDir:process.cwd(),contents:`
import * as T from 'three'
import {makeAvatar} from './avatar.js'
import {preset} from './wardrobe.js'
import {prepareCitizens} from './citizens.js'
window.ready=prepareCitizens().then(()=>{
const render=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
render.setSize(420,500)
const camera=new T.OrthographicCamera(-.98,.98,2.222,-.111,.1,20)
const stage=new T.Scene()
const sun=new T.DirectionalLight(0xfff1e0,1.91),rim=new T.DirectionalLight(0xffedd3,2.12)
sun.position.set(-3,4,5);rim.position.set(3,3,-3)
stage.add(sun,rim,new T.HemisphereLight(0xfffafa,0xffe2cf,1.8))
camera.position.set(0,.73,5)
camera.lookAt(0,0,0)
const cv=document.createElement('canvas')
cv.width=1260;cv.height=1000
const ctx=cv.getContext('2d')
const looks=[
 [2,{outfit:6,fit:2,leg:3,top:6,extra:0,bottom:4,bag:0,height:1,hat:1},0xf9cb87],
 [1,{height:1,leg:4,fit:0},0xf0d8db],
 [5,{body:0,height:1,hat:0,glasses:0,extra:2},0xaed9ce],
 [3,{body:1,outfit:9,inner:4,top:1,bottom:0,leg:2,tint:6,extra:2},0xa9d3e6],
 [7,{outfit:3,fit:2,leg:5,glasses:0,top:0,extra:0,bottom:0,bag:1},0xf2c4a3],
 [4,{outfit:1,inner:4,leg:1,top:2,bottom:1,bag:0,extra:3,height:1},0xf3dfaa]]
for(const r of [.24,.33,.405]){
 const shadow=new T.Mesh(new T.CircleGeometry(r,26),new T.MeshBasicMaterial({color:0x624b49,transparent:true,opacity:.118,depthWrite:false}))
 shadow.rotation.x=-Math.PI/2;stage.add(shadow)
}
for(const [i,[id,tweaks,color]] of looks.entries()){
 const model=makeAvatar({...preset(id),...tweaks})
 stage.add(model.root)
 model.root.rotation.y=[.42,.02,-.37,.32,-.48,-.16][i]
 model.animate(.24,0,true)
 stage.background=new T.Color(color)
 render.render(stage,camera)
 ctx.drawImage(render.domElement,(i%3)*420,Math.floor(i/3)*500)
 model.dispose()
}
document.body.replaceChildren(cv)
})
`},define:{CITY_GLB:require('./model-assets.cjs')},bundle:true,write:false}).outputFiles[0].text
;(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:1260,height:1000}})
 page.on('pageerror',console.error)
 await page.addScriptTag({content:code})
 await page.evaluate(()=>window.ready)
 await page.locator('canvas').screenshot({path:'Studio-Welum.jpg',quality:96,timeout:5000})
}finally{await browser.close()}
})()
