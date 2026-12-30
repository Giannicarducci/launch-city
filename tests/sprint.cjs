'use strict'
// Exercise real plan mutations, scoring, input listeners and the board together.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict')
const file=name=>fs.readFileSync(path.join(__dirname,'../dist/'+name+'.js'),'utf8')
const hooks={}
const context={console,Director:{after:()=>''},Work:{debrief:()=>''},Sense:{debrief:()=>''},window:{},requestAnimationFrame:f=>f(),document:{
 addEventListener(k,f){(hooks[k]??=[]).push(f)},querySelector(){return null},querySelectorAll(){return []}
},G:{face(){return ''},esc:t=>String(t).replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),icon(){return ''},save(){},render(){},time:String,toast(){},record(){},cue(){},relate(){},bond(){return {history:[]}}}}
vm.createContext(context)
for(const name of ['plan','sprint','oncall','flow'])vm.runInContext(file(name),context)
const {Plan}=context.window
let s,p
const emit=(kind,data)=>hooks[kind].forEach(fn=>fn(data))
const input=(key,value,channel='pl',event='input')=>emit(event,{target:{dataset:{[channel]:key},value}})
const show=()=>Plan.view(s)
const act=(k,v='')=>{Plan.act('sprint-'+k,v,s);return s.phase==='play'?show():''}
const check=(key,value)=>input(key,value,'pl','change')
function start(variant=0,independent=false){
 s={variant,independent,min:620,page:'plan',phase:'play',vip:'held',met:{val:true},ev:{}}
 Plan.view(s);p=s.plan
 assert.equal(Plan.line(s)[0],'sofia');assert.match(show(),/Sprint board/);assert.equal(p.order.length,0)
 assert.equal((show().match(/sp-slot sp-empty/g)||[]).length,3)
 assert.doesNotMatch(show(),/Choose a diagnosis|Review brief|plan-next/)
}
function drag(k,dest){
 const source={dataset:{spDrag:k},draggable:true},end={dataset:{spDrop:dest}}
 emit('dragstart',{target:{closest:q=>q==="[data-sp-drag]"?source:null},dataTransfer:{setData(){}}})
 emit('drop',{target:{closest:q=>q==="[data-sp-drop]"?end:null},preventDefault(){}})
}
for(const variant of [0,1]){
 start(variant)
 const main=variant?'count':'pay'
 act('link');assert.equal(p.fee,'')
 act('submit');assert.equal(s.phase,'play')
 act('item','pay');act('item','count');act('item','pilot')
 assert.match(show(),/10 \/ 10/)
 act('item','care');assert.equal(p.order.join(','),'pay,count,pilot')
 act('raise','pilot');assert.equal(p.order.join(','),'pay,pilot,count')
 act('lower','pilot');assert.equal(p.order.join(','),'pay,count,pilot')
 drag('pilot','0');assert.equal(p.order.join(','),'pilot,pay,count')
 drag('pay','out');drag('count','out');drag(main,'0');act('item','care')
 assert.equal(p.order.join(','),main+',pilot,care')
 s.ev=Object.fromEntries(['ledger','tickets','venue','tech','goal','sales','bugs','model','test','authority'].map(k=>[k,{source:'Source',title:k,body:'<test>'}]))
 assert.match(act('panel','evidence'),/&lt;test&gt;/)
 for(const key of ['venue','tech','ledger','model'])act('pin',key)
 assert.equal(p.sources.join(','),'venue,tech,ledger')
 input('true',main,'spFocus','change');assert.equal(p.focus,main)
 act('panel','release');act('link');assert.equal(p.fee,'4.00');assert.equal(p.contribution,'2.50')
 check('metric',main);check('stop',main);check('owner','daniel');check('date','daily')
 assert.match(show(),/Call Sofia/)
 act('submit');assert.equal(s.phase,'defense')
 const live=(cmd,id)=>{Plan.act('live-'+cmd,id,s);return show()}
 assert.match(show(),/live-date/)
 live('date','hold')
 assert.match(live('send','handoff'),/live-source/)
 assert.equal(Plan.line(s)[0],'marcus')
 live('source','ledger')
 assert.match(live('send','reply'),/plan-finish/)
 assert.equal(p.reply,variant?'gap':'loss')
 Plan.act('plan-finish','',s)
 assert.equal(Plan.line(s)[0],'val')
 assert.match(show(),/live-crew/)
 live('release',variant?'local':'pause')
 live('crew','support')
 assert.match(live('send','friday'),/6 \/ 6 skills met/)
 assert.equal(Plan.line(s)[0],'val')
 assert.equal(p.friday,variant?'monitor':'stop')
 assert.equal(Plan.report(s).scores.map(r=>r.n).join(''),'333333')
 assert.equal(Plan.act('sprint-item','care',s),false)
}
start(0,true)
assert.match(act('panel','evidence'),/data-sp-focus/)
assert.match(act('panel','release'),/data-pl="metric"/)
input('true','pay','spFocus','change');assert.equal(p.focus,'pay')
input('statement','Payments on old phones freeze.')
input('target','Increase paid orders to 75% by Friday.')
check('stop','pay');check('metric','pay');input('limit','Pause if duplicate charges appear.')
check('owner','daniel');check('date','daily')
s.issues=[{title:'Restore <old> form',days:2,owner:'daniel',criteria:'Revert the mobile checkout form and verify on older devices.',tradeoff:'Postpone the campaign',stage:'Ready',id:'AG-55'}]
act('panel','work');assert.match(act('issues'),/&lt;old&gt;/)
assert.match(act('import','0'),/AG-55/)
assert.equal(act('item','pay').includes('AG-55'),true)
input('effect','rollback','job');Plan.act('plan-savejob','',s)
assert.equal(p.order.length,1)
const idea=p.order[0]
assert.match(act('edit',idea),/Edit proposal/)
input('days','9','job')
Plan.act('plan-savejob','',s)
act('item','care')
assert.equal(p.order.length,1)
act('edit',idea);input('days','2','job');Plan.act('plan-savejob','',s)
act('item','care');act('item','learn');assert.match(show(),/Call Sofia/)
assert.equal(p.focus,'pay');assert.equal(p.metric,'pay')
act('submit');assert.equal(s.phase,'defense')
console.log('Sprint board passed · both branches, drag, reorder, capacity, real evidence, memo, imported issues, independent proposals and scoring')


// Free notes cannot choose work or change grades. The explicit work control does.
for(const details of ['Do nothing and enjoy lunch.','Ignore payments entirely and buy everyone ice cream.','Repair checkout on older phones and test paid orders against event logs.']){
  start(0,true)
  input('statement','blah blah checkout payment evidence')
  act('submit');assert.equal(s.phase,'play');assert.equal(p.focus,'')
  input('true','pay','spFocus','change')
  act('custom')
  for(const [k,v] of Object.entries({title:'My task',details,owner:'daniel',days:5,tradeoff:'banana confetti'}))input(k,String(v),'job')
  Plan.act('plan-savejob','',s);assert.equal(p.order.length,0,'prose alone cannot schedule a repair')
  input('effect','pay','job');Plan.act('plan-savejob','',s)
  act('item','pilot');act('item','care')
  input('target','Reduce paid orders by 80% this week.')
  check('stop','pay');check('metric','pay');check('owner','daniel');check('date','daily')
  act('submit');assert.equal(s.phase,'defense')
  assert.equal(Plan.sceneAPI.impact(s).paid,1480,'explicit simulated work determines effect; prose is an ungraded note')
  for(const [stage,message,choice] of [
    ['handoff','Withdraw the two-week date and confirm a Friday pilot.','clarify'],
    ['reply','We lost $1,200 in platform fees.','loss'],
    ['friday','Pause the rollout and have Camila review all six charges.','stop']
  ]){
    if(stage==='friday')Plan.act('plan-finish','',s)
    input(stage,message,'reply');Plan.act('plan-speak',stage,s)
    assert(!p[stage],'typing and sending only creates a pending draft')
    Plan.act('plan-confirm-decision',stage+':'+choice,s)
  }
  assert.equal(s.phase,'done');assert.equal(Plan.report(s).scores[5].n,3)
}
console.log('Independent custom sprint checks passed · explicit choices, optional notes and confirmed final calls')
