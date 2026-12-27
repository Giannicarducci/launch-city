// Check the 7:40–8:00 PM shift and reported business result. No network.
'use strict'
const assert=require('node:assert/strict')
const vm=require('node:vm')
const {start}=require('./harness.cjs')
const g=start(),api=g.ctx.Plan.sceneAPI
const company=vm.runInContext('Company',g.ctx)
function quick(v){
  const {click,app}=g
  let saved
  const act=g.ctx.Plan.act
  g.ctx.Plan.act=(a,id,s)=>{
    if(a==='plan-export'){saved=structuredClone(s);return false}
    return act(a,id,s)
  }
  click('quick-start',String(v))
  click('live-date','hold');click('live-send','handoff')
  click('live-source','ledger');click('live-send','reply')
  click('plan-finish')
  if(!v)assert.match(app.innerHTML,/slots by 8 PM/)
  click('live-release',v?'local':'pause');click('live-crew','support');click('live-send','friday')
  click('ending-tab','review')
  const report=app.innerHTML
  assert.match(report,/Business result/)
  assert.match(report,/Next action/)
  if(v){
    assert.match(report,/0 · goal 0/)
    assert.match(report,/1,500 · unchanged/)
    assert.match(report,/\$6,000 · no loss/)
    assert(!report.includes('Who reviewed each charge?'))
  }else{
    assert.match(report,/74% · aim 75%/)
    assert.match(report,/\$5,920 of \$6,000/)
    assert.match(report,/20 orders · \$80/)
    assert.match(report,/Who reviewed each charge/)
  }
  click('ending-tab','skills')
  assert.match(app.innerHTML,/grade measures how you monitor/)
  click('plan-export');click('menu')
  g.ctx.Plan.act=act
  assert(saved.weekHandoff.goal)
  assert.deepEqual(saved.weekHandoff.goal,structuredClone(api.impact(saved).goal))
  return saved
}
const checkout=quick(0),tracking=quick(1)
const grade=s=>api.assessment(s).scores.find(r=>r.label==='Own outcomes')
assert.equal(grade(checkout).n,3)
assert.match(grade(checkout).because,/20 orders and \$80/)
assert(!checkout.weekHandoff.goal.met)
assert(tracking.weekHandoff.goal.met)
assert.equal(tracking.weekHandoff.goal.gapFees,0)
const untracked=structuredClone(tracking)
untracked.plan.order=['learn','pilot','care']
untracked.plan.friday='reconcile'
const unpatched=api.impact(untracked)
assert.equal(unpatched.goal.missingEvents,300)
assert.equal(unpatched.goal.gapOrders,0)
assert.equal(unpatched.goal.gapFees,0)
assert.equal(unpatched.goal.kind,'tracking')
assert(!unpatched.goal.met)
assert.match(unpatched.goal.next,/Daniel.*settled orders/)

// A specific office effect is supplied to exercise both sides of the exact
// cutoff. Keep the production staffing and time calculations unchanged.
const original=company.effects
const shift=(order,{extra={},pick='bench',hq=false,friday='stop'}={})=>{
  const s=structuredClone(checkout)
  Object.assign(s.plan,{order,friday})
  s.crisis={pick}
  s.city={visits:{hq:{good:hq}}}
  company.effects=()=>extra
  try{return api.impact(s)}finally{company.effects=original}
}
const slow=['pilot','learn','pay'],fast=['pay','triage','pilot']
const late=shift(slow,{extra:{rollback:-4,recovery:3}})
assert.equal(late.rollback,30)
assert.equal(late.schedule.readyTime,'8:10 PM')
assert.equal(late.schedule.reserved,1)
assert.equal(late.freed,0)
assert.equal(late.closures,4)
assert.equal(late.open,2)
assert.equal(api.nightTime(late.schedule.eta),'8:10 PM')
assert(late.schedule.assigned.every(b=>b.owner==='Camila'))
assert.equal(api.nightTime(late.schedule.engineer[0].end),'8:15 PM')
const unsafe=shift(slow,{friday:'expand'})
assert.equal(unsafe.open,6)
assert.equal(unsafe.schedule.eta,null)
assert.equal(unsafe.schedule.assigned.length,0)
assert.match(unsafe.schedule.estimate,/unassigned/)
for(const [ready,expected] of [[10,2],[11,1],[15,1],[16,0]]){
  const r=shift(fast,{hq:true,extra:{rollback:ready-4}})
  const t=r.schedule
  assert.equal(r.rollback,ready)
  assert.equal(r.freed,expected)
  assert.equal(r.closures,1+expected)
  assert.equal(t.assigned.filter(v=>v.owner==='Daniel'&&v.complete).length,expected)
  assert(t.assigned.every(v=>v.owner!=='Daniel'||v.start>=t.ready))
  assert.equal(r.backlog,shift(fast,{pick:'',extra:{rollback:ready-4}}).backlog)
}

// Re-run every legal standard checkout plan in all protection combinations.
const projects=Object.keys(api.projects)
let plans=0,best=0
for(const a of projects)for(const b of projects)for(const c of projects){
  const order=[a,b,c]
  if(new Set(order).size!==3||order.reduce((n,k)=>n+api.projects[k][1],0)>10)continue
  plans++
  for(const pick of ['','bench'])for(const hq of [false,true]){
    const r=shift(order,{pick,hq}),t=r.schedule
    best=Math.max(best,r.paid)
    assert.equal(r.goal.rate,r.paid/20)
    assert.equal(r.goal.gapFees,(1500-r.paid)*4)
    assert.equal(r.recovery,t.available.length)
    assert.equal(t.assigned.length,r.dupes)
    assert.equal(r.open+r.closures,r.dupes)
    assert.equal(r.closures,t.assigned.filter(v=>v.end<=t.cutoff).length)
    assert.equal(r.open>0,t.eta!==null)
    const endByOwner=new Map([['Daniel',t.ready]])
    for(const v of t.assigned){
      assert.equal(v.end-v.start,5)
      assert(v.start>=(endByOwner.get(v.owner)??t.dispatch),v.owner+' cannot work two cases at once')
      endByOwner.set(v.owner,v.end)
      assert.equal(v.complete,v.end<=t.cutoff)
    }
  }
}
assert.equal(plans,120)
assert.equal(best,1480)
console.log('Timing passed · 480 shift configurations, exact cutoff, missed orders, overflow estimates, skills, revenue and tracking')
