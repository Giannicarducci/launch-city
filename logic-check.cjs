// Observational comparisons, not pass/fail expectations. Run from the source directory.
// The harness isolates saves, fixes the random seed and uses game actions for the career runs.
'use strict'
const {play,reset}=require(process.cwd()+'/tests/career.cjs')
const {state}=require(process.cwd()+'/tests/harness.cjs')
for (const [pick,field,order] of [['delegate',true,['pay','pilot','care']],['delegate',true,['pilot','pay','care']],['bench',false,['pilot','learn','pay']]]) {
 reset()
 const {g,r}=play({fresh:true,fixed:true,pick,field,order,ally:''})
 const s=state(), api=g.ctx.Plan.sceneAPI
 const {paid,feeDelta,wait,dupes,closures,open,bugs,rollback,backlog,freed,waste,recovery}=api.impact(s)
 console.log({pick,field,order,paid,feeDelta,wait,dupes,closures,open,bugs,rollback,backlog,freed,waste,recovery,goal:r.office.goal,qual:r.office.qualify,strong:r.strong,funds:s.career.funding,prior:r.oldFunds,process:api.assessment(s).scores.map(q=>q.n),result:s.weekHandoff.id})
 if(!field)continue
 const J=Object.keys(api.projects), orders=[]
 for(const a of J)for(const b of J)for(const c of J){
   const p=[a,b,c]
   if(new Set(p).size<3||p.reduce((n,k)=>n+api.projects[k][1],0)>10)continue
   const replica={...s,plan:{...s.plan,order:p}}
   orders.push(api.impact(replica))
 }
 console.log('Legal ordered standard plans',orders.length,'Best paid',Math.max(...orders.map(x=>x.paid)),'Unique sales counts',Array.from(new Set(orders.map(x=>x.paid))).sort(),'Goal',api.measures.pay)
}

for(const offDuty of [false,true]){
 reset()
 const {r}=play({fresh:true,field:true,fixed:true,pick:'delegate',ally:'',order:['pay','pilot','care'],offDuty,joinOffice:false})
 const s=state()
 console.log({offDuty,acts:s.company.events.length,joined:s.company.events.filter(e=>e.answer).length,meetings:s.company.standup?.held?.length||0,qual:r.office.qualify,missing:r.office.missing,goal:r.office.goal,strong:r.strong,alex:s.career.rival,rep:r.rep,wait:r.wait,credit:s.career.office.streak,rivalry:r.rivalry})
}
// Isolate the guided decision engine. Only the meeting effect is compared.
// Time and relationships are local to each throwaway scenario.
reset()
{
const {start,state}=require(process.cwd()+'/tests/harness.cjs')
const vm=require('node:vm'),g=start()
g.click('start')
const [C,SU]=vm.runInContext('[Company,Standup]',g.ctx),base=state(),ids=Object.keys(C.cast)
for(const t of ['quality','timeline','credit']){
 const moves=new Set(), outputs=new Set()
 let shared=0,all=0
 for(let i=0;i<ids.length;i++)for(let j=0;j<i;j++){
  const s=structuredClone(base)
  s.page='standup';s.ev={ledger:{},tech:{},customer:{}}
  const action=(a,x)=>SU.act(s,'standup-'+a,x)
  g.ctx.G.spend=n=>{s.min+=n;return true}
  g.ctx.G.relate=(k,d)=>{s.relations??={};s.relations[k]={score:d}}
  action('invite',ids[i]);action('invite',ids[j]);action('topic',t);action('start','guided')
  const m=s.company.standup.live
  if(m.stance[0]!=null&&m.stance[0]===m.stance[1])shared++
  moves.add(m.stance.join('/'))
  action('ask','both');action('decide','2')
  outputs.add(JSON.stringify(SU.effects(s)))
  all++
 }
 console.log(t,all,'same preference',shared,'stance orders',[...moves], 'joint effects',[...outputs])
}
}
