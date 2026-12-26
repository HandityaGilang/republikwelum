const {chromium}=require('playwright')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
 const page=await browser.newPage({viewport:{width:1000,height:750}})
 page.on('pageerror',e=>console.error(e.message))
 await page.goto(require('url').pathToFileURL(require('path').resolve('Republik-Welum.html')).href)
 await page.waitForSelector('#map canvas',{timeout:15000})
 const sheet=await page.addStyleTag({content:'body > :not(#map){visibility:hidden!important}'})
 async function photo(i,name){
  await page.evaluate(i=>{document.querySelector('#area').click();document.querySelector('#places [data-loc="'+i+'"]').click()},i)
  await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
  await page.screenshot({path:'docs/screenshots/'+name+'.jpg',quality:94})
 }

 for(const [i,name] of [[3,'Bandara-Langit'],[26,'Apron'],[0,'Lalu-Lintas'],[15,'SD'],[16,'RS'],[17,'Balai-Kota'],[18,'Bioskop'],[19,'Kafe-Kulon'],[20,'Burger'],[21,'Kafe-Wetan'],[22,'PLTA-1'],[23,'PLTA-2'],[24,'Selamat-Datang'],[25,'Parkiran'],[3,'Bandara-Siang']])await photo(i,name)
 await photo(18,'Halte')
 await page.mouse.move(480,530)
 await page.mouse.down()
 await page.mouse.move(480,226,{steps:3})
 await page.mouse.up()
 await page.mouse.wheel(0,-620)
 await page.waitForTimeout(2400)
 await page.screenshot({path:'docs/screenshots/Halte.jpg',quality:93})
 await sheet.evaluate(el=>el.remove())
 await page.click('#area')
 await page.screenshot({path:'docs/screenshots/Peta-Welum.jpg',quality:93})
 }finally{await browser.close()}
})()
