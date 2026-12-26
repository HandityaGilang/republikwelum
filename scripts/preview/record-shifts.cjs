const fs=require('fs'),{spawnSync}=require('child_process'),path=require('path')
const root=fs.mkdtempSync(path.join(require('os').tmpdir(),'welum-shift-'))
const parts=[]
exports.capture=async function(page,job){
 const cdp=await page.context().newCDPSession(page)
 let frames=[]
 cdp.on('Page.screencastFrame',({data,metadata,sessionId})=>{
  cdp.send('Page.screencastFrameAck',{sessionId}).catch(()=>{})
  frames.push({data,time:metadata.timestamp})
 })
 await cdp.send('Page.startScreencast',{format:'jpeg',quality:91,maxWidth:960,maxHeight:636})
 await page.evaluate(()=>{
  const connect=AudioNode.prototype.connect
  AudioNode.prototype.connect=function(node,...args){
   if(node===this.context.destination){
    if(!window.rec){
     window.dest=this.context.createMediaStreamDestination()
     window.rec=new MediaRecorder(dest.stream,{mimeType:'audio/webm;codecs=opus'})
     window.chunks=[]
     rec.ondataavailable=e=>chunks.push(e.data)
     window.recStart=Date.now()/1000
     rec.start()
    }
    connect.call(this,dest)
   }
   return connect.call(this,node,...args)
  }
 })
 return async()=>{
  await page.waitForTimeout(640)
  const [start,audio]=await page.evaluate(()=>new Promise(resolve=>{
   rec.onstop=async()=>{
    const data=new Uint8Array(await new Blob(chunks).arrayBuffer())
    let s=''
    for(let i=0;i<data.length;i+=16000)s+=String.fromCharCode(...data.slice(i,i+16000))
    resolve([recStart,btoa(s)])
   }
   rec.stop()
  }))
  await cdp.send('Page.stopScreencast')
  await cdp.detach()
  const first=frames[0].time,delay=Math.round(1000*(start-first))
  fs.writeFileSync(path.join(root,job+'.webm'),Buffer.from(audio,'base64'))
  let index=0
  const pictures=[]
  for(let t=first;t<frames.at(-1).time+.23;t+=1/25){
   while(index<frames.length-1&&frames[index+1].time<=t)index++
   pictures.push(Buffer.from(frames[index].data,'base64'))
  }
  console.log('Capture',job,frames.length,delay,pictures.length)
  const clip=job+'.mp4'
  const r=spawnSync('ffmpeg',['-loglevel','error','-framerate','25','-f','image2pipe','-i','-','-i',job+'.webm','-af','adelay='+Math.max(0,delay)+':all=1,apad','-shortest','-vf','scale=960:636','-pix_fmt','yuv420p','-preset','veryfast','-crf','18','-c:a','aac',clip],{cwd:root,input:Buffer.concat(pictures)})
  if(r.status!==0)throw Error(r.stderr.toString())
  parts.push("file '"+clip+"'")
  if(job==='fast'){
   fs.writeFileSync(path.join(root,'list.txt'),parts.join('\n'))
   require('child_process').execFileSync('ffmpeg',['-loglevel','error','-y','-f','concat','-i','list.txt','-c','copy','-movflags','+faststart',path.resolve('docs/screenshots/Kerja-Welum.mp4')],{cwd:root})
  }
 }
}
