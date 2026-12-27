// Bake the shop customers from the same rigs as the live city, so work scenes need no WebGL context.
const {chromium}=require('playwright'),fs=require('node:fs'),{buildSync}=require('esbuild')
;(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const p=await browser.newPage()
 const js=buildSync({stdin:{contents:`
 import * as T from 'three'
 import {prepareCitizens} from './citizens.js'
 import {makeAvatar} from './avatar.js'
 import {preset} from './wardrobe.js'
 window.buildGallery=async()=>{
 await prepareCitizens()
 const r=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true})
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,15)
 const sun=new T.DirectionalLight(0xfff4e6,1.85)
 sun.position.set(-3,6,5);scene.add(sun,new T.HemisphereLight(0xfffaff,0xffe4c3,1.85))
 function render(look,guest){
  const avatar=makeAvatar(look)
  scene.add(avatar.root)
  const y=guest?avatar.eyeLevel-.022:.94,half=guest?.555:1.06
  const w=guest?half:.67
  r.setSize(guest?240:268,guest?240:424)
  Object.assign(camera,{left:-w,right:w,top:half,bottom:-half})
  camera.position.set(0,y+.15,5);camera.lookAt(0,y,0);camera.updateProjectionMatrix()
  avatar.animate(.03,0)
  r.render(scene,camera)
  const data=r.domElement.toDataURL('image/webp',.94)
  avatar.dispose()
  return data
 }
 const customers=[]
 for(let i=0;i<12;i++){
  const base={...preset(i),hair:[0,2,3,6,4,1,5,23,20,26,24,7][i],hat:0,glasses:i%4===1?1:0,bag:0}
  customers.push([render({...base,mouth:0,eyes:i%3},true),render({...base,mouth:1,eyes:3},true),render({...base,mouth:5,eyes:7},true)])
 }
 const citizens=[]
 for(let i=0;i<38;i++)citizens.push(render(preset(i),false))
 return {customers,citizens}
 }`,resolveDir:process.cwd()},define:{CITY_GLB:require('./model-assets.cjs')},bundle:true,write:false}).outputFiles[0].text
 await p.addScriptTag({content:js})
 const {customers,citizens}=await p.evaluate(()=>buildGallery())
 fs.writeFileSync('warteg-guests.json',JSON.stringify(customers))
 for(const [list,cols,w,h,name] of [[citizens,8,180,285,'Warga-Baru'],[customers.flat(),6,128,128,'Pelanggan-Baru']]){
  const data=await p.evaluate(async({list,cols,w,h})=>{
   const c=document.createElement('canvas');c.width=cols*w;c.height=Math.ceil(list.length/cols)*h
   const ctx=c.getContext('2d');ctx.fillStyle='#f6ead4';ctx.fillRect(0,0,c.width,c.height)
   for(const [i,src] of list.entries()){
    const image=new Image();image.src=src;await image.decode()
    ctx.drawImage(image,(i%cols)*w,Math.floor(i/cols)*h,w,h)
   }
   return c.toDataURL().split(',')[1]
  },{list,cols,w,h})
  fs.writeFileSync(name+'.png',Buffer.from(data,'base64'))
 }
}finally{await browser.close()}
})()
