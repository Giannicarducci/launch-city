'use strict'
const assert=require('node:assert/strict')
const {start,state,storage}=require('./harness.cjs')
const {play,reset}=require('./career.cjs')
reset()
const {g,c}=play({fresh:true,fixed:true,field:true})
const last=state()
c('restart');c('confirmRestart')
const s=state()
assert.equal(s.company.week,2)
assert.notEqual(s.company.caseId,last.company.caseId)
assert.deepEqual(s.company.priorGoal,last.weekHandoff.goal)
assert.match(g.app.innerHTML,/Last Friday · handoff/)
assert.match(g.app.innerHTML,/20 orders and \$80/)
assert.deepEqual(s.ev,{})
assert.equal(s.company.network.log.length,0)
assert(Object.values(s.company.network.people).some(p=>p.memory.length))
for(const [k,p] of Object.entries(s.company.network.people)){
  const prev=last.career.office.people[k]
  assert.deepEqual(p.memory,prev.memory)
  assert.deepEqual(p.relationships,prev.relationships)
  assert.equal(p.minutes,0)
  assert.deepEqual(p.history,[])
}
const legacy=state()
delete legacy.company.network
delete legacy.career.office.people
delete legacy.company.priorGoal
delete legacy.career.office.lastGoal
storage['launchcity.local.l1.ai2']=JSON.stringify(legacy)
const next=start()
next.click('start')
assert.equal(state().career.reserve,last.career.reserve)
assert.equal(state().company.network.at,legacy.min)
assert(!state().company.network.log.length)
assert.equal(Object.keys(state().company.network.people).length,12)
assert.doesNotMatch(next.app.innerHTML,/Last Friday · handoff/)
console.log('Continuity passed · last week, personal memory and relationships, fresh evidence and a legacy save')
