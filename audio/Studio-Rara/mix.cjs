const fs=require('fs'),run=require('child_process').execFileSync
process.chdir(__dirname)
const sr=44100
function ice(){
 const a=new Float32Array(sr)
 let seed=52
 function rng(){return (seed=seed*16807%2147483647)/2147483647}
 for(const [time,vol] of [[.06,.5],[.108,.25],[.179,.82],[.244,.35],[.418,.59],[.46,.3],[.563,.92],[.729,.44]]){
  const f=1150+rng()*920
  for(let i=0;i<sr*.25;i++){
   const t=i/sr,theta=Math.PI*2*t
   a[Math.floor(time*sr)+i]+=vol*(.11*Math.sin(3270*theta)*Math.exp(-t*23)+.16*Math.sin(f*theta)*Math.exp(-t*67)+.06*Math.sin(5100*theta)*Math.exp(-t*49)+.25*(rng()-.5)*Math.exp(-t*268))
  }
 }
 return Buffer.from(a.buffer)
}
const silence=seconds=>Buffer.alloc(4*Math.round(sr*seconds))
const full=fs.existsSync('line-13-0.mp3')
for(const take of [0,1]){
 const chunks=[ice()],marks=[]
 for(let i=0;i<(full?14:7);i++){
  const alternate='line-'+i+'-'+take+'.mp3'
  const input=fs.existsSync(alternate)?alternate:'line-'+i+'-0.mp3'
  const data=run('ffmpeg',['-loglevel','error','-i',input,'-af','highpass=f=70','-ac','1','-ar','44100','-f','f32le','-'],{maxBuffer:6000000})
  const a=new Float32Array(data.buffer,data.byteOffset,data.length/4)
  let start=0,end=a.length,s=0
  while(start<end&&Math.abs(a[start])<.006)start++
  while(end>start&&Math.abs(a[end-1])<.006)end--
  if(end-start<.25*sr)throw Error(input)
  start=Math.max(0,start-2400);end=Math.min(a.length,end+3900)
  for(let j=start;j<end;j++)s+=a[j]*a[j]
  const gain=Math.min(4,.10/Math.sqrt(s/(end-start)))
  for(let j=start;j<end;j++)a[j]*=gain*Math.min(1,(j-start)/170,(end-j)/400)
  marks.push({speaker:i%2?'Mbak Rara':'Dimas',at:chunks.reduce((sum,b)=>sum+b.length,0)/(sr*4)})
  chunks.push(data.subarray(start*4,end*4),silence([.14,.1,.09,.16,.12,.26,.15,.28,.14,.23,.08,.25,.05,.48][i]))
 }
 const file='../Kurang-Siji-'+(full?'':'Preview-')+(take+1)
 run('ffmpeg',['-y','-loglevel','error','-f','f32le','-ar','44100','-ac','1','-i','-','-af','alimiter=limit=0.83:level=false:latency=1','-b:a','160k','-metadata','title=Welum FM - Kurang Siji','-metadata','artist=Dimas Frekuensi dan Mbak Rara',file+'.mp3'],{input:Buffer.concat(chunks)})
 fs.writeFileSync(file+'.json',JSON.stringify(marks))
}
