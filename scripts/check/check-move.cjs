const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
 const p=await browser.newPage({viewport:{width:1120,height:800}})
 const errors=[]
 p.on('pageerror',e=>{console.log(e.stack);errors.push(e.message)})
 p.setDefaultTimeout(14000)
 const shot=async name=>{await p.waitForTimeout(600);await p.screenshot({path:'docs/screenshots/'+name+'.jpg',quality:93})}
 const click=async id=>p.click('#'+id)
 const addr=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('welum.hunian.v1')).unit)
 const choose=async i=>{
  await click('moveHome')
  if(i)await p.click('[data-zone="2"]')
  await p.click('[data-site="'+['B1','Kos Melati','Apartemen Surya'][i]+'"]')
  await click('assign')
  await p.waitForSelector('#confirmMove')
 }
 await p.goto(require('url').pathToFileURL(require('path').resolve('Republik-Welum.html')).href)
 await click('area');await p.click('#places [data-loc="9"]')
 await p.waitForSelector('[data-door=salon]:visible')
 await shot('Panah-Plaza')
 await p.click('[data-door=salon]')
 await p.waitForSelector('#studio[open]')
 await click('sCancel')
 await click('housing');await p.click('[data-site="B1"]');await click('assign');await click('visit')
 await p.waitForSelector('[data-door=home]:visible')
 await shot('Panah-Rumah')
 await p.click('[data-door=home]')
 await click('enterHome');await p.waitForSelector('#editRoom')
 await click('roomStore');await click('take-plant');await click('placeItem')
 await p.waitForSelector('#roomPanel:empty',{state:'attached'})
 await click('exitHome');await p.waitForSelector('#map canvas')
 await click('housing');await choose(1)
 await shot('Pindah-Hunian')
 await click('cancelMove');assert.equal(await addr(),'B1')
 for(const i of [1,2,0]){
  await choose(i);await click('confirmMove')
  await p.waitForSelector('#confirmMove',{state:'detached'})
  await p.waitForSelector('[data-door=home]:visible')
  console.log(await addr())
  await click('housing');await click('enterHome');await p.waitForSelector('#roomStore')
  assert.equal(await p.innerText('#roomStore'),'Gudang · 12')
  await click('roomStore')
  assert.equal(await p.locator('#roomPanel [id^="take-"]').count(),12)
  if(i===1){
   await shot('Gudang-Pindah')
   await click('take-plant');await click('placeItem')
   await p.waitForSelector('#roomPanel:empty',{state:'attached'})
   await p.reload();await p.waitForSelector('#roomStore')
   assert.equal(await p.innerText('#roomStore'),'Gudang · 11')
  }
  await click('exitHome');await p.waitForSelector('#map canvas')
  await click('housing')
 }
 assert.deepEqual(errors,[])
 console.log('Move, cancel, re-place, persistence and returning to old plot OK')
 }finally{await browser.close()}
})()
