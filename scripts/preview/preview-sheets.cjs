const sharp=require('sharp')
async function sheet(name,images){
 const parts=await Promise.all(images.map(async (s,i)=>({input:await sharp('docs/screenshots/'+s+'.jpg').resize(760).toBuffer(),left:i%2*769,top:Math.floor(i/2)*579})))
 await sharp({create:{width:1529,height:1149,channels:3,background:'#fff4d6'}}).composite(parts).jpeg({quality:94}).toFile('docs/screenshots/'+name+'.jpg')
}
sheet('Fasilitas-Welakarta',['SD','RS','Balai-Kota','Bioskop'])
sheet('Kuliner-Energi',['Kafe-Kulon','Kafe-Wetan','Burger','PLTA-1'])
sheet('Transportasi-Welakarta',['Bandara-Langit','Lalu-Lintas','Halte','Selamat-Datang'])
