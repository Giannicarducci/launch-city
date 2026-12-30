// Exercise the rotating career via the actual page event handlers, in source
// order or from the packaged HTML passed on argv[2]. Seeds select the assignments.
// Progress, spending, hiring, mistakes and reviews go through normal controls.
'use strict'
const assert=require('node:assert/strict')
const vm=require('node:vm')
const {start,state}=require('./harness.cjs')
const {reset,play}=require('./career.cjs')
const clone=o=>JSON.parse(JSON.stringify(o))
let g
function boot(){
 g=start()
}
function seed(draw){
 let a=draw
 g.ctx.draw=()=>{
   a=(a+0x6D2B79F5)|0
   let n=Math.imul(a^(a>>>15),1|a)
   n=(n+Math.imul(n^(n>>>7),61|n))^n
   return ((n^(n>>>14))>>>0)/4294967296
 }
 vm.runInContext('Math.random=draw',g.ctx)
}
reset();boot()
const [A,S,D]=vm.runInContext('[Assignments,Story,Schedules]',g.ctx)
const schedule=s=>[0,1,2,3].map(i=>D.minutes(s,i))
const total=cost=>cost.reduce((a,b)=>a+b,0)
const loads=new Set(),patterns=new Set()
for(let seed=1;seed<=3000;seed++){
 const cost=schedule({story:{seed}})
 assert(cost.every(m=>m>=25&&m<=45&&m%5===0))
 assert(cost[0]+cost[1]<=80)
 assert(total(cost)+25<=170)
 loads.add(total(cost));patterns.add(cost.join('/'))
 for(const cause of [0,1,2]){
   assert.deepEqual(schedule({story:{seed,cause,read:[2,1],extra:1}}),cost)
 }
}
assert.deepEqual([...loads].sort(),[130,140,145])
assert(patterns.size>100)
const ids=Array.from(A,x=>x.id)
assert.equal(ids.length,5)
const key=x=>[x.id,x.cause,x.curve].join('/')
const scenarios=new Map(),positions={},families=[...ids,'checkout'].sort()
let toCheckout,toStory
// Every six weeks cycle through all families. Each family must exhaust
// every cause and both Friday events before recycling its own pool.
for(let n=1;n<=18;n++){
 seed(n)
 const s={career:{weeks:0}},weeks=[]
 for(let i=0;i<36;i++){
   delete s.assignment;delete s.story
   s.career.weeks=i;S.draw(s)
   const a=clone(s.assignment)
   assert.equal(a.week,i+1)
   if(!i)assert.notEqual(a.id,'checkout')
   else assert.notEqual(a.id,weeks.at(-1).id)
   weeks.push(a)
   if(a.id==='checkout')assert(!s.story)
   else{
     assert.equal(s.story.id,a.id)
     for(const [k,v] of Object.entries(a.order)){
       assert.deepEqual(v.slice().sort(),[0,1,2])
       ;(positions[k]??=new Set()).add(v.join(''))
     }
   }
   const rotation=clone(s.rotation)
   S.draw(s)
   assert.deepEqual(clone(s.assignment),a)
   assert.deepEqual(clone(s.rotation),rotation)
 }
 for(let i=0;i<36;i+=6)assert.deepEqual(weeks.slice(i,i+6).map(a=>a.id).sort(),families)
 const scopes=weeks.filter(a=>a.id!=='checkout').map(a=>a.scope)
 for(let i=0;i<scopes.length;i+=3)assert.deepEqual(scopes.slice(i,i+3).sort(),[0,1,2])
 for(const id of ids){
   const own=weeks.filter(a=>a.id===id)
   for(let i=0;i<6;i+=3)assert.deepEqual(own.slice(i,i+3).map(a=>a.cause).sort(),[0,1,2])
   for(let i=0;i<6;i+=2)assert.deepEqual(own.slice(i,i+2).map(a=>a.curve).sort(),[0,1])
 }
}
for(const k of ['cause','move','metric','scope','friday'])assert.equal(positions[k].size,6)
for(let n=1;n<=2000&&(!toCheckout||!toStory||scenarios.size<30);n++){
 seed(n)
 const s={}
 S.draw(s)
 const id=key(s.assignment)
 if(!scenarios.has(id))scenarios.set(id,n)
 if(s.rotation.bag[0]==='checkout')toCheckout??=n
 else toStory??=n
}
assert.equal(scenarios.size,30)
assert(toCheckout&&toStory)
const app=()=>g.app.innerHTML
const escapeHTML=text=>g.ctx.G.esc(text)
const has=(a,id='',html=app())=>Array.from(html.matchAll(/<button\b[^>]*>/g),m=>m[0])
 .some(t=>t.includes('data-a="'+a+'"')&&(!id||t.includes('data-id="'+id+'"'))&&!/\sdisabled\b/.test(t))
function click(a,id=''){
 const html=g.dialog.open?g.dialog.innerHTML:app()
 assert(has(a,id,html),'Missing or disabled button '+a+' '+id+' • '+html.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').slice(0,200))
 g.click(a,id)
 assert.doesNotMatch(app().replace(/<[^>]+>/g,' '),/\bNaN\b|\bundefined\b|\[object Object\]/)
}
const story=(cmd,id='')=>click('story-'+cmd,id)
function resume(){
 const before=state()
 boot();click('start')
 assert.deepEqual(state().story,before.story)
 assert.deepEqual(state().people,before.people)
 assert.deepEqual(state().career,before.career)
 assert.deepEqual(state().rotation,before.rotation)
}
function begin(draw,independent=false){
 reset();boot();seed(draw)
 if(independent)click('independent')
 click('mix-start')
 const s=state()
 assert(s.mix&&s.story&&!s.company&&!s.crisis)
 assert.equal(!!s.independent,independent)
 assert.equal(s.story.phase,'investigate')
 assert.equal(s.min,550)
 assert.equal(s.career.weeks,0)
 return s.story
}
function pick(k,expected){
 const j=state().story.order[k].indexOf(expected),id=k+'-'+j
 assert(j>=0)
 story('pick',id)
 assert.equal(state().story.pick[k],expected)
 assert(app().includes('data-id="'+id+'" aria-pressed="true"'))
}
function read(i){
 const t=state().min,cost=D.minutes(state(),i)
 const visible=app().match(new RegExp('data-a="story-read" data-id="'+i+'"[^>]*>([^<]+)'))?.[1]
 assert(visible?.includes(cost+'m'),'Incorrect duration for source '+i+' · '+visible)
 story('read',String(i))
 assert.equal(state().min-t,cost)
 assert(state().story.read.includes(i))
 g.click('story-read',String(i))
 assert.equal(state().min-t,cost)
}
function restart(){
 if(!has('restart'))click('settings')
 click('restart');click('confirmRestart')
}
function advise(){
 const before=state()
 story('help')
 assert.match(g.dialog.innerHTML,/Rae Morgan/)
 click('dismiss')
 assert.deepEqual(state(),before)
}
function lead(kind){
 const action=Array.from(app().matchAll(/data-a="story-lead" data-id="([^"]+)"/g),m=>m[1]).find(id=>id.startsWith(kind))
 assert(action,'Expected leadership action '+kind)
 const before=state().min
 story('lead',action)
 const call=state().story.team.calls.at(-1)
 assert.equal(call.id,action)
 assert.equal(state().min,before+call.cost)
}
const rationale='A second account rules out the tempting shortcut. <Check the fallback> & compare samples.'
function prepare(){
 const costs=schedule(state())
 const x=state().story,p=A.find(f=>f.id===x.id).paths[x.cause]
 for(const text of p.records)assert(!app().includes(escapeHTML(text)),'Undiscovered source leaked')
 advise()
 read(0);read(1)
 for(const text of p.records.slice(0,2))assert(app().includes(escapeHTML(text)))
 story('tab','team')
 story('ask','javi')
 assert.equal(state().story.contact,'javi')
 assert.equal(state().min,550+costs[0]+costs[1])
 assert(state().story.team.feed.length>1)
 lead('cover-');lead('follow-')
 if(total(costs)+30<=170&&has('story-lead','credit'))lead('credit')
 story('tab','records')
 read(2);read(3)
 assert.equal(state().min,550+total(costs)+total(state().story.team.calls.map(c=>c.cost)))
 assert.equal(state().story.read.length,4)
}
// Intentionally dispatch stale actions, even where the UI disables them.
function blocked(action,id=''){
 const snapshot=state()
 g.click('story-'+action,id)
 assert.deepEqual(state(),snapshot)
}
function present({wrong='',reload=false}={}){
 const x=state().story,brief=['cause','move','metric']
 story('tab','brief')
 assert(!has('story-submit'))
 blocked('submit');blocked('pick','scope-0');blocked('pick','cause-3')
 for(const k of brief)pick(k,(x.cause+Number(k===wrong))%3)
 if(state().independent){
   g.input({},'   Short.    ','story-note')
   assert(has('story-submit'),'optional rationale is not a word-count gate')
 }
 g.input({},rationale,'story-note')
 if(reload)resume()
 assert(has('story-submit'))
 story('submit')
 assert.equal(state().story.phase,'pitch')
 assert.equal(state().min,720)
 assert.equal(state().story.team.at,720)
 assert(state().people.settled)
 assert(app().includes(escapeHTML(rationale))&&!app().includes(rationale))
 blocked('pick','move-0');blocked('authorize');blocked('finish');blocked('read','0')
 assert(!has('story-authorize'))
 if(reload)advise()
 pick('scope',(x.scope+Number(wrong==='scope'))%3)
 if(reload)resume()
 story('authorize')
 assert.equal(state().story.phase,'friday')
 assert(!has('story-finish'))
 blocked('pick','scope-0');blocked('finish');blocked('authorize')
 const f=A.find(a=>a.id===x.id)
 assert(app().includes(escapeHTML(f.curve[x.curve].line)))
 pick('friday',wrong==='friday'?2:0)
 if(reload)resume()
 story('finish')
 const s=state()
 assert.equal(s.story.phase,'review')
 assert.equal(s.phase,'done')
 assert.equal(s.career.weeks,x.week)
 assert.equal(s.careerResult.n,x.week)
 assert.equal(s.careerResult.finance.closing,s.career.reserve)
 assert.equal(s.careerResult.finance.opening+s.story.result.net,s.career.reserve)
 assert.equal(s.careerResult.project,s.story.id)
 assert.equal(s.career.teamMemory.id,s.story.id)
 assert.equal(s.story.result.grades.length,6)
 assert(app().includes(escapeHTML(f.paths[x.cause].explain)))
 blocked('finish');blocked('pick','friday-1');blocked('lead','credit')
 if(reload)resume()
 return state()
}
let tight
for(const [id,draw] of scenarios){
 const x=begin(draw,draw%2===0)
 assert.equal(key(x),id)
 prepare()
 const s=present({reload:x.curve===1&&x.cause===2})
 assert(s.story.result.grades.every(a=>a[0]))
 assert.equal(s.story.result.ready,6)
 assert(s.story.result.goal&&s.story.result.safe)
 assert(s.careerResult.office.qualify&&!s.careerResult.ended)
 assert.equal(s.careerResult.rivalKey,s.story.team.rivalKey)
 assert.equal(s.story.result.net,480)
 if(total(schedule(s))===145&&s.story.team.claim&&!s.story.team.answered)tight??={draw,s}

}
console.log('Season passed · 648 assignments, 30 full shifts across five families, three causes and two Friday decisions each')
// On the same tight morning taking three decisions means sacrificing
// the last record. The extra visibility counts at the career review.
assert(tight)
begin(tight.draw,tight.draw%2===0)
read(0);read(1);story('tab','team')
lead('cover-');lead('follow-');lead('credit')
story('tab','records');read(2)
assert.equal(720-state().min,D.minutes(state(),3)-5)
assert(!has('story-read','3'))
blocked('read','3')
const contested=present()
assert.equal(contested.story.team.calls.length,3)
assert.equal(contested.story.read.length,3)
assert(contested.story.team.answered&&!tight.s.story.team.answered)
assert(contested.careerResult.rivalAfter<tight.s.careerResult.rivalAfter)
console.log('Schedule passed · '+patterns.size+' combinations, 130/140/145 minutes, verified costs and credit tradeoff')
// Counterfactuals on the same seed should never silently grant promotion.
for(const wrong of ['cause','move','metric','scope','friday']){
 begin(toStory);prepare()
 const s=present({wrong})
 assert(!s.careerResult.office.qualify&&!s.careerResult.fired)
 assert.equal(s.story.result.ready,wrong==='scope'?6:5)
 assert.equal(s.story.result.safe,wrong!=='scope')
 assert(!s.story.result.goal)
 assert(s.story.result.net<0)
 if(['scope','move','friday'].includes(wrong))assert(s.career.pip)
}
begin(toStory)
const unsupported=present()
assert.equal(unsupported.story.result.ready,4)
assert(!unsupported.story.result.goal&&unsupported.story.result.net<0)
assert(!unsupported.careerResult.office.qualify)
assert(!unsupported.story.team.calls.length)
assert.equal(unsupported.careerResult.office.led,0)
// One source, even after repeatedly opening it, cannot substitute for
// independent corroboration. Two records earn the goal but never replace PM work.
for(const count of [1,2]){
 begin(toStory)
 for(let i=0;i<count;i++)read(i)
 const s=present()
 assert.equal(s.story.result.ready,4+count)
 assert.equal(s.story.result.goal,count===2)
 assert(!s.careerResult.office.qualify)
}
// Waiting out the clock cannot overrun noon or let a teammate submit for you.
begin(toStory)
for(let i=0;i<34;i++)story('wait')
assert.equal(state().min,720)
assert(!has('story-wait')&&!has('story-read','0'))
blocked('wait');blocked('read','0')
assert(!state().career.weeks&&!state().careerResult)
assert.equal(state().story.phase,'investigate')
// A restart while working keeps the assignment, answer order and rotation.
begin(toStory)
const opened=state()
read(0);story('tab','brief');pick('move',1)
resume();restart()
assert.deepEqual(state().assignment,opened.assignment)
assert.deepEqual(state().rotation,opened.rotation)
assert.deepEqual(state().story,opened.story)
assert.equal(state().min,550)
assert.equal(state().career.weeks,0)
// One critical incident brings a warning and an explicit way to recover.
// Recover on one route and fail on a second, without changing a saved state.
for(const recover of [false,true]){
 begin(toStory);prepare()
 const warning=present({wrong:'scope',reload:true})
 assert(warning.career.pip&&!warning.careerResult.ended)
 assert.match(app(),/Final warning|performance plan/)
 restart()
 const next=state()
 assert.equal(next.career.weeks,1)
 assert.equal(next.story.week,2)
 assert.notEqual(next.story.id,warning.story.id)
 assert.equal(next.career.reserve,warning.career.reserve)
 assert.match(app(),/Final warning|performance plan/)
 assert(next.people.mail.some(v=>v.text.includes('recovery')))
 for(const [k,p] of Object.entries(next.story.team.staff)){
   assert.equal(p.trust,warning.career.teamMemory.staff[k].trust)
   assert.equal(p.memory,warning.career.teamMemory.staff[k].memory)
 }
 prepare()
 const result=present({wrong:recover?'':'friday',reload:true})
 if(recover){
   assert(!result.careerResult.ended&&!result.career.pip)
   assert(!result.careerResult.office.qualify)
   assert.match(app(),/Back in the room/)
 }else{
   assert(result.careerResult.fired&&result.careerResult.ended)
   assert.equal(result.careerResult.exit,'performance')
   assert.match(app(),/Game over · You’re fired/)
   restart()
   const fresh=state()
   assert(fresh.mix&&fresh.story)
   assert.equal(fresh.career.weeks,0)
   assert.equal(fresh.story.week,1)
   assert.equal(fresh.career.reserve,6200)
   assert.equal(fresh.career.rep,50)
   assert.equal(fresh.career.contracts,1)
   assert.equal(fresh.career.alumni.at(-1).exit,'performance')
   assert(!fresh.career.pip&&!fresh.careerResult&&!fresh.career.teamMemory)
 }
}
// Five skills alone do not cure a PIP if the operating target was missed.
begin(toStory);prepare()
assert(present({wrong:'move'}).career.pip)
restart();prepare()
const missed=present({wrong:'metric'})
assert.equal(missed.story.result.ready,5)
assert(!missed.story.result.goal)
assert(missed.careerResult.fired&&missed.careerResult.exit==='performance')
// Complete the original checkout game between two rotating assignments.
begin(toCheckout)
prepare()
const first=present()
restart()
const checkout=state()
assert(checkout.mix&&checkout.company&&!checkout.story)
assert.equal(checkout.assignment.id,'checkout')
assert.equal(checkout.company.week,2)
assert.equal(checkout.career.reserve,first.career.reserve)
assert.equal(checkout.career.weeks,1)
const legacy=play({fresh:true,fixed:true})
assert.equal(legacy.r.n,2)
assert(!legacy.r.ended)
const completed=state()
boot();click('start')
restart()
const back=state()
assert(back.mix&&back.story&&!back.company)
assert.equal(back.story.week,3)
assert.equal(back.career.weeks,2)
assert.equal(back.career.reserve,completed.career.reserve)
assert.equal(back.story.id,checkout.rotation.bag[0])
assert.equal(back.career.teamMemory.id,first.story.id)
prepare()
assert.equal(present().career.weeks,3)
console.log('Season passed · wrong answers, lockouts, reloads, warnings, recovery, firing, new employment and checkout round trip')
// Compare an actual downloaded sample with and without a private conduct
// report. Ensure the reported issue never reaches teammates, scoring or exports.
async function download(){
 let blob,filename
 g.ctx.URL={createObjectURL:b=>{blob=b;return 'blob:sample'},revokeObjectURL(){}}
 const create=g.ctx.document.createElement
 g.ctx.document.createElement=tag=>tag==='a'?{click(){filename=this.download}}:create(tag)
 const before=state()
 story('sample')
 assert.equal(filename,'Afterglow-W'+before.story.week+'-'+before.story.id+'.txt')
 assert.equal(blob.type,'text/plain;charset=utf-8')
 const text=await blob.text()
 assert(text.includes(rationale))
 assert.equal(text,S.sample(before))
 assert.deepEqual(state(),before)
 return text
}
async function privacy(){
 begin(toStory);prepare()
 const control=present(),ordinary=await download()
 begin(toStory)
 click('hr-open');click('hr-show','conduct');click('hr-file','external');click('dismiss')
 assert.equal(state().min,550)
 assert(state().people.files.some(f=>f.external))
 resume()
 prepare()
 const reviewed=present({reload:true}),sample=await download()
 const privateLines=reviewed.people.mail.filter(v=>v.kind==='sensitive')
 assert(privateLines.length>=2)
 assert(reviewed.people.files.every(f=>f.done))
 assert.equal(sample,ordinary)
 assert.deepEqual(reviewed.story.team.feed,control.story.team.feed)
 assert.deepEqual(reviewed.story.result,control.story.result)
 assert.deepEqual(reviewed.careerResult,control.careerResult)
 assert.deepEqual(reviewed.career.history,control.career.history)
 for(const {text} of privateLines)assert(!sample.includes(text)&&!app().includes(escapeHTML(text)))
 restart()
 assert(state().people.mail.some(v=>v.kind==='sensitive'))
 // Approved hiring should unlock one extra slot, debit onboarding once and
 // preserve the coverage decision on reload and at review.
 read(0);read(1)
 click('hr-open');click('hr-show','staff');click('hr-request','hire-0');click('dismiss')
 assert.equal(state().story.extra,0)
 resume()
 story('tab','team');lead('cover-')
 assert.equal(state().story.extra,1)
 assert.equal(state().people.cost,240)
 const hire=state().people.hire
 assert(hire)
 const hired=present({reload:true})
 assert.equal(hired.career.peopleMemory.hire,hire)
 assert.equal(hired.story.result.net,240)
 assert.equal(hired.career.reserve,reviewed.career.reserve+240)
 console.log('Season passed · identical work samples and scores for private and control runs, staffing charge posted once')
}
privacy().catch(e=>{console.error(e);process.exitCode=1})
