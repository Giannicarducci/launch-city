// A true start-from-scratch flow through the real menu and Settings. No
// previous-career archive or manual backup step is part of this feature.
'use strict'
const assert=require('node:assert/strict'),vm=require('node:vm')
const {start,storage,state}=require('./harness.cjs')
const KEY='launchcity.local.l1.ai2',PREVIOUS=KEY+'.previous-career'
let game
function reset(saved){for(const key of Object.keys(storage))delete storage[key];if(saved)storage[KEY]=JSON.stringify(saved);game=start();return game}
function dismiss(){for(let n=0;n<5&&game.dialog.open;n++)game.click('dismiss')}
const has=(html,action)=>html.includes('data-a="'+action+'"')
function original(){
 reset();game.click('start')
 const s=state(),C=vm.runInContext('Campaign',game.ctx)
 C.enter(s,5,false)
 s.player='Avery';s.career.rep=79;s.career.weeks=9;s.career.pip=true
 s.career.history=[{n:9,title:'Prior result',subtitle:'Previous role',rep:79,reserve:7400,net:1200}]
 s.career.alumni=[{title:'Earlier employment',weeks:4,exit:'voluntary'}];s.career.contracts=3
 s.career.inputGuard={version:1,strikes:2,ended:false,events:[{category:'direct-insult',warning:1,recipient:'javi'},{category:'direct-insult',warning:2,recipient:'camila'}],redirects:1,last:'warning'}
 s.campaign.draft='Saved portfolio decision draft.';s.campaign.metric='An old measure note.'
 s.notes='Original field notes';s.relations={camila:{score:3,label:'Trusted',history:[{time:550,delta:1,detail:'A prior commitment'}]}}
 s.roster={javi:'quiet'};s.castNotes={javi:'Ask about dependencies before promising work.'}
 reset(s)
 return s
}
function assertFresh(s,previous){
 assert.equal(s.player,previous.player)
 assert.deepEqual(s.roster,previous.roster||{});assert.deepEqual(s.castNotes,previous.castNotes||{})
 assert.equal(s.onboarding.status,'interview');assert.equal(s.onboarding.interview.step,0)
 assert.equal(s.onboarding.interview.phase,'question')
 assert.deepEqual(s.onboarding.interview.answers,[]);assert.deepEqual(s.onboarding.interview.selected,[])
 assert(s.onboarding.days.every(day=>!day.done&&!day.activityPassed&&!day.practicePassed))
 assert.equal(s.onboarding.budget.spent,0);assert.equal(s.onboarding.budget.remaining,300)
 assert.deepEqual([s.career.rank,s.career.weeks,s.career.rep,s.career.reserve],[0,0,50,6200])
 assert.equal(s.career.pip,false);assert.deepEqual(s.career.history,[])
 assert.equal(s.career.contracts,0);assert(!s.career.alumni?.length)
 assert(!s.career.inputGuard?.strikes&&!s.inputGuard?.strikes)
 assert(!s.campaign&&!s.world&&!s.story&&!s.plan&&!s.chat&&!s.relations&&!s.firstJob)
 assert.deepEqual(s.ev,{});assert.deepEqual(s.met,{})
 assert.equal(s.min,550);assert.equal(s.notes,'')
 assert.equal(storage[PREVIOUS],undefined,'Start over created an unwanted previous-career archive')
}
original()
let before=storage[KEY]
game.click('new-career-confirm')
assert.equal(storage[KEY],before,'A stale confirm reset the career')
assert(has(game.app.innerHTML,'new-career'),'The menu needs a distinct start-from-scratch control')
game.click('new-career')
assert(game.dialog.open&&has(game.dialog.innerHTML,'new-career-confirm'))
assert(!has(game.dialog.innerHTML,'device-previous'),'The flow introduced an unwanted backup step')
assert.equal(storage[KEY],before)
game.click('dismiss')
assert.equal(storage[KEY],before)
game.click('new-career-confirm')
assert.equal(storage[KEY],before,'A canceled confirmation still reset the career')

// Settings exposes the same flow; a new action requires a live confirmation.
game.click('start');game.click('settings')
assert(has(game.dialog.innerHTML,'new-career'))
before=storage[KEY]
game.click('new-career');dismiss()
assert.equal(storage[KEY],before)
game.click('new-career')
const previous=state()
game.click('new-career-confirm')
assertFresh(state(),previous)
const resetSave=storage[KEY]
game.click('new-career-confirm')
assert.equal(storage[KEY],resetSave,'A repeated stale confirmation reset the new interview')
game=start();game.click('start');assertFresh(state(),previous)

// Unfinished onboarding resets its own selections and attempts too.
reset();game.click('ob-new')
game.click('ob-choice','interview-answer:promise-date');game.click('ob-interview-send')
assert.equal(state().onboarding.interview.phase,'coach')
game.click('settings');assert(has(game.dialog.innerHTML,'new-career'))
game.click('new-career');const incomplete=state();game.click('new-career-confirm')
assertFresh(state(),incomplete)

// Separate practice cannot replace the real career, even via stale controls.
original();const saved=storage[KEY]
game.click('cp-map');game.click('cp-practice','2')
assert.match(game.app.innerHTML,/Practice/)
game.click('new-career');game.click('new-career-confirm')
assert.equal(storage[KEY],saved);assert.equal(storage[PREVIOUS],undefined)
assert.match(game.app.innerHTML,/Practice/)
dismiss();game.click('cp-leave');game.click('start')
assert.equal(state().campaign.level,5)
assert.equal(storage[KEY],saved)

// The first-week and quick-play branches use the same protected parked run.
for(const entry of ['ob-practice','quick-start']){
 original();const savedRun=storage[KEY]
 game.click(entry,'0')
 game.click('new-career');game.click('new-career-confirm')
 assert.equal(storage[KEY],savedRun,entry+' reset the parked career')
 assert(!has(game.dialog.innerHTML,'new-career-confirm'))
 game.click('menu');game.click('start')
 assert.equal(state().campaign.level,5)
}

// Switching away from confirmation must invalidate it, not keep a reset armed.
game.click('settings');game.click('new-career');game.click('menu')
before=storage[KEY];game.click('new-career-confirm')
assert.equal(storage[KEY],before,'A confirmation survived navigation away from its dialog')

// A noon-checkpoint replay parks its source separately from ordinary practice.
require('./career.cjs').reset()
game=require('./career.cjs').play({fresh:true,fixed:true,field:true}).g
game.click('ending-tab','why')
assert(has(game.app.innerHTML,'ending-noon'))
const reviewed=storage[KEY]
game.click('ending-noon');game.click('new-career');game.click('new-career-confirm')
assert.equal(storage[KEY],reviewed,'Reset from an alternate replay replaced its source career')
assert(!has(game.dialog.innerHTML,'new-career-confirm'))
game.click('menu')
assert.equal(storage[KEY],reviewed)
console.log('New career passed · explicit menu/Settings confirmation, cancellation, clean career/interview reset, no archive/backup step, stale/double-click protection, reload and practice isolation')
