// A Friday pause needs recovery staff available before doors. Test the
// typed dispatch, the shared replay parser and a deliberately wrong AI.
'use strict'
const assert=require('node:assert/strict')
const vm=require('node:vm')
const {start}=require('./harness.cjs')
const g=start(),c=g.click,api=g.ctx.Plan.sceneAPI
const [ai,practice]=vm.runInContext('[AI,Rewind]',g.ctx)
const needsOwner=[
  'Have Camila work on all six duplicate charges Monday morning.',
  'Tomorrow, have Support call all six buyers.',
  'Camila, contact all the buyers next week.',
  'Ask Support to handle refunds at 8:30 PM.',
  'Have Camila review all six charges after doors open.',
  'Support should check the charges in an hour.',
  'Have Val check the charges personally.',
  'Have Daniel contact all six buyers personally.',
  'Ask the door team to review all six cases.',
  'Have Val check the charges instead of Camila.',
  'Support is checking receipts. Have Val check all six charges.',
  'Ask Camila to check receipts. Have Daniel handle all six charges Monday.'
].map(s=>'Pause rollout. '+s)
const ready=[
  'Have Daniel investigate and Camila check charges and contact buyers.',
  'Support, review all six charges before doors open at 8 PM.',
  'Camila, check the charges now. Follow up on Monday.',
  'Ask Support to contact all six buyers by 8 PM.',
  'Have Camila contact buyers now, not tomorrow.',
  'Call Support to help buyers.',
  'Daniel takes the rollback. Camila reviews all six cases.',
  'Val, ask Camila to handle all six charges.'
].map(s=>'Pause rollout. '+s)
for(const text of ready){
  const order=api.interpret('friday',text)
  assert.equal(order.code,'stop',text)
  assert.equal(order.dispatch.crew,'support')
  assert.equal(order.dispatch.contact,true)
}
for(const text of needsOwner){
  const order=api.interpret('friday',text)
  assert.equal(order.code,'',text)
  assert.match(order.ask,/Support.*8 PM/,text)
}
let result,requests=0
const act=g.ctx.Plan.act
g.ctx.Plan.act=(a,id,s)=>{
  if(a==='plan-export'){result=JSON.parse(JSON.stringify(s));return false}
  return act(a,id,s)
}
c('quick-start','0')
c('live-date','hold');c('live-send','handoff')
c('live-source','ledger');c('live-send','reply')
c('plan-finish');c('live-type','friday')
ai.run=(_s,_opts,finish)=>{requests++;finish({decision:'stop',reply:'Everything is covered.'})}
function send(text){g.input({reply:'friday'},text);c('plan-speak','friday')}
for(const text of needsOwner){
  send(text)
  assert.match(g.app.innerHTML,/data-reply="friday"/)
}
assert.equal(requests,0,'editable orders must never reach the model')
send(ready[0])
assert.equal(requests,0,'a recognized draft still needs an explicit action confirmation')
c('plan-confirm-decision','friday:stop')
assert.equal(requests,1)
c('ending-tab','review');c('plan-export')
assert.equal(result.phase,'done')
assert.equal(api.impact(result).open,0)
assert.equal(result.plan.decisionNotes.friday,ready[0],'the typed note remains beside the confirmed action')
assert.equal(result.plan.friday,'stop')
const saved=JSON.stringify(result)
for(const text of needsOwner)assert.equal(practice.resolve(result,{typed:true,text}),null,text)
for(const text of ready){
  const replay=practice.resolve(result,{typed:true,text,release:'pause',crew:'support'})
  assert.equal(replay.plan.friday,'stop',text)
  assert.equal(api.impact(replay).open,0)
}
assert.equal(JSON.stringify(result),saved)
assert.equal(requests,1)
console.log('Dispatch passed · delayed and misassigned reviews remain editable, immediate Support can act, replay agrees and AI cannot authorize staffing.')
