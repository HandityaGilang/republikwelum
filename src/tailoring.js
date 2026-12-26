import {colors} from './wardrobe.js'
import {ring,across,tone,pair} from './sculpt.js'
const pi=Math.PI,tau=2*pi,ink='#2a2433',ivory='#f7ead0',gold='#f2b441'
const lerp=(a,b,t)=>a+(b-a)*t
// Detail has two sizes: a fastener and a patch. Nothing on cloth is smaller.
const S=.036,M=.09

// Pattern rows go from hem to neckline. Each row controls elevation, two
// radii and the opening angle. An open front has a turned-in facing.
function sew(part,color,rows,{n=16,folds=0,lid=false,front=false}={}){
 const pos=[],idx=[],open=rows.some(row=>row[3]>0)
 const columns=n+1+(open?2:0)
 for(let j=0;j<rows.length;j++){
  const [y,w,d,gap=0,fold=folds*(1-j/(rows.length-1))]=rows[j]
  for(let i=0;i<columns;i++){
   const u=Math.max(0,Math.min(1,(i-Number(open))/n))
   const [s,c]=ring(front?(u-.5)*3.7:gap+u*(tau-2*gap))
   const inset=open&&(i===0||i===columns-1)?.024:0
   const pleat=fold*(i%2)
   pos.push([(w-inset+pleat)*s,y,(d-inset+pleat)*c])
   const k=j*columns+i
   if(i&&j)idx.push(k-columns-1,k-columns,k,k-columns-1,k,k-1)
  }
 }
 if(lid){
  pos.push([0,rows[0][0]+.004,0])
  for(let i=1;i<columns;i++)idx.push(i,i-1,pos.length-1)
 }
 part.mesh(pos,idx,color)
}

// Motifs are drawn in units of the repeat and keep their traditional layout.
const turn=(q,a)=>q.map(([x,y])=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)])
const seed=[[0,.05],[.15,.17],[.16,.36],[0,.5],[-.16,.36],[-.15,.17]]
const petal=[[0,.06],[.17,.27],[0,.44],[-.17,.27]]
const cloud=[[-.86,-.2],[-.3,-.27],[.3,-.27],[.86,-.2],[.57,-.06],[.61,.08],[.48,.18],[.32,.17],[.28,.32],[.08,.43],[-.14,.38],[-.25,.21],[-.42,.24],[-.55,.12],[-.51,-.04]]
const motifs={
 kawung:c=>[...[1,3,5,7].map(q=>[c[0],turn(seed,q*pi/4)]),[c[1],[[0,-.08],[.08,0],[0,.08],[-.08,0]]]],
 cloud:c=>[[c[0],cloud],[c[1],cloud.map(([x,y])=>[x*.7,y*.64])],[c[2],cloud.map(([x,y])=>[x*.38,y*.3])]],
 bloom:c=>[...[0,1,2,3,4].map(q=>[c[0],turn(petal,q*tau/5)]),[c[1],[[0,-.1],[.1,0],[0,.1],[-.1,0]]],...[-1,1].map(q=>[c[2],turn([[0,.44],[.1,.6],[0,.74],[-.1,.6]],q*2.5)])]
}

export function dress(body,p,{H,L,r,b,shoulders,thick,top,pants,skin,accent,plain}){
 const style=p.outfit
 const id=style>=10?[0,6,5,2,8,1,4,0,0,1,4,2][style-10]:style,fit=[-.04,0,.11][p.fit??1]
 const jacket=id===1,shirt=id===2,hood=id===3,varsity=id===6,bib=id===7,knit=id===8,coat=id===9
 const outer=jacket||knit||coat,full=hood||varsity
 const inner=colors.top[(p.inner??4)+1],shadow=tone(top,.72)
 const skirt=[2,4,6,9].includes(p.leg)
 let skirtRows
 const shoulder=.205*shoulders*(1+fit*.5+(full?.05:0))
 const ease=1+fit+(full?.08:outer?.05:0)
 const waist=(full?1:knit?.95:shirt?.92:.95)+fit*.3+(r/.222-1)*.25
 const hem=style===18&&!skirt?-L*.265:skirt?.012:-(.056+fit*.4+(hood?.04:0))
 const base=outer||style===13?inner:top
 const depth=b*ease,radius=r*ease
 // The covered torso is omitted. The first shell forms the shirt itself.
 const size=outer?.9:1
 const block=[
  [hem,radius*(full?.93:1),depth*(full?.93:1)],
  [hem+.07,radius,depth],
  [H*.36,radius*waist,depth*waist],
  [H*.64,shoulder*1.07,depth],
  [H*.8,shoulder,depth*.94],
  [H*.9,shoulder*.74,depth*.8],
  [H*.985,.112,.108]
 ]
 const shell=block.map(([y,w,d],i)=>i>5?[y,w,d]:[y,w*size,d*size])
 sew(body,base,shell,{lid:true,front:outer})
 body.stack(skin,[[H*.93,.092,.088],[H+.05,.088,.084]],{n:10})
 function at(y,rows=block){
  const i=rows.findIndex(row=>row[0]>=y)
  if(i<=0)return rows[i<0?rows.length-1:0].slice(1)
  const a=rows[i-1],c=rows[i],t=(y-a[0])/(c[0]-a[0])
  return [1,2,3].map(k=>lerp(a[k]??0,c[k]??0,t))
 }
 // Every trim is placed on the garment surface, so nothing can float.
 function on(a,y,off=0,rows=block){
  const [w,d]=at(y,rows),[s,c]=ring(a)
  return [(w+off)*s,y,(d+off)*c]
 }
 const seat=(x,y,side,rows)=>{const a=across(Math.max(-.97,Math.min(.97,x/at(y,rows)[0])));return side<0?pi-a:a}
 function band(color,y,h,rows=block,off=.007){
  const levels=[y,...rows.map(q=>q[0]).filter(q=>q>y+.012&&q<y+h-.012),y+h]
  sew(body,color,levels.map(v=>{const [w,d,gap]=at(v,rows);return [v,w+off,d+off,gap]}))
 }
 function button(x,y,c=ivory,rows=block,off=.008){
  const a=seat(x,y,1,rows),q=on(a,y,off,rows);body.stud(c,...q,S,.018,Math.atan2(x,q[2])*-.8)
 }
 function patch(c,x0,x1,y0,y1,{side=1,rows=block,off=.018,thick=.022,taper=0}={}){
  body.sheet(c,[0,.5,1].map(t=>[0,1/3,2/3,1].map(u=>{
   const y=lerp(y0,y1,t),m=(x0+x1)/2,x=m+(lerp(x0,x1,u)-m)*(1-taper*t);return on(seat(x,y,side,rows),y,off,rows)
  })),{thick})
 }
 function strap(c,path,width,{side=1,rows=block,off=.014,over=0}={}){
  // Halfway points follow the curved shoulder. A strap worn over the clothes rises `over` the collar.
  const line=path.flatMap(([x,y,lift=off],i)=>{
   const [u,v,near=off]=path[i+1]??[]
   return i<path.length-1?[[x,y,lift],[(x+u)/2,(y+v)/2,(lift+near)/2]]:[[x,y,lift]]
  })
  body.sheet(c,line.map(([x,y,lift])=>[-.5,0,.5].map(u=>on(seat(x+u*width,y,side,rows),y,lift+over*Math.min(1,Math.max(0,y/H-.6)/.2),rows))),{thick:Math.max(over?.03:.018,off)})
 }
 // The two edges of a fold are measured on the actual garment. Angles
 // run from the centre front towards each shoulder.
 function fold(color,rows,profile,thick=.014){
  // Both sides are cut from the edge inwards, so a pair is a true mirror.
  const right=profile[0][1]+profile[0][2]>0
  body.sheet(color,profile.map(([height,start,end,rise=.01])=>
   Array.from({length:5},(_,j)=>on(lerp(start,end,right?1-j/4:j/4),height*H,rise+.006*Math.sin(pi*j/4),rows))),{thick})
 }
 function neckline(color,low,high,off){
  const line=[low,high].map(level=>Array.from({length:13},(_,i)=>{
   const a=(i/12-.5)*pi;return on(a,H*(level+(.98-level)*(1-Math.cos(a)**2)),off,shell)
  }))
  body.sheet(color,line,{thick:.012})
 }
 const collar=c=>{for(const k of pair){
  const leaf=[[.775,.3,.36,.02],[.82,.16,.56,.02],[.875,.03,.7,.02],[.93,.05,.95,.02],[.985,.12,1.5,.024]]
  fold(c,shell,k>0?leaf:leaf.map(([y,a,e,h])=>[y,-e,-a,h]))
 }}
 const [mw,md]=at(H*.4),arc=[0]
 for(let i=1;i<=48;i++){const [x,z]=ring((i-1)*pi/48),[u,v]=ring(i*pi/48);arc[i]=arc[i-1]+Math.hypot((u-x)*mw,(v-z)*md)}
 const half=arc[48]
 // Walk a distance round the body from the centre front.
 const round=s=>{
  s-=2*half*Math.round(s/(2*half))
  const q=Math.abs(s);let i=1
  while(i<48&&arc[i]<q)i++
  return Math.sign(s)*(i-1+(q-arc[i-1])/(arc[i]-arc[i-1]))*pi/48
 }
 function print(part,shape,size,place){
  for(const [c,q] of shape)part.mesh([place(0,0),...q.map(([x,y])=>place(x*size,y*size))],q.flatMap((_,i)=>[0,i+1,(i+1)%q.length+1]),c)
 }
 const motif=id===4?{4:motifs.kawung([ivory,gold]),16:motifs.cloud([ivory,tone(top,.45),ivory]),20:motifs.bloom([ivory,gold,tone(top,.5)])}[style]:null
 const repeat={4:.135,16:.2,20:.16}[style]
 if(motif){
  const count=Math.round(2*half/(repeat*(style===16?1.55:1.12))),pitch=2*half/count
  for(let j=0;j<3;j++)for(let i=0;i<count;i++){
   const s=(i+(j%2?.5:0)+.5)*pitch,y=hem+.085+j*(H*.8-hem-.13)/2.6
   if(Math.abs(round(s))<.12)continue
   print(body,motif,repeat*(j===2?.86:1),(x,v)=>on(round(s+x),y+v,.007))
  }
 }
 if(style===10){
  const flap=[[.62,.02,.1,.022],[.72,.06,.5,.03],[.82,.12,.8,.04],[.92,.2,1.3,.045],[.985,.3,pi,.03]]
  for(const k of pair)fold(ivory,shell,k>0?flap:flap.map(([y,a,e,h])=>[y,-e,-a,h]))
  patch(ivory,-shoulder*.78,shoulder*.78,H*.58,H*.9,{side:-1,off:.032,thick:.03,taper:.3})
  for(const k of pair)body.sheet(accent,[[k*.012,.62],[k*.05,.5],[k*.075,.36]].map(([x,y],j)=>[-1,1].map(u=>on(seat(x+u*(.014+j*.014),H*y,1),H*y,.026))),{thick:.02})
  body.block(accent,0,H*.62,on(0,H*.62,.03)[2],.05,.05,.034)
  band(ivory,hem+.045,.03)
 }else if(style===17){
  const levels=[hem+.012,hem+.07,H*.36,H*.64,H*.8,H*.9],set=Math.round(2*half/.115),step=2*half/set
  for(let i=0;i<set;i++)for(const [o,w,c] of [[0,.034,shadow],[.03,.009,gold],[.052,.012,ivory]]){
   const s=i*step+o,a=round(s-w/2),e=round(s+w/2)
   body.mesh(levels.flatMap(y=>[on(a,y,.006),on(e,y,.006)]),levels.slice(1).flatMap((_,j)=>[2*j,2*j+1,2*j+3,2*j,2*j+3,2*j+2]),c)
  }
  neckline(shadow,.88,.965,.01)
 }else if(style===18){
  band(ivory,hem+.03,.034);band(shadow,H*.3,.05)
  strap(ivory,[[0,H*.44],[0,H*.7],[0,H*.92]],.062)
  for(let j=0;j<3;j++)button(0,H*(.52+j*.15),gold,block,.018)
  neckline(shadow,.9,.97,.01)
 }else if(style===13){
  const vest=block.map(([y,w,d],i)=>[y,w+(i>5?.004:.014),d+(i>5?.004:.016)]),cut=[[.6,.015],[.76,.24],[.9,.62],[.985,.95]]
  sew(body,top,vest,{lid:true});band(shadow,hem,.058,vest)
  fold(inner,vest,cut.map(([y,a])=>[y,-a,a,.006]))
  for(const k of pair)fold(shadow,vest,cut.map(([y,a])=>k>0?[y,a-.03,a+.2,.012]:[y,-a-.2,.03-a,.012]))
  const leaf=[[.8,.1,.24,.024],[.88,.04,.56,.026],[.985,.1,1.3,.028]]
  for(const k of pair)fold(tone(inner,.94),vest,k>0?leaf:leaf.map(([y,a,e,h])=>[y,-e,-a,h]))
 }else if(style===21){
  // The beskap closes to one side and has a stand collar.
  band(gold,hem+.024,.022)
  strap(shadow,[[radius*.36,hem+.05],[radius*.36,H*.4],[radius*.3,H*.64],[radius*.12,H*.9]],.05,{off:.012})
  for(let j=0;j<4;j++)button(radius*[.36,.36,.32,.2][j],H*(.14+.21*j),gold,block,.016)
  sew(body,shadow,[[H*.94,.142,.134],[H*1.0,.132,.126]]);sew(body,gold,[[H*.99,.136,.13],[H*1.005,.133,.127]])
 }else if(outer){
  const gap=coat?.3:knit?.36:.26
  const end=style===14?-L*.24:coat?-L*.49:skirt?.03:hem-(knit?.07:.012)
  const over=y=>skirt&&y<.05?[r*(1.05+.44*Math.max(0,-y)/L*1.7)+.022,b*(1.06+.62*Math.max(0,-y)/L*1.7)+.022]:[0,0]
  const rows=[
   [end,coat?r*1.42:radius*1.03,coat?b*1.6:depth*1.03,gap+.12],
   [Math.max(end+.03,hem+.07),coat?r*1.16:radius*1.03,coat?b*1.18:depth*1.03,gap],
   [H*.36,radius*waist*1.03,depth*waist*1.03,gap*.9],
   [H*.62,shoulder*1.1,depth*1.05,gap*1.1],
   [H*.75,shoulder*1.07,depth*1.02,gap*1.5],
   [H*.84,shoulder*1,depth*.98,gap*2],
   [H*.93,.158,.15,.82],[H*1.0,.128,.124,.66]
  ].map(([y,w,d,a])=>{const [u,v]=over(y);return [y,Math.max(w,u),Math.max(d,v),a]})
  sew(body,top,rows)
  // Reversed winding makes the lining visible through the open front.
  sew(body,tone(top,.56),rows.map(([y,w,d,a])=>[y,w-.009,d-.009,a]).reverse())
  const mirror=(q,k)=>k>0?q:q.map(([y,a,e,h])=>[y,-e,-a,h])
  for(const k of pair){
   // Bound edges stay on either side of the opening, even on loose fits.
   const width=knit?.17:style===14?.24:.1
   fold(knit||style===15?shadow:style===14?ivory:coat?tone(top,.86):style===19?ivory:tone(top,.8),rows,mirror(rows.map(([y,,,a])=>[y/H,a-.012,a+width,.009]),k))
   if(coat){
    fold(tone(top,1.16),rows,mirror([[.5,.29,.36,.024],[.64,.33,.74,.028],[.76,.44,1.02,.032],[.86,.6,1.06,.03]],k))
    fold(tone(top,.8),rows,mirror([[.79,.56,.7,.042],[.87,.6,1.14,.042],[.94,.76,2.2,.036],[1,.7,pi,.03]],k))
    for(const y of [.2,.42])button(k*radius*.56,H*y,gold,rows,.012)
   }else if(style!==14&&style!==15)patch(shadow,k*radius*.5,k*radius*.86,H*.13,H*.29,{rows})
  }
  if(style===14){
   band(accent,H*.2,.13,block,.03)
   body.block(accent,0,H*.32,-depth-.07,.2,.15,.07);body.block(tone(accent,.75),0,H*.32,-depth-.085,.06,.16,.07)
  }
  if(style===15)for(const k of pair){
   patch(shadow,k*radius*.4,k*radius*.82,H*.47,H*.62,{rows,taper:.1});button(k*radius*.6,H*.575,gold,rows,.02)
   patch(shadow,k*radius*.5,k*radius*.86,H*.1,H*.25,{rows})
  }
  if(style===19)band(ivory,H*.5,.075,rows,.012)
 }else if(hood||varsity){
  band(shadow,hem,.05)
  if(style===11){
   patch(accent,shoulder*.34,shoulder*.8,H*.57,H*.68)
   strap(ink,[[0,hem+.05],[0,H*.4],[0,H*.9]],.024)
   neckline(shadow,.85,.965,.014)
  }else if(varsity){
   neckline(shadow,.8,.965,.012)
   neckline(ivory,.845,.885,.018)
   band(ivory,hem+.02,.014,block,.012)
   strap(shadow,[[0,hem+.05],[0,H*.4],[0,H*.8]],.04,{off:.01})
   for(let j=0;j<3;j++)button(0,H*(.16+j*.24),ivory,block,.012)
   patch(ivory,shoulder*.36,shoulder*.86,H*.56,H*.72);patch(accent,shoulder*.46,shoulder*.76,H*.59,H*.69,{off:.024})
  }else{
   // A folded hood: a roll round the neck and one soft pouch behind it.
   const roll=[];for(let i=0;i<=12;i++){const a=.42+i/12*(tau-.84),q=(1-Math.cos(a))/2;roll.push([Math.sin(a)*(.15+.02*q),H*(.9+.07*q),Math.cos(a)*.15-.012*q,.036+.022*q,.04+.03*q])}
   body.loft(top,roll,{n:6})
   body.stack(top,[[H*.5,.05,.03,0,-depth*.9],[H*.6,.13,.06,0,-depth*.92],[H*.78,.17,.085,0,-depth*.9],[H*.93,.15,.07,0,-depth*.72]],{n:10,p:2.4})
   patch(shadow,-radius*.62,radius*.62,H*.06,H*.3,{taper:.34})
   for(const k of pair){strap(ivory,[[k*.05,H*.6],[k*.052,H*.75],[k*.05,H*.88]],.016);body.block(gold,k*.05,H*.585,on(seat(k*.05,H*.585,1),H*.585,.012)[2],.026,.04,.02)}
  }
 }else if(bib){
  const denim=tone(pants,.82)
  sew(body,pants,[hem-.004,hem+.07,H*.2,H*.36,H*.42].map(y=>{const [w,d]=at(y);return [y,w+.016,d+.016]}),{lid:true})
  patch(pants,-shoulder*.62,shoulder*.62,H*.38,H*.72,{off:.024,thick:.03,taper:.12})
  patch(denim,-shoulder*.36,shoulder*.36,H*.46,H*.6,{off:.034})
  for(const k of pair){
   strap(pants,[[k*shoulder*.5,H*.66],[k*shoulder*.52,H*.8],[k*shoulder*.46,H*.93]],.05,{off:.02,over:.024})
   strap(pants,[[k*shoulder*.2,H*.4],[k*shoulder*.36,H*.7],[k*shoulder*.46,H*.93]],.05,{side:-1,over:.024})
   button(k*shoulder*.48,H*.68,gold,block,.034)
  }
 }else if(shirt||id===4){
  strap(motif?tone(top,.86):shadow,[[0,hem+.004],[0,H*.36],[0,H*.64],[0,H*.86]],.05,{off:.009})
  collar(motif?tone(top,.72):ivory)
  for(let j=0;j<3;j++)button(0,H*(.12+.24*j),motif?gold:ivory,block,.012)
 }else if(id===5){
  if(style===12){band(ivory,H*.3,H*.2);neckline(ivory,.84,.965,.014)}
  else{for(let j=0;j<3;j++)band(ivory,H*(.1+.23*j),H*.105);neckline(shadow,.9,.97,.01)}
 }else{
  neckline(shadow,.895,.968,.01)
  if(!plain&&p.bag!==1&&p.bag!==6)patch(tone(top,.84),shoulder*.3,shoulder*.3+M,H*.52,H*.66)
 }
 if(skirt){
  const pleat=p.leg===4||p.leg===9,length=L*(p.leg===6?.8:p.leg===9?.43:pleat?.54:.58)
  const rows=[[-length,r*1.4,b*1.58],[-length*.45,r*1.16,b*1.24],[.016,r*1.03,b*1.04],[.056,r*.96,b*.96]]
  sew(body,pants,rows,{n:pleat?32:16,folds:pleat?.034:0,lid:true})
  band(tone(pants,.74),.006,.044,rows,.008)
  // The stripe follows the pleats, so it uses the same fold at both edges.
  if(p.leg===9)sew(body,ivory,[.035,.07].map(t=>{const y=-length+t,[w,d]=at(y,rows);return [y,w+.005,d+.005,0,.034*(1-t/length*.6)]}),{n:32})
  skirtRows=rows
 }
 const back=depth*(outer?1.05:1)
 if(p.bag===1||p.bag===6){
  for(const k of pair)strap(accent,[[k*.145,H*.2],[k*.15,H*.5],[k*.14,H*.76],[k*.11,H*.95]],.046,{off:outer?.03:.02,over:.024})
  body.block(accent,0,H*.5,-back-.075,.32,.36,.16,{cut:.3})
  body.block(tone(accent,.78),0,H*.37,-back-.16,.23,.15,.05,{cut:.3})
  if(p.bag===6)for(const k of pair)body.loft(accent,[[k*.075,H*.76,-back-.07,.05,.03],[k*.1,H*.96,-back-.08,.055,.03],[k*.115,H*1.12,-back-.09,.02,.014]],{n:6})
 }
 if(p.bag===4){band(accent,H*.1,.046,block,.02);body.block(accent,.02,H*.13,back+.05,.26,.13,.085,{cut:.3});body.block(tone(accent,.7),.02,H*.15,back+.09,.2,.026,.018)}
 if([2,5,7].includes(p.bag)){
  const lift=outer?.032:.018,low=p.bag===5?H*.34:H*.2
  for(const side of pair)strap(accent,[[-radius*.8,low],[-radius*.42,H*.45],[0,H*.7],[.09,H*.93]],.042,{side,off:lift,over:.024})
  if(p.bag===5){
   body.block(ink,-.02,H*.34,back+.075,.24,.16,.1);body.stud(accent,-.02,H*.34,back+.13,.13,.05,0,0,12);body.stud(ink,-.02,H*.34,back+.16,.09,.02,0,0,12)
   body.block(gold,.06,H*.34+.088,back+.075,.045,.026,.04)
  }else{
   const w=p.bag===7?.27:.2,h=p.bag===7?.21:.16,x=-radius*.62
   body.block(accent,x,H*.12,back+.05,w,h,.09,{cut:.25,ry:-.3})
   body.block(tone(accent,.74),x-.008,H*.12+h*.24,back+.082,w*1.02,h*.5,.045,{cut:.25,ry:-.3})
   if(p.bag===7)body.block(gold,x-.02,H*.12+.01,back+.11,S,S,.018,{ry:-.3})
  }
 }
 const long=outer||full||p.hair===6||[12,13,18,21].includes(style)
 if(p.hair===6){
  // The shawl rests on the shoulders: one end crosses, the other hangs.
  const c=colors.tint[p.tint+1],reach=shoulder*.94+.052*thick+.1*thick*(long?1.06:1)
  const cape=[[H*.58,reach+.02,depth+.062],[H*.74,reach,depth+.05],[H*.87,reach*.87,depth+.036],[H*.97,.19,.18],[H*1.06,.17,.165]]
  sew(body,c,cape)
  const cloth=(a,y,off)=>on(a,y,off,cape)
  body.sheet(tone(c,1.1),Array.from({length:7},(_,i)=>{const t=i/6,a=-1.25+2.05*t,y=H*(1.0-.2*t);return [-1,1].map(u=>cloth(a,y+u*(.034+.012*t),.014))}),{thick:.02})
  body.sheet(c,[[H*.84,0],[H*.62,.05],[H*.5,outer?.05:.032],[H*.3,outer?.04:.022]].map(([y,o],j)=>[-1,1].map(u=>{const a=seat(.105+u*(.05+j*.006),y,1);return j<2?cloth(a,Math.max(y,H*.6),.02).map((v,q)=>q===1?y:v):on(a,y,o)})),{thick:.03})
  body.stud(gold,...cloth(.62,H*.815,.026),S,.02,-.4)
 }
 const armLength=H*.798
 // A flush raglan cap meets the shoulder below its slope. The elbow bends a
 // little, and the hand returns to the axis that props are attached to.
 function sleeve(A,k,fore){
  const puff=(hood?1.1:knit?1.06:varsity?1.05:1)+fit*.8,wide=style===14?1.5:1
  const cloth=style===13?inner:varsity&&style!==11?ivory:top
  const end=long?.86:shirt?.4:.42+fit*.5
  const list=long?[[-.16,.03,-.06],[-.08,.06,-.026],[.05,.077*puff],[.45,.075*puff],[.78,.07*puff*wide],[.86,.066*puff*wide]]
   :[[-.16,.03,-.06],[-.08,.06,-.026],[.05,.078*puff],[end,.086*puff]]
  function run(part,c,rows,from=0){
   part.stack(c,[...rows].reverse().map(([t,w,x=0])=>[(from-t)*armLength,w*thick,w*1.06*thick,x*k,fore?0:-.03*Math.sin(pi*Math.max(0,t))]),{n:8,p:2.5})
  }
  function wear(c,rows){
   if(!fore||rows.at(-1)[0]<=.5)return run(A,c,rows)
   if(rows[0][0]>=.5)return run(fore,c,rows,.5)
   const i=rows.findIndex(q=>q[0]>=.5),a=rows[i-1],e=rows[i],w=lerp(a[1],e[1],(.5-a[0])/(e[0]-a[0]))
   run(A,c,[...rows.slice(0,i),[.5,w],[.55,w*.7]]);run(fore,c,[[.45,w*.7],[.5,w],...rows.slice(i)],.5)
  }
  if(!long)wear(skin,[[end-.06,.056],[.6,.054],[.94,.046]])
  wear(cloth,list)
  if(style===14)wear(ivory,[[.8,.108],[.87,.107]])
  else if(long)wear(style===13?tone(inner,.8):shadow,[[.8,.074*puff],[.89,.07*puff]])
  else wear(style===10?ivory:shadow,[[end-.07,.0885*puff],[end+.008,.09*puff]])
  if(varsity)wear(ivory,[[.835,.0765*puff],[.855,.076*puff]])
  if(style===5)wear(ivory,[[.1,.0835*puff],[.22,.0855*puff]])
  if(style===12)wear(ivory,[[.36,.079*puff],[.5,.079*puff]])
  const rim=(a,t)=>{const w=(.078+.008*(t-.05)/(end-.05))*puff*thick+.005,[s,c]=ring(a,2.5);return [s*w,-t*armLength,c*w*1.06-.03*(fore?0:1)*Math.sin(pi*t)]}
  if(motif)for(const a of [0,1.57,pi,-1.57])print(A,motif,repeat*.72,(x,y)=>rim(a+x/(.085*thick),.19-y/armLength))
  if(style===17)for(let i=0;i<6;i++){const a=i*tau/6;for(const [o,w,c] of [[0,.16,shadow],[.22,.06,ivory]])A.mesh([[-w,.04],[w,.04],[w,end-.07],[-w,end-.07]].map(([x,t])=>rim(a+o+x,t)),[3,2,1,3,1,0],c)}
  const hand=fore??A,y=fore?-armLength*.5:-armLength,t=.86+.14*thick
  hand.stack(skin,[[y-.074,.028*t,.036*t,0,.012],[y-.04,.043*t,.056*t,0,.008],[y+.02,.045*t,.056*t,0,.002],[y+.062,.036*t,.042*t]],{n:8,p:2.6})
  hand.loft(skin,[[-k*.012,y+.024,.036*t,.02*t],[-k*.02,y-.004,.07*t,.022*t],[-k*.022,y-.036,.08*t,.013*t]],{n:5})
 }
 const armX=shoulder*.94+.052*thick,wide=Math.max(radius,coat?r*1.2*ease:0,skirt?r*1.12:0)
 return {sleeve,armX,depth:back,drape:skirt||coat,hang:Math.max(.17,(wide+.062*thick-armX)/(armLength*.86)),patch,strap,skirt:skirtRows,place:(x,y,off,side=1)=>on(seat(x,y,side),y,off)}
}
