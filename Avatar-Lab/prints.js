import * as T from 'three'

// Artwork in garment coordinates. One shared atlas for the active outfit.
export function garmentPrint(lining=null,res=4){
 const canvas=document.createElement('canvas')
 canvas.width=192*res;canvas.height=128*res
 const ctx=canvas.getContext('2d')
 ctx.setTransform(res,0,0,-res,96*res,256*res)
 const map=new T.CanvasTexture(canvas)
 map.flipY=false
 map.colorSpace=T.SRGBColorSpace
 function bind(mesh){
  const m=mesh.material=mesh.material.clone()
  m.map=map
  m.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>','')
    .replace('#include <color_fragment>',`#include <color_fragment>
    vec4 ink = texture2D(map,vMapUv);
    diffuseColor.rgb = mix(diffuseColor.rgb,ink.rgb,ink.a);`)
  }
 }
 const cream='#ffebc4',shade='rgba(40,12,12,.28)',gold='#ffca63'
 const rect=(x,y,w,h,c=cream)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
 function path(pts,c=cream,width=0){
  ctx.beginPath()
  for(const [x,y] of pts)ctx.lineTo(x,y)
  if(width){ctx.strokeStyle=c;ctx.lineWidth=width;ctx.stroke()}
  else{ctx.fillStyle=c;ctx.fill()}
 }
 function dot(x,y,r,c){
  ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()
 }
 let last=-1
 function paint(style){
  if(last===style)return
  last=style
  ctx.clearRect(-96,128,192,128)
  if(style>=20){
   const cut=style-20
   if([4,16,17,20].includes(cut)){
    for(let y=143;y<252;y+=cut===17?8:22){
     if(cut===17){rect(-96,y,192,2);continue}
     for(let x=-60+(y%4===1?10:0);x<=60;x+=21){
      if(cut===16)path([[x-10,y],[x-4,y+5],[x+3,y+5],[x+10,y]],gold,2)
      else for(const s of [-1,1])for(const t of [-1,1]){
       ctx.fillStyle=cut===20?cream:gold;ctx.beginPath()
       ctx.ellipse(x+s*4,y+t*4,cut===20?4:5,2,s*t*.78,0,Math.PI*2);ctx.fill()
      }
     }
    }
   }
   if([2,10,12,21].includes(cut)){
    path([[-28,251],[0,224],[28,251],[15,224],[0,230],[-15,224]],cream)
    for(let y=150;y<225;y+=18)dot(cut===21?14:0,y,2.5,gold)
   }
   if([7,13].includes(cut)){
    rect(-40,138,80,74,shade)
    for(const x of [-29,21]){rect(x,201,8,46,cream);dot(x+4,210,3,gold)}
    rect(-25,168,50,28,cut===7?cream:shade)
   }
   if(cut===12)for(let y=152;y<=204;y+=26)rect(-96,y,192,12)
   if([11,15,19].includes(cut)){
    rect(-2,137,4,111,cream)
    for(const x of [-33,33]){rect(x-12,cut===15?198:163,24,5,cream);if(cut===19)rect(x,179,3,58)}
   }
   if(cut===14){path([[-33,251],[23,164],[32,164],[-17,251]],cream);rect(-96,155,192,16,shade)}
   if(cut===18){rect(-96,154,192,6,gold);rect(-96,143,192,3,cream);rect(-2,204,4,46,gold)}
   style=({1:1,3:9,5:3,6:2,8:5,9:5,11:2,15:1})[cut]??style
  }
  if(style===0){
   rect(-96,136,192,4,shade)
   rect(20,185,20,3);rect(23,190,14,2)
   path([[26,193],[29,210],[30,215],[33,193]])
   rect(25,205,10,2)
  }
  if(style===1){
   rect(-96,136,192,16)
   for(let x=-48;x<=48;x+=16)for(const s of [-1,1])for(const t of [-1,1]){
    ctx.fillStyle='#b44d37';ctx.beginPath()
    ctx.ellipse(x+3*s,144+2.7*t,3.1,1.45,s*t*.76,0,Math.PI*2);ctx.fill()
   }
   for(const x of [-33,33]){
    path([[x-13,200],[x+13,200],[x+13,174],[x,169],[x-13,174]],shade)
    rect(x-14,191,28,10,'rgba(255,235,196,.52)')
    dot(x,195,1.8,'#70442c')
   }
  }
  if(style===2){
   rect(82,248,8,6)
   for(const y of [142,148])rect(-96,y,192,2.5)
   path([[19,216],[25,196],[31,208],[37,196],[43,216]],cream,3.6)
  }
  if(style===3)for(let y=156;y<=218;y+=20)rect(-96,y,192,6)
  if(style===4){
   rect(-96,163,192,9,shade)
   for(const s of [-1,1]){
    path([[0,169],[s*13,175],[s*17,173],[s*16,162],[s*11,161]],cream)
    path([[0,168],[s*7,166],[s*12,154],[s*7,156],[s*5,153]],cream)
   }
   dot(0,168,4.5,gold)
  }
  if(style===5){
   path([[-23,256],[0,201],[23,256]],cream)
   path([[-23,256],[0,201],[23,256]],shade,3)
   rect(-96,136,192,8,shade)
  }
  if([1,2,5].includes(style)){
   rect(-1,151,2,style===5?50:96,shade)
   for(let y=160;y<=(style===5?200:230);y+=17){
    dot(0,y-1,3.5,shade);dot(0,y,3,style===1?'#733c24':style===2?cream:gold)
   }
  }
  if(style===6){
   rect(-96,145,192,10,shade)
   rect(-96,149,192,2,gold)
   path([[-24,254],[0,227],[24,254]],cream)
   for(const s of [-1,1]){
    path([[0,231],[16*s,237],[17*s,223]],'#ac3545')
    path([[0,230],[6*s,230],[10*s,211],[4*s,214]],'#ac3545')
   }
   dot(0,230,4,gold)
   for(let y=166;y<211;y+=14)dot(0,y,2.6,cream)
  }
  if(style===7){
   path([[-22,255],[0,188],[22,255]],'#fff9ec')
   path([[-7,252],[7,252],[3,242],[7,212],[0,190],[-7,212],[-3,242]],'#a02737')
   for(const s of [-1,1]){
    path([[s*21,254],[s*38,236],[s*26,233],[s*33,228],[0,180]],shade)
    path([[s*20,253],[0,185]],'#e7be76',1.2)
   }
   rect(24,204,20,3,shade)
   path([[25,207],[33,213],[37,209],[43,212],[43,207]],cream)
   for(const y of [151,173])dot(0,y,3,gold)
  }
  if(style===8){
   path([[-24,255],[0,219],[24,255]],cream)
   path([[-8,254],[8,254],[4,247],[7,231],[0,220],[-7,231],[-4,247]],'#162339')
   for(let y=153;y<220;y+=18)dot(0,y,2.2,gold)
  }
  if(style===9){
   for(const x of [-10,10]){rect(x-1,208,2,30);dot(x,207,2.3,cream)}
   rect(-96,136,192,9,shade)
  }
  if(lining){
   path([[-21,251],[0,210],[21,251]],lining)
  }
  map.needsUpdate=true
 }
 return {bind,paint}
}
