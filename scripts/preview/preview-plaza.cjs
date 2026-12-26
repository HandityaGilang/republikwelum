const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
 const page=await browser.newPage({viewport:{width:1280,height:920}})
 const errors=[]
 page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
 await page.goto(require('url').pathToFileURL(require('path').resolve('Republik-Welum.html')).href)
 await page.waitForSelector('#map canvas',{timeout:16000})
 const shot=async name=>page.screenshot({path:'docs/screenshots/'+name+'.jpg',quality:93})
 const click=s=>page.locator(s).evaluate(n=>n.click())
 const style=await page.addStyleTag({content:'body > :not(#map){visibility:hidden!important}'})
 for(const [i,name] of [[9,'Plaza-Rasa']]){
  await click('#area');await click('#places [data-loc="'+i+'"]')
  await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
  await shot(name)
 }
 await page.setViewportSize({width:1280,height:580})
 await click('#area');await click('#places [data-loc="9"]')
 await page.mouse.move(550,245)
 await page.mouse.down({button:'right'})
 await page.mouse.move(530,169,{steps:3})
 await page.mouse.up({button:'right'})
 await page.waitForTimeout(1800)
 await page.mouse.move(550,245)
 await page.mouse.down()
 await page.mouse.move(550,438,{steps:3})
 await page.mouse.up()
 await page.mouse.wheel(0,-135)
 await page.waitForTimeout(2600)
 await shot('Toko-Plaza')
 if(errors.length)throw Error(errors.join())
 }finally{await browser.close()}
})()
