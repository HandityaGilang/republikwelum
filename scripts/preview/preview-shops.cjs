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
 ['Pulsa',24.82,15.66,7.95,-1.67,.19,4.85],
 ['Laundry',24,25.17,7.15,3.02,.29,5],
 ['Roti',6,25.91,7.7,3.29,.3,5],
 ['Soto',0,25.39,7.05,3.01,.25,5],
 ['Sore',-61.4,-3.86,12.4,-.22,.34,11],
 ['Langit',57.4,-3,11.7,.21,.34,11],
 ['Kulon',-80.4,-4.1,12.3,-.17,.29,11],
 ['Lor',-47.89,-2.54,8.8,-.15,.29,10]]
 for(const [name,x,z,w,yaw,pitch,clip] of shots){
 await page.evaluate(v=>{window.shopCamera=v;return new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))},{x,z,w,yaw,pitch,clip})
 await page.screenshot({path:'docs/screenshots/'+name+'.jpg',quality:94})
 }
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
