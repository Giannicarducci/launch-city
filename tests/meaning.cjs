// Exercise the same readback as Friday practice, the live desk and the board.
'use strict'
const assert=require('node:assert/strict')
const {start}=require('./harness.cjs')
const g=start(),api=g.ctx.Plan.sceneAPI,c=g.click
const words={
  handoff:{
    clarify:['Withdraw the two-week launch, but confirm a Friday list test with Val.',
      'Promise two weeks only if Sofia approves.',
      'Sofia must sign off before we promise VIP.',
      'No VIP date until Sofia confirms capacity. Test the manual list Friday.'],
    commit:['I know it is unapproved. Promise Val full VIP in two weeks anyway.',
      'Do not withdraw the VIP date.',
      'It is unapproved but guarantee Val full VIP in two weeks.',
      'Deliver full VIP in two weeks without approval.'],
    '':['Ask Sofia to approve a Friday list test.','Do not promise a pilot.']
  },
  reply:{
    unknown:['We earned $1,200 in platform fees this week.',
      'The fee loss is $0.99 per order.',
      'We lost $1200.01 in weekly fees.',
      'Revenue is $1,200 this week.',
      'Fees increased by $1,200.',
      'We lost $1,200 per day.',
      'We did not lose $1,200.',
      'There was a $1,200 loss in ticket value.',
      'Based on app events, not the ledger, fees dropped $1200.'],
    gap:['Platform fees are unchanged.','Fee loss $0.00.','We lost zero dollars this week.'],
    loss:['Paid orders fell to 1,200. We lost $1,200 in weekly fees.','Fee loss $1,200.00 from settled payments.'],
    '':['No one knows if fees are unchanged.']
  },
  friday:{
    stop:['Pause the rollout. Have Camila contact buyers and tell them not to pay again.',
      'Pause the rollout and ask Support to tell buyers not to pay again.',
      'Do not ask buyers to pay again. Pause the rollout, Camila should contact the buyers.',
      'Pause the patch. Camila, review all six charges and contact the buyers.'],
    other:['Pause the rollout and ask Camila to contact the buyers and demand they pay again.',
      'Pause the patch. Camila, contact these buyers to make them pay a third time.',
      'Pause the rollout. Have Camila get the six people to make another payment.',
      'Pause the rollout. Ask Support not to contact anyone.'],
    monitor:['Keep sales live. Have Camila verify receipts. Pause only if duplicates appear.',
      'Continue the pilot and ask Camila to verify all tickets against the ledger.',
      'Keep the release local, monitor receipts and only reconcile missing events if they appear.',
      'If duplicates appear, pause the rollout. For now, monitor receipts.'],
    '':['Stop worrying about the rollout. Support will contact the six buyers.',
      'If duplicate charges appear, pause and tell Support to contact buyers.',
      'Do not use the fallback.',
      'Pause the rollout. Expand the checkout to every venue.',
      'Pause the rollout. Do not pause the rollout. Have Support contact buyers.']
  }
}
for(const [stage,map] of Object.entries(words))for(const [expected,values] of Object.entries(map))for(const text of values){
  const read=api.interpret(stage,text)
  assert.equal(read.code,expected,text)
  assert.equal(g.ctx.Plan.replayTools.resolveDecision(stage,text,{decision:'stop'}),expected)
  if(!expected)assert.ok(read.ask&&read.preview)
}
for(const [details,effect] of [
  ['Repair checkout on older phones and test paid orders against event logs.','pay'],
  ['Compare paid orders with event logs by hand.','audit'],
  ['Interview the buyer about payment failures.','learn'],
  ['Do not change checkout, but fix the event tracking.','count'],
  ['Revert the payment form. Test on older devices.','rollback']
]){
  const notesOnly=api.readTask({title:'Repair checkout',details})
  assert.equal(notesOnly.effect,'other');assert.equal(notesOnly.unclear,true,'keywords cannot schedule a component')
  const selected=api.readTask({title:'My task',details,effect})
  assert.equal(selected.effect,effect);assert.equal(selected.unclear,false)
}
for(const details of ['Do nothing and enjoy lunch.','banana confetti checkout refund evidence','Do not repair checkout. Paint a mural.']){
  assert.equal(api.readTask({details}).unclear,true)
  assert.equal(api.readTask({details,effect:'pay'}).effect,'pay','the explicit component is simulated; notes are not graded')
}
for(const bad of ['Reduce paid orders by 80% this week.','Lower conversion to 30%.','Increase duplicate charges by 5%.','Improve paid orders within 7 days.'])assert.ok(api.targetCheck(bad),bad)
for(const good of ['Increase paid orders to 75% by Friday.','Cut duplicate charges to zero.','Reduce missing events to 0 by Tuesday.'])assert.equal(api.targetCheck(good),'',good)

// Use actual input events. Ambiguous orders keep the same draft open and
// consume no turn. Hard safety failures do not receive recovery credit.
let result
const act=g.ctx.Plan.act
g.ctx.Plan.act=(a,id,s)=>{if(a==='plan-export'){result=JSON.parse(JSON.stringify(s));return false}return act(a,id,s)}
function dispatch(v,message){
  c('quick-start',String(v))
  c('live-date','hold');c('live-send','handoff')
  c('live-source','ledger');c('live-send','reply')
  c('plan-finish');c('live-type','friday')
  g.input({reply:'friday'},'Pause the rollout. Expand the checkout to every venue.')
  c('plan-speak','friday')
  assert.match(g.app.innerHTML,/data-reply="friday"/)
  g.input({reply:'friday'},message);c('plan-speak','friday')
  assert.match(g.app.innerHTML,/Choose the action to confirm/)
  c('plan-confirm-decision','friday:'+api.interpret('friday',message).code)
  assert.match(g.app.innerHTML,/Sofia’s review/)
  result=null;c('ending-tab','review');c('plan-export')
  assert(result);c('menu');return result
}
const safe=dispatch(0,words.friday.stop[0]),unsafe=dispatch(0,words.friday.other[0])
assert.equal(api.impact(safe).open,0)
assert.equal(api.impact(unsafe).open,6)
assert.equal(api.impact(dispatch(1,words.friday.monitor[1])).ok,true)
const staff=(pick,hq=false)=>api.impact({...safe,plan:{...safe.plan,order:['pay','learn','pilot']},crisis:{pick},city:{visits:{hq:{good:hq}}}})
const base=staff(''),bench=staff('bench'),hq=staff('',true)
assert.equal(base.rollback-bench.rollback,10);assert.equal(base.rollback-hq.rollback,5)
for(const x of [bench,hq]){
 assert.equal(x.schedule.reserved,1)
 assert(x.schedule.ready+5>x.schedule.cutoff)
 assert.equal(x.closures,base.closures,'late engineering cannot finish an extra review before doors')
 assert.equal(x.backlog,base.backlog,'engineering time cannot clear routine inbox work')
}
console.log('Meaning checks passed · current actions, scope, negation, approval, amounts, target direction, retry safety, rollback capacity and editable dispatch.')
