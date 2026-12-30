// Written target notes never select a measure, earn a point or replace the
// simulation benchmark. Explicit controls determine the assessed plan.
'use strict'
const {start,state}=require('./harness.cjs')
const assert=require('node:assert/strict')
const g=start(),c=g.click,api=g.ctx.Plan.sceneAPI
const target='Increase paid orders to 99% by Friday.'
c('independent');c('start')
c('go','trace');c('trace-open','ledger');c('trace-open','model');c('dismiss')
c('nav','hub');c('career-desk');c('career-pick','delegate');c('dismiss')
c('nav','plan')
for(const k of ['pay','pilot','care'])c('sprint-item',k)
c('sprint-panel','evidence');g.input({pl:'statement'},'Mobile checkout fails on older devices.');g.input({spFocus:'true'},'pay','','change');c('sprint-pin','ledger')
c('sprint-panel','release');c('sprint-link')
g.input({pl:'target'},target);g.input({pl:'metric'},'pay','','change')
g.input({pl:'stop'},'pay','','change')
c('sprint-assign','daniel');c('sprint-schedule','daily')
assert.match(g.app.innerHTML,/Notes are saved, not graded/)
c('sprint-submit');c('present-now','sprint-submit')
const say=(reply,text)=>{g.input({reply},text);c('plan-speak',reply);assert(!state().plan[reply]);c('plan-confirm-decision',reply+':'+api.interpret(reply,text).code)}
say('handoff','Hold off on a VIP launch until approval. Test a manual guest list on Friday.')
say('reply','Weekly fee loss of $1,200 from 300 orders.')
c('plan-finish');c('floor-open')
say('friday','Pause the rollout. Camila, check the duplicate charges now.')
const base=state()
assert.equal(base.phase,'done')
c('ending-tab','skills')
assert.doesNotMatch(g.app.innerHTML,/your 99% target|What evidence supports 99%/)
const grade=s=>api.assessment(s).scores.find(row=>row.label==='Own outcomes')
assert.equal(grade(base).n,3)
assert.match(grade(base).because,/longer-term aim is 75%/)
assert.equal(api.impact(base).goal.targetRate,75)
function compare(text,variant=0){
 const s=structuredClone(base)
 s.plan.target=text
 s.variant=variant
 return grade(s)
}
for(const [text,gap] of [
 ['Raise checkout conversion from 60% to 77.5% by Friday.','3.5 percentage points below your 77.5%'],
 ['Paid orders per mobile checkout will recover to 75% in one week.','1 percentage point below your 75%'],
 ['Reach 74 percent checkout conversion.','matched your 74%'],
 ['Mobile checkout conversion to 70%.','4 percentage points above your 70%']
]){
 const score=compare(text)
 assert.equal(score.n,3)
 assert.doesNotMatch(score.because,/your [0-9.]+% target/)
}
for(const text of [
 'Increase paid orders by 10% this week.',
 'Increase paid orders to 90% of last week’s sales.',
 'Raise conversion to 95% on Android.',
 'Target 99% conversion for returning buyers.',
 'Paid orders grew by 90%.',
 'Increase checkout conversion to 76% or 82%.',
 'Reduce duplicate charges to 1%.',
 'Raise payment volume to 1,450 this week.'
]){
 assert.doesNotMatch(api.targetNote(text),/Your checkout target/)
 assert.doesNotMatch(compare(text).because,/your [0-9.]+% target/)
}
assert.doesNotMatch(compare(target,1).because,/your 99% target/)
console.log('Checkout target notes passed · explicit controls, stable benchmark, ungraded prose and confirmed calls.')
