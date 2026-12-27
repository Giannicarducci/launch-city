// Autonomous colleagues on the new shifts. Never grant a player decision,
// reserve two people for one slot, or expose a private report to the provider.
'use strict'
const {start}=require('./harness.cjs')
const vm=require('node:vm'),assert=require('node:assert/strict')
const g=start()
const [A,I,C,AI]=vm.runInContext('[Assignments,Initiative,Company,AI]',g.ctx)
const copy=x=>JSON.parse(JSON.stringify(x))
const names=Object.keys(C.cast)
const fresh=(seed=1,id='discovery',extra=0)=>({
  started:true,phase:'play',min:550,career:{weeks:0},roster:{},
  story:{id,seed,cause:0,read:[],phase:'investigate',extra},
  notes:'SECRET_A',people:{files:[{text:'SECRET_B'}]}
})
const clock=(s,m)=>{s.min=m;I.advance(s,m)}
const exercise=(s,o)=>{
 const before=s.min
 assert(I.act(s,o.id))
 assert.equal(s.min,before,'caller controls the clock')
 clock(s,before+o.cost)
 assert(!I.act(s,o.id))
}
let checks=0,withdrawals=0,challenged=0,renegotiations=0,extraRuns=0,completed=0,quiet=0
const work=new Set(),pairs=new Set()
for(const f of A){
 for(let i=1;i<=48;i++){
   const s=fresh(i,f.id)
   if(i%2===0)s.roster=Object.fromEntries(names.map((k,j)=>[k,['auto','driven','kind','adversarial','quiet'][(j+Math.floor(i/2))%5]]))
   const alt=copy(s),slow=copy(s),reinforced=copy(s)
   alt.story.cause=2
   reinforced.story.extra=1
   I.init(s)
   clock(s,720)
   clock(alt,720)
   clock(reinforced,720)
   for(let m=555;m<=720;m+=5)clock(slow,m)
   assert.deepEqual(copy(s.story.team),copy(slow.story.team))
   assert.deepEqual(copy(s.story.team),copy(alt.story.team))
   const team=s.story.team
   assert.equal(team.bids.length,2)
   const [x,y]=team.bids
   assert.notEqual(x.id,y.id)
   assert.notEqual(x.author,y.author)
   pairs.add(x.id+'-'+y.id)
   const busy=new Set()
   for(const row of I.feed(s)){
     assert.notEqual(s.roster[row.k],'quiet')
     assert(!busy.has(row.at+'-'+row.k))
     assert(row.at>=550&&row.at<=720)
     work.add(row.k)
     busy.add(row.at+'-'+row.k)
     if(row.verb==='review'&&row.text.includes('cut the test'))challenged++
     if(row.verb==='answer'&&row.text.includes('giving up'))withdrawals++
     if(row.verb==='answer'&&row.text.includes('narrowed'))renegotiations++
   }
   for(const p of Object.values(team.staff))assert(p.left>=0&&p.left<=p.budget)
   const done=n=>n.bids.filter(b=>b.stage==='finished')
   assert(done(team).length<=1)
   assert(done(reinforced.story.team).length<=2)
   if(done(reinforced.story.team).length===2)extraRuns++
   for(const b of done(team)){
     assert.equal(new Set([b.author,b.reviewer,b.checker]).size,3)
     assert.notEqual(b.author,b.bookedBy)
     assert(['cesarino','christina','sofia','daniel'].includes(b.bookedBy))
     const seq=team.feed.filter(m=>m.bid===b.id).map(m=>m.verb)
     assert(seq.indexOf('check')<seq.indexOf('book')&&seq.indexOf('book')<seq.indexOf('finish'))
     completed++
   }
   if(!done(team).length)quiet++
   assert.equal(I.effects(s).led,0)
   assert.equal(I.effects(s).support,done(team).length)
   assert(!s.careerResult&&!s.plan&&!s.story.read.length)
   const frozen=JSON.stringify(s)
   I.advance(s,720)
   assert.equal(JSON.stringify(s),frozen)
   checks++
 }
}
assert.equal(work.size,12)
assert(challenged&&renegotiations&&withdrawals&&extraRuns&&completed&&quiet&&pairs.size===6)
console.log('Initiative runs',JSON.stringify({checks,pairs:pairs.size,challenged,renegotiations,withdrawals,extraRuns,completed,quiet}))
for(const actor of [...names,null]){
 const s=fresh()
 s.roster=Object.fromEntries(names.map(k=>[k,k===actor?'auto':'quiet']))
 I.init(s);s.story.read=[0,1]
 if(actor){
   exercise(s,I.options(s).find(o=>o.id.startsWith('cover-')))
   exercise(s,I.options(s).find(o=>o.id.startsWith('follow-')))
   assert.equal(I.effects(s).led,2)
   assert.equal(I.effects(s).support,2)
   for(const call of s.story.team.calls){
     assert(!I.feed(s).some(m=>m.verb!=='pm'&&m.k===call.k&&m.at>call.at&&m.at<call.at+call.cost))
   }
 }else{
   assert.equal(I.options(s).length,0)
   assert.match(I.ask(s,'javi'),/off duty/)
 }
 clock(s,720)
 assert(I.feed(s).every(row=>row.k===actor))
 assert(!s.story.team.bids.some(b=>b.stage==='finished'))
}
{
 const s=fresh(2)
 s.roster.alex='driven'
 clock(s,590)
 assert(I.effects(s).rival&&!I.effects(s).answered)
 assert(!I.act(s,'credit'))
 s.story.read=[0,0];assert(!I.act(s,'credit'))
 s.story.read.push(1)
 exercise(s,I.options(s).find(v=>v.id==='credit'))
 assert(I.effects(s).answered)
 const snapshot=copy(s)
 const o=I.options(s).find(v=>v.id.startsWith('back'))
 assert(o)
 exercise(s,o)
 assert(!I.options(s).some(v=>v.id.startsWith('back')))
 assert(I.effects(s).led===2)
 assert.match(I.ask(s,'alex'),/./)
 clock(s,720)
 I.carry(s)
 const memory=copy(s.career.teamMemory)
 assert(memory.staff.alex.trust>0)
 I.carry(s)
 assert.deepEqual(copy(s.career.teamMemory),memory)
 const follow=fresh(3,'lineup')
 follow.career=copy(s.career)
 I.init(follow)
 assert.equal(follow.story.team.staff.alex.trust,memory.staff.alex.trust)
 assert(!follow.story.team.calls.length)
 assert(!follow.story.team.claim)
 assert(!follow.story.read.length)
 snapshot.story.phase='pitch'
 assert(!I.act(snapshot,o.id))
 assert.equal(I.options(snapshot).length,0)
}
for(const rival of ['alex','joel']){
 const s=fresh(3)
 s.roster[rival]='driven'
 s.roster[rival==='alex'?'joel':'alex']='quiet'
 clock(s,600)
 assert.equal(I.effects(s).rivalKey,rival)
 assert(!I.effects(s).answered)
 s.story.read=[0,1]
 const o=I.options(s).find(o=>o.id==='credit')
 assert.equal(o.k,rival)
 exercise(s,o)
 assert(I.effects(s).answered)
}
// Matched teams competing for the same room. The PM can protect a
// checked proposal, but cannot override the specialist's source check.
let freed=0,blocked=0
for(let seed=1;seed<=50;seed++){
 const s=fresh(seed)
 clock(s,615)
 if(!s.story.team.hold)continue
 const natural=copy(s)
 const late=copy(s)
 clock(late,640)
 late.story.read=[0]
 assert(!I.options(late).some(o=>o.id.startsWith('back')))
 assert(!I.options(s).some(o=>o.id.startsWith('back')))
 s.story.read=[0]
 const opt=I.options(s).find(o=>o.id.startsWith('back'))
 if(!opt)continue
 exercise(s,opt)
 assert(!s.story.team.hold)
 clock(s,720);clock(natural,720)
 assert.equal(I.effects(natural).support,0)
 if(I.effects(s).support>0)freed++
 else blocked++
}
assert(freed>0)
console.log('Source-backed reservations finished',freed,'held after PM intervention',blocked)
async function plan(mode){
 let s
 // Find a real fork, right before the first reviewer decides.
 for(let seed=1;seed<=12;seed++){
   s=fresh(seed,'lineup')
   clock(s,570)
   if(s.story.team.bids.length===2)break
 }
 const previous=copy(s)
 const log=[]
 AI.ready=()=>true;AI.label=()=> 'Offline test'
 AI.plan=async req=>{
    log.push(req)
    assert(!JSON.stringify(req).includes('SECRET_'))
    for(const path of A.find(f=>f.id==='lineup').paths)assert(!JSON.stringify(req).includes(path.cause))
    if(mode==='roster')s.roster=Object.fromEntries(names.map(k=>[k,'quiet']))
    if(mode==='phase')s.story.phase='pitch'
    if(mode==='late')clock(s,720)
    if(mode==='failure')throw Error('Interrupted')
    return {action:mode==='invalid'?'grant-credit':req.schema.action.at(-1),via:'Offline test'}
 }
 await I.prepare(s,()=>true)
 assert.equal(log.length,1)
 if(mode==='good'){
   assert(s.story.team.plan)
   clock(s,575)
   const row=I.feed(s).find(m=>m.verb==='review')
   assert.equal(row.via,'Offline test')
   const expected=log[0].schema.action.at(-1)
   assert.equal(row.text.includes('cut the test'),expected==='narrow')
 }else assert(!s.story.team.plan)
 assert.equal(I.effects(s).led,0)
 assert.equal(previous.career.weeks,s.career.weeks)
}
;(async()=>{
 for(const mode of ['good','roster','phase','late','failure','invalid'])await plan(mode)
 console.log('Initiative passed · private checks, tradeoffs, staffing, no self-certification, sparse crews, time, role memory, optional model validation')
})().catch(e=>{console.error(e);process.exitCode=1})
