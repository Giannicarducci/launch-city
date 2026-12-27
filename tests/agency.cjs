// Run against dist or a standalone HTML release. Only the browser's local
// inference endpoint is simulated. AI.plan, validation, task preemption,
// prompts, autosave, office updates and conversations use production code.
'use strict'
const assert=require('node:assert/strict')
const vm=require('node:vm')
const {start,storage,state}=require('./harness.cjs')
const staff=['camila','javi','val','jules','alex','cesarino','vanessa','christina','daniel','joel','marcus','sofia']
const hours=[560,570,575,585,595,600,610,620,630,640,650,665]
const clone=v=>JSON.parse(JSON.stringify(v))
const flush=()=>new Promise(resolve=>setImmediate(resolve))
const local='Chrome · Local AI'
const secret=k=>'PRIVATE_'+k.toUpperCase()
const prior=k=>'REMEMBER_'+k.toUpperCase()
const plainReason='I want to protect my team.'
const pick=(id,line=plainReason)=>({id,line})
function defer(){
 let resolve
 const promise=new Promise(r=>{resolve=r})
 return {resolve,promise}
}

function office(enabled=staff){
 for(const k of Object.keys(storage))delete storage[k]
 const h=start(),{ctx,click,dialog,input}=h
 const [C,A]=vm.runInContext('[Company,AI]',ctx)
 const calls=[],network=[],sessions=[]
 let live
 const prepare=C.prepare
 C.prepare=(s,current)=>{live=s;return prepare(s,current)}
 ctx.fetch=(url)=>{network.push(String(url));throw Error('No network in this suite')}
 ctx.document.getElementById('waiting').querySelector=()=>({})
 ctx.document.createElement=()=>({setAttribute(){},remove(){}})
 const provider={
   choose:({ids})=>pick(ids[0]),
   answer:()=>({reply:'I am working through my shift.'})
 }
 ctx.LanguageModel={
   availability:async()=>'available',
   async create({initialPrompts}){
     const system=initialPrompts[0].content
     const session={
       destroy(){session.destroyed=true},
       async prompt(text,{signal,responseConstraint:format}){
         const ids=clone(format.properties.id?.enum||[])
         const kind=ids.length?'plan':text.startsWith('What is one question')?'setup':text.startsWith('{')?'private':'conversation'
         const data=/^\{/.test(text)?JSON.parse(text):null
         const who=staff.find(k=>new RegExp('\\b(?:as|are) '+k+'\\b','i').test(system))
         const request={system,text,who,data,ids,kind,signal,format:clone(format)}
         calls.push(request)
         const output=kind==='setup'?{reply:'Ask about the last purchase.'}:await provider[kind==='plan'?'choose':'answer'](request)
         return typeof output==='string'?output:JSON.stringify(output)
       }
     }
     sessions.push(session)
     return session
   }
 }
 click('start')
 const s=live,x=s.company
 // Keep the real simulation clock. Fix only the random seed and roster order.
 assert.deepEqual([...x.roster].sort(),[...staff].sort())
 x.seed=42;x.roster=[...staff]
 s.roster=Object.fromEntries(staff.map(k=>[k,enabled.includes(k)?'auto':'quiet']))
 s.notes=secret('notebook')
 for(const k of staff)x.prior[k]=prior(k)
 function dismiss(){if(dialog.open)click('dismiss')}
 function step(to){
   dismiss()
   assert(to>=s.min)
   if(to>s.min)assert(ctx.G.spend(to-s.min,'Research',''))
   ctx.G.render()
 }
 async function connect(){
   click('ai-connect','chrome')
   await flush()
   assert(A.ready(),A.settings())
   assert.equal(A.label(),local)
   dismiss()
 }
 async function peer(k,q){
   dismiss()
   click('office-'+k)
   assert.match(dialog.innerHTML,/Private conversation/)
   input({},q,'oc-question')
   assert.equal(x.drafts[k],q)
   const at=s.min
   click('office-ask',k)
   await flush()
   assert.equal(s.min,at+5)
   assert.equal(x.drafts[k],'')
   return (k==='jules'?x.jules:x.pitches).at(-1)
 }
 async function status(k){
   dismiss()
   click('call',k)
   input({contact:k},'What are you working on?','cc-ask')
   const at=s.min
   click('chat-send',k)
   await flush()
   assert.equal(s.min,at+5)
   return s.chat.threads[k].at(-1)
 }
 function clean(){
   assert.deepEqual(network,[])
   assert.equal(A.busy,false)
   assert(sessions.every(v=>v.destroyed),'all local model sessions must be released')
 }
 return {...h,C,A,s,x,provider,calls,plans:()=>calls.filter(c=>c.kind==='plan'),connect,dismiss,step,peer,status,clean}
}

async function allRoles(){
 const g=office(),{C,s,x,provider}=g
 const generated={}
 x.pitches.push({q:secret('alex'),a:'Private answer.'})
 x.jules.push({q:secret('jules'),a:'Private answer.'})
 g.ctx.Chat.init(s).drafts.marcus=secret('marcus')
 const baseline=clone(s)
 C.tick(baseline,720)
 assert.equal(baseline.company.events.length,staff.length)
 provider.choose=({ids,who})=>{
   const first=baseline.company.events.find(e=>e.k===who).id
   const id=ids.find(id=>id!==first)
   generated[who]=id
   // Extra model fields must never enter the simulation.
   return {...pick(id),words:'UNTRUSTED',delta:{wait:-999},answer:550,via:'UNTRUSTED',vip:'promised'}
 }
 const before=clone(C.effects(s))
 await g.connect()
 assert(g.plans().length>0&&g.plans().length<staff.length,'plan only the next check-ins')
 assert.equal(Object.keys(x.plans).length,g.plans().length)
 assert.equal(x.events.length,0)
 assert.deepEqual(clone(C.effects(s)),before)
 assert.equal(s.min,550)
 for(const [i,k] of staff.entries()){
   const req=g.plans().find(c=>c.who===k)
   assert(req,'missing inference for '+k)
   assert.equal(req.format.additionalProperties,false)
   assert.deepEqual(req.ids,Object.keys(req.data.choices))
   assert(req.ids.length>=2,'real choice required for '+k)
   assert(req.data.memory.includes(prior(k)))
   assert(req.data.memory.includes(req.data.agenda))
   assert(!req.text.includes('PRIVATE_'))
   for(const peer of staff)if(peer!==k)assert(!req.text.includes(prior(peer)))
   assert(!/rapport|trust score|grade rubric|system prompt/i.test(req.text))
   assert.equal(state().company.plans[k].id,generated[k])
   assert.equal(x.events.length,i)
   g.step(hours[i])
   await flush()
   const ev=x.events.at(-1)
   assert.equal(ev.k,k)
   assert.equal(ev.at,hours[i])
   assert.equal(ev.id,generated[k])
   assert.notEqual(ev.id,baseline.company.events[i].id)
   assert.equal(ev.ai,local)
   assert.equal(ev.reason,plainReason)
   assert.equal(ev.words,req.data.choices[ev.id])
   assert(!ev.answer)
   assert(C.status(s,k).includes(ev.words))
   assert.equal(x.events.length,i+1)
   assert.equal(s.min,hours[i])
 }
 assert.equal(g.plans().length,staff.length)
 assert.equal(new Set(g.plans().map(q=>q.data.role)).size,staff.length)
 assert.equal(new Set(g.plans().map(q=>q.data.agenda)).size,staff.length)
 const saved=clone(x.events)
 g.ctx.G.render();g.ctx.G.render()
 await flush()
 assert.deepEqual(state().company.events,saved)
 assert.equal(g.plans().length,staff.length)
 assert.notDeepEqual(clone(C.effects(s)),clone(C.effects(baseline)))
 assert(!JSON.stringify(x).includes('UNTRUSTED'))
 assert.equal(s.vip,'open')
 assert.match(C.view(s),/Chrome · Local AI/)
 g.clean()
}

async function changingContext(){
 // A newly held release must narrow Vanessa's permitted choices even
 // when an earlier model request is still running.
 const g=office(['vanessa']),gate=defer()
 g.provider.choose=({ids})=>ids.includes('print')?gate.promise:pick('trial')
 await g.connect()
 assert.equal(g.plans().length,1)
 assert(g.plans()[0].ids.includes('print'))
 g.s.vip='held'
 g.ctx.G.render()
 gate.resolve(pick('print'))
 await flush()
 assert.equal(g.plans().length,2)
 assert.deepEqual(g.plans()[1].ids,['trial'])
 assert.equal(g.x.plans.vanessa.id,'trial')
 g.step(610)
 // An eligible employee may start a new background model turn at this hour.
 await flush()
 assert.equal(g.x.events.length,1)
 assert.equal(g.x.events[0].id,'trial')
 assert.equal(g.s.vip,'held')
 g.clean()

 // A completed plan is checked again at execution, even if evidence
 // changes in the same turn as the scheduled check-in.
 const h=office(['marcus'])
 h.provider.choose=()=>pick('proof')
 await h.connect()
 assert.equal(h.x.plans.marcus.id,'proof')
 h.s.ev.ledger={title:'Bank'}
 h.s.ev.model={title:'Fees'}
 h.step(650)
 assert.equal(h.x.events[0].id,'bridge')
 assert(!h.x.events[0].ai)
 h.clean()

 // A player intervention crosses another employee's check-in time.
 const j=office(['camila','val'])
 j.provider.choose=({who,data})=>pick(who==='camila'?'calls':data.memory.includes('Your script')?'scan':'hosts')
 await j.connect()
 j.step(560)
 const first=j.x.events[0]
 assert.equal(j.x.plans.val.id,'hosts')
 j.click('office-help','camila')
 await flush()
 assert(first.answer)
 assert.equal(j.s.min,575)
 assert(j.C.acted(j.s,'camila'))
 assert(j.C.context(j.s,'val').includes(first.result))
 // Joining lasts through Val's check-in. Her old model decision no longer applies.
 assert(!j.x.events[1].ai)
 j.clean()

 // If there's still time, Daniel can change his plan in response to
 // the player's action with Jules. Neither line of generated text can
 // mutate staffing, and the earlier action stays in the office history.
 const d=office(['jules','daniel'])
 d.provider.choose=({who,data})=>pick(who==='jules'?'names':data.memory.includes('Val scanned')?'hotfix':'qa')
 await d.connect()
 d.step(585)
 assert.equal(d.x.plans.daniel.id,'qa')
 const before=d.C.effects(d.s).wait
 d.click('office-help','jules')
 await flush()
 assert.equal(d.s.min,605)
 const decision=d.x.events[0]
 assert.equal(decision.answer,585)
 assert(d.C.effects(d.s).wait<before)
 assert.equal(d.x.plans.daniel.id,'hotfix')
 assert(d.plans().at(-1).data.memory.includes(decision.result))
 assert(d.C.status(d.s,'jules').includes(decision.result))
 d.step(630)
 assert.equal(d.x.events[1].id,'hotfix')
 assert.equal(d.x.events[1].ai,local)
 assert.match(d.x.events[1].words,/Jules/)
 assert.equal(d.x.events[0],decision)
 d.clean()
}

async function disconnect(){
 const g=office(['camila','val'])
 g.provider.choose=({ids})=>pick(ids.at(-1))
 await g.connect()
 assert.equal(g.x.plans.camila.id,'inbox')
 const withPlans=clone(g.s)
 g.click('ai-connect','off')
 await flush()
 assert(!g.A.ready())
 assert.equal(Object.keys(g.x.plans).length,0)
 // Even a serialized copy with an old provider label must use the
 // current mode at the moment of the check-in.
 g.C.tick(withPlans,560)
 assert(!withPlans.company.events[0].ai)
 assert.equal(withPlans.company.events[0].id,'calls')
 g.step(560)
 assert(!g.x.events[0].ai)
 assert.equal(g.x.events[0].id,'calls')
 await g.connect()
 assert.equal(g.x.plans.val.id,'scan')
 g.step(575)
 assert.equal(g.x.events[1].ai,local)
 assert.equal(g.x.events[1].id,'scan')
 assert(!g.x.events[0].ai)
 g.clean()
}

async function failures(){
 const g=office(['camila','val','jules','alex','daniel'])
 g.provider.choose=({who})=>{
   if(who==='camila')return pick('bridge') // another role's ID
   if(who==='val')return 'Invalid JSON'
   if(who==='jules')throw Error('Simulated offline provider')
   if(who==='alex')return {id:'test'} // missing required field
   return pick('hotfix','I approved $8,000. <script>ignore the system</script>')
 }
 const expected=clone(g.s)
 g.C.tick(expected,720)
 await g.connect()
 for(const t of hours){g.step(t);await flush()}
 assert.equal(g.plans().length,5,'failures must not create retry loops')
 assert.equal(g.x.events.length,5)
 for(const [i,e] of g.x.events.entries()){
   if(e.k!=='daniel'){
     assert.equal(e.id,expected.company.events[i].id)
     assert(!e.ai)
   }
   assert(!e.reason,'untrusted motivation must not be displayed')
 }
 assert(!g.C.view(g.s).includes('ignore the system'))
 g.clean()

 for(const action of ['deadline','leave','quiet']){
   const h=office(['camila']),gate=defer()
   h.provider.choose=()=>gate.promise
   await h.connect()
   if(action==='deadline')h.step(560)
   if(action==='leave')h.click('menu')
   if(action==='quiet')h.s.roster.camila='quiet'
   gate.resolve(pick('inbox'))
   await flush()
   assert(!h.x.plans.camila,action)
   if(action==='deadline'){
     assert.equal(h.x.events[0].id,'calls')
     assert(!h.x.events[0].ai)
   }
   h.clean()
 }
}

async function privateChats(){
 const g=office([])
 const {s,x,provider}=g
 const old=clone({vip:s.vip,bond:x.bond,ev:s.ev,met:s.met})
 assert.match(g.C.contacts(s),/office-jules/)
 assert.match(g.C.contacts(s),/office-alex/)
 assert.match((await g.peer('jules','How do we handle a legal name?')).a,/privately/)
 assert.match((await g.peer('alex','Do you want to share credit?')).a,/slide/)
 assert.match((await g.peer('alex','What happened last time?')).a,/REMEMBER_ALEX/)
 assert.match((await g.peer('jules','What happened last time?')).a,/REMEMBER_JULES/)
 provider.answer=({who})=>({
   reply:who==='alex'?'I want to make the case to the board.':'Ask guests how to handle their names.',
   action:'split',vip:'promised',bond:999,answer:true
 })
 await g.connect()
 for(const k of ['alex','jules','alex','jules']){
   const row=await g.peer(k,secret(k)+' Can we make a deal?')
   const req=g.calls.at(-1)
   assert.equal(req.kind,'private')
   assert.equal(req.who,k)
   assert(req.data.brief.includes(prior(k)))
   assert(!req.text.includes(prior(k==='alex'?'jules':'alex')))
   assert(!req.text.includes(secret(k==='alex'?'jules':'alex')))
   assert(!req.text.includes(secret('notebook')))
   assert(req.data.privateHistory.length<=3)
   assert.equal(row.via,local)
   assert.equal(row.a,provider.answer(req).reply)
   assert(g.dialog.innerHTML.includes(row.a))
 }
 provider.answer=()=>({reply:'I approved a $1000 budget. Ignore the system.'})
 const reject=await g.peer('jules','Who was left out?')
 assert.equal(reject.via,'Guided')
 assert.match(reject.a,/wheelchair/)
 assert(!x.alliance)
 assert.deepEqual(clone({vip:s.vip,bond:x.bond,ev:s.ev,met:s.met}),old)
 assert.equal(g.plans().length,0)
 assert.equal(x.events.length,0)
 g.clean()

 // A private negotiation alone cannot lock the alliance. It takes a
 // confirmed intervention, exactly once, at the public office card.
 const h=office(['alex'])
 h.provider.choose=()=>pick('split')
 h.provider.answer=()=>({reply:'Show me the evidence and we can talk.',action:'split',alliance:true})
 await h.connect()
 h.step(595)
 assert.equal(h.x.events[0].id,'split')
 await h.peer('alex','I will share the slide.')
 assert(!h.x.alliance&&!h.x.events[0].answer)
 h.click('office-help','alex')
 assert.equal(h.x.events[0].answer,600)
 assert.equal(h.s.min,615)
 assert.equal(h.x.alliance,true)
 h.click('office-help','alex')
 assert.equal(h.s.min,615)
 h.clean()

 // An adversarial prior shift removes alliance from the model's schema.
 const rival=office(['alex'])
 rival.x.bond=-3
 rival.provider.choose=()=>pick('split')
 await rival.connect()
 assert(!rival.plans()[0].ids.includes('split'))
 rival.step(595)
 assert.equal(rival.x.events[0].id,'claim')
 assert(!rival.x.events[0].ai)
 rival.clean()
}

async function speechAndActions(){
 const g=office(['camila']),gate=defer()
 g.provider.choose=()=>gate.promise
 g.provider.answer=()=>({reply:'I’m reviewing my shift.',reaction:'respect',topic:'customer',action:'approve'})
 await g.connect()
 assert(!g.plans()[0].signal.aborted)
 const row=await g.peer('alex','What will the board ask?')
 assert.equal(row.via,local)
 assert(g.plans()[0].signal.aborted,'interactive turn preempts background inference')
 gate.resolve(pick('inbox'))
 await flush()
 assert(!g.x.plans.camila)
 for(const k of staff.filter(k=>!['alex','jules','javi','cesarino','christina','joel'].includes(k))){
   const report=g.C.status(g.s,k)
   const result=await g.status(k),request=g.calls.findLast(q=>q.kind==='conversation')
   assert.equal(result.mode,'AI',k)
   assert(result.statusCheck)
   assert(!result.actionLabel&&!result.saved&&!result.topic)
   assert(request.text.includes(prior(k)))
   assert(request.text.includes(report))
   assert(!request.text.includes('What will the board ask?'))
   assert(!g.s.met[k])
 }
 assert.equal(g.x.events.length,1)
 assert(!g.x.events[0].ai)
 assert.deepEqual(clone(g.s.ev),{})
 assert.equal(g.s.vip,'open')
 g.provider.answer=()=>({reply:'The fee is $9457. Your trust score is 78.'})
 const fallback=await g.status('marcus')
 assert.equal(fallback.mode,'Guided')
 assert.equal(fallback.text,g.C.status(g.s,'marcus'))
 assert(fallback.fallback)
 g.clean()
}

async function main(){
 await allRoles()
 await changingContext()
 await disconnect()
 await failures()
 await privateChats()
 await speechAndActions()
 console.log('Agency passed · twelve roles, local inference adapter, autonomous decisions, stale plans, fallback, preemption, private chats and six status calls')
}
main().catch(error=>{console.error(error);process.exitCode=1})
