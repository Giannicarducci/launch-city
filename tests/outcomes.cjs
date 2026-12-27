// Exercise actual Plan decisions, Friday dispatches and Culture/Director state.
// No LLM, audio, network or browser required.
'use strict'
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict')
const keys=['marcus','val','camila','daniel','vanessa','sofia']
let active
const scope={
  document:{addEventListener(){},querySelector(){return null},querySelectorAll(){return []}},
  requestAnimationFrame:f=>f(),
  Chat:{people:Object.fromEntries(keys.map(key=>[key,{name:key[0].toUpperCase()+key.slice(1)}]))},
  G:{time:x=>String(x),icon:()=>'',face:()=>'',esc:String,cue(){},toast(){},
     relate:(...args)=>scope.Director.relate(active,...args),
     record:(title,detail)=>active.log.unshift({title,detail}),
     bond(){throw Error('Outcome evaluation must never read active-session bonds')}}
}
scope.window=scope
vm.createContext(scope)
for(const name of ['plan','oncall','culture','director','outcomes']) {
  const module=fs.readFileSync(path.join(__dirname,'../dist',name+'.js'),'utf8')
  vm.runInContext(module,scope)
}
vm.runInContext('Object.assign(window,{Outcomes,OnCall,Culture,Director})',scope)
const {Plan,Outcomes,Culture}=scope
const api=Plan.sceneAPI
function state(options={}) {
  const {v=0,project=v?'count':'pay',vip='held',handoff='clarify',ledger=true,
         reply=ledger?(v?'gap':'loss'):'ask',friday,owner='daniel',custom={},alerts=[],dispatch}=options
  const main=v?'count':'pay'
  active={started:true,phase:'defense',page:'plan',min:720,variant:v,ev:{},log:[],alerts,vip,
    chat:{threads:{},promises:{}},met:{val:true},room:[],relations:{},culture:{seed:{daniel:4}}}
  const s=active
  const evidence=['customer','tickets','goal','sales','model','authority','venue','test','tech','bugs']
  if(ledger)evidence.push('ledger')
  for(const k of evidence)s.ev[k]={title:k,body:k}
  const extra={}
  if(['rollback','audit'].includes(project))extra[project]={title:'Personal idea',days:2,effect:project,owner:'daniel',...custom}
  s.plan={focus:main,sources:ledger?['ledger','tech','venue']:['tech','venue'],order:[project,'care','pilot'],
    metric:main,stop:main,owner,fee:'4',contribution:'2.50',date:'daily',rationale:'',
    words:{},responses:{},typing:{},custom:extra,read:{metric:main,stop:main,focus:main,guard:true,target:true}}
  api.init(s)
  api.deliver(s,'handoff',handoff)
  api.deliver(s,'reply',reply)
  Plan.act('plan-finish','',s)
  assert.equal(s.phase,'friday')
  if(dispatch){
    for(const [cmd,id] of Object.entries(dispatch))Plan.act('live-'+cmd,id,s)
    Plan.act('live-send','friday',s)
  }else api.deliver(s,'friday',friday||api.followup(s).expected)
  assert.equal(s.phase,'done')
  return s
}
function check(s) {
  const before=JSON.stringify(s)
  const r=Outcomes.evaluate(s)
  assert.equal(JSON.stringify(s),before)
  assert.deepEqual(Outcomes.evaluate(s),r)
  for (const k of ['id','title','verdict','tone','project','review','observation','career','next']) {
    assert.equal(typeof r[k],'string',k)
    assert(r[k].length>0)
  }
  assert(r.review.startsWith(r.observation))
  assert.equal(r.ready,Plan.report(s).scores.filter(v=>v.n>=2).length)
  assert.equal(r.people.length,6)
  assert.equal(new Set(r.people.map(x=>x.key)).size,6)
  assert(r.why.length>=4)
  for(const {action,label,result,tone} of r.why) {
    assert(action&&label&&result)
    assert(['strong','mixed','risk'].includes(tone))
  }
  assert.equal(r.why.at(-1).result,scope.OnCall.outcome(s,api).text)
  for (const {key,trust,comment,rapport,delta,mood,reason} of r.people){
    assert(keys.includes(key)&&trust&&comment&&mood&&reason)
    assert(rapport>=0&&rapport<=100)
    assert.equal(rapport-50-(s.culture.seed[key]||0),delta)
  }
  assert(!/undefined|NaN|\[object Object\]/.test(JSON.stringify(r)))
  return r
}

const examples=[
  [{},'contained','Release paused'],
  [{v:1},'delivered','Tracking fixed on time'],
  [{project:'rollback'},'delivered','Rollback live on time'],
  [{project:'audit',v:1},'manual','Manual checks live'],
  [{project:'learn'},'developing','Repair delayed'],
]
for(const [options,id,project] of examples){
  const r=check(state(options))
  assert.equal(r.id,id)
  assert.equal(r.project,project)
  assert.equal(r.tone,id==='developing'?'mixed':'strong')
}
const conditions=[
  [{vip:'promised'},'contained'],[{handoff:'commit'},'overpromise'],[{handoff:'vague'},'split'],
  [{v:1,handoff:'commit'},'overpromise'],[{v:1,reply:'loss'},'forecast'],
  [{owner:'me'},'scope'],[{project:'rollback',custom:{unclear:true}},'scope'],
  [{alerts:[{k:'camila',time:575,due:630,state:'missed'}]},'deadline'],
  [{alerts:[{k:'camila',time:575,due:630,state:'unsafe',message:'Retry now'}]},'warning'],
  [{alerts:[{k:'camila',time:575,due:630,state:'repaired',message:'Check the ledger.'}]},'contained'],
  [{dispatch:{crew:'support',release:'pause'}},'contained'],
  [{dispatch:{crew:'engineer',release:'pause'}},'charge-recovery'],
  [{dispatch:{crew:'support',release:'all'}},'charge-recovery']
]
for(const [options,id] of conditions)assert.equal(check(state(options)).id,id)
{
  const s=state({v:1})
  const x=check(s)
  const teamAlert=s.chat.threads.daniel=[{mine:true,time:570,text:'Go away',social:'hostile'}]
  const y=check(s)
  assert.equal(y.id,'conduct')
  assert.equal(x.project,y.project)
  assert.equal(x.ready,y.ready)
  assert.equal(y.people[0].key,'daniel')
  teamAlert.push({mine:true,time:575,text:'I apologize.',social:'repair'})
  const z=check(s)
  assert.equal(z.id,'delivered')
  assert(z.people.find(p=>p.key==='daniel').rapport>y.people[0].rapport)
  for (const k of keys) scope.Director.bond(s,k)
  const culture=Culture.sync(s)
  for (const person of z.people) assert.equal(person.rapport,culture.people[person.key].score)
}
{
  const s=state({v:1,project:'audit'})
  s.plan.custom.audit.title='<external text>'
  s.plan.words.friday='Do a different thing <external text>'
  s.plan.responses.friday={text:'unverified <external text>',ai:true}
  const r=check(s)
  assert(r.why.some(x=>x.action.includes('<external text>')))
  for(const text of [r.review,r.title,r.verdict,r.project,r.career,r.next,...r.why.map(w=>w.result)])assert(!text.includes('<external text>'))
}
{
  const s=state()
  s.plan.oncall={forecast:{source:'events',unit:4,change:1200}}
  assert.equal(check(s).id,'contained')
  assert.match(check(s).why.find(x=>x.label.includes('Fee forecast')).result,/Cite settled orders/)
  assert.equal(check(state({v:1,ledger:false,reply:'gap'})).id,'forecast')
  assert.equal(check(state({ledger:false,reply:'ask'})).id,'contained')
  const r=check(state({v:1,vip:'repaired'}))
  assert.match(r.review,/corrected/)
}
let count=0
for (const [base] of examples)for(const handoff of ['vague','clarify','commit'])
  for (const reply of ['loss','gap','gross','ask','unknown'])
    for (const friday of ['expand','other','fix','stop','reconcile','monitor']){
      const s=state({...base,handoff,reply,friday})
      const r=check(s)
      if(!api.followup(s).ok)assert.equal(r.tone,'risk')
      if(handoff!=='clarify')assert.notEqual(r.tone,'strong')
      count++
    }
console.log('Career outcomes passed. '+count+' decision combinations plus alert, conduct, replay and delivery checks.')
