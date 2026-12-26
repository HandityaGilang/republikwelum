const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
  const page=await browser.newPage({viewport:{width:900,height:600}})
  await page.goto(require('url').pathToFileURL(require('path').resolve('Republik-Welum.html')).href)
  let last
  for(let i=1;i<=2;i++){
   if(i>1)await page.reload()
   await page.click('#walk')
   const area=await page.evaluate(()=>sessionStorage.getItem('welum.lastSpawn'))
   assert(area&&area!==last)
   last=area
   console.log(i,area)
   await page.waitForTimeout(3500)
   await page.screenshot({path:'docs/screenshots/Spawn-'+i+'.jpg',quality:92})
   if(i===2){
    await page.keyboard.down('Shift')
    await page.keyboard.down('d')
    await page.waitForTimeout(850)
    await page.screenshot({path:'docs/screenshots/Lari-Desktop.jpg',quality:92})
    await page.keyboard.up('d')
    await page.keyboard.up('Shift')
   }
  }
 }finally{await browser.close()}
})()