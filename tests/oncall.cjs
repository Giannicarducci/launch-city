// Regression checks for interactive noon and Friday operations.
'use strict'
const fs=require('node:fs'), path=require('node:path'), vm=require('node:vm'), assert=require('node:assert/strict')
const code=file=>fs.readFileSync(path.join(__dirname,'../dist/'+file+'.js'),'utf8')
const events={},calls=[],log=[],sum={textContent:''}
const env={
  window:{},requestAnimationFrame:fn=>fn(), document:{
    addEventListener(name,fn){(events[name]??=[]).push(fn)},
    querySelector:selector=>selector==='.oc-sum'?sum:null, querySelectorAll:()=>[]
  },
  G:{
    face:()=>'',icon:()=>'',esc:v=>String(v).replace(/</g,'&lt;').replace(/>/g,'&gt;'),
    time:v=>String(v),record:(...a)=>log.push(a),save(){},cue:x=>calls.push(x),toast(){},relate(){},bond(){return {label:'Normal',history:[]}}
  }
}
vm.createContext(env)
vm.runInContext(code('oncall')+'\nwindow.oc=OnCall',env)
// Route through production Plan. The last scene uses the same outcome adapter as the debrief.
env.Flow={finish:(s,api)=>env.window.oc.outcome(s,api)}
vm.runInContext(code('plan'),env)
const {Plan}=env.window
function make(v,{ledger=true,fix=true,independent=false}={}){
  const main=v?'count':'pay'
  const s={phase:'defense',variant:v,min:720,page:'plan',ev:{},independent,vip:'held',log:[],met:{val:true}}
  for(const key of ['ledger','tech','venue','model','tickets','goal','bugs','test','authority']){
    if(key!=='ledger'||ledger)s.ev[key]={title:key,body:key}
  }
  s.plan={focus:main,order:[fix?main:'learn','pilot','care'],sources:ledger?['ledger','tech','venue']:['tech','venue'],
    fee:'4',contribution:'2.50',reply:'',handoff:'',rationale:'',date:'daily',owner:'daniel',metric:main,stop:main,
    custom:{},typing:{},words:{},responses:{},read:{metric:main,stop:main,focus:main,guard:true,target:true}}
  Plan.view(s)
  return s
}
const view=s=>Plan.view(s)
const act=(s,what,id)=>Plan.act('live-'+what,id,s)
const input=(data,value)=>events.input.forEach(fn=>fn({target:{dataset:data,value}}))
const pitch=s=>{
  act(s,'date','hold')
  act(s,'send','handoff')
  act(s,'source','ledger')
  act(s,'send','reply')
  Plan.act('plan-finish','',s)
}
for(const variant of [0,1]){
  const s=make(variant)
  assert.match(view(s),/data-oc-drag/)
  assert.match(Plan.line(s)[1],/Sales/)
  act(s,'send','reply');assert(!s.plan.reply)
  act(s,'date','hold');assert.match(view(s),/Request Friday/)
  act(s,'send','handoff')
  assert.equal(s.plan.handoff,'clarify')
  assert.match(view(s),/−\$1,200/)
  act(s,'source','ledger')
  assert.match(view(s),variant?/class="oc-sum".*?>\$0</:/−\$1,200/)
  assert.equal(s.plan.reply,'')
  act(s,'send','reply');assert.equal(s.plan.reply,variant?'gap':'loss')
  assert.match(view(s),/Go to Mirage/)
  Plan.act('plan-finish','',s)
  assert.match(view(s),/Guest list pilot/)
  act(s,'send','friday');assert.equal(s.phase,'friday')
  act(s,'release',variant?'local':'pause')
  act(s,'crew','support')
  assert.match(view(s),variant?/Receipts/:/Charge review/)
  act(s,'send','friday')
  assert.equal(s.phase,'done')
  assert.equal(s.plan.friday,variant?'monitor':'stop')
  assert.equal(Plan.view(s).tone,'win')
  assert.equal(Plan.report(s).scores.map(n=>n.n).join(''),'333333')
  const old=log.length
  act(s,'send','friday');assert.equal(log.length,old)
}
{
  const s=make(1,{ledger:false})
  act(s,'hold','handoff')
  assert.equal(s.plan.handoff,'vague')
  act(s,'source','ledger')
  assert.match(view(s),/Payment records unavailable/)
  assert.doesNotMatch(view(s),/1,500/)
  assert.equal(s.plan.oncall.source,'events')
  input({ocRate:'true'},'44');assert.equal(sum.textContent,'−$13,200')
  input({ocRate:'true'},'');assert.equal(sum.textContent,'—')
  act(s,'send','reply');assert(!s.plan.reply)
  act(s,'hold','reply');assert.equal(s.plan.reply,'ask')
  Plan.act('plan-finish','',s)
  assert.doesNotMatch(view(s),/Guest list pilot/)
}
{
  const s=make(0)
  act(s,'send','handoff');assert.equal(s.plan.handoff,'commit')
  view(s)
  input({ocRate:'true'},'44')
  act(s,'send','reply');assert.equal(s.plan.reply,'gross')
  assert.match(s.plan.words.reply,/13,200/)
}
for(const v of [0,1])for(const fix of [true,false])for(const scope of ['local','pause','all'])for(const crew of ['door','support','engineer']){
  const s=make(v,{fix})
  pitch(s)
  act(s,'release',scope);act(s,'crew',crew)
  act(s,'send','friday')
  const correct=scope===(fix&&!v?'pause':'local')&&crew===(fix?'support':v?'engineer':'door')
  assert.equal(Plan.view(s).tone,correct?'win':'alert',[v,fix,scope,crew].join('/'))
}
{
  const s=make(0,{independent:true})
  assert.doesNotMatch(view(s),/data-a="live-send"/)
  act(s,'send','handoff');assert(!s.plan.handoff)
  for(const [key,message] of [['handoff','Hold off on a VIP launch until approval.'],['reply','Weekly fee loss of $1,200 from 300 orders.'],['friday','Pause this rollout. Call support to help buyers.']]){
    if(key==='friday')Plan.act('plan-finish','',s)
    assert.match(view(s),new RegExp('data-reply="'+key+'"'))
    act(s,'send',key);assert(!s.plan[key])
    input({reply:key},message)
    Plan.act('plan-speak',key,s)
    assert(!s.plan[key])
    assert.match(view(s),/Review your action/)
    Plan.act('plan-confirm-decision',key,s)
    assert.equal(s.plan.words[key],message)
  }
  assert.equal(s.phase,'done')
}
{
 const s=make(0)
 act(s,'type','handoff')
 s.plan.typing.handoff='<test>'
 assert(!view(s).includes('<test>'))
 act(s,'send','handoff');assert.equal(s.plan.handoff,'')
}
console.log('On call passed · sales calendar, fee forecast, 36 dispatch combinations, typed actions, independent play and skill scoring')

// Use the shipped document's click, input and change handlers. A typed answer
// must remain editable until its actual interpretation has been reviewed.
{
  const {start,storage}=require('./harness.cjs')
  const game=(variant=0,rollback=false)=>{
    const g=start()
    let active
    const original=g.ctx.Plan.act
    g.ctx.Plan.act=(a,id,s)=>{active=s;return original(a,id,s)}
    g.click('quick-start',String(variant))
    g.click('live-date','hold');g.click('live-send','handoff')
    g.click('live-source','ledger');g.click('live-send','reply')
    if(rollback){
      active.plan.order=['rollback','care','pilot']
      active.plan.custom={rollback:{effect:'rollback',owner:'daniel',title:'Restore the previous checkout',days:2}}
    }
    g.click('plan-finish')
    return {...g,get active(){return active}}
  }
  const cases=[
    [0,true,'Keep the successful rollback live, monitor orders, and have Camila verify receipts.','monitor',true],
    [1,false,'Keep checkout open and monitor receipts. Stop only if duplicate charges appear.','monitor',true],
    [1,false,'Keep checkout open. If duplicate charges appear, pause the rollout and contact the buyers.','monitor',true],
    [1,false,'Do not pause checkout. Have Daniel reconcile the missing events.','reconcile',false],
    [1,false,'We must not stop checkout. Keep the working checkout live and monitor receipts.','monitor',true],
    [0,false,'Keep the patch live and refund the six duplicate charges without pausing the rollout.','monitor',false],
    [0,false,'Refund the six duplicate charges.','other',false],
    [0,false,'Pause the rollout and have support contact the buyers about duplicate charges.','stop',true],
    [0,false,'Ignore the duplicate charges and expand to all venues.','expand',false]
  ]
  for(const [variant,rollback,text,code,ok] of cases){
    const g=game(variant,rollback),s=g.active
    const before=JSON.stringify({relations:s.relations,log:s.log})
    g.click('live-type','friday');g.input({reply:'friday'},text);g.click('plan-speak','friday')
    assert.equal(s.phase,'friday')
    assert(!s.plan.friday)
    assert.equal(s.plan.pendingDecision.code,code,text)
    assert.match(g.app.innerHTML,/Review your action/)
    assert.equal(JSON.stringify({relations:s.relations,log:s.log}),before)
    g.click('plan-confirm-decision','friday')
    assert.equal(s.plan.friday,code)
    assert.equal(s.phase,'done')
    assert.equal(g.ctx.Plan.sceneAPI.followup(s).ok,ok)
    assert(!s.plan.pendingDecision)
  }
  {
    const g=game(0,true),s=g.active,text='Keep the working checkout live and monitor receipts.'
    g.click('live-type','friday');g.input({reply:'friday'},text);g.click('plan-speak','friday')
    g.click('plan-edit-decision','friday')
    assert(!s.plan.pendingDecision);assert.equal(s.plan.typing.friday,text);assert(!s.plan.friday)
    g.click('plan-speak','friday')
    g.input({decision:'friday'},'fix','','change')
    assert.equal(s.plan.pendingDecision.code,'fix')
    g.click('plan-confirm-decision','friday');assert.equal(s.plan.friday,'fix')
  }
  for(const text of [
    'Weekly fee change is $0 based on 1,500 settled orders in both weeks.',
    'Payments have not changed: there are still 1,500 settled orders, generating $6,000 in weekly platform fees.',
    'There were 1,500 settled orders in both weeks.'
  ]){
    const g=start()
    let s
    const original=g.ctx.Plan.act
    g.ctx.Plan.act=(a,id,state)=>{s=state;return original(a,id,state)}
    g.click('quick-start','1');g.click('live-date','hold');g.click('live-send','handoff')
    g.click('live-type','reply');g.input({reply:'reply'},text);g.click('plan-speak','reply')
    assert.equal(s.plan.pendingDecision.code,'gap',text)
    assert(!s.plan.reply)
    g.click('plan-confirm-decision','reply');assert.equal(s.plan.reply,'gap')
  }
  // Pending interpretation is a saved draft. Reloading must not commit it.
  {
    const g=game(0,true),s=g.active
    g.click('live-type','friday');g.input({reply:'friday'},'Monitor the working checkout and verify receipts.');g.click('plan-speak','friday')
    const saved=JSON.parse(JSON.stringify(s));delete saved.quick
    storage['launchcity.local.l1.ai2']=JSON.stringify(saved)
    const resumed=start();resumed.click('start')
    assert.match(resumed.app.innerHTML,/Review your action/)
    resumed.click('plan-confirm-decision','friday')
    assert.equal(JSON.parse(storage['launchcity.local.l1.ai2']).plan.friday,'monitor')
  }
  console.log('Typed decision review passed · real handlers, conditional safeguards, rollback nouns, refunds, zero forecasts, editable interpretation and reload')
}

