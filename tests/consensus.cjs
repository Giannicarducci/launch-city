// Standup semantics with the real actions and an instrumented agent clock.
// All model-dependent values are fake. Every booking still goes through act.
'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const {start}=require('./harness.cjs')
const cast=vm.runInContext('Company.cast',start().ctx)
const ids=Object.keys(cast)
assert.equal(ids.length,12)
const clone=v=>JSON.parse(JSON.stringify(v))
const evidence={ledger:{},tech:{},venue:{}}
let s,opinion,reserved,processed,reads
const ctx=vm.createContext({
  Company:{cast},
  Agents:{
    reserve(s,pair,n){assert.deepEqual(clone(pair),clone(s.company.standup.pair));assert.equal(n,15);reserved++},
    opinion(s,k){reads++;return opinion[k]||{}},
    meeting(s,signed){
      assert.equal(s.company.standup.live,null)
      assert.equal(s.company.standup.held.at(-1),signed)
      processed++
    }
  },
  G:{
    spend(n){assert.equal(reserved,1);s.min+=n;return true},
    relate(k,n){s.relations[k]={score:(s.relations[k]?.score||0)+n}},record(){},save(){}
  }
})
vm.runInContext(fs.readFileSync(path.join(__dirname,'../dist/standup.js'),'utf8')+'\nthis.api=Standup',ctx)
const run=(a,k)=>ctx.api.act(s,'standup-'+a,k)
const live=()=>s.company.standup.live
function open(pair,t,ops={},ev=evidence){
  s={phase:'play',min:600,page:'standup',company:{},relations:{},ev:clone(ev)}
  opinion=ops
  processed=reserved=reads=0
  for(const k of pair)run('invite',k)
  run('topic',t);run('start','guided')
  assert.equal(reads,2)
  assert.equal(s.min,615)
  assert.equal(reserved,1)
  assert.deepEqual(clone(live().routes),[0,1])
  return clone(live())
}
function close(probe='both',i=2){
  // Change the sources and both opinions after resuming, the in-flight
  // discussion must retain the position, evidence and staffing at booking.
  s=clone(s)
  const old=clone(live())
  opinion=Object.fromEntries(ids.map(k=>[k,{load:100,trust:-3}]))
  s.ev={}
  run('ask',probe)
  assert.equal(live().asked,probe)
  s=clone(s)
  run('decide',String(i));run('decide',String(i));run('start','guided')
  const h=clone(s.company.standup.held[0])
  assert.equal(reads,2)
  assert.equal(processed,1)
  assert.equal(reserved,1)
  assert.equal(s.min,615)
  assert.deepEqual(h.stance,old.stance)
  assert(h.owner==='player'||h.pair.includes(h.owner)&&h.positions[h.owner].available)
  assert(!h.authority||h.pair.includes(h.authority)&&h.positions[h.authority].available)
  assert.deepEqual(clone(ctx.api.effects(s)),h.delta)
  assert(h.handoff)
  for(const [ix,k] of h.pair.entries()){
    const p=h.positions[k]
    assert.equal(typeof p.resolved,'boolean')
    assert.equal(typeof p.objection,'string')
    assert.equal(p.preferred,old.positions[k].preferred)
    assert.equal(p.heard,probe===k||probe==='both')
    if(p.heard||p.preferred==null||p.preferred===i)assert(h.actual[ix]>=0)
  }
  return h
}
for(const t of ['quality','timeline','credit']){
  const effects=new Set()
  let count=0,shared=0
  for(const [i,k] of ids.entries())for(const peer of ids.slice(i+1)){
    const pair=[k,peer],m=open(pair,t)
    const h=close()
    count++
    effects.add(JSON.stringify(h.delta))
    open(pair.slice().reverse(),t)
    const r=close()
    for(const key of ['owner','authority','positions','decision','delta','leader'])assert.deepEqual(h[key],r[key])
    assert.deepEqual(h.actual,r.actual.reverse())
    if(m.stance[0]!=null&&m.stance[0]===m.stance[1]){
      shared++
      const pref=m.stance[0]
      open(pair,t)
      const same=close(k,pref)
      assert.equal(same.leader,'both')
      assert(same.actual.every(n=>n>=0))
      // Both still leave the other assignment available to the PM.
      open(pair,t)
      const other=close(k,1-pref)
      assert.equal(other.leader,'')
      assert.equal(other.choice,1-pref)
    }
  }
  assert.equal(count,66)
  assert(shared>0&&shared<count)
  assert(effects.size>=4)
  console.log(t,count,'pairs in both seat orders,',shared,'in agreement,',effects.size,'distinct joint effects')
}
// The engineer can reproduce a trace but cannot authorize the release.
open(['javi','joel'],'quality')
const prepared=close('joel',0)
assert.equal(prepared.authority,null)
assert.equal(prepared.owner,'javi')
assert(prepared.positions.javi.resolved)
open(['daniel','javi'],'quality')
const drill=close('javi',0)
assert.equal(drill.authority,'daniel')
assert.equal(drill.owner,'daniel')
assert(drill.delta.rollback<prepared.delta.rollback)
assert.deepEqual(drill.actual,[1,1])
open(['javi','daniel'],'quality',{daniel:{load:99}})
const limited=close()
assert.equal(limited.authority,null)
assert.equal(limited.positions.daniel.preferred,null)
assert.equal(limited.owner,'javi')
assert(!limited.positions.daniel.resolved)
open(['camila','val'],'quality')
assert.equal(close('camila',1).delta.recovery,1)
open(['marcus','val'],'quality')
assert.equal(close('val',1).delta.recovery,undefined)
// Knowledge can move a neutral stakeholder, a relationship can make
// endorsement conditional, and a lack of evidence can prompt abstention.
assert.equal(open(['sofia','joel'],'quality',{sofia:{knows:['customer']}}).positions.sofia.preferred,1)
assert.equal(open(['sofia','joel'],'quality',{sofia:{knows:['tech']}}).positions.sofia.preferred,0)
open(['sofia','joel'],'quality',{sofia:{relationships:{joel:-2}}})
assert.equal(close('sofia',0).positions.sofia.backed,false)
open(['daniel','javi'],'quality',{daniel:{trust:-2}}, {})
assert.deepEqual(clone(live().stance),[null,null])
s.ev=clone(evidence)
run('ask','both')
assert(!live().asked)
assert.equal(close('daniel',1).leader,'')
open(['daniel','javi'],'quality',{javi:{load:100},daniel:{load:100}})
const pm=close()
assert.equal(pm.owner,'player')
assert.equal(pm.authority,null)
assert.deepEqual(pm.actual,[0,0])
open(['cesarino','christina'],'timeline')
const contact=close()
assert.equal(contact.owner,'christina')
assert.match(contact.handoff,/Cesarino flags a gap/)
assert.match(contact.handoff,/Christina records/)
open(['joel','alex'],'credit')
const absent=close('alex',1)
assert(!absent.witnesses.includes('joel'))
assert(!absent.positions.joel.resolved)
open(['joel','alex'],'credit')
const present=close()
assert(present.witnesses.includes('joel'))
assert(present.positions.joel.resolved)
assert.match(present.handoff,/record only/)
assert.equal(present.claim,null)
open(['joel','javi'],'credit')
assert.equal(close('javi',0).claim,null)
open(['joel','javi'],'credit')
const seen=close()
assert.deepEqual(seen.claim,{speaker:'joel',creditTo:'javi',work:seen.contributions.javi})
assert.equal(seen.proofKey,'ledger')
// An older paid meeting had reversed button order. Preserve that order and
// its existing question rather than asking the PM to pay again.
open(['camila','daniel'],'quality')
run('ask','camila')
delete live().positions
delete live().routes
live().stance=[1,0]
s=clone(s)
run('decide','0')
assert.equal(s.company.standup.held[0].choice,1)
assert.equal(s.company.standup.held[0].owner,'camila')
assert.equal(reserved,1);assert.equal(processed,1)
console.log('Authority, capacity, objections, listening, witness limits and older saves passed.')
