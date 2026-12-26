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
 await click('#busMenu')
 await click('[data-halte="0"]')
 await page.waitForSelector('body.riding',{state:'attached',timeout:20000})
 const settle=()=>page.waitForTimeout(2300)
 await page.setViewportSize({width:420,height:850})
 await settle()
 await shot('Bus-Potret')
 await page.setViewportSize({width:1080,height:720})
 await page.waitForTimeout(450)
 for(let i=0;i<6;i++)await click('#minus')
 await settle()
 await shot('Bus-Zoom')
 // A clipped road exposes a continuous band of sky behind the bottom controls.
 const {data,info}=await require('sharp')('docs/screenshots/Bus-Zoom.jpg').removeAlpha().raw().toBuffer({resolveWithObject:true})
 let sky=0
 for(let x=0;x<info.width;x++){
  const offset=(info.width*Math.floor(info.height*.84)+x)*3
  if(data[offset]>244&&data[offset+1]>204&&data[offset+1]<245&&data[offset+2]>145&&data[offset+2]<200)sky++
 }
 assert(sky<info.width*.8,'Road clipped below bus')
 await page.setViewportSize({width:1000,height:680})
 await page.waitForFunction(()=>document.querySelector('#rideText').textContent.includes('Menuju'))
 await settle()
 await shot('Bus-Berjalan')
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()