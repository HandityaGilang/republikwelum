// Keys are stable IDs in the local save. Append new variants to keep old saves valid.
export const sets={
 body:['Proporsi','Seimbang','Ramping','Berisi','Atletis','Gempal'],
 height:['Tinggi','Pendek','Sedang','Jangkung'],
 face:['Bentuk wajah','Bulat','Oval','Pipi penuh','Rahang tegas'],
 eyes:['Mata','Berbinar','Almond','Teduh','Bulan sabit','Bulu mata'],
 mouth:['Ekspresi','Senyum','Ceria','Kalem','Smirk','Terkejut'],
 detail:['Ciri khas','Polos','Bintik pipi','Tahi lalat','Kumis','Janggut'],
 hair:['Gaya rambut','Belah samping','Belah tengah','Bob poni','Ikal','Cepol','Cepak','Hijab','Kuncir dua'],
 glasses:['Kacamata','Tanpa','Bulat','Kotak','Hitam'],
 hat:['Penutup kepala','Tanpa','Topi bisbol','Peci','Baret'],
 outfit:['Atasan','Kaus','Jaket','Kemeja','Hoodie','Motif kawung','Kaos garis','Varsity','Overall','Kardigan','Mantel'],
 fit:['Potongan','Pas badan','Reguler','Longgar'],
 leg:['Bawahan','Panjang','Pendek','Rok','Kargo','Rok lipit','Cutbray'],
 bag:['Bawaan','Tanpa','Ransel','Tas selempang','Koper']
}
// Keep the original shop ID ranges reserved for session-only purchases.
sets.hair.push(...Array(12).fill(null),'Pashmina','Jambul','Runcing','Kepang dua','Panjang','Kuncir tinggi','Crop rapi','Badai','Poni sapu','Cepol kembar')
sets.outfit.push(...Array(12).fill(null),'Kaus Tugu','Blus pita')
sets.leg.push(...Array(4).fill(null),'Rok panjang')
sets.eyes.push('Ramping','Kucing','Sayu','Datar','Binar','Tajam','Oval tipis','Lentik')
sets.mouth.push('Cemberut','Lurus')
sets.nose=['Hidung','Segitiga','Bulat','Mungil','Mancung']
sets.brow=['Alis','Tebal','Tipis']
sets.shoes=['Alas kaki','Sneaker','Bot','Slip-on','Sandal']
sets.ear=['Telinga','Tanpa','Anting','Headphone']
sets.ensemble=['Setelan','Pisah','Dress','Jas']
export const colors={
 skin:['Warna kulit','#ffe0bf','#f9c18f','#ecab79','#d78c59','#b96e46','#945133','#6e392a'],
 tint:['Warna rambut','#28212b','#48302b','#823f29','#d59b58','#b0a9a4','#863551','#284f61','#724688'],
 top:['Warna atasan','#f1aa27','#008477','#df433b','#f08176','#fff0cc','#3b65a5','#282d44','#8f589c','#82b35b'],
 bottom:['Warna bawahan','#303448','#337099','#773c2c','#c6a57b','#5f745a','#9f4666','#205464','#f2e7cb'],
 extra:['Warna aksesori','#d84030','#116963','#f2b12b','#543639','#303047','#f4deb7','#935874','#5d93cd']
}
colors.iris=['Warna iris','#98532b','#422821','#db9634','#409869','#478cce','#9c62ae']
colors.inner=['Warna dalaman',...colors.top.slice(1)]
export const groups={Wajah:['face','eyes','iris','brow','nose','mouth','detail'],Tubuh:['body','height','skin'],Rambut:['hair','tint','hat'],Busana:['ensemble','outfit','fit','top','inner','leg','bottom','shoes'],Aksesori:['ear','glasses','bag','extra']}
export const options={...sets,...colors}
export function preset(id){
 const p={iris:[0,1,0,2,0,1,3][id%7],nose:id%4,brow:id%2,ensemble:0,shoes:[0,2,0,3,1,0,2][id%7],ear:0,fit:1,inner:4,body:[0,1,3,2,0,4,1,3,2,4,0,1,3,2,0,1,4,2][id%18],height:[1,0,2,1,2,0,1][id%7],
 face:[0,1,3,2,1,0,2][id%7],skin:[3,1,4,2,5,2,3,4,1,5,3,6][id%12],eyes:[0,4,1,3,2,0,4,1][id%8],
 mouth:[0,1,3,0,1,2,0,1,4][id%9],detail:[0,2,0,1,0,3,1,4,0][id%9],
 hair:[0,2,1,6,4,3,7,5,6,3,5,0,2,7,1,3,5,4][id%18],tint:[0,1,0,6,2,0,1,0,5][id%9],
 glasses:[0,1,0,0,0,2,0,3,0][id%9],hat:[1,0,0,0,0,2,0,1,0,0,2,0,3,0,0,0,0,0][id%18],
 outfit:[1,0,2,4,5,2,3,4,3,0,1][id%11],top:id%9,leg:[0,2,1,0,0,0,2,1,2][id%9],
 bottom:[0,6,1,2,3,0,5][id%7],bag:[3,2,1,0,3,0,0,1,2][id%9],extra:[0,3,2,4,1,4,7][id%7]}
 // Curated combinations for residents without a saved look.
 if(id%11===9)Object.assign(p,{outfit:6,leg:3,top:6,bottom:4,bag:0})
 if(id%11===5)Object.assign(p,{outfit:7,leg:0,top:4,bottom:1,bag:0})
 if(id%11===1)Object.assign(p,{outfit:8,leg:2,top:3,bottom:0,bag:0})
 if(id>=18){
  p.hair=[20,21,22,23,24,25,26,27,28,29][(id-18)%10]
  p.hat=0
  p.eyes=5+(id-18)%8
  p.ear=p.hair===24?1:0
  if(id%9===0||id%9===5){p.ensemble=id%9===0?1:2;p.bag=0}
  if(id%9===1)p.leg=10
 }
 return p
}
export function normalize(obj,id){
 const result=preset(id)
 if(obj&&obj.ensemble===undefined)Object.assign(result,{iris:0,nose:0,brow:0,ensemble:0,shoes:0,ear:0})
 for(const key of Object.keys(options)){
 const k=obj?.[key]
 if(Number.isInteger(k)&&k>=0&&options[key][k+1]!=null)result[key]=k
 }
 if([4,6,7,20,21,22,23,24,25,27,28,29].includes(result.hair))result.hat=0
 if(result.hat===9||result.ear===2&&[4,7,21,22,25,27,28,29].includes(result.hair)||result.ear===1&&[6,20].includes(result.hair))result.ear=0
 return result
}
const key=id=>'welum.avatar.v1.'+id
export function loadLook(id){
 try{return normalize(JSON.parse(localStorage.getItem(key(id))),id)}catch{return preset(id)}
}
export function saveLook(id,p){
 try{localStorage.setItem(key(id),JSON.stringify(normalize(p,id)));return true}catch{return false}
}
