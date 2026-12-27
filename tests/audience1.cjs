// Run the optional simulated Afterglow launch through regular Level 1 controls.
'use strict'
const assert=require('node:assert/strict'),vm=require('node:vm')
const {start,state,storage}=require('./harness.cjs')
function fresh(seed){
 for(const key of Object.keys(storage))delete storage[key]
 const g=start()
 vm.runInContext('Math.random=()=>'+seed,g.ctx)
 return g
}
function field(seed,choice,{cover=false,unsafe=false}={}){
 let g=fresh(seed)
 const click=(a,id='')=>g.click(a,id)
 click('mix-start')
 const x=state().story
 for(const i of ['0','1'])click('story-read',i)
 click('story-tab','team')
 assert.match(g.app.innerHTML,/Grow our social following/)
 const min=state().min
 if(choice){
  click('career-social','inline-'+choice)
  if(cover)click('career-social','inline-cover')
  assert.equal(state().socialDraft.cover,cover)
  assert.equal(state().min,min)
  assert.equal(state().career.reserve,6200)
  g=start();click('start')
  assert.equal(state().socialDraft.kind,choice)

 }
 const pick=(k,v)=>click('story-pick',k+'-'+x.order[k].indexOf(v))
 click('story-tab','brief')
 for(const k of ['cause','move','metric'])pick(k,x.cause)
 click('story-submit');pick('scope',(x.scope+Number(unsafe))%3)
 click('story-authorize')
 assert.match(g.app.innerHTML,/Grow our social following/)
 pick('friday',0);click('story-finish')
 const s=state(),r=s.careerResult
 if(choice){
  assert(g.app.innerHTML.includes(g.ctx.G.esc(r.social.receipt)))
  assert(vm.runInContext('Story',g.ctx).sample(s).includes(r.social.receipt))
  assert.equal(s.story.result.net,r.finance.net)
  assert.equal(s.socialDraft,undefined)
  assert.equal(r.finance.rows.reduce((sum,row)=>sum+row.amount,0),r.finance.net)
  click('career-social','inline-cancel');click('story-finish')
  assert.deepEqual(state().career,s.career)
  g=start();click('start')
  assert.deepEqual(state().career,s.career)
 }
 return {s,r,g}
}
const baseline=field(.16,''),viral=field(.16,'clip'),staffed=field(.16,'clip',{cover:true}),quiet=field(.11,'clip'),guide=field(.08,'guide'),clinic=field(.08,'clinic')
assert(viral.r.social.viral&&!quiet.r.social.viral)
assert(viral.r.social.reach>10*quiet.r.social.reach)
assert(viral.r.social.overflow>staffed.r.social.overflow)
assert(staffed.r.social.retained>viral.r.social.retained)
assert(viral.r.rep<staffed.r.rep)
assert.equal(viral.r.rep-baseline.r.rep,viral.r.social.rep)
assert.equal(staffed.s.career.reserve-baseline.s.career.reserve,staffed.r.social.net)
assert(guide.r.social.retained>clinic.r.social.retained)
assert(guide.r.social.net>0&&quiet.r.social.net<0)
assert.equal(viral.s.career.audience.followers,1200+viral.r.social.gain)
assert.equal(staffed.s.career.audience.retained,0)
assert.equal(staffed.s.career.audience.returningFans,staffed.r.social.retained)
assert(viral.s.career.audience.debt<=10)
const veto=field(.16,'clip',{unsafe:true,cover:true}),miss=field(.16,'',{unsafe:true})
assert(veto.r.social.held)
assert.equal(veto.s.career.reserve,miss.s.career.reserve)
assert.equal(veto.s.career.rep,miss.s.career.rep)
assert.deepEqual(veto.s.career.audience,miss.s.career.audience)
const promoted=JSON.parse(JSON.stringify(staffed.s))
vm.runInContext('Campaign',staffed.g.ctx).enter(promoted,2,false)
assert.deepEqual(promoted.career.audience,staffed.s.career.audience)
const checkout=fresh(.19);checkout.click('start');checkout.click('career-profile')
assert.match(checkout.dialog.innerHTML,/Grow our social following/)
checkout.click('career-social','profile-guide')
assert.equal(state().socialDraft.kind,'guide')
checkout.click('career-social','profile-cancel')
assert.equal(state().socialDraft,undefined)
checkout.click('career-desk')
assert.match(checkout.dialog.innerHTML,/Grow our social following/)
checkout.click('career-social','standby-clinic')
assert.equal(state().socialDraft.kind,'clinic')
// A paid campaign may tip a low reserve below the employment floor.
const C=vm.runInContext('Career',checkout.ctx)
const tight={story:{},assignment:{seed:72},phase:'done',socialDraft:{kind:'clip'},career:{weeks:0,rank:0,rep:50,rival:52,reserve:2020,funding:20.2,history:[]}}
const plan={id:'fictional',title:'Fixture',goal:true,ready:6,net:0,led:1,healed:true}
const result=C.mission(tight,plan)
assert.equal(result.exit,'reserve')
assert.equal(result.finance.closing,2020-95+4)
assert.equal(C.mission(tight,plan),result)
console.log('L1 audience passed · optional campaigns, reach variation, support overload, Friday veto, budget, receipt, reload, carry and checkout')
