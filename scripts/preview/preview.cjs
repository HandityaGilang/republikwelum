const {chromium}=require('playwright')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
 const page=await browser.newPage({viewport:{width:1440,height:960}})
 page.on('pageerror',e=>console.log(e.message))
 await page.goto(require('url').pathToFileURL(require('path').resolve('Republik-Welum.html')).href)
 await page.waitForSelector('#map canvas',{timeout:12000})
 async function save(name){
 await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
 await page.screenshot({path:'docs/screenshots/'+name+'.jpg',quality:92})
 }
 await save('Simpang-Tugu')
 await page.click('#area')
 await page.click('#places [data-loc="6"]')
 await page.addStyleTag({content:'body > :not(#map){visibility:hidden!important}'})
 await save('Griya-Wetan')
 async function pan(dx,dy){
  await page.mouse.move(710,490)
  await page.mouse.down()
  await page.mouse.move(710+dx,490+dy,{steps:3})
  await page.mouse.up()
  await page.waitForTimeout(1900)
 }
 await pan(-198,191)
 await page.mouse.wheel(0,-900)
 await page.mouse.wheel(0,-900)
 await page.waitForTimeout(2400)
 await save('Kos-Apartemen')
 await page.evaluate(()=>{document.querySelector('#area').click();document.querySelector('#places [data-loc="6"]').click()})
 await pan(100,-120)
 await page.mouse.wheel(0,-900)
 await page.mouse.wheel(0,-900)
 await page.waitForTimeout(2500)
 await save('Rumah-Wetan')
 }finally{await browser.close()}
})()
