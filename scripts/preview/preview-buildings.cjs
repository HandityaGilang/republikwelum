const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
 const page=await browser.newPage({viewport:{width:1080,height:810}})
 const errors=[]
 page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
 await page.goto(require('url').pathToFileURL(require('path').resolve('Republik-Welum.html')).href)
 await page.waitForSelector('#map canvas',{timeout:16000})
 const shot=async name=>page.screenshot({path:'docs/screenshots/'+name+'.jpg',quality:93})
 const click=s=>page.locator(s).evaluate(n=>n.click())
 const style=await page.addStyleTag({content:'body > :not(#map){visibility:hidden!important}'})
 for(const [i,name] of [[17,'Balai-Kota']]){
  await click('#area');await click('#places [data-loc="'+i+'"]')
  await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
  await shot(name)
 }
 }finally{await browser.close()}
})()
