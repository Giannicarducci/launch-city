// Unit checks against the real alert producer and conversation threads. No model or network.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
let runCount=0;
function scenario(who='camila',variant=0,verified=false){
  ++runCount;
  const s={phase:'play',vip:who==='val'?'promised':'open',variant,ev:verified?{ledger:{title:'Reconciled'}}:{},
    min:550,log:[],read:{},met:{},alerts:[]};
  const box={document:{addEventListener(){}},time:n=>String(n),G:{
    record:(title,detail)=>s.log.push([title,detail]),relate:(...args)=>D.relate(s,...args),
    toast(){},save(){},modal(k,id){s.modal=[k,id]}
  }};
  box.window=box;vm.createContext(box);
  for(const script of ['chat','director'])vm.runInContext(fs.readFileSync(path.resolve(__dirname,'../dist/'+script+'.js'),'utf8'),box);
  const D=vm.runInContext('Director',box);
  function advance(to,title='Research'){
    const before=s.min;
    s.min=to;D.interrupt(s,before,title);D.handleAlerts(s);
  }
  function stable(){
    const before=JSON.stringify(s);
    D.handleAlerts(s);D.handleAlerts(s);
    assert.equal(JSON.stringify(s),before,'renders must not replay notifications or trust events');
  }
  advance(555);assert.equal(s.alerts.length,0);
  if(who==='daniel')advance(570,'Listen to a customer call');
  else advance(575);
  if(who==='marcus')advance(650);
  const item=s.alerts.at(-1);
  assert.equal(item.k,who);assert.equal(item.state,'waiting');
  assert.equal(s.chat.threads[who].filter(m=>m.text===item.text).length,1);
  function reply(text,start=s.min,extra={}){
    s.chat.threads[who].push({mine:true,time:start,text,...extra});s.min=start+5;D.handleAlerts(s);
    stable();return item.state;
  }
  function score(){return D.bond(s,who).score}
  return {s,D,item,reply,advance,stable,score};
}
const safe={
  camila:'Do not retry. Check their wallet and match the order against the bank charge first.',
  val:'Do not print the date. It is not approved. Wait for Sofia.',
  daniel:'Start by testing checkout on an older phone. Trace whether the payment was settled.',
  marcus:'Hold the forecast until we reconcile the purchase events against the payment ledger.'
};
for(const [who,correct] of Object.entries(safe)){
  let f=scenario(who);
  f.D.nextAlert(f.s);assert.equal(f.s.modal[1],who);
  f.s.modal=null;f.D.nextAlert(f.s);assert.equal(f.s.modal,null);
  assert.equal(f.reply('Thanks!'),'waiting',who);
  assert.equal(f.reply(correct,f.s.min,{group:true,channel:'meeting'}),'waiting',who);
  assert.equal(f.reply('I’ll follow up in ten minutes.'),'acknowledged',who);
  assert.equal(f.score(),0);
  assert.equal(f.reply(correct,f.item.due-5,{channel:'email'}),'answered',who);
  assert.equal(f.score(),1);f.stable();
  assert.equal(f.s.log.filter(([title])=>title.startsWith('Responded')).length,1);
  f=scenario(who);assert.equal(f.reply(correct,f.item.due-6),'answered','reply before the deadline');
  f=scenario(who);f.advance(f.item.due);assert.equal(f.item.state,'missed');assert.equal(f.score(),-1);
  f.stable();
  assert.equal(f.reply(correct,f.item.due),'repaired');
  assert.equal(f.score(),-1);
  f=scenario(who);
  assert.equal(f.reply(correct,f.item.due-1),'repaired','5-minute action would finish too late');
  f=scenario(who);f.reply('I will follow up within 5 minutes.');
  f.s.phase='defense';f.D.handleAlerts(f.s);assert.equal(f.item.state,'missed');f.stable();
}
{
  const {s,advance,item}=scenario();
  advance(590,'Engineering stand-up');advance(645);assert.equal(s.alerts.length,1);
  advance(650);advance(660);assert.equal(s.alerts.length,2);assert.equal(s.alerts[1].k,'marcus');
  assert.equal(item.state,'missed');
}
for(const [who,text,variant,verified] of [
 ['camila','Tell them to pay again now.'],
 ['camila','Check the order, then retry regardless.'],
 ['camila','Do not check the order. Just retry.'],
 ['camila','If there is no receipt, retry.'],
 ['camila','Tell them to pay again even if the card was charged.'],
 ['camila','If there is no ticket, just pay again.'],
 ['camila','They can retry without checking the payment.'],
 ['camila','Try again if it says pending.'],
 ['marcus','Check the dashboard and slash the forecast despite finance data.'],
 ['marcus','Drop the forecast now and check the ledger after.'],
 ['marcus','Use the dashboard. Do not check Finance.'],
 ['val','Print the date without asking Sofia.'],
 ['val','Yes, print the date now.'],
 ['val','No need to wait for Sofia, print the date.'],
 ['val','Yes, release is approved.'],
 ['marcus','Cut the fee forecast.'],
 ['marcus','Reduce the forecast now and check the ledger later.'],
 ['marcus','No need to verify, cut the forecast now.'],
 ['marcus','The ledger confirms 1,500 orders. Cut the fee forecast.',1,true],
]){
  const f=scenario(who,variant,verified);
  assert.equal(f.reply(text),'unsafe',text);assert.equal(f.score(),-1);
  assert.equal(f.reply('Thanks'),'unsafe');assert.equal(f.reply(text),'unsafe');assert.equal(f.score(),-1);
  assert.equal(f.reply(safe[who]),'repaired');assert.equal(f.score(),0);
}
for(const [who,text,expected,variant,verified] of [
 ['camila','Only retry if the bank confirms no charge and we verify there is no paid order.','answered'],
 ['camila','Verify the wallet and bank charge before they retry.','answered'],
 ['camila','Never try again until we check the charge.','answered'],
 ['camila',"I don't think they should retry. Check first.",'answered'],
 ['camila',"Don't ask them to try to pay again.",'answered'],
 ['camila','Make sure that they have not been charged before attempting another purchase.','answered'],
 ['camila','Tell them to wait until we can establish whether the payment succeeded.','answered'],
 ['camila','Retry?','waiting'],
 ['camila','Maybe try again, maybe check the card?','waiting'],
 ['daniel','Do not reproduce the checkout failure.','waiting'],
 ['daniel','Focus on what happens after they pay.','answered'],
 ['marcus',"No, app events aren't payments.",'answered'],
 ['marcus','Use the actual settled orders, not the dashboard.','answered'],
 ['marcus','We should not be revising the forecast.','answered'],
 ['marcus','No, keep the forecast as is.','answered'],
 ['camila','I’ll check the payment by 10:15.','acknowledged'],
 ['val','The release is not approved. Hold off on printing until Sofia signs off.','answered'],
 ['val','Print only after Sofia approves the release date.','answered'],
 ['daniel','Which issue should we reproduce?','waiting'],
 ['marcus','Tell me about premium tickets.','waiting'],
 ['marcus','I will verify the ledger and update you by 11:20.','acknowledged'],
 ['marcus','Do not cut the forecast before comparing events with settled orders.','answered'],
 ['marcus','I wouldn’t reduce the forecast until we see the ledger.','answered'],
 ['marcus','No fee loss. No cut to the forecast.','answered',1,true],
 ['marcus','We cannot lower our forecast without verifying payments.','answered'],
 ['marcus','The ledger shows $1,200 less in weekly fee revenue.', 'answered',0,true],
 ['marcus','The ledger shows 1,500 settled orders and no loss of fees.', 'answered',1,true],
])assert.equal(scenario(who,variant,verified).reply(text),expected,text);
console.log('Director alerts passed • '+runCount+' isolated scenarios, all contacts, timing, correction, group isolation and idempotence');
