const {chromium}=require('playwright'),{buildSync}=require('esbuild')
const code=buildSync({stdin:{resolveDir:process.cwd(),contents:`
import * as T from 'three'
import {makeAvatar} from './avatar.js'
import {preset} from './wardrobe.js'
import {prepareCitizens} from './citizens.js'
window.ready=prepareCitizens().then(()=>{
const render=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
render.setSize(420,500)
const camera=new T.OrthographicCamera(-.54,.54,1.665,.38,.1,20)
const stage=new T.Scene()
const sun=new T.DirectionalLight(0xfff1e0,1.91),rim=new T.DirectionalLight(0xffedd3,2.12)
sun.position.set(-3,4,5);rim.position.set(3,3,-3)
stage.add(sun,rim,new T.HemisphereLight(0xfffafa,0xffe2cf,1.8))
camera.position.set(0,.32,5)
camera.lookAt(0,0,0)
const cv=document.createElement('canvas')
cv.width=1260;cv.height=1000
const ctx=cv.getContext('2d')
const looks=[2,4,6,1,8,9].map((outfit,i)=>[0,{outfit,fit:1,body:0,inner:4,top:[5,1,6,2,7,3][i],bag:0,hat:0},[0xffdfad,0xbde5da,0xfad1b0,0xbfddea,0xffdfad,0xbde5da][i]])
for(const r of [.24,.33,.405]){
 const shadow=new T.Mesh(new T.CircleGeometry(r,26),new T.MeshBasicMaterial({color:0x624b49,transparent:true,opacity:.118,depthWrite:false}))
 shadow.rotation.x=-Math.PI/2;stage.add(shadow)
}
for(const [i,[id,tweaks,color]] of looks.entries()){
 const model=makeAvatar({...preset(id),...tweaks})
 stage.add(model.root)
 model.root.rotation.y=${process.argv.includes('--side')?.89:0}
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
 await page.locator('canvas').screenshot({path:process.argv.includes('--side')?'Kerah-Samping.jpg':'Kerah-Welum.jpg',quality:96,timeout:5000})
}finally{await browser.close()}
})()
