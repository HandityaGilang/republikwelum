import * as T from 'three'
import {colors} from './wardrobe.js'
const ink='#222332',tau=2*Math.PI,ivory='#fff2d9',gold='#ffbf51'
const tone=(c,n)=>new T.Color(c).multiplyScalar(n)

// Pattern rows go from hem to neckline. Each row controls elevation, two
// radii and the opening angle. An open front has a turned-in facing.
function sew(part,color,rows,n=16,folds=0){
 const pos=[],idx=[],open=rows.some(row=>row[3]>0)
 const columns=n+1+(open?2:0)
 for(let j=0;j<rows.length;j++){
  const [y,w,d,gap=0]=rows[j]
  for(let i=0;i<columns;i++){
   const u=T.MathUtils.clamp((i-Number(open))/n,0,1)
   const a=gap+u*(tau-2*gap)
   const inset=open&&(i===0||i===columns-1)?.024:0
   const pleat=folds*(i%2)*(1-j/(rows.length-1))
   pos.push((w-inset+pleat)*Math.sin(a),y,(d-inset+pleat)*Math.cos(a))
   const k=j*columns+i
   if(i&&j)idx.push(k-columns-1,k-columns,k,k-columns-1,k,k-1)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setIndex(idx)
 part.add(geo,color,0,0,0,1,1,1)
}

export function dress(body,p,{H,L,r,b,shoulders,thick,top,pants,skin,accent}){
 const style=p.outfit
 const id=style>=10?[0,6,5,2,8,1,4,0,0,1,4,2][style-10]:style,fit=[-.048,0,.124][p.fit??1]
 const jacket=id===1,shirt=id===2,hood=id===3,varsity=id===6,bib=id===7,knit=id===8,coat=id===9
 const outer=jacket||knit||coat,full=hood||varsity
 const inner=colors.top[(p.inner??4)+1],shadow=tone(top,.68)
 const skirt=[2,4,6,9].includes(p.leg)
 const shoulder=.229*shoulders*(1+fit*.6+(full?.07:0))
 const ease=1+fit+(full?.105:outer?.065:0)
 const waist=(full?.99:knit?.92:shirt?.88:.93)+fit*.36
 const hem=style===18&&!skirt?-L*.265:skirt?.012:-(.056+fit*.44+(hood?.054:0))
 const base=outer||style===13?inner:top
 const depth=b*ease
 const radius=r*ease
 const collar=.116
 body.cone(skin,0,H,.006,.184,.203,.168)
 // The covered torso is omitted. The first shell forms the shirt itself.
 const size=outer?.89:1
 const block=[
  [hem-.007,radius*.84,depth*.82],
  [hem,radius*(full?.91:1),depth*(full?.92:1)],
  [hem+.073,radius,depth],
  [H*.36,radius*waist,depth*waist],
  [H*.69,shoulder*1.01,depth*.98],
  [H*.83,shoulder,depth*.91],
  [H*.91,shoulder*.79,depth*.76],
  [H*.97,collar,.108]
 ]
 const shell=block.map(([y,w,d])=>[y,w*size,d*size])
 sew(body,base,shell)
 body.cone(outer? tone(inner,.73):shadow,0,H*.968,0,.252,.052,.238,.91)
 function at(y,rows=block){
  const i=rows.findIndex(row=>row[0]>=y)
  if(i<=0)return rows[i<0?rows.length-1:0].slice(1)
  const a=rows[i-1],c=rows[i],t=(y-a[0])/(c[0]-a[0])
  return [a[1]+(c[1]-a[1])*t,a[2]+(c[2]-a[2])*t]
 }
 function band(color,y,h,rows=block,offset=.005){
  sew(body,color,[y,y+h].map(v=>[v,...at(v,rows).map(q=>q+offset)]))
 }
 function button(x,y,c=gold,offset=.017){
  const [w,d]=at(y)
  body.ell(c,x,y,d*Math.sqrt(Math.max(0,1-(x/w)**2))+offset,.034,.034,.022)
 }
 function strip(c,points,width){
  const pos=[],idx=[]
  for(const [x,y,z] of points){
   const i=pos.length/3
   pos.push(x-width/2,y,z,x+width/2,y,z)
   if(i)idx.push(i-2,i-1,i+1,i-2,i+1,i)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(idx)
  body.add(geo,c,0,0,0,1,1,1)
 }
 function ribbon(c,x,low,high,width,extra=.012){
  const pts=[]
  for(let j=0;j<=6;j++){
   const y=low+(high-low)*j/6,[w,d]=at(y)
   pts.push([w*Math.sin(x),y,d*Math.cos(x)+extra])
  }
  strip(c,pts,width)
 }
 // The two edges of a fold are measured on the actual garment. Angles
 // run from the centre front towards each shoulder.
 function fold(color,rows,profile){
  const pos=[],idx=[]
  for(const [height,start,end,rise=.01] of profile){
   const y=height*H,[w,d]=at(y,rows)
   const offset=pos.length/3
   for(let j=0;j<=4;j++){
    const t=j/4,a=start+(end-start)*t
    pos.push((w+rise)*Math.sin(a),y,(d+rise+.006*Math.sin(Math.PI*t))*Math.cos(a))
    if(offset&&j){
     const n=offset+j
     idx.push(n-6,n-5,n,n-6,n,n-1)
    }
   }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(idx)
  body.add(geo,color,0,0,0,1,1,1)
 }
 function neckline(color,low,high,offset){
  const points=[],faces=[]
  for(let i=0;i<=16;i++){
   const a=(i/16-.5)*Math.PI
   for(const level of [low,high]){
    const y=H*(level+(.967-level)*(1-Math.cos(a)**2))
    const [w,d]=at(y,shell)
    points.push((w+offset)*Math.sin(a),y,(d+offset)*Math.cos(a))
   }
   const n=i*2
   if(i)faces.push(n-2,n,n-1,n-1,n,n+1)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3));geo.setIndex(faces)
  body.add(geo,color,0,0,0,1,1,1)
 }
 if(style===10){
  for(const k of [-1,1]){
   ribbon(ivory,k*.47,H*.54,H*.93,.084,.026)
   body.ell(accent,k*.055,H*.545,depth+.048,.127,.084,.079,-k*.38)
  }
  band(ivory,hem+.042,.03)
 }else if(style===17){
  for(let j=-10;j<=10;j++)ribbon(j%2?ivory:shadow,j*.146,hem+.012,H*.873,j%2?.012:.021)
  band(shadow,H*.887,.034)
 }else if(style===18){
  band(ivory,hem+.03,.039);band(shadow,hem+.092,.028)
  band(shadow,H*.238,.061)
  ribbon(ivory,0,H*.353,H*.933,.048)
  for(let j=0;j<3;j++)button(0,H*(.45+j*.16),gold,.034)
 }else if(style===13){
  const vest=block.slice(0,-1).map(([y,w,d])=>[y,w+.012,d+.017,y>H*.64?(y/H-.64)*2:0])
  sew(body,top,vest)
  for(const k of [-1,1])body.box(ivory,k*.051,H*.839,depth*.945,.079,.123,.024,-k*.55)
  band(shadow,hem,.061,block,.02)
 }else if(style===21){
  band(gold,hem+.023,.021)
  ribbon(shadow,.425,hem+.048,H*.859,.06)
  for(let j=0;j<5;j++)button(radius*.381,H*(.103+.161*j),gold,.026)
  neckline(shadow,.877,.965,.012)
 }else if(outer){
  const gap=coat?.28:knit?.37:.255
  const end=style===14?-L*.238:coat?-L*.49:skirt?.044:hem-(knit?.081:.015)
  const rows=[
   [end+.014,radius*.96,depth*.96,gap+.13],
   [end,coat?r*1.62:radius*1.04,coat?b*1.89:depth*1.04,gap+.12],
   [hem+.074,coat?r*1.18:radius*1.025,coat?b*1.18:depth*1.025,gap],
   [H*.36,radius*waist*1.04,depth*waist*1.04,gap*.86],
   [H*.61,shoulder*1.05,depth*1.05,gap*1.06],
   [H*.74,shoulder*1.065,depth*1.035,gap*1.44],
   [H*.848,shoulder*1.04,depth*.99,gap*1.98],
   [H*.933,.16,.149,.78],[H*.989,.119,.115,.58]
  ]
  sew(body,top,rows)
  // Reversed winding makes the lining visible through the open front.
  sew(body,tone(top,.56),rows.map(([y,w,d,a])=>[y,w-.009,d-.009,a]).reverse())
  for(const k of [-1,1]){
   // Bound edges stay on either side of the opening, even on loose fits.
   const edge=rows.slice(1).map(([y,w,d,a])=>[y/H,a-.012,a+(knit?.163:.078),.009])
   const mirror=pattern=>k>0?pattern:pattern.map(([y,a,b,h])=>[y,-b,-a,h])
   fold(knit?shadow:coat?tone(top,.88):ivory,rows,mirror(edge))
   if(coat){
    fold(tone(top,1.19),rows,mirror([[.46,.275,.297],[.61,.291,.566],[.74,.396,.83],[.79,.451,.908],[.827,.514,.677]]))
    fold(tone(top,.82),rows,mirror([[.785,.476,.49,.019],[.84,.522,.851,.019],[.933,.74,1.39],[.98,.64,1.52]]))
   }
   if(coat)for(const y of [.17,.39])button(k*radius*.55,H*y,gold,.028)
   else if(knit)body.box(shadow,k*radius*.674,H*.215,depth*.788,.105,.103,.039,0,0,k*.59)
   else body.box(shadow,k*radius*.681,H*.198,depth*.783,.027,.127,.027,k*.53,0,k*.6)
  }
  if(style===14){
   band(accent,H*.132,.123,rows,.016)
   for(const k of [-1,1])body.ell(accent,k*.061,H*.21,depth+.056,.152,.09,.093,k*.3)
  }
  if(style===15)for(const k of [-1,1]){
   body.box(shadow,k*radius*.617,H*.586,depth*.88,.099,.101,.028,0,0,k*.56)
   button(k*radius*.59,H*.617,gold,.04)
  }
  if(style===19)band(ivory,H*.513,.078,rows,.016)
 }else if(hood||varsity){
  band(shadow,hem,.054)
  if(style===11){
   ribbon(ink,0,hem+.048,H*.939,.022)
   body.box(accent,-.122,H*.64,depth*.9,.099,.065,.026,0,0,-.53)
   neckline(shadow,.843,.962,.012)
  }else if(varsity){
   neckline(shadow,.785,.966,.009)
   neckline(ivory,.827,.88,.016)
   band(ivory,hem+.019,.014,block,.01)
   ribbon(shadow,0,hem+.052,H*.787,.031)
   for(let j=0;j<4;j++)button(0,.047+H*j*.206,ivory,.026)
   body.box(ivory,-shoulder*.48,H*.63,depth*.89,.093,.099,.025,0,0,-.45)
   body.box(accent,-shoulder*.49,H*.63,depth*.89+.013,.054,.064,.022,0,0,-.45)
   for(const k of [-1,1])body.box(ivory,k*radius*.62,H*.228,depth*.782,.024,.122,.035,k*.42,0,k*.54)
  }else{
   body.ell(shadow,0,H*.826,-depth*.79,shoulder*2.22,H*.65,.342)
   body.ell(top,0,H*.917,-depth*.69,shoulder*2.32,H*.53,.356)
   body.ell(tone(top,.87),0,H*.15,depth*.947,radius*1.31,.158,.075)
   for(const k of [-1,1]){
    ribbon(ivory,k*.21,H*.542,H*.894,.014,.026)
    button(k*.045,H*.547,gold,.027)
   }
  }
 }else if(bib){
  const denim=tone(pants,1.15)
  band(pants,hem,H*.37-hem,block,.014)
  for(const k of [-1,1]){
   ribbon(pants,k*.54,H*.36,H*.946,.06,.019)
   ribbon(pants,k*2.59,H*.36,H*.926,.063,-.017)
  }
  body.box(pants,0,H*.458,depth*.93,radius*1.15,H*.436,.077)
  body.box(denim,0,H*.465,depth*.93+.044,radius*.68,.096,.021)
  for(const k of [-1,1])body.ell(gold,k*radius*.445,H*.605,depth*.93+.05,.039,.039,.027)
 }else if(shirt||id===4){
  ribbon(shadow,0,hem+.014,H*.89,.034)
  if(shirt){
   const leaf=[[.751,.334,.352,.016],[.799,.205,.452,.015],[.858,.023,.593,.014],[.91,.112,.744],[.965,.29,1.21]]
   fold(ivory,shell,leaf)
   fold(ivory,shell,leaf.map(([y,a,b,h])=>[y,-b,-a,h]))
  }else{
   neckline(shadow,.862,.97,.009)
   button(0,H*.815,gold,.02)
  }
  for(let j=1;j<=4;j++)button(0,H*.163*j,ivory,.021)
  if(id===4)for(let j=0;j<3;j++)for(const i of [-2,-1,1,2]){
   const y=H*(.13+j*.222),a=i*.51,[w,d]=at(y)
   if(style===16||style===20){
    for(let m=0;m<4;m++)body.ell(m%2?ivory:gold,Math.sin(a)*(w+.008)+.025*Math.sin(m*Math.PI/2),y+.025*Math.cos(m*Math.PI/2),Math.cos(a)*(d+.013),style===16?.074:.04,.041,.034)
   }else body.box(ivory,Math.sin(a)*w,y,Math.cos(a)*d,.07,.07,.014,Math.PI/4,0,a)
  }
 }else if(id===5){
  if(style===12){band(ivory,H*.293,H*.219);band(shadow,H*.551,H*.118);neckline(ivory,.846,.958,.01)}
  else for(let j=0;j<4;j++)band(ivory,H*(.06+.2*j),H*.082)
 }else{
  body.box(tone(top,.78),-.106,H*.572,depth*.864,.112,.126,.025,0,0,-.47)
 }
 if(skirt){
  const pleat=p.leg===4||p.leg===9,length=L*(p.leg===6?.794:p.leg===9?.414:pleat?.53:.58)
  const rows=[[-length,r*1.45,b*1.65],[-length+.025,r*1.43,b*1.63],[-length*.38,r*1.14,b*1.22],[.018,r*1.046,b*1.04],[.058,r*.94,b*.94]]
  sew(body,pants,rows,pleat?32:16,pleat?.036:0)
  band(tone(pants,.68),.001,.042,rows)
  if(p.leg===9)band(ivory,-length+.03,.021,rows,.036)
  if(pleat)for(let i=-6;i<=6;i++){
   const a=i*tau/16
   strip(tone(pants,.55),rows.slice(0,4).map(([y,w,d])=>[w*Math.sin(a),y,d*Math.cos(a)+.007]),.015)
  }
 }
 if(p.bag===1||p.bag===6)for(const k of [-1,1])ribbon(accent,k*.783,H*.144,H*.906,.055,outer?.045:.026)
 if([2,4,5,7].includes(p.bag)){
  const path=[]
  for(let i=0;i<=12;i++){
   const y=p.bag===4?H*.14:H*i*.076,[w,d]=at(y),a=(i-6)*.115
   path.push([Math.sin(a)*w,y,Math.cos(a)*d+.057])
  }
  if(p.bag===4)band(accent,H*.108,.052,block,.019)
  else strip(accent,path,.056)
  if(p.bag===4)body.ell(accent,0,H*.14,depth+.047,.361,.16,.155)
  else if(p.bag===5){
   body.box(ink,0,H*.27,depth+.088,.312,.202,.137)
   body.ell(accent,0,H*.27,depth+.163,.171,.171,.112)
   body.ell(ink,0,H*.27,depth+.21,.129,.126,.055)
  }else if(p.bag===7){
   body.box(accent,-.183,H*.048,depth+.065,.344,.267,.131)
   body.box(tone(accent,.65),-.183,H*.111,depth+.142,.357,.125,.039)
   body.box(gold,-.183,H*.062,depth+.167,.058,.069,.018)
  }else{
  body.box(accent,-.116,H*.09,depth+.068,.25,.196,.097)
  body.box(tone(accent,.63),-.116,H*.125,depth+.119,.258,.049,.021)
 }
 }
 const long=outer||full||p.hair===6||[12,13,18,21].includes(style)
 const armLength=H*.798
 function sleeve(A){
  const roll=long?-.84:shirt?-.334:-.425-fit*.57
  const puff=(hood?1.24:knit?1.18:varsity?1.14:1)+fit
  const profile=[[.068,roll-.04],[.083,roll],[.094*puff,roll+.086],[.096*puff,-.198],[.1*puff,-.051],[.081,.061],[0,.122]]
  A.add(new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x,y*armLength)),10),style===13?inner:varsity&&style!==11?ivory:top,0,0,0,thick,1,thick*1.08)
  const cuff=roll*armLength
  A.cone(shadow,0,cuff,0,.178*thick,long?.063:.035,.193*thick)
  if(varsity)A.cone(ivory,0,cuff,0,.182*thick,.016,.198*thick)
  if(!long)A.cone(skin,0,(cuff-armLength)*.5,0,.132*thick,armLength+cuff+.029,.144*thick)
  A.ell(skin,0,-armLength,.019,.15*thick,.173,.161*thick)
 }
 return {sleeve,armX:shoulder+.047*thick+fit*.06,depth,drape:skirt||coat}
}
