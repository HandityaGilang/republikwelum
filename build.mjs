import models from './model-assets.cjs'
import {build} from 'esbuild'
import fs from 'node:fs'
import http from 'node:http'
const read=p=>fs.readFileSync(p,'utf8')
const fonts='node_modules/@fontsource/fredoka/'
let css=read('style.css')+read('city.css')+read('cafe.css')+read('work.css')
for(const n of [500,600,700])css+='@font-face{font-family:Welum;font-weight:'+n+';src:url(data:font/woff2;base64,'+fs.readFileSync(fonts+'files/fredoka-latin-'+n+'-normal.woff2').toString('base64')+') format("woff2")}'
const tracks=fs.readdirSync('audio').filter(f=>/^(Track_\d+|Welum-FM-01|Dimas-Selamat-Datang-1|Kurang-Siji-2|Mikrofonnya-Sudah-Nyala-2)\.mp3$/i.test(f)).sort((a,b)=>a.localeCompare(b,'en',{numeric:true})).map(file=>({
 file,src:'data:audio/mpeg;base64,'+fs.readFileSync('audio/'+file).toString('base64')
}))
if(!tracks.some(t=>t.file==="Kurang-Siji-2.mp3")||!tracks.some(t=>t.file==='Dimas-Selamat-Datang-1.mp3')||!tracks.some(t=>t.file==='Mikrofonnya-Sudah-Nyala-2.mp3')||!tracks.some(t=>t.file.startsWith('Track_'))||!tracks.some(t=>t.file.startsWith('Welum-FM-')))throw Error('Audio Welum FM tidak lengkap')
const bundle=await build({metafile:true,define:{CITY_GLB:models,LEADER_POSTER:JSON.stringify('data:image/jpeg;base64,'+fs.readFileSync('Bapak-Negara-Sejahtera.jpg').toString('base64')),RADIO_TRACKS:JSON.stringify(tracks)},entryPoints:['game.js'],minify:true,bundle:true,format:'iife',write:false})
if(Object.keys(bundle.metafile.inputs).some(path=>path.endsWith('Avatar-Lab/legacy.js')))throw Error('Model lama hanya untuk perbandingan di Avatar Lab')
const js=bundle.outputFiles[0].text
const html=read('index.html').replace('/*CSS*/',()=>css).replace('/*GAME*/',()=>js.replaceAll('</script','<\\/script'))+'\n<!--\n'+read('node_modules/three/LICENSE')+'\n'+read(fonts+'LICENSE')+'\n-->'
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
