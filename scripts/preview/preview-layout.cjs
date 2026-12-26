const {chromium}=require('playwright')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
 const page=await browser.newPage({viewport:{width:1500,height:990}})
 page.on('pageerror',e=>console.error(e.message))
 await page.goto(require('url').pathToFileURL(require('path').resolve('Republik-Welum.html')).href)
 await page.waitForSelector('#map canvas',{timeout:15000})
 const sheet=await page.addStyleTag({content:'body > :not(#map){visibility:hidden!important}'})
 async function photo(i,name){
  await page.evaluate(i=>{document.querySelector('#area').click();document.querySelector('#places [data-loc="'+i+'"]').click()},i)
  await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
  await page.screenshot({path:'docs/screenshots/'+name+'.jpg',quality:94})
 }

 await page.mouse.move(700,330)
 await page.mouse.down({button:'right'})
 await page.mouse.move(643,443,{steps:3})
 await page.mouse.up({button:'right'})
 for(let i=0;i<5;i++)await page.mouse.wheel(0,530)
 await page.waitForTimeout(3000)
 await page.mouse.move(710,500)
 await page.mouse.down()
 await page.mouse.move(780,332,{steps:3})
 await page.mouse.up()
 await page.waitForTimeout(2300)
 await page.screenshot({path:'docs/screenshots/Tata-Welakarta.jpg',quality:95})
 }finally{await browser.close()}
})()
