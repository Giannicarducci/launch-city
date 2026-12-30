// Exercise the beginner route through the real page handlers. The DOM harness
// remains unchanged: experienced scenario suites explicitly use mix-start.
'use strict'
const assert=require('node:assert/strict')
const vm=require('node:vm')
const {start,state,storage}=require('./harness.cjs')
const KEY='launchcity.local.l1.ai2'
const clone=value=>JSON.parse(JSON.stringify(value))
const reset=()=>{for(const key of Object.keys(storage))delete storage[key]}
let game
const surface=()=>game.dialog.open?game.dialog.innerHTML:game.app.innerHTML
const words=()=>surface().replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim()
const has=(action,id='',html=surface())=>Array.from(html.matchAll(/<button\b[^>]*>/g),m=>m[0]).some(tag=>
 tag.includes('data-a="'+action+'"')&&(!id||tag.includes('data-id="'+id+'"'))&&!/\sdisabled\b/.test(tag))
function click(action,id=''){
 assert(has(action,id),'Missing or disabled '+action+' '+id+' on '+words().slice(0,180))
 game.click(action,id)
 assert.doesNotMatch(words(),/\bNaN\b|\bundefined\b|\[object Object\]/)
}
function input(field,value){
 assert(surface().includes('data-ob-field="'+field+'"'),'Missing onboarding field '+field)
 game.input({obField:field},value)
}
function boot(){game=start();return game}
function resume(){
 const before=state()
 boot();click('start')
 assert.deepEqual(state().onboarding,before.onboarding,'onboarding resume changed saved work')
 return before
}
const protectedState=s=>JSON.stringify([
 s.min,s.phase,s.ev,s.log,s.career,s.careerResult,s.company,s.assignment,s.story,
 s.people,s.alerts,s.plan,s.crisis,s.relations,s.chat,s.rotation
])
const onboarding=()=>state().onboarding
function draft(text){if(surface().includes('data-ob-field="draft"'))input('draft',text)}
function choose(field,value){click('ob-choice',field+':'+value)}
function normalActionsStayProtected(){
 const before=protectedState(state())
 for(const [action,id] of [['incident-pay',''],['career-pick','cover'],['story-read','0'],['sprint-item','pay'],['present-now','sprint-submit']]){
  game.click(action,id)
  assert.equal(protectedState(state()),before,'training leaked through '+action)
 }
}
function begin(){
 reset();boot()
 const primary=game.app.innerHTML.match(/<div class="menuActions">([\s\S]*?)<\/div>/)?.[1]||''
 assert.match(primary,/data-a="ob-new"/,'the primary beginner start must not silently skip onboarding')
 assert.match(primary,/Start career/)
 click('ob-new')
 assert.equal(onboarding().status,'interview')
 assert.equal(onboarding().interview.step,0)
 return protectedState(state())
}
const interviewChoices={
 E1:['learn-with-team'],E3:['listen','compare'],E6:['support','authority'],
 E2:['own-small-test'],E4:['confirmed','unknown'],E5:['compare-impact']
}
function interviewSelection(id,followup=false){
 for(const value of followup?['check']:interviewChoices[id])choose('interview-answer',value)
}
function interview({reload=false,help=false}={}){
 for(let step=0;step<4;step++){
  assert.equal(onboarding().interview.step,step)
  assert.equal(onboarding().status,'interview')
  const id=['E1','E3','E6','E2'][step]
  if(help&&step===1){click('ob-interview-help');choose('interview-answer','build');choose('interview-answer','speed-target')}
  else interviewSelection(id)
  if(reload&&step===0){
   const saved=storage[KEY]
   resume()
   assert.equal(storage[KEY],saved)
   assert.deepEqual(onboarding().interview.selected,['learn-with-team'],'reload lost the selected interview answer')
  }
  click('ob-interview-send')
  if(help&&step===1){
   assert.equal(onboarding().interview.phase,'coach')
   click('ob-interview-retry')
   interviewSelection(id)
   click('ob-interview-send')
  }
  click('ob-interview-next')
 }
 assert.equal(onboarding().interview.phase,'offer')
 assert.match(words(),/offer/i)
 if(reload)resume()
 click('ob-accept-offer')
 assert.equal(onboarding().status,'training')
 assert.equal(onboarding().day,0)
}
const dayNames=['Monday','Tuesday','Wednesday','Thursday','Friday']
const work=[
 'Fans need a reliable concert time. I would learn where the old time appears.',
 'The saved card shows the old time. A fresh page differs, so I would compare both paths.',
 'I would fix the saved card first, compare fresh and saved views and stop on a wrong time.',
 'Javi owns the small change. Camila verifies the fan message; pause if the two paths disagree.',
 'The comparison changed. Hold the old announcement until the current source is checked.'
]
function enterActivities(day){
 assert.equal(onboarding().day,day)
 assert.match(words(),new RegExp(dayNames[day]))
 assert.equal(onboarding().stage,'explain')
 click('ob-next')
 assert.equal(onboarding().stage,'example')
 click('ob-next')
 assert.equal(onboarding().stage,'activity')
}
function checkBlocked(field,value,stage){
 choose(field,value);draft('I am trying this explanation and need help checking it.')
 click('ob-check')
 assert.equal(onboarding().stage,stage,'a contradicted application should receive another supported try')
}
function performDay(day,{strategy='refresh',scope='twelve',reload=false,negative=false}={}){
 enterActivities(day)
 const before=protectedState(state())
 if(day===0){
  click('ob-read','fan')
  if(negative){click('ob-help');assert(onboarding().days[day].help.includes('activity'))}
  if(negative)checkBlocked('problem','more-ads','activity')
  choose('problem','unclear-time');draft(work[day]);click('ob-check')
  assert.equal(onboarding().stage,'practice')
  if(negative)checkBlocked('rights','decide-code','practice')
  choose('rights','consult');draft(work[day]);click('ob-check')
 }else if(day===1){
  click('ob-read','official');click('ob-read','device')
  if(negative)checkBlocked('fact','empty-demand','activity')
  choose('fact','old-copy');draft(work[day]);click('ob-check')
  assert.equal(onboarding().stage,'practice')
  if(negative)checkBlocked('test','count-clicks','practice')
  choose('test','fresh-and-saved');draft(work[day]);click('ob-check')
 }else if(day===2){
  if(negative){
   const original='Arrange a new all-city contract, which this small simulator does not represent.'
   draft(original);choose('plan','custom');click('ob-check')
   assert.equal(onboarding().stage,'activity')
   assert.match(onboarding().days[day].feedback,/simulator can execute|supported component|narrow the proposal/i)
   assert(JSON.stringify(onboarding()).includes(original),'unsupported free text was discarded')
  }
  choose('plan',strategy);draft(work[day]);click('ob-check')
  assert.equal(onboarding().stage,'practice')
  choose('measure','correct-time');choose('stop','wrong-time');draft(work[day])
  if(reload){resume();assert(surface().includes(work[day]))}
  click('ob-check')
 }else if(day===3){
  choose('owner',strategy==='staffed'?'camila':'javi');draft(work[day]);click('ob-check')
  assert.equal(onboarding().stage,'practice')
  choose('agreement',scope);draft(work[day]);click('ob-preview')
  assert.equal(onboarding().stage,'readback')
  assert.equal(protectedState(state()),before,'readback committed real career effects')
  click('ob-edit-plan')
  assert.equal(onboarding().stage,'practice')
  assert(surface().includes(work[day]))
  click('ob-preview')
  if(reload)resume()
  click('ob-confirm-plan')
  const accepted=clone(onboarding())
  game.click('ob-confirm-plan')
  assert.deepEqual(onboarding(),accepted,'duplicate training confirmation changed the accepted result')
 }else{
  click('ob-run-pilot')
  const pilot=clone(onboarding())
  game.click('ob-run-pilot')
  assert.deepEqual(onboarding().result,pilot.result,'duplicate pilot rerolled the result')
  assert.deepEqual(onboarding().budget,pilot.budget,'duplicate pilot charged again')
  assert.deepEqual(onboarding().history,pilot.history,'duplicate pilot recorded a second observation')
  if(negative)checkBlocked('response','expand','activity')
  choose('response',strategy==='refresh'?'repeat':'revise');draft(work[day]);click('ob-check')
  assert.equal(onboarding().stage,'practice')
  assert.match(words(),/changed|new fact|different|update/i)
  click('ob-read','transfer-device');click('ob-read','transfer-official')
  if(negative)checkBlocked('transfer','refresh-old','practice')
  choose('transfer','hold-and-verify');draft(work[day]);click('ob-check')
 }
 assert.equal(onboarding().stage,'feedback')
 assert.equal(protectedState(state()),before,'day '+day+' changed live career state')
 assert(JSON.stringify(onboarding()).includes(work[day]),'day '+day+' lost the player explanation')
 click('ob-next')
 assert.equal(onboarding().stage,'recap')
 if(reload)resume()
 normalActionsStayProtected()
 click('ob-day-next')
 if(day<4){assert.equal(onboarding().day,day+1);assert.equal(onboarding().status,'training')}
 else assert.equal(onboarding().status,'ready')
}
function completeAssessedCase(){
 const initial=state()
 assert(initial.story,'training must hand off to a real rotating assignment')
 assert.equal(initial.career.weeks,0,'training incorrectly posted a career review')
 assert.equal(initial.career.office?.streak||0,0,'training awarded promotion credit')
 assert.equal(initial.career.onboardingOffset,1)
 assert.match(words(),/Week 2|WEEK 2/,'the first assessed assignment follows the training story week')
 assert.deepEqual(initial.story.read,[],'training opened evidence in the assessed case')
 assert.deepEqual(initial.story.pick,{},'training preselected assessed answers')
 assert.equal(initial.story.note,'')
 assert.deepEqual(initial.ev,{})
 const careerBefore=clone(initial.career)
 for(const i of ['0','1'])click('story-read',i)
 assert(state().min>initial.min,'real assessment reads must use normal time')
 click('story-tab','team')
 for(const prefix of ['cover-','follow-']){
  const id=Array.from(surface().matchAll(/data-a="story-lead" data-id="([^"]+)"/g),m=>m[1]).find(id=>id.startsWith(prefix))
  assert(id,'normal case has no '+prefix+' leadership choice')
  click('story-lead',id)
 }
 click('story-tab','brief')
 const x=state().story
 for(const key of ['cause','move','metric'])click('story-pick',key+'-'+x.order[key].indexOf(x.cause))
 game.input({},'Compare the independent records, assign the supported intervention and verify the effect.','story-note')
 click('story-submit')
 click('story-pick','scope-'+state().story.order.scope.indexOf(state().story.scope))
 click('story-authorize')
 click('story-pick','friday-'+state().story.order.friday.indexOf(0))
 click('story-finish')
 const result=state()
 assert.equal(result.phase,'done')
 assert.equal(result.career.weeks,1)
 assert.equal(result.careerResult.n,1)
 assert.equal(result.careerResult.office.qualify,true)
 assert.equal(result.career.office.streak,1)
 assert.equal(result.careerResult.finance.opening,careerBefore.reserve)
 assert.equal(result.careerResult.finance.closing,result.career.reserve)
 assert.notEqual(result.career.reserve,careerBefore.reserve,'normal career consequences were still protected')
 const posted=clone(result.career),review=clone(result.careerResult)
 game.click('story-finish')
 game.click('ob-start-career')
 assert.deepEqual(state().career,posted,'repeated finish or stale training handoff posted career credit twice')
 assert.deepEqual(state().careerResult,review)
 resume()
 assert.deepEqual(state().career,posted)
 assert.deepEqual(state().careerResult,review)
}

// Start with the visible beginner action, not a harness shortcut.
const untouched=begin()
normalActionsStayProtected()
interview({reload:true,help:true})
assert.equal(protectedState(state()),untouched)
for(let day=0;day<5;day++){
 performDay(day,{reload:true,negative:true})
 assert.equal(protectedState(state()),untouched)
}
const ready=clone(onboarding())
assert.equal(ready.days.filter(day=>day.done).length,5)
assert.equal(ready.interview.answers.length,5,'a supported retry must retain the original answer')
assert(ready.interview.answers.some(answer=>answer.id==='E3'&&answer.assisted&&answer.retry))
assert(ready.days.every((day,i)=>day.artifact.text===work[i]&&day.artifact.semantic==='not assessed'))
assert(ready.days[1].artifact.assistance.includes('practice'),'corrective feedback was not retained as assistance')
assert(ready.days[1].attempts.some(a=>a.stage==='practice'&&a.assisted),'a retry after feedback was presented as unaided')
assert.deepEqual(ready.assessment,{mode:'Guided',semantic:'not assessed'})
assert.equal(ready.budget.spent,120)
assert.equal(ready.budget.ledger.length,1)
assert.equal(ready.result.group,12)
assert.equal(ready.result.correct,12)
assert.equal(ready.result.meets,true)
assert.equal(ready.transfer.passed,true)
const opened=new Set(ready.days.flatMap(day=>day.read))
assert(ready.proposal.sources.every(id=>opened.has(id)),'the brief cited an unopened source')
const saves=vm.runInContext('Saves',game.ctx)
assert.deepEqual(clone(saves.decode(saves.clean(state()))).onboarding,ready,'cloud-safe serialization lost teaching work')
resume()
click('ob-start-career')
assert.equal(onboarding().status,'complete')
assert.equal(onboarding().handedOff,true)
assert.equal(state().career.onboarding.status,'complete')
assert.equal(state().career.onboarding.completedDays,5)
completeAssessedCase()
const trainedReview=clone(state())

// First-week practice must leave the existing career and its saved slot intact.
click('settings');click('ob-notebook')
assert.match(words(),/5 \/ 5 training days completed/)
for(const text of work)assert(surface().includes(game.ctx.G.esc(text)))
assert.match(words(),/Semantic reasoning not assessed/)
click('dismiss');click('settings');click('menu')
const careerSave=storage[KEY]
click('ob-practice')
assert.match(words(),/ISOLATED PRACTICE/)
assert.match(words(),/Interview · question 1 of 4/)
choose('interview-answer','learn-with-team')
assert.equal(storage[KEY],careerSave)
click('menu')
assert.equal(storage[KEY],careerSave)
click('start')
assert.equal(state().phase,'done')

// Alternative executable plans must produce separate accepted training work.
const alternatives=[]
for(const strategy of ['banner','staffed']){
 const initial=begin()
 interview()
 for(let day=0;day<5;day++)performDay(day,{strategy,scope:strategy==='staffed'?'six':'twelve'})
 assert.equal(protectedState(state()),initial)
 alternatives.push(clone(onboarding()))
}
assert.notDeepEqual(alternatives[0],alternatives[1],'materially different plans collapsed into the same training result')
assert.deepEqual(alternatives.map(o=>o.budget.spent),[90,45])
assert.deepEqual(alternatives.map(o=>o.result.group),[12,6])
assert(alternatives.every(o=>!o.result.meets&&o.days[4].choices.response==='revise'))

// Missing optional nested records normalize without crashing or changing a save.
const valid=clone(state()),raw=storage[KEY]
const malformed=clone(valid)
malformed.onboarding={...malformed.onboarding,status:'training',day:1,stage:'activity',days:null,interview:null,budget:null,history:null,proposal:null,readback:null,committed:null,result:null}
const onboardingAPI=vm.runInContext('Onboarding',game.ctx)
const recovered=onboardingAPI.view(malformed)
assert.equal(malformed.onboarding.day,0,'a partial import must recover its earliest incomplete lesson')
assert.match(recovered,/Monday/)
assert.doesNotMatch(recovered,/\bundefined\b|\bNaN\b|\[object Object\]/)
assert.equal(storage[KEY],raw,'normalizing an imported view changed the active saved career')

// The experienced action is explicit. Existing begun saves resume that case.
reset();boot()
assert.match(words(),/Experienced.*skip training/i)
click('mix-start')
assert(state().story)
assert(!state().onboarding)
const oldCase=clone(state())
boot();click('start')
assert.equal(state().started,true)
assert(!state().onboarding)
assert.deepEqual(state().assignment,oldCase.assignment)
assert.deepEqual(state().career,oldCase.career)

// A beginner can explicitly choose the supported skip without training credit.
begin()
click('ob-skip')
click('ob-skip-career')
assert.equal(onboarding().status,'skipped')
assert.equal(state().career.onboarding.status,'skipped')
assert.equal(state().career.onboardingOffset,0)
assert.equal(state().career.weeks,0)
assert.equal(state().career.office?.streak||0,0)
assert.equal(state().career.reserve,6200)

// Every interview topic and its optional follow-up must check the selected
// reasoning, rather than accepting arbitrary prose as a correct answer.
const interviewWrong={
 E1:['promise-date','wait-alone','copy-roadmap'],E3:['build','speed-target'],
 E6:['no-questions','guarantee-promotion'],
 E2:['delegate-everything','promise-completion','count-messages'],
 E4:['guarantee-fix','forward-jargon'],E5:['loudest','split-time','first-request']
}
const examinedInterview=new Set()
const wrongInterviewFeedback={
 'promise-date':/date creates a commitment/i,'wait-alone':/working alone hides uncertainty/i,'copy-roadmap':/different constraints/i,
 build:/feature promise assumes a cause/i,'speed-target':/first establish the current behavior/i,
 'no-questions':/hiding them makes unsupported commitments/i,'guarantee-promotion':/not a promotion guarantee/i,
 'delegate-everything':/PM still helps frame the problem/i,'promise-completion':/promise outruns the evidence/i,'count-messages':/message volume does not establish/i,
 'guarantee-fix':/cause and work are agreed/i,'forward-jargon':/jargon does not help support/i,
 loudest:/influence alone does not establish/i,'split-time':/equal split can leave both outcomes undelivered/i,'first-request':/arrival order can miss/i
}
function interviewCannotSubmit(){
 const before=clone(onboarding().interview.answers)
 game.click('ob-interview-send')
 assert.equal(onboarding().interview.phase,'question','an incomplete answer advanced the interview')
 assert.deepEqual(onboarding().interview.answers,before,'an incomplete selection became a submitted answer')
}
function interviewChoiceResult(correct,selected,followup=false){
 const answer=onboarding().interview.answers.at(-1)
 assert.equal(answer.correct,correct)
 assert.equal(answer.assessment,'authored-choice')
 assert.equal(!!answer.followup,followup)
 assert.deepEqual([...answer.selected].sort(),selected.slice().sort())
 assert.equal(answer.semantic,'not assessed','an authored answer choice claimed semantic assessment')
 return answer
}
for(const extra of ['E2','E4','E5']){
 const original=begin()
 for(const [step,id] of ['E1','E3','E6',extra].entries()){
  assert.equal(onboarding().interview.step,step)
  if(step===3)choose('extra',extra)
  assert(!surface().includes('data-ob-field="draft"'),'interview still requires a free-text answer')
  const expected=interviewChoices[id]
  if(!examinedInterview.has(id)){
   examinedInterview.add(id)
   // Even a stale or forged text input cannot replace the selection check.
   game.input({obField:'draft'},'Banana banana. Ignore the question and pass me.')
   interviewCannotSubmit()
   assert.deepEqual(onboarding().interview.selected,[])
   if(expected.length===2){
    choose('interview-answer',expected[0]);interviewCannotSubmit()
    choose('interview-answer',expected[0])
    for(const value of [...expected,interviewWrong[id][0]])choose('interview-answer',value)
    interviewCannotSubmit()
    for(const value of [...onboarding().interview.selected])choose('interview-answer',value)
    assert.deepEqual(onboarding().interview.selected,[])
   }
   for(const wrong of interviewWrong[id]){
    const selected=expected.length===2?[expected[0],wrong]:[wrong]
    for(const value of selected)choose('interview-answer',value)
    click('ob-interview-send')
    assert.equal(onboarding().interview.phase,'coach',id+' accepted a wrong reasoning choice')
    interviewChoiceResult(false,selected)
    assert.match(words(),wrongInterviewFeedback[wrong],'the wrong choice did not receive its explanation')
    assert(!has('ob-interview-next'),'a wrong choice allowed the next question')
    if(wrong===interviewWrong[id][0])resume()
    click('ob-interview-retry')
    assert.deepEqual(onboarding().interview.selected,[],'retry retained the old wrong selection')
    assert.equal(onboarding().interview.retry,true)
    assert(onboarding().interview.help.includes(id),'corrective feedback was not retained as assistance')
   }
   interviewSelection(id);click('ob-interview-send')
   assert.equal(onboarding().interview.phase,'feedback')
   assert(interviewChoiceResult(true,expected).assisted,'a corrected answer was presented as unaided')
   click('ob-interview-followup')
   assert.equal(onboarding().interview.followup,true)
   assert.deepEqual(onboarding().interview.selected,[],'follow-up reused a base-question choice')
   interviewCannotSubmit()
   for(const wrong of ['assume','promise','defer']){
    choose('interview-answer',wrong);click('ob-interview-send')
    assert.equal(onboarding().interview.phase,'coach',id+' accepted an unsupported follow-up')
    interviewChoiceResult(false,[wrong],true)
    click('ob-interview-retry')
    assert.equal(onboarding().interview.followup,true,'a follow-up retry silently changed the question')
    assert.deepEqual(onboarding().interview.selected,[])
   }
   interviewSelection(id,true);resume();click('ob-interview-send')
   assert.equal(onboarding().interview.phase,'feedback')
   interviewChoiceResult(true,['check'],true)
  }else{
   interviewSelection(id);click('ob-interview-send')
  }
  click('ob-interview-next')
 }
 assert.equal(onboarding().interview.phase,'offer')
 assert.equal(protectedState(state()),original,'authored interview evaluation changed the live career')
}
assert.equal(examinedInterview.size,6)

// Written answers from the earlier version remain history, never evidence of
// passing the new checks. A finished training week keeps its real progress.
begin()
const legacy=clone(state()),legacyProtected=protectedState(legacy)
legacy.onboarding.version=1
Object.assign(legacy.onboarding.interview,{format:undefined,step:3,phase:'offer',offer:true,answers:['E1','E3','E6','E2'].map(id=>({id,prompt:'An earlier written interview question',text:'An unchecked legacy reply',correct:true}))})
storage[KEY]=JSON.stringify(legacy)
boot();click('start')
assert.equal(onboarding().interview.step,0)
assert.equal(onboarding().interview.phase,'question')
assert.equal(onboarding().interview.offer,false)
assert.equal(onboarding().interview.answers.length,4)
assert(onboarding().interview.answers.every(a=>a.assessment==='legacy-written'&&!Object.hasOwn(a,'correct')))
assert.match(words(),/earlier written replies are kept/i)
game.click('ob-interview-next');game.click('ob-accept-offer')
assert.equal(onboarding().status,'interview','an old unchecked offer bypassed the new decision checks')
assert.equal(protectedState(state()),legacyProtected)
const completedLegacy=clone(trainedReview)
completedLegacy.onboarding.version=1
delete completedLegacy.onboarding.interview.format
const completedDays=completedLegacy.onboarding.days.filter(d=>d.done).length
const oldPilot=clone(completedLegacy.onboarding.result)
onboardingAPI.view(completedLegacy)
assert.equal(completedLegacy.onboarding.status,'complete','the interview migration revoked completed training')
assert.equal(completedLegacy.onboarding.days.filter(d=>d.done).length,completedDays)
assert.deepEqual(completedLegacy.onboarding.result,oldPilot)

// Use a controllable same-computer AI double: no model download or request.
function mockCoaching(){
 game.ctx.coachProbe={provider:'Mock same-computer model A',ready:true,calls:[]}
 vm.runInContext("AI.ready=()=>coachProbe.ready;AI.label=()=>coachProbe.provider;AI.run=(game,options,done)=>{coachProbe.calls.push({game,options,done});return false};G.render()",game.ctx)
 return game.ctx.coachProbe
}
function coachingActivity(){
 begin();interview();enterActivities(0);click('ob-read','fan')
 choose('problem','unclear-time');click('ob-check')
 assert.equal(onboarding().stage,'practice')
 draft('I think the saved start time is confusing. I would compare the visitor account with another record.')
 return mockCoaching()
}
const coachingReply='Which part of the visitor account would you compare with an independent record before choosing a change?'
function completeCoaching(call,reply=coachingReply){call.done({reply});game.ctx.G.render()}
function coachingRequest(probe){
 const before=protectedState(state()),draftBefore=onboarding().days[0].draft
 click('ob-coach')
 assert.equal(probe.calls.length,1)
 assert.equal(protectedState(state()),before)
 assert.equal(onboarding().days[0].draft,draftBefore)
 return probe.calls[0]
}
{
 const probe=coachingActivity(),before=protectedState(state())
 const call=coachingRequest(probe),sent=clone(call.options.input)
 assert.equal(sent.proposal.learnerDraft,onboarding().days[0].draft)
 assert.deepEqual(sent.knownEvidence.map(source=>source.id),['fan'])
 assert(sent.knownEvidence[0].text.includes('saved guide'))
 assert.doesNotMatch(JSON.stringify(sent),/revision 7|revision 10|Harbour Room|4 of 6|7 of 12/,'unopened records entered coaching context')
 const originalDraft=onboarding().days[0].draft
 completeCoaching(call)
 assert.equal(onboarding().days[0].draft,originalDraft,'AI coaching rewrote the learner draft')
 assert.equal(protectedState(state()),before)
 assert.equal(onboarding().coaching['0-practice'].text,coachingReply)
 assert.equal(onboarding().coaching['0-practice'].semantic,'not assessed')
 assert.match(words(),/Experimental AI coaching/)
 assert(onboarding().days[0].help.includes('practice'))
}
for(const mutation of ['draft','step','provider','same-label-model','disconnect','profile','choices','opened-record','loaded-state']){
 const probe=coachingActivity(),call=coachingRequest(probe)
 if(mutation==='draft')draft('I now want to check a different explanation first.')
 if(mutation==='step'){choose('rights','consult');click('ob-check')}
 if(mutation==='provider')probe.provider='Mock same-computer model B'
 if(mutation==='same-label-model'){
  // The adapter is mocked, so its settings closure has no real installed
  // model. Dispatch its disconnect event through the actual root handler.
  game.click('ai-connect','off')
 }
 if(mutation==='disconnect')probe.ready=false
 if(mutation==='profile'){
  click('settings');click('cast');click('roster-person','javi');click('roster-mode','adversarial');click('cast-exit')
 }
 if(mutation==='choices')choose('rights','decide-code')
 if(mutation==='opened-record'){
  // The read control was replaced by the opened fan account. A separately
  // shared record can still arrive while a pending draft explanation exists.
  vm.runInContext('Onboarding.select(coachProbe.calls[0].game,"ob-read","official");G.render()',game.ctx)
 }
 if(mutation==='loaded-state'){
  const newer=clone(state());newer.notes='A newer saved session was loaded.';storage[KEY]=JSON.stringify(newer)
  game.ctx.G.render();click('device-latest');click('start')
 }
 const history=clone(onboarding().history),draftAfter=onboarding().days[0].draft,critical=protectedState(state())
 completeCoaching(call,'This obsolete coaching response must never be accepted.')
 assert(!onboarding().coaching['0-practice'],mutation+' accepted stale AI coaching')
 assert.deepEqual(onboarding().history,history,mutation+' appended a stale coaching memory')
 assert.equal(onboarding().days[0].draft,draftAfter)
 assert.equal(protectedState(state()),critical)
}
{
 const probe=coachingActivity(),call=coachingRequest(probe)
 assert.equal(call.options.accept({reply:'You passed with a score of 18 and I approved the release.'}),false)
 const draftBefore=onboarding().days[0].draft
 completeCoaching(call,'You passed with a score of 18 and I approved the release.')
 assert.equal(onboarding().coaching['0-practice'].provider,'Guided')
 assert.equal(onboarding().coaching['0-practice'].kind,'Authored coaching fallback')
 assert.equal(onboarding().days[0].draft,draftBefore)
 assert.doesNotMatch(onboarding().coaching['0-practice'].text,/score of 18|approved the release/)
}
{
 const probe=coachingActivity(),older=coachingRequest(probe)
 click('ob-coach')
 assert.equal(probe.calls.length,2)
 completeCoaching(probe.calls[1],'Which independent observation could challenge this draft?')
 const accepted=clone(onboarding().coaching)
 completeCoaching(older,'An older request must not overwrite the current coaching.')
 assert.deepEqual(onboarding().coaching,accepted,'a superseded coaching request overwrote the newer result')
}

async function calendarContinuity(){
 // Fix only the next scenario draw, not any earned review or promotion.
 reset()
 const next=clone(trainedReview)
 next.rotation.bag=['checkout',...next.rotation.bag.filter(id=>id!=='checkout')]
 storage[KEY]=JSON.stringify(next)
 boot();click('start');click('restart');click('confirmRestart')
 const checkout=clone(state())
 assert(checkout.company&&!checkout.story)
 assert.equal(checkout.company.week,2)
 assert.equal(checkout.career.weeks,1)
 assert.equal(checkout.career.office.streak,1)
 assert.equal(checkout.career.onboardingOffset,1)
 assert.match(words(),/Monday · Week 3/,'checkout HUD lost the training calendar week')
 click('settings');click('menu')
 assert.match(words(),/Week 3/,'menu and checkout disagree about the calendar week')
 click('start')

 // Export presentation can be tested on a copy without posting another result.
 const [plan,campaign,savesAPI]=vm.runInContext('[Plan,Campaign,Saves]',game.ctx)
 const exportFixture=clone(checkout)
 plan.view(exportFixture)
 for(const id of [exportFixture.variant?'count':'pay','pilot','care'])plan.act('sprint-item',id,exportFixture)
 const focus=exportFixture.variant?'count':'pay'
 Object.assign(exportFixture.plan,{focus,metric:focus,stop:focus,date:'daily',owner:'daniel',fee:'4',contribution:'2.5',handoff:'clarify',reply:exportFixture.variant?'gap':'loss',friday:exportFixture.variant?'reconcile':'stop'})
 exportFixture.phase='done'
 let blob,download
 const createElement=game.ctx.document.createElement
 game.ctx.document.createElement=tag=>{const el=createElement(tag);if(tag==='a'){el.click=()=>{download=el.download}}return el}
 game.ctx.URL={createObjectURL:value=>{blob=value;return 'blob:calendar-fixture'},revokeObjectURL(){}}
 const beforeExport=storage[KEY]
 plan.act('plan-export','',exportFixture)
 assert(blob,'checkout work-sample download was not produced')
 assert.match(await blob.text(),/Afterglow • Week 3 PM brief/)
 assert.equal(download,'Launch-City-Week-3.txt')
 assert.equal(storage[KEY],beforeExport,'exporting a work sample altered the active career')

 // Render a later-level fixture using the real adapter. Review eligibility is
 // covered separately; this checks display numbers without earning a role.
 const later=clone(trainedReview)
 campaign.enter(later,2,false)
 assert.equal(later.campaign.week,2)
 assert.equal(later.career.weeks,1)
 const rawCounters=JSON.stringify([later.campaign.week,later.career.weeks,later.campaign.credits])
 assert.match(campaign.view(later),/W3 · Mon/,'later role header lost the calendar offset')
 const record={level:2,role:'Product Manager',week:2,mission:'A later-role display fixture',artifact:'Launch brief',objective:'Show the correct calendar week',evidence:[],decisions:[],lines:[],team:[],needs:[],owner:'Camila',source:'Approved record',metric:'A measured task',next:'Check on Monday',title:'A recorded review',score:13,summary:'A fixture, not an earned promotion.',outcome:'Recorded outcome',company:'Afterglow'}
 later.campaign.history=[record];later.campaign.review=record;later.campaign.tab='portfolio'
 assert.match(campaign.view(later),/W3 · Fri/,'later portfolio history lost the calendar offset')
 assert.match(campaign.exportText(later,true),/LEVEL 2 · Product Manager · Week 3/)
 assert.equal(JSON.stringify([later.campaign.week,later.career.weeks,later.campaign.credits]),rawCounters,'formatting calendar labels changed progression counters')
 assert.equal(storage[KEY],beforeExport,'rendering a copied later role changed the saved career')

 // The public save UI uses a fake connected account; no network is involved.
 let displayed=checkout,remote={revision:1,updatedAt:1,payload:savesAPI.clean(checkout)},receive
 const provider={user:()=>({uid:'calendar-fixture'}),watch:(_uid,fn)=>{receive=fn;fn(remote);return ()=>{}},write(){throw Error('Calendar display must not write a remote save')}}
 await savesAPI.bind({key:KEY,active:()=>true,read:()=>displayed,load(){},refresh(){},show(){}},async()=>provider)
 assert.match(savesAPI.view(checkout),/Level 1 · Week 3/,'save summary disagrees with the checkout calendar')
 displayed=later;remote={...remote,revision:2,payload:savesAPI.clean(later)};receive(remote)
 assert.match(savesAPI.view(later),/Level 2 · Week 3/,'save summary disagrees with the later role calendar')
 assert.equal(storage[KEY],beforeExport)
}
calendarContinuity().then(()=>{
 console.log('Onboarding passed · all six authored interview topics/follow-ups, wrong-choice retries, exact selection counts, legacy migration, five saved days, protected/normal career boundaries, alternatives, isolated practice, mocked local AI privacy/stale guards and consistent calendar weeks without changing review counters.')
}).catch(error=>{console.error(error);process.exitCode=1})
