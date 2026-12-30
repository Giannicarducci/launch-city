// Free prose cannot select a graded decision, manufacture work, or commit a call.
'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const events={},messages=[]
const env={window:{},requestAnimationFrame:f=>f(),document:{addEventListener(k,f){events[k]=f},querySelector(){return null},querySelectorAll(){return[]}},
 G:{face(){return''},icon(){return''},esc:String,time:String,save(){},record(){},render(){},relate(){},bond(){return{history:[]}},toast:m=>messages.push(m)}}
vm.createContext(env)
vm.runInContext(fs.readFileSync(path.join(__dirname,'../dist/plan.js'),'utf8'),env)
const P=env.window.Plan
let s
const act=(a,id='')=>{P.act('plan-'+a,id,s);return P.view(s)}
const input=(k,value,field='pl',type='input')=>events[type]({target:{dataset:{[field]:k},value}})
function fresh(){
 s={phase:'play',page:'plan',min:620,variant:0,independent:true,vip:'held',met:{val:true},ev:Object.fromEntries(['customer','tickets','venue','tech','ledger','model','goal','bugs','test','authority'].map(k=>[k,{title:k,body:k,source:'Record'}]))}
 P.view(s)
}
function prepare(focus='pay'){
 act('focus',focus);for(const k of ['ledger','tech','venue'])act('source',k)
 for(const k of ['pay','pilot','care'])act('item',k)
 act('metric','pay');input('stop','pay','pl','change');input('owner','daniel','pl','change');input('date','daily','pl','change')
 input('fee','4');input('contribution','2.5');act('step','3');act('submit');assert.equal(s.phase,'defense')
}
function confirm(key,text,code){
 input(key,text,'reply');act('speak',key)
 assert(!s.plan[key],'submitting prose only creates a pending draft')
 assert.match(P.view(s),/Choose the action to confirm/)
 act('confirm-decision',key+':'+code);assert.equal(s.plan[key],code)
 assert.equal(s.plan.decisionNotes[key],text)
}
fresh()
for(const k of ['statement','target','limit','rationale'])input(k,'checkout payment evidence 1000 because banana confetti')
act('next');assert.equal(s.plan.step,0);assert.equal(s.plan.focus,'');assert.equal(s.plan.metric,'')
assert.match(P.view(s),/Notes are saved, not graded/)
act('newjob')
for(const [k,v] of Object.entries({title:'Repair checkout',details:'Repair checkout payment form and evidence',tradeoff:'because priorities',owner:'daniel',days:'5'}))input(k,v,'job')
act('savejob');assert.equal(s.plan.order.length,0);assert(s.plan.draft)
assert.match(messages.at(-1),/keyword confetti/)
act('canceljob');prepare()
const before=JSON.stringify([s.phase,s.min,s.plan.handoff,s.log,s.relations])
input('handoff','banana confetti purple dancing','reply');act('speak','handoff')
assert.equal(JSON.stringify([s.phase,s.min,s.plan.handoff,s.log,s.relations]),before)
assert.match(messages.at(-1),/office translator/)
input('handoff','No VIP date until Sofia approves.','reply');act('speak','handoff')
input('handoff','Different draft','reply');act('confirm-decision','handoff:clarify');assert(!s.plan.handoff,'a stale readback cannot commit')
confirm('handoff','No VIP date until Sofia approves.','clarify')
confirm('reply','We lost $1,200 in weekly fees from settled orders.','loss')
act('finish');confirm('friday','Pause the rollout. Camila will contact buyers and review all six charges.','stop')
assert.equal(s.phase,'done')
const grade=JSON.stringify(P.report(s).scores)
for(const k of ['statement','target','limit','rationale'])s.plan[k]='nonsense 999 because evidence'
assert.equal(JSON.stringify(P.report(s).scores),grade,'notes cannot change skill scores after structured choices')
const accepted=s.plan.read.focus;s.plan.read.focus='count'
assert(P.report(s).scores.find(r=>r.label==='Set direction').n<2,'a wrong explicit diagnosis is not rescued by keyword-rich prose')
s.plan.read.focus=accepted
console.log('Structured decisions passed · no word-count pass, no inferred work, nonsense redirect, stale confirmation, correct and wrong choices, ungraded notes')
