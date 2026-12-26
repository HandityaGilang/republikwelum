const oval=(x,y,rx,ry,c)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'"/>'
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const svg=(body,view='0 0 120 100')=>'<svg aria-hidden="true" viewBox="'+view+'">'+body+'</svg>'
const dot=(x,y,r,c)=>oval(x,y,r,r,c)
const foods=[
 '<path fill="#d9c8a5" d="M9 70Q60 91 111 70L99 85Q61 103 21 85Z"/>'+oval(60,69,51,19,'#fff5d6')+
 repeat(10,i=>dot(60+Math.cos(i*.63)*30,54+Math.sin(i*.63)*16,14,'#e6e2cd'))+
 repeat(7,i=>dot(60+Math.cos(i*.9)*25,47+Math.sin(i*.9)*14,15,'#fff'))+dot(60,40,23,'white')+
 repeat(13,i=>oval(60+Math.sin(i*3.5)*30,49+Math.cos(i*2)*15,3,1.8,'#e8e6cf')),
 '<g transform="rotate(-33 60 50)"><rect x="67" y="41" width="39" height="17" fill="#ffedc8"/>'+dot(104,42,10,'#fff6dc')+dot(104,57,10,'#fff6dc')+
 '<path fill="#ae431b" d="M81 40Q88 53 78 62L54 78C10 103 -9 30 32 18Q56 11 81 40"/>'+oval(41,44,32,26,'#ec841f')+oval(37,34,19,10,'#ffbc47')+
 repeat(9,i=>dot(43+Math.cos(i*4)*25,48+Math.sin(i*4)*17,3,'#c85419'))+'</g>',
 '<path fill="#fff9dd" stroke="#e5b44d" stroke-width="4" d="M18 67Q-1 49 28 34Q40 1 65 20Q92 10 97 38Q122 55 98 76Q84 94 60 83Q33 94 18 67Z"/>'+dot(60,51,24,'#ff990d')+dot(59,48,20,'#ffca22')+oval(51,40,7,4,'#ffed84'),
 repeat(3,i=>'<g transform="translate('+(i*17)+' '+(i*15)+') rotate(-13 40 35)"><rect x="9" y="23" width="68" height="35" rx="7" fill="#ab5024"/><rect x="9" y="15" width="68" height="33" rx="8" fill="#e99838"/>'+repeat(8,j=>oval(20+j%4*15,24+15*Math.floor(j/4),5,3,'#ffd774'))+'</g>'),
 oval(60,66,51,23,'#386944')+repeat(15,i=>'<g transform="rotate('+(i*49)+' 60 57)">'+oval(60,30+(i%3)*9,11,19,['#72a73c','#308348','#9dc63c'][i%3])+'</g>')+repeat(6,i=>dot(35+i*10,54+Math.sin(i*5)*14,6,'#fa792c')),
 '<path fill="#deceab" d="M11 49Q14 95 60 94Q106 95 109 49Z"/>'+oval(60,48,49,24,'#fff4cf')+oval(60,49,42,18,'#b9311d')+
 repeat(13,i=>oval(60+Math.sin(i*2.5)*32,47+Math.sin(4*i)*12,7,4,i%2?'#fa5120':'#ff9d2d'))+'<path d="M44 36Q63 45 91 16Q84 47 44 36" fill="#ed331c"/><path d="M87 21l8-11" stroke="#428634" stroke-width="6"/>',
 '<rect x="12" y="64" width="96" height="26" rx="13" fill="#e3822a"/><rect x="8" y="50" width="104" height="23" rx="11" fill="#823611"/><path fill="#ffd33b" d="M9 51H111L80 70Z"/>'+repeat(7,i=>dot(15+i*15,48+Math.sin(i*4)*4,10,'#78ad38'))+'<path fill="#ffad36" d="M9 41Q13 8 60 8T111 41Z"/>'+repeat(7,i=>oval(30+i*10,24+Math.sin(i*4)*6,3,1.7,'#fff9d3')),
 repeat(7,i=>'<rect x="'+(24+i*10)+'" y="'+(9+(i*13)%21)+'" width="10" height="62" rx="3" transform="rotate('+(i*5-15)+' 60 72)" fill="'+(i%2?'#ffb721':'#ffdb64')+'"/>')+'<path fill="#e54632" d="M16 43Q60 64 104 43L94 95H26Z"/>'+dot(60,72,14,'#ffcd43'),
 '<path stroke="#d44c44" stroke-width="8" fill="none" d="M61 37L69 10H90"/><path fill="#16a499" d="M23 30H97L86 95H34Z"/><rect x="18" y="24" width="84" height="11" rx="5" fill="#fff4d6"/>'+dot(60,62,18,'#fff4d6')+dot(60,62,12,'#ffb837')
]
export const food=i=>svg(foods[i])
export function guest(i,mood){
 const skin=['#e89558','#ffbf84','#ac5b38','#f2ac76'][i%4],hair=['#442a2e','#422336','#2b272f'][i%3]
 return svg('<path d="M14 143Q15 93 70 93T126 143" fill="'+['#ffad33','#e65443','#46999f','#6156aa'][i%4]+'"/><path d="M47 102L70 128L93 102" fill="#fff5dc"/>'+
 dot(70,57,54,hair)+dot(21,68,11,skin)+dot(119,68,11,skin)+oval(70,66,48,43,skin)+
 (i%2?'<path fill="'+hair+'" d="M19 61Q12 4 70 5T121 63Q94 53 77 27Q66 50 19 61"/>':'<path fill="'+hair+'" d="M20 59Q10 12 67 6T120 61L96 35Q73 51 46 38L21 58"/>')+
 [47,93].map(x=>(mood==='happy'?'<path d="M'+(x-7)+' 70q7 -15 14 0" fill="none" stroke="#402435" stroke-width="4" stroke-linecap="round"/>':oval(x,mood?71:68,5,8,'#312131')+dot(x-1,mood?68:65,2,'white'))+oval(x,82,10,4,'#de7757')).join('')+
 (mood==='happy'?'<path d="M54 80H86Q84 101 70 101Q56 101 54 80" fill="#812c24"/><path d="M60 96Q70 84 80 96Q70 104 60 96" fill="#ff9083"/>':
 mood==='sad'?'<path d="M58 94Q70 79 82 94M35 60L55 53M85 53L105 60" fill="none" stroke="#692e27" stroke-width="4" stroke-linecap="round"/><path d="M101 77Q114 96 102 95T101 77" fill="#8de7ff"/>':
 '<path d="M60 83Q70 95 80 83" fill="none" stroke="#782f23" stroke-width="4" stroke-linecap="round"/>')+
 (i%3===1?'<g stroke="#472f2a" fill="none" stroke-width="3"><circle cx="47" cy="68" r="16"/><circle cx="93" cy="68" r="16"/><path d="M63 66H77"/></g>':'')+
 (i%4===2?'<path d="M17 41Q18 -1 70 2T123 41Z" fill="#198883"/><rect x="14" y="34" width="100" height="12" rx="6" fill="#ffe590"/>':''),'0 0 140 140')
}
export const rice=svg(repeat(5,i=>'<g transform="rotate('+(i*13-26)+' 60 90)"><path d="M60 92Q36 21 66 13Q83 8 84 41" stroke="#f0bd33" stroke-width="5" fill="none"/>'+repeat(5,j=>oval(77+j*2,17+j*7,5,7,'#ffdb47'))+'</g>')+'<path d="M60 99Q18 87 10 46L55 83L38 35L64 85L108 46L77 98" fill="#619730"/>')
export const coffee=svg('<path d="M78 43Q120 34 105 60Q100 70 77 67" fill="none" stroke="#fff5dc" stroke-width="10"/><path fill="#fff5dc" d="M14 38H91Q91 90 52 90T14 38"/>'+oval(52,38,39,12,'#ffeecc')+oval(52,38,33,8,'#8c452c')+'<path d="M38 33Q23 24 40 11M61 31Q49 20 62 8" stroke="#fff8dd" stroke-width="5" stroke-linecap="round" fill="none"/>')
