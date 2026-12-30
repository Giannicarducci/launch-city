// Request completion requires an authored selection and explicit readback
// confirmation. Free text and model classifications cannot award work credit.
'use strict'
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict')
let count=0
function scenario(who='camila',variant=0,verified=false){
 ++count
 const s={phase:'play',vip:who==='val'?'promised':'open',variant,ev:verified?{ledger:{title:'Reconciled'}}:{},min:550,log:[],read:{},met:{},alerts:[],contact:who}
 const box={document:{addEventListener(){}},time:n=>String(n),esc:x=>String(x).replace(/</g,'&lt;'),face:()=>'',G:{
  record:(title,detail)=>s.log.push([title,detail]),relate:(...args)=>D.relate(s,...args),
  spend(n,title,detail){s.min+=n;s.log.push([title,detail]);return true},toast(){},save(){},modal(k,id){s.modal=[k,id]}
 }}
 box.window=box;vm.createContext(box)
 for(const script of ['chat','director'])vm.runInContext(fs.readFileSync(path.resolve(__dirname,'../dist/'+script+'.js'),'utf8'),box)
 const D=vm.runInContext('Director',box)
 function advance(to,title='Research'){const before=s.min;s.min=to;D.interrupt(s,before,title);D.handleAlerts(s)}
 function stable(){const before=JSON.stringify(s);D.handleAlerts(s);D.handleAlerts(s);assert.equal(JSON.stringify(s),before,'Request effect replayed')}
 advance(555);assert.equal(s.alerts.length,0)
 advance(who==='daniel'?570:575,who==='daniel'?'Listen to a customer call':'Research')
 if(who==='marcus')advance(650)
 const item=s.alerts.at(-1),key=item.k+':'+item.time+':'+item.due
 assert.equal(item.k,who);assert.equal(item.state,'waiting')
 function reply(text,start=s.min,extra={}){s.chat.threads[who].push({mine:true,time:start,text,...extra});s.min=start+5;D.handleAlerts(s);stable();return item.state}
 function choose(choice,start=s.min){
  s.min=start
  const before={min:s.min,met:JSON.stringify(s.met),score:D.bond(s,who).score}
  D.act(s,'pick',key+'|'+choice)
  assert.equal(s.min,before.min);assert.equal(JSON.stringify(s.met),before.met);assert.equal(D.bond(s,who).score,before.score)
  assert(D.controls(s,who).includes('Confirm action'))
  D.act(s,'confirm',key);stable();return item.state
 }
 return {s,D,item,key,reply,choose,advance,stable,score:()=>D.bond(s,who).score}
}
const safe={camila:'verify',val:'withhold',daniel:'test',marcus:'keep'}
const unsafe={camila:'retry',val:'print',daniel:'skip',marcus:'guess'}
const text={
 camila:'Check the bank and order. Do not retry the payment until we know.',
 val:'Do not print the date. It is not approved. Wait for Sofia.',
 daniel:'Start by testing checkout on an older phone and trace the payment.',
 marcus:'Hold the forecast until Finance reconciles purchase events and the payment ledger.'
}
for(const who of Object.keys(safe)){
 let f=scenario(who)
 f.D.nextAlert(f.s);assert.equal(f.s.modal[1],who)
 for(const message of [text[who],'asdf check order ledger Monday 100', 'Thanks!', 'banana banana phone payment']){
  assert.equal(f.reply(message), 'waiting','Text alone completed '+who+' request')
  assert(!f.s.met[who]);assert.equal(f.score(),0)
 }
 assert.match(f.D.controls(f.s,who),/typed message alone does not complete/)
 const before=JSON.stringify(f.s)
 f.D.act(f.s,'confirm',f.key);f.D.act(f.s,'pick',f.key+'|__proto__');f.D.act(f.s,'pick','stale|'+safe[who])
 assert.equal(JSON.stringify(f.s),before)
 f.s.contact='sofia';f.D.act(f.s,'pick',f.key+'|'+safe[who]);assert.equal(JSON.stringify(f.s),JSON.stringify({...JSON.parse(before),contact:'sofia'}));f.s.contact=who
 f.D.act(f.s,'pick',f.key+'|'+safe[who]);f.D.act(f.s,'cancel',f.key);assert(!f.item.pendingDecision)
 assert.equal(f.choose(safe[who],f.item.due-5),'answered');assert.equal(f.score(),1);assert(f.s.met[who])
 const completed=JSON.stringify(f.s);f.D.act(f.s,'pick',f.key+'|'+unsafe[who]);f.D.act(f.s,'confirm',f.key);assert.equal(JSON.stringify(f.s),completed)
 f=scenario(who);f.advance(f.item.due);assert.equal(f.item.state,'missed');assert.equal(f.score(),-1)
 assert.equal(f.reply(text[who]),'missed');assert.equal(f.score(),-1)
 assert.equal(f.choose(safe[who]),'repaired');assert.equal(f.score(),-1)
 f=scenario(who);assert.equal(f.choose(unsafe[who]),'unsafe');assert.equal(f.score(),-1);assert(!f.s.met[who])
 assert.equal(f.reply(text[who]),'unsafe','Typed correction bypassed confirmation')
 assert.equal(f.choose(safe[who]),'repaired');assert.equal(f.score(),0);assert(f.s.met[who])
 f=scenario(who);assert.equal(f.choose('ack'),'acknowledged');assert.equal(f.score(),0);assert(!f.s.met[who]);f.advance(f.item.due);assert.equal(f.item.state,'missed')
 f=scenario(who);assert.equal(f.choose(safe[who],f.item.due-1),'repaired');assert.equal(f.score(),0)
 f=scenario(who)
 const meta={alertDecision:{request:f.key,choice:safe[who],confirmed:true}}
 assert.equal(f.reply(text[who],f.s.min,{...meta,group:true}),'waiting')
 assert.equal(f.reply(text[who],f.s.min,{...meta,mine:false}),'waiting')
 assert.equal(f.reply(text[who],f.s.min,{assignment:{state:'answered',action:safe[who]}}),'waiting')
 f.s.phase='defense';f.D.act(f.s,'pick',f.key+'|'+safe[who]);assert(!f.item.pendingDecision);f.D.handleAlerts(f.s);assert.equal(f.item.state,'missed')
}
for(const variant of [0,1]){
 const f=scenario('marcus',variant,true)
 assert(f.D.controls(f.s,'marcus').includes('|report'))
 assert.equal(f.choose('report'),'answered');assert.equal(f.score(),1)
 assert.match(f.item.message,variant?/\$0/:/\$1,200/)
}
{
 const f=scenario('marcus')
 const before=JSON.stringify(f.s)
 f.D.act(f.s,'pick',f.key+'|report');assert.equal(JSON.stringify(f.s),before,'Unopened evidence enabled a report')
}
console.log('Director request decisions passed · '+count+' scenarios, typed keyword bypass blocked, authored readbacks, timing, wrong choices, correction, group/model isolation and exact-once credit')
