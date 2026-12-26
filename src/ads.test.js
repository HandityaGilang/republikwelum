// What a brand is billed on: which counts leave the browser, and when. Run: node --test src/ads.test.js
import test from 'node:test'
import assert from 'node:assert/strict'
import {createCounter,safeLink} from './ads.js'

const MINUTE=60000,yes=()=>true,no=()=>false
function counter(answer=async()=>{}){
 const posts=[],c=createCounter(events=>{posts.push(events.map(({p,k})=>p+' '+k));return answer(posts.length)})
 c.touch(0)
 return {c,posts,queued:()=>c.pending().map(({p,k})=>p+' '+k)}
}
// Samples every 200 ms over [from, to].
const watch=(c,p,from,to,on=true,ok=yes)=>{for(let t=from;t<=to;t+=200)c.sample(t,p,on,ok)}

test('a face off screen counts nothing; on screen but never viewable is one rendered',()=>{
 const {c,queued}=counter()
 watch(c,1,0,3000,false)
 assert.deepEqual(queued(),[])
 watch(c,1,3200,9000,true,no)
 assert.deepEqual(queued(),['1 rendered'])
})

test('one unbroken second is one viewable, however often it is seen again',()=>{
 const {c,queued}=counter()
 watch(c,1,0,800)
 assert.deepEqual(queued(),['1 rendered'])
 watch(c,1,1000,1000)
 assert.deepEqual(queued(),['1 rendered','1 viewable'])
 watch(c,1,1200,1400,false);watch(c,1,1600,5000)
 assert.equal(queued().length,2)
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
 c.sample(900,1,true,yes);c.sample(900,2,true,yes)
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
 c.sample(end,2,true,yes)
 assert.deepEqual(queued(),['1 rendered'])
 c.touch(end+100)
 watch(c,1,end+100,end+900)
 assert.deepEqual(queued(),['1 rendered'])
 watch(c,1,end+1100,end+1100)
 assert.deepEqual(queued(),['1 rendered','1 viewable'])
})

test('a measurement that throws is one unmeasured, never beside a rendered already counted',()=>{
 const broken=()=>{throw Error('no')},{c,queued}=counter()
 watch(c,1,0,2000,true,broken)
 assert.deepEqual(queued(),['1 unmeasured'])
 // The server lets a later good measurement replace it.
 watch(c,1,2200,2200,true,no)
 assert.deepEqual(queued(),['1 unmeasured','1 rendered'])
 watch(c,2,0,0,true,no);watch(c,2,200,600,true,broken)
 assert.deepEqual(queued().slice(2),['2 rendered'])
})

test('a throw breaks the second',()=>{
 const {c,queued}=counter()
 watch(c,1,0,800);c.sample(1000,1,true,()=>{throw Error('no')});watch(c,1,1200,2000)
 assert.deepEqual(queued(),['1 rendered'])
})

test('an event waits for an answer: a failed post is sent again, an answered one is not',async()=>{
 const answers=[()=>{throw {status:0}},()=>{throw {status:503}},()=>{throw {status:429}},()=>({accepted:0})]
 const {c,posts,queued}=counter(async n=>answers[n-1]())
 c.add(0,1,'rendered')
 await c.flush();await c.flush();await c.flush()
 assert.deepEqual(queued(),['1 rendered'])
 await c.flush();await c.flush()
 assert.deepEqual(posts,Array(4).fill(['1 rendered']))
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

test('a post holds at most 50 events and the queue at most 200',async()=>{
 const {c,posts,queued}=counter()
 for(let p=0;p<230;p++)c.add(0,p,'rendered')
 assert.equal(queued().length,200)
 await c.flush()
 assert.equal(posts[0].length,50)
 assert.equal(queued().length,150)
})

test('only an https address becomes the card link',()=>{
 assert.equal(safeLink('https://contoh.example/a'),'https://contoh.example/a')
 for(const url of ['http://contoh.example','javascript:alert(1)','//contoh.example','',null])assert.equal(safeLink(url),null)
})
