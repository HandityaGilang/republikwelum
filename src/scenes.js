// Reload the current entry, so no inactive city or room is left in another
// tab or in back/forward history. Only plain gameplay data crosses scenes.
const renderers=new Set()
export function trackRenderer(renderer){
 renderers.add(renderer)
 return renderer
}
export function changeScene(room,session){
 const url=new URL(location.href)
 url.hash=room==='kerja'?'kerja':room==='kafe'?'kafe':room?'hunian':''
 history.replaceState({welum:session},'',url)
 window.addEventListener('pagehide',()=>{
  for(const renderer of renderers){
   renderer.dispose()
   renderer.forceContextLoss()
  }
  renderers.clear()
 },{once:true})
 location.reload()
}
export function readSession(){
 return history.state?.welum
}
