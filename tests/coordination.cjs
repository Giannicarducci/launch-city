// Exercise HR and the office together. The rest of the company stays live
// during intake, and an optional model must never see private case details.
'use strict'
const {start,state,storage}=require('./harness.cjs')
const vm=require('node:vm'),assert=require('node:assert/strict')
const g=start(),[HR,C,I,S,AI,A]=vm.runInContext('[People,Career,Initiative,Story,AI,Assignments]',g.ctx)
const copy=x=>JSON.parse(JSON.stringify(x))
function run(seed,hr){
 const s={started:true,mix:true,phase:'play',min:550,story:{id:'discovery',seed,cause:0,phase:'investigate',read:[],extra:0}}
 C.init(s);I.init(s);HR.init(s)
 for(let t=555;t<=720;t+=5){
   s.min=t
   if(hr)HR.tick(s,t)
   I.advance(s,t)
 }
 assert(!s.people.opened&&!s.people.request&&!s.careerResult)
 assert.equal(s.phase,'play')
 return s
}
let moved=0,rescued=0
for(let n=1;n<=100;n++){
 const a=run(n,false),b=run(n,true)
 if(b.people.unit==='Relief coordinator'){
  moved++
  assert(a.story.team.hold)
  assert.equal(b.story.extra,1)
  assert.equal(I.effects(a).support,0)
  if(I.effects(b).support>0)rescued++
 }
}
assert(moved>0&&rescued>0&&moved<100)
console.log('100 matched shifts · Joshune moved coverage on '+moved+' blocked shifts, '+rescued+' additional rehearsals completed without contact')
async function check(){
 const seen=[]
 // This draw gives Joshune and the next speaker more than one eligible action.
 for(const key in storage)delete storage[key]
 const game=start(),[ai,as]=vm.runInContext('[AI,Assignments]',game.ctx)
 vm.runInContext('Math.random=()=>0.93',game.ctx)
 ai.ready=()=>true;ai.label=()=>'fixture'
 let running=false
 ai.plan=opts=>{
   assert(!running,'concurrent background inference')
   running=true;seen.push(opts)
   return Promise.resolve({via:'fixture',action:opts.schema.action[0]}).finally(()=>{running=false})
 }
 const step=()=>new Promise(resolve=>setImmediate(resolve))
 game.click('mix-start')
 await step()
 assert(seen.some(q=>q.system.includes('Joshune')))
 assert(seen.some(q=>!q.system.includes('Joshune')))
 game.click('hr-open');game.click('hr-show','conduct');game.click('hr-file','external');game.click('dismiss')
 game.click('story-tab','team')
 game.click('story-ask','javi')
 assert(game.app.innerHTML.includes('Challenge my thinking'))
 const at=state().min
 ai.ready=()=>false
 game.click('story-consult','challenge')
 assert.equal(state().min,at)
 assert.match(state().story.advice.javi.reply,/Reproduce/)
 const safe='Which other record would rule out the first explanation?'
 ai.ready=()=>true
 let received
 ai.run=(s,opts,callback)=>{
   received=opts
   assert(!opts.accept({reply:'This is the correct answer.'}))
   assert(opts.accept({reply:safe}))
   callback({reply:safe});game.ctx.G.render();return false
 }
 game.click('story-consult','next')
 assert.equal(state().story.advice.javi.reply,safe)
 const serialized=JSON.stringify([received,seen])
 assert.doesNotMatch(serialized,/independent desk|retaliation|harassment|private check-in|conduct case|confidential support/i)
 assert.equal(received.input.knownEvidence.length,0)
 for(const f of as)for(const p of f.paths)for(const line of p.records)assert(!serialized.includes(line))
 game.click('story-tab','records');game.click('story-read','0')
 await step()
 game.click('story-tab','team');game.click('story-consult','next')
 assert.equal(received.input.knownEvidence.length,1)
 const x=state().story
 assert.equal(received.input.knownEvidence[0],as.find(f=>f.id===x.id).paths[x.cause].records[0])
 assert(!state().careerResult)
 console.log('Serialized model planning, challenge and next-source advice passed with provider doubles')
}
check().catch(e=>{console.error(e);process.exitCode=1})
