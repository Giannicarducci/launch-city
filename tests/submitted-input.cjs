// Submit through the real application surfaces. Bad input must stop before
// normal time/progress effects, while an explicitly separate practice stays
// separate from the saved career.
'use strict'
const assert=require('node:assert/strict'),vm=require('node:vm')
const {start,state,storage}=require('./harness.cjs')
const KEY='launchcity.local.l1.ai2'
const clone=v=>JSON.parse(JSON.stringify(v))
let game
function reset(saved){for(const key of Object.keys(storage))delete storage[key];if(saved)storage[KEY]=JSON.stringify(saved);game=start();return game}
function fresh(){reset();game.click('start');return game}
function dismiss(){for(let n=0;n<5&&game.dialog.open;n++)game.click('dismiss')}
const ledger=()=>state().career?.inputGuard||state().inputGuard
function critical(s){
 const career=clone(s.career||{});delete career.inputGuard
 return JSON.stringify([s.min,s.phase,s.ev,s.plan,s.relations,s.alerts,s.company,career,s.careerResult,s.log,s.story,s.onboarding,s.campaign,s.world,s.coaching,s.room])
}
function blocked(send,category,warning){
 const before=critical(state())
 send()
 assert.equal(critical(state()),before,'blocked input advanced work, time or a saved review')
 assert.match(game.dialog.innerHTML,category==='nonsense'?/Rae|fruit salad|sentence|keyboard/:/HR warning/)
 assert.equal(ledger().strikes,warning)
}
function chatDraft(text){dismiss();game.click('call','daniel');game.input({contact:'daniel'},text,'cc-ask')}
function mentorDraft(text){dismiss();game.click('coach');game.input({},text,'mentorAsk')}
function roomDraft(text){dismiss();game.click('room');game.input({room:'text'},text)}
for(const [name,prepare,submit] of [
 ['message',chatDraft,()=>game.click('chat-send','daniel')],
 ['mentor',mentorDraft,()=>game.click('mentor-send')],
 ['team room',roomDraft,()=>game.click('holdMeeting')],
 ['private coworker',text=>{dismiss();game.click('office-javi');game.input({},text,'oc-question')},()=>game.click('office-ask','javi')]
]){
 fresh();prepare('banana banana');blocked(submit,'nonsense',0)
 prepare('Fuck you.');blocked(submit,'warning',1)
 assert.equal(ledger().events.length,1,name+' stored multiple warnings for one submission')
}

// The same ledger crosses surfaces and a reload. A warning alone does not end
// the run; the third explicit direct insult does, and stale actions stay closed.
fresh()
mentorDraft('Fuck you.');blocked(()=>game.click('mentor-send'),'warning',1)
roomDraft('You are a useless idiot.');blocked(()=>game.click('holdMeeting'),'warning',2)
assert.match(game.dialog.innerHTML,/final warning/i)
game=start();game.click('start')
assert.equal(ledger().strikes,2)
chatDraft("You're an idiot.");game.click('chat-send','daniel')
assert(ledger().ended)
assert.match(game.app.innerHTML,/Marcus.*CEO|Marcus ends your employment/)
assert.match(game.dialog.innerHTML,/warning 3 of 3|employment.*ends now/i)
const closed=state()
for(const [action,id] of [['incident-pay',''],['story-finish',''],['plan-finish',''],['career-sign','stay'],['cp-commit','']])game.click(action,id)
assert.equal(critical(state()),critical(closed),'a stale work action continued after dismissal')
game=start();game.click('start')
assert(ledger().ended,'reloading reset a dismissal')
dismiss();game.click('input-new')
assert(!ledger()?.ended)
assert.equal(state().career.alumni.at(-1).exit,'conduct')
assert.equal(state().onboarding.status,'interview')

// A promoted fixture isolates the later-role question/commit handlers. It is
// test setup, not a claim that this test earned a promotion.
const promoted={version:2,started:true,player:'Practice PM',phase:'done',page:'hub',min:720,ev:{},read:{},log:[],roster:{},weekHandoff:{title:'A reviewed fixture',verdict:'Safe trial',promise:'No public date',approval:false,nextCheck:'Compare the source'},careerResult:{title:'Promotion earned',ended:false},career:{rank:1,weeks:2,history:[{n:1,title:'First assignment',subtitle:'Reviewed'},{n:2,title:'Promotion earned',subtitle:'Ready to lead'}],rep:62,reserve:6200,funding:62}}
reset(promoted);game.click('cp-promote');game.click('cp-join');game.click('cp-tab','team');game.click('cp-person','javi')
assert(state().campaign&&!state().campaign.practice)
game.input({cp:'question'},'banana banana')
blocked(()=>game.click('cp-talk'),'nonsense',0)
assert(!Object.values(state().campaign.qna).some(rows=>rows.some(row=>/banana/.test(row.ask))))
game.input({cp:'question'},'Fuck you.')
blocked(()=>game.click('cp-talk'),'warning',1)
dismiss();game.click('cp-tab','desk')
const pick=Array.from(game.app.innerHTML.matchAll(/data-a="cp-pick" data-id="([^"]+)"/g),m=>m[1])[0]
assert(pick,'later-role decision fixture has no choice')
game.click('cp-pick',pick);game.input({cp:'draft'},'banana banana')
const firstStep=state().campaign.step
blocked(()=>game.click('cp-sign',String(firstStep)),'nonsense',1)
dismiss();game.input({cp:'draft'},'');game.click('cp-sign',String(firstStep))
assert.equal(state().campaign.step,firstStep+1,'the guarded sign fixture was stale even without the bad note')
// Complete the file prerequisites through normal controls, so a missing
// prerequisite cannot masquerade as a working submitted-note guard.
for(let i=state().campaign.step;i<4;i++){
 game.click('cp-tab','desk');game.click('cp-pick',i+'-0');game.click('cp-sign',String(i))
}
game.click('cp-tab','evidence');game.click('cp-read','0');game.click('cp-read','1')
game.click('cp-tab','lab')
const [product,reach]=vm.runInContext('[ProductLab,Reach]',game.ctx)
const [job,goal,a,b,c,follow]=[[1,2,0,2,3,1],[2,0,1,3,4,0],[0,1,1,2,4,2]][state().campaign.seed%3]
for(const action of ['int-0-0','int-0-1','job-'+job,'goal-'+goal,'add-'+a,'add-'+b,'add-'+c,'try-0','run','try-1','run','publish','follow-'+follow])game.click('cp-lab',action)
assert(product.result(state()).complete,'the guarded file fixture has no completed Workbench')
if(!reach.ready(state())){
 game.click('cp-tab','reach');game.click('cp-reach','limit')
 const incident=reach.incident(state())
 if(incident)game.click('cp-reach','call-'+incident.key)
}
assert(reach.ready(state()),'the guarded file fixture has an unsigned social response')
game.click('cp-tab','file');game.click('cp-cite','0');game.click('cp-owner','player');game.click('cp-handoff-metric','outcome');game.click('cp-handoff-next','verify')
const handoffId=state().campaign.id
game.input({cp:'metric'},'banana banana');game.input({cp:'next'},'')
blocked(()=>game.click('cp-file',handoffId),'nonsense',1)
dismiss();game.input({cp:'metric'},'');game.click('cp-file',handoffId)
assert(state().campaign.done&&state().campaign.review,'the guarded file fixture was stale even without the bad note')

const interviewAnswers=[['learn-with-team'],['listen','compare'],['support','authority'],['own-small-test']]
function mondayPractice(){
 for(const answers of interviewAnswers){for(const id of answers)game.click('ob-choice','interview-answer:'+id);game.click('ob-interview-send');game.click('ob-interview-next')}
 game.click('ob-accept-offer');game.click('ob-next');game.click('ob-next');game.click('ob-read','fan');game.click('ob-choice','problem:unclear-time');game.click('ob-check');game.click('ob-choice','rights:consult')
}
reset();game.click('ob-new');mondayPractice()
assert.equal(state().onboarding.stage,'practice')
game.input({obField:'draft'},'banana banana')
blocked(()=>game.click('ob-check'),'nonsense',0)
game.input({obField:'draft'},'Fuck you.')
blocked(()=>game.click('ob-check'),'warning',1)
dismiss();game.input({obField:'draft'},'');game.click('ob-check')
assert.equal(state().onboarding.stage,'feedback','a blank optional note prevented a correct structured application')
assert.equal(state().onboarding.days[0].practicePassed,true)

// The isolated first-week rehearsal can itself end, but never writes its
// warnings or dismissal over the parked career.
fresh();const careerSave=storage[KEY]
game.click('menu');game.click('ob-practice');mondayPractice()
for(const text of ['Fuck you.','You are useless.',"You're an idiot."]){dismiss();game.input({obField:'draft'},text);game.click('ob-check')}
assert.match(game.app.innerHTML,/Marcus.*CEO|Marcus ends your employment/)
assert.equal(storage[KEY],careerSave,'practice conduct overwrote the real saved career')
dismiss();game.click('input-exit');game.click('start')
assert.equal(storage[KEY],careerSave)
assert(!ledger()?.ended,'the parked career inherited practice dismissal')
// A noon replay has a separate original-review return path, rather than a
// parked first-week career. Ending this alternate run must restore that review.
require('./career.cjs').reset()
game=require('./career.cjs').play({fresh:true,fixed:true}).g
const originalReviewSave=storage[KEY]
game.click('ending-tab','why');game.click('ending-noon');game.click('live-type','handoff')
for(const text of ['Fuck you.','You are useless.',"You're an idiot."]){dismiss();game.input({reply:'handoff'},text);game.click('plan-speak','handoff')}
assert.match(game.app.innerHTML,/Return to original review/)
assert.equal(storage[KEY],originalReviewSave,'a replay dismissal overwrote the original review')
dismiss();game.click('input-exit')
assert.equal(storage[KEY],originalReviewSave)
assert(!ledger()?.ended,'returning from replay retained the alternate dismissal')
console.log('Submitted input passed · messages, mentor, team room, private coworker, later-role questions/decisions, optional training notes, warning persistence, CEO dismissal, blocked stale actions, new career and practice isolation.')
