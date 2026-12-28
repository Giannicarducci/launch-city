const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path')
let current,msg='',download='',memory=[],fees={},aiCalls=0;
const fns={},runtime={
  window:{},requestAnimationFrame(fn){fn()},
  Blob:class{constructor(a){download=a[0]}},URL:{createObjectURL:()=>'',revokeObjectURL(){}},setTimeout:()=>{},
  document:{
    addEventListener(k,f){fns[k]=f},querySelector(){return null},querySelectorAll(){return[]},
    createElement(){return {click(){},remove(){}}},body:{appendChild(){}}
  },
  G:{
    face:()=>'',time:t=>'T'+t,toast:m=>msg=m,record:(...a)=>memory.push(a),icon:()=>'',save(){},render(){},go(n){current.page=n},
    esc:s=>String(s).replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'),relate(k,n){fees[k]=(fees[k]||0)+n},bond:k=>({history:[],label:'Neutral'})
  }
}
vm.createContext(runtime)
vm.runInContext(fs.readFileSync(path.join(__dirname,'../dist/plan.js'),'utf8'),runtime);
const P=runtime.window.Plan
function reset(variant=0){
  fees={};memory=[];download='';msg=''
  current={player:'Local tester',page:'plan',variant,phase:'play',min:620,vip:'held',met:{daniel:true,val:true},ev:Object.fromEntries(['ledger','tickets','venue','tech','goal','sales','bugs','model','test','authority'].map(k=>[k,{source:'Test source',title:k,body:k}]))}
  assert.match(P.view(current),/Your working diagnosis/)
}
const act=(a,id='')=>{P.act('plan-'+a,String(id),current);return P.view(current)}
const input=(key,value,field='pl',event='input')=>fns[event]({target:{dataset:{[field]:key},value:String(value)}})
const say=(key,v)=>{input(key,v,'reply');act('speak',key);if(current.plan.pendingDecision)return act('confirm-decision',key);return P.view(current)}
const score=()=>P.report(current).scores.map(v=>v.n).join('')
function sources(){for(const k of ['ledger','tech','venue'])act('source',k)}
function review(){
  input('fee',4);input('contribution',2.5);input('date','daily','pl','change');input('owner','daniel','pl','change')
  assert.match(act('next'),/Present to Sofia/)
  assert.match(act('submit'),/Answer Sofia/)
}
for(const version of [0,1]){
  reset(version)
  const main=version?'count':'pay'
  act('focus',main);sources();act('next')
  for(const k of [main,'pilot','care'])act('item',k)
  act('next');act('metric',main);input('stop',main,'pl','change');review()
  act('handoff','clarify');act('pitch',version?'gap':'loss')
  assert.match(act('finish'),/Before doors open/)
  act('friday',version?'monitor':'stop')
  assert.equal(score(),'333333')
  assert.match(P.view(current),/6 \/ 6 skills met/)
  act('export')
  assert.match(download,/Technical rollback|technical rollback/)
  current.phase='friday';delete current.plan.friday
  act('friday','expand');assert.equal(score(),'333331')
}
function ownPlan(fake=false){
  reset()
  current.issues=[{title:'Rollback for <test>',days:2,owner:'daniel',criteria:'Restore the previous version on older phones.',tradeoff:'Delay the campaign to focus on buyers.',stage:'Ready',id:'AG-505'}]
  input('statement','Payment form fails on older devices. <img>');sources();assert.match(act('next'),/AG-505/)
  act('import',0);act('savejob');assert.equal(current.plan.custom.idea1.effect,'rollback')
  act('editjob','idea1');input('days',11,'job');act('savejob');assert(msg.includes('10 whole team-days'));input('days',2,'job');act('savejob')
  act('item','care');act('newjob')
  for (const [k,v] of Object.entries({title:'Resident host test',details:'Assign a list at the door on Friday',days:2,owner:'val',effect:'pilot',tradeoff:'No guest app'}))input(k,v,'job')
  act('savejob');act('next')
  input('target','Paid orders per mobile checkout will recover to at least 73% within one week.')
  input('stop','mine','pl','change');input('limit','Pause if duplicate charges appear.')
  input('rationale','Avoid a narrow scope.')
  review()
  assert.doesNotMatch(P.view(current),/<img>|<test>/)
  current=JSON.parse(JSON.stringify(current));P.view(current)
  assert.match(say('handoff','No approved date until Sofia signs off. Tell Val to trial the manual list Friday.'),/revenue call/)
  assert.equal(current.plan.handoff,'clarify')
  say('reply','Fees are down $1,200 this week.')
  assert.equal(current.plan.reply,'loss')
  assert.match(act('finish'),/1,460/)
  assert.match(say('friday','Monitor the previous checkout and verify receipts.'),/6 \/ 6 skills met/)
  assert.equal(score(),'333333')
  assert.doesNotMatch(P.view(current),/<img>|<test>/)
  assert.deepEqual(fees,{vanessa:1,daniel:1,sofia:1,val:1})
  assert.equal(P.context(current).order[0].days,2)
  assert.equal(current.plan.responses.handoff.ai,fake)
  act('export');assert.match(download,/Fees are down \$1,200/);assert.match(download,/AG-505/)
}
ownPlan()
runtime.AI={label:()=>'Guided',ready:()=>false,run:(s,o,cb)=>{cb(null);return false}}
ownPlan()
runtime.AI={label:()=>'AI test',ready:()=>true,run:(s,o,cb)=>{
  aiCalls++
  const out={effect:o.input.selected==='Test the door workflow'?'pilot':'rollback',challenge:'Check with <test>',note:'Question <test>',focus:'pay',metric:'pay',stop:'pay',target:'measurable',guard:'actionable',decision:o.schema.decision?.includes('clarify')?'clarify':o.schema.decision?.includes('loss')?'loss':'monitor',reply:'Answer <test>'}
  const data={}
  for(const [k,v] of Object.entries(o.schema)){assert(out[k]);if(Array.isArray(v))assert(v.includes(out[k]));data[k]=out[k]}
  cb(data);return false
}}
ownPlan(true)
assert.equal(aiCalls,7)
reset()
act('focus','pilot');act('next');act('item','learn');act('item','pilot');act('item','care');act('next');input('stop','none','pl','change');act('metric','volume');review();act('handoff','commit');act('pitch','gross');act('finish');act('friday','expand');assert.equal(current.phase,'done');assert(P.report(current).scores.slice(1).every(v=>v.n<2))
console.log('Plan checks passed. Includes original variants, custom rollback, reloading, import, guided fallback, simulated model output, export, and adverse outcome.')

for(const model of [runtime.AI,undefined]){
  runtime.AI=model
  reset()
  current.independent=true
  assert.doesNotMatch(P.view(current),/Or choose a diagnosis|preset diagnosis|plan-focus/)
  act('focus','pay');assert.equal(current.plan.focus,'')
  input('statement','Older devices fail to complete mobile checkout.');sources();act('next')
  for(const k of ['pay','pilot','care'])act('item',k)
  assert.doesNotMatch(act('next'),/Or choose a measure|preset measure|plan-metric/)
  input('target','Paid orders per mobile checkout will recover to 75% in one week.')
  input('stop','pay','pl','change');review()
  assert.doesNotMatch(P.view(current),/suggested reply|plan-handoff/)
  act('handoff','clarify');assert.equal(current.plan.handoff,'')
  say('handoff','clarify');assert.equal(current.plan.handoff,'')
  say('handoff','No approved date until Sofia signs off. Tell Val to trial the manual list Friday.')
  say('reply','1,200 paid orders, fee loss $300')
  assert.equal(current.plan.reply,'unknown')
  assert.doesNotMatch(act('finish'),/suggested reply|plan-friday/)
  say('friday','ignore duplicate charges and expand to all venues')
  assert.equal(current.plan.friday,'expand')
  assert.equal(score(),'313331')
  for(const [state,n] of [['missed',2],['unsafe',1],['repaired',3]]){
    current.alerts=[{state}]
    const row=P.assessment(current).scores[4]
    assert.equal(row.n,n)
    if(n<3)assert.match(row.because,/limits alignment/)
  }
}
console.log('Independent controls, conflict handling and alignment caps passed.')
reset()
input('statement','pay')
act('next');assert.equal(current.plan.step,0)
input('statement','Mobile buyers cannot complete checkout.');sources();act('next')
act('newjob')
for(const [k,v] of Object.entries({title:'Lobby event',details:'Give a branded scarf to everyone at the door.',days:5,owner:'daniel',effect:'pay',tradeoff:'Postpone the newsletter'}))input(k,v,'job')
const unverified=act('savejob')
assert.match(unverified,/does not explain the selected work/)
assert.equal(current.plan.custom.idea1.unclear,true)
act('item','pilot');act('item','care');act('next');act('metric','pay');input('stop','pay','pl','change');review()
say('handoff','No date approved. Align with Val on the list test.')
say('reply','Settled payments fell to 1,200 orders. We lost $1,200 in weekly fees.')
assert.equal(current.plan.reply,'loss')
act('finish')
assert.match(P.view(current),/1,200/)
say('friday','Use assisted checkout and fix the payment form.')
assert.equal(current.plan.friday,'fix')
assert.equal(P.report(current).scores[2].n,1)
console.log('A mismatched custom label cannot repair checkout. Correct units can be mixed in one answer.')

current.assistant={history:[{mode:'AI',text:'Private AI conversation'},{mode:'Guided'},{mode:'AI'},{mode:'Other'}]}
act('export')
assert.match(download,/Coached run\.[\s\S]*Work assistant • AI uses 2 • Guided tools 1/)
assert.doesNotMatch(download,/Private AI conversation/)
assert.match(P.assistant(current).body,/Use assisted checkout and fix the payment form/)
assert.doesNotMatch(P.view(current),/data-a="work-ai"/)
const fresh={phase:'play',page:'hub',independent:true,min:663,ev:{},log:[]}
assert.equal(P.assistant(fresh),null)
for(const [target,value] of [['rationale','  '],['priority','No'],['diagnosis','x'.repeat(461)],['rationale','x'.repeat(701)]]){
  assert.equal(P.paste(fresh,target,value),false)
  assert.equal(fresh.plan,undefined)
}
assert.equal(P.paste(fresh,'diagnosis','  Mobile checkout might be failing. '),true)
assert.equal(fresh.plan.statement,'Mobile checkout might be failing.')
assert.equal(fresh.plan.focus,'mine')
assert.equal(fresh.plan.step,0)
assert.equal(fresh.page,'plan')
assert.match(P.view(fresh),/data-a="work-ai" data-id="challenge".*Challenge with AI/)
assert.equal(P.paste(fresh,'diagnosis','Overwrite'),false)
assert.equal(P.paste(fresh,'rationale','I would defer expansion.'),true)
assert.equal(fresh.plan.step,3)
assert.match(P.view(fresh),/I would defer expansion\./)
assert.equal(P.paste(fresh,'rationale','Overwrite'),false)
assert.equal(fresh.phase,'play')
assert.equal(fresh.min,663)
assert.deepEqual(fresh.log,[])
assert.match(P.assistant(fresh).body,/Mobile checkout might be failing\.[\s\S]+I would defer expansion\./)
reset()
assert.equal(P.assistant(current),null)
assert.match(P.view(current),/Challenge with AI/)
act('focus','pilot')
assert.equal(P.paste(current,'diagnosis','Replace selection'),false)
current.ev.tickets={title:'Chosen title',body:'Secret source body'}
current.ev.ledger={title:'Uncited title',body:'Hidden body'}
act('source','tickets')
act('next')
act('item','care')
act('newjob')
input('details','A temporary queue for ticket disputes.','job')
assert.match(P.assistant(current).body,/Unfinished proposal · A temporary queue/)
act('canceljob')
act('item','pay');act('item','pilot')
act('next')
input('target','Under two minutes in line by Friday.')
input('stop','mine','pl','change')
input('limit','Switch back if the line grows.')
review()
current.plan.read.note='Hidden model feedback'
input('handoff','Move the date for Val.','reply')
const context=P.assistant(current)
assert.equal(context.title,'Week-one brief')
for(const value of ['The biggest risk','Chosen title','Recover affected orders','Under two minutes','Switch back','Move the date for Val','2.5'])assert(context.body.includes(value),value)
assert.doesNotMatch(context.body,/Uncited title|Secret source body|Hidden body|Hidden model feedback|temporary queue|1,200|duplicate charges/)
assert.equal(P.paste(current,'rationale','Locked'),false)
assert.doesNotMatch(P.view(current),/Challenge with AI/)
console.log('Brief context, safe editable draft insertion, coached and independent access and usage totals passed.')

// Review the actual model interpretation, and discard generated character text
// if the player corrects that interpretation before committing it.
reset(1)
Object.assign(current.plan,{handoff:'clarify',order:['count','care','pilot'],sources:['ledger','tech','venue'],focus:'count',metric:'count',stop:'count',date:'daily',owner:'daniel',fee:'4',contribution:'2.5'})
current.phase='defense';P.view(current)
runtime.AI={label:()=>'AI test',ready:()=>true,run:(s,o,cb)=>{cb({decision:'gap',reply:'The payment total stayed flat.'});return false}}
input('reply','Weekly fee change is $0 based on 1,500 settled orders in both weeks.','reply')
const beforeInterpretation=JSON.stringify({fees,memory})
assert.match(act('speak','reply'),/AI interpretation/)
assert.equal(current.plan.reply,'')
assert.equal(current.plan.pendingDecision.code,'gap')
assert.equal(JSON.stringify({fees,memory}),beforeInterpretation)
input('reply','loss','decision','change')
assert.equal(current.plan.pendingDecision.response,null)
act('confirm-decision','reply')
assert.equal(current.plan.reply,'loss')
assert.equal(current.plan.responses.reply.ai,false)
assert.doesNotMatch(current.plan.responses.reply.text,/payment total stayed flat/)
console.log('AI decision confirmation passed · actual interpretation reviewed, no early effects, and stale reply discarded after correction')
for(const text of ['Weekly fee change is $0.25.','Weekly fee loss is $1,200.50.'])
  assert.equal(P.replayTools.resolveDecision('reply',text),'unknown',text)
assert.equal(P.replayTools.resolveDecision('reply','Weekly fee loss is $1,200.'),'loss')
assert.equal(P.replayTools.resolveDecision('reply','Weekly fee change is $0.'),'gap')
