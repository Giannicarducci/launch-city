// Three launch reviews based on the same first-visit Level 2 decision trail.
// All observations come from rendered controls, the signed receipt or guest slot.
'use strict'
const assert=require('node:assert/strict'),vm=require('node:vm')
const {start,storage}=require('./harness.cjs')
const guestKey='launchcity.local.l1.ai2'
start().click('mix-start')
const guest=storage[guestKey]
assert.ok(guest)
const run=(response,local=false)=>{
 const g=start()
 vm.runInContext('Math.random=()=>0.3185',g.ctx)
 const screen=()=>g.dialog.open?g.dialog.innerHTML:g.app.innerHTML
 const words=()=>screen().replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim()
 const act=sequence=>{
  for(const token of sequence.split(/\s+/)){
   const [action,id='']=token.split(':')
   const visible=[...screen().matchAll(/<button\b[^>]*>/g)].some(([m])=>m.includes('data-a="cp-'+action+'"')&&(!id||m.includes('data-id="'+id+'"'))&&!/\bdisabled\b/.test(m))
   assert.ok(visible,'Expected '+token+' on '+words().slice(0,160))
   g.click('cp-'+action,id)
   assert.equal(storage[guestKey],guest)
  }
 }
 act(local?'map practice:2 tab:reach reach:creative-2 reach:channel-0 reach:objective-1 reach:post':'map practice:2 tab:reach reach:creative-1 reach:channel-1 reach:objective-0 reach:post')
 const initial=words().match(/It (?:went viral|didn’t go viral) Views ([\d,]+) Clicks ([\d,]+) Qualified (\d+) Interested hosts (\d+)/)
 assert.ok(initial,'Expected a view count')
 assert.equal(+initial[1].replaceAll(',','')>=5000,!local)
 act('reach:'+response)
 assert.match(words(),response==='rescue'?/Signed · Offer staffed demos/:/Signed · Ride the wave/)
 act('tab:desk tab:evidence read:0 read:2 read:3 tab:team lead:0-share tab:desk pick:0-2 sign:0')
 act('tab:lab lab:int-0-0 lab:int-0-1 lab:int-1-2 lab:job-1 lab:goal-2 lab:add-0 lab:add-2 lab:add-3')
 act('lab:try-0 lab:run lab:try-1 lab:run lab:publish lab:follow-1')
 act('tab:team lead:1-relief tab:desk pick:1-1 sign:1 pick:2-1 sign:2 pick:3-2 sign:3 cite:2 owner:val')
 for(const [cp,value] of [['metric','At least 16 of 20 rooms checked in, zero out-of-scope scans'],['next','On Saturday, halt if any access survives the transfer.']]){
  assert.ok(screen().includes('data-cp="'+cp+'"'))
  g.input({cp},value)
 }
 act('handoff-metric:outcome handoff-next:verify file:1-2-318500001')
 const review=words()
 act('leave')
 assert.equal(storage[guestKey],guest)
 assert.match(words(),/Continue/)
 return {initial:initial[0],review}
}
const safe=run('rescue'),overload=run('boost'),quiet=run('rescue',true)
assert.equal(safe.initial,overload.initial)
for(const {review} of [safe,overload,quiet]){
 assert.match(review,/Review · Product Manager · 18\/18/)
 assert.match(review,/16\/20 rooms activated · 0 access exceptions/)
 assert.match(review,/Judgment 8 \/ 8 Workbench 4 \/ 4 Sources checked 2 \/ 2 Team leadership 2 \/ 2 Handoff 2 \/ 2/)
 assert.match(review,review===quiet.review?/Social outcome Did not go viral · 337 initial views/:/Social outcome Viral · 25,195 initial views/)
 // Reconcile the player-facing cash report, including the initial media cost.
 const dollars=s=>Number(s.replace(/[,$]/g,'').replace('−','-'))
 const [credit,media,service]=review.match(/New host contribution (\$[\d,]+) · Media and response (\$[\d,]+) · Support costs (\$[\d,]+)/).slice(1).map(dollars)
 const [net,closing]=review.match(/Social spend and returns (−?\$[\d,]+) Closing (\$[\d,]+)/).slice(1).map(dollars)
 assert.equal(credit-media-service,net)
 assert.equal(26200-415+470+net,closing)
}
assert.match(safe.review,/Ready for Senior PM/)
assert.match(safe.review,/Promotion credits 0 → 2 \/ 2/)
assert.match(safe.review,/14\/12 activations · \$52 net/)
assert.match(safe.review,/New followers \+239 Queued 0 Over capacity 0/)
assert.match(overload.review,/A second chance Support was overwhelmed/)
assert.match(overload.review,/Promotion credits 0 → 0 \/ 2/)
assert.match(overload.review,/25,195 paid views · 10\/12 activations · −\$1,130 net/)
assert.match(overload.review,/New followers \+419 Queued 0 Over capacity 98/)
console.log('Viral launch passed · identical 25,195 organic views and 18/18. Staffed demos earned $52 and two credits. A boost lost $1,130 and blocked advancement.')

assert.match(quiet.review,/12\/12 activations · \$96 net/)
assert.match(quiet.review,/Promotion credits 0 → 2 \/ 2/)
assert.match(quiet.review,/Ready for Senior PM/)
console.log('Quiet launch passed · 337 views, 12 of 12 activations, $96 net and two credits.')
