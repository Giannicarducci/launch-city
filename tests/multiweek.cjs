// Matched pairs of twelve-week careers. Both PMs check the evidence,
// handle the secondary case and choose the correct technical repair.
// Only the sprint sequence and relief decision differ. The schedule draw
// remains fixed inside each career to measure repeatability under pressure.
'use strict'
const {play,reset,interview}=require('./career.cjs')
const {state}=require('./harness.cjs')
const assert=require('node:assert/strict')
const stats=[]
for(let i=0;i<10;i++){
 const draw=(i+.5)/10, pair=[]
 for(const repeatPlan of [true,false]){
  reset()
  const trace=[],counts={qualified:0,goals:0,director:0}
  for(let week=1;week<=12;week++){
   const {r,c}=play({fresh:week===1,fixed:true,ladder:true,repeatPlan,draw})
   const {company:x,variant}=state()
   const d=x.dispatch
   trace.push([variant,x.caseId,x.seed,d.family,d.cause])
   if(week>1)assert(d.final&&d.read&&d.pick===d.cause)
   assert(r.strong)
   if(r.office.goal)counts.goals++
   if(r.office.qualify)counts.qualified++
   if(r.panel)interview(c)
   assert(!r.ended)
  }
  counts.director=Number(state().career.rank===4)
  assert(new Set(trace.map(x=>x[1])).size===6)
  pair.push({trace,counts})
 }
 assert.deepEqual(pair[0].trace,pair[1].trace)
 stats.push(pair.map(v=>v.counts))
}
const totals=[0,1].map(i=>Object.fromEntries(['qualified','goals','director'].map(k=>[k,stats.reduce((sum,x)=>sum+x[i][k],0)])))
const [fixed,adapted]=totals
assert(fixed.goals<=90&&fixed.qualified>0)
assert(adapted.goals>fixed.goals+20&&adapted.goals<120)
assert(adapted.qualified>fixed.qualified+10)
assert(adapted.director>fixed.director)
console.log('20 matched careers passed · 120 shifts per strategy',JSON.stringify({fixed,adapted}))
