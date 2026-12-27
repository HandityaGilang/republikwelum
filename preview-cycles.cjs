const {chromium}=require('playwright'),fs=require('fs'),{buildSync}=require('esbuild')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
 const p=await browser.newPage({viewport:{width:960,height:640}})
 p.on('pageerror',e=>console.error(e.message))
 const source=fs.readFileSync('game.js','utf8').replace(' const {x,z,w,yaw,pitch}=cam',`
 if(window.focusKind){
  const best=fleet.lanes.flatMap(l=>l.list).filter(p=>p.g.userData.kind===window.focusKind&&Math.abs(p.g.position.x)<83&&Math.abs(p.g.position.z)<63).sort((a,b)=>a.g.position.distanceToSquared(new T.Vector3(-24,0,7))-b.g.position.distanceToSquared(new T.Vector3(-24,0,7)))[0]
  if(best){
   const pos=best.g.position
   Object.assign(cam,{x:pos.x,z:pos.z,w:5.6,pitch:.83,yaw:best.g.rotation.y+2.45})
   window.found=window.focusKind
  }
 }
 const {x,z,w,yaw,pitch}=cam`)
 const js=buildSync({stdin:{contents:source,resolveDir:process.cwd()},define:{CITY_GLB:require('./model-assets.cjs'),LEADER_POSTER:'""',RADIO_TRACKS:'[]'},bundle:true,write:false,minify:true}).outputFiles[0].text
 const html=fs.readFileSync('Republik-Welum.html','utf8').split('<script>')[0]
 await p.setContent(html+'<style>body > :not(#map){visibility:hidden!important}</style><script>'+js.replaceAll('</script','<\\/script')+'</script>')
 for(const k of ['Becak','Sepeda','Motor']){
  await p.evaluate(k=>window.focusKind=k,k)
  await p.waitForFunction(k=>window.found===k,k,{timeout:60000})
  for(let j=0;j<3;j++)await p.screenshot({path:k+j+'.jpg',quality:95})
 }
 }finally{await browser.close()}
})()
