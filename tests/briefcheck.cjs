// Reproduce the first-week worksheet and the mismatched stop rule through the UI.
'use strict'
const assert=require('node:assert/strict')
const {start,state,storage}=require('./harness.cjs')
function submit(variant) {
  for(const k of Object.keys(storage))delete storage[k]
  const g=start(variant?.82:.18),c=g.click,api=g.ctx.Plan.sceneAPI
  const main=variant?'count':'pay'
  c('start')
  c('go','trace');c('trace-open','ledger');c('trace-open','model');c('dismiss')
  c('nav','hub');c('career-desk');c('career-pick','delegate');c('dismiss')
  c('nav','plan')
  for(const k of [main,'pilot','care'])c('sprint-item',k)
  c('sprint-panel','evidence')
  g.input({spFocus:'true'},main,'','change');c('sprint-pin','ledger')
  c('sprint-panel','release');c('sprint-link')
  g.input({pl:'metric'},main,'','change')
  g.input({pl:'stop'},variant?'pay':'count','','change')
  c('sprint-assign','daniel');c('sprint-schedule','daily')
  c('sprint-submit');c('present-now','sprint-submit')
  c('live-date','hold');c('live-send','handoff')
  c('live-source','ledger');c('live-send','reply')
  c('plan-finish');c('floor-open')
  c('live-release',variant?'local':'pause');c('live-crew','support');c('live-send','friday')
  c('ending-tab','skills')
  const s=state(),html=g.app.innerHTML
  assert.equal(s.variant,variant)
  assert.equal(s.phase,'done')
  assert.match(html,/Your original brief/)
  const forecast=s.plan.words.reply
  assert(html.includes(forecast))
  assert(forecast.includes('Weekly platform fees changed by '+(variant?'$0':'−$1,200')+' before refunds'))
  assert.equal(s.plan.reply,variant?'gap':'loss')
  assert.equal(s.weekHandoff.forecast,forecast)
  const legacy=forecast.replace('changed by ','')
  for(const text of [forecast,legacy]){
    const parsed=api.interpret('reply',text)
    assert.equal(parsed.code,s.plan.reply)
    assert.equal(parsed.forecast.source,'ledger')
    assert.equal(parsed.forecast.unit,4)
    assert.equal(parsed.forecast.change,variant?0:1200)
    assert.equal(api.interpret('reply',text.replace('settled orders','app events')).code,'unknown')
    assert.equal(api.interpret('reply',text.replace('$4 per order','$3 per order')).code,'unknown')
  }
  // Legacy worksheets display the corrected label without altering authored text.
  const old=structuredClone(s)
  old.plan.words.reply=legacy
  assert.equal(api.said(old,'reply'),forecast)
  assert.equal(old.plan.words.reply,legacy)
  old.plan.oncall.custom.reply=true
  assert.equal(api.said(old,'reply'),legacy)
  const grade=x=>api.assessment(x).scores.find(r=>r.label==='Own outcomes')
  const skill=grade(s)
  assert.equal(skill.n,1)
  assert(html.includes(skill.because))
  assert.match(skill.because,/daily starting Tuesday/)
  assert.doesNotMatch(skill.because,/too late|earlier/)
  if(variant){
    assert.match(skill.because,/duplicate-charge rule misses unmatched purchases/)
    assert.match(skill.todo,/by order ID.*flag the report.*Daniel/)
    assert.match(skill.because,/weekly fees stayed at \$6,000/)
  }else{
    assert.match(skill.because,/event counts.*duplicate charge/)
    assert.match(skill.todo,/pause the rollout.*Daniel.*Camila/)
  }
  // Compare feedback on a copy. No saved actions or grades are modified.
  const sample=structuredClone(s),p=sample.plan
  p.stop=p.read.stop=main
  assert.equal(grade(sample).n,3)
  p.date='quarter'
  assert.match(grade(sample).because,/quarter-end review comes too late/)
  p.date='fri'
  assert.equal(grade(sample).n,2)
  p.metric=p.read.metric='pilot'
  p.stop=p.read.stop='pilot'
  sample.ev.venue={title:'Venue'}
  assert.match(grade(sample).because,/before the door pilot begins/)
}
submit(1)
submit(0)
console.log('Debrief passed · both fresh cases, signed weekly changes, legacy worksheets, wrong interventions and review timing.')
