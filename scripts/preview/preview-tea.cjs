const {chromium}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
 const page=await browser.newPage({viewport:{width:1200,height:900}})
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
 ['Es-Teh-Lokal',-5.07,24.87,5.95,-1.48,.335,4.55],
 ['Plaza-Es-Teh',-16,23.5,31,-.29,.92,25]]
 for(const [name,x,z,w,yaw,pitch,clip] of shots){
 await page.evaluate(v=>{window.shopCamera=v;return new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))},{x,z,w,yaw,pitch,clip})
 await page.screenshot({path:'docs/screenshots/'+name+'.jpg',quality:94})
 }
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
