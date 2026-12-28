// The city connects existing places and activities without changing the case rules.
const assert=require('node:assert/strict'),vm=require('node:vm')
const {start,storage,state}=require('./harness.cjs')
const KEY='launchcity.local.l1.ai2'
const copy=x=>JSON.parse(JSON.stringify(x))
const clear=()=>{for(const k of Object.keys(storage))delete storage[k]}
function launch(seed){
 clear();storage[KEY+'.options']='{}';if(seed)storage[KEY]=JSON.stringify(seed)
 const app=start();app.click('start');app.click('nav','map');return app
}

// An older career gains city state only when needed. Existing work survives.
clear();let app=start();app.click('start')
const legacy=state()
legacy.min=550;legacy.spot='support'
legacy.notes='Keep my original research notes'
legacy.ev.test={title:'Original test',body:'The existing device result.',source:'Device',time:550}
legacy.desk={issueDraft:{title:'Original ticket',criteria:'Keep my criteria.'},editing:true}
app=launch(legacy)
let saved=state()
assert.equal(saved.page,'map')
assert.equal(saved.city.version,1)
assert.equal(saved.city.location,'hq')
assert.equal(saved.city.scene,'')
assert.equal(saved.spot,'support')
assert.equal(saved.city.visited.hq,true)
assert.deepEqual(saved.ev,legacy.ev)
assert.deepEqual(saved.desk,legacy.desk)
assert.equal(saved.notes,legacy.notes)
assert.equal(saved.min,550)

// Looking at a map pin previews the destination. Arrival is a separate action.
const before=copy(state())
app.click('city-select','club')
assert.equal(state().spot,'club')
assert.equal(state().city.location,'hq')
assert.equal(state().city.scene,'')
assert(!state().city.visited.club)
assert.deepEqual(state().ev,before.ev)
assert.equal(state().min,before.min)
app.click('city-enter','club')
saved=state()
assert.equal(saved.page,'map')
assert.equal(saved.city.location,'club')
assert.equal(saved.city.scene,'club')
assert.equal(saved.city.visited.club,true)
assert.equal(saved.min,before.min)
assert.deepEqual(saved.ev,before.ev)
assert.match(app.app.innerHTML,/Mirage/)
assert.match(app.app.innerHTML,/data-a="call" data-id="val"/)
assert.match(app.app.innerHTML,/data-a="meetAsk" data-id="partner"/)
assert.match(app.app.innerHTML,/data-a="go" data-id="incident"/)

// Re-entering the city returns to a useful overview, preserving your location.
app.click('city-back')
assert.equal(state().city.scene,'')
assert.equal(state().city.location,'club')
app.click('city-enter','club');app.click('call','val')
assert.equal(state().page,'call')
assert.equal(state().contact,'val')
assert.match(app.app.innerHTML,/data-a="go" data-id="map"/,'an on-site call must return to its destination')
app.click('go','map')
assert.equal(state().city.scene,'club')
assert.equal(state().city.location,'club')
app.click('nav','map')
assert.equal(state().city.scene,'')
assert.equal(state().city.location,'club')
assert.match(app.app.innerHTML,/Mirage/)

// Venue and support visits lead to the existing meetings, tools and people.
app.click('city-enter','club')
app.click('meetAsk','partner')
assert.match(app.dialog.innerHTML,/Mirage walkthrough/)
assert.equal(state().min,550)
app.click('meet','partner')
assert.equal(state().min,570)
assert(state().ev.venue)
app.click('dismiss');app.click('nav','map');app.click('city-enter','support')
saved=state()
assert.equal(saved.city.location,'support')
assert.equal(saved.city.scene,'support')
assert.equal(saved.city.visited.support,true)
assert.match(app.app.innerHTML,/data-a="call" data-id="camila"/)
assert.match(app.app.innerHTML,/data-a="tool" data-id="support"/)
assert.match(app.app.innerHTML,/data-a="meetAsk" data-id="listening"/)
const beforeCases=copy(state())
app.click('tool','support')
assert.equal(state().page,'desk')
assert.equal(state().tool,'support')
assert.deepEqual(state().ev,beforeCases.ev,'opening a tool cannot fabricate evidence')
app.click('nav','map')
assert.equal(state().city.scene,'')
assert.equal(state().city.location,'support')
app.click('city-enter','support');app.click('meetAsk','listening');app.click('meet','listening')
assert.equal(state().min,585)
assert(state().ev.customer)
app.click('dismiss')

// A finished on-site meeting opens its real recap, without charging again.
app.click('nav','map');app.click('city-enter','club')
assert.match(app.app.innerHTML,/data-a="city-recap" data-id="partner"/)
const beforeRecap=copy(state())
app.click('city-recap','partner')
assert.match(app.dialog.innerHTML,/Mirage walkthrough/)
assert.match(app.dialog.innerHTML,/main queue/)
assert.equal(state().min,beforeRecap.min)
assert.deepEqual(state().ev,beforeRecap.ev)
app.click('dismiss')
const recapCity=copy(state().city)
app.click('city-recap','missing')
assert.deepEqual(state().city,recapCity)
assert.equal(state().min,beforeRecap.min)

// Enter HQ opens the actual office, including through the main dock.
app.click('nav','map');app.click('city-enter','hq')
assert.equal(state().page,'hub')
assert.equal(state().city.location,'hq')
assert.equal(state().city.scene,'')
assert.match(app.app.innerHTML,/The office/)
app.click('nav','map');app.click('city-enter','support');app.click('nav','hub')
assert.equal(state().page,'hub')
assert.equal(state().city.location,'hq')
assert.equal(state().city.scene,'')

// Reload restores a destination and visited history. Invalid ids are inert.
app.click('nav','map');app.click('city-enter','club')
const arrived=copy(state())
app=start();app.click('start')
assert.deepEqual(state().city,arrived.city)
assert.equal(state().city.scene,'club')
for(const action of ['city-select','city-enter'])for(const id of ['missing','__proto__']){
 const city=copy(state().city),spot=state().spot,mins=state().min
 app.click(action,id)
 assert.deepEqual(state().city,city)
 assert.equal(state().spot,spot)
 assert.equal(state().min,mins)
}

// An old invalid map selection recovers to a valid destination.
const invalid=copy(state());invalid.city=undefined;invalid.spot='not-a-place'
app=launch(invalid)
assert.equal(state().spot,'hq')
assert.equal(state().city.location,'hq')

// A practice run cannot overwrite or otherwise mutate the parked career map.
app.click('city-enter','support')
const career=copy(state())
app.click('menu');app.click('quick-start','0')
app.click('city-enter','club');app.click('city-select','hq')
assert.deepEqual(state(),career)
app.click('menu');app.click('start')
assert.deepEqual(state().city,career.city)

// A visited badge is distinct from findings: only actual evidence marks work
// recorded. A fresh visit cannot silently claim a venue or buyer investigation.
app=launch();app.click('city-enter','club')
const checks=html=>(html.match(/<div class="ct-checks"[^>]*>([\s\S]*?)<\/div>/)||[])[1]||''
assert.equal((checks(app.app.innerHTML).match(/class="recorded"/g)||[]).length,0)
const learned=copy(state());learned.ev.venue={title:'Venue visit',body:'Original walkthrough evidence',source:'Val',time:550}
app=launch(learned);app.click('city-enter','club')
assert.equal((checks(app.app.innerHTML).match(/class="recorded"/g)||[]).length,1)
assert.equal(state().city.visited.club,true)

// Optional settings data must not cause a valid career to be discarded.
for(const options of [undefined,'{broken json']){
 clear();storage[KEY]=JSON.stringify(legacy)
 if(options!==undefined)storage[KEY+'.options']=options
 app=start();app.click('start');app.click('nav','map')
 assert.deepEqual(state().ev,legacy.ev)
 assert.equal(state().notes,legacy.notes)
 assert.deepEqual(state().desk,legacy.desk)
 assert.equal(state().min,legacy.min)
}

// The destination cards expose the real research costs and disable activities
// that cannot fit before noon; the original handlers remain the final guard.
const lateVisit=copy(state());lateVisit.min=711
app=launch(lateVisit);app.click('city-enter','club')
const opening=(action,id)=>new RegExp('<button[^>]*data-a="'+action+'"[^>]*data-id="'+id+'"[^>]*>').exec(app.app.innerHTML)?.[0]||''
assert.match(opening('meetAsk','partner'),/disabled/)
app.click('meet','partner')
assert.equal(state().min,711)
assert(!state().ev.venue)
app.click('city-enter','support')
assert.match(opening('meetAsk','listening'),/disabled/)
assert.match(opening('tool','support'),/disabled/)
assert.match(app.app.innerHTML,/10 min to review/)
app.click('meet','listening')
assert.equal(state().min,711)
assert(!state().ev.customer)

// Completed recaps require a real meeting, including when an action is invoked
// without going through its visible card.
const unvisitedRecap=copy(state().city),noMeetingMin=state().min
app.click('city-recap','partner')
assert.deepEqual(state().city,unvisitedRecap)
assert.equal(state().min,noMeetingMin)

// Independent players see the same place-level options in either case variant;
// visiting the map cannot reveal which underlying checkout diagnosis is true.
const variantA=copy(state()),variantB=copy(state())
variantA.variant=0;variantB.variant=1;variantA.independent=variantB.independent=true
app.ctx.cityVariantA=variantA;app.ctx.cityVariantB=variantB
assert.equal(vm.runInContext('City.view(cityVariantA)',app.ctx),vm.runInContext('City.view(cityVariantB)',app.ctx))

// City actions remain inert after the Monday phase has ended.
app.ctx.ended={phase:'friday',spot:'hq',city:{version:1,location:'hq',scene:'',visited:{hq:true}}}
const endedBefore=JSON.stringify(app.ctx.ended)
assert.equal(vm.runInContext('City.act("city-enter","club",ended)',app.ctx),false)
assert.equal(JSON.stringify(app.ctx.ended),endedBefore)

// A paid sandbox remains resumable after the fresh-test deadline. Check the
// visible City guard as well as completing the actual investigation for free.
for(const variant of [0,1]){
 app=launch();app.click('go','incident')
 if(variant){const next=copy(state());next.variant=1;app=launch(next);app.click('go','incident')}
 app.click('incident-pay')
 const paid=copy(state())
 assert.equal(paid.min,560)
 assert.equal(paid.desk.open,true)
 assert.equal(paid.incident.screen,'blank')
 assert(!paid.ev.test)
 for(const sharedOpen of [true,false]){
  const resume=copy(paid);resume.min=715
  if(!sharedOpen)delete resume.desk.open // older saves may retain only the incident trial
  app=launch(resume);app.click('city-enter','club')
  assert.doesNotMatch(opening('go','incident'),/disabled/,'an already-paid investigation must remain available near noon')
  assert.match(app.app.innerHTML,/Free replay/)
  app.click('go','incident')
  assert.equal(state().incident.screen,'blank')
  app.click('incident-open','wallet')
  if(variant===0)app.click('incident-compare')
  app.click('incident-refund')
  assert.equal(state().incident.screen,'done')
  assert(state().ev.test,'resuming must still allow the investigation to finish')
  assert.equal(state().min,715,'a paid session cannot charge another ten minutes')
 }
}

// The workspace can pay for a shared session before the phone replay starts.
app=launch();app.click('tool','test');app.click('desk-review','test')
const deskPaid=copy(state());deskPaid.min=715
assert.equal(deskPaid.desk.open,true)
assert(!deskPaid.incident.trial)
app=launch(deskPaid);app.click('city-enter','club')
assert.doesNotMatch(opening('go','incident'),/disabled/)
assert.match(app.app.innerHTML,/Free replay/)
app.click('go','incident');app.click('incident-pay')
assert.equal(state().incident.screen,'blank')
assert.equal(state().min,715)

// A fresh session still costs ten minutes and cannot start after minute 710.
app=launch();const unpaid=copy(state());unpaid.min=715
app=launch(unpaid);app.click('city-enter','club')
assert.match(opening('go','incident'),/disabled/)
assert.match(app.app.innerHTML,/10 min test/)
app.click('go','incident');app.click('incident-pay')
assert.equal(state().min,715)
assert.equal(state().incident.screen,'pay')
assert(!state().desk?.open)

console.log('City passed · legacy saves, preview vs arrival, destination activities, real meeting costs, HQ and city return, reload, invalid ids, and practice isolation.')
