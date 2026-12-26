// What a brand is billed on: which counts leave the browser, and when. Run: node --test src/ads.test.js
import test from 'node:test'
import assert from 'node:assert/strict'
import {createCounter,judge,safeLink,sameAd} from './ads.js'

// One look's answer: yes qualifies, no shows without qualifying, off shows nothing.
const MINUTE=60000,yes=()=>({seen:true,ok:true}),no=()=>({seen:true,ok:false}),off=()=>({seen:false,ok:false})
function counter(answer=async()=>{}){
 const posts=[],c=createCounter(events=>{posts.push(events.map(({p,k})=>p+' '+k));return answer(posts.length)})
 c.touch(0)
 return {c,posts,queued:()=>c.pending().map(({p,k})=>p+' '+k)}
}
// Samples every 200 ms over [from, to].
const watch=(c,p,from,to,check=yes)=>{for(let t=from;t<=to;t+=200)c.sample(t,p,check)}

test('a face off screen counts nothing; on screen but never viewable is one rendered',()=>{
 const {c,queued}=counter()
 watch(c,1,0,3000,off)
 assert.deepEqual(queued(),[])
 watch(c,1,3200,9000,no)
 assert.deepEqual(queued(),['1 rendered'])
})

test('one unbroken second is one viewable, however often it is seen again',()=>{
 const {c,queued}=counter()
 watch(c,1,0,800)
 assert.deepEqual(queued(),['1 rendered'])
 watch(c,1,1000,1000)
 assert.deepEqual(queued(),['1 rendered','1 viewable'])
 watch(c,1,1200,1400,off);watch(c,1,1600,5000)
 assert.equal(queued().length,2)
})

test('a face is seen from one clear point of the 15, and qualifies from eight if the rest of the rule holds',()=>{
 const look=(clear,fits=true)=>judge([clear],()=>fits,n=>n,false)
 assert.deepEqual(look(0),{seen:false,ok:false})
 assert.deepEqual(look(1),{seen:true,ok:false})
 assert.deepEqual(look(7),{seen:true,ok:false})
 assert.deepEqual(look(8),{seen:true,ok:true})
 assert.deepEqual(look(15,false),{seen:true,ok:false})
 // Any face of the placement will do, also after its impression has been counted.
 assert.deepEqual(judge([0,3,9],()=>true,n=>n,false),{seen:true,ok:true})
 assert.deepEqual(judge([0,9],()=>true,n=>n,true),{seen:true,ok:true})
})

test('placements are counted apart, and one that returns is not counted again',()=>{
 const {c,queued}=counter()
 watch(c,1,0,1000);watch(c,2,1200,2200);watch(c,1,2400,4000)
 assert.deepEqual(queued(),['1 rendered','1 viewable','2 rendered','2 viewable'])
})

test('a hidden page counts nothing and breaks the second, however short the gap',()=>{
 const {c,queued}=counter()
 watch(c,1,0,800)
 c.hide(true)
 c.sample(900,1,yes);c.sample(900,2,yes)
 assert.equal(c.add(900,3,'click'),false)
 c.hide(false)
 watch(c,1,1000,1800)
 assert.deepEqual(queued(),['1 rendered'])
 watch(c,1,2000,2000)
 assert.deepEqual(queued(),['1 rendered','1 viewable'])
})

test('five minutes without input stop the count until the next input, which starts a new second',()=>{
 const {c,queued}=counter(),end=5*MINUTE
 watch(c,1,end-800,end-200)
 c.sample(end,2,yes)
 assert.deepEqual(queued(),['1 rendered'])
 c.touch(end+100)
 watch(c,1,end+100,end+900)
 assert.deepEqual(queued(),['1 rendered'])
 watch(c,1,end+1100,end+1100)
 assert.deepEqual(queued(),['1 rendered','1 viewable'])
})

test('a measurement that throws is one unmeasured, never beside a rendered already counted',()=>{
 const broken=()=>{throw Error('no')},{c,queued}=counter()
 watch(c,1,0,2000,broken)
 assert.deepEqual(queued(),['1 unmeasured'])
 // The server lets a later good measurement replace it.
 watch(c,1,2200,2200,no)
 assert.deepEqual(queued(),['1 unmeasured','1 rendered'])
 watch(c,2,0,0,no);watch(c,2,200,600,broken)
 assert.deepEqual(queued().slice(2),['2 rendered'])
})

test('a measurement that throws leaves the other placements measured',()=>{
 const {c,queued}=counter()
 for(const p of [1,2])c.sample(0,p,()=>{if(p===1)throw Error('no');return yes()})
 assert.deepEqual(queued(),['1 unmeasured','2 rendered'])
})

test('a throw breaks the second',()=>{
 const {c,queued}=counter()
 watch(c,1,0,800);c.sample(1000,1,()=>{throw Error('no')});watch(c,1,1200,2000)
 assert.deepEqual(queued(),['1 rendered'])
})

test('an event waits for an answer: a failed post is sent again, an answered one is not',async()=>{
 const answers=[()=>{throw {status:0}},()=>{throw {status:503}},()=>{throw {status:429}},()=>{throw {status:408}},()=>({accepted:0})]
 const {c,posts,queued}=counter(async n=>answers[n-1]())
 c.add(0,1,'rendered')
 for(let i=0;i<4;i++)await c.flush()
 assert.deepEqual(queued(),['1 rendered'])
 await c.flush();await c.flush()
 assert.deepEqual(posts,Array(5).fill(['1 rendered']))
 assert.deepEqual(queued(),[])
})

test('a refused post is not repeated for ever',async()=>{
 const {c,posts}=counter(async()=>{throw {status:422}})
 c.add(0,1,'rendered')
 await c.flush();await c.flush()
 assert.equal(posts.length,1)
})

test('an event counted during a post goes with the next one, and stays visible to the page-hide send',async()=>{
 let answer
 const {c,posts,queued}=counter(()=>new Promise(resolve=>{answer=resolve}))
 c.add(0,1,'rendered')
 const sent=c.flush()
 c.add(0,1,'viewable')
 await c.flush() // one post at a time
 assert.deepEqual(queued(),['1 rendered','1 viewable'])
 answer();await sent
 assert.deepEqual(queued(),['1 viewable'])
 c.flush()
 assert.deepEqual(posts,[['1 rendered'],['1 viewable']])
})

test('a post holds at most 50 events and the queue the newest 200',async()=>{
 const {c,posts,queued}=counter()
 for(let p=0;p<230;p++)c.add(0,p,'rendered')
 assert.equal(queued().length,200)
 assert.deepEqual([queued()[0],queued().at(-1)],['30 rendered','229 rendered'])
 await c.flush()
 assert.equal(posts[0].length,50)
 assert.equal(queued().length,150)
})

test('only an https address becomes the card link',()=>{
 assert.equal(safeLink('https://contoh.example/a'),'https://contoh.example/a')
 for(const url of ['http://contoh.example','javascript:alert(1)','//contoh.example','',null])assert.equal(safeLink(url),null)
})

test('the same placement with another creative is a changed one',()=>{
 const ad={id:7,slot:'billboard-1',file:'/ads/file/1',clickUrl:'https://a.example/',brand:'A'}
 assert(sameAd(ad,{...ad}))
 assert(sameAd(undefined,undefined))
 for(const change of [{id:8},{file:'/ads/file/2'},{clickUrl:'https://b.example/'},{brand:'B'}])assert(!sameAd(ad,{...ad,...change}))
 assert(!sameAd(ad,undefined));assert(!sameAd(undefined,ad))
})
