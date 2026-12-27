// Read the player's explicit checkout target separately from the product
// benchmark. A shortfall alone does not change the six-skill process grade.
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
c('sprint-panel','evidence');g.input({pl:'statement'},'Mobile checkout fails on older devices.');c('sprint-pin','ledger')
c('sprint-panel','release');c('sprint-link')
g.input({pl:'target'},target)
g.input({pl:'stop'},'pay','','change')
c('sprint-assign','daniel');c('sprint-schedule','daily')
assert.match(g.app.innerHTML,/Your checkout target is 99%.*What evidence supports that rate/)
c('sprint-submit');c('present-now','sprint-submit')
const say=(reply,text)=>{g.input({reply},text);c('plan-speak',reply)}
say('handoff','Hold off on a VIP launch until approval. Test a manual guest list on Friday.')
say('reply','Weekly fee loss of $1,200 from 300 orders.')
c('plan-finish');c('floor-open')
say('friday','Pause the rollout. Camila, check the duplicate charges now.')
const base=state()
assert.equal(base.phase,'done')
c('ending-tab','skills')
assert.match(g.app.innerHTML,/74% was 25 percentage points below your 99% target/)
assert.match(g.app.innerHTML,/What evidence supports 99%.*Daniel.*2,000 comparable starts/)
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
 assert(score.because.includes(gap),score.because)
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
console.log('Checkout targets passed · 99% vs 74%, benchmark, decimals, met and exceeded goals, grade stability and ambiguous denominators.')
