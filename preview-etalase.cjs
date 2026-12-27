const {chromium}=require('playwright'),{buildSync}=require('esbuild'),fs=require('fs')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
 const page=await browser.newPage()
 const code=buildSync({stdin:{resolveDir:process.cwd(),contents:`
 import {T,world,batch,sync,box,town} from './engine.js'
 import {plazaShops} from './plaza-shops.js'
 import {prepareCitizens} from './citizens.js'
 import {salonScene} from './salon-scene.js'
 window.start=async()=>{
 await prepareCitizens()
 await document.fonts.load('700 20px Welum')
 const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
 const sun=new T.DirectionalLight(0xffebc7,1.86)
 sun.position.set(-17,26,11)
 world.add(sun,new T.HemisphereLight(0xfff8f1,0xffdfcd,1.86))
 world.background=new T.Color(0xffe1ad)
 plazaShops()
 const update=salonScene()
 box(town,0xe9bb89,-16,.022,23.68,22.8,.118,21.15)
 for(let i=-11;i<=11;i++)for(let j=-10;j<=10;j++)
  if((i+j)%3!==0)box(town,0xf5d6a8,-16+i,.084,23.68+j,.965,.006,.965)
 batch()
 window.shot=(x,all,t)=>{
 const w=all?21.8:6.95,h=all?7.55:4.1,y=all?3.15:2.03
 const camera=new T.OrthographicCamera(-w/2,w/2,h/2,-h/2,.1,100)
 camera.position.set(x+1.12,all?6.8:3.14,30)
 camera.lookAt(x,y,17.94)
 r.setSize(all?1800:1152,all?624:680)
 update(.033,t);world.updateMatrixWorld();sync();r.render(world,camera)
 return r.domElement.toDataURL('image/jpeg',.96).split(',')[1]
 }
 }
 `},define:{CITY_GLB:require('./model-assets.cjs')},bundle:true,write:false}).outputFiles[0].text
 await page.setContent('<style>'+fs.readFileSync('Republik-Welum.html','utf8').split('<style>')[1].split('</style>')[0]+'</style>')
 await page.addScriptTag({content:code})
 await page.evaluate(()=>window.start())
 for(const [name,x,all] of [['Etalase-Plaza',-16,true],['Etalase-Salon',-23],['Etalase-Baju',-16],['Etalase-Aksesori',-9]]){
  fs.writeFileSync(name+'.jpg',Buffer.from(await page.evaluate(([x,all])=>window.shot(x,all,.5),[x,all]),'base64'))
 }
 if(process.argv.includes('--video')){
  const ff=require('child_process').spawn('ffmpeg',['-loglevel','error','-y','-framerate','30','-f','image2pipe','-i','-','-pix_fmt','yuv420p','-crf','17','-movflags','+faststart','Salon-Plaza.mp4'],{stdio:['pipe','ignore','inherit']})
  const done=new Promise(resolve=>ff.on('close',resolve))
  for(let i=0;i<108;i++){
   const data=await page.evaluate(i=>window.shot(-23,false,i/30),i)
   if(!ff.stdin.write(Buffer.from(data,'base64')))await new Promise(r=>ff.stdin.once('drain',r))
  }
  ff.stdin.end()
  if(await done)throw Error('Video salon')
 }
 }finally{await browser.close()}
})()
