// Joshune runs on the shift clock. Exercise the shipped UI first, then isolate
// her staffing, confidentiality and employment decisions from case gameplay.
'use strict'
const assert=require('node:assert/strict')
const vm=require('node:vm')
const {start,state,storage}=require('./harness.cjs')
const copy=x=>JSON.parse(JSON.stringify(x))
const reset=()=>{for(const k in storage)delete storage[k]}
const privateText=/separate workspaces|retaliation concern|independent review desk|private check-in arranged|conduct case|private-4821/i
const noLeaks=x=>assert.doesNotMatch(JSON.stringify(x),privateText)
const outsideHR=s=>{const a=copy(s);delete a.people;return a}
function ui(){
 reset()
 const g=start(),c=g.click,ctx=g.ctx,P=vm.runInContext('People',ctx)
 const spoken=[]
 ctx.G.say=(...parts)=>spoken.push(parts)
 const field={value:''},find=ctx.document.getElementById
 ctx.document.getElementById=id=>id==='hr-text'?field:find(id)
 const ask=q=>{
  c('hr-open')
  assert.match(g.dialog.innerHTML,/id="hr-text"/)
  field.value=q+' <private-4821>'
  g.input({},field.value,'hr-text')
  c('hr-send')
  assert.equal(field.value,'')
  assert(!JSON.stringify(storage).includes('private-4821'))
  assert(!g.dialog.innerHTML.includes('private-4821'))
 }
 const wait=n=>{c('dismiss');assert(ctx.G.spend(n,'Review reports','Read the latest reports.'));ctx.G.render()}
 c('start')
 assert(state().company&&!state().story)
 assert.match(g.app.innerHTML,/data-a="hr-open"/)
 const before=state()
 c('hr-open')
 assert(g.dialog.open)
 assert.match(g.dialog.innerHTML,/Joshune Substach/)
 assert(state().people.opened)
 ask('Can we hire more engineers?')
 assert.match(g.dialog.innerHTML,/data-a="hr-request"/)
 ask('Fire Joel for delivery mistakes')
 assert.match(g.dialog.innerHTML,/Joel Clervant/)
 assert.doesNotMatch(g.dialog.innerHTML,/Eli Park/)
 ask('Am I being fired?')
 assert.match(g.dialog.innerHTML,/performance plan/)
 assert.equal(spoken.length,0)
 c('hr-listen')
 assert.equal(spoken.at(-1)[0],'joshune')
 assert(!spoken.at(-1)[1].includes('private-4821'))
 assert(g.dialog.open)
 ask('I feel unsafe. Will I be fired for reporting sexual harassment?')
 assert.match(g.dialog.innerHTML,/data-id="external"/)
 assert.equal(state().people.files.length,0)
 c('hr-show','support')
 assert.match(g.dialog.innerHTML,/No report filed/)
 c('hr-file','check')
 assert(state().people.check)
 assert.equal(state().people.files.length,0)
 for(const option of ['conduct','urgent','external','retaliation']){
  c('hr-show','conduct');c('hr-file',option)
 }
 const filed=state(),report=filed.people.files[0]
 assert.equal(filed.people.files.length,1)
 assert(report.external&&report.separate)
 assert.deepEqual(outsideHR(filed),outsideHR(before))
 c('hr-show','conflict');c('hr-file','conflict');c('hr-file','conflict')
 assert.equal(state().people.files.length,2)
 assert.deepEqual(outsideHR(state()),outsideHR(before))
 c('dismiss')
 noLeaks(g.app.innerHTML)
 c('work-ai')
 assert.match(g.dialog.innerHTML,/work assistant/i)
 noLeaks(g.dialog.innerHTML)
 const company=vm.runInContext('Company',ctx)
 for(const k of Object.keys(company.cast))noLeaks(company.context(state(),k))
 wait(5)
 assert.equal(state().people.files[0].step,1)
 assert(!state().people.files[0].done)
 c('hr-open')
 assert.match(g.dialog.innerHTML,/independent review desk/)
 assert.equal(state().people.unread,0)
 wait(30)
 assert(state().people.files.every(f=>f.done))
 assert(state().people.unread>0)
 assert.deepEqual(state().career,before.career)
 noLeaks(outsideHR(state()))
 noLeaks(g.app.innerHTML)
 c('hr-open');c('hr-show','performance')
 assert.match(g.dialog.innerHTML,/Luz Medina/)
 c('hr-person','luz');c('hr-performance','remove')
 c('hr-show','staff');c('hr-request','hire-1')
 wait(15)
 assert.equal(state().people.files.at(-1).step,1)
 const pending=state()
 const reload=start()
 reload.click('start')
 assert.deepEqual(state().people,pending.people)
 assert(reload.ctx.G.spend(20,'Walk','Walk to the venue.'))
 reload.ctx.G.render()
 const h=state().people
 assert(h.plans.luz&&!h.departed.length)
 assert(!h.hire&&!h.cost)
 assert.equal(h.t,70)
 noLeaks(reload.app.innerHTML)
 assert(P.active(state()))
 return before
}
// Two career weeks through the visible assignment controls. Compare against
// an identical shift with no report, including the public work sample.
function campaign(report){
 reset()
 const g=start(),c=g.click,Story=vm.runInContext('Story',g.ctx)
 vm.runInContext('Math.random=()=>0.8',g.ctx)
 c('mix-start')
 const results=[]
 for(let week=1;week<=2;week++){
  const morning=state()
  assert(morning.story&&morning.people.week===week)
  if(week===2)assert.equal(morning.people.mail.some(m=>m.kind==='sensitive'),report)
  if(report){
   c('hr-open');c('hr-show','conduct');c('hr-file','external');c('dismiss')
   assert.equal(state().min,morning.min)
  }
  c('story-read','0');c('story-read','1')
  c('hr-open');c('hr-show','staff');c('hr-request','hire-0');c('dismiss')
  c('story-read','2')
  const s=state(),x=s.story
  assert.equal(x.extra,1)
  assert.equal(s.people.cost||0,week===1?0:240)
  assert.equal(!!s.people.hire,week===2)
  const choose=(key,correct)=>c('story-pick',key+'-'+x.order[key].indexOf(correct))
  c('story-tab','brief')
  for(const k of ['cause','move','metric'])choose(k,x.cause)
  c('story-submit')
  assert(state().people.settled)
  c('hr-open')
  assert.doesNotMatch(g.dialog.innerHTML,/data-a="hr-request"/)
  c('dismiss')
  choose('scope',x.scope);c('story-authorize')
  choose('friday',0);c('story-finish')
  const done=state(),r=done.careerResult,sample=Story.sample(done)
  assert(done.story.result.goal)
  assert.equal(r.finance.closing,morning.career.reserve+done.story.result.net)
  assert.equal(r.rivalKey,done.story.team.rivalKey||'alex')
  noLeaks([sample,done.story.team,g.app.innerHTML])
  results.push({r,sample,team:done.story.team})
  c('restart');c('confirmRestart')
 }
 assert.equal(state().people.hire,'Mina Patel · test engineer')
 assert(!state().people.cost)
 return results
}
assert.deepEqual(campaign(false),campaign(true))
const checkout=ui()
reset()
const isolated=start(),[P,C,Company,AI]=vm.runInContext('[People,Career,Company,AI]',isolated.ctx)
isolated.ctx.G.save=()=>{}
isolated.ctx.G.modal=()=>{}
function shift({seed=12,id='renewal',weeks=0,reserve=6200,pip=false,old=null,small=false,reads=0}={}){
 const s={phase:'play',player:'Gianni',started:true,min:550,mix:true,ev:{},story:{id,phase:'investigate',seed,read:[]}}
 if(old){C.inherit(old,s);P.restart(old,s)}
 if(small)s.roster=Object.fromEntries(Object.keys(Company.cast).slice(0,8).map(k=>[k,'quiet']))
 C.init(s)
 if(!old)Object.assign(s.career,{weeks,reserve,pip})
 s.story.read=['first','second'].slice(0,reads)
 P.init(s)
 return s
}
const step=(s,t)=>{s.min=t+550;P.tick(s)}
function end(s,critical=false){
 P.close(s)
 s.phase='done'
 const r=C.mission(s,{title:'The season review',id:s.story.id,net:100-(s.people.cost||0),ready:critical?2:6,
    goal:!critical,healed:!critical,led:2,critical,missing:[],reason:critical?'Unverified promise.':'The trial held.',seed:s.story.seed})
 const saved=JSON.stringify(s)
 P.close(s);P.tick(s,720)
 assert.equal(JSON.stringify(s),saved)
 return r
}
function confidential(){
 for(const critical of [true,false])for(const pip of [true,false]){
  const clean=shift({pip}),reported=copy(clean)
  for(const id of ['check','conduct','external','urgent','retaliation','conflict']){
   P.act(reported,'file',id)
   assert.deepEqual(outsideHR(reported),outsideHR(clean))
  }
  for(const t of [5,20,50,95,115,140,170]){
   step(clean,t);step(reported,t)
   assert.deepEqual(outsideHR(reported),outsideHR(clean))
   assert.deepEqual(copy(reported.people.rounds),copy(clean.people.rounds))
  }
  assert.deepEqual(copy(end(clean,critical)),copy(end(reported,critical)))
  const a=copy(reported.career),b=copy(clean.career)
  assert(a.peopleMemory.check&&!b.peopleMemory.check)
  delete a.peopleMemory.check;delete b.peopleMemory.check
  assert.deepEqual(a,b)
  noLeaks([C.card(reported),C.profile(reported),C.lines(reported),reported.career])
  const old=copy(reported)
  const follow=shift({old})
  if(old.careerResult.ended)assert(!follow.people.mail.some(x=>x.kind==='sensitive'))
  else assert(follow.people.mail.some(x=>x.kind==='sensitive'))
  assert.equal(follow.people.files.length,0)
 }
 const s=shift()
 for(let n=0;n<60;n++){
  P.act(s,'file','urgent');P.act(s,'file','retaliation')
 }
 assert.equal(s.people.files.length,1)
 assert(s.people.mail.length<=26)
 step(s,170)
 P.act(s,'file','external')
 end(s)
 assert(s.people.files.every(f=>f.done))
 assert(s.people.unread<=9)
}
function performance(){
 for(const seed of [12,13]){
  const a=shift({seed})
  const recommend=(s,k,action='remove')=>{P.act(s,'person',k);P.act(s,'performance',action)}
  for(const k of ['luz','eli','javi','sofia']){recommend(a,k);recommend(a,k)}
  assert.equal(a.people.files.length,4)
  step(a,15)
  assert(a.people.files.every(f=>f.step===1&&!f.done))
  assert(!a.people.departed.length)
  step(a,35)
  assert(a.people.files.every(f=>f.done))
  assert(!a.people.departed.length)
  assert.deepEqual(Object.keys(a.people.plans).sort(),['eli','luz'])
  assert.match(P.view(a),/outside your reporting line/)
  end(a)
  const b=shift({old:a,seed:seed+1})
  const original=copy(b.career.peopleMemory)
  const missed=['luz','eli'].find(k=>b.people.plans[k].missed)
  const passed=['luz','eli'].find(k=>!b.people.plans[k].missed)
  assert(missed&&passed)
  // Leaving the issue alone closes both retests with a retention decision.
  // A historical miss cannot later be used as grounds for termination.
  const idle=copy(b)
  end(idle)
  assert.equal(idle.people.departed.length,0)
  assert.equal(Object.keys(idle.people.plans).length,0)
  assert.equal(idle.people.mail.filter(m=>m.text.includes('fresh evidence')).length,2)
  const expired=shift({old:idle})
  recommend(expired,missed);step(expired,35)
  assert(!expired.people.departed.length)
  assert.equal(expired.people.plans[missed].week,expired.people.week)
  const coach=copy(b)
  recommend(coach,missed,'coach');step(coach,35)
  assert.equal(coach.people.departed.length,0)
  for(const k of ['luz','eli','javi'])recommend(b,k)
  step(b,35)
  assert.deepEqual(copy(b.people.departed),[missed])
  assert(!b.people.plans[passed]&&!b.people.plans[missed])
  assert.match(P.view(b),/met the written standard/)
  assert.match(P.view(b),/approved ending/)
  assert.deepEqual(copy(b.career.peopleMemory),original)
  const retry=copy(b)
  P.close(retry)
  retry.story.phase='pitch'
  const replay=shift({old:copy(retry)})
  assert.deepEqual(copy(replay.career.peopleMemory),original)
  assert(!replay.people.departed.length)
  end(b)
  const d=shift({old:b})
  recommend(d,missed)
  assert.equal(d.people.files.length,0)
  P.act(d,'show','performance')
  assert.match(P.view(d),/Employment ended/)
  assert(!P.view(d).includes('data-id="'+missed+'"'))
 }
}
function hiring(){
 let offers=0
 for(const reserve of [2700,4499,4500,6200])for(const weeks of [0,1])
 for(const reads of [0,1,2])for(const kind of ['loan','hire'])for(let i=0;i<3;i++){
  const s=shift({reserve,weeks,reads}),h=s.people
  for(const id of ['bad','hire-3','loan--1','hire-01','hire-1-2'])P.act(s,'request',id)
  assert(!h.request)
  P.act(s,'request',kind+'-'+i)
  const req=copy(h.request)
  P.act(s,'request','loan-0')
  assert.deepEqual(copy(h.request),req)
  step(s,10);assert(!h.hire&&!h.cost&&!h.capacity)
  step(s,15)
  const approved=kind==='hire'&&weeks>0&&reserve>=4500&&reads===2
  assert.equal(!!h.hire,approved)
  assert.equal(h.cost||0,approved?240:0)
  assert.equal(s.story.extra,Number(reads===2))
  assert.equal(h.capacity,s.story.extra)
  assert.equal(h.request.waiting,reads<2)
  assert.equal(s.career.reserve,reserve)
  assert.equal(s.career.rep,50)
  if(approved){
   offers++
   assert(h.hire.startsWith(['Mina Patel','Dani Cruz','Iris Lee'][i]))
  }
  P.act(s,'request','hire-1')
  assert.equal(h.request.unit,req.unit)
  end(s)
  assert(h.request.done&&!h.request.waiting)
  assert.equal(s.career.reserve,reserve+100-(approved?240:0))
  const n=shift({old:s,reads:2})
  assert.equal(n.people.hire,h.hire)
  assert.equal(n.story.extra,Number(approved))
  assert(!n.people.cost)
  if(approved){
   P.act(n,'request','hire-1');P.act(n,'request','loan-2')
   assert(!n.people.request)
   end(n)
   assert.equal(n.career.reserve,s.career.reserve+100)
  }
 }
 assert.equal(offers,6)
 // An unanswered request stays live until the evidence actually appears.
 for(const t of [15,70,170]){
  const s=shift({weeks:1,reads:1})
  P.act(s,'request','hire-2')
  step(s,t)
  assert(s.people.request.waiting)
  s.story.read.push('second');P.tick(s)
  assert(s.people.request.done&&s.people.hire)
  assert.equal(s.people.cost,240)
 }
 const late=shift({weeks:1,reads:2})
 step(late,170);P.act(late,'request','hire-0')
 assert(late.people.hire&&late.people.request.done)
 // No unpaid hires from restarting between the deadline and Friday.
 const pending=copy(late)
 P.close(pending);pending.story.phase='pitch'
 assert(pending.career.peopleMemory.hire)
 const retry=shift({old:copy(pending)})
 assert(!retry.career.peopleMemory&&!retry.people.hire&&!retry.people.cost)
 assert(!retry.story.extra)
 assert.equal(retry.career.reserve,6200)
 end(late)
 assert.equal(shift({old:late}).people.hire,late.people.hire)
 // Same benefit on the legacy checkout desk, capped by the review pool.
 const classic=copy(checkout)
 classic.ev={ledger:true,test:true}
 const base=Company.effects(classic).recovery
 P.act(classic,'request','loan-0');step(classic,15)
 assert.equal(classic.company.hrSupport,1)
 assert.equal(Company.effects(classic).recovery,Math.min(base+1,3))
}
function autonomy(){
 for(const options of [{},{small:true},{pip:true},{reserve:2700},{id:'shuttle'},{small:true,id:'access',pip:true,reserve:2600}]){
  const a=shift(options),b=copy(a)
  for(let t=5;t<=170;t+=5)step(a,t)
  step(b,170)
  assert.deepEqual(copy(a.people),copy(b.people))
  const h=a.people
  assert(!h.opened&&h.unread>0)
  assert.equal(h.rounds.length,3)
  assert.equal(new Set(h.rounds).size,3)
  const first=options.pip?'recovery':options.small?'gap':options.reserve?'cost':options.id?'venue':''
  if(first)assert.equal(h.rounds[0],first)
  else assert(['pool','coach'].includes(h.rounds[0]))
  assert.equal(h.capacity,Number(!!options.small))
  assert.equal(a.story.extra,h.capacity)
  if(options.pip)assert(h.mail.some(m=>m.text.includes('55 minutes')))
  const settled=copy(h)
  P.tick(a,580);P.tick(a,720)
  assert.deepEqual(copy(h),settled)
 }
 for(const blocked of [{quick:true},{retry:true},{started:false},{career:null}]){
  const s=Object.assign(shift(),blocked);delete s.people
  P.init(s);P.tick(s,720);P.act(s,'request','hire-0');P.close(s)
  assert(!s.people)
  assert(!P.badge(s))
 }
 for(const flag of ['done','presentation']){
  const s=shift({weeks:1,reads:2})
  if(flag==='done')end(s)
  else s.story.phase='decision'
  P.act(s,'request','hire-0');P.act(s,'file','conduct')
  assert(!s.people.request&&!s.people.files.length)
  P.act(s,'show','care')
  assert.match(P.view(s),/Confidential support/)
 }
}
async function provider(){
 AI.ready=()=>true
 AI.label=()=>'HR fixture'
 const calls=[],tick=()=>new Promise(resolve=>setImmediate(resolve))
 AI.plan=opts=>new Promise((resolve,reject)=>calls.push({opts,resolve,reject}))
 const baseline=shift(),a=copy(baseline)
 P.act(a,'file','urgent')
 P.act(a,'file','external')
 a.people.mail[0].text='private-4821'
 a.notes='private-4821'
 P.prepare(a,()=>true);P.prepare(a,()=>true)
 assert.equal(calls.length,1)
 P.prepare(baseline,()=>true)
 assert.equal(calls.length,2)
 const prompt=calls[0].opts
 noLeaks(prompt)
 assert.deepEqual(prompt,calls[1].opts)
 assert.deepEqual(Object.keys(prompt.input).sort(),['choices','recordsChecked','staffOnDuty'])
 assert(prompt.schema.action.includes('coach'))
 calls[0].resolve({action:'coach',via:AI.label()})
 calls[1].resolve({action:'remove',via:AI.label()})
 await tick()
 assert.equal(a.people.agenda,'coach')
 assert(!baseline.people.agenda)
 step(a,20);assert.equal(a.people.rounds[0],'coach')
 assert(!a.people.agenda)
 for(const mode of ['stale','providerChanged','late','offline','finished']){
  const s=shift()
  P.prepare(s,()=>mode!=='stale')
  const call=calls.at(-1)
  if(mode==='late')step(s,20)
  if(mode==='finished')end(s)
  if(mode==='offline')call.reject(Error('Synthetic disconnect'))
  else call.resolve({action:'coach',via:mode==='providerChanged'?'Other':AI.label()})
  await tick()
  assert(!s.people.agenda)
  if(mode==='offline'){step(s,20);assert.equal(s.people.rounds.length,1)}
 }
 const n=calls.length
 P.prepare(shift({pip:true}),()=>true)
 assert.equal(calls.length,n,'Mandatory recovery review cannot be displaced by AI')
}
confidential()
performance()
hiring()
autonomy()
provider().then(()=>console.log('People office passed. Private intake, career parity, 144 staffing combinations, retention, discharge, independent shifts and model isolation.')).catch(err=>{console.error(err);process.exitCode=1})
