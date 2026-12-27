// Reproduce the three concrete failures in the original Level 1 review.
// All runs use the packaged game's click/input paths. No save is edited.
'use strict'
const {start,state}=require('./harness.cjs')
const {play,reset}=require('./career.cjs')
const assert=require('node:assert/strict')
const clean=x=>JSON.parse(JSON.stringify(x))
function comparePlans(v) {
  const main=v?'count':'pay',unnecessary=v?'pay':'count'
  const shelf=['pay','count','pilot','learn','triage','care'].filter(k=>k!==main)
  const records=[],fingerprints=new Set(),endings=new Set()
  for(let i=0;i<shelf.length;i++)for(let j=i+1;j<shelf.length;j++){
    const order=[main,shelf[i],shelf[j]]
    reset()
    const {g}=play({fresh:!v,fixed:true,order,ally:'',pick:'delegate'})
    const s=state(),api=g.ctx.Plan.sceneAPI
    assert.equal(s.variant,v)
    assert.deepEqual(s.plan.order,order)
    // Hold the office environment constant for a marginal sprint comparison.
    const metrics=api.impact({...s,company:null})
    const pass=api.assessment(s).scores.filter(r=>r.n>=2).length
    const id=s.weekHandoff.id
    assert.equal(metrics.waste,order.includes(unnecessary)?v?5:3:0)
    if(metrics.waste){assert.equal(id,'rework');assert(pass<6)}
    if(order.includes('pilot'))assert(metrics.wait<20)
    if(order.includes('care'))assert(metrics.backlog<=2)
    if(order.includes('triage'))assert(metrics.bugs<2)
    if(order.includes('learn'))assert(metrics.insights>0)
    if(!v)assert.equal(metrics.open,order.includes('care')?0:4)
    records.push({sprint:order.join('/'),pass,id})
    const {wait,open,bugs,backlog,insights,recovery,waste,rollback}=metrics
    fingerprints.add(JSON.stringify({wait,open,bugs,backlog,insights,recovery,waste,rollback}))
    endings.add(id)
  }
  assert.equal(records.length,10)
  assert.equal(fingerprints.size,10)
  assert(endings.size>=4)
  assert(records.some(x=>x.pass===6)&&records.some(x=>x.pass<6))
  console.table(records)
  console.log('Priority pairs',main,'/ distinct impact sets',fingerprints.size,'/ distinct ending IDs',endings.size)
}
for(const v of [0,1])comparePlans(v)
reset()
const g=start(),c=g.click,api=g.ctx.Plan.sceneAPI
let result
const act=g.ctx.Plan.act
// Inspect via the public export command without writing a file or changing a save.
g.ctx.Plan.act=(a,id,s)=>{if(a==='plan-export'){result=clean(s);return false}return act(a,id,s)}
function dispatch(v,move,mode){
  c('quick-start',String(v))
  for(const stage of ['handoff','reply','friday']){
    if(stage==='friday')c('plan-finish')
    if(mode==='typed'){
      c('live-type',stage)
      g.input({reply:stage},move[stage]);c('plan-speak',stage)
    }else{
      if(stage==='handoff')c('live-date','hold')
      if(stage==='reply')c('live-source','ledger')
      if(stage==='friday'){c('live-release',move.release);c('live-crew',move.crew)}
      c('live-send',stage)
    }
  }
  assert.match(g.app.innerHTML,/Sofia’s review/)
  c('ending-tab','review')
  result=null;c('plan-export')
  assert(result)
  c('menu')
  return result
}
for(const v of [0,1])for(const release of ['local','pause','all'])for(const crew of ['support','door','engineer']){
  const controls=dispatch(v,{release,crew},'buttons')
  const typed=dispatch(v,controls.plan.words,'typed')
  assert.deepEqual(typed.plan.words,controls.plan.words)
  assert.deepEqual(typed.plan.oncall.dispatch,controls.plan.oncall.dispatch)
  assert.deepEqual(typed.plan.oncall.forecast,controls.plan.oncall.forecast)
  assert.deepEqual(typed.weekHandoff,controls.weekHandoff)
  assert.deepEqual(api.assessment(typed),api.assessment(controls))
  if(!v&&release==='pause'){
    const met=api.assessment(typed).scores.filter(x=>x.n>=2).length
    assert.equal(met,crew==='support'?6:5)
  }
}
const base=dispatch(0,{release:'pause',crew:'support'},'buttons')
const failed=dispatch(0,{...base.plan.words,friday:'Pause the rollout and do not contact buyers.'},'typed')
assert.equal(failed.weekHandoff.id,'charge-recovery')
assert.equal(api.impact(failed).open,6)
assert.equal(api.assessment(failed).scores.filter(x=>x.n>=2).length,5)
for(const [stage,words,code] of [
  ['handoff','Keep the two-week estimate in place.','commit'],
  ['handoff','No launch date. I will talk to Val about a list test.','clarify'],
  ['reply','Using app events, fees fell $1,200 per week.','unknown'],
  ['reply','The ledger showed no fees lost.','gap'],
  ['reply','Paid orders fell to 1,200. We lost $1,200 in weekly fees.','loss'],
  ['reply','The board will see a gain of $1,200 this week.','unknown'],
  ['friday','Explain why we should pause.',''],
  ['friday','Should we pause and ask Support to contact buyers?',''],
  ['friday','Pause the rollout.',''],
  ['friday','Do not pause. Have Camila contact buyers.','other'],
  ['friday','Pause and ask Support to contact nobody.','other'],
  ['friday','Keep this rollout paused, have Camila check all six charges.','stop'],
  ['friday','Do not expand further. Pause the patch and have Camila refund duplicate charges.','stop'],
  ['friday','Pause the rollout and tell Support to leave the buyers alone.','other']
]){
  assert.equal(api.interpret(stage,words).code,code,words)
  // A bogus classification from a language model cannot award a different grade.
  assert.equal(g.ctx.Plan.replayTools.resolveDecision(stage,words,{decision:'stop'}),code)
}
const before=clean(base)
const trial=clean(before)
trial.city={visits:{club:{good:true},hq:{good:true}}}
trial.crisis={pick:'bench'}
assert(api.impact(trial).wait<=api.impact(before).wait-4)
assert.equal(api.impact(trial).rollback,api.impact(before).rollback-15)
trial.city.visits.support={good:true}
assert.equal(api.impact(trial).schedule.reserved,2)
assert.equal(api.impact(trial).schedule.readyTime,'8:01 PM')
assert.equal(api.impact(trial).recovery,api.impact(before).recovery+1,'only the support rehearsal adds capacity before doors')
trial.plan.order=['pay','triage','pilot']
assert.equal(api.impact(trial).freed,2,'triage gives Daniel time to finish both protected reviews')
assert.equal(api.impact(trial).schedule.assigned.filter(b=>b.owner==='Daniel'&&b.complete).length,2)
trial.plan.order=['pilot','care','pay']
assert(api.impact(trial).paid<api.impact(before).paid)
assert(api.impact(trial).wait<api.impact(before).wait)
console.log('All 20 standard secondary pairs, 18 controls vs typed shifts, intentional risk, ambiguity and coverage checks passed.')
