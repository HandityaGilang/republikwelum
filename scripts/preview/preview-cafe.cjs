const {chromium}=require('playwright'),assert=require('node:assert/strict')
const url=require('url').pathToFileURL(require('path').resolve('Republik-Welum.html')).href
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
 const ctx=await browser.newContext({viewport:{width:1220,height:820}})
 const errors=[]
 async function enter(id){
  const page=await ctx.newPage()
  page.on('pageerror',e=>{console.error(e.stack);errors.push(e.message)})
  page.setDefaultTimeout(23000)
  await page.goto(url)
  if(ctx.pages().length>1){
   await page.waitForSelector('#people')
   await page.locator('#people').evaluate(n=>n.click())
   await page.locator('#names button').nth(ctx.pages().length).evaluate(n=>n.click())
  }
  await page.waitForSelector('#wait',{state:'detached'})
  assert.equal(await page.locator('[data-door^=cafe]').count(),4)
  await page.locator('[data-door=cafe-'+id+']').evaluate(n=>n.click())
  await page.waitForSelector('.cafeMarker')
  console.log('Entered',await page.title())
  return page
 }
 const shot=(p,name)=>p.screenshot({path:'docs/screenshots/'+name+'.jpg',quality:94})
 async function seat(p,id,i){
  await p.locator('.cafeMarker').filter({hasText:'Meja '+id}).click()
  await p.click('[data-seat="'+i+'"]')
  await p.waitForSelector('#stand')
  assert.equal(await p.locator('.cafeMarker:visible,#cafeTip:visible').count(),0)
 }
 if(process.argv.includes('sites')){
  for(const id of ['lor','sore','langit']){
   const p=await enter(id)
   await seat(p,'C',5)
   assert.equal(await p.innerText('#stand'),'Berdiri · C')
   await p.click('#exitCafe')
   await p.waitForSelector('[data-door=cafe-'+id+']',{state:'visible'})
   assert.equal(p.url(),url)
   await p.close()
  }
  assert.deepEqual(errors,[])
  return
 }
 const page=await enter('kulon')
 await shot(page,'Kafe-Welum')
 await page.click('#order')
 await page.waitForSelector('[data-drink]')
 await shot(page,'Pesan-Kafe')
 await page.click('[data-drink="3"]')
 await page.waitForSelector('#sip')
 await seat(page,'B',0)
 await page.waitForTimeout(2650)
 await shot(page,'Duduk-Kafe')
 for(let i=0;i<4;i++)await page.click('#zoomIn')
 await page.click('#sip')
 await page.waitForTimeout(560)
 await shot(page,'Minum-Kafe')
 await page.click('#resetCafe')
 await page.click('#chatToggle');await page.click('#scope')
 assert.equal(await page.innerText('#scope'),'Privat · B')
 if(process.argv.includes('social')){
  const b=await enter('kulon'),c=await enter('kulon')
  await seat(b,'B',1);await seat(c,'A',0)
  await b.click('#chatToggle');await c.click('#chatToggle')
  await page.waitForFunction(()=>[...document.querySelectorAll('.cafeMarker')].some(el=>el.textContent.includes('2/4')))
  const send=async text=>{await page.fill('#chatInput',text);await page.press('#chatInput','Enter')}
  await send('Tes rahasia')
  await b.waitForSelector('#chatLog :text("Tes rahasia")')
  await page.click('#scope');await send('Halo semua')
  await c.waitForSelector('#chatLog :text("Halo semua")')
  assert(!(await c.innerText('#chatLog')).includes('Tes rahasia'))
  await shot(b,'Chat-Kafe')
  await b.close();await c.close()
  console.log('Private and public verified')
 }
 await page.click('#stand')
 assert.equal(await page.locator('.cafeMarker:visible').count(),4)
 assert.equal(await page.innerText('#scope'),'Publik')
 await page.click('#exitCafe')
 await page.waitForSelector('#wait',{state:'detached'})
 await page.waitForSelector('[data-door=cafe-kulon]')
 assert.equal(page.url(),url)
 assert.equal(await page.locator('#sip').count(),0)
 assert.deepEqual(errors,[])
 console.log('Seat, sip, exit OK')
 }finally{await browser.close()}
})()
