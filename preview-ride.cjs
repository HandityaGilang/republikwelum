const {chromium}=require('playwright'),fs=require('fs'),{buildSync}=require('esbuild')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
 const page=await browser.newPage({viewport:{width:740,height:478}})
 page.on('pageerror',e=>console.error(e.message))
 const source=fs.readFileSync('game.js','utf8')
 .replace(' const simStep=Math.min(.5,ticker.getDelta())',' const simStep=window.delta||.25')
 .replace('let dt=Math.min(.065,ticker.getDelta())','let dt=.065')
 .replace(/ control\(dt\)(?!\{)/,' Object.assign(cam,{...goal,x:bus.g.position.x,z:bus.g.position.z,w:13.5});control(dt)')
 .replace('world.updateMatrixWorld();sync();renderer.render(world,camera)','world.updateMatrixWorld();sync();renderer.render(world,camera);window.state=bus.g.position.x;window.shot=canvas.toDataURL("image/jpeg",.93)')
 .replaceAll('requestAnimationFrame(frame)','window.tick=frame')
 const js=buildSync({stdin:{contents:source,resolveDir:process.cwd()},define:{CITY_GLB:require('./model-assets.cjs'),RADIO_TRACKS:'[]'},bundle:true,write:false,minify:true}).outputFiles[0].text
 const html=fs.readFileSync('Republik-Welum.html','utf8').split('<script>')[0]
 await page.setContent(html+'<script>'+js.replaceAll('</script','<\\/script')+'</script>')
 await page.waitForFunction(()=>!!window.tick)
 await page.evaluate(()=>{
  window.delta=.5
  window.tick(performance.now())
  document.querySelector('#busMenu').click()
  document.querySelector('[data-halte="0"]').click()
  for(let f=0;f<14;f++)window.tick(performance.now())
 })
 for(let i=0;i<48;i++){
  const data=await page.evaluate(()=>{window.delta=.18;window.tick(performance.now());return window.shot.split(',')[1]})
  fs.writeFileSync('ride'+i+'.jpg',Buffer.from(data,'base64'))
 }
 console.log('48 frames')
 }finally{await browser.close()}
})()
