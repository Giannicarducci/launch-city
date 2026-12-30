// Play through Levels 2–8 via the actual menu, workbench, team and review
// controls after two completed Level 1 weeks. Separate fixtures test migration and edge cases.
'use strict'
const {start,storage,state}=require('./harness.cjs')
const {solve}=require('./leaderlab.cjs')
const vm=require('node:vm'),assert=require('node:assert/strict')
const key='launchcity.local.l1.ai2'
const inject='<b>boss</b> & scope'
const confidential=/private-closed-door|independent desk|private check-in arranged|retaliation concern|separate workspaces|independent review desk/i
const v10=(rank=1)=>({
 version:2,started:true,player:'Gianni',phase:'done',page:'hub',min:720,ev:{},read:{},log:[],roster:{},
 people:{mail:[{text:'private-closed-door'}]},
 weekHandoff:{title:'Close the gate',verdict:'Pilot on hold',promise:'Unapproved timing',approval:false,nextCheck:'Audit the ledger',private:'private-closed-door'},
 careerResult:{title:'Promotion earned',ended:false},career:{rank,weeks:2,history:[
  {n:1,title:'First assignment',subtitle:'Reviewed',private:'private-closed-door'},
  {n:2,title:'Promotion earned',subtitle:'Ready to lead'}],rep:62,reserve:6200,funding:62,teamMemory:{staff:{javi:{trust:1,memory:'I still have the test trace.'}}}}
})
let g,C,L,P
function boot(){
 g=start()
 ;[C,L,P]=vm.runInContext('[Campaign,LeaderLab,ProductLab]',g.ctx)
 vm.runInContext('Math.random=()=>0.3241277',g.ctx)
}
function reset(saved=v10()){
 for(const k of Object.keys(storage))delete storage[k]
 if(saved)storage[key]=JSON.stringify(saved)
 storage[key+'.options']='{}'
 boot()
}
const app=()=>g.app.innerHTML
const buttons=()=>Array.from((g.dialog.open?g.dialog.innerHTML:app()).matchAll(/<button\b[^>]*>/g),m=>m[0])
const ids=a=>buttons().filter(t=>!t.includes(' disabled')&&t.includes('data-a="'+a+'"')).map(t=>t.match(/data-id="([^"]*)"/)?.[1]||'')
function click(a,id=''){
 assert(ids(a).includes(String(id)),'Missing or disabled '+a+' '+id+' | '+buttons().map(t=>t.match(/data-a="([^"]+)"/)?.[1]).slice(0,25).join(' '))
 g.click(a,String(id))
 const text=app().replace(/<[^>]*>/g,' ')
 assert(!/\bundefined\b|\bNaN\b|\[object Object\]/.test(text),'Incomplete UI after '+a)
 assert(!app().includes(inject),'Unescaped note')
}
const cp=(a,id='')=>click('cp-'+a,id)
const tab=t=>cp('tab',t)
function stale(cmd,id=''){
 const before=state()
 g.click('cp-'+cmd,String(id))
 assert.deepEqual(state(),before,'Stale '+cmd+' changed the save')
}
function write(name,value){
 assert(app().includes('data-cp="'+name+'"'))
 g.input({cp:name},value)
 if(name==='question')assert(!storage[key].includes(value),'Unsent question escaped into a career save')
 else assert.equal(state().campaign[name],value)
}
function resume(){
 const before=state()
 boot()
 click('start')
 const restored=state()
 assert.deepEqual(restored.campaign,before.campaign)
 assert.deepEqual(restored.career,before.career)
 assert.deepEqual(restored.world,before.world)
 assert.deepEqual(restored.people,before.people)
}
function join(rank=1){
 cp('map')
 assert.equal(ids('cp-practice').length,7)
 cp('promote');cp('join')
 const s=state()
 assert.equal(s.campaign.level,rank+1)
 assert.equal(s.campaign.week,3)
 assert.equal(s.career.rep,62)
 assert.equal(s.firstJob.trail,'Close the gate\nPilot on hold\nAudit the ledger')
 assert.equal(s.firstJob.handoff.approval,false)
 assert.equal(s.firstJob.handoff.promise,'Unapproved timing')
 assert.doesNotMatch(JSON.stringify(s.firstJob),confidential)
 assert(!s.campaign.practice)
 assert(s.world.cash>20000)
 assert.equal(s.world.staff.javi.memory,'I still have the test trace.')
}
function practice(){
 reset()
 const before=storage[key]
 for(let l=2;l<=8;l++){
  cp('map');cp('practice',l)
  assert(ids('cp-leave').length)
  tab('evidence');cp('read',0);tab('lab')
  assert(ids('cp-lab').length)
  assert.equal(storage[key],before)
  cp('leave')
  assert.equal(storage[key],before)
 }
 reset(null)
 cp('map')
 assert(!ids('cp-promote').length)
 cp('practice',2);tab('evidence');cp('read',0);cp('leave')
 assert(!storage[key])
 reset(v10(0));cp('map');assert(!ids('cp-promote').length)
 g.click('cp-join');assert(!state().campaign)
 reset();join()
}
function product(x,poor){
 const [job,goal,a,b,c,follow]=[[1,2,0,2,3,1],[2,0,1,3,4,0],[0,1,1,2,4,2]][x.seed%3]
 return ['int-0-0','int-0-1','job-'+job,'goal-'+goal,'add-'+a,...poor?[]:['add-'+b,'add-'+c],
    'try-0','run','try-1','run','publish','follow-'+(poor?1:follow)]
}
function lab(poor=false,route=''){
 tab('lab')
 const s=state(),x=s.campaign,M=x.level===2?P:L
 const plan=x.level===2?product(x,poor):solve(L,s,4,route)
 assert(!M.result(s).complete)
 for(const id of plan)cp('lab',id)
 const r=M.result(state())
 assert(r.complete)
 if(!poor)assert.equal(r.score,4)
 if(route)assert.equal(r.route,route)
 stale('lab',x.level===2?'add-1':'clear')
}
function sign(i,poor,steady=false){
 if(!poor&&i<2){
   tab('team')
   const choices=ids('cp-lead')
   assert(choices.length)
   const move=choices.find(k=>/-share|-relief|-repair/.test(k))||choices[0]
   cp('lead',move)
   stale('lead',move)
   assert.equal(ids('cp-lead').length,0)
 }
 tab('desk')
 const s=state(),x=s.campaign
 const stage=C.case(s).stages[i]
 const idx=stage.options.findIndex(v=>v.score===(poor?0:steady&&i<3?1:2))
 assert(idx>=0)
 stale('sign',i)
 cp('pick',i+'-'+x.order[i].indexOf(idx))
 write('draft',inject+' on '+i)
 assert.equal(state().campaign.pending,idx)
 if(i===1)resume()
 if(i===3)assert.equal(app().includes('Last chance to lead'),poor)
 cp('sign',i)
 const n=state().campaign
 assert.equal(n.picks[i],idx)
 assert.equal(n.step,i+1)
 if(i===3&&poor){assert(app().includes('missed this week'));assert(app().includes('One more source'))}
 assert(n.notes[i].includes(inject))
 assert.equal(n.pending,null)
 stale('pick',i+'-0');stale('sign',i)
}
function socialReply(boost=false){
 tab('reach');cp('reach',boost?'boost':'limit');stale('reach',boost?'limit':'boost')
 const incident=vm.runInContext('Reach',g.ctx).incident(state())
 if(incident){cp('reach','call-'+incident.key);stale('reach','call-0')}
}
function week({passive=false,poor=false,priv=false,route='',closing=0,steady=false,absent=false}={}){
 const s=state(),x=s.campaign
 const level=x.level
 assert(!x.done)
 if(priv){
  click('hr-open');click('hr-show','conduct');click('hr-file','external');click('dismiss')
  assert(state().people.files.some(f=>f.external))
 }
 tab('company')
 assert(app().includes(s.world.competitor.name))
 tab('evidence');cp('read',0)
 stale('read',0);stale('cite',3)
 if(!poor)cp('read',1)
 stale('file',x.id)
 if(!passive&&!closing&&x.reach){
  tab('reach')
  for(const id of ['creative-2','channel-0','objective-1','post'])cp('reach',id)
 }
 for(let i=0;i<4;i++)sign(i,poor,steady)
 stale('file',x.id)
 if(x.reach)socialReply(!passive&&!closing&&x.reach.prior.belowHalf)
 lab(poor,route)
 resume()
 tab('file')
 stale('file',x.id)
 cp('cite',0);cp('owner','player')
 write('metric',poor?'A discount would help':'At least 19 rooms activated per 20 attempts')
 stale('file',x.id)
 write('next',poor?'Money is tight':'On Monday, compare the first cohort with controls.')
 resume()
 cp('handoff-metric',poor?'attention':'outcome')
 stale('file',x.id)
 cp('handoff-next',poor?'expand':'verify')
 if(absent){
   // A valid owner can become unavailable even after the last product decision.
   cp('owner','javi')
   click('settings');click('cast');click('roster-person','javi');click('roster-mode','quiet');click('cast-exit')
   assert(!ids('cp-owner').includes('javi'))
   assert.equal(state().roster.javi,'quiet')
   stale('file',x.id)
   assert(!state().campaign.done&&!state().people.settled)
   resume()
   stale('file',x.id)
   cp('owner','player')
 }
 if(closing){
  // Same work, two balances straddling the reserve floor by one dollar.
  const pre=state()
  const delta=(level===2?P:L).result(pre).effects.cash
  pre.world.cash=closing-delta
  reset(pre);click('start')
 }
 stale('file','old-week')
 cp('file',x.id)
 const a=state(),r=a.campaign.review
 assert.equal(a.career.weeks,x.week)
 assert.equal(a.career.reserve,a.world.cash)
 assert.equal(a.campaign.history.length,x.history.length+1)
 assert.equal(r.level,level)
 assert.equal(r.score,r.grading.reduce((n,item)=>n+item[1],0))
 assert.equal(r.cashLines.reduce((sum,k)=>sum+k[1],r.opening.cash),r.cash)
 assert.equal(r.source,C.case(a).sources[0].label)
 assert.equal(r.decisions.length,4)
 assert.equal(r.id,x.id)
 assert.equal(r.qualify,!poor)
 assert.equal(r.critical,poor)
 assert.equal(r.score,poor?1:steady?15:18)
 if(priv)assert(a.people.files.every(f=>f.done))
 stale('file',x.id);stale('sign','3');stale('lab','add-2');stale('read','2')
 tab('portfolio');assert(app().includes(g.ctx.G.esc(r.artifact)))
 assert.doesNotMatch(app(),confidential)
 assert.doesNotMatch(JSON.stringify(a.world),confidential)
 tab('review');resume()
 return r
}
function advance(){
 const before=state()
 cp('next',before.campaign.id)
 const a=state()
 assert.equal(a.campaign.level,before.campaign.level+Number(before.campaign.review.promoted))
 assert.equal(a.campaign.week,before.campaign.week+1)
 assert.deepEqual(a.campaign.history,before.campaign.history)
 assert(a.world.turns>=before.world.turns)
 assert.equal(a.campaign.done,false)
 stale('next',before.campaign.id)
}
async function portfolio(){
 let blob,name
 g.ctx.URL={createObjectURL:b=>{blob=b;return 'blob:work'},revokeObjectURL(){}}
 const create=g.ctx.document.createElement
 g.ctx.document.createElement=tag=>tag==='a'?{click(){name=this.download}}:create(tag)
 tab('portfolio')
 const before=state()
 cp('export','all')
 const out=await blob.text()
 assert.equal(name,'Launch-City-Portfolio.txt')
 assert.equal(out,C.exportText(before,true))
 assert.doesNotMatch(out,confidential)
 assert(out.includes(before.firstJob.trail)&&out.includes(inject))
 for(const row of before.campaign.history){
   assert(out.includes(row.artifact)&&out.includes(row.metric)&&out.includes(row.next))
 }
 assert.deepEqual(state(),before)
 tab('review')
 return out
}
function legacy(){
 const {play,interview,reset}=require('./career.cjs')
 reset()
 play({fresh:true,field:true,fixed:true})
 const promotion=play({field:true,fixed:true})
 interview(promotion.c)
 const reward=state()
 assert.equal(reward.career.rank,1)
 boot();click('start')
 g.click('restart')
 cp('promote');cp('join')
 const next=state()
 assert.equal(next.campaign.level,2)
 assert.equal(next.career.reserve,reward.career.reserve)
 assert.equal(next.firstJob.history.length,2)
 assert(next.firstJob.trail)
 assert(!next.company&&!next.weekHandoff)
 assert(!next.careerResult)
 assert.equal(next.world.cash,20000+reward.career.reserve)
 resume()
 tab('team');cp('person','javi')
 write('question','Which approach would you challenge?')
 cp('talk')
 assert.equal(state().campaign.qna.javi.length,1)
 write('question','I need confidential help about sexual harassment.')
 cp('talk')
 assert(g.dialog.open&&g.dialog.innerHTML.includes('Joshune')&&g.dialog.innerHTML.includes('independent reviewer'))
 click('dismiss')
 assert.equal(state().campaign.qna.javi.length,1)
 assert.equal(state().campaign.question,'')
 assert(!JSON.stringify(state().campaign).includes('I need confidential help'))
 const r=week({absent:true})
 assert.equal(r.owner,'You')
 console.log('Campaign passed · checkout promotion, guided contact, HR referral and unavailable handoff owner blocked across reload')
}
function rotating(){
 const {interview}=require('./career.cjs')
 reset(null)
 click('mix-start')
 for(let i=0;i<2;i++){
  const x=state().story
  assert(x)
  const choose=(k,n)=>click('story-pick',k+'-'+x.order[k].indexOf(n))
  click('story-read',0);click('story-read',1)
  click('story-tab','team')
  const intervene=prefix=>click('story-lead',ids('story-lead').find(v=>v.startsWith(prefix)))
  intervene('cover-');intervene('follow-')
  if(ids('story-lead').includes('credit'))intervene('credit')
  click('story-tab','brief')
  for(const k of ['cause','move','metric'])choose(k,x.cause)
  click('story-submit');choose('scope',x.scope);click('story-authorize')
  choose('friday',0);click('story-finish')
  assert(state().careerResult.office.qualify)
  if(!i){click('restart');click('confirmRestart')}
 }
 interview(click)
 const s=state(),sample=vm.runInContext('Story',g.ctx).sample(s)
 assert.equal(s.career.rank,1)
 click('restart')
 assert(!ids('confirmRestart').length,'A promoted rotating player should receive a new role')
 cp('join')
 assert.equal(state().firstJob.trail,sample)
 assert.equal(state().campaign.level,2)
 assert.equal(state().campaign.week,3)
 assert(C.exportText(state(),true).includes(sample))
 assert(!state().story)
 resume()
 console.log('Campaign passed · two rotating Level 1 shifts, promotion panel and L2 handoff with previous work')
}
function minimumCrew(start){
 const s=structuredClone(start)
 s.roster={}
 for(const k of Object.keys(s.world.staff))s.roster[k]='quiet'
 reset(s);click('start')
 tab('team')
 assert.deepEqual(ids('cp-lead'),['0-handover'])
 cp('lead','0-handover')
 stale('lead','0-handover')
 assert.equal(state().world.quality,s.world.quality+1)
 assert.equal(state().world.growth,s.world.growth-1)
 assert.deepEqual(ids('cp-lead'),[])
 tab('evidence');cp('read',0)
 tab('file');cp('cite',0)
 tab('evidence');cp('read',1)
 assert.equal(state().campaign.source,0,'Checking another source must preserve the chosen citation')
 console.log('Campaign passed · a fully off-duty roster retains an independent, costed leadership option')
}
function finalChecks(seed){
 // Meeting all other review criteria does not finance an insolvent charter or fill a vacant seat.
 for(const failure of ['vacancy','underfunded','declined']){
  const s=structuredClone(seed),x=s.campaign
  x.lab.profile.absent=[]
  const key=x.seed%2?'jules':'cesarino'
  if(failure==='declined')s.world.staff[key].bond=-50
  reset(s);click('start')
  tab('evidence');cp('read',0);cp('read',1)
  for(let i=0;i<4;i++)sign(i,false)
  if(x.reach)socialReply()
  tab('lab')
  assert(app().includes('all four charter checks'))
  const picks=[1,failure==='underfunded'?0:1,x.seed%2,failure==='vacancy'?3:failure==='declined'?0:2]
  picks.forEach((v,i)=>cp('lab','choose-'+i+'-'+v))
  if(failure==='declined')assert(app().includes('unwilling or unavailable'))
  cp('lab','sign')
  tab('file');cp('owner','player')
  write('metric','12 rooms per region');write('next','Next Friday, test partner access.')
  cp('handoff-metric','outcome');cp('handoff-next','verify')
  cp('file',x.id)
  const r=state().campaign.review
  assert(r.score>=16)
  assert(!r.champion&&!r.qualify&&!r.fired)
  if(failure==='declined')assert(r.summary.includes('declined the offer'))
  advance()
  assert.equal(state().campaign.level,8)
 }
 console.log('Campaign passed · underfunded charter, vacant seat and refused appointment must return to council')
}
async function run(){
 legacy()
 practice()
 rotating()
 resume()
 const first=state()
 // Practice entered while already employed must not overwrite a live workbench draft.
 write('draft','Working with a record I have already checked.')
 const active=state()
 click('settings');cp('map');cp('practice',7);tab('team')
 cp('lead',ids('cp-lead')[0]);cp('leave');click('start')
 assert.deepEqual(state(),active)
 write('draft','')
 let check,finalJob
 for(let l=2;l<=8;l++){
  if(l===8)finalJob=state()
  const r=week({priv:l===2,route:l===8?'Founder':''})
  console.log('Active career · L'+l,r.social.headline,r.credits)
  assert.equal(r.promoted,l<8)
  assert.equal(r.champion,l===8)
  if(l===2)check=state()
  if(l<8)advance()
 }
 assert.equal(state().careerResult.exit,'completed')
 assert.equal(state().campaign.review.role,'Founder')
 assert.equal(state().campaign.history.length,7)
 const ended=state(),hire=ended.campaign.lab.recruit
 if(hire){
   const employee=ended.world.staff[hire]
   const agreed=ended.campaign.review.summary.includes('accepted your offer')
   assert.equal(employee.status==='At Daybreak Works',agreed)
   assert(ended.campaign.review.lines.at(-1).includes(agreed?'Daybreak Works':'declined the offer'))
 }
 await portfolio()
 minimumCrew(first);finalChecks(finalJob)
 console.log('Campaign passed · promotion through all seven new roles, isolated practice, signed decisions, reload and portfolio')
 reset(finalJob);click('start')
 assert(week({route:'CEO'}).champion)
 assert.equal(state().campaign.review.role,'CEO')
 assert.equal(state().careerResult.exit,'completed')
 reset(first);click('start')
 week()
 assert.deepEqual(state().campaign.review,check.campaign.review)
 assert.deepEqual(state().world,check.world)
 reset(first);click('start')
 assert(!week({steady:true}).promoted)
 assert.equal(state().campaign.credits,1)
 advance()
 assert.notEqual(state().campaign.seed,first.campaign.seed)
 assert.equal(state().campaign.level,2)
 assert.equal(state().campaign.credits,1)
 assert(week({steady:true}).promoted)
 advance()
 assert.equal(state().campaign.level,3)
 assert.equal(state().campaign.credits,0)
 console.log('Campaign passed · two 15-point reviews, a fresh case on the second week and no carry-over of spent credit')
 reset(first);click('start')
 const quiet=week({passive:true})
 assert(quiet.promoted&&state().career.audience.belowHalf)
 advance()
 const repeat=week({passive:true})
 assert(repeat.qualify&&!repeat.promoted&&repeat.social.delay)
 assert.equal(repeat.credits,1)
 assert.match(repeat.social.note,/Two campaigns in a row/)
 advance()
 assert(week({passive:true}).promoted)
 console.log('A repeated low-response pilot earns a single credit and stays recoverable')
 reset(first);click('start')
 const warning=week({poor:true})
 assert(!warning.fired&&state().career.pip)
 advance()
 const recoveryStart=state()
 assert(!week().promoted&&!state().career.pip)
 reset(recoveryStart);click('start')
 assert(week({poor:true}).fired)
 assert.equal(state().careerResult.exit,'performance')
 const old=state()
 cp('next',old.campaign.id);click('dismiss');assert.deepEqual(state(),old)
 cp('next',old.campaign.id);cp('reset')
 assert(!state().campaign&&!state().world&&state().story)
 assert.equal(state().career.alumni.at(-1).exit,'performance')
 assert.equal(state().career.rank,0)
 assert.equal(state().career.reserve,6200)
 for(const amount of [2000,2001]){
   reset(first);click('start')
   const r=week({closing:amount})
   assert.equal(r.cash,amount)
   assert.equal(r.fired,amount===2000)
   if(r.fired){
     assert(!r.promoted&&!r.champion)
     assert.equal(state().careerResult.exit,'reserve')
   }
 }
 console.log('Campaign passed · CEO and Founder routes, HR outcome parity, warning, recovery, firing, fresh start and reserve floor')
}
run().catch(err=>{console.error(String(err.stack).slice(0,1800));process.exitCode=1})
