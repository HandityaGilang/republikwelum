import {T,world,PI} from './engine.js'

// Two independently scrolling layers keep the banks still underneath the bridges.
export function river(){
 let seed=934
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 function layer(foam){
  const canvas=document.createElement('canvas')
  canvas.width=384;canvas.height=1024
  const ctx=canvas.getContext('2d')
  if(!foam){
   const water=ctx.createLinearGradient(0,0,384,0)
   for(const [i,color] of [[0,'#95d8bb'],[.16,'#54c0b7'],[.55,'#299dac'],[.86,'#49b9b6'],[1,'#96dcbc']])water.addColorStop(i,color)
   ctx.fillStyle=water;ctx.fillRect(0,0,384,1024)
  }
  for(let i=0;i<(foam?84:148);i++){
   const x=rand()*384,y=rand()*1024,h=foam?12+rand()*48:45+rand()*149
   ctx.strokeStyle=foam?(i%4?'#befff079':'#f9ffdbdd'):(i%2?'#8bf6ce44':'#09789538')
   ctx.lineWidth=foam?2+rand()*3:6+rand()*19
   ctx.lineCap='round'
   for(const t of [y,y-1024]){
    ctx.beginPath();ctx.moveTo(x,t);ctx.lineTo(x+5,t+h*.61);ctx.lineTo(x+3,t+h);ctx.stroke()
    if(foam&&i%4===0)ctx.fillStyle='#fffad6',ctx.fillRect(x+9,t+7,3,h*.36)
   }
  }
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace;map.wrapT=T.RepeatWrapping;map.repeat.y=10
  const mesh=new T.Mesh(new T.PlaneGeometry(6.12,160),new T.MeshLambertMaterial({map,transparent:foam,depthWrite:!foam}))
  mesh.rotation.x=-PI/2;mesh.position.set(14.5,foam?.053:.045,0)
  mesh.receiveShadow=true;world.add(mesh)
  return map
 }
 const current=layer(false),foam=layer(true)
 return t=>{current.offset.y=t*.049%1;foam.offset.y=t*.085%1}
}
