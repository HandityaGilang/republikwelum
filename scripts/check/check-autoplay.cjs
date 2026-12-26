const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--autoplay-policy=document-user-activation-required','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
 const page=await browser.newPage({viewport:{width:1120,height:790}})
 const errors=[]
 page.on('pageerror',e=>{console.error(e.stack);errors.push(e.message)})
 page.setDefaultTimeout(16000)
 await page.goto(require('url').pathToFileURL(require('path').resolve('Republik-Welum.html')).href)
 const shot=name=>page.screenshot({path:'docs/screenshots/'+name+'.jpg',quality:95})
 const click=s=>page.locator(s).evaluate(n=>n.click())
 await page.waitForSelector('#map canvas')
 assert(await page.evaluate(()=>fmMusic.paused))
 await page.keyboard.press('a')
 await page.waitForFunction(()=>fmMusic.currentTime>.2)
 await click('#listen')
 await page.keyboard.press('a')
 assert(await page.evaluate(()=>fmMusic.paused))
 assert.deepEqual(errors,[])
 console.log('Autoplay blocked, first input and manual pause OK')
 }finally{await browser.close()}
})()
