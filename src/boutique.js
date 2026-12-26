import * as T from 'three'
import {colors} from './wardrobe.js'
import {onHead,ring,tone,mix,pair} from './sculpt.js'
const pi=Math.PI,tau=2*pi,cream='#fff0cb',gold='#f2b441',ink='#2a2433'
const lerp=(a,b,t)=>a+(b-a)*t

// Hairlines list [angle, height] from the nose to the nape and are mirrored.
const both=side=>[...side.slice(1).reverse().map(([a,y])=>[-a,y]),...side]
const short=both([[0,.205],[.5,.205],[.8,.165],[1,.06],[1.12,-.075],[1.34,-.055],[1.44,.04],[1.78,.04],[1.92,-.08],[2.2,-.2],[2.68,-.18],[pi,-.225]])
const layer=both([[0,.22],[.8,.2],[1.2,.09],[1.8,.08],[2.35,-.07],[2.8,-.03],[pi,-.075]])
const pulled=both([[0,.225],[.5,.21],[.85,.145],[1.05,.02],[1.16,-.05],[1.34,-.03],[1.44,.05],[1.78,.05],[2.05,-.13],[pi,-.19]])

// One closed shell from crown to hairline. The cut edge stands off the skin,
// so every style ends in a clean step and not in a feathered seam.
export function shell(H,c,line,{off=.042,rows=5,hang=.35,vol,cols,...sheet}={}){
 const angles=[]
 if(cols)for(let i=0;i<=cols;i++)angles.push(i*tau/cols-pi)
 else line.forEach(([a],i)=>{
  if(i){const b=line[i-1][0],n=Math.ceil((a-b)/.4);for(let j=1;j<n;j++)angles.push(lerp(b,a,j/n))}
  angles.push(a)
 })
 const edge=a=>{
  let i=1
  while(i<line.length-1&&line[i][0]<a)i++
  const p=line[i-1],q=line[i];return lerp(p[1],q[1],Math.min(1,(a-p[0])/(q[0]-p[0])))
 }
 const grid=[]
 for(let j=0;j<=rows;j++)grid.push(angles.map((a,i)=>{
  const low=edge(a),y=low+(.35-low)*Math.cos(j/rows*pi/2)
  return onHead(a,y,off+(vol?.(a,y,j/rows,i,j)??0),hang)
 }))
 H.sheet(c,grid,{thick:off+.014,from:[0,.02,0],...sheet})
}
// One swept lock between two edges of [angle, height, distance off the scalp].
export function lock(H,c,upper,lower,lift=.03,{rows=4,thick=.04,hang=1}={}){
 const grid=[]
 for(let j=0;j<=rows;j++){
  const t=j/rows
  grid.push(upper.map((u,i)=>{const l=lower[i];return onHead(lerp(u[0],l[0],t),lerp(u[1],l[1],t),lerp(u[2],l[2],t)+lift*Math.sin(pi*t)**.8,hang)}))
 }
 H.sheet(c,grid,{thick,from:[0,.02,0]})
}
const turned=(edge,k)=>edge.map(([a,y,o])=>[k*a,y,o])
function curtains(H,c,{low=0}={}){
 for(const k of pair)lock(H,c,
  turned([[.015,.325,.04],[.5,.312,.045],[.95,.25,.042],[1.28,.14,.03]],k),
  turned([[.03,.225,.03],[.36,.142,.055],[.74,.075,.055],[1.1,-.06+low,.036]],k))
}
function sweep(H,c,k=1){
 lock(H,c,
  turned([[.46,.3,.036],[.05,.33,.045],[-.5,.315,.046],[-.98,.245,.042],[-1.28,.14,.03]],k),
  turned([[.36,.2,.028],[.04,.14,.056],[-.4,.098,.06],[-.8,.05,.052],[-1.12,-.06,.034]],k),.034)
 lock(H,c,
  turned([[.48,.3,.036],[.86,.26,.04],[1.24,.15,.03]],k),
  turned([[.5,.2,.034],[.82,.11,.048],[1.12,-.05,.034]],k),.022)
}
function fringe(H,c,low,notch=[],off=.044){
 const at=[-.86,-.6,-.32,-.1,.1,.32,.6,.86]
 lock(H,c,at.map(a=>[a,.3-Math.abs(a)*.07,off]),at.map((a,i)=>[a,low+(notch.includes(i)?.04:0)+(Math.abs(a)>.8?.02:0),off+.004]),off/2)
}
// Faceted clumps in rings: large on top, smaller towards the ears.
function curls(H,c){
 for(const [y,n,s,turn] of [[.32,1,.32,0],[.265,6,.31,.5],[.15,8,.29,0],[0,6,.25,0],[-.12,4,.21,0]])for(let i=0;i<n;i++){
  // The lower rings leave the face free and run from ear to ear.
  const a=y>.1?turn+i*tau/n:y>-.1?1.2+i*(tau-2.4)/(n-1):2+i*(tau-4)/(n-1)
  const q=onHead(n===1?pi:a,y+(y>.1&&Math.cos(a)>.5?.075:0),.012)
  H.add(new T.DodecahedronGeometry(.5),c,...q,s*1.08,s*.94,s,i*1.3,a,i*.7)
 }
}
// One faceted ball set back on the skull; the face comes out through it.
function afro(H,c){
 const ball=new T.IcosahedronGeometry(1,3),at=ball.attributes.position
 for(let i=0;i<at.count;i++){
  const p=[at.getX(i),at.getY(i),at.getZ(i)],k=1+.035*Math.sin(p[0]*13+p[1]*7)*Math.cos(p[2]*11-p[1]*9)
  at.setXYZ(i,...p.map(v=>v*k))
 }
 H.add(ball,c,0,.115,-.125,.545,.475,.47,0,0,0,.99)
}
// A bun, tail or braid is seated on the scalp by a tie, never left floating.
const bun=(H,c,cloth,x,y,z,s)=>{
 H.stack(cloth,[[y-.05,s*.66,s*.66,x,z],[y+.012,s*.6,s*.6,x,z]],{n:10})
 H.stack(c,[[y,s*.7],[y+.035,s*1.02],[y+s*.62+.035,s*1.08],[y+s*1.22,s*.82],[y+s*1.45,s*.36]].map(([h,w])=>[h,w,w,x,z]),{n:8,p:2.3,turn:pi/8})
}
function braid(H,c,cloth,path,links){
 const at=t=>{const f=t*(path.length-1),i=Math.min(path.length-2,Math.floor(f));return path[i].map((v,q)=>lerp(v,path[i+1][q],f-i))}
 const rows=[]
 for(let i=0;i<links;i++){
  const s=1-.28*i/links,x=(i%2?1:-1)*.013
  for(const [t,r] of [[0,.044],[.66,.072],[.94,.05]]){const p=at((i+t)/links);rows.push([p[0]+x,p[1],p[2],r*s,r*s*.86])}
 }
 H.loft(c,rows,{n:6})
 const p=at(1)
 H.loft(cloth,[[p[0],p[1]+.012,p[2],.042],[p[0],p[1]-.026,p[2],.042]],{n:6})
 H.loft(c,[[p[0],p[1]-.02,p[2],.034],[p[0],p[1]-.055,p[2],.048],[p[0],p[1]-.12,p[2],.014]],{n:6})
}
// The shawl is pinned under the chin; its drape sits on the shoulders and is
// part of the outfit, so it stays still when the head turns.
function hijab(H,c){
 lock(H,tone(c,.62),[-.84,-.42,0,.42,.84].map(a=>[a,.225,.012]),[-.84,-.42,0,.42,.84].map(a=>[a,.165-Math.abs(a)*.04,.014]),0,{rows:1,thick:.016})
 // The city camera looks down behind the hood, so a lining hides the nape.
 shell(H,c,both([[0,.3],[1.1,.3],[1.35,-.2],[1.9,-.34],[pi,-.36]]),{off:.038,rows:5,hang:.7,thick:.02})
 // Rings run from the face opening to the back: depth, half width, half height, centre.
 const hood=[[.352,.306,.256,-.056,2.3],[.35,.344,.296,-.054,2.3],[.25,.42,.38,-.02,2.5],[.04,.442,.404,-.006,2.6],[-.16,.42,.362,.012,2.5],[-.3,.325,.28,.03,2.2],[-.385,.175,.155,.03,2],[-.402,0,0,.03,2]]
 H.sheet(c,hood.map(([z,w,h,y,q])=>Array.from({length:21},(_,i)=>{const [s,o]=ring(i*tau/20,q);return [s*w,y+o*h,z-(z>.34?.62*(s*w)**2:0)]})),{thick:.06,from:[0,0,0]})
 H.stack(c,[[-.46,.225,.19],[-.36,.285,.255,0,-.015],[-.26,.352,.31,0,-.045],[-.16,.4,.33,0,-.045]],{n:14,p:2.3})
}
export function hairstyle(H,p,c,cloth,covered){
 const id=p.hair,hatted=p.hat>0||covered
 if(id===6)return hijab(H,c)
 const scalp=colors.skin[p.skin+1],shadow=mix(scalp,c,.62)
 const off=hatted?.024:.042
 const trim=both([[0,.205],[.5,.205],[.8,.17],[1,.1],[1.5,.085],[2.2,.03],[pi,.0]])
 if([5,12,17].includes(id)){
  // Cat ears and headphones leave the crown bare, so only a real hat presses the fade flat.
  const pressed=hatted&&p.hat<8
  shell(H,shadow,id===12?short:short.map(([a,y])=>[a,Math.abs(a)<.9?.26:y]),{off:pressed?.012:.026,rows:5})
  if(id===5)shell(H,c,trim,{off:pressed?off:.042,rows:5})
  if(id===17)shell(H,c,trim,{off:pressed?off:.045,rows:6,thick:.13,vol:(a,y,t)=>hatted?0:.13*Math.max(0,Math.cos(a))**1.3*Math.min(1,t*2)*(.45+.55*t)})
 }else if(id===2)shell(H,c,both([[0,.2],[.74,.2],[.82,.02],[.85,-.25],[1.3,-.27],[1.6,-.235],[1.95,-.28],[2.3,-.24],[2.75,-.285],[pi,-.245]]),{off,rows:6,hang:1,thick:.1,vol:(a,y)=>y<0?.03*Math.sin(pi*Math.min(1,-y/.27)*.8):0})
 else if(id===9)shell(H,c,both([[0,.2],[.76,.2],[.83,.02],[.85,-.215],[1.3,-.18],[1.75,-.115],[2.1,-.145],[2.5,-.085],[2.85,-.115],[pi,-.07]]),{off,rows:5,hang:1,thick:.1,vol:(a,y)=>y<.05?.035*Math.min(1,(.05-y)/.2):0})
 else if(id===18)shell(H,c,both([[0,.2],[.78,.2],[.92,0],[.98,-.2],[1.3,-.24],[1.65,-.2],[2,-.27],[2.4,-.22],[2.8,-.29],[pi,-.24]]),{off,rows:6,hang:1,thick:.1,vol:(a,y,t)=>y<-.1?.05*(-.1-y)/.15:0})
 else if(id===10)shell(H,c,both([[0,.2],[.78,.2],[.9,-.08],[.98,-.44],[1.4,-.5],[1.9,-.53],[pi,-.55]]),{off,rows:11,hang:1,thick:.13,vol:(a,y)=>y<.06?.03*Math.sin((.06-y)*21)-Math.max(0,-.24-y)*.42:0})
 else if(id===16){
  shell(H,c,both([[0,.2],[.78,.2],[.95,-.1],[1.12,-.24],[1.4,-.19],[1.7,-.33],[2.1,-.28],[2.5,-.4],[2.85,-.33],[pi,-.4]]),{off:.03,rows:6,hang:1,thick:.09,vol:(a,y)=>y<-.2?-.16*(-.2-y):0})
  if(!hatted)shell(H,c,both([[0,.21],[.74,.2],[.92,.04],[1.14,-.06],[1.4,.05],[1.74,-.05],[2.1,.06],[2.5,-.05],[2.85,.05],[pi,-.05]]),{off:.076,rows:5})
 }else if(id===3){
  shell(H,c,short,{off:.024})
  if(!hatted)curls(H,c)
 }else if(id===14&&!hatted){
  shell(H,c,short,{off:.026,rows:4})
  afro(H,c)
 }else shell(H,c,[4,11,15].includes(id)?pulled:short,{off})
 // A second, shorter tier gives the back of short hair a cut edge to read.
 if([0,1,7,8].includes(id)&&!hatted)shell(H,c,layer,{off:.054,vol:(a,y,t)=>t&&Math.abs(a)<1.3?-.026:0})
 if(hatted){
  if(id===2||id===13)fringe(H,c,.118,[2,5],.026)
  if(id===9)fringe(H,c,.125,[],.026)
 }else if(id===0)sweep(H,c)
 else if(id===19)sweep(H,c,-1)
 else if([1,7,10,16].includes(id))curtains(H,c)
 else if([4,11,15].includes(id))for(const k of pair)lock(H,c,turned([[.03,.33,.03],[.5,.318,.032],[.95,.24,.03]],k),turned([[.04,.235,.024],[.44,.19,.034],[.86,.115,.028]],k),.018)
 else if(id===2||id===13)fringe(H,c,.092,[2,5])
 else if(id===9)fringe(H,c,.125)
 else if(id===8){
  lock(H,c,[[.6,.29,.034],[.36,.322,.042],[.12,.33,.044],[-.14,.33,.044],[-.4,.32,.044],[-.7,.29,.042],[-.96,.24,.038],[-1.2,.17,.03]],
   [[.52,.19,.032],[.26,.105,.05],[.04,.15,.054],[-.22,.075,.058],[-.44,.13,.056],[-.72,.03,.052],[-.86,.09,.046],[-1.16,-.06,.034]],.034)
 }else if(id===12)
  H.loft(c,[[0,.2,.05],[0,.275,.15],[0,.325,.085],[0,.35,.2],[pi,.33,.1],[pi,.28,.2],[pi,.18,.09],[pi,.06,.15],[pi,-.1,.04]].map(([a,y,d],i)=>{const q=onHead(a,y,.012,0);return [0,q[1],q[2],.068-Math.abs(i-4)*.005,d]}),{n:6,p:1.6})
 else if(id===18)for(const k of pair)lock(H,c,turned([[.02,.327,.044],[.5,.315,.05],[.96,.24,.05],[1.24,.1,.044]],k),turned([[.035,.262,.036],[.3,.13,.07],[.68,.085,.07],[1.04,-.13,.085]],k),.034)
 if(id===4&&!hatted)bun(H,c,cloth,0,.365,-.17,.158)
 if(id===11)for(const k of pair)bun(H,c,cloth,k*.24,.325,-.05,.128)
 if(id===7)for(const k of pair){
  H.loft(cloth,[[k*.385,.08,-.1,.082],[k*.45,.08,-.1,.078]],{n:8})
  H.loft(c,[[k*.43,.09,-.1,.045,.05],[k*.5,.07,-.1,.085,.095],[k*.535,-.07,-.1,.1,.115],[k*.525,-.22,-.09,.078,.09],[k*.49,-.35,-.08,.018]],{n:6})
 }
 if(id===15){
  H.loft(cloth,[[0,.335,-.19,.066],[0,.37,-.245,.066]],{n:8})
  H.loft(c,[[0,.36,-.23,.06],[0,.43,-.34,.12,.09],[0,.35,-.48,.165,.1],[0,.13,-.53,.16,.095],[0,-.09,-.5,.115,.07],[0,-.27,-.45,.02]],{n:6})
 }
 if(id===13)for(const k of pair)braid(H,c,cloth,[[k*.395,-.03,.06],[k*.385,-.26,.15],[k*.33,-.53,.2]],5)
 if(id===19)braid(H,c,cloth,[[.39,-.03,.03],[.385,-.28,.14],[.31,-.62,.21]],6)
}

const lap=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i*tau/n-pi,i))
const oval=(a,w,y,d,x=0,z=0,p=2.2)=>{const [s,c]=ring(a,p);return [x+s*w,y,z+c*d]}
export function arch(H,c,off,w,d,z=0){
 H.sheet(c,Array.from({length:13},(_,i)=>{
  const a=(i/12-.5)*pi*1.04,r=.4+off
  return [-w,w].map(q=>[Math.sin(a)*r,-.03+Math.cos(a)*(.392+off),z+q])
 }),{thick:2*d,back:true,inner:.8,from:[0,-.1,z]})
}
export function headwear(H,id,c){
 const deep=tone(c,.74)
 if(id===1){
  shell(H,c,both([[0,.165],[1.2,.15],[pi,.09]]),{off:.058,rows:4,cols:16,vol:(a,y,t)=>.03*(1-t)})
  H.sheet(cream,[[.312,.087],[.285,.084],[.235,.079],[.172,.071]].map(([y,o])=>[-.785,-.393,0,.393,.785].map(a=>onHead(a,y,o))),{thick:.03})
  const brim=[0,.5,1].map(t=>[-.86,-.58,-.3,0,.3,.58,.86].map(a=>{
   const p=onHead(a,.165,.05),e=Math.cos(a*1.5)
   return [p[0]*(1+.05*t),p[1]-.028*t-.05*t*Math.abs(a)**2,p[2]+.23*t*Math.max(.12,e)]
  }))
  H.sheet(deep,brim,{thick:.022,back:true,inner:.8,from:[0,-1,.4]})
  H.stud(deep,0,.448,0,.06,.03,0,-pi/2)
 }else if(id===2)peci(H,'#26212e')
 else if(id===3){
  H.stack(deep,[[.15,.43,.415],[.215,.42,.405]],{n:16,p:2.4})
  H.stack(c,[[.2,.415,.4,0],[.255,.478,.45,-.025],[.35,.45,.425,-.07],[.435,.29,.28,-.1],[.46,.1,.09,-.1]],{n:14,p:2.2})
  H.block(deep,-.1,.475,0,.036,.06,.036)
 }else if(id===4){
  shell(H,c,both([[0,.13],[pi,.05]]),{off:.072,rows:5,cols:14,vol:(a,y,t)=>.03*(1-t)})
  H.sheet(deep,[.225,.09].map((y,j)=>lap(28,(a,i)=>{const low=j?y-.05*(1-Math.cos(a))/2:y-.02*(1-Math.cos(a))/2;return onHead(a,low,.108-(i%2)*.014)})),{thick:.035})
  H.ell(cream,0,.475,0,.17,.16,.17)
 }else if(id===5){
  H.stack(c,[[.15,.422,.405],[.33,.39,.372],[.385,.35,.335],[.395,.1,.1]],{n:14,p:2.4})
  H.stack(deep,[[.165,.426,.41],[.2,.422,.405]],{n:14,p:2.4})
  H.sheet(c,[[.17,.415,.4],[.04,.505,.5]].map(([y,w,d])=>lap(14,a=>oval(a,w,y,d,0,0,2.4))),{thick:.02,back:true})
 }else if(id===6){
  H.stack(c,[[.15,.422,.415],[.3,.392,.4],[.43,.32,.36],[.455,.28,.33],[.4,.13,.25]],{n:14,p:2.3})
  H.stack(ink,[[.155,.428,.42],[.222,.414,.41]],{n:14,p:2.3})
  H.sheet(c,[[.17,.41,.4],[.155,.55,.56]].map(([y,w,d],j)=>lap(20,a=>oval(a,w,y+j*(.035*Math.sin(a)**2-.035*Math.cos(a)),d))),{thick:.024,back:true})
 }else if(id===7){
  const tips=[[.215,.39,.372],[.29,.395,.377],[.42,.42,.4]]
  H.sheet(gold,tips.map(([y,w,d],j)=>lap(14,(a,i)=>oval(a,w,j===2&&i%2?.315:y,d,0,0,2.4))),{thick:.024,back:true})
  H.stack(tone(gold,.78),[[.21,.4,.382],[.24,.402,.384]],{n:14,p:2.4})
  for(const a of [-1.8,-.9,0,.9,1.8]){const [s,o]=ring(a,2.4);H.ell(c,s*.405,.285,o*.387,.06,.075,.045,0,0,a)}
 }else{
  arch(H,id===8?deep:c,id===8?.074:.07,id===8?.034:.05,.02)
  for(const k of pair){
   if(id===8){
    H.loft(c,[[k*.225,.33,0,.12,.05],[k*.265,.44,0,.085,.036],[k*.295,.56,0,.012]],{n:6,p:1.7})
    H.loft('#f39a96',[[k*.23,.36,.038,.07,.018],[k*.27,.45,.03,.046,.014],[k*.29,.515,.014,.008]],{n:4})
   }else{
    H.loft(ink,[[k*.39,-.05,0,.1,.125],[k*.455,-.05,0,.105,.13]],{n:10,p:2.4})
    H.loft(c,[[k*.45,-.05,0,.09,.115],[k*.5,-.05,0,.088,.112],[k*.52,-.05,0,.062,.084]],{n:10,p:2.4})
   }
  }
 }
}
// Low oval velvet cap: narrower than long, tapering up to a soft ridge.
export function peci(H,c,low=.13){
 H.stack(c,[[low,.414,.432],[low+.03,.418,.436],[low+.225,.38,.404],[low+.262,.32,.368],[low+.282,.09,.24]],{n:20,p:2})
}
// Every pair of glasses is one flat frame with the same bar and temples.
function frame(H,c,k,w,h,p,bar,n=14,y=-.048,z=.392){
 const face=[[1,0],[1,.022],[0,.022]].map(([outer,front])=>Array.from({length:n+1},(_,i)=>{
  const [s,o]=ring(i*tau/n,p),g=outer?bar/2:-bar/2
  return [k*.15+s*(w+g),y+o*(h+g),z-.022+front-Math.abs(k*.15+s*w)**2*.22]
 }))
 H.sheet(c,face,{thick:.004,from:[k*.15,y,z-.3]})
}
function lens(H,c,k,w,h,p,n=14,y=-.048,z=.386){
 H.loft(c,[[k*.15,y,z-.03,w,h],[k*.15,y,z,w,h]],{n,p})
}
export function eyewear(H,id,c){
 const metal=id===4||id===7,colour=id===1?'#5f3a2b':id===5||id===6?c:metal?gold:ink
 for(const k of pair){
  if(id===7&&k<0)continue
  if(id===1)frame(H,colour,k,.098,.098,2,.018)
  if(id===2)frame(H,colour,k,.104,.078,4,.02)
  if(id===3){lens(H,'#2c3040',k,.11,.08,3.4);frame(H,colour,k,.108,.078,3.4,.02)}
  if(id===4){lens(H,'#4a4450',k,.1,.082,2.3);frame(H,colour,k,.104,.086,2.3,.016)}
  if(id===5)frame(H,colour,k,.1,.084,3,.034)
  if(id===6){
   const star=[];for(let j=0;j<=10;j++){const a=j*tau/10,r=j%2?.08:.142;star.push([k*.15+r*Math.sin(a),-.05+r*Math.cos(a)])}
   H.sheet(c,[star.map(()=>[k*.15,-.05,.4]),star.map(([x,y])=>[x,y,.392])],{thick:.022,from:[k*.15,-.05,0]})
   lens(H,'#2c3040',k,.054,.054,2,10,-.05,.404)
  }
  if(id===7){frame(H,colour,k,.096,.096,2,.018);H.loft(gold,[[.24,-.09,.36,.006],[.27,-.22,.33,.006]],{n:4})}
  else H.loft(id===6?ink:colour,[[k*.24,-.026,.362,.009,.011],[k*.335,-.026,.27,.009,.011],[k*.4,-.034,.02,.009,.011]],{n:4,turn:pi/4})
 }
 if(id!==7)H.block(id===6?ink:colour,0,-.036,.392,.08,.02,.016)
}
