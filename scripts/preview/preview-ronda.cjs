const {chromium}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
 const page=await browser.newPage({viewport:{width:960,height:680}})
 const errors=[]
 page.on('pageerror',e=>{console.error(e.stack);errors.push(e.message)})
 // Override only the preview camera, clipping foreground buildings across the street.
 // [\w$], not \w: a minified name may hold '$'.
 const html=fs.readFileSync('Republik-Welum.html','utf8')
 .replace(/(let\{x:[\w$]+,z:[\w$]+,w:[\w$]+,yaw:[\w$]+,pitch:[\w$]+\}=)([\w$]+);Math.hypot/,'$1(window.shopCamera||$2);Math.hypot')
 .replace(/\.near=\.1,/,'.near=window.shopCamera?49-window.shopCamera.clip:.1,')
 assert(html.includes('window.shopCamera||')&&html.includes('.near=window.shopCamera?'))
 await page.setContent(html)
 await page.waitForSelector('#map canvas',{timeout:16000})
 await page.addStyleTag({content:'body > :not(#map){visibility:hidden!important}'})
 const shots=[
 ['Pos-Ronda',51.55,25.66,7.6,-.24,.31,2.83],
 ['Jam-Stasiun',-12,-6.9,12.6,-.1,.34,8.75]]
 for(const [name,x,z,w,yaw,pitch,clip] of shots){
 await page.evaluate(v=>{window.shopCamera=v;return new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))},{x,z,w,yaw,pitch,clip})
 await page.screenshot({path:'docs/screenshots/'+name+'.jpg',quality:94})
 }
 await page.goto(require('url').pathToFileURL(require('path').resolve('Republik-Welum.html')).href)
 await page.click('#busMenu')
 assert.equal(await page.locator('[data-halte]').count(),5)
 await page.click('[data-halte="1"]')
 await page.waitForFunction(()=>document.querySelector('#rideText').textContent.includes('Menunggu'))
 await page.waitForTimeout(900)
 await page.screenshot({path:'docs/screenshots/Tunggu-Bus.jpg',quality:94})
 await page.click('#rideAction')
 await page.waitForFunction(()=>document.querySelector('#rideAction').textContent==='Tunggu bus')
 await page.click('#rideAction')
 await page.waitForFunction(()=>document.querySelector('#rideText').textContent.includes('Menunggu'))
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
