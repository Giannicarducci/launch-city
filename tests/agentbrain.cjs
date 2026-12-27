'use strict'
const {start,storage,state}=require('./harness.cjs')
const vm=require('node:vm'),assert=require('node:assert/strict')
const clone=s=>JSON.parse(JSON.stringify(s))
const pause=()=>new Promise(res=>setImmediate(res))
function fresh(){
 for(const k in storage)delete storage[k]
 const g=start(),[C,A,AI]=vm.runInContext('[Company,Agents,AI]',g.ctx)
 let s
 const original=C.prepare
 C.prepare=(v,c)=>{s=v;return original(v,c)}
 vm.runInContext('Math.random=()=>.342',g.ctx)
 g.click('start')
 return {s,g,C,A,AI}
}
{
 const {s,C,A}=fresh()
 const n=s.company.network
 s.roster={...s.roster,jules:'quiet'}
 C.tick(s,555)
 assert.equal(n.jobs.door.stage,'verify')
 s.roster.jules='auto'
 C.tick(s,585)
 assert.equal(n.jobs.door.stage,'done')
 const val=clone(fresh().s)
 val.roster={marcus:'quiet'}
 const q=val.company.network
 q.people.val.knows.push('ledger')
 C.tick(val,720)
 for(const job of ['books','retry']){
   if(q.jobs[job]){
    assert.equal(q.jobs[job].reviewer,'marcus','reading a record does not confer sign-off rights')
    assert(!q.ledger[job])
   }
 }
 assert.equal(A.opinion(val,'val').knows.includes('ledger'),true)
 assert.equal(C.led(val),0)
}
{
 const {s,C,A}=fresh()
 const base=s.company.network
 const cases=['rush','refunds','relay','ledger','access','outage']
 let total=0,rejected=0,signed=0,objections=0,holds=0
 const signatures=new Set(),workers=new Set()
 for(let i=0;i<48;i++)for(const kind of cases){
   const snap=clone(s)
   snap.company.seed=i+1;snap.company.caseId=kind
   delete snap.company.network
   const n=A.ensure(snap)
   snap.roster=Object.fromEntries(Object.keys(base.people).map((k,ix)=>[k,['auto','auto','kind','adversarial','driven','auto','quiet'][(ix+i)%7]]))
   if(i%2===0)A.reserve(snap,['camila','daniel'],25)
   const slow=clone(snap)
   C.tick(snap,720)
   for(let t=555;t<=720;t+=5){slow.min=t;C.tick(slow)}
   assert.equal(JSON.stringify(n),JSON.stringify(slow.company.network))
   const billed=new Set()
   for(const row of n.log.filter(l=>l.work)){
    assert.notEqual(snap.roster[row.k],'quiet')
    const key=row.k+row.at
    assert(!billed.has(key));billed.add(key);workers.add(row.k)
    if(row.verb==='challenge')objections++
   }
   for(const [id,j] of Object.entries(n.jobs)){
    assert(['blocked','done','declined'].includes(j.stage))
    assert.equal(j.stage==='done',!!n.ledger[id])
    if(j.stage==='done'){
     signed++
     assert.notEqual(j.author,j.reviewer)
     assert.equal(j.signedBy,j.reviewer)
     const work=n.log.filter(l=>l.job===id)
     assert(work.find(l=>l.verb==='verify').at<j.closed)
     assert.equal(work.filter(l=>l.done).length,1)
     assert.equal(work.at(-1).k,j.authority)
    }else if(j.stage==='declined')rejected++
    else holds++
   }
   for(const p of Object.values(n.people))assert(p.minutes+p.booked<=60)
   assert.equal(C.led(snap),0)
   assert.equal(Object.keys(snap.ev).length,0)
   signatures.add(JSON.stringify(A.effects(snap)))
   total++
 }
 assert.equal(workers.size,12)
 assert(signatures.size>8&&signed&&rejected&&objections&&holds)
 console.log('Agent stress test', {total,signatures:signatures.size,signed,rejected,objections,holds})
}
{
 // Simulate the timer used in Let them work. The clock must stop at a modal
 // or navigation and any orphaned callback must be harmless.
 const {g,s}=fresh(),callbacks=new Map()
 let next=1
 g.ctx.setTimeout=(f,t)=>{const id=next++;if(t===4500)callbacks.set(id,f);return id}
 g.ctx.clearTimeout=id=>callbacks.delete(id)
 g.click('agents-open');g.click('agents-watch')
 assert.equal(callbacks.size,1)
 const step=[...callbacks.values()][0]
 step()
 assert.equal(s.min,555)
 const stale=[...callbacks.values()][0]
 g.click('nav','office')
 stale()
 assert.equal(s.min,555)
 assert.equal(callbacks.size,0)
 assert.equal(state().page,'office')
}
async function model(mode){
 const {g,C,s,A,AI}=fresh()
 g.ctx.document.getElementById('waiting').querySelector=()=>({})
 const requests=[]
 g.ctx.LanguageModel={availability:async()=>'available',create:async()=>({destroy(){},async prompt(text,{responseConstraint:m}){
   if(m.properties.id)return JSON.stringify({id:m.properties.id.enum[0],line:'I want the team to be ready.'})
   if(!m.properties.action)return JSON.stringify({reply:'How can I help?'})
   const choices=m.properties.action.enum
   requests.push([text,choices])
   return JSON.stringify({action:mode==='invalid'?'grant_pay_boost':choices.at(-1),reason:'I need the original records.',extra:'DO_NOT_IMPORT',wait:-900,authority:'player'})
 }})}
 s.notes='PRIVATE_SENTINEL'
 g.click('ai-connect','chrome');await pause()
 assert(AI.ready())
 if(g.dialog.open)g.click('dismiss')
 for(let i=0;i<18&&!requests.length;i++){
  g.ctx.G.spend(5,'Observe','')
  g.ctx.G.render();await pause()
 }
 assert(requests.length>0)
 const [text,choices]=requests[0],n=s.company.network
 assert(!text.includes(s.notes))
 const k=choices[0].split('/')[1],at=n.at+5
 assert.equal(!!n.plans[k],mode!=='invalid')
 if(mode==='stale')s.roster={...s.roster,[k]:'quiet'}
 C.tick(s,at)
 const work=n.log.find(l=>l.at===at&&l.k===k&&l.work)
 if(mode==='valid'){
  assert(work?.via===AI.label(),'a real model adapter selection must be executed')
  assert.equal([work.job,k,work.verb,work.to].join('/'),choices.at(-1))
 }else assert(!work?.via)
 assert(!JSON.stringify(n).includes('DO_NOT_IMPORT'))
 assert(!JSON.stringify(n).includes('grant_pay_boost'))
}
;(async()=>{for(const mode of ['valid','invalid','stale'])await model(mode)
 console.log('Authority separation, retry window, clock controls and simulated local model verified.')})().catch(err=>{console.error(err);process.exitCode=1})
