const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--autoplay-policy=no-user-gesture-required','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
 const page=await browser.newPage({viewport:{width:1120,height:790}})
 const errors=[]
 page.on('pageerror',e=>{console.error(e.stack);errors.push(e.message)})
 page.setDefaultTimeout(16000)
 await page.goto(require('url').pathToFileURL(require('path').resolve('Republik-Welum.html')).href)
 const shot=name=>page.screenshot({path:'docs/screenshots/'+name+'.jpg',quality:95})
 const click=s=>page.locator(s).evaluate(n=>n.click())
 await page.waitForSelector('#map canvas')
 await click('#area');await click('#places [data-loc="2"]')
 await page.waitForTimeout(2800)
 await shot('Studio-Welum-FM')
 await click('#people');await click('#figures');await click('#castList button:nth-child(2)')
 await page.waitForTimeout(1200)
 await shot('Podcast-Dimas')
 await click('#figureClose')
 await page.waitForTimeout(650)
 await shot('Kaca-Studio')
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
