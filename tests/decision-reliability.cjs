// Keep the newer deterministic readback, staffing rules and AI boundary while
// covering the original audit's natural-language decision failures.
'use strict'
const assert=require('node:assert/strict')
const vm=require('node:vm')
const {start}=require('./harness.cjs')
const clone=value=>JSON.parse(JSON.stringify(value))
function game(variant=1){
  const g=start()
  let active
  const act=g.ctx.Plan.act
  g.ctx.Plan.act=(a,id,s)=>{active=s;return act(a,id,s)}
  g.click('quick-start',String(variant))
  g.click('live-date','hold');g.click('live-send','handoff')
  return {...g,get active(){return active}}
}
for(const text of [
  'Weekly fee change is $0 based on 1,500 settled orders in both weeks.',
  'Payments have not changed: there are still 1,500 settled orders, generating $6,000 in weekly platform fees.',
  'There were 1,500 settled orders in both weeks.',
  'Both periods had 1,500 paid orders.'
]){
  const g=game(),s=g.active
  g.click('live-type','reply');g.input({reply:'reply'},text)
  assert(!s.plan.reply)
  g.click('plan-speak','reply')
  assert(!s.plan.reply,'draft alone cannot change forecast')
  g.click('plan-confirm-decision','reply:gap')
  assert.equal(s.plan.reply,'gap',text)
  assert.equal(s.plan.oncall.forecast.source,'ledger')
  assert.equal(s.plan.oncall.forecast.change,0)
}
{
  const g=game(),s=g.active,api=g.ctx.Plan.sceneAPI
  for(const text of ['Weekly fee change is $0.25.','Weekly fee loss is $1,200.50.'])
    assert.equal(api.interpret('reply',text).code,'unknown',text)
  assert.notEqual(api.interpret('reply','There were 1,500 app events in both weeks.').code,'gap')
  g.click('live-source','ledger');g.click('live-send','reply');g.click('plan-finish');g.click('live-type','friday')
  const text='We must not stop checkout. Keep the working checkout live and monitor receipts.'
  const before=JSON.stringify({relations:s.relations,log:s.log})
  const hint={textContent:'',classList:{toggle(){}}},query=g.ctx.document.querySelector
  g.ctx.document.querySelector=selector=>selector==='[data-readback="friday"]'?hint:query(selector)
  g.input({reply:'friday'},text)
  g.ctx.document.querySelector=query
  const read=api.interpret('friday',text)
  assert.equal(read.code,'monitor')
  assert.equal(hint.textContent,'Heard · '+read.preview)
  assert.equal(s.phase,'friday')
  assert.equal(JSON.stringify({relations:s.relations,log:s.log}),before)
  // The player confirms a supported action; AI may only add dialogue.
  const ai=vm.runInContext('AI',g.ctx)
  ai.run=(_s,_options,finish)=>finish({decision:'expand',reply:'Expand to every venue now.'})
  g.click('plan-speak','friday')
  assert(!s.plan.friday)
  g.click('plan-confirm-decision','friday:monitor')
  assert.equal(s.plan.friday,read.code)
  assert.equal(s.plan.responses.friday.ai,false)
  assert.equal(s.plan.oncall.dispatch.release,'local')
  assert.equal(api.followup(s).ok,true)
  const saved=JSON.stringify(s),practice=vm.runInContext('Rewind',g.ctx)
  const replay=practice.resolve(s,{typed:true,text,release:'local',crew:'support'})
  assert.equal(replay.plan.friday,read.code)
  for(const key of ['release','crew','contact'])assert.equal(replay.plan.oncall.dispatch[key],s.plan.oncall.dispatch[key])
  assert.equal(JSON.stringify(s),saved)
}
{
  const g=game(0),s=g.active,api=g.ctx.Plan.sceneAPI
  g.click('live-source','ledger');g.click('live-send','reply');g.click('plan-finish');g.click('live-type','friday')
  for(const text of [
    'Refund the six duplicate charges.',
    'Keep the patch live and refund the six duplicate charges without pausing the rollout.'
  ]){
    const before=JSON.stringify({relations:s.relations,log:s.log})
    g.input({reply:'friday'},text);g.click('plan-speak','friday')
    assert.equal(s.phase,'friday')
    assert(!s.plan.friday)
    assert.notEqual(api.interpret('friday',text).code,'stop')
    assert.equal(JSON.stringify({relations:s.relations,log:s.log}),before)
  }
  for(const text of [
    'Keep the successful rollback live, monitor orders, and have Camila verify receipts.',
    'Keep checkout open and monitor receipts. Stop only if duplicate charges appear.'
  ]){
    const read=api.interpret('friday',text)
    assert.equal(read.code,'monitor')
    assert.equal(read.dispatch.release,'local')
  }
  for(const text of [
    'Rollback the patch. Have Support review all six charges and contact buyers.',
    'Rollback now. Have Support review all six charges and contact buyers.',
    'Daniel takes the rollback. Camila reviews all six cases.'
  ])assert.equal(api.interpret('friday',text).code,'stop',text)
}
console.log('Decision reliability passed · rollback nouns, negated pauses, equal-period forecasts, editable exact readback, AI boundary, staffing and replay isolation')
