// Check field bookings and the Office clock through both live controls
// and logical time jumps. No source or financial records are faked.
'use strict'
const {start,storage,state}=require('./harness.cjs')
const assert=require('node:assert/strict'),vm=require('node:vm')
const clone=v=>JSON.parse(JSON.stringify(v))
function fresh(){
  for(const k of Object.keys(storage))delete storage[k]
  const g=start()
  vm.runInContext('Math.random=()=>0.342',g.ctx)
  g.click('start')
  return g
}
const log=(s,k)=>s.company.network.log.filter(v=>v.work&&v.k===k)
const event=(s,k)=>s.company.events.find(v=>v.k===k)
for(const [site,k] of [['club','val'],['support','camila'],['hq','marcus']]){
  let g=fresh()
  g.click('nav','map')
  g.click('city-pick',site)
  g.click('city-visit',site)
  const s=state(),host=s.company.network.people[k]
  assert.equal(s.min,575)
  assert.equal(host.minutes,25)
  assert.equal(host.until,575)
  assert.equal(log(s,k).length,0)
  assert(!s.company.events.some(v=>v.at<575&&(v.k===k||v.reply?.k===k)))
  if(site==='club'){
    assert.equal(event(s,'val').at,575)
    assert.equal(event(s,'javi').at,570)
    assert.equal(event(s,'camila').at,575)
  }
  g=start();g.click('start')
  g.click('nav','map');g.click('city-visit',site)
  assert.equal(state().min,575)
  assert.deepEqual(state().company.network.people[k],host)
}
{
  const g=fresh()
  g.click('standup-open')
  for(const k of ['val','jules'])g.click('standup-invite',k)
  g.click('standup-start','guided')
  const s=state()
  assert.equal(event(s,'val').at,565)
  assert.equal(event(s,'val').until,615)
  assert.equal(s.company.events.filter(v=>v.k==='val').length,1)
  assert(!log(s,'val').length)
}
// A scheduled check-in can move past others, and two speakers can
// return simultaneously. Reload during the interval, then skip to noon.
{
  const g=fresh(),[A,C]=vm.runInContext('[Agents,Company]',g.ctx)
  const fast=state()
  A.reserve(fast,['val','camila'],40)
  const slow=clone(fast)
  C.tick(fast,720)
  for(let t=555;t<=575;t+=5){slow.min=t;C.tick(slow)}
  assert(!event(slow,'val')&&!event(slow,'camila'))
  assert.equal(event(slow,'javi').at,570)
  assert.notEqual(event(slow,'javi').reply?.k,'camila')
  const reload=clone(slow)
  C.init(reload)
  for(let t=580;t<=720;t+=5){reload.min=t;C.tick(reload)}
  assert.deepEqual(clone(reload.company),clone(fast.company))
  assert.equal(event(reload,'val').at,590)
  assert.equal(event(reload,'camila').at,590)
  assert.equal(new Set(reload.company.events.map(v=>v.k)).size,12)
  assert.equal(reload.company.events.length,12)
  const once=clone(C.effects(reload))
  C.tick(reload,720)
  assert.deepEqual(clone(C.effects(reload)),once)
  assert.deepEqual(clone(reload.company),clone(fast.company))
}
// A reservation lasting through noon cannot produce a late decision.
// Leaving the person on the roster must not create a reward on reload.
{
  const g=fresh(),[A,C]=vm.runInContext('[Agents,Company]',g.ctx),s=state()
  s.min=660;C.tick(s)
  A.reserve(s,['sofia'],60)
  C.tick(s,720)
  const locked=clone(s)
  assert(!event(s,'sofia'))
  assert(!log(s,'sofia').some(v=>v.at>660))
  C.init(s);C.tick(s,720)
  assert.deepEqual(clone(s),locked)
}
console.log('Bookings passed · three field hosts, standup, overlapping appointments, resumption, noon expiry and single credit.')
