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
 const settle=()=>page.waitForTimeout(2100)
 async function tilt(){
  await page.mouse.move(500,540)
  await page.mouse.down({button:'right'})
  await page.mouse.move(500,155,{steps:4})
  await page.mouse.up({button:'right'})
  for(let i=0;i<3;i++)await click('#minus')
  await settle()
 }
 await click('#busMenu')
 await click('[data-halte="1"]')
 await page.waitForFunction(()=>document.querySelector('#rideText').textContent.includes('Menunggu'))
 await settle()
 await shot('Halte-Normal')
 await tilt()
 await shot('Halte-Rendah')
 await page.reload()
 await page.waitForSelector('#map canvas')
 await click('#busMenu')
 await click('[data-halte="0"]')
 await page.waitForSelector('body.riding',{state:'attached',timeout:20000})
 await tilt()
 await shot('Bus-Rendah')
 for(const name of ['Halte-Rendah','Bus-Rendah']){
  const {data,info}=await require('sharp')('docs/screenshots/'+name+'.jpg').removeAlpha().raw().toBuffer({resolveWithObject:true})
  for(let y=Math.floor(info.height*.65);y<info.height*.87;y+=5){
   let sky=0
   for(let x=0;x<info.width;x++){
    const i=(y*info.width+x)*3
    if(data[i]>245&&data[i+1]>209&&data[i+1]<244&&data[i+2]>145&&data[i+2]<200)sky++
   }
   assert(sky<info.width*.85,name+' clipped foreground')
  }
 }
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()