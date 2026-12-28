// Rae's opening is driven by real career actions, without a model or network.
'use strict'
const assert=require('node:assert/strict'),vm=require('node:vm')
const {start,storage,state}=require('./harness.cjs')
const KEY='launchcity.local.l1.ai2'
const copy=value=>JSON.parse(JSON.stringify(value))
const clear=()=>{for(const key of Object.keys(storage))delete storage[key]}
function career(variant=0,independent=false){
 clear();const app=start()
 if(independent)app.click('independent')
 app.click('start')
 if(variant){app.click('restart');app.click('confirmRestart')}
 return app
}
function reload(seed){storage[KEY]=JSON.stringify(seed);const app=start();app.click('start');return app}
function guide(app){app.ctx.tutorialTest=state();return vm.runInContext('Tutorial.view(tutorialTest)',app.ctx)}
function dismiss(app){if(app.dialog.open)app.click('dismiss')}
function askDaniel(app){
 app.click('call','daniel')
 app.input({contact:'daniel'},'Can you reproduce checkout on older phones?','cc-ask')
 app.click('chat-send','daniel');dismiss(app)
 assert(state().ev.tech,'the real conversation must save Daniel’s evidence')
}
function draft(app){
 app.click('tool','backlog');app.click('desk-new-issue')
 app.input({dsIssue:'title'},'Verify the next buyer can retrieve their ticket')
 app.input({dsIssue:'criteria'},'Given a completed order, when the buyer opens their wallet, they can retrieve one valid ticket. Record the result against the order ID.')
 app.input({dsIssue:'days'},'1')
 app.click('desk-save-issue')
 assert.equal(state().issues.length,1)
}
function compare(app,first='ledger'){
 app.click('go','trace');app.click('trace-open',first);dismiss(app)
 app.click('trace-open',first==='ledger'?'funnel':'ledger');dismiss(app)
 assert(state().ev.funnel&&state().ev.ledger)
}

const openings=[],blankScreens=[]
for(const variant of [0,1]){
 let app=career(variant),s=state()
 assert.equal(s.tutorial.version,1)
 assert.equal(s.tutorial.status,'active')
 assert.equal(s.tutorial.welcome,false)
 assert.equal(s.min,550)
 assert.deepEqual(s.ev,{})
 openings.push(guide(app))
 assert.match(guide(app),/Rae/)
 assert.match(guide(app),/noon/i)
 assert.match(guide(app),/Daniel/)
 assert.match(guide(app),/Camila/)
 assert.match(guide(app),/Vanessa/)
 app.click('tutorial-begin')
 assert.equal(state().tutorial.welcome,true)
 assert.equal(state().page,'incident')
 assert.equal(state().min,550,'reading the prologue must be free')
 app.click('tutorial-route','checkout')
 assert.equal(state().min,550)
 assert.deepEqual(state().ev,{})
 app.click('incident-pay')
 assert.equal(state().min,560)
 assert(!state().tutorial.done.checkout,'Pay alone does not verify the outcome')
 blankScreens.push(guide(app))
 app.click('incident-open','mail')
 assert(!state().tutorial.done.checkout,'an empty inbox is not a checked payment or ticket')
 app.click('incident-open','bank')
 assert.equal(state().tutorial.done.checkout,true)
 assert(state().tutorial.feedback,'Rae should respond to the payment or ticket check')
 assert.equal(state().min,560)
 assert(!state().tutorial.done.compare)
 const beforeRoute=copy(state())
 app.click('tutorial-route','compare')
 assert.equal(state().page,'trace')
 assert.equal(state().min,beforeRoute.min)
 assert.deepEqual(state().ev,beforeRoute.ev,'a coaching link cannot award evidence')
 app.click('trace-open',variant?'funnel':'ledger');dismiss(app)
 assert(!state().tutorial.done.compare,'both independent sources are required')
 app.click('trace-open',variant?'ledger':'funnel');dismiss(app)
 assert.equal(state().tutorial.done.compare,true)
 assert(state().tutorial.feedback,'Rae should respond after the two sources are compared')
 assert.equal(state().min,585)
 const routeTime=state().min
 app.click('tutorial-route','teammate')
 assert(!state().tutorial.done.teammate,'opening a call is not asking a useful question')
 assert.equal(state().min,routeTime)
 app.input({contact:'daniel'},'How are you today?','cc-ask');app.click('chat-send','daniel');dismiss(app)
 assert(!state().tutorial.done.teammate,'a social greeting is not investigation evidence')
 askDaniel(app)
 assert.equal(state().tutorial.done.teammate,true)
 assert(state().tutorial.feedback,'Rae should connect the teammate answer to the investigation')
 const beforeDraft=state().min
 app.click('tutorial-route','draft')
 assert.equal(state().min,beforeDraft)
 assert(!state().tutorial.done.draft)
 draft(app)
 s=state()
 assert.equal(s.min,beforeDraft,'writing a proposal must keep the existing free drafting behavior')
 assert.equal(s.tutorial.done.draft,true)
 assert.equal(s.tutorial.status,'complete')
 assert(!s.plan?.order?.length,'Rae must not select the final priorities')
 assert.equal(s.vip,'open','Rae must not make a date commitment')
 assert.equal(s.phase,'play','completing the tutorial must not present the noon brief')
 assert.match(guide(app),/lead|your turn|you.*decid/i)
 const checkpoint=copy(s)
 app=reload(checkpoint)
 assert.deepEqual(state().tutorial,checkpoint.tutorial)
 assert.deepEqual(state().issues,checkpoint.issues)
 assert.deepEqual(state().ev,checkpoint.ev)
 app.click('tutorial-dismiss')
 assert.equal(state().tutorial.closed,true)
 assert.equal(guide(app),'')
 app.click('coach')
 assert.match(app.dialog.innerHTML,/Rae|mentor/i,'the optional mentor remains available after the handoff')
 assert.doesNotMatch(app.dialog.innerHTML,/data-a="tutorial-resume"/,'a completed learning arc must not restart')
}
assert.equal(openings[0],openings[1],'the prologue must not reveal which underlying case is active')
assert.equal(blankScreens[0],blankScreens[1],'a blank confirmation must not reveal the diagnosis before records are checked')

// Exploration can satisfy later steps first. The remaining instruction follows
// observed work rather than making the player repeat completed research.
{
 const app=career();app.click('tutorial-begin')
 askDaniel(app);assert.equal(state().tutorial.done.teammate,true)
 draft(app);assert.equal(state().tutorial.done.draft,true)
 assert.match(guide(app),/Talk to a teammate · completed/)
 assert.match(guide(app),/Draft one priority · completed/)
 assert.doesNotMatch(guide(app),/Try checkout · completed/)
 assert.equal(state().tutorial.status,'active')
 compare(app,'funnel');assert.equal(state().tutorial.done.compare,true)
 assert(!state().tutorial.done.checkout)
 app.click('go','incident');app.click('incident-pay');app.click('incident-open','wallet')
 assert.equal(state().tutorial.done.checkout,true)
 assert.equal(state().tutorial.status,'complete')
 assert.equal(state().min,590)
 assert.equal(state().phase,'play')
 assert(!state().plan?.order?.length)
}

// A completed research meeting also counts as a teammate conversation.
{
 const app=career();app.click('tutorial-begin')
 app.click('meetAsk','standup');app.click('meet','standup')
 assert(state().ev.tech)
 assert.equal(state().tutorial.done.teammate,true,'an actual research meeting is a valid alternative to a call')
 assert.equal(state().min,565)
 const checkpoint=copy(state())
 reload(checkpoint)
 assert.equal(state().tutorial.done.teammate,true)
 assert.equal(state().min,565,'resuming a meeting finding must not spend its time again')
}

// Skipping and folding the card are reversible, persisted and free. Work done
// while guidance is skipped is still recognized when the player returns.
{
 let app=career(),initial=copy(state())
 app.click('tutorial-skip')
 assert.equal(state().tutorial.status,'skipped')
 assert.equal(state().min,initial.min)
 assert.deepEqual(state().ev,initial.ev)
 assert.equal(guide(app),'')
 app=reload(state());assert.equal(state().tutorial.status,'skipped')
 app.click('incident-pay');app.click('incident-open','wallet')
 assert.equal(state().tutorial.done.checkout,true)
 app.click('tutorial-resume')
 assert.equal(state().tutorial.status,'active')
 assert.equal(state().tutorial.done.checkout,true)
 assert.equal(state().min,560)
 app.click('tutorial-begin');app.click('tutorial-collapse')
 assert.equal(state().tutorial.collapsed,true)
 const folded=copy(state())
 app=reload(folded);assert.equal(state().tutorial.collapsed,true)
 app.click('tutorial-resume')
 assert.equal(state().tutorial.collapsed,false)
 assert.equal(state().min,folded.min)
 assert.deepEqual(state().ev,folded.ev)
 const stable=copy(state())
 app.click('tutorial-route','__proto__')
 assert.deepEqual(state(),stable,'an invalid coaching destination must have no effect')
}

// A player can take the lead early. The guide hands off on entering planning,
// before any priority, diagnosis, promise, noon submission or launch decision.
{
 let app=career();app.click('tutorial-begin');app.click('nav','plan')
 const s=state()
 assert.equal(s.tutorial.status,'complete')
 assert.equal(s.tutorial.reason,'planning')
 assert.equal(s.phase,'play')
 assert.equal(s.min,550)
 assert.equal(s.plan.order.length,0)
 assert.equal(s.plan.focus,'')
 assert.equal(s.vip,'open')
 assert.doesNotMatch(guide(app),/data-a="tutorial-route"/,'Rae must stop action-by-action routing before final choices')
 assert.doesNotMatch(guide(app),/Try checkout · completed|Draft one priority · completed/,'taking the lead early must not claim unfinished learning steps were completed')
 app.click('tutorial-resume')
 assert.equal(state().tutorial.status,'complete','the final decision boundary cannot restart the guided investigation')
 app=reload(state())
 assert.equal(state().tutorial.status,'complete')
 assert.equal(state().plan.order.length,0)
 app.click('nav','hub')
 const browsing=copy(state())
 app.click('coach')
 assert.match(app.dialog.innerHTML,/data-a="tutorial-resume"/,'browsing the board without choosing work must allow a return to the investigation')
 app.click('tutorial-resume')
 assert.equal(state().tutorial.status,'active')
 assert.equal(state().tutorial.reason,'')
 assert.deepEqual(state().tutorial.done,browsing.tutorial.done)
 for(const key of ['min','ev','plan','vip'])assert.deepEqual(state()[key],browsing[key],key+' must not change when resuming guidance')
 app.click('nav','plan');app.click('sprint-item','care')
 assert.deepEqual(state().plan.order,['care'])
 app.click('nav','hub');app.click('coach')
 assert.doesNotMatch(app.dialog.innerHTML,/data-a="tutorial-resume"/,'choosing actual sprint work must keep the player in charge')
 const chosen=copy(state())
 app.click('tutorial-resume')
 assert.equal(state().tutorial.status,'complete')
 assert.deepEqual(state(),chosen,'a synthetic resume after choosing priorities must be inert')
}

// Version-two saves gain only tutorial metadata. Existing evidence, working
// drafts, notes, relationships and the clock remain intact.
{
 const app=career(),legacy=copy(state())
 delete legacy.tutorial
 legacy.started=true;legacy.intro=3;legacy.page='hub';legacy.min=590
 legacy.notes='My original investigation notes.'
 legacy.ev={funnel:{title:'App events',body:'Existing source'},ledger:{title:'Paid orders',body:'Existing source'},tech:{title:'Device test',body:'Existing source'}}
 legacy.met={daniel:true}
 legacy.chat={threads:{daniel:[{mine:true,time:580,text:'Can you reproduce checkout on older phones?'},{time:585,text:'Here is the device finding.',saved:'tech',mode:'Guided'}]}}
 legacy.desk={issueDraft:{title:'Original unfinished proposal',criteria:'Preserve my acceptance criteria.'},editing:true}
 legacy.relations={daniel:{score:1,history:[{time:580,delta:1,detail:'Prior conversation'}]}}
 const old=copy(legacy)
 reload(legacy)
 const migrated=state()
 assert.equal(migrated.version,2)
 assert.equal(migrated.tutorial.version,1)
 assert.equal(migrated.tutorial.done.compare,true)
 assert.equal(migrated.tutorial.done.teammate,true)
 for(const key of ['ev','notes','desk','min'])assert.deepEqual(migrated[key],old[key],key+' must survive migration')
 assert.equal(migrated.relations.daniel.score,old.relations.daniel.score)
 assert.deepEqual(migrated.relations.daniel.history,old.relations.daniel.history)
 const oldWithoutThread=copy(old);delete oldWithoutThread.chat
 reload(oldWithoutThread)
 assert.equal(state().tutorial.done.teammate,true,'an old version-two met flag and its existing finding must count without a retained chat thread')
 const planning=copy(old);planning.page='plan';planning.plan={order:['care'],sources:[],custom:{},step:0}
 const resumed=reload(planning)
 assert.equal(state().tutorial.status,'complete')
 assert.equal(state().tutorial.closed,true,'an old career already making decisions must not be interrupted')
 assert.equal(guide(resumed),'')
 assert.deepEqual(state().plan.order,['care'])
}

// Independent careers, Quick play, Case Studio and replay remain separate from
// the coached career tutorial and cannot write into its saved progress.
{
 let app=career(0,true)
 assert.equal(state().independent,true)
 assert.equal(state().tutorial,undefined)
 assert.equal(guide(app),'')
 app.click('tutorial-begin');app.click('tutorial-resume')
 assert.equal(state().tutorial,undefined)
 app=career();app.click('tutorial-begin')
 const savedCareer=copy(state())
 app.click('studio')
 assert.doesNotMatch(app.app.innerHTML,/data-a="tutorial-/)
 app.click('studio-back')
 assert.deepEqual(state().tutorial,savedCareer.tutorial)
 const beforePractice=copy(state())
 app.click('menu');app.click('quick-start','1')
 assert.doesNotMatch(app.app.innerHTML,/data-a="tutorial-/)
 app.click('tutorial-begin');app.click('tutorial-resume');app.click('tutorial-skip')
 assert.deepEqual(state(),beforePractice,'practice must leave the career save untouched')
 app.click('menu');app.click('start')
 assert.deepEqual(state().tutorial,savedCareer.tutorial)
 for(const isolation of [{phase:'done'},{phase:'play',retry:true},{phase:'play',quick:true},{phase:'play',independent:true}]){
  app.ctx.tutorialTest={...copy(savedCareer),...isolation}
  assert.equal(vm.runInContext('Tutorial.view(tutorialTest)',app.ctx),'')
  assert.equal(vm.runInContext('Tutorial.controls(tutorialTest)',app.ctx),'')
 }
}

console.log('Tutorial passed · both cases, real evidence and conversation progression, out-of-order work, free guidance, save/resume, legacy migration, early handoff and mode isolation.')
