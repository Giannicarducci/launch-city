// Exercise every pair through game actions, then verify privacy and inference
// boundaries using the isolated module with a local provider double.
'use strict'
const {start,state,storage}=require('./harness.cjs')
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict')
const ids=['javi','cesarino','christina','joel','daniel','sofia','jules','alex','vanessa','camila','val','marcus']
const topics=['quality','timeline','credit']
function fresh(){
  for(const k of Object.keys(storage))delete storage[k]
  const g=start()
  g.click('start');g.click('nav','office')
  assert.match(g.app.innerHTML,/data-a="standup-open"/)
  g.click('standup-open')
  const rendered=Array.from(g.app.innerHTML.matchAll(/data-a="standup-invite" data-id="([^"]+)"/g),m=>m[1])
  assert.deepEqual(rendered.sort(),[...ids].sort())
  return g
}
function click(g,a,id=''){
  for(let j=0;j<5&&g.dialog.open;j++)g.click('dismiss')
  const button=g.app.innerHTML.split('<button').slice(1).map(v=>v.split('>')[0]).find(v=>v.includes('data-a="standup-'+a+'"')&&v.includes('data-id="'+id+'"'))
  assert(button&&!button.includes('disabled'),'Missing control '+a+' / '+id)
  g.click('standup-'+a,id)
}
const data=()=>state().company.standup
let count=0
for(const topic of topics)for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++){
  let g=fresh()
  const a=ids[i],b=ids[j]
  count++
  const before=state().min
  click(g,'invite',a);click(g,'invite',b);click(g,'topic',topic);click(g,'start','guided')
  const m=data().live
  assert.equal(state().min,before+15)
  assert.deepEqual(m.pair,[a,b])
  assert.deepEqual(m.quotes.map(q=>q.k),[a,b])
  assert(m.quotes[1].text.toLowerCase().includes(a))
  assert.deepEqual(m.stance,[m.positions[a].preferred,m.positions[b].preferred])
  assert.deepEqual(m.routes,[0,1])
  if(a==='cesarino'&&b==='christina')assert.match(m.quotes[1].text,/broke up/)
  if(a==='javi'&&b==='daniel')assert.match(m.quotes[1].text,/own the release/)
  g.click('standup-decide','1');assert.equal(data().held.length,0)
  g.click('standup-start','guided');assert.equal(state().min,before+15)
  click(g,'ask',b);assert.equal(data().live.asked,b)
  const started=data().live
  g=start();g.click('start')
  assert.deepEqual(data().live,started)
  click(g,'decide','0')
  const h=data().held[0]
  const backers=h.pair.filter(k=>h.positions[k].backed)
  assert.equal(h.leader,backers.length===2?'both':backers[0]||'')
  assert(h.owner==='player'||h.pair.includes(h.owner))
  assert(h.authority===null||h.pair.includes(h.authority))
  assert.match(g.app.innerHTML,/Owner ·/)
  assert.equal(h.quotes.length,8)
  assert(h.actual[1]>=0)
  assert.deepEqual(Object.keys(h.delta).length,2)
  assert.equal(state().min,before+15)
  assert.match(g.app.innerHTML,/Meeting transcript/)
  g.click('standup-decide','1');assert.equal(data().held.length,1)
}
assert.equal(count,198)
console.log('All 198 pair and topic combinations completed a meeting across a restart.')
{
  let g=fresh()
  click(g,'invite','javi');click(g,'invite','joel');click(g,'swap')
  click(g,'start','guided')
  const before=state().min
  g=start();g.click('start')
  assert.deepEqual(data().live.pair,['joel','javi'])
  click(g,'ask','joel');click(g,'decide','0')
  assert.equal(data().held[0].positions.joel.heard,true)
  assert(data().held[0].actual.every(n=>n>=0),'Shared preferences and abstentions cannot lose trust.')
  click(g,'next')
  click(g,'invite','javi');click(g,'invite','joel')
  g.click('standup-start','guided')
  assert.equal(state().min,before,'Same pair, same topic is locked even with seats swapped.')
  click(g,'topic','timeline');click(g,'start','guided')
  assert.equal(state().min,before+15)
  click(g,'ask','javi');click(g,'decide','1')
  assert.equal(data().held.length,2)
  for(const a of ['next','start','decide'])g.click('standup-'+a,a==='start'?'guided':'1')
  assert.equal(data().held.length,2)
  assert.equal(state().min,before+15)
  assert.match(g.app.innerHTML,/Both standups used/)
}
const code=fs.readFileSync(path.resolve(__dirname,'../dist/standup.js'),'utf8')
const cast=Object.fromEntries(ids.map(k=>[k,[k,'Role','Agenda']]))
for(const bad of [false,true]){
  const secret='private-sentinel'
  let calls=0,inputs='',writes=0
  const s={page:'standup',phase:'play',min:705,ev:{tech:{}},company:{prior:{joel:secret},peers:{javi:[secret]},peerRapport:{joel:0}},chat:{threads:{joel:[secret]}},notes:secret}
  const G={spend(t){s.min+=t;return true},record(){writes++},save(){},esc:String}
  const AI={ready:()=>true,label:()=>'Local model',run(s,opts,cb){calls++;inputs=JSON.stringify(opts);cb({question:bad?'How about a $50,000 bonus?':'Who will cover the handoff if this fails?',changes:{bugs:-100}});return false}}
  const Agents={opinion:()=>({knows:['test',secret],focus:secret,history:[secret],relationships:{other:secret}})}
  const ctx=vm.createContext({G,AI,Agents,Company:{cast,context:()=>secret}})
  vm.runInContext(code+'\nthis.api=Standup',ctx)
  const run=(k,id)=>ctx.api.act(s,'standup-'+k,id)
  run('invite','javi');run('invite','joel')
  assert.equal(calls,0);run('start','local');assert.equal(s.min,720)
  assert.equal(calls,0);assert.equal(JSON.stringify(ctx.api.effects(s)),'{}')
  run('ask','both');assert.equal(calls,1)
  assert(!inputs.includes(secret))
  assert.equal(s.company.standup.live.quotes.at(-1).via,bad?undefined:'Local model')
  run('decide','2');assert.equal(writes,1)
  assert.equal(JSON.stringify(ctx.api.effects(s)),JSON.stringify({rollback:-2}))
  assert(!JSON.stringify(s.company.standup).includes(secret))
  assert(!JSON.stringify(s.company.standup).includes('50,000'))
  run('next');run('start','local');assert.equal(s.min,720)
  assert.equal(calls,1)
}
console.log('Reload, time cutoff, duplicate and meeting limits, private context, optional AI and fixed operational effects passed.')
{
 const g=fresh(),company=vm.runInContext('Company',g.ctx)
 g.click('go','trace');g.click('trace-open','ledger')
 g.click('nav','office');g.click('standup-open')
 click(g,'invite','christina');click(g,'invite','cesarino')
 click(g,'topic','credit');click(g,'start','guided')
 assert.match(g.app.innerHTML,/finish each other/)
 click(g,'ask','both')
 const before=company.effects(state())
 click(g,'decide','2')
 const after=company.effects(state())
 assert.equal(after.rollback,(before.rollback||0)-1)
 assert.equal(after.backlog,(before.backlog||0)-1)
 assert.equal(state().company.peerRapport.christina,1)
 assert.equal(state().company.peerRapport.cesarino,1)
 assert.equal(data().held[0].leader,'both')
}
console.log('Office totals and joint evidence plan passed.')

// Every subject owns a single resource across the entire company. Changing
// the speakers, opening mode or reloading cannot allocate it a second time.
for(const [i,topic] of topics.entries()){
 let g=fresh()
 const before=state().min
 click(g,'invite','cesarino');click(g,'invite','christina')
 click(g,'topic',topic);click(g,'start','guided');click(g,'ask','cesarino')
 click(g,'decide',String(data().live.routes.indexOf(0)))
 const first=data().held[0],t=state().min
 assert.equal(t,before+15)
 if(topic==='timeline')assert.equal(first.decision,'Send the runner to Mirage')
 click(g,'next')
 g=start();g.click('start')
 click(g,'invite','val');click(g,'invite','camila')
 const tag=g.app.innerHTML.split('<button').find(v=>v.includes('data-a="standup-topic" data-id="'+topic+'"'))
 assert(tag.split('>')[0].includes('disabled'))
 assert(g.app.innerHTML.includes(first.decision))
 assert(g.app.innerHTML.includes(['spare tester','runner','recorder'][i]+' is already assigned'))
 assert.match(g.app.innerHTML,/Pick a different topic/)
 const company=vm.runInContext('Company',g.ctx)
 const old=JSON.stringify(company.effects(state()))
 g.click('standup-topic',topic);g.click('standup-start','guided');g.click('standup-start','local')
 g.click('standup-ask','camila');g.click('standup-decide','1')
 assert.equal(state().min,t)
 assert.equal(data().live,null)
 assert.deepEqual(data().held,[first])
 assert.equal(JSON.stringify(company.effects(state())),old)
 click(g,'topic',topics[(i+1)%3]);click(g,'start','guided');click(g,'ask','val');click(g,'decide','0')
 assert.equal(state().min,before+30)
 assert.equal(data().held.length,2)
 assert.notEqual(data().held[0].topic,data().held[1].topic)
 // Older duplicate records retain their transcript. Only the first
 // commitment affects operational totals.
 const s=state(),su=vm.runInContext('Standup',g.ctx)
 s.company.standup.held[1].topic=first.topic
 assert.equal(JSON.stringify(su.effects(s)),JSON.stringify(first.delta))
 assert.match(su.view(s),/later meeting stays in the record/)
 const x=s.company.standup
 x.live=x.held.pop();x.review=null
 const at=s.min
 assert.match(su.view(s),/The time is already paid/)
 su.act(s,'standup-decide','1')
 assert.equal(x.held.length,1)
 su.act(s,'standup-agenda',topics[(i+1)%3])
 assert.equal(x.live.topic,topics[(i+1)%3])
 assert.equal(s.min,at)
}
console.log('All three standup assignments lock across teams, reloads and stale actions. No time charged for a conflict.')
