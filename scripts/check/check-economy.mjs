import assert from 'node:assert/strict'
import {wallet,startJob,closeJob,eat,debugWallet} from '../../src/economy.js'
const values={}
globalThis.localStorage=Object.assign(values,{getItem:k=>values[k]??null,setItem:(k,v)=>values[k]=v})
let now=Date.UTC(2026,11,25,10)
Date.now=()=>now
assert.equal((await wallet()).balance,500)
const both=await Promise.allSettled([startJob('bar'),startJob('bar')])
assert.equal(both.filter(x=>x.status==='fulfilled').length,1)
const {active,energy}=await wallet()
assert.equal(energy,90)
await closeJob(active.token,{total:1,pay:24})
await assert.rejects(closeJob(active.token,{total:1,pay:24}))
assert.equal((await wallet()).balance,524)
now+=7199999
assert.equal((await wallet()).energy,90)
now++
assert.equal((await wallet()).energy,100)
await debugWallet('energy',0)
await assert.rejects(startJob('fast'))
await eat()
await debugWallet('item')
await assert.rejects(eat())
now=Date.UTC(2026,11,25,16,59,50)
const shift=await startJob('farm')
now+=90000
const state=await closeJob(shift.active.token,{total:3,pay:120})
assert.equal(state.jobs.farm.today,0)
assert.equal(state.jobs.farm.all,120)
assert.equal(state.balance,644)
assert.equal(state.ate,false)
assert.equal(state.day,'2026-12-26')
await startJob('bar')
now+=180001
assert.equal((await wallet()).active,null)
console.log('OK: one shift, single payout, energy, midnight WIB, expired session')
