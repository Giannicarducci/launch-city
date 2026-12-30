// Isolate the senior-career handoff gate from the separately tested workbench,
// social simulation and company dynamics. Exercise the public input/action API.
'use strict'
const vm=require('node:vm'),assert=require('node:assert/strict')
const g=require('./harness.cjs').start()
const [C,P,L,R]=vm.runInContext('[Campaign,ProductLab,LeaderLab,Reach]',g.ctx)
vm.runInContext('Math.random=()=>0.3241277',g.ctx)
P.result=L.result=()=>({complete:true,score:4,summary:'Isolated completed workbench',lines:[],effects:{},route:'CEO'})
R.ready=()=>true;R.settle=()=>null
const messages=[]
g.ctx.G.toast=text=>messages.push(text)
const clone=s=>JSON.parse(JSON.stringify(s))
function fresh(level){
 const s={min:550,read:{},ev:{},log:[],player:'Practice player',phase:'play'}
 C.enter(s,level,true)
 const x=s.campaign,c=C.case(s)
 x.step=4;x.picks=c.stages.map(row=>row.options.findIndex(v=>v.score===2))
 x.notes=['','','',''];x.read=[0,1];x.source=0;x.owner='player'
 s.world.interventions=[{week:x.week,step:0,label:'Protected handoff'},{week:x.week,step:1,label:'Checked capacity'}]
 return s
}
const select=(s,metric='outcome',next='verify')=>{
 C.act(s,'handoff-metric',metric);C.act(s,'handoff-next',next)
}
const file=s=>C.act(s,'file',s.campaign.id)
const notes=(s,metric,next)=>{
 C.input(s,{dataset:{cp:'metric'},value:metric});C.input(s,{dataset:{cp:'next'},value:next})
}
let attempts=0
for(let level=2;level<=8;level++){
 // These phrases would pass the previous numeric/time/action regexes.
 const legacy=fresh(level)
 notes(legacy,'asdf total 99999 per week','On Monday compare asdf 99999 and expand everything.')
 assert.match(C.view({...legacy,campaign:{...legacy.campaign,tab:'file'}}),/earlier notes are kept/)
 const before=clone(legacy)
 file(legacy)
 assert.deepEqual(clone(legacy),before,'Typed keywords must not file an unselected handoff')
 assert.match(messages.at(-1),/choose both handoff checks/)
 C.act(legacy,'handoff-metric','outcome');file(legacy)
 assert(!legacy.campaign.done,'A single selection cannot replace both checks')
 const partial=clone(legacy)
 for(const id of ['__proto__','constructor','outcome-extra','0','']){
  C.act(legacy,'handoff-next',id)
  assert.deepEqual(clone(legacy),partial,'Unknown selection ID changed the handoff')
 }
 C.act(legacy,'handoff-next','verify');file(legacy)
 assert(legacy.campaign.review.qualify)
 assert.equal(legacy.campaign.review.score,18)
 assert.equal(legacy.campaign.review.handoffAssessment,'structured-v1')
 assert.equal(legacy.campaign.review.metricNote,before.campaign.metric)
 assert.equal(legacy.campaign.review.nextNote,before.campaign.next)
 assert(C.exportText(legacy,false).includes('notes are not graded'))
 const completed=clone(legacy)
 C.act(legacy,'handoff-metric','attention');file(legacy)
 assert.deepEqual(clone(legacy),completed,'A completed review was rescored')
 attempts++
 // Empty, nonsense and keyword-stuffed notes all receive the same points when
 // the selected decisions are identical. Notes never substitute for choices.
 let control
 for(const [a,b] of [['',''],['asdf qwer zxcv','banana banana'],['total 100 per week','Monday compare total 100']]){
  const s=fresh(level);notes(s,a,b);select(s);file(s)
  const r=s.campaign.review
  assert.equal(r.score,18);assert(r.qualify)
  const observed={score:r.score,credits:r.credits,cash:r.cash,grading:r.grading}
  if(control)assert.deepEqual(clone(observed),control)
  else control=clone(observed)
  attempts++
 }
 for(const [metric,next,points] of [['attention','verify',1],['outcome','expand',1],['attention','expand',0]]){
  const s=fresh(level)
  notes(s,'Retention rate 100% per week','On Monday compare every cohort and pause bad results.')
  select(s,metric,next);file(s)
  const r=s.campaign.review
  assert.equal(r.grading.find(v=>v[0]==='Handoff')[1],points)
  assert.equal(r.score,16+points)
  assert(!r.qualify&&!r.promoted&&!r.champion)
  assert.equal(r.credits,0)
  assert(r.needs.some(v=>/handoff measure|before widening/.test(v)))
  attempts++
 }
 const alternative=fresh(level);select(alternative,'retention','narrow');file(alternative)
 assert(alternative.campaign.review.qualify,'A supported alternative should qualify')
 attempts++
}
console.log('Structured handoff passed · '+attempts+' role-specific checks, legacy keyword bypass blocked, optional notes unscored, wrong selections nonqualifying and alternative plans accepted')
