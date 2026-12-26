const {chromium}=require('playwright'),assert=require('node:assert/strict')
const url=require('url').pathToFileURL(require('path').resolve('Republik-Welum.html')).href
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
 const p=await browser.newPage({viewport:{width:1140,height:756}})
 const errors=[]
 p.on('pageerror',e=>{console.error(e.stack);errors.push(e.message)})
 p.setDefaultTimeout(14000)
 const shot=name=>p.screenshot({path:'docs/screenshots/Kerja-'+name+'.jpg',quality:94})
 await p.goto(url)
 await p.waitForSelector('#work')
 await p.waitForSelector('#wait',{state:'detached'})
 assert.equal(await p.locator('[data-door^=work]').count(),5)
 await p.click('#work')
 await shot('Harian')
 await p.click('[data-job=warteg]')
 await p.waitForSelector('#startShift')
 const state=await p.evaluate(()=>history.state)
 for(const job of ['warteg','bar','farm','fast']){
  if(job!=='warteg'){
   state.welum.work.job=job
   await p.evaluate(state=>history.replaceState(state,''),state)
   await p.reload()
  }
  await p.waitForSelector('#startShift')
  await p.evaluate(()=>{window.sfx=0;const connect=OscillatorNode.prototype.start
   OscillatorNode.prototype.start=function(...args){if(this.context.state==='running')window.sfx++;return connect.apply(this,args)}
   const now=performance.now.bind(performance);window.extra=0;performance.now=()=>now()+extra})
  const finish=process.argv.includes('record')?await require('./record-shifts.cjs').capture(p,job):null
  await p.click('#startShift')
  await p.waitForTimeout(440)
  console.log(job)
  if(job==='warteg'){
   await shot(job)
   await p.click('[data-food="0"]')
   await p.click('[data-food="0"]')
   assert.equal(await p.locator('#receipt .done').count(),0)
   await p.waitForTimeout(240);await shot('Kecewa');await p.waitForTimeout(680)
   await p.evaluate(()=>{
    const list=[...document.querySelectorAll('[data-food]')]
    for(const span of document.querySelectorAll('#receipt span'))list.find(b=>span.innerText.includes(b.innerText))?.click()
   })
   await p.waitForSelector('#customer.happy')
   await p.waitForTimeout(260);await shot('Senang')
  }
  if(job==='bar'){
   const b=await p.locator('#hold').boundingBox()
   await p.mouse.move(b.x+20,b.y+10)
   await p.mouse.down();await p.mouse.up()
   await p.keyboard.down('Space')
   await p.waitForFunction(()=>document.querySelector('#netPay small').textContent.startsWith('2 salah'))
   await p.keyboard.up('Space')
   await p.waitForTimeout(980)
   for(let i=0;i<3;i++){
    await p.mouse.down()
    await p.waitForFunction(()=>document.querySelector('#band.hit'),null,{timeout:1700})
    await p.mouse.up()
    if(i===1)await shot(job)
   }
   assert.match(await p.innerText('#netPay'),/^12 kredit/)
  }
  if(job==='farm'){
   await p.evaluate(()=>{
    const buttons=[...document.querySelectorAll('#pipes button')]
    const tile=buttons.find((b,i)=>i%4===0&&!b.classList.contains('wet')&&i!==0)||buttons[5]
    for(let i=0;i<24;i++)tile.click()
   })
   assert.match(await p.innerText('#netPay'),/1 salah/)
   for(let turn=0;turn<5;turn++){
    const moves=await p.evaluate(()=>{
     const cells=[...document.querySelectorAll('#pipes button')]
     const dirs=cells.map(b=>[...b.querySelector('path').getAttribute('d').matchAll(/L(\d+) (\d+)/g)].map(m=>['50 0','100 50','50 100','0 50'].indexOf(m[1]+' '+m[2])))
     function solve(i,inlet,path){
      if(!dirs[i]||path.some(([k])=>k===i))return
      for(let r=0;r<4;r++){
       const pair=dirs[i].map(d=>(d+r)%4)
       if(!pair.includes(inlet))continue
       const out=pair.find(d=>d!==inlet),seq=path.concat([[i,r]])
       if(i===11&&out===1)return seq
       if(i%4===3&&out===1||i%4===0&&out===3)continue
       const found=solve(i+[-4,1,4,-1][out],(out+2)%4,seq)
       if(found)return found
      }
     }
     return solve(0,3,[])
    })
    assert(moves)
    const watered=p.waitForSelector('#paddy.watered')
    for(let step=0;step<moves.length;step++){
     const [i,r]=moves[step]
     await p.evaluate(([i,r])=>{for(let a=0;a<r;a++)document.querySelectorAll('#pipes button')[i].click()},[i,r])
     if(!turn&&step===3)await shot(job)
    }
    assert((await p.innerText('#score')).includes((turn+1)+' /'))
    if(!turn){await p.waitForTimeout(780);await shot('Irigasi')}
    await watered
    if(turn===0&&finish)await finish()
    await p.waitForSelector('#waterRun',{state:'detached'})
   }
  }
  if(job==='fast'){
   await p.evaluate(()=>{window.runner=setInterval(()=>{
    const goal=document.querySelector('#ticket .current svg')
    const el=[...document.querySelectorAll('#drops div')].find(d=>d.querySelector('svg').innerHTML===goal?.innerHTML)
    if(!el)return
    const x=el.getBoundingClientRect()
    document.querySelector('#playfield').dispatchEvent(new PointerEvent('pointermove',{clientX:x.left+x.width/2}))
   },40)})
   await p.waitForFunction(()=>document.querySelectorAll('#tower div').length===6,null,{timeout:21000})
   await p.waitForTimeout(880);await shot(job)
   await p.waitForFunction(()=>!document.querySelector('#score').textContent.startsWith('0'))
   await shot('Burger')
   assert.match(await p.innerText('#netPay'),/^40 kredit/)
  }
  if(finish&&job!=='farm')await finish()
  assert(await p.evaluate(()=>window.sfx>0))
  console.log(await p.innerText('#score'))
  await p.evaluate(()=>window.extra=91000)
  await p.waitForSelector('#exitShift')
  console.log(await p.innerText('#brief'))
  if(job==='bar'){assert.equal(await p.innerText('#paid'),'12 kredit');await shot('Slip')}
  if(job==='warteg')assert.equal(await p.innerText('#paid'),'10 kredit')
  if(job==='farm')assert.equal(await p.innerText('#paid'),'195 kredit')
 }
 await p.click('#exitShift');await p.waitForSelector('#work')
 await p.click('#work')
 assert((await p.innerText('[data-job=farm]')).includes('Tuntas'))
 assert.match(await p.innerText('[data-job=bar]'),/Total 12 kredit/)
 await shot('Rekor')
 await p.click('#close')
 await p.locator('[data-door=cafe-sore]').evaluate(n=>n.click())
 await p.click('#workBar')
 await p.click('[data-job=bar]')
 await p.waitForSelector('#startShift')
 await p.click('#exitShift')
 await p.waitForSelector('#workBar')
 assert.equal(await p.innerText('.cafeTitle strong'),'KAFE SORE')
 console.log('Returned to Kafe Sore')
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
