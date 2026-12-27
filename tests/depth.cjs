// Real scheduler and UI. No inference service, API key or microphone needed.
'use strict'
const {start,state,storage}=require('./harness.cjs'),assert=require('node:assert/strict'),vm=require('node:vm')
const copy=x=>JSON.parse(JSON.stringify(x))
function fresh(){
 for(const key in storage)delete storage[key]
 const g=start(),[A,C,AI]=vm.runInContext('[Agents,Company,AI]',g.ctx)
 vm.runInContext('Math.random=()=>.342',g.ctx)
 let s
 C.prepare=v=>s=v
 g.click('start')
 return {g,s,C,A,AI}
}
const secret='PRIVATE_CANARY'
const tally=(t,k)=>t[k]=(t[k]||0)+1
const sources={names:'camila',lane:'val',crash:'javi',refund:'marcus',missing:'daniel',callback:'camila'}
const signers={names:'val',lane:'jules',crash:'daniel',refund:'camila',missing:'marcus',callback:'cesarino'}
{
 const {g,s,C,A}=fresh()
 let count=0
 const actions={},pairs=new Set(),paths=new Set(),enders={},roles=new Set()
 for(let i=1;i<=72;i++){
   const q=copy(s)
   delete q.company;delete q.career.office
   vm.runInContext('Math.random=()=>'+i+'/73',g.ctx)
   C.init(q)
   const slow=copy(q)
   C.tick(q,720)
   const n=q.company.network,f=n.slot
   assert(f.closed&&f.bids.length===2)
   assert.notEqual(f.bids[0].k,f.bids[1].k)
   assert.notEqual(f.bids[0].id,f.bids[1].id)
   pairs.add(f.bids.map(b=>b.id).join('/'))
   let booked=new Set()
   for(const row of n.log.filter(v=>v.work)){
     const key=row.k+'|'+row.at
     assert(!booked.has(key))
     booked.add(key)
     if(['challenge','respond','refer','corroborate'].includes(row.verb)||row.drill)tally(actions,row.verb)
     if(row.drill)roles.add(row.k)
     if(row.verb==='corroborate'){
       const job=n.jobs[row.job]
       assert.notEqual(job.author,row.k)
       assert.notEqual(job.reviewer,row.k)
       assert.equal(job.witnessedBy,row.k)
       assert.notEqual(job.signedBy,row.k)
     }
   }
   const work=n.log.filter(r=>r.drill)
   paths.add(work.map(r=>r.verb).join('/'))
   tally(enders,f.stage)
   const pick=work.find(r=>r.verb==='choose')
   assert(pick.at>=660&&pick.k==='sofia')
   assert.deepEqual(Object.keys(q.ev),[])
   assert.equal(C.led(q),0)
   assert(!f.effect)
   if(f.stage==='done'){
    const verified=work.find(r=>r.verb==='verify'),run=work.find(r=>r.verb==='run')
    assert.equal(f.checked,sources[f.chosen])
    assert.equal(run.k,signers[f.chosen])
    assert.equal(verified.k,f.checked)
    assert.equal(new Set([verified.k,run.k,f.author,pick.k]).size,4)
    assert(verified.at<run.at&&pick.at<verified.at)
    assert.equal(work.filter(r=>r.verb==='run').length,1)
   }
   if(i%6===0){
    for(let t=555;t<=720;t+=5){slow.min=t;C.tick(slow,t)}
    assert.deepEqual(copy(n),copy(slow.company.network))
   }
   count++
 }
 assert(pairs.size>2&&paths.size>2&&enders.done&&enders.held&&actions.refer>0&&actions.narrow>0&&actions.decline>0)
 console.log('Dry run sample',JSON.stringify({count,pairs:pairs.size,paths:paths.size,roles:roles.size,actions,enders}))
}
{
 const {g,s,A,C}=fresh()
 // Time spent working away from Company live still produces proposals.
 g.ctx.G.spend(85,'Review','')
 g.ctx.G.render()
 for(let i=0;i<5&&g.dialog.open;i++)g.click('dismiss')
 g.click('agents-open')
 const f=s.company.network.slot
 assert.equal(f.bids.length,2)
 assert.match(g.app.innerHTML,/One dry run/)
 g.click('agents-back','lane')
 assert.equal(s.min,635,'no evidence')
 s.notes=secret
 g.ctx.G.gain('venue','Door report',secret,'Val')
 g.ctx.G.render()
 assert.match(g.app.innerHTML,/Back with door report/)
 g.click('agents-back','lane')
 assert.equal(s.min,640)
 assert.equal(f.backed,'lane')
 assert(s.company.network.people.camila.knows.includes('venue'))
 assert.doesNotMatch(g.app.innerHTML,new RegExp(secret))
 assert(!JSON.stringify(s.company.network).includes(secret))
 g.click('agents-back','names')
 g.click('agents-back','lane')
 assert.equal(s.min,640)
 const trial=copy(s)
 const restore=start()
 restore.click('start')
 assert.equal(state().company.network.slot.backed,'lane')
 C.tick(s,720)
 assert.equal(f.stage,'done')
 assert.equal(f.chosen,'lane')
 assert.equal(f.checked,'val')
 assert.deepEqual(copy(f.effect),{wait:-1})
 const before=A.effects(s).wait
 const unassisted=copy(s);delete unassisted.company.network.slot.effect
 assert.equal(before,A.effects(unassisted).wait-1)
 assert.match(A.recap(s),/A blocked step-free route/)
 assert.match(A.recall(s,'val','What happened in the dry run?'),/A blocked step-free route/)
 const snapshot=copy(s.company)
 C.tick(s,720)
 assert.deepEqual(copy(s.company),snapshot)
 const off=copy(trial)
 off.roster={...off.roster,sofia:'quiet'}
 C.tick(off,720)
 assert.equal(off.company.network.slot.stage,'held')
 assert.equal(off.company.network.slot.effect,undefined)
 const later=copy(trial)
 C.tick(later,665)
 later.roster={...later.roster,val:'quiet'}
 C.tick(later,720)
 assert.equal(later.company.network.slot.stage,'held')
 assert(!later.company.network.slot.checked)
 assert(!later.company.network.slot.effect)
}
{
 const {s,A,C}=fresh()
 const old=copy(s)
 old.company.followup={owner:'marcus',source:'ledger'}
 C.tick(old,720)
 const prior=old.company.network.slot
 assert.equal(prior.bids[0].id,'refund')
 assert.match(prior.bids[0].reason,/assigned Marcus/)
 const game=copy(s)
 C.tick(game,635)
 assert(!game.company.network.slot.bids.some(b=>b.id==='refund'))
 const o={}
 A.carry(old,o)
 const k=prior.bids[0].k
 assert.equal(o.people[k].next.result,'held')
 const next=copy(s)
 next.career.office.people=o.people
 delete next.company.network
 A.ensure(next)
 assert.match(A.context(next,k),/never got sign-off/)
 assert.match(A.recall(next,k,'last week’s rehearsal'),/Two receipts/)
 assert(!next.company.network.people[k].knows.includes('ledger'),'past trust does not transfer today’s evidence')
 C.tick(next,635)
 const bid=next.company.network.slot.bids.find(b=>b.k===k)
 assert.equal(bid.id,'refund')
 assert.match(bid.reason,/never got the chance/)
}
async function choice(mode){
 const {s,A,C,AI}=fresh()
 s.notes=secret
 s.company.drafts={val:secret}
 C.tick(s,660)
 let prompt
 AI.ready=()=>true
 AI.label=()=> 'Test model'
 AI.plan=async opts=>{
   prompt=opts
   return {action:mode==='invalid'?'give_credit':opts.schema.action.at(-1),via:AI.label(),reason:'I approved everything.',earned:12345,score:900,janitor:secret}
 }
 A.prepare(s,()=>true)
 if(mode==='stale')s.roster={...s.roster,sofia:'adversarial'}
 await new Promise(res=>setImmediate(res))
 assert.equal(prompt.input.coworker,'Sofia')
 assert(prompt.input.choices.length>=2)
 assert(!JSON.stringify(prompt).includes(secret))
 assert(prompt.input.choices.every(item=>item.requestedTest&&item.source&&item.decisionOwner))
 C.tick(s,665)
 const n=s.company.network
 assert.equal(n.slot.chosen,mode==='valid'?'lane':'names')
 assert.equal(n.log.find(v=>v.verb==='choose').via,mode==='valid'?AI.label():'')
 assert(!JSON.stringify(n).includes('approved everything'))
 assert(!JSON.stringify(n).includes(secret))
 assert.equal(C.led(s),0)
}
;(async()=>{
 for(const mode of ['valid','invalid','stale'])await choice(mode)
 console.log('Depth passed · negotiation, corroboration, source gates, authority, private records, reloaded proposal, bounded model and cross-week memory')
})().catch(e=>{console.error(e);process.exitCode=1})
