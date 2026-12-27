// Actual shift outcomes drive all careers. Isolated boundary probes start from
// a completed shift and replay settlement on a clone to verify clamping.
'use strict'
const {start,state,storage}=require('./harness.cjs')
const {play,reset}=require('./career.cjs')
const assert=require('node:assert/strict')
const vm=require('node:vm')
function check(s){
 const {career:p,careerResult:r}=s
 assert.equal(r.rep,p.rep)
 assert.equal(p.history.at(-1).rep,p.rep)
 assert.equal(r.before+r.reasons.reduce((n,v)=>n+v.points,0),r.rep)
 assert.equal(r.rivalBefore+r.rivalChange,p.rival)
 assert(p.rep>=0&&p.rep<=100&&p.rival>=0&&p.rival<=100)
}
function panel(g,fail=false){
 g.click('career-panel')
 for(const n of [0,1]){
   const q=state().careerResult.panel
   assert.equal(q.step,n)
   const correct=(3-q.offsets[n])%3
   if(n===1){
     const resumed=start()
     resumed.click('start');resumed.click('career-panel')
     assert.deepEqual(state().careerResult.panel,q)
     assert.equal(resumed.dialog.innerHTML,g.dialog.innerHTML)
   }
   g.click('career-interview',n+'-'+(fail&&n===1?(correct+1)%3:correct))
 }
 assert.equal(state().careerResult.panel.done,true)
 assert(g.app.innerHTML.includes('What the panel heard'))
 check(state())
}
reset()
const scores=[],seen=new Set(),offers=[]
for(let week=1;week<=12;week++){
 const {g,r}=play({fresh:week===1,fixed:true,ladder:true})
 check(state());scores.push(r.rep)
 const sample=vm.runInContext('Debrief',g.ctx).exportLines(state()).join('\n')
 assert(sample.startsWith('CAREER · Week '+week+'\n'))
 assert(sample.includes('MIRAGE ESCALATION · '+state().company.dispatch.ref))
 assert(!sample.includes('{n}'))
 assert.equal(r.office.qualify,true)
 assert(r.rep<100)
 assert(r.rep>r.before&&r.rep-r.before<=7)
 if(week===2)assert(r.rep>=62&&r.rep<=65)
 if(r.panel){
   for(const k of r.panel.keys){
     assert(!seen.has(k),'interview prompt repeated during first four promotions')
     seen.add(k)
   }
   panel(g)
 }
 if(state().careerResult.offer)offers.push(week)
 const C=vm.runInContext('Career',g.ctx)
 assert.match(C.profile(state()),/What moves reputation/)
}
assert.equal(state().career.rank,4)
assert(scores.at(-1)>=89&&scores.at(-1)<96)
assert.equal(seen.size,8)
assert.equal(offers[0],2)
for(let i=1;i<offers.length;i++)assert(offers[i]-offers[i-1]>=4)
const strong=state()
console.log('Earned weekly trajectory',scores.join(' → '),'· four promotions, eight distinct interview questions and measured recruitment cadence.')
reset()
let missed=0
for(let week=1;week<=12;week++){
 const {g,r}=play({fresh:week===1,fixed:true,ladder:true,repeatPlan:true})
 check(state())
 if(!r.office.goal){assert(r.rep<r.before);assert(!r.office.qualify);missed++}
 if(r.panel)panel(g)
}
assert(missed>=2)
assert(state().career.rank<4)
reset()
for(let week=1;week<=8;week++){
 const {r}=play({fresh:week===1,fixed:true,ladder:true,joinOffice:false})
 check(state())
 assert(!r.office.qualify&&!r.panel)
 assert(r.rep<=50)
 assert(!r.offer)
}
reset()
const retries=[]
for(let week=1;week<=8;week++){
 const {g,c,r}=play({fresh:week===1,fixed:true,ladder:true})
 if(r.panel)panel(g)
 if(state().careerResult.offer){
   const before=state().career.rep
   c('career-offer','stay');c('career-sign','stay')
   check(state())
   retries.push(state().career.rep-before)
   c('career-sign','stay');check(state())
   assert.equal(state().career.rep-before,retries.at(-1))
 }
}
assert.deepEqual(retries,[1,0])
reset()
play({fresh:true,field:true,fixed:true})
const failed=play({field:true,fixed:true})
panel(failed.g,true)
assert.equal(state().career.office.streak,1)
assert.equal(state().career.rank,0)
assert.equal(state().careerResult.offer,0)
// Replay the legacy two-offset interview and cap a retention event.
const saved=state()
const legacy=structuredClone(saved)
Object.assign(legacy.careerResult.panel,{step:0,feedback:[],answers:[],done:false})
delete legacy.careerResult.panel.offsets
const q=legacy.careerResult.panel
storage['launchcity.local.l1.ai2']=JSON.stringify(legacy)
const prior=start()
prior.click('start');prior.click('career-panel')
for(let i=0;i<2;i++)prior.click('career-interview',i+'-'+((3-(q.seed+i*2)%3)%3))
assert.equal(state().career.rank,1)
reset()
const weak=play({fresh:true,fixed:true,unsafe:true})
const poor=state()
for(const [s,origin,expected] of [[strong,100,100],[poor,2,0]]){
 const replay=structuredClone(s)
 const c=vm.runInContext('Career',weak.g.ctx)
 const z=weak.g.ctx.Plan.sceneAPI.impact(replay)
 replay.careerResult=null
 replay.career.rep=origin
 c.settle(replay,expected?{ready:6,tone:'strong'}:{ready:1,tone:'risk'},z)
 check(replay)
 assert.equal(replay.career.rep,expected)
 assert.equal(replay.careerResult.reasons.at(-1).points,expected?-1:Math.abs(replay.careerResult.reasons.slice(0,-1).reduce((sum,row)=>sum+row.points,origin)))
 const report=JSON.stringify(replay.careerResult)
 c.settle(replay,{ready:6,tone:'strong'},z)
 assert.equal(JSON.stringify(replay.careerResult),report)
}
console.log('Career growth passed · missed goals, no leadership, failed and legacy panels, capped loyalty, promotion speed, ledger reconciliation, safe replay.')
