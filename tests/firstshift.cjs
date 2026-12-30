// Regression tests from the two first-time playthroughs.
'use strict'
const {state,start,storage}=require('./harness.cjs')
const {handoff}=require('./mirage.cjs')
const {reset}=require('./career.cjs')
const vm=require('node:vm'),assert=require('node:assert/strict')
function open(draw=.19,team=true){
 reset()
 const g=start(draw)
 vm.runInContext('Math.random=()=>.342',g.ctx)
 const c=g.click
 if(!team){
   c('cast')
   for(let i=0;i<12;i++)c('roster-count','less')
   c('cast-exit')
 }
 c('start')
 return g
}
for(const draw of [.15,.85]){
 const g=open(draw),c=g.click
 const [C,A]=vm.runInContext('[Company,Agents]',g.ctx)
 c('nav','office')
 assert.match(g.app.innerHTML,/Promotion evidence · 0\/8/)
 c('go','incident');c('incident-pay');c('incident-open','bank');c('incident-open','wallet')
 assert.match(g.app.innerHTML,/refund/i)
 assert(!state().ev.test)
 assert.match(C.edge(state()),/Resume checkout &amp; refund|Resume checkout & refund/)
 c('go','trace'); c('trace-open','funnel');c('trace-open','ledger');c('trace-open','model')
 assert(!g.dialog.open,'analytics results should stay readable')
 assert.match(g.app.innerHTML,/Camila needs a reply/)
 assert.match(g.app.innerHTML,/One relief shift/)
 assert.match(g.app.innerHTML,/Paid orders/)
 c('contact','camila')
 assert(!g.dialog.open)
 g.input({contact:'camila'},'Check the original order in the bank. Do not ask for a retry.','cc-ask')
 c('chat-send','camila')
 assert.equal(state().alerts[0].state,'waiting','a chat draft must not silently complete a request')
 const request=state().alerts[0],key=request.k+':'+request.time+':'+request.due
 c('dir-pick',key+'|verify');c('dir-confirm',key)
 assert.equal(state().alerts[0].state,'answered')
 assert(!g.dialog.open,'a staffing alert should not cover the response')
 c('nav','hub');assert.match(g.dialog.innerHTML,/One relief shift/)
 c('career-pick','cover');c('career-ally','camila')
 assert(!g.dialog.open,'a sponsor confirmation should not be replaced by an incoming call')
 assert.equal(state().alerts[1].k,'marcus')
 c('go','incident')
 if(draw<.5)c('incident-compare')
 c('incident-refund')
 assert(state().ev.test)
 assert(!C.edge(state()).includes('Resume checkout'))
 assert(!C.missing(state()).some(x=>x.includes('test purchase')))
 assert(g.app.innerHTML.includes(C.scenario(state())[3]))
 const at=state().min
 c('incident-refund')
 assert.equal(state().min,at)
}
for(const on of [true,false]){
 const g=open(.12,on),c=g.click
 const [A,D]=vm.runInContext('[Agents,Dispatch]',g.ctx)
 const initial=state(),file=initial.company.dispatch
 const who=['camila','val','vanessa','alex','camila','joel'][file.family]
 const original=A.recall(initial,who,'Can you give me a Mirage case update?')
 assert(original.includes(file.ref))
 assert(!original.includes('{n}'))
 assert(!original.includes('I took'))
 handoff(g)
 const s=state(),job=s.company.followup
 assert.equal(job.cover,!on)
 assert.equal(D.won(s),true)
 const assigned=A.recall(s,job.owner,'What happened with '+file.ref+'?')
 if(on)assert(assigned.includes('I took '+file.ref))
 else {
   assert(!assigned.includes('I took'))
   assert.match(g.dialog.innerHTML,/on-call desk/)
   assert.match(A.recall(s,who,'Mirage file status'),/on-call desk/)
 }
 assert.match(A.recall(s,'sofia','Mirage file status'),/don’t have that file/)
 assert(!A.recall(s,'sofia','Any news about Nina?'))
 const linked=structuredClone(initial)
 linked.ev[job.source]={title:'Matched'}
 storage['launchcity.local.l1.ai2']=JSON.stringify(linked)
 const free=start();free.click('start');handoff(free,{miss:true})
 assert.equal(state().min,initial.min)
 assert(!D.won(state()))
 assert.match(A.recall(state(),who,'Mirage file status'),/flagged it for correction/)
}
console.log('First shift passed · no chained interruptions, visible deadlines, both refunds, role-limited recall, on-call coverage and no double charge for an existing source.')
{
 const g=open(),c=g.click
 const C=vm.runInContext('Company',g.ctx)
 const sample=state()
 sample.career.rank=3
 const expected=['lead two decisions','use Independent mode','win both visits']
 for(const check of expected){
   assert(C.missing(sample).includes(check))
   assert(C.edge(sample).includes(check))
 }
 c('nav','plan')
 for(const task of ['pay','pilot','care'])c('sprint-item',task)
 assert.match(g.app.innerHTML,/sp-conditions/)
 assert(g.app.innerHTML.includes(C.scenario(sample)[3]))
 assert(!g.app.innerHTML.includes('if approved,'))
 c('go','trace');c('trace-open','ledger');c('nav','plan')
 assert.match(g.app.innerHTML,/if approved, .*min without the pilot/)
 const s=state(),api=g.ctx.Plan.sceneAPI
 const withList=api.impact({...s,plan:{...s.plan,handoff:'clarify'}})
 assert(g.app.innerHTML.includes(withList.wait+' min if approved'))
 assert.notEqual(s.plan.handoff,'clarify')
}
