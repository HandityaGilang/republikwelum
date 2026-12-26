const {chromium}=require('playwright'),fs=require('fs'),{buildSync}=require('esbuild')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
 const page=await browser.newPage({viewport:{width:640,height:420}})
 page.on('pageerror',e=>console.error(e.message))
 const source=fs.readFileSync('src/game.js','utf8')
 .replace(' const simStep=Math.min(.5,ticker.getDelta())',' const simStep=window.delta||.25')
 .replace('let dt=Math.min(.065,ticker.getDelta())','let dt=.065')
 .replace(/ control\(dt\)(?!\{)/,' Object.assign(goal,{x:-13,z:.15,w:24,yaw:-.12,pitch:.58});cam={...goal};control(dt)')
 .replace('world.updateMatrixWorld();sync();renderer.render(world,camera)','world.updateMatrixWorld();sync();renderer.render(world,camera);window.state=[fleet.pickup.s,fleet.pickup.wait];window.shot=canvas.toDataURL("image/jpeg",.93)')
 .replaceAll('requestAnimationFrame(frame)','window.tick=frame')
 const js=buildSync({stdin:{contents:source,resolveDir:require('path').resolve('src')},define:{RADIO_TRACKS:'[]'},bundle:true,write:false,minify:true}).outputFiles[0].text
 const html=fs.readFileSync('Republik-Welum.html','utf8').split('<script>')[0]
 await page.setContent(html+'<script>'+js.replaceAll('</script','<\\/script')+'</script>')
 await page.waitForFunction(()=>!!window.tick)
 let n=0
 for(let j=0;j<240;j++){
  const [s,wait]=await page.evaluate(d=>{window.delta=d;window.tick(performance.now());return window.state},n?.25:.5)
  if(!n&&(s<-26||s>-18))continue
  const data=await page.evaluate(()=>window.shot.split(',')[1])
  fs.writeFileSync('docs/screenshots/jemput'+n+'.jpg',Buffer.from(data,'base64'))
  if(wait>2&&wait<2.3)fs.writeFileSync('docs/screenshots/Jemput.jpg',Buffer.from(data,'base64'))
  n++
  if(s>-3||n>85)break
 }
 console.log(n,'frames')
 }finally{await browser.close()}
})()
