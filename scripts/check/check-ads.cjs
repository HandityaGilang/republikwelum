// The counts a brand is billed on, from the player's camera to the campaign report.
// Builds dist/, runs its own server on an empty temporary database and drives the game in the system Chrome.
// Run: node scripts/check/check-ads.cjs   (PORT, default 8787; ONLY=radio runs the radio section alone)
const {spawn,spawnSync}=require('node:child_process'),fs=require('node:fs'),os=require('node:os'),path=require('node:path')
const assert=require('node:assert/strict'),{chromium}=require('playwright'),sharp=require('sharp')
const PORT=Number(process.env.PORT)||8787,origin='http://localhost:'+PORT
const wrangler=path.resolve('node_modules/wrangler/bin/wrangler.js'),config=['--config','server/wrangler.jsonc']
const POST_MS=15000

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
 let log=''
 await new Promise((resolve,reject)=>{
  const read=data=>{log+=data;if(log.includes('Ready on'))resolve()}
  server.stdout.on('data',read);server.stderr.on('data',read)
  server.on('exit',()=>reject(Error('the server stopped:\n'+log)))
 })
 return server
}
function stop(server){
 // wrangler runs the Worker in a child process of its own.
 if(process.platform==='win32')spawnSync('taskkill',['/pid',String(server.pid),'/T','/F'])
 else server.kill()
}

async function seed(slot){
 const radio=slot==='radio-break'
 const now=Date.now(),dates={startsAt:now-60000,endsAt:now+86400000}
 const {id:advertiserId}=await post('/api/admin/advertisers',{name:'Teh Walang '+slot})
 const {id,reportToken}=await post('/api/admin/campaigns',{advertiserId,name:'Uji hitungan',status:'active',...dates})
 const image=await sharp({create:{width:800,height:400,channels:3,background:'#f5c842'}}).png().toBuffer()
 const form=new FormData()
 for(const [key,value] of Object.entries({campaign_id:id,kind:radio?'radio':'billboard',brand:'Teh Walang',click_url:'https://tehwalang.example/'}))form.append(key,String(value))
 form.append('file',radio?new Blob([fs.readFileSync('assets/audio/Dimas-4.mp3')],{type:'audio/mpeg'}):new Blob([image],{type:'image/png'}),radio?'spot.mp3':'baliho.png')
 const creative=await call('/api/admin/creatives',{method:'POST',body:form})
 await post('/api/admin/creatives/'+creative.id+'/approve',{})
 await post('/api/admin/placements',{creativeId:creative.id,slot,...dates})
 return reportToken
}

;(async()=>{
 const temporary=fs.mkdtempSync(path.join(os.tmpdir(),'welum-ads-'))
 let server,browser
 try{
  server=await serve(temporary)
  // Billboard 2: the map entry "Baliho Bapak Negara" puts the camera in front of it.
  const token=await seed('billboard-2'),behind=await seed('billboard-3'),spot=await seed('radio-break')
  // The server drops events from a browser that calls itself headless. Set at launch, because a context's own
  // userAgent does not reach the page-hide send.
  const userAgent='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36'
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--user-agent='+userAgent]})
  async function session(){
   const context=await browser.newContext({viewport:{width:640,height:400}}),page=await context.newPage()
   await context.route('https://tehwalang.example/**',route=>route.fulfill({body:'ok'}))
   const sent=[]
   page.on('pageerror',error=>sent.push('page error: '+error.message))
   page.on('response',response=>{if(response.url().endsWith('/api/ads/events'))sent.push(response.status())})
   page.posted=()=>page.waitForResponse(response=>response.url().endsWith('/api/ads/events'),{timeout:POST_MS*3})
   page.nextPost=()=>page.waitForTimeout(POST_MS+3000) // Long enough for whatever is counted by now to have been posted.
   page.setDefaultTimeout(60000)
   await page.goto(origin)
   await page.waitForFunction(()=>!document.getElementById('wait'))
   // The creative is on its board once its file has arrived and two frames have passed.
   await page.waitForFunction(()=>performance.getEntriesByType('resource').filter(({name})=>name.includes('/ads/file/')).length===2)
   return {page,context,sent}
  }
  const travel=(page,to)=>page.evaluate(to=>{document.getElementById('area').click();document.querySelector('#places [data-loc="'+to+'"]').click()},to)
  const face=page=>travel(page,29)
  const drag=async(page,button,dx,dy,x=320,y=200)=>{
   await page.mouse.move(x,y);await page.mouse.down({button})
   await page.mouse.move(x+dx,y+dy,{steps:4});await page.mouse.up({button})
  }
  // The board fills the middle of the window; its card opens on a tap, and its button leads to the brand.
  async function follow(page,button,clicks){
   await page.mouse.click(320,190)
   await page.click('#adLink',{button})
   await page.nextPost()
   assert.equal((await call('/api/report/'+token)).totals.clicks,clicks,button+' click')
   console.log('OK the card button,',button+':',clicks,'clicks so far')
  }
  async function expect(title,impressions,viewable,report=token){
   const {totals}=await call('/api/report/'+report)
   assert.deepEqual([totals.impressions,totals.viewable,totals.nonviewable,totals.undetermined],[impressions,viewable,impressions-viewable,0],title)
   console.log('OK',title+':',impressions,'impressions,',viewable,'viewable so far')
  }

  let s,posted
  if(process.env.ONLY!=='radio'){
  // Sessions stay open while the report is read, so the regular post is what is tested, not the page-hide one.
  s=await session();posted=s.page.posted()
  await face(s.page)
  await s.page.waitForTimeout(2000)
  await posted
  await expect('facing the board for two seconds',1,1)
  await follow(s.page,'left',1)
  await s.context.close()

  s=await session();posted=s.page.posted()
  // Look straight down from far away before the board comes on screen.
  await drag(s.page,'right',0,190)
  for(let i=0;i<8;i++)await s.page.mouse.wheel(0,140)
  await s.page.waitForTimeout(1500)
  await drag(s.page,'left',0,180);await drag(s.page,'left',0,120)
  await s.page.waitForTimeout(2500)
  await posted
  await s.page.nextPost()
  await expect('steep and far',2,1)
  await s.context.close()

  s=await session()
  await s.page.waitForTimeout(POST_MS+2000)
  assert.deepEqual(s.sent,[],'nothing to send')
  await expect('never on screen',2,1)
  // A headless page is never really hidden, so the page is told that it is.
  const hide=hidden=>s.page.evaluate(hidden=>{
   Object.defineProperty(document,'hidden',{configurable:true,get:()=>hidden})
   document.dispatchEvent(new Event('visibilitychange'))
  },hidden)
  await hide(true)
  await face(s.page)
  await s.page.nextPost()
  assert.deepEqual(s.sent,[],'nothing to send while hidden')
  await expect('facing the board, page hidden',2,1)
  // The game's own notice, stretched over four of the grid's five columns: the pointer passes through it.
  await s.page.evaluate(()=>{note.style.cssText='display:block;inset:0 auto 0 0;width:420px;max-width:none;transform:none'})
  assert(await s.page.evaluate(()=>document.elementFromPoint(320,190).matches('#map canvas')),'the notice lets the pointer through')
  await hide(false)
  await s.page.nextPost()
  await expect('under a notice',3,1)
  await s.page.evaluate(()=>{note.style.cssText=''})
  await s.page.nextPost()
  await expect('the notice gone',3,2)
  await s.context.close()

  s=await session();posted=s.page.posted()
  await face(s.page)
  await s.page.waitForTimeout(2000)
  await s.page.click('#home')
  await s.page.waitForTimeout(1500)
  await face(s.page)
  await posted
  // The same tab after a reload is still the same session.
  await s.page.reload()
  await s.page.waitForFunction(()=>!document.getElementById('wait'))
  posted=s.page.posted()
  await face(s.page)
  await posted
  await expect('one session looking twice',4,3)
  await follow(s.page,'middle',2)
  assert(s.sent.every(status=>status===200),'every post accepted: '+s.sent)
  await s.context.close()

  // The regular posts never get through here, so only the page-hide send can deliver.
  s=await session()
  await s.page.route('**/api/ads/events',route=>route.request().resourceType()==='fetch'?route.abort():route.continue())
  await face(s.page)
  await s.page.waitForTimeout(5000)
  await s.page.goto('about:blank')
  await s.page.waitForTimeout(1000)
  await expect('leaving with everything unsent',5,4)
  await s.context.close()

  // The view is parallel, so from this angle a building hides all of billboard 3 wherever the camera stands. The angle
  // is set first, from a place where the board is outside the window.
  s=await session()
  await travel(s.page,20)
  await s.page.waitForTimeout(1500)
  await drag(s.page,'right',-40,-98)
  await s.page.mouse.wheel(0,140)
  await s.page.waitForTimeout(1500)
  for(let i=0;i<5;i++)await drag(s.page,'left',-270,0,450,150)
  await s.page.nextPost()
  assert.deepEqual(s.sent,[],'nothing to send')
  await expect('behind a building',0,0,behind)
  await drag(s.page,'right',0,80,450,150)
  await s.page.nextPost()
  await expect('the same board, clear',1,1,behind)
  await s.context.close()

  // Close enough to fill 2% of the screen, but the camera looks down at 65 degrees to the face.
  s=await session();posted=s.page.posted()
  await drag(s.page,'right',0,122)
  await s.page.waitForTimeout(1500)
  for(let i=0;i<5;i++)await drag(s.page,'left',22,168)
  await posted
  await s.page.waitForTimeout(POST_MS+2000)
  await expect('steep but near',6,4)
  await s.context.close()
  }

  // Waits until the element plays; a timeout says what the radio was doing instead.
  async function playing(page,id,from=.1){
   try{await page.waitForFunction(([id,from])=>{const a=document.getElementById(id);return !a.paused&&a.currentTime>from},[id,from])}
   catch(error){
    console.error('waited for',id,'after',from,'s:',await page.evaluate(()=>({
     ...Object.fromEntries(['fmMusic','fmVoice'].map(id=>{const a=document.getElementById(id);return [id,{paused:a.paused,ended:a.ended,currentTime:a.currentTime,duration:a.duration,readyState:a.readyState,networkState:a.networkState,error:a.error&&a.error.code+' '+a.error.message,src:a.src}]})),
     radio:document.getElementById('radio').className,ticker:document.getElementById('fmTicker').textContent,note:document.getElementById('note').textContent,
     gesture:navigator.userActivation.hasBeenActive,hidden:document.hidden,now:performance.now()
    })))
    throw error
   }
  }
  for(const [title,muted,counts] of [['a spot heard to its end','',[1,1,0]],['a spot muted for a moment','midway',[2,1,0]],['a muted spot','before',[2,1,1]]]){
   s=await session()
   // Chrome refuses the radio until a gesture. Playwright's own calls count as one, but only if they come before the
   // radio starts, so the listener's first key press is made here.
   await s.page.keyboard.press('h')
   if(muted==='before')await s.page.click('#mute')
   // Three songs end, then the presenter's part: the sponsored spot is next.
   for(const id of ['fmMusic','fmMusic','fmMusic','fmVoice']){
    await playing(s.page,id)
    await s.page.evaluate(id=>document.getElementById(id).dispatchEvent(new Event('ended')),id)
   }
   await s.page.waitForFunction(()=>document.getElementById('fmVoice').src.includes('/ads/file/'))
   if(muted==='midway'){
    await playing(s.page,'fmVoice',1)
    await s.page.click('#mute');await s.page.waitForTimeout(500);await s.page.click('#mute')
   }
   await s.page.waitForFunction(()=>!document.getElementById('fmMusic').paused)
   await s.page.waitForTimeout(POST_MS+2000)
   const {totals}=await call('/api/report/'+spot)
   assert.deepEqual([totals.played,totals.completed,totals.muted],counts,title)
   console.log('OK',title+':',counts.join('/'),'played/completed/muted so far')
   await s.context.close()
  }
  console.log('Ad counts from camera to report OK')
 }finally{
  await browser?.close()
  if(server)stop(server)
  fs.rmSync(temporary,{recursive:true,force:true,maxRetries:10,retryDelay:300})
 }
})().catch(error=>{console.error(error);process.exitCode=1})
