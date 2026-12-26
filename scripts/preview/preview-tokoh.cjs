const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
 const page=await browser.newPage({viewport:{width:1120,height:800}})
 const errors=[]
 page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
 await page.goto(require('url').pathToFileURL(require('path').resolve('Republik-Welum.html')).href)
 await page.waitForSelector('#map canvas',{timeout:16000})
 const shot=async name=>page.screenshot({path:'docs/screenshots/'+name+'.jpg',quality:93})
 const click=s=>page.locator(s).evaluate(n=>n.click())
 const names=['Bapak-Negara','Dimas-Frekuensi','Rara-Rasa','Ki-Padi','Nila-Jepret']
 for(const [i,name] of names.entries()){
  await click('#people')
  assert.equal(await page.locator('#names button').count(),38)
  await click('#figures')
  await page.locator('#castList button').nth(i).click()
  await page.waitForTimeout(850)
  assert.equal(await page.innerText('#figureName'),name.replace('-',' '))
  await shot(name)
  if(i===0){
   const quote=await page.innerText('#figureQuote')
   await page.mouse.click(560,370)
   assert.notEqual(await page.innerText('#figureQuote'),quote)
  }
 }
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()