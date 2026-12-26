// The live product end to end: a visitor, the DM, registration, arrival, home, look, an ad and its report, deletion.
// Builds dist/, runs its own server on an empty temporary database and drives the game in the system Chrome.
// Run: node scripts/check/check-online.cjs   (PORT, default 8787)
const {spawn,spawnSync}=require('node:child_process'),fs=require('node:fs'),os=require('node:os'),path=require('node:path')
const assert=require('node:assert/strict'),{chromium}=require('playwright'),sharp=require('sharp')
const PORT=Number(process.env.PORT)||8787,origin='http://localhost:'+PORT
const wrangler=path.resolve('node_modules/wrangler/bin/wrangler.js'),config=['--config','server/wrangler.jsonc']
const POST_MS=15000
const sender='uji-pengirim-1',resident='Sekar Uji'
let serverLog=''

async function call(route,options){
 const response=await fetch(origin+route,options),data=await response.json()
 assert(response.ok,route+' answered '+response.status+' '+JSON.stringify(data))
 return data
}
const post=(route,body)=>call(route,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})

async function serve(temporary){
 await assert.rejects(fetch(origin),undefined,'port '+PORT+' is in use: set PORT')
 const run=args=>{
  const done=spawnSync(process.execPath,args,{encoding:'utf8'})
  assert.equal(done.status,0,done.stdout+done.stderr)
 }
 run(['build.mjs','--web'])
 run([wrangler,'d1','migrations','apply','DB','--local','--persist-to',temporary,...config])
 const vars=path.join(temporary,'dev.vars')
 fs.writeFileSync(vars,fs.readFileSync('server/.dev.vars.example','utf8').replaceAll('localhost:8787','localhost:'+PORT))
 const server=spawn(process.execPath,[wrangler,'dev',...config,'--port',String(PORT),'--persist-to',temporary,'--env-file',vars],{stdio:['ignore','pipe','pipe']})
 await new Promise((resolve,reject)=>{
  const read=data=>{serverLog+=data;if(serverLog.includes('Ready on'))resolve()}
  server.stdout.on('data',read);server.stderr.on('data',read)
  server.on('exit',()=>reject(Error('the server stopped:\n'+serverLog)))
 })
 return server
}
function stop(server){
 // wrangler runs the Worker in a child process of its own.
 if(process.platform==='win32')spawnSync('taskkill',['/pid',String(server.pid),'/T','/F'])
 else server.kill()
}

async function seed(slot){
 const now=Date.now(),dates={startsAt:now-60000,endsAt:now+86400000}
 const {id:advertiserId}=await post('/api/admin/advertisers',{name:'Teh Walang'})
 const {id,reportToken}=await post('/api/admin/campaigns',{advertiserId,name:'Uji asap',status:'active',...dates})
 const image=await sharp({create:{width:800,height:400,channels:3,background:'#f5c842'}}).png().toBuffer()
 const form=new FormData()
 for(const [key,value] of Object.entries({campaign_id:id,kind:'billboard',brand:'Teh Walang',click_url:'https://tehwalang.example/'}))form.append(key,String(value))
 form.append('file',new Blob([image],{type:'image/png'}),'baliho.png')
 const creative=await call('/api/admin/creatives',{method:'POST',body:form})
 await post('/api/admin/creatives/'+creative.id+'/approve',{})
 await post('/api/admin/placements',{creativeId:creative.id,slot,...dates})
 return reportToken
}

;(async()=>{
 const temporary=fs.mkdtempSync(path.join(os.tmpdir(),'welum-online-'))
 let server,browser
 try{
  server=await serve(temporary)
  // The server drops ad events from a browser that calls itself headless.
  const userAgent='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36'
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--user-agent='+userAgent]})
  const context=await browser.newContext({viewport:{width:640,height:400}}),page=await context.newPage()
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  page.setDefaultTimeout(90000)

  const ready=()=>page.waitForFunction(()=>!document.getElementById('wait'))
  // The page's own cookie and origin, as the game's requests have them.
  const me=()=>page.evaluate(async()=>{const r=await fetch('/api/me');return {status:r.status,body:await r.json()}})
  const answered=(method,route)=>page.waitForResponse(r=>r.request().method()===method&&new URL(r.url()).pathname===route)
  async function samePopulation(){
   const {population}=await call('/api/city')
   await page.waitForFunction(n=>document.querySelector('#people .num')?.textContent.replace(/\D/g,'')===String(n),population)
   return population
  }
  const done=text=>{
   assert.deepEqual(errors,[],'page errors')
   console.log('OK',text)
  }

  await page.goto(origin);await ready()
  const before=await samePopulation()
  await page.waitForSelector('#slot.visitor')
  done('1 visitor: the page shows the population of /api/city ('+before+')')

  await post('/api/dev/dm',{igsid:sender,text:'MASUK',follows:true})
  const {replies}=await call('/api/dev/outbox?igsid='+sender)
  const link=replies[0]?.message.attachment?.payload.buttons[0].url
  assert(link?.startsWith(origin+'/masuk?t='),'no login link in the reply: '+JSON.stringify(replies)+'\n'+serverLog)
  // The Worker answers its own /__graph; a failure there is only logged.
  assert.doesNotMatch(serverLog,/instagram (profile|send) failed|follow status unknown/)
  done('2 DM: MASUK got a login link')

  await page.goto(link)
  await page.click('#buka')
  await page.fill('#nama',resident)
  await page.fill('#tgl','17');await page.selectOption('#bln','05');await page.fill('#thn','1990')
  await page.check('#setuju')
  await page.click('#kirim')
  await page.waitForURL(origin+'/');await ready()
  await page.waitForSelector('#slot.waiting',{state:'attached'})
  const queued=(await me()).body
  assert.equal(queued.name,resident)
  assert(queued.ticket.departAt>0&&queued.ticket.arriveAt>queued.ticket.departAt,'a departure')
  assert.deepEqual([queued.arrivedAt,queued.ktw],[null,null])
  done('3 registration: a ticket, not yet arrived')

  // The first load after arrival saves the starter look by itself.
  const starter=answered('POST','/api/me/look')
  assert.equal((await post('/api/dev/arrive',{})).arrived,1)
  await page.reload();await ready()
  const arrived=(await me()).body
  assert.equal(arrived.state,'resident')
  assert.match(arrived.ktw,/^WLM-\d{6}$/)
  assert(arrived.arrivedAt>0)
  const starterLook=(await (await starter).json()).look
  await page.click('#takeCard')
  await page.click('#startWalk')
  await page.waitForSelector('#slot.me')
  assert.equal(await samePopulation(),before+1)
  done('4 arrival: resident '+arrived.ktw+', population '+(before+1))

  await page.click('#home')
  await page.click('#housing')
  await page.waitForSelector('#sitePins button:not([disabled])')
  // A pin can lie under a card at this window size: take one that a finger could reach.
  const pin=await page.waitForFunction(()=>[...document.querySelectorAll('#sitePins button:not([disabled])')].find(b=>{
   const r=b.getBoundingClientRect()
   return b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
  })?.dataset.site)
  await page.click('#sitePins [data-site="'+await pin.jsonValue()+'"]')
  const taken=answered('POST','/api/me/home')
  await page.click('#takeHome')
  const {home}=await (await taken).json()
  assert(home,'the server gave a home')
  await page.reload();await ready()
  assert.equal((await me()).body.home,home)
  done('5 home: '+home+' is still held after a reload')

  await page.click('#avatar')
  await page.click('#sFields [data-value][aria-pressed="false"]')
  const stored=answered('POST','/api/me/look')
  await page.click('#sSave')
  const {look}=await (await stored).json()
  assert.notDeepEqual(look,starterLook,'the saved look is a new one')
  await page.reload();await ready()
  assert.deepEqual((await me()).body.look,look)
  done('6 look: the saved look is still there after a reload')

  const token=await seed('billboard-2')
  await page.reload()
  await ready()
  // The creative is on its board once its file has arrived.
  await page.waitForFunction(()=>performance.getEntriesByType('resource').some(({name})=>name.includes('/ads/file/')))
  const sent=()=>page.waitForResponse(r=>r.url().endsWith('/api/ads/events'),{timeout:POST_MS*3})
  let posted=sent()
  // The map entry "Baliho Bapak Negara" puts the camera in front of billboard 2.
  await page.evaluate(()=>{document.getElementById('area').click();document.querySelector('#places [data-loc="29"]').click()})
  await page.waitForTimeout(2000)
  await posted
  let {totals}=await call('/api/report/'+token)
  if(!totals.viewable){ // The post may have left before the continuous second was complete.
   posted=sent();await posted;({totals}=await call('/api/report/'+token))
  }
  assert.deepEqual([totals.impressions,totals.viewable],[1,1])
  const report=await context.newPage()
  report.on('pageerror',error=>errors.push(error.message))
  await report.goto(origin+'/laporan/'+token)
  await report.click('[data-slot="billboard-2"]')
  await report.waitForSelector('#harian tbody tr')
  await report.close()
  done('7 ad: 1 impression, 1 viewable, and the report page has the row for the slot')

  await page.bringToFront()
  await page.click('#slot')
  await page.click('#erase')
  const erased=answered('DELETE','/api/me')
  await page.click('#askGo')
  assert((await erased).ok(),'the account was deleted')
  await page.waitForSelector('#slot.visitor')
  assert.equal((await me()).status,401)
  await page.reload();await ready()
  await page.waitForSelector('#slot.visitor')
  assert.equal((await me()).status,401)
  assert.equal(await samePopulation(),before)
  done('8 deletion: the browser is a visitor again')
 }catch(error){
  console.error(serverLog.slice(-4000))
  throw error
 }finally{
  await browser?.close()
  if(server)stop(server)
  fs.rmSync(temporary,{recursive:true,force:true,maxRetries:10,retryDelay:300})
 }
})().catch(error=>{console.error(error);process.exitCode=1})
