const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
 const page=await browser.newPage({viewport:{width:1120,height:740}})
 page.setDefaultTimeout(12000)
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto(require('url').pathToFileURL(require('path').resolve('Republik-Welum.html')).href)
 for(let pass=0;pass<2;pass++){
 await page.click('#avatar')
 await page.getByRole('button',{name:'Busana',exact:true}).click()
 for(const key of ['outfit-9','fit-2','inner-5','leg-4']){
 const button=page.locator('[data-value="'+key+'"]')
 if(!pass)await button.click()
 else assert.equal(await button.getAttribute('aria-pressed'),'true')
 }
 if(!pass){await page.click('#sWalk');await page.click('#sR');await page.click('#sSave');await page.reload()}
 else {await page.click('#sWalk');await page.waitForTimeout(450);await page.locator('#studio').screenshot({path:'docs/screenshots/Studio-Busana.jpg',quality:94})}
 }
 assert.deepEqual(errors,[])
 console.log('Fashion choices restored and walk preview tested')
 }finally{await browser.close()}
})()
