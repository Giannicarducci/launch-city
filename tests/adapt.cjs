// Does identical good PM work always earn a promotion credit? Probe the
// same operating goal under different shift conditions in both case types.
'use strict'
const {play,reset}=require('./career.cjs')
const {state}=require('./harness.cjs')
const assert=require('node:assert/strict')
const run=(v,i,alternate=false)=>{
 reset()
 const opts={fresh:!v,fixed:true,draw:(1+i/17)/3,field:true}
 if(alternate)opts.order=['pilot',v?'count':'pay','care']
 const {r}=play(opts)
 assert.equal(state().variant,v)
 assert.equal(state().company.caseId,'rush')
 assert(r.strong)
 return r
}
let qualified=0,recovered=0
for(const v of [0,1])for(let i=1;i<=16;i++){
 const r=run(v,i)
 if(r.office.qualify){qualified++;continue}
 assert(r.wait>10&&!r.office.goal)
 const b=run(v,i,true)
 assert(b.wait<=10&&b.office.goal&&b.office.qualify)
 assert.equal(r.wait-b.wait,3)
 if(!v)assert.equal(r.finance.fees-b.finance.fees,100)
 recovered++
}
assert(qualified>0&&recovered>0)
console.log('Adaptation passed ·',qualified,'of 32 qualified with the first order and',recovered,'more by protecting the line first.')
// Keep the case diagnosis accurate while ignoring crisis-specific priorities.
// Compare with the adaptive independent evening route tested in economics.cjs.
const {interview}=require('./career.cjs')
reset()
let passed=0,missed=[]
const seen=new Set()
for(let i=1;i<=12;i++){
 const {r,c,g}=play({fresh:i===1,fixed:true,ladder:true,repeatPlan:true})
 const s=state()
 const id=s.company.caseId
 seen.add(id)
 assert(r.office.measured&&g.app.innerHTML.includes(r.office.measured))
 if(r.office.qualify)passed++
 else{
  assert(!r.office.goal)
  missed.push(id)
 }
 if(r.panel)interview(c)
}
assert.equal(seen.size,6)
assert(passed<=8&&passed>0)
assert(missed.includes('refunds')&&missed.includes('relay')&&missed.includes('outage'))
const C=require('node:vm').runInContext('Company',require('./harness.cjs').start().ctx)
for (const caseId of ['relay','refunds']){
 const s={company:{caseId},ev:{tech:{}}}
 const z={rollback:26,recovery:8,backlog:1,open:0}
 assert.equal(C.outcome(s,z),true,'old saves keep their accepted goals')
 s.company.briefVersion=2
 assert.equal(C.outcome(s,z),false)
 assert.equal(C.outcome(s,{...z,rollback:25,backlog:0}),true)
}
const night={company:{caseId:'outage',briefVersion:2}}, openBug={bugs:1,rollback:35}
assert(C.outcome(night,openBug))
night.company.briefVersion=3
assert(!C.outcome(night,openBug))
assert(C.outcome(night,{bugs:0,rollback:35}))
assert(!C.outcome(night,{bugs:0,rollback:36}))
console.log('Fixed approach passed',passed,'of 12, across all six goals. Earlier brief thresholds preserved.')
