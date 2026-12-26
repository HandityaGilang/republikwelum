const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
 const page=await browser.newPage({viewport:{width:1200,height:820}})
 const errors=[]
 page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
 await page.goto(require('url').pathToFileURL(require('path').resolve('Republik-Welum.html')).href)
 await page.waitForSelector('#map canvas',{timeout:16000})
 const shot=async name=>page.screenshot({path:'docs/screenshots/'+name+'.jpg',quality:93})
 const click=s=>page.locator(s).evaluate(n=>n.click())
 const style=await page.addStyleTag({content:'body > :not(#map){visibility:hidden!important}'})
 for(const [i,name] of [[27,'Warteg']]){
  await click('#area');await click('#places [data-loc="'+i+'"]')
  await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
  await shot(name)
  await page.mouse.move(600,400)
  await page.mouse.down({button:'right'})
  await page.mouse.move(641,511)
  await page.mouse.up({button:'right'})
  await click('#minus');await click('#minus')
  await page.waitForTimeout(1800)
  await page.mouse.move(600,500)
  await page.mouse.down()
  await page.mouse.move(680,265)
  await page.mouse.up()
  await page.waitForTimeout(1800)
  await shot(name+'-Jalan')
  assert.deepEqual(errors,[])
 }
 }finally{await browser.close()}
})()
