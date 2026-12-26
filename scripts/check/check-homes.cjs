const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
 const errors=[]
 for(const [i,name] of ['Rumah','Kos','Apartemen'].entries()){
 const ctx=await browser.newContext({viewport:{width:1120,height:800}})
 ctx.on('page',page=>page.on('pageerror',e=>{console.log(e.stack);errors.push(e.message)}))
 const page=await ctx.newPage()
 ctx.setDefaultTimeout(30000)
 const dev=await ctx.newCDPSession(page)
 async function measure(where){
  assert.equal(ctx.pages().length,1)
  await dev.send('HeapProfiler.collectGarbage')
  const {usedSize,backingStorageSize}=await dev.send('Runtime.getHeapUsage')
  console.log(where,'JS heap MiB', (usedSize/1048576).toFixed(1),'backing MiB',(backingStorageSize/1048576).toFixed(1))
 }
 await page.goto(require('url').pathToFileURL(require('path').resolve('Republik-Welum.html')).href)
 const pick=async()=>{await page.waitForSelector('#map canvas');await page.click('#housing')}
 await pick()
 if(i)await page.click('[data-zone="2"]')
  await page.click('[data-site="'+['B1','Kos Melati','Apartemen Surya'][i]+'"]')
 await page.click('#assign')
 await page.waitForSelector('#enterHome')
 const address=await page.locator('#residence h3').textContent()
 await measure('city')
 const room=page
 await page.click('#enterHome')
 await room.waitForSelector('#room canvas')
 assert.equal(await room.locator('#map').count(),0)
 await measure(name)
 assert.equal(await room.locator('#roomTitle').textContent(),address)
 await room.waitForTimeout(500)
 await room.screenshot({path:'docs/screenshots/Interior-'+name+'.jpg',quality:95})
 if(i===0){
  await room.bringToFront();await room.mouse.click(291,372)
  await room.waitForSelector('#useItem')
  assert.equal(await room.locator('#useItem').textContent(),'Ganti baju')
  await room.click('#useItem')
  await room.waitForSelector('#studio[open]',{timeout:50000})
  await room.click('[data-value="outfit-6"]')
  await room.click('#sSave')
  await room.waitForTimeout(500)
 }
 await room.keyboard.down('a');await room.waitForTimeout(420);await room.keyboard.up('a')
 await room.mouse.click(525,467);await room.waitForTimeout(420)
 await room.click('#exitHome')
 await page.waitForSelector('#map canvas')
 await page.waitForSelector('#wait',{state:'detached'})
 assert.equal(await page.locator('#room').count(),0)
 assert.equal(await page.locator('#walk').getAttribute('aria-pressed'),'true')
 await measure('return')
 await page.screenshot({path:'docs/screenshots/Kembali-'+name+'.jpg',quality:94})
 if(i===0){
  await page.click('#avatar')
  await page.getByRole('button',{name:'Busana',exact:true}).click()
  assert.equal(await page.locator('[data-value="outfit-6"]').getAttribute('aria-pressed'),'true')
  await page.click('#sCancel')
 }
 await page.reload();await pick()
 assert.equal(await page.locator('#residence h3').textContent(),address)
 assert.equal(await page.locator('#assign').count(),0)
 await page.click('#visit')
 await page.waitForTimeout(650)
 await page.mouse.click(560,398)
 await page.waitForSelector('#enterHome')
 assert.equal(await page.locator('#residence h3').textContent(),address)
 await ctx.close()
 console.log(name,address,'same tab, return and restore OK')
 }
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
