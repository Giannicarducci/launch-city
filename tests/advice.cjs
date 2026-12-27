'use strict'
const vm=require('node:vm'),assert=require('node:assert/strict')
const {start,state,storage}=require('./harness.cjs')
const clear=()=>{for(const key in storage)delete storage[key]}
const critical=s=>JSON.stringify([s.min,s.ev,s.plan,s.vip,s.alerts,s.career,s.company,s.log,s.relations,s.crisis,s.independent])
const keys=['camila','val','alex','jules','vanessa','daniel','marcus','javi','cesarino','christina','joel','sofia']
let pairs=0
for(const independent of [true,false]){
 clear()
 const g=start(),c=g.click
 if(independent)c('independent')
 c('start')
 const [C,P]=vm.runInContext('[Coach,PMVoices]',g.ctx)
 assert.equal(!!state().independent,independent)
 assert.match(g.app.innerHTML,/Ask for advice from coworkers or Rae/)
 const initial=critical(state())
 c('coach')
 assert.match(g.dialog.innerHTML,/Ask a coworker/)
 assert.match(g.dialog.innerHTML,/mentorAsk/)
 c('advice','team')
 assert.equal((g.dialog.innerHTML.match(/class="pm-person"/g)||[]).length,12)
 c('advice','javi')
 assert.match(g.dialog.innerHTML,/Javi Doraz/)
 c('advice','javi|team')
 assert.equal((g.dialog.innerHTML.match(/class="pm-person"/g)||[]).length,11)
 c('advice','javi|camila')
 assert.match(g.dialog.innerHTML,/Weigh both views/)
 assert.match(g.dialog.innerHTML,/Practice saying it/)
 assert.equal(critical(state()),initial)
 c('coach')
 g.input({},'Who should I ask?','mentorAsk');c('mentor-send')
 assert.match(state().coaching.at(-1).answer,/Cesarino/)
 assert.equal(critical(state()),initial)
 c('dismiss')
 const all=new Set()
 for(const [phase,page,label] of [['play','incident','investigate'],['play','plan','decide'],['defense','plan','deliver'],['friday','plan','deliver'],['done','plan','review']]){
   const s={...state(),phase,page}
   const saved=JSON.stringify(s)
   assert.equal(C.stage(s),label)
   for(const k of keys){
    const v=P.get(s,k,label)
    if(phase!=='defense')all.add(v.advice)
    assert(['advice','ask','tradeoff','principle'].every(field=>v[field].length>8))
    const html=C.view(s,k)
    assert(!html.includes('undefined'))
    if(phase!=='done')assert.equal(html,C.view({...s,variant:1-s.variant},k),'unearned case details')
    for(const j of keys.filter(j=>k!==j)){
      const h=C.view(s,k+'|'+j)
      assert.equal((h.match(/class="pm-view"/g)||[]).length,2)
      assert.match(h,/Weigh both views/)
      pairs++
    }
   }
   assert.equal(JSON.stringify(s),saved)
 }
 assert.equal(all.size,48)
 assert.match(C.view({...state(),roster:{javi:'quiet'}},'javi'),/Playbook notes/)
 assert.doesNotMatch(C.view(state(),'constructor|__proto__'),/undefined/)
 assert.notEqual(C.view({...state(),ev:{tech:{title:'Device'}}},'daniel'),C.view(state(),'daniel'))
 for(const msg of ['Any advice?','Can you help me?','What should I ask next?','How would you handle this?'])assert(C.requested(msg))
 for(const msg of ['What would you do? Promise VIP in 2 weeks','I need help with that order','Do we have a confirmed date?','Show me the bank record','Can you help me book a meeting?'])assert(!C.requested(msg))
 for(const k of keys){
   const peer=['javi','cesarino','christina','joel','jules','alex'].includes(k)
   c(peer?'office-'+k:'call',k)
   assert.match((peer?g.dialog:g.app).innerHTML,/Ask for advice/)
   const prior=critical(state())
   g.input(peer?{}:{contact:k},'What would you do?',peer?'oc-question':'cc-ask')
   c(peer?'office-ask':'chat-send',k)
   assert.match(g.dialog.innerHTML,/What could go wrong/)
   assert.match(g.dialog.innerHTML,new RegExp(k,'i'))
   assert.equal(critical(state()),prior,k)
   c('dismiss')
 }
 c('agents-open');c('agents-person','javi')
 assert.match(g.app.innerHTML,/data-a="advice" data-id="javi"/)
 c('agents-watch');c('coach');c('dismiss');c('agents-board')
 assert.match(g.app.innerHTML,/Let them work/)
 assert.equal(state().min,550)
}
clear()
{
 const {click:c,dialog,app}=start()
 c('quick-start','0')
 c('coach');assert.match(dialog.innerHTML,/forward/);c('dismiss')
 c('live-date','hold');c('live-send','handoff')
 c('live-source','ledger');c('live-send','reply');c('plan-finish')
 c('coach');assert.match(dialog.innerHTML,/stop rule/);c('dismiss')
 c('live-release','pause');c('live-crew','support');c('live-send','friday')
 c('ending-tab','review');assert.match(app.innerHTML,/Ask for advice/)
 c('coach');c('advice','camila|val');assert.match(dialog.innerHTML,/Learn from Friday/)
 assert.equal(storage['launchcity.local.l1.ai2'],undefined)
}
// Paired end-to-end shifts also catch indirect penalties via the director,
 // work quality, teammate behavior, review, or promotion requirements.
const {play}=require('./career.cjs')
for(const ladder of [false,true]){
 const runs=[false,true].map(withAdvice=>{
   clear()
   const {g}=play({fresh:true,fixed:true,field:true,ladder,withAdvice})
   const s=state()
   assert.equal(s.coaching?.length||0,withAdvice?4:0)
   return JSON.stringify([s.career,s.careerResult,s.weekHandoff,g.ctx.Plan.report(s).scores,s.company.network])
 })
 assert.equal(runs[0],runs[1],'guidance changed an outcome')
}
console.log('Advice passed · 48 prompts, '+pairs+' ordered comparisons, two modes, every contact, practice, written questions, confidentiality and no grading or time changes.')
