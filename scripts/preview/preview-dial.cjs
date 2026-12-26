const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--autoplay-policy=no-user-gesture-required','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
 const page=await browser.newPage({viewport:{width:1120,height:790}})
 const errors=[]
 page.on('pageerror',e=>{console.error(e.stack);errors.push(e.message)})
 page.setDefaultTimeout(16000)
 await page.goto(require('url').pathToFileURL(require('path').resolve('Republik-Welum.html')).href)
 const shot=name=>page.screenshot({path:'docs/screenshots/'+name+'.jpg',quality:95})
 const click=s=>page.locator(s).evaluate(n=>n.click())
 await page.waitForSelector('#map canvas')
 await click('#area');await click('#places [data-loc="2"]')
 await page.waitForFunction(()=>fmMusic.currentTime>1)
 const clip=await page.locator('#radio').boundingBox()
 await page.evaluate(()=>{fmTicker.getAnimations()[0].pause();window.requestAnimationFrame=()=>0})
 const frames=[]
 for(let i=0;i<36;i++){
  await page.evaluate(i=>fmTicker.getAnimations()[0].currentTime=i*100,i)
  frames.push(await page.screenshot({clip:{x:clip.x-8,y:clip.y-8,width:clip.width+16,height:clip.height+16}}))
 }
 const ff=require('child_process').spawnSync('ffmpeg',['-loglevel','error','-y','-framerate','10','-f','image2pipe','-i','-','-filter_complex','split[a][b];[a]palettegen[p];[b][p]paletteuse','-loop','0','docs/screenshots/Radio-Digital.gif'],{input:Buffer.concat(frames.concat(frames.slice().reverse()))})
 if(ff.status)throw Error(ff.stderr.toString())
 }finally{await browser.close()}
})()
