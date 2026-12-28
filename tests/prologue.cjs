// The orientation is a free, resumable introduction to the job and controls.
'use strict'
const assert=require('node:assert/strict')
const {start,storage,state}=require('./harness.cjs')
const KEY='launchcity.local.l1.ai2'
const copy=value=>JSON.parse(JSON.stringify(value))
const clear=()=>{for(const key of Object.keys(storage))delete storage[key]}
const reload=seed=>{storage[KEY]=JSON.stringify(seed);const g=start();g.click('start');return g}
function career(independent=false){
 clear();const g=start();if(independent)g.click('independent');g.click('start');return g
}
function orientation(g,inGame=true,independent=false){
 assert(g.dialog.open,'the prologue must be visibly open')
 const html=g.dialog.innerHTML
 assert.match(html,/product manager/i)
 assert.match(html,/noon/i)
 assert.match(html,/three priorities/i)
 assert.match(html,/(?:ten|10) team.days/i)
 assert.match(html,/Notes/)
 assert.match(html,/Sprint/)
 assert.match(html,/Friday/)
 assert.match(html,/clock|minutes|time/i)
 assert.match(html,/WASD|arrow/i)
 assert.match(html,/AI|offline/i)
 if(independent){
  assert.match(html,/Choose your own investigation/)
  assert.doesNotMatch(html,/Pay \$44|inspect <b>Bank|<b>Wallet/,'independent orientation must not prescribe the investigation')
 }else{
  assert.match(html,/Bank/)
  assert.match(html,/Wallet/)
  assert.match(html,/Pay \$44/)
 }
 assert.doesNotMatch(html,/missing tracking|payment failure|300 confirmations|1,500 payments/i,'orientation must not supply the case diagnosis')
 if(inGame)assert.match(html,/data-a="prologue-start"/,'the first task needs a clear start action')
 else assert.doesNotMatch(html,/data-a="prologue-start"/,'menu reading must not imply that a career is already in progress')
 return html
}

// A fresh career gets the assignment and concrete controls before the first
// task, with identical content for both underlying checkout cases.
{
 const g=career(),openings=[orientation(g)]
 let s=state()
 assert.equal(s.prologueSeen,true)
 assert.equal(s.min,550)
 assert.deepEqual(s.ev,{})
 assert.equal(s.vip,'open')
 assert(!s.plan?.order?.length)
 assert.equal(s.tutorial.welcome,false,'reading orientation must not acknowledge Rae’s task automatically')
 g.click('prologue-start')
 assert(!g.dialog.open)
 s=state()
 assert.equal(s.page,'incident')
 assert.equal(s.tutorial.welcome,true)
 assert.equal(s.min,550,'starting the first task is navigation, not paid research')
 assert.deepEqual(s.ev,{})
 assert(!s.incident?.trial,'the prologue cannot make the sandbox purchase for the player')
 g.click('restart');g.click('confirmRestart')
 openings.push(orientation(g))
 assert.equal(state().variant,1)
 assert.equal(state().min,550)
 assert.equal(openings[0],openings[1])
}

// Visibility survives returning to the menu and a browser reload. Reopening
// Help is free and leaves the current task and research untouched.
{
 let g=career();g.click('prologue-start')
 g.click('incident-pay');g.click('incident-open','bank')
 const paid=copy(state())
 g.click('menu');g.click('start')
 assert(!g.dialog.open,'returning to an oriented career must not interrupt it again')
 g=reload(state())
 assert(!g.dialog.open,'seen orientation must survive reload')
 assert.equal(state().min,paid.min)
 assert.deepEqual(state().ev,paid.ev)
 g.click('help')
 assert.match(g.dialog.innerHTML,/data-a="prologue"/,'How to play must let a player reread the prologue')
 const before=copy(state())
 g.click('prologue');orientation(g)
 g.click('prologue-start')
 for(const key of ['min','ev','log','vip','page','tutorial'])assert.deepEqual(state()[key],before[key],key+' must survive rereading')
}

// Existing version-two careers see the newly added orientation without losing
// a finding, working draft, notebook entry, conversation or their current page.
{
 let g=career();g.click('prologue-start')
 g.click('incident-pay');g.click('incident-open','wallet')
 g.click('go','log');g.input({},'The buyer saw no confirmation. Compare independent records.','fieldnotes')
 g.click('tool','backlog');g.click('desk-new-issue')
 g.input({dsIssue:'title'},'My unfinished investigation task')
 g.input({dsIssue:'criteria'},'Record whether the ticket matches a settled order.')
 const legacy=copy(state());delete legacy.prologueSeen
 const before=copy(legacy)
 g=reload(legacy);orientation(g)
 assert.equal(state().version,2)
 assert.equal(state().prologueSeen,true)
 for(const key of ['ev','desk','notes','min','vip','page','log','chat'])assert.deepEqual(state()[key],before[key],key+' must survive legacy orientation')
 g.click('prologue-start')
 assert.equal(state().page,before.page,'an existing investigation resumes where it was, without forced replay')
 assert.deepEqual(state().desk,before.desk)
 assert.equal(state().min,before.min)
}

// A returning player at HQ may still have no research, but the prologue must
// accurately describe its return action instead of promising a checkout jump.
{
 const initial=career(),legacy=copy(state())
 delete legacy.prologueSeen;delete legacy.tutorial
 legacy.started=true;legacy.intro=3;legacy.page='hub'
 const g=reload(legacy),html=orientation(g)
 assert.match(html,/>Return to my game /)
 assert.doesNotMatch(html,/>Start with checkout /)
 const before=copy(state())
 g.click('prologue-start')
 assert.equal(state().page,'hub')
 assert.equal(state().min,before.min)
 assert.deepEqual(state().ev,before.ev)
 assert(!state().incident?.trial)
}

// The general instructions are also useful before a career starts and in
// independent play. They must not silently opt the player into coached mode.
{
 clear();let g=start()
 g.click('help');g.click('prologue');orientation(g,false)
 assert.equal(storage[KEY],undefined,'menu-only reading must not create or start a saved career')
 g.click('dismiss')
 assert.match(g.app.innerHTML,/Start career/)
 g=career(true);const independentHtml=orientation(g,true,true)
 assert.match(independentHtml,/Begin independent run/)
 assert.doesNotMatch(independentHtml,/Your first task/)
 assert.doesNotMatch(g.app.innerHTML,/data-a="tutorial-/)
 assert.doesNotMatch(g.dialog.innerHTML,/data-a="tutorial-/)
 assert.equal(state().independent,true)
 assert.equal(state().tutorial,undefined)
 g.click('prologue-start')
 assert.equal(state().independent,true)
 assert.equal(state().tutorial,undefined)
 assert.equal(state().phase,'play')
 assert.equal(state().page,'incident')
 assert.equal(state().min,550)
}

// Practice, replay and the internal Studio route must not show the career
// opening or write orientation state into the parked career.
{
 const g=career();g.click('prologue-start')
 const before=copy(state())
 g.click('studio')
 assert(!g.dialog.open)
 assert.doesNotMatch(g.app.innerHTML,/data-a="prologue-start"/)
 g.click('studio-back')
 assert.equal(state().prologueSeen,before.prologueSeen)
 assert.equal(state().min,before.min)
 const saved=copy(state())
 g.click('menu');g.click('quick-start','0')
 assert(!g.dialog.open)
 assert.doesNotMatch(g.app.innerHTML,/data-a="prologue-start"/)
 g.click('live-date','hold');g.click('live-send','handoff')
 g.click('live-source','ledger');g.click('live-send','reply')
 g.click('plan-finish');g.click('live-release','pause')
 g.click('live-crew','support');g.click('live-send','friday')
 g.click('ending-tab','why');g.click('ending-noon')
 assert(!g.dialog.open,'noon replay must not reopen the career prologue')
 assert.doesNotMatch(g.app.innerHTML,/data-a="prologue-start"/)
 assert.deepEqual(state(),saved,'practice and replay must preserve the saved career including orientation')
}

console.log('Prologue passed · assignment and controls, both cases, free start/reopen, saved visibility, legacy drafts, independent mode, and practice/replay isolation.')
