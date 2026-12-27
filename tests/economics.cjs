// Isolate the simulated price terms, then run the real application through
// the paired cases and an independent career. No saved scores are edited.
const {play,reset,interview}=require('./career.cjs')
const {start,state}=require('./harness.cjs')
const assert=require('node:assert/strict')
const vm=require('node:vm')
const api=vm.runInContext('Career',start().ctx)
const venue=Object.freeze({phase:'play',career:{funding:62},crisis:{ally:''},plan:{handoff:'clarify'}})
const base={paid:1480,logged:1480,wait:7,open:0,backlog:0,waste:0,ok:true}
const budget=(changes={},s=venue,met=false)=>api.economics(s,{...base,...changes},met)
const old=budget()
assert.equal(old.opening,6200,'a pre-cash save still converts at $100 per point')
assert.equal(old.closing,6410)
assert.equal(old.fees,5920)
assert.equal(old.feeDelta,-80)
assert.equal(old.match,280)
assert.equal(budget({paid:1500}).match,300)
assert.equal(budget({paid:1199}).match,0)
assert.equal(budget({paid:1550}).match,300)
const sum=t=>t.rows.reduce((n,line)=>n+line.amount,t.opening)
// Including the old 1,460-order boundary, every recovered order has the
// same contribution plus one dollar of investor matching.
for(let paid=1200;paid<=1500;paid++){
 const t=budget({paid,logged:paid})
 assert.equal(t.closing,sum(t))
 if(paid>1200)assert.equal(t.closing-budget({paid:paid-1}).closing,3.5)
}
for(let open=0;open<=6;open++){
 assert.equal(budget({open}).net,old.net-open*60)
 assert.equal(budget({backlog:open}).net,old.net-open*12)
 assert.equal(budget({waste:open}).net,old.net-open*100)
}
for(let wait=0;wait<=60;wait++){
 assert.equal(budget({wait}).net,old.net+(7-wait)*10)
}
assert.equal(budget({paid:1500,logged:1200}).fees,6000)
assert.equal(budget({paid:1500,logged:1200}).exposed,0)
assert.equal(budget({paid:1500,logged:1200,ok:false}).exposed,300)
assert.equal(budget({paid:1200,logged:1200,ok:false}).exposed,300)
assert.equal(budget({paid:1500,logged:1200,ok:false}).net,budget({paid:1500,logged:1200}).net-1500)
for(const ally of ['camila','daniel','val']){
 const backed={...venue,crisis:{ally}}
 assert.equal(budget({},backed,true).net,old.net)
 assert.equal(budget({},backed,false).net,old.net-150)
}
for(const [handoff,fee] of [['clarify',0],['commit',150],['vague',75]]){
 assert.equal(budget({},{...venue,plan:{handoff}}).net,old.net-fee)
}
assert.equal(budget({},{...venue,career:{reserve:10200,funding:100}}).closing,10410)
assert.match(api.budget(venue),/1,200 up to .300/)
assert.equal(api.budget({...venue,quick:true}),'')
const first=options=>{
 reset()
 const {g,r}=play({fresh:true,fixed:true,field:true,pick:'delegate',ally:'',...options})
 const s=state()
 assert.equal(sum(r.finance),r.finance.closing)
 assert.equal(s.career.reserve,r.finance.closing)
 assert.equal(r.finance.fees,g.ctx.Plan.sceneAPI.impact(s).paid*4)
 assert.match(api.lines(s,null).join(' '),/Opening reserve.*Investor match.*Closing reserve/)
 return {s,r}
}
const fix=first({order:['pay','pilot','care']})
const pilot=first({order:['pilot','pay','care']})
assert.equal(pilot.r.wait-fix.r.wait,-3)
assert.equal(pilot.r.finance.fees-fix.r.finance.fees,-100)
assert.equal(pilot.r.finance.closing-fix.r.finance.closing,-57.5)
assert.equal(fix.r.finance.closing,budget({wait:fix.r.wait}).closing)
assert.equal(pilot.r.finance.closing,budget({paid:1455,wait:pilot.r.wait}).closing)
// A corrected VIP date and delivered sponsorship never charge the team.
// The same shift, without a sponsor, must have exactly the same balance.
let unsponsored
for(const ally of ['','daniel','camila','val']){
 reset()
 const order=ally==='val'?['pay','pilot','care']:['pay','triage','care']
 const {g,r}=play({fresh:true,fixed:true,visit:true,pick:'bench',ally,order})
 const s=state(),z=g.ctx.Plan.sceneAPI.impact(s)
 assert.equal(s.plan.handoff,'clarify')
 assert.equal(r.met,!!ally)
 const commitments=r.finance.rows.filter(line=>line.name.includes('commitment'))
 assert.equal(commitments.length,ally?1:0)
 if(ally)assert.equal(commitments[0].amount,0)
 else unsponsored=r.finance.closing
 if(ally!=='val'){
   assert.equal(r.finance.closing,unsponsored)
   const assigned=z.schedule.assigned.filter(task=>task.owner==='Daniel')
   assert.equal(assigned.length,2)
   assert(assigned.every(task=>task.complete&&task.end<=1200))
   assert.equal(assigned[0].end,assigned[1].start)
 }
 assert.equal(r.finance.rows.find(line=>line.name==='Charge protection').amount,0)
}
const quiet=first({offDuty:true,joinOffice:false})
const normal=first({offDuty:false,joinOffice:false})
assert.equal(normal.r.office.qualify,quiet.r.office.qualify)
assert.equal(normal.s.career.office.streak,quiet.s.career.office.streak)
assert.equal(quiet.r.rep,normal.r.rep)
assert.deepEqual(quiet.r.office.missing,normal.r.office.missing)
assert.match(quiet.s.career.office.last.alex,/relief/i)
assert.equal(quiet.s.career.rival,normal.s.career.rival)
for(const v of [normal,quiet]){
 assert(v.r.alex.assigned)
 assert(!v.r.alex.answered&&!v.r.alex.corrected)
 assert.equal(v.r.rivalChange,10)
 assert(!v.r.office.qualify&&!v.r.panel)
 assert.match(v.r.rivalry,/assigned Alex/)
 assert.doesNotMatch(v.r.rivalry,/stayed out/)
}
const sponsor=first({offDuty:true,joinOffice:false,ally:'camila'})
assert(sponsor.r.met&&sponsor.r.alex.corrected&&sponsor.r.alex.shared)
assert.equal(sponsor.r.rivalChange,4)
assert.match(sponsor.r.rivalry,/shares the rescue/)
reset()
let opening=6200,rank=0
const panelWeeks=[2,5,8,12]
for(let n=1;n<=12;n++){
 const {r,c}=play({fresh:n===1,fixed:true,ladder:true})
 const s=state()
 assert(s.independent)
 assert.equal(s.company.events.length,12)
 assert.equal(r.finance.opening,opening)
 assert.equal(sum(r.finance),s.career.reserve)
 opening=r.finance.closing
 assert(r.office.qualify&&r.office.led>=2)
 assert.equal(!!r.panel,panelWeeks.includes(n))
 if(r.panel){interview(c);rank++}
 assert.equal(state().career.rank,rank)
}
assert.equal(rank,4)
console.log('Economics passed · 301 order counts, $57.50 paired trade-off, sponsorship, quiet cast, exact cash carryover and four promotions.')

