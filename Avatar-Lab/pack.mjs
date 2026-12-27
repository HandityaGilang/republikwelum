import {build} from 'esbuild'
import fs from 'node:fs'
const read=f=>fs.readFileSync(f).toString('base64')
const js=(await build({entryPoints:['viewer.js'],bundle:true,minify:true,write:false,define:{EXTRAS:JSON.stringify(read('models/Starter.glb')),HIJAB:JSON.stringify(read('models/Warga-A-Hijab.glb')),GLB:JSON.stringify(read('models/Warga-A.glb'))}})).outputFiles[0].text
fs.writeFileSync('Avatar-Lab.html',`<!doctype html><html lang="id"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Warga A · Avatar Lab Welum</title>
<style>
@font-face{font-family:Welum;src:url(data:font/woff2;base64,${read('../node_modules/@fontsource/fredoka/files/fredoka-latin-600-normal.woff2')})}
*{box-sizing:border-box}body{margin:0;background:#f5ead7;color:#184440;font:17px Welum,sans-serif;height:100dvh;display:grid;grid-template-rows:auto 1fr auto}
header,footer,nav,label{display:flex;align-items:center;gap:8px;justify-content:center;flex-wrap:wrap}
header{justify-content:space-between;padding:18px 4vw;border-bottom:1px solid #d6c7ad}
strong{font-size:24px}small{color:#79533b}
#stage{touch-action:none;cursor:grab;position:relative;min-height:0}canvas{position:absolute;inset:0}
#stage:active{cursor:grabbing}footer{padding:14px 3vw 22px;gap:18px;border-top:1px solid #d6c7ad}
button{border:0;font:inherit;border-radius:14px;padding:11px 16px;color:inherit;background:#e9dac1;cursor:pointer}
button:hover{background:#ffcf82}button[aria-pressed=true]{color:white;background:#184440}
#spin{color:white;background:#a43925;min-width:108px}input{accent-color:#184440;width:94px}
@media(max-width:650px){body{font-size:14px}strong{font-size:18px}button{padding:10px}footer{gap:10px}}
#motions{width:100%;gap:6px}#motions button{padding:9px 13px}#speed{font:inherit;border:0;background:transparent;color:inherit;padding:5px}
@media(max-width:650px){#motions button{padding:8px}#motions{gap:4px}nav{gap:4px}footer{padding:10px 4px}header{padding:10px}}

#citizen{font:inherit;color:#184440;border:1px solid #c4ae91;background:#fff7e7;border-radius:12px;padding:9px}
footer{row-gap:8px;padding-block:10px}
@media(max-width:650px){#citizen{padding:7px}header{gap:3px}#count{display:none}#spin{min-width:88px}}

${fs.readFileSync('starter.css','utf8')}
</style><header><strong>Welum / Studio Avatar</strong><span><select id="citizen" aria-label="Pilih avatar"><option value="0">Kaus Tugu</option><option value="1">Hijab &amp; jaket</option><option value="2" disabled>Racikan sendiri</option></select> &nbsp; <small id="count"></small></span></header>
<main><div id="stage" title="Seret untuk memutar"></div>
<footer><nav id="motions" aria-label="Animasi"><button id="pause">Jeda</button><select id="speed" aria-label="Kecepatan animasi"><option value=".25">¼×</option><option value=".5">½×</option><option value="1" selected>1×</option><option value="1.5">1,5×</option></select></nav><nav><button data-a="0">Depan</button><button data-a="90">Samping</button><button data-a="180">Belakang</button><button id="spin">Putar 360°</button></nav><label>Zoom<input id="zoom" type="range" value="1" min=".65" max="1.6" step=".01"></label><button id="closeup" aria-pressed="false">Wajah</button><button id="wire" aria-pressed="false">Wireframe</button></footer></main>
<aside><div class="intro"><h1>Avatar awal</h1><button id="random">⚄ Acak</button></div>
<nav id="tabs" aria-label="Kategori"></nav>
<div id="choices"></div>
<div class="actions"><small role="status" id="status">Profil lokal · Avatar Lab</small><button id="reset">Atur ulang</button><button id="save">Simpan avatar</button></div></aside>
<script>${js}</script><!--${fs.readFileSync('../node_modules/three/LICENSE')}\n${fs.readFileSync('../node_modules/@fontsource/fredoka/LICENSE')}--></html>`)
