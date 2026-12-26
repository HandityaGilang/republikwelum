const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']})
 try{
 const ctx=await browser.newContext({viewport:{width:1100,height:760}})
 const errors=[]
 async function setup(i){
  const p=await ctx.newPage()
  p.on('pageerror',e=>{console.error(e);errors.push(e.message)})
  await p.goto(require('url').pathToFileURL(require('path').resolve('Republik-Welum.html')).href)
  await p.waitForSelector('#map canvas')
  if(i){
   await p.click('#people')
   await p.locator('#names button').nth(i).click()
  }else await p.click('#walk')
  return p
 }
 async function go(p,i){
  await p.click('#area')
  await p.click('[data-loc="'+i+'"]')
 }
 async function send(p,text){
  await p.keyboard.press('Enter')
  await p.fill('#chatInput',text)
  await p.keyboard.press('Enter')
 }
 const a=await setup(0)
 await go(a,9)
 await a.waitForTimeout(2000)
 await send(a,'Halo! Ada yang mau keliling plaza?')
 await a.waitForSelector('.speech')
 await a.waitForTimeout(550)
 await a.screenshot({path:'docs/screenshots/Chat-Welum.jpg',quality:95})
 await a.waitForSelector('.speech',{state:'detached',timeout:8500})
 console.log('Bubble expired')
 const b=await setup(1)
 await go(b,9)
 await b.keyboard.down('d')
 await b.waitForTimeout(1950)
 await b.keyboard.up('d')
 await b.waitForTimeout(900)
 console.log('nearby',await b.locator('.nameBadge').allTextContents())
 await send(b,'Han, aku di dekat plaza!')
 await a.bringToFront()
 await a.waitForSelector('#chatLog div:not(.mine)',{timeout:6500})
 await send(a,'Yuk, mampir ke salon!')
 await a.waitForTimeout(500)
 await a.screenshot({path:'docs/screenshots/Chat-Sekitar.jpg',quality:95})
 await go(b,5)
 await a.waitForSelector('#chatLog div:not(.mine)',{state:'detached',timeout:6500})
 await send(b,'Pesan jauh')
 await a.waitForTimeout(600)
 assert(!(await a.innerText('#chatLog')).includes('Pesan jauh'))
 assert.deepEqual(errors,[])
 console.log('Proximity OK')
 }finally{await browser.close()}
})()
