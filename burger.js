const names=['Roti bawah','Daging','Keju','Selada','Tomat','Bawang','Roti atas']
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const parts=[
 '<path fill="#bc5724" d="M5 6h110q0 25-24 25H29Q5 31 5 6"/><path fill="#f99f34" d="M5 4h110q0 21-24 21H29Q5 25 5 4"/><rect x="5" y="2" width="110" height="8" rx="4" fill="#ffcf65"/>',
 '<rect x="3" y="5" height="25" width="114" rx="12" fill="#652c20"/><rect x="3" y="3" height="19" width="114" rx="10" fill="#984427"/>'+repeat(9,i=>'<ellipse fill="#d47737" cx="'+(12+12*i)+'" cy="'+(9+i%2*6)+'" rx="3" ry="2"/>'),
 '<path fill="#ef8d11" d="M1 8h118v9l-24 13-36-12-32 10-26-10Z"/><path fill="#ffdc37" d="M1 4h118v8L95 25 59 14 27 23 1 13Z"/><rect x="7" y="5" width="88" height="4" rx="2" fill="#fff889"/>',
 '<rect x="5" y="8" width="110" height="14" rx="7" fill="#47912a"/>'+repeat(8,i=>'<ellipse fill="'+(i%2?'#78bd30':'#96dc41')+'" cx="'+(11+i*14)+'" cy="'+(13+5*(i%2))+'" rx="11" ry="10"/>'),
 '<rect x="5" y="6" width="110" height="21" rx="10" fill="#c12c24"/><rect x="6" y="4" width="108" height="15" rx="8" fill="#fb5040"/><path stroke="#ffb588" stroke-width="4" stroke-linecap="round" d="M15 10h21M44 10h6"/>',
 repeat(3,i=>'<ellipse cx="'+(25+i*35)+'" cy="16" rx="21" ry="10" fill="none" stroke="#994778" stroke-width="8"/><ellipse cx="'+(25+i*35)+'" cy="14" rx="21" ry="9" fill="none" stroke="#f6bbdd" stroke-width="5"/>'),
 '<path fill="#d96d20" d="M4 32Q6 2 60 2T116 32Z"/><path fill="#ffb539" d="M5 27Q11 0 60 0T115 27Z"/>'+repeat(10,i=>'<ellipse cx="'+(20+i*9)+'" cy="'+(10+(i*11)%12)+'" rx="3" ry="1.8" fill="#fff2bd"/>')
]
const art=i=>'<svg viewBox="0 0 120 32">'+parts[i]+'</svg>'
const pick=a=>a[Math.floor(Math.random()*a.length)]
const $=id=>document.getElementById(id)
export function fast({field,win,fail,feedback,sounds,job}){
 field.innerHTML='<div id="kitchen"><div class="awning"></div><div class="chutes">'+repeat(5,()=>'<i></i>')+'</div><div id="drops"></div><div id="tray"><div id="tower"></div></div></div><div id="ticket"></div>'
 const kitchen=$('kitchen'),tray=$('tray'),lanes=[12,31,50,69,88]
 let recipe,step,x=50,dir=0,previous=0,ready=0,items=[],start,span,served=0,lastLane
 function ticket(){
  $('ticket').innerHTML='<small>BURGER #'+(served+1)+'</small><b>'+(step===recipe.length?'Siap saji!':'Lapisan '+(step+1)+' / '+recipe.length)+'</b><div>'+recipe.map((n,i)=>'<span class="'+(i===step?'current':i<step?'built':'')+'"><em>'+(i<step?'✓':i+1)+'</em>'+art(n)+names[n]+'</span>').join('')+'</div>'
 }
 function order(){
  recipe=[0,1,2]
  const extras=pick([2,3,4])
  while(recipe.length<3+extras)recipe.push(pick([1,2,3,4,5].filter(i=>i!==recipe.at(-1))))
  recipe.push(recipe.at(-1)===3?4:3,6)
  step=0;$('tower').replaceChildren();ticket()
 }
 function steer(e){
  const r=kitchen.getBoundingClientRect()
  x=Math.max(10,Math.min(90,(e.clientX-r.left)/r.width*100))
 }
 field.onpointerdown=field.onpointermove=steer
 window.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight')dir=e.key==='ArrowLeft'?-1:1}
 window.onkeyup=e=>{if(e.key.startsWith('Arrow'))dir=0}
 window.onblur=()=>dir=0
 function drop(t){
  const options=lanes.slice(),ingredients=[0,1,2,3,4,5,6].filter(n=>n!==recipe[step])
  const count=Math.min(5,3+Math.floor(step/3))
  for(let i=0;i<count;i++){
   const lane=i?pick(options):pick(options.filter(l=>l!==lastLane))
   const n=i?pick(ingredients):recipe[step]
   if(!i)lastLane=lane
   else ingredients.splice(ingredients.indexOf(n),1)
   options.splice(options.indexOf(lane),1)
   const el=document.createElement('div')
   el.dataset.part=n;el.style.left=lane+'%';el.innerHTML=art(n)
   $('drops').append(el);items.push({lane,n})
  }
  start=t;span=Math.max(1.03,1.75-step*.065-t*.002)
 }
 function catchWave(t){
  const caught=items.find(o=>Math.abs(x-o.lane)<=9.45)
  items=[];$('drops').replaceChildren()
  ready=t+.2
  if(!caught||caught.n!==recipe[step]){
   fail(caught?'Salah bahan!':'Terlewat!')
   tray.animate([{translate:'-54% 0'},{translate:'-46% 0'},{translate:'-50% 0'}],{duration:220})
   return
  }
  const part=document.createElement('div')
  part.innerHTML=art(caught.n);part.style.bottom=step*73+'%'
  $('tower').append(part);step++;ticket()
  if(step===recipe.length){
   win();served++;ready=t+1.08
   feedback('Burger siap! +'+job.rate+' kredit')
   $('tower').animate([{scale:1},{scale:1.12},{scale:1}],{duration:460})
  }else sounds.land()
 }
 order()
 return t=>{
  const dt=t-previous;previous=t
  x=Math.max(10,Math.min(90,x+dir*dt*79))
  tray.style.left=x+'%'
  if(t<ready)return
  if(step===recipe.length)order()
  if(!items.length)drop(t)
  const progress=(t-start)/span
  $('drops').style.top=(20+(65-step*4.15)*progress**1.25)+'%'
  if(progress>=1)catchWave(t)
 }
}
