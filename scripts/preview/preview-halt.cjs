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

 await photo(18,'Bioskop')
 await photo(18,'Halte')
 await page.mouse.move(480,530)
 await page.mouse.down()
 await page.mouse.move(480,198,{steps:3})
 await page.mouse.up()
 await page.mouse.wheel(0,110)
 await page.waitForTimeout(2400)
 await page.screenshot({path:'docs/screenshots/Halte.jpg',quality:93})
 }finally{await browser.close()}
})()
