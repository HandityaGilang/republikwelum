import {env} from 'cloudflare:workers'
import {describe,it,expect} from 'vitest'
import {LINK_MS,createLink,peekLink,spendStatement,wasSpent,cleanupLinks,hashToken} from '../src/links.js'

const db=env.DB
const HOUR=3600000
const NOW=1_800_000_000_000
const rows=async igsid=>(await db.prepare('SELECT * FROM login_links WHERE igsid=?1').bind(igsid).all()).results
const spend=(token,nonce,now)=>db.batch([spendStatement(db,token,nonce,now)])

describe('creating a link',()=>{
 it('returns 32 random bytes as hex and binds only their hash',async()=>{
  const bound=[]
  const recorder={batch:list=>db.batch(list),prepare:sql=>({bind(...values){bound.push(sql,...values);return db.prepare(sql).bind(...values)}})}
  const {token,expiresAt}=await createLink(recorder,{igsid:'a',now:NOW})
  await peekLink(recorder,token,NOW)
  await recorder.batch([spendStatement(recorder,token,'a-1',NOW)])
  expect(token).toMatch(/^[0-9a-f]{64}$/)
  expect(expiresAt).toBe(NOW+LINK_MS)
  expect((await rows('a'))[0].token_hash).toBe(await hashToken(token))
  expect(JSON.stringify([bound,await rows('a')])).not.toContain(token)
  // Known answer, so that a changed hash cannot pass by agreeing with itself.
  expect(await hashToken('abc')).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad')
 })
 it('makes the earlier link unusable',async()=>{
  const first=await createLink(db,{igsid:'b',now:NOW})
  const second=await createLink(db,{igsid:'b',now:NOW+1})
  // A request that read its clock just before the new link was made must not revive the old one.
  await spend(first.token,'b-1',NOW)
  expect(await wasSpent(db,'b-1')).toBe(false)
  expect(await peekLink(db,first.token,NOW)).toBeNull()
  expect(await peekLink(db,second.token,NOW+1)).not.toBeNull()
 })
 it('allows five an hour per sender, and a refusal leaves the live link alone',async()=>{
  let last
  for(let i=0;i<5;i++)last=await createLink(db,{igsid:'c',now:NOW+i})
  expect(await createLink(db,{igsid:'c',now:NOW+5})).toEqual({limited:true})
  expect(await peekLink(db,last.token,NOW+5)).not.toBeNull()
  expect((await createLink(db,{igsid:'other',now:NOW+5})).token).toBeTruthy()
  expect(await createLink(db,{igsid:'c',now:NOW+HOUR-1})).toEqual({limited:true})
  expect((await createLink(db,{igsid:'c',now:NOW+HOUR})).token).toBeTruthy()
 })
 it('holds the cap when requests arrive together',async()=>{
  const made=await Promise.all(Array.from({length:12},()=>createLink(db,{igsid:'d',now:NOW})))
  expect(made.filter(link=>link.token)).toHaveLength(5)
  const live=await Promise.all(made.filter(link=>link.token).map(link=>peekLink(db,link.token,NOW)))
  expect(live.filter(Boolean)).toHaveLength(1)
 })
})

describe('looking at a link',()=>{
 it('names the sender and the resident they are, and spends nothing',async()=>{
  const {token}=await createLink(db,{igsid:'e',now:NOW})
  expect(await peekLink(db,token,NOW)).toEqual({igsid:'e',residentId:null})
  await db.prepare("INSERT INTO residents (id,igsid,name,name_key,birth_year,consent_at,consent_version,created_at) VALUES (7,'e','e','e',2000,0,'1',0)").run()
  expect(await peekLink(db,token,NOW)).toEqual({igsid:'e',residentId:7})
  expect((await rows('e'))[0].used_at).toBeNull()
 })
 it('answers the same for an expired, a spent and an unknown link',async()=>{
  const late=await createLink(db,{igsid:'f',now:NOW})
  const spent=await createLink(db,{igsid:'g',now:NOW})
  await spend(spent.token,'g-1',NOW)
  expect(await peekLink(db,late.token,NOW+LINK_MS-1)).not.toBeNull()
  expect(await peekLink(db,late.token,NOW+LINK_MS)).toBeNull()
  expect(await peekLink(db,spent.token,NOW)).toBeNull()
  for(const unknown of ['0'.repeat(64),'',null,undefined,123])expect(await peekLink(db,unknown,NOW)).toBeNull()
 })
})

describe('spending a link',()=>{
 it('works up to the last millisecond and not after',async()=>{
  const {token}=await createLink(db,{igsid:'h',now:NOW})
  await spend(token,'h-late',NOW+LINK_MS)
  expect(await wasSpent(db,'h-late')).toBe(false)
  await spend(token,'h-ok',NOW+LINK_MS-1)
  expect(await wasSpent(db,'h-ok')).toBe(true)
 })
 it('has one winner, in one batch and across concurrent ones',async()=>{
  const one=await createLink(db,{igsid:'i',now:NOW})
  await db.batch([spendStatement(db,one.token,'i-1',NOW),spendStatement(db,one.token,'i-2',NOW)])
  expect([await wasSpent(db,'i-1'),await wasSpent(db,'i-2')]).toEqual([true,false])
  const two=await createLink(db,{igsid:'j',now:NOW})
  const nonces=Array.from({length:8},(_,i)=>'j-'+i)
  await Promise.all(nonces.map(nonce=>spend(two.token,nonce,NOW)))
  expect((await Promise.all(nonces.map(nonce=>wasSpent(db,nonce)))).filter(Boolean)).toHaveLength(1)
 })
})

it('cleanup removes links older than a day',async()=>{
 await createLink(db,{igsid:'k',now:NOW-25*HOUR})
 await createLink(db,{igsid:'l',now:NOW-23*HOUR})
 await cleanupLinks(db,NOW)
 expect(await rows('k')).toHaveLength(0)
 expect(await rows('l')).toHaveLength(1)
})
