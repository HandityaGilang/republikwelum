const {chromium}=require('playwright'),{buildSync}=require('esbuild'),fs=require('fs')
const code=buildSync({stdin:{resolveDir:process.cwd(),contents:`
import {T} from './engine.js'
import {profiles} from './tokoh.js'
import {makeAvatar} from './avatar.js'
import {preset} from './wardrobe.js'
import {prepareCitizens} from './citizens.js'
window.poster=async()=>{
 await prepareCitizens()
 const render=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true})
 render.setSize(1000,1000)
 const camera=new T.OrthographicCamera(-.94,.94,.94,-.94,.1,40)
 camera.position.set(0,2.24,7);camera.lookAt(0,1.34,0)
 const scene=new T.Scene(),sun=new T.DirectionalLight(0xfff3de,2.3)
 sun.position.set(-3,6,5)
 scene.add(sun,new T.HemisphereLight(0xfffaf2,0xffdbbd,2.1))
 const p=profiles.find(p=>p.name==='Bapak Negara')
 const model=makeAvatar({...preset(0),hat:0,bag:0,detail:0,...p.look},p.design)
 scene.add(model.root)
 model.animate(1.18,0)
 model.root.rotation.y=-.27
 render.render(scene,camera)
 const canvas=document.createElement('canvas');canvas.width=1608;canvas.height=800
 const c=canvas.getContext('2d'),gold='#ffce4d',white='#fff6dc',dark='#0a393c'
 const bg=c.createLinearGradient(0,0,1500,400)
 bg.addColorStop(0,'#063f43');bg.addColorStop(.6,'#0b7869');bg.addColorStop(1,'#32a68a')
 c.fillStyle=bg;c.fillRect(0,0,1608,800)
 function disk(x,y,r,fill){c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
 function star(x,y,r,fill){
  c.fillStyle=fill;c.beginPath()
  for(let i=0;i<10;i++){const a=i*Math.PI/5,u=r*(i%2?.47:1);c.lineTo(x+u*Math.sin(a),y-u*Math.cos(a))}
  c.fill()
 }
 c.save();c.translate(1210,470)
 for(let i=0;i<26;i++){
  c.rotate(Math.PI/13);c.fillStyle='#ffed9c19'
  c.beginPath();c.moveTo(0,0);c.lineTo(810,-50);c.lineTo(810,50);c.fill()
 }
 c.restore()
 disk(1210,462,342,'#ffe8a0');disk(1210,462,332,'#f7a637')
 disk(1210,472,314,gold)
 for(const [x,y,r] of [[868,158,27],[1501,94,32],[1557,170,13],[929,90,12],[829,618,17]])star(x,y,r,white)
 for(let i=0;i<36;i++){
  c.fillStyle='#136058';let y=710-40*Math.sin(i*.38)-36*Math.cos(i*1.32)
  c.fillRect(46*i,y,47,200)
  c.fillStyle='#48a885'
  for(let j=0;j<2;j++)c.fillRect(46*i+9+j*15,y+10,8,10)
 }
 c.fillStyle=dark;c.beginPath();c.moveTo(0,689);c.bezierCurveTo(341,614,595,821,1019,692);c.lineTo(1608,660);c.lineTo(1608,800);c.lineTo(0,800);c.fill()
 function text(s,x,y,size,color,max){
  c.font='700 '+size+'px Welum';c.fillStyle=color;c.fillText(s,x,y,max)
 }
 star(113,114,41,gold)
 c.letterSpacing='6px';text('REPUBLIK WELUM',181,131,49,white,606);c.letterSpacing='0px'
 c.fillStyle=gold;c.fillRect(84,175,694,6)
 for(const [s,y,size,color,w] of [['Bekerja untuk',319,109,white,735],['Masa Depan',455,134,white,753],['Sejahtera!',601,157,gold,753]]){
  text(s,82,y+10,size,dark,w);text(s,82,y,size,color,w)
 }
 const img=render.domElement
 c.shadowColor='#57371255';c.shadowOffsetY=10;c.shadowBlur=17
 c.drawImage(img,774,6,861,861)
 c.shadowBlur=0;c.shadowColor='transparent'
 c.fillStyle='#b93a2c';c.beginPath();c.roundRect(942,682,546,88,44);c.fill()
 c.strokeStyle=white;c.lineWidth=5;c.stroke()
 c.textAlign='center';text('BAPAK NEGARA',1215,747,57,white,447)
 c.fillStyle=gold;c.fillRect(0,786,1608,14)
 return canvas.toDataURL('image/jpeg',.945).split(',')[1]
}
`},define:{CITY_GLB:require('./model-assets.cjs')},bundle:true,write:false}).outputFiles[0].text
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
  const page=await browser.newPage()
  const font=fs.readFileSync('node_modules/@fontsource/fredoka/files/fredoka-latin-700-normal.woff2').toString('base64')
  await page.addStyleTag({content:'@font-face{font-family:Welum;font-weight:700;src:url(data:font/woff2;base64,'+font+') format("woff2")}'})
  await page.evaluate(async()=>{await document.fonts.load('700 20px Welum')})
  await page.addScriptTag({content:code})
  fs.writeFileSync('Bapak-Negara-Sejahtera.jpg',Buffer.from(await page.evaluate(()=>window.poster()),'base64'))
 }finally{await browser.close()}
})()
