// A quiet PM must not be the only variable determining what happens at work.
'use strict'
const {start,state}=require('./harness.cjs')
const assert=require('node:assert/strict'),vm=require('node:vm')
const g=start(),[C,A]=vm.runInContext('[Company,Agents]',g.ctx)
g.click('start')
const original=state(),variants=new Map()
let completed=0,declined=0
const sample=n=>{
 const s=structuredClone(original)
 delete s.company;delete s.career.office
 vm.runInContext('Math.random=()=>'+n+'/123',g.ctx)
 C.init(s)
 return s
}
for(let i=1;i<=120;i++){
 const s=sample(i)
 C.tick(s,720)
 const n=s.company.network
 const jobs=Object.values(n.jobs)
 completed+=jobs.filter(v=>v.stage==='done').length
 declined+=jobs.filter(v=>v.stage==='declined').length
 assert.equal(Object.keys(n.ledger).length,jobs.filter(v=>v.stage==='done').length)
 assert.equal(C.led(s),0)
 assert.equal(Object.keys(s.ev).length,0)
 const impact=A.effects(s)
 const k=JSON.stringify([impact.wait,impact.backlog,impact.rollback])
 variants.set(k,(variants.get(k)||0)+1)
 if(i%10===0){
   const repeat=sample(i)
   for(let t=555;t<=720;t+=5)C.tick(repeat,t)
   assert.equal(JSON.stringify(repeat.company.network),JSON.stringify(n))
 }
}
assert(variants.size>=3&&completed>600&&declined>0)
console.log('Unattended shifts passed',JSON.stringify({weeks:120,completed,declined,impacts:[...variants]}))
// Only the verification status belonging to these approvers is visible.
// Bodies, names, and private chat remain completely outside their access.
const v=sample(5)
const token='PRIVATE TRANSCRIPT'
v.ev={ledger:{title:token,body:token},model:{title:token,body:token},tech:{title:token,body:token},customer:{title:token,body:token}}
for(const k of Object.keys(C.cast)){
 const expected=k==='sofia'?['ledger','tech']:k==='marcus'?['ledger','model']:[]
 assert.deepEqual(Array.from(A.receipts(v,k)),expected)
 if(expected.length)assert.match(C.context(v,k),/PM checks on the team board/)
 assert(!C.context(v,k).includes(token))
 assert(!A.view(v).includes(token))
}
assert(!A.opinion(v,'sofia').knows.includes('ledger'))
g.click('go','log')
assert.match(g.app.innerHTML,/Your notes stay private/)
g.click('go','trace')
assert.match(g.app.innerHTML,/Only completion is shared/)
console.log('Verification board passed · per-approver receipts, no unearned data or private transcripts')
