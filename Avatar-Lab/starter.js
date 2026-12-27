import {garmentPrint} from './prints.js'
import * as T from 'three'
const $=id=>document.getElementById(id)
const swatches={
 iris:['#98532b','#422821','#db9634','#409869','#478cce','#9c62ae'],
 skin:['#f8c59e','#db905d','#bd7447','#995539','#703d2b','#502d26'],
 dye:['#291d20','#513029','#864439','#cc8846','#304355','#704257'],
 tone:['#b44d37','#efad45','#276655','#2d6098','#433752','#d88191','#ede0ca','#343239'],
 cloth:['#343448','#496788','#ac5032','#716941','#b08758','#352d29'],
 kicks:['#21554a','#e5c397','#925231','#34334a','#ae4139','#2c2828']
}
const groups=[
 ['Bentuk tubuh','body',['Ramping','Reguler','Berisi','Bahu lebar','Besar']],
 ['Tinggi badan','height',['Pendek','Sedang','Tinggi']],
 ['Warna kulit','skin'],['Bentuk wajah','face',['Klasik','Bulat','Oval','Kotak']],
 ['Mata','eyes',['Almon','Bulat','Ramping','Kucing','Sayu','Datar','Binar','Tajam','Oval tipis','Lentik']],['Warna iris','iris'],['Hidung','nose',['Segitiga','Bulat','Mungil','Mancung']],['Mulut','lip',['Senyum','Lurus','Senyum miring','Cemberut','Tersenyum lebar','Terkejut']],['Detail wajah','detail',['Alis tebal','Alis tipis & tahi lalat']],
 ['Rambut & hijab','hair',['Belah tengah','Segi empat','Cepak','Bob','Cepol','Jambul','Ikal','Runcing','Kepang dua','Panjang','Kuncir tinggi','Pashmina','Belah samping','Crop rapi','Badai','Poni sapu','Kuncir kembar','Cepol kembar']],
 ['Warna rambut','dye'],['Warna hijab','scarf'],
 ['Setelan','set',['Pisah','Dress','Jas']],['Atasan','shirt',['Kaus Tugu','Jaket saku','Varsity','Kaus garis','Blus pita','Kardigan']],['Warna atasan','tone'],
 ['Bawahan','pants',['Denim lipat','Kulot','Kargo','Pendek','Rok lipit','Rok panjang']],['Warna bawahan','cloth'],
 ['Alas kaki','shoes',['Sneaker','Bot','Slip-on','Sandal']],['Warna alas kaki','kicks'],
 ['Kacamata','specs',['Tanpa','Bulat','Kotak']],['Aksesori telinga','ear',['Tanpa','Anting','Headphone']]
]
const sections=[['Tubuh',0,3],['Wajah',3,9],['Rambut',9,12],['Busana',12,17],['Alas kaki',17,19],['Aksesori',19,21]]
swatches.scarf=['#214e4d','#934557','#bd742f','#485684','#5d473f','#343239']
const defaults={body:1,height:1,skin:2,face:0,eyes:0,iris:0,nose:0,lip:0,detail:0,hair:0,dye:0,scarf:0,set:0,shirt:0,tone:0,pants:0,cloth:0,shoes:0,kicks:0,specs:0,ear:0}
const second={...defaults,skin:1,detail:1,hair:1,shirt:1,tone:1,pants:1,cloth:2,kicks:1}
const key='welum.lab.starter.v1'
export function starter(models,draw,focus,character){
 let p={...defaults},tab=0
 if(!character)try{
  const saved=JSON.parse(localStorage.getItem(key))
  for(const [,k,opts] of groups)if(Number.isInteger(saved?.[k])&&(opts||swatches[k])[saved[k]])p[k]=saved[k]
 }catch{}
 if(character)p={...defaults,...character.look}
 const wrapped=()=>[1,11].includes(p.hair)
 const model=models[0].scene,parts=[]
 const print=character?.paint||garmentPrint()
 let skeleton
 models.forEach(({scene},i)=>{
  const list=[]
  scene.traverse(m=>{if(m.isSkinnedMesh)list.push(m)})
  for(const m of list){
   const name=m.geometry.name||m.name
   if(character&&!visible(i,name)){m.removeFromParent();continue}
   if(character?.copy){
    m.geometry=m.geometry.clone()
    m.geometry.name=name
   }
   const {position,color}=m.geometry.attributes
   skeleton??=m.skeleton
   if(character)m.skeleton=skeleton
   if(i){m.name='alt'+i+'_'+m.name;model.add(m);m.bind(skeleton,m.bindMatrix.clone())}
   if(name.startsWith('04_'))print.bind(m)
   m.material.roughness=.94
   // UV seams duplicate vertices. Bone weights stay identical on both sides.
   const arm=[]
   if(name.startsWith('04_')){
    const {skinIndex,skinWeight}=m.geometry.attributes
    const arms=skeleton.bones.map(b=>/^(Arm|Elbow)_/.test(b.name))
    for(let n=0;n<position.count;n++){
     let weight=0
     for(let j=0;j<4;j++)if(arms[skinIndex.array[4*n+j]])weight+=skinWeight.array[4*n+j]
     arm.push(T.MathUtils.smoothstep(weight,.19,.94))
    }
   }
   parts.push({i,m,name,arm,pos:position.array.slice(),rgb:Array.from({length:color.count},(_,n)=>new T.Color().fromBufferAttribute(color,n).getHexString())})
  }
 })
 function visible(i,name){
  const category=+name.slice(0,2)
  const top=p.set?['','Dress','Jas'][p.set]:['Kaus','Jaket','Varsity','Garis','Blus','Kardigan'][p.shirt]
  if(character?.salon&&category===3)return false
  if(category===1)return i===+(wrapped())
  if(category===2){
   if(['02_Brow'+p.detail,'02_Eye'+p.eyes,'02_Nose'+p.nose,'02_Lip'+p.lip].includes(name))return true
   return name==='02_'+['','Bulat','Kotak'][p.specs]||name==='02_'+['','Anting','Headphone'][p.ear]
  }
  if(category===3)return name==='03_'+['Rambut','Hijab','Cepak','Bob','Cepol','Jambul','Ikal','Duri','Kepang','Panjang','Kuncir','Hijab','Samping','Crop','Badai','Sapu','Kembar','Onde'][p.hair]
  if(category===4)return name==='04_'+top
  if(category===5)return i===1?p.hair===1:p.hair===11
  if(category===8&&character?.look.formal)return name.includes('Formal')
  if(category===8&&p.set===2)return name.includes('Formal')
  if(category===8&&(p.set===1||p.pants===5))return name.includes('Betis')
  if(category===8)return p.pants<2?i===p.pants:name.includes(['Kargo','Pendek','Rok'][p.pants-2])
  if(category===9)return i!==1&&name.includes(['Sepatu','Bot','Slip','Sandal'][p.shoes])
  if(category===11)return name===(p.set===1?'11_Gaun':p.set?'':p.pants===5?'11_Maksi':p.pants===4?'11_Rok':'')
  return i===0
 }
 function refresh(){
  if((wrapped()&&p.ear===1)||([4,6,7,10,14,15,16,17].includes(p.hair)&&p.ear===2))p.ear=0
  const width=[.87,1,1.17,1.04,1.24][p.body],tall=[.89,1,1.105][p.height]
  const [fx,fy]=[[1,1],[1.065,.96],[.94,1.045],[1.08,1.01]][p.face]
  model.scale.set(width,tall,[.90,1,1.15,1.04,1.24][p.body])
  print.paint(character?.print??(p.set?5+p.set:p.shirt))
  let tris=0
  const palette=Object.fromEntries(Object.entries(swatches).map(([k,v])=>[k,new T.Color(v[p[k]])]))
  if(character)for(const [k,c] of Object.entries(character.colors))palette[k]=new T.Color(c)
  for(const {i,m,name,arm,pos,rgb} of parts){
   m.visible=visible(i,name)
   if(character?.closed&&name.startsWith('02_Eye'))m.visible=false
   if(!m.visible)continue
   const kind=+name.slice(0,2),{position,color}=m.geometry.attributes
   tris+=(m.geometry.index?.count??position.count)/3
   for(let n=0;n<position.count;n++){
    let [x,y,z]=[pos[3*n],pos[3*n+1],pos[3*n+2]]
    // Taper the hidden forearm inside long sleeves, preserving the wrist.
    if(kind===7&&(p.set?p.set===2:[1,2,5].includes(p.shirt))&&y>.56){
     const center=Math.sign(x)*(.34-(y-.572)*.3)
     const scale=1-.65*T.MathUtils.smoothstep(y,.56,.68)
     x=center+(x-center)*scale
     z*=scale
    }
    if(kind<=3){
     if(name.includes("Headphone")&&p.hair===3)x*=1.075
     const fall=kind===3&&[8,9,10,16].includes(p.hair)?1-T.MathUtils.smoothstep(y,.94,1.17):0
     const restX=x,restZ=z
     const head=1+(tall-1)*.3
     if(p.face===3)x*=1+.06*T.MathUtils.clamp((1.29-y)/.16,0,1)
     x*=fx*head/width
     z*=head/model.scale.z
     if(fall){
      // Below the jaw match the garment in torso space, independent of face size.
      const spread=p.hair===16?1:p.body===3?1.13:p.body===4?1.14:1
      const depth=p.hair===10?.78:p.hair===16?1:p.body===4?(restZ>0?1.14:1.28):1
      x=T.MathUtils.lerp(x,restX*spread,fall)
      z=T.MathUtils.lerp(z,restZ*depth,fall)
     }
     y=1.01+(y-1.01)*fy*head/tall
    }else if(p.body===3&&kind<=7)x*=1+.16*T.MathUtils.clamp((y-.54)/.3,0,1)
    if(p.body===4){
     const belly=Math.exp(-(((y-.68)/.165)**2)),chest=Math.exp(-(((y-.866)/.105)**2))
     if([4,5,7].includes(kind)){
      const sleeve=kind===7?1:arm[n]||0
      x+=Math.sign(x)*.052*sleeve+x*(.18*belly+.095*chest)*(1-sleeve)
      z*=1+((z>0?.48:.18)*belly+.26*chest)*(1-sleeve)
     }
     else if([8,10,11].includes(kind)){
      const thigh=T.MathUtils.smoothstep(y,.25,.47)
      x*=1+.17*thigh
      z*=1+.32*thigh
     }
    }
    if(character?.fit&&kind===4){x*=1+character.fit*(1-(arm[n]||0));z*=1+character.fit}
    position.setXYZ(n,x,y,z)
    const hex=rgb[n]
    let tint,lum=1
    if(hex==='98532b')tint='iris'
    else if(['bd7447','db905d'].includes(hex))tint='skin'
    else if(kind===1||hex==='a95631'||hex==='b6633b'){tint='skin';lum=.68}
    else if(kind===3||kind===5&&i!==0){
     tint=wrapped()?'scarf':'dye'
     lum=['193d40','302120','2f2221'].includes(hex)?.68:['275653','3c2c29','392726'].includes(hex)?1.3:1
     if(hex==='d98d39')tint=null
    }else if(kind===4){
     if(['b44d37','f0b552','235749','3364a2','993b2e','953b2b','a64031','d19343','e4a348','f9c871','f9cc81'].includes(hex)){
      tint='tone';lum=['f9c871','f9cc81'].includes(hex)?1.25:['993b2e','953b2b','a64031','d19343','e4a348'].includes(hex)?.74:1
     }
    }else if(kind===8||kind===10||kind===11){
     if(hex!=='ffebc4'){tint=p.set?'tone':'cloth';lum=['686271','8b8855'].includes(hex)?1.6:hex==='827981'?2:hex==='615d37'?.68:1}
    }else if(kind===9&&['21554a','925231','34334a','673720'].includes(hex)){tint='kicks';lum=hex==='673720'?.6:1}
    if(character?.inner&&kind===4&&hex==='ffebc4')tint='inner'
    if(tint){const c=palette[tint];color.setXYZ(n,c.r*lum,c.g*lum,c.b*lum)}
   }
   position.needsUpdate=color.needsUpdate=true
   m.frustumCulled=false
  }
  if(character)return
  $('count').textContent=tris.toLocaleString('id-ID')+' tris'
  $('citizen').value=JSON.stringify(p)===JSON.stringify(defaults)?'0':JSON.stringify(p)===JSON.stringify(second)?'1':'2'
  draw(tall)
 }
 if(character){refresh();return {model,skeleton}}
 function render(){
  const [,from,to]=sections[tab]
  $('choices').replaceChildren()
  for(const [label,k,opts] of groups.slice(from,to)){
   if(p.set&&['shirt','pants','cloth'].includes(k))continue
   if(k==='scarf'&&!wrapped()||k==='dye'&&wrapped())continue
   const sets=k==='hair'?[['Rambut laki-laki',[0,2,12,13,5,6,7,14,15]],['Rambut perempuan',[3,4,8,9,10,16,17]],['Hijab',[1,11]]]:[[label,Object.keys(opts||swatches[k]).map(Number)]]
   for(const [heading,indices] of sets){
   const field=document.createElement('fieldset')
   const title=document.createElement('legend');title.textContent=p.set&&k==="tone"?"Warna setelan":heading;field.append(title)
   indices.forEach(j=>{
    const name=(opts||swatches[k])[j]
    const b=document.createElement('button')
    b.dataset.slot=k;b.dataset.index=j
    if(opts)b.textContent=name
    else{b.className='paint';b.style.background=name;b.title=label+' '+(j+1);b.setAttribute('aria-label',b.title)}
    b.setAttribute('aria-pressed',p[k]===j)
    b.disabled=k==='ear'&&((wrapped()&&j===1)||([4,6,7,10,14,15,16,17].includes(p.hair)&&j===2))
    if(b.disabled)b.title='Tidak cocok dengan pilihan rambut atau hijab'
    b.onclick=()=>{p[k]=j;changed();$('choices').querySelector('[data-slot="'+k+'"][data-index="'+j+'"]').focus({preventScroll:true})}
    field.append(b)
   })
   $('choices').append(field)
   }
  }
  for(const [i,b] of [...$('tabs').children].entries())b.setAttribute('aria-pressed',i===tab)
 }
 function changed(){const scroll=$('choices').scrollTop;refresh();render();$('choices').scrollTop=scroll;$('status').textContent='Belum disimpan'}
 sections.forEach(([name],i)=>{
  const b=document.createElement('button');b.textContent=name
  b.onclick=()=>{tab=i;render();$('choices').scrollTop=0;focus(i===1||i===2||i===5)}
  $('tabs').append(b)
 })
 $('citizen').onchange=()=>{p={...($('citizen').value==='1'?second:defaults)};changed()}
 $('reset').onclick=()=>{p={...defaults};changed()}
 $('random').onclick=()=>{
  for(const [,k,opts] of groups)p[k]=Math.floor(Math.random()*(opts||swatches[k]).length)
  changed()
 }
 $('save').onclick=()=>{
  try{localStorage.setItem(key,JSON.stringify(p));$('status').textContent='Tersimpan di browser ini'}
  catch{$('status').textContent='Gagal menyimpan. Cek izin browser.'}
 }
 refresh();render()
}
