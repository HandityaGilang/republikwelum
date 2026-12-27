import {build} from 'esbuild'
import fs from 'node:fs'
import http from 'node:http'
import {createHash} from 'node:crypto'
const read=p=>fs.readFileSync(p,'utf8')
const fonts='node_modules/@fontsource/fredoka/'
let css=read('src/style.css')+read('src/city.css')+read('src/cafe.css')+read('src/work.css')
for(const n of [500,600,700])css+='@font-face{font-family:Welum;font-weight:'+n+';src:url(data:font/woff2;base64,'+fs.readFileSync(fonts+'files/fredoka-latin-'+n+'-normal.woff2').toString('base64')+') format("woff2")}'
const tracks=fs.readdirSync('assets/audio').filter(f=>/^(Track_\d+|Welum-FM-01|Dimas-Selamat-Datang-1|Kurang-Siji-2|Mikrofonnya-Sudah-Nyala-2)\.mp3$/i.test(f)).sort((a,b)=>a.localeCompare(b,'en',{numeric:true})).map(file=>({
 file,src:'data:audio/mpeg;base64,'+fs.readFileSync('assets/audio/'+file).toString('base64')
}))
if(!tracks.some(t=>t.file==="Kurang-Siji-2.mp3")||!tracks.some(t=>t.file==='Dimas-Selamat-Datang-1.mp3')||!tracks.some(t=>t.file==='Mikrofonnya-Sudah-Nyala-2.mp3')||!tracks.some(t=>t.file.startsWith('Track_'))||!tracks.some(t=>t.file.startsWith('Welum-FM-')))throw Error('Audio Welum FM tidak lengkap')
// --web: the same game as separate, cacheable files in dist/ for the Worker. The single-file build is unchanged.
if(process.argv.includes('--web')){
 const out=await build({define:{LEADER_POSTER:JSON.stringify('/img/Bapak-Negara-Sejahtera.jpg'),RADIO_TRACKS:JSON.stringify(tracks.map(t=>({file:t.file,src:'/audio/'+t.file})))},entryPoints:['src/game.js'],minify:true,bundle:true,format:'iife',write:false})
 fs.rmSync('dist',{recursive:true,force:true})
 for(const dir of ['audio','fonts','img'])fs.mkdirSync('dist/'+dir,{recursive:true})
 let style=read('src/style.css')+read('src/city.css')+read('src/cafe.css')+read('src/work.css')
 for(const n of [500,600,700]){
  const file='fredoka-latin-'+n+'-normal.woff2'
  fs.copyFileSync(fonts+'files/'+file,'dist/fonts/'+file)
  style+='@font-face{font-family:Welum;font-weight:'+n+';src:url(/fonts/'+file+') format("woff2")}'
 }
 for(const t of tracks)fs.copyFileSync('assets/audio/'+t.file,'dist/audio/'+t.file)
 fs.copyFileSync('assets/images/Bapak-Negara-Sejahtera.jpg','dist/img/Bapak-Negara-Sejahtera.jpg')
 const emit=(ext,text)=>{const name='game.'+createHash('sha256').update(text).digest('hex').slice(0,10)+'.'+ext;fs.writeFileSync('dist/'+name,text);return '/'+name}
 const swap=(text,mark,value)=>{if(!text.includes(mark))throw Error('src/index.html: '+mark+' not found');return text.replace(mark,()=>value)}
 let page=read('src/index.html')
 page=swap(page,'<meta charset="utf-8">','<meta charset="utf-8"><meta name="welum-api" content="/api">')
 page=swap(page,'<style>/*CSS*/</style>','<link rel="stylesheet" href="'+emit('css',style)+'">')
 page=swap(page,'<script>/*GAME*/</script>','<script src="'+emit('js',out.outputFiles[0].text)+'"></script>')
 fs.writeFileSync('dist/index.html',page+'\n<!--\n'+read('node_modules/three/LICENSE')+'\n'+read(fonts+'LICENSE')+'\n-->')
 if(fs.existsSync('server/pages'))fs.cpSync('server/pages','dist',{recursive:true,filter:src=>!src.endsWith('.gitkeep')})
 // These import from shared/, which dist/ does not hold: bundle them over their copies.
 await build({entryPoints:['masuk','laporan','admin'].map(name=>'server/pages/'+name+'.js'),minify:true,bundle:true,format:'iife',outdir:'dist'})
 const forever='\n  Cache-Control: public, max-age=31536000, immutable\n'
 fs.writeFileSync('dist/_headers',['/game.*','/audio/*','/fonts/*'].map(path=>path+forever).join('')+'/masuk*\n  Referrer-Policy: no-referrer\n  Cache-Control: no-store\n')
 console.log('dist siap')
 process.exit(0)
}
const js=(await build({define:{LEADER_POSTER:JSON.stringify('data:image/jpeg;base64,'+fs.readFileSync('assets/images/Bapak-Negara-Sejahtera.jpg').toString('base64')),RADIO_TRACKS:JSON.stringify(tracks)},entryPoints:['src/game.js'],minify:true,bundle:true,format:'iife',write:false})).outputFiles[0].text
const html=read('src/index.html').replace('/*CSS*/',()=>css).replace('/*GAME*/',()=>js.replaceAll('</script','<\\/script'))+'\n<!--\n'+read('node_modules/three/LICENSE')+'\n'+read(fonts+'LICENSE')+'\n-->'
fs.writeFileSync('Republik-Welum.html',html)
console.log('HTML siap',html.length)
if (process.argv.includes('--serve')) http.createServer((req,res)=>{
const path=req.url.split('?')[0]
if(path==='/welum-time'){
 res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'})
 res.end(JSON.stringify({epoch:Date.now()}))
 return
}
if(path!=='/' && path!=='/Republik-Welum.html'){res.writeHead(404);res.end();return}
res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'})
res.end(read('Republik-Welum.html'))
}).listen(5186,'127.0.0.1',()=>console.log('http://127.0.0.1:5186/'))
