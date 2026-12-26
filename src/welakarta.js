import {sawahKulon} from './sawah.js'
import {coffeeShop} from './storefronts.js'
import {civic} from './civic.js'
import {airport} from './airport.js'
import {housing} from './housing.js'
import {town as G,world,group,box,ball,tube,beam,roof,label,wall,teal,dark,red,cream,gold,brown,PI,tau,cos,sin,pick,rnd} from './engine.js'
import {boulevards} from './roads.js'
import {tree,palm,lamp,shrub,bench} from './town.js'

const W=0xfffcdf, brass=0xe49a21, tar=0x505561,stone=0xefd1a8
const B=(...a)=>box(G,...a)
export const cities=[{
 id:'welakarta',name:'Welakarta',build:welakarta,
 areas:[
 // name, description, view target, walking entry, view width
 ['Simpang Tugu','Tugu Welakarta dan deretan toko',-33,7.3,-33,9.5,32],
 ['Stasiun Welum','Jalur jemput dan penitipan sepeda',-14,-1,-12,0,32],
 ['Tepi Kali','Studio Welum FM dan jembatan',11,4,8,1.2,26],
 ['Bandara Langit','Dua gerbang dan parkiran',49,-41,46,-25,70],
 ['Sawah Lor','Pematang dan kebun kelapa',-9,-43,-9,-44,32],
 ['Padang Kidul','Kawasan hiburan dan bioskop',-20,46,-28,45,40],
 ['Tanah Wetan','Griya Wetan, kos dan apartemen',67,21.8,68,31,52],
 ['Kavling Wetan','Petak rumah level 1',68,53,68,52,37],
 ['Taman Kali','Kos dan apartemen tepi kali',30,30,30,36,41],
 ['Plaza Rasa','Klik salon, toko baju atau aksesori',-16,21.8,-16,19,30],
 ['Peron Kedatangan','KA Mampir dan peron beratap',-12,-8,-15,-8,32],
 ['Pos Polisi','Di samping Griya Kulon',-45,22,-44,25,17],
 ['Pusat Kota','Monumen Bakwan dan angkringan',0,5,1,2.5,33],
 ['Griya Kulon','Rumah warga dan kavling D1–D4',-60,31,-60,27,43],
 ['Penitipan Sepeda','Samping barat Stasiun Welum',-24,-1,-24,0,13],
 ['SD Negeri Welakarta 01','Ruang kelas dan lapangan basket',-66,-22,-66,-23,29],
 ['RS Welum','Rumah sakit dan IGD',-46,-30,-46,-19,34],
 ['Balai Kota','Kantor pemerintah Welakarta',-18,-22.5,-21,-22.5,32],
 ['Bioskop Welum','Parkir dan pintu masuk barat',-19,45.5,-21,45.5,28],
 ['Kuliner Kulon','Kopi Kulon, Ayam Kriuk dan Kafe Sore',-70,0,-70,2,32],
 ['Burger Bunder','Restoran cepat saji tepi jalan',34,0,34,2,17],
 ['Kuliner Wetan','Kafe Langit dan Pizza Kilat',62,0,62,2,26],
 ['PLTA Kali I','Kincir air di selatan kota',10,36,7,40,24],
 ['PLTA Kali II','Pembangkit di hilir kali',10,55,7,59,24],
 ['Baliho Selamat Datang','Gerbang masuk dari bandara',7,-11,7,-9,21],
 ['Parkiran Bandara','Jalur masuk terminal',47,-22,42,-23,56],
 ['Apron Bandara','Pesawat di gerbang A1 dan B2',48,-45,30,-37,43],
 ['Warteg Karunia Baru','Soto ayam dekat jembatan',24.35,-3.5,23,1.5,8.7],
 ['Sawah Kulon','Saung Ki Padi di selatan Griya Kulon',-61.5,52,-61.5,53.4,45],
 ['Baliho Bapak Negara','Di utara Balai Kota',-23,-38,-23,-35.6,14]
 ]
}]
function tugu(){
 const g=group(G,-33,0,7.3)
 wall(-33,7.3,3.14,3.14)
 tube(g,0xe5b585,0,.125,0,1.97,.085,1,32)
 tube(g,dark,0,.21,0,1.69,.16,1,16)
 tube(g,0xaf7153,0,.31,0,1.62,.1,1,16)
 for(let i=0;i<24;i++){
 const a=group(g,0,0,0,i*tau/24)
 box(a,i%2?W:dark,0,.23,1.7,.43,.18,.105)
 if(i%3===0){
 tube(a,dark,0,.59,1.45,.058,.5)
 ball(a,gold,0,.86,1.45,.16)
 }
 }
 for(const [y,w,h,c] of [[.4,2.15,.14,W],[.52,1.94,.12,brass],[.65,1.8,.16,W],[.83,1.63,.22,W],[.99,1.7,.09,brass],[1.65,1.49,1.26,W],[2.31,1.72,.13,brass],[2.45,1.85,.17,W],[2.6,1.53,.14,W],[2.71,1.43,.09,brass],[2.98,1.27,.47,W],[3.27,1.41,.12,brass],[3.4,1.27,.16,W],[5.88,.72,.14,brass],[6,.83,.13,W],[6.13,.72,.14,brass]]){
 box(g,c,0,y,0,w,h,w)
 }
 tube(g,W,0,4.65,0,.78,2.4,.55,4).rotation.y=PI/4
 for(let i=0;i<4;i++){
 const f=group(g,0,0,0,i*PI/2)
 box(f,brass,0,1.65,.761,.86,.92,.06)
 box(f,0x383733,0,1.65,.8,.75,.81,.04)
 for(let j=-2;j<=2;j++)box(f,gold,0,1.64+j*.112,.827,j===2?.26:j===-2?.34:.52,.033,.01)
 for(const k of [-1,1]){
 box(f,W,k*.622,1.65,.752,.18,1.22,.14)
 box(f,brass,k*.617,2.19,.757,.225,.1,.18)
 }
 for(let j=-2;j<=2;j++)box(f,gold,j*.24,2.985,.65,.154,.154,.055).rotation.z=PI/4
 box(f,brass,0,3.99,.523,.22,.22,.067).rotation.z=PI/4
 box(f,brass,0,4.63,.438,.049,1.68,.038).rotation.x=-.105
 }
 tube(g,brass,0,6.34,0,.42,.3,.6,8)
 ball(g,gold,0,6.58,0,.55,.51,.55)
 tube(g,gold,0,7.06,0,.23,.95,.03,8)
 ball(g,-1,0,7.55,0,.13)
}
function toko(x,z,name,color,trim,ry=0){
 const g=group(G,x,0,z,ry)
 if(name==='BATIK LURIK')g.userData.store='batik'
 wall(x,z,5.42,4.1)
 box(g,color,0,1.82,0,5.4,3.55,4)
 box(g,trim,0,.37,0,5.49,.66,4.1)
 roof(g,0,3.61,0,5.76,1.47,4.46,0xb94b32)
 box(g,cream,0,3.44,2,5.64,.27,.49)
 for(const k of [-1,1]){
 box(g,trim,k*1.58,1.52,2.03,1.58,1.71,.16)
 box(g,-3,k*1.58,1.52,2.14,1.35,1.5,.08)
 box(g,cream,k*1.58,1.52,2.21,.07,1.48,.05)
 box(g,cream,k*1.58,1.86,2.21,1.36,.07,.05)
 box(g,W,k*2.55,1.71,2.12,.26,3.32,.32)
 }
 // Shuttered windows and planters on the alley side.
 for(const k of [-1,1]){
 const f=group(g,k*1.28,0,-2.025,PI)
 box(f,trim,0,1.82,0,1.48,1.5,.14)
 box(f,-3,0,1.82,.085,1.27,1.27,.073)
 for(const sign of [-1,1])box(f,W,sign*.21,1.82,.14,.046,1.26,.055)
 box(f,W,0,2.02,.14,1.29,.06,.05)
 box(f,0x9c492e,0,1.03,.21,1.66,.26,.46)
 box(f,red,0,2.74,.25,1.81,.13,.7).rotation.x=.24
 for(let i=-2;i<=2;i++){
 ball(f,0x549741,i*.297,1.25,.25,.46,.37,.43)
 ball(f,i%2?gold:0xff7c6e,i*.283,1.41,.38,.156)
 }
 }
 box(g,brown,0,1.15,2.01,1.16,2.26,.12)
 box(g,-3,0,1.55,2.087,.89,1.05,.05)
 for(let j=-5;j<=5;j++){
 box(g,j%2?trim:cream,j*.49,2.56,2.48,.49,.1,1.04).rotation.x=.32
 box(g,j%2?trim:cream,j*.49,2.32,2.96,.49,.22,.09)
 }
 box(g,brass,0,3.14,2.3,4.45,.84,.14)
 label(g,name,'#125550','#fff5ca',0,3.14,2.382,4.32,.73)
}
function avenue(){
 B(stone,-33,.034,7.3,30,.085,22)
 boulevards()
 tugu()
 for(const k of [-1,1])for(const l of [-1,1]){
 const x=-33+k*5.19,z=7.3+l*5.37
 lamp(x,z);wall(x,z,.24,.24)
 for(const s of [-1,1]){
 beam(G,teal,[x,2.06,z],[x+s*.55,2.46,z],.046)
 tube(G,-1,x+s*.55,2.31,z,.13,.29,1.24,6)
 tube(G,brass,x+s*.55,2.55,z,.21,.16,0,6)
 }
 if(k>0&&l<0)continue
 for(let j=0;j<3;j++)shrub(x+k*(2.66+j*.58),z,.64)
 const tx=k<0?(l<0?-44.92:-46.64):-19.95,tz=7.3+l*5.33
 tree(tx,tz,.9);wall(tx,tz,.5,.5)
 }
 toko(-41.8,-1.65,'BAKPIA 404',0xffdf9d,red)
 toko(-53.8,-1.65,'BATIK LURIK',0xb8decb,teal)
 coffeeShop(-47.8,-1.65,'KOPI LOR',0x863e2a,'lor')
 toko(-41.8,16.95,'TOKO KIDUL',0xffdf9d,teal,PI)
 for(const x of [-44.2,-21.8]){if(x<-30)bench(x,1.42);bench(x,13.18,PI)}
 for(const x of [-38.49,-27.51]){
 tube(G,teal,x,1.58,1,.063,3.16);wall(x,1,.12,.12)
 box(G,W,x,3.18,1,2.57,.58,.13)
 label(G,x<-33?'JL. WELIOBORO':'SIMPANG TUGU','#12604b','#fffbce',x,3.18,1.072,2.46,.5)
 }
}
function welakarta(){
 avenue()
 const planes=airport()
 for(const x of [-68,-49,-23,-5,32,59,77])for(const z of [-55,-41,-25,-11,19,32,46,60]){
 if(x>0&&z<0||x<0&&z>=-25&&z<=-11||x===-23&&z>=32||x===-5&&z>=32)continue
 if(x<=-49&&z>=19)continue
 if((x===-23||x===-5)&&z<=-41)continue
 if(x>=59&&z>=19||x===32&&z>=32&&z<=46)continue
 if(Math.abs(x)<34&&z>=-34&&z<28||x>0&&z<-17&&z>-50)continue
 B(pick([0xaccc62,0x9bc45a,0xa2c653]),x,.012,z,15.8,.04,11.8)
 for(const k of [-1,1]){
 const a=x+7.73*k,b=z+5.7
 B(brown,a,.33,b,.14,.61,.14);B(cream,a,.64,b,.15,.13,.15)
 if(rnd()>.49){tree(a,b-2,.87+rnd()*.56);wall(a,b-2,.51,.51)}
 }
 }
 for(let z=-61;z<=63;z+=7)for(const x of [-38.85,-27.15,42.15,49.85]){
 if(x===-38.85&&z<-16&&z>=-33||x===-27.15&&z>=-33||z>=-16&&z<=24||x>0&&z<0)continue
 if(rnd()>.35)tree(x,z,1.14);else palm(x,z)
 wall(x,z,.5,.5)
 }
 toko(53,15,'KEDAI WETAN',0xf6b686,teal,PI)
 toko(60,15,'TOKO RUKUN',cream,red,PI)
 housing()
 civic()
 sawahKulon()
 return planes
}
