const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:1120,height:800}})
 const errors=[]
 p.on('pageerror',e=>{console.log(e.stack);errors.push(e.message)})
 // The avatar walks to the furniture first, and software rendering makes that walk slow.
 p.setDefaultTimeout(90000)
 const url=require('url').pathToFileURL(require('path').resolve('Republik-Welum.html')).href+'#hunian'
 await p.addInitScript(()=>{if(!localStorage.getItem('welum.hunian.v1'))localStorage.setItem('welum.hunian.v1',JSON.stringify({kind:0,unit:'B1',type:0}))})
 const shot=async name=>{await p.waitForTimeout(390);await p.screenshot({path:'docs/screenshots/'+name+'.jpg',quality:94})}
 const ready=async()=>{await p.waitForSelector('#editRoom');await p.waitForTimeout(350)}
 await p.goto(url);await ready()
 await shot('Interior-Rumah')
 const c=Math.cos(.414),s=Math.sin(.414),pitch=.653
 const scale=Math.min(1120/(12*c+8.4*s+1.13),623/((12*s+8.4*c)*Math.sin(pitch)+3.75))
 const pick=async(x,z,y=0)=>{await p.mouse.click(560+((x-6)*c-(z-4.2)*s)*scale,409+(((x-6)*s+(z-4.2)*c)*Math.sin(pitch)-(y-1.47)*Math.cos(pitch))*scale);await p.waitForTimeout(120)}
 const state=async()=>console.log(await p.locator('#roomPanel').innerText(),await p.locator('#roomKeys').textContent())
 await p.click('#editRoom');await pick(6.959,1.41,.8);await state()
 await p.click('#stashItem')
 await p.reload();await ready();await p.click('#roomStore');await shot('Gudang-Welum')
 await p.click('#take-sofa');await pick(1.6,1.9)
 assert(await p.isDisabled('#placeItem'))
 await pick(6.9,2.2);await p.click('#turnItem');await p.click('#turnItem');await p.click('#turnItem');await p.click('#turnItem')
 await shot('Edit-Welum')
 await p.click('#placeItem');await p.click('#editRoom')
 await p.reload();await ready()
 for(const [x,z,y,name] of [[6.9,2.2,.84,'Duduk'],[1.74,1.677,.78,'Tidur'],[9.6,.66,1.2,'Masak'],[1.049,5.037,1.32,'Ganti baju']]){
  await pick(x,z,y);await state()
  assert.equal(await p.locator('#useItem').textContent(),name)
  await p.click('#useItem')
  if(name==='Ganti baju'){
   await p.waitForSelector('#studio[open]')
   await p.click('[data-value="outfit-6"]');await shot('Lemari-Welum')
   await p.click('#sSave')
  }else{
   await p.waitForSelector('#endAction')
   await shot(name+'-Welum')
   await p.click('#endAction')
  }
 }
 await p.click('#camLeft');await p.click('#camLeft');await p.click('#camLeft');await shot('Putar-Welum')
 await p.click('#camReset')
 for(const [kind,unit,name] of [[1,'Kos Melati · 101','Kos'],[2,'Apartemen Surya · 101','Apartemen']]){
  await p.evaluate(data=>localStorage.setItem('welum.hunian.v1',JSON.stringify(data)),{kind,type:0,unit})
  await p.reload();await ready();await shot('Interior-'+name)
 }
 assert.deepEqual(errors,[])
 console.log('Room checks OK')
}finally{await browser.close()}
})()
