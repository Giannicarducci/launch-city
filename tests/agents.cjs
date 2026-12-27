// Exercise AI state through real shift actions and logical time, no external service.
const assert=require('node:assert/strict'),vm=require('node:vm')
const {start,storage,state}=require('./harness.cjs')
function boot(){
 for(const k in storage)delete storage[k]
 const g=start(),C=vm.runInContext('Company',g.ctx)
 let s
 const prepare=C.prepare
 C.prepare=function(v,...args){s=v;return prepare(v,...args)}
 vm.runInContext('Math.random=()=>.342',g.ctx)
 g.click('start')
 return {s,g,C,A:vm.runInContext('Agents',g.ctx)}
}
const clone=s=>JSON.parse(JSON.stringify(s))
{
 const {s,A,C,g}=boot()
 assert.equal(Object.keys(s.company.network.people).length,12)
 const empty=clone(s),slow=clone(s)
 const instant=clone(s)
 C.tick(instant,720)
 const n=instant.company.network
 for(let t=555;t<=720;t+=5){slow.min=t;C.tick(slow)}
 assert.deepEqual(clone(n),clone(slow.company.network),'jumping to noon must not skip causal turns')
 const before=JSON.stringify(n)
 C.tick(instant,720)
 assert.equal(JSON.stringify(n),before,'render cannot repeat work')
 assert(n.log.length>=12)
 assert(Object.values(n.jobs).some(j=>j.stage==='done'))
 assert(Object.values(n.people).some(p=>Object.keys(p.relationships).length))
 assert.equal(C.led(instant),0)
 assert.deepEqual(instant.ev,{})
 assert.equal(instant.vip,'open')
 assert.equal(JSON.stringify(s),JSON.stringify(empty))
 const booked=new Set()
 for(const line of n.log.filter(l=>l.work)){
  const key=line.k+'-'+line.at
  assert(!booked.has(key),key+' double booking');booked.add(key)
  if(line.done)assert.equal(line.k,n.jobs[line.job].authority)
 }
 const silent=clone(empty)
 silent.roster=Object.fromEntries(Object.keys(n.people).map(k=>[k,'quiet']))
 C.tick(silent,720)
 assert.equal(silent.company.network.log.length,0)
 assert(C.missing(silent).some(t=>t.includes('Office')))
 const held=clone(empty)
 A.reserve(held,['javi','daniel'],20)
 C.tick(held,570)
 assert(!held.company.network.log.some(l=>l.work&&['javi','daniel'].includes(l.k)))
 const blocked=clone(empty)
 blocked.roster={...blocked.roster,daniel:'quiet'}
 C.tick(blocked,720)
 assert(!Object.values(blocked.company.network.jobs).some(j=>j.stage==='done'&&j.authority==='daniel'))
 const note='PERSONAL_DETAILS_DO_NOT_SHARE'
 s.notes=note;s.company.drafts.javi=note
 s.ev.ledger={time:550,body:note}
 g.click('agents-open')
 assert.equal(state().page,'agents')
 assert(!A.opinion(s,'javi').knows.includes('ledger'))
 g.click('agents-share','javi|ledger')
 assert(A.opinion(s,'javi').knows.includes('ledger'))
 assert.equal(state().min,555)
 assert(!JSON.stringify(s.company.network).includes(note))
 assert(!g.app.innerHTML.includes(note))
 g.click('agents-share','javi|ledger')
 assert.equal(state().min,555)
 g.click('agents-step')
 assert.equal(state().min,560)
 const saved=JSON.stringify(state().company.network)
 const h=start();h.click('start')
 assert.equal(JSON.stringify(state().company.network),saved)
}
console.log('Autonomy · idle decisions, causal time jumps, authority, knowledge, private notes, competing work, reload and zero staff passed.')
