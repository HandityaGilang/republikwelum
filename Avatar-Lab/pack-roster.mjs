import {build} from 'esbuild'
import fs from 'node:fs'
const read=f=>fs.readFileSync(f).toString('base64')
const js=(await build({entryPoints:['roster.js'],bundle:true,minify:true,write:false,define:{ASSETS:JSON.stringify(['Warga-A','Warga-A-Hijab','Starter'].map(n=>read('models/'+n+'.glb')))}})).outputFiles[0].text
fs.writeFileSync('Tokoh-Welum.html',fs.readFileSync('roster.html','utf8').replace('FONTDATA',read('../node_modules/@fontsource/fredoka/files/fredoka-latin-600-normal.woff2'))+'<script>'+js+'</script>')
