// Complete shifts through the live event handlers. Nothing here edits a save to win.
const {start,state,storage}=require('./harness.cjs')
const assert=require('node:assert/strict')
function reset(){for(const k of Object.keys(storage))delete storage[k]}
function play({fresh=false,unsafe=false,pick='cover',ally='camila',mistake=false,visit=false,loss=false, order,previous=false,field=false,fixed=false,offDuty=false,joinOffice=true,ladder=false,withAdvice=false,draw=0.342,repeatPlan=false}={}){
 let g=start()
 if(fixed){assert(Number.isFinite(draw)&&draw>=0&&draw<1);require('node:vm').runInContext('Math.random=()=>'+draw,g.ctx)}
 let c=(a,i='')=>g.click(a,i)
 function dismiss(){for(let j=0;j<5&&g.dialog.open;j++)c('dismiss')}
 function send(k,message){dismiss();c('call',k);g.input({contact:k},message,'cc-ask');c('chat-send',k);dismiss()}
 if(offDuty){c('cast');for(let j=0;j<12;j++)c('roster-count','less');c('cast-exit')}
 if(fresh&&ladder)c('independent')
 c('start')
 if(!fresh){c('restart');c('confirmRestart')}
 function advice(pair){
  if(!withAdvice)return
  dismiss()
  c('coach')
  g.input({},'How do I balance competing priorities?','mentorAsk')
  c('mentor-send')
  c('advice',pair)
  assert.match(g.dialog.innerHTML,/Weigh both views/)
  dismiss()
 }
 advice('camila|javi')
 const v=state().variant
 // The independent route spends the morning on two visits and two team
 // decisions. Its assignments depend on the visible shift briefing.
 if(ladder){
  assert(state().independent)
  field=visit=true
  const kind=state().company.caseId
  if(!repeatPlan&&kind==='relay')pick='bench'
  if(!repeatPlan&&(kind==='relay'||kind==='refunds'))order=[v?'count':'pay','care','pilot']
 }
 if(!order&&field&&!repeatPlan&&state().company.caseId==='outage')order=[v?'count':'pay','triage','care']
 assert.equal(state().min,550)
 c('incident-pay');c('incident-open','wallet')
 if(!v)c('incident-compare')
 c('incident-refund')
 c('go','trace');if(!ladder)c('trace-open','funnel');c('trace-open','ledger')
 dismiss()
 send('camila','Check the bank for a settled order and do not retry the payment until we know.')
 assert.equal(state().alerts[0].state,'answered')
 if(previous)assert(state().chat.threads.camila.some(m=>m.priorWeek))
 send('daniel','Can you reproduce the problem on older phones?')
 const forecast=()=>{
   send('marcus','Hold the forecast until the finance team verifies the ledger against paid orders.')
   assert.equal(state().alerts[1].state,'answered')
 }
 if(!ladder){
  send('marcus','What is the exact quarterly revenue target?')
  forecast()
 }
 send('camila','Walk me through a real buyer complaint.')
 if(!ladder){
  send('val','What happened at the door last Friday?')
  send('sofia','Who approves the external date?')
 }
 if(field){
   // Make time for the door staff, then work one office shift before the noon review.
   c('nav','map');c('city-visit','club');require('./city.cjs').playSite(g,'club');dismiss()
 }
 if(ladder)forecast()
 if(visit){
   c('nav','map')
   if(state().city?.active)c('city-map')
   c('city-pick','hq');c('city-visit','hq');dismiss();require('./city.cjs').playSite(g,'hq');assert(state().city.visits.hq.good)
 }
 c('go','trace');c('trace-open','model')
 c('nav','hub');c('career-profile');assert.match(g.dialog.innerHTML,/reputation/i);dismiss()
 const before=state().min
 c('career-desk')
 assert.match(g.dialog.innerHTML,/Funding rules/)
 assert.match(g.dialog.innerHTML,/Investors match/)
 c('career-pick',pick)
 assert.equal(state().min-before,['bench','cover'].includes(pick)?30:0)
 assert.equal(state().crisis.pick,pick)
 if(ally){c('career-ally',ally);assert.equal(state().crisis.ally,ally)}
 dismiss()
 const t=state().min;c('career-pick','bench')
 assert.equal(state().min,t)
 assert.equal(state().crisis.pick,pick)
 if(field&&joinOffice){
   c('nav','office')
   if(state().company.events.some(x=>x.k==='daniel'&&!x.expired))c('office-help','daniel')
   dismiss()
   if(state().company.events.some(x=>x.k==='sofia'&&!x.expired))c('office-help','sofia')
   dismiss()
 }
 c('nav','plan')
 const focus=v?'count':'pay'
 for(const id of order||[(loss?'triage':focus),'pilot',mistake?'learn':'care'])c('sprint-item',id)
 advice('christina|joel')
 c('sprint-panel','evidence')
 if(ladder)g.input({pl:'statement'},v?'Mobile tracking misses confirmations on older devices despite settled orders.':'Mobile checkout fails on older devices.')
 else g.input({spFocus:'true'},focus,'','change')
 for(const id of ['ledger','tech','venue'])c('sprint-pin',id)
 c('sprint-panel','release');c('sprint-link')
 if(ladder)g.input({pl:'target'},v?'Reduce missing events to 0 by Tuesday.':'Increase paid orders to 75% by Friday.')
 else g.input({pl:'metric'},focus,'','change')
 g.input({pl:'stop'},focus,'','change')
 c('sprint-assign','daniel');c('sprint-schedule','daily');c('sprint-submit')
 assert.match(g.dialog.innerHTML,/Before you present/)
 if(field&&state().company?.week>1){
   require('./mirage.cjs').handoff(g,{from:'noon-sprint-submit'})
   assert.match(g.dialog.innerHTML,/Before you present/)
 }
 c('present-now','sprint-submit')
 assert.equal(state().phase,'defense')
 advice('vanessa|marcus')
 const say=(reply,text)=>{g.input({reply},text);c('plan-speak',reply)}
 if(ladder){
  say('handoff','Hold off on a VIP launch until approval. Test a manual guest list on Friday.')
  say('reply',v?'A tracking gap. Paid orders held at 1,500. No fee loss.':'Weekly fee loss of $1,200 from 300 orders.')
 }else{
  c('live-date','hold');c('live-send','handoff')
  c('live-source','ledger');c('live-send','reply')
 }
 c('plan-finish')
 assert.match(g.app.innerHTML,/fl-feed/)
 c('floor-pause');assert.match(g.app.innerHTML,/Resume/)
 advice('jules|val')
 c('floor-pause');c('floor-open')
 if(ladder)say('friday',v?'Keep the rollout local. Monitor ticket delivery and settled orders.':'Pause this rollout. Call support to help buyers.')
 else{
  assert.match(g.app.innerHTML,/Dispatch team/)
  c('live-release',unsafe?'all':v?'local':'pause');c('live-crew','support');c('live-send','friday')
 }
 assert.equal(state().phase,'done')
 c('ending-tab','review')
 assert.match(g.app.innerHTML,/What your sprint bought/)
 assert.match(g.app.innerHTML,/Career record/)
 const r=state().careerResult
 assert(r)
 console.log('Review',r.n,'•',r.title,r.rep,'rep •',state().career.funding,'funding •',state().weekHandoff.id)
 const snapshot=JSON.stringify(state().career)
 g=start();c('start');c('ending-tab','review')
 assert.equal(JSON.stringify(state().career),snapshot,'must pay out once only')
 assert.equal(r.finance.closing,state().career.reserve)
 assert.match(g.app.innerHTML,/See the dollar breakdown/)
 if(ladder)return {g,c,r}
 c('ending-tab','why');c('ending-noon');c('live-send','handoff');c('live-source','ledger');c('live-send','reply');c('plan-finish')
 c('live-release','all');c('live-crew','door');c('live-send','friday');c('ending-tab','review')
 assert.equal(JSON.stringify(state().career),snapshot)
 assert(!g.app.innerHTML.includes('data-a="career-offer"'))
 c('menu');assert.equal(JSON.stringify(state().career),snapshot)
 c('ending-tab','review')
 return {g,c,r}
}
function interview(c,fail=false){
 c('career-panel')
 for(let n=0;n<2;n++){
   const q=state().careerResult.panel
   assert.equal(q.step,n)
   const correct=(3-(q.offsets?.[n]??(q.seed+n*2)%3))%3
   c('career-interview',n+'-'+(n===1&&fail?(correct+1)%3:correct))
 }
 assert(state().careerResult.panel.done)
}
if(require.main===module){
 reset()
 const quick=play({fresh:true,fixed:true})
 assert.equal(quick.r.salary,96000);assert(!quick.r.offer&&!quick.r.office.qualify)
 reset()
 let {c,r}=play({fresh:true,field:true,fixed:true})
 assert.equal(r.n,1);assert(r.met);assert(!r.offer);assert.equal(r.salary,96000)
 assert.equal(state().career.office.streak,1);assert(!r.panel)
 const second=play({previous:true,field:true,fixed:true})
 assert.equal(second.r.n,2);assert(second.r.panel);assert(!second.r.offer)
 c=second.c;interview(c)
 assert.match(state().careerResult.title,/Promoted/);assert.equal(state().career.rank,1)
 assert.equal(state().careerResult.salary,118000)
 assert.equal(state().careerResult.offer,132000)
 c('career-panel');c('career-interview','1-2');assert.equal(state().career.rank,1)
 c('career-offer','stay');assert.equal(state().careerResult.decision,'')
 c('career-sign','stay')
 const rep=state().career.rep
 c('career-sign','stay');assert.equal(state().career.rep,rep)
 reset()
 play({fresh:true,field:true,fixed:true})
 const lost=play({field:true,fixed:true})
 interview(lost.c,true)
 assert.equal(state().career.rank,0)
 assert(!state().careerResult.offer)
 assert.equal(state().career.office.streak,1)
 const third=play({field:true,fixed:true})
 interview(third.c)
 third.c('career-offer','leave');third.c('career-sign','leave')
 assert(state().careerResult.ended)
 third.c('restart');third.c('confirmRestart')
 assert.equal(state().career.weeks,0)
 assert.equal(state().career.alumni[0].title,'A move to Nightline')
 reset()
 const a=play({fresh:true,unsafe:true,fixed:true})
 assert(state().career.pip&&!a.r.ended&&!a.r.met)
 const recovery=play({previous:true,ally:'camila',fixed:true})
 assert(!state().career.pip);assert.equal(recovery.r.title,'Back in the room')
 reset()
 play({fresh:true,unsafe:true,fixed:true})
 const fired=play({unsafe:true,ally:'',fixed:true})
 assert(fired.r.ended&&fired.r.fired);assert.match(fired.r.title,/^Fired · /);assert.match(fired.g.app.innerHTML,/Game over · You’re fired/)
 reset()
 play({fresh:true,loss:true,unsafe:true,ally:'',fixed:true})
 const layoff=play({order:['pay','pilot','care'],unsafe:true,ally:'',fixed:true})
 assert(layoff.r.ended&&layoff.r.fired);assert.equal(layoff.r.exit,'reserve');assert.match(layoff.r.story,/above \$2,000/)
 reset()
 const broke=play({fresh:true,ally:'camila',pick:'delegate',mistake:true,fixed:true})
 assert(!broke.r.met&&broke.r.rivalry.includes('leaves your name'))
 assert(broke.r.open>0)
 console.log('Career payouts, eligibility, interviews, setback, rival credit, sponsorship, promotions, offer decisions, performance plan, dismissal, layoffs, replay and reload checks passed.')
}
module.exports={play,reset,interview}
