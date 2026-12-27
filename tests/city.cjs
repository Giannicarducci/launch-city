// Play exclusively through enabled UI controls. Solvers read the visible
// schedule, records and testimony instead of relying on a fixed seed.
const {start,state,storage}=require('./harness.cjs')
const assert=require('node:assert/strict')
const visit=k=>state().city?.visits[k]
const panel=g=>g.app.innerHTML.split('class="cy-live"').at(-1)
const dismiss=g=>{for(let i=0;i<6&&g.dialog.open;i++)g.click('dismiss')}
function click(g,a,id=''){
 dismiss(g)
 const opening=g.app.innerHTML.split('<button').slice(1).map(str=>str.split('>')[0])
 if(a.startsWith('city-')){
   const wanted=opening.find(el=>el.includes('data-a="'+a+'"')&&el.includes('data-id="'+id+'"'))
   assert(wanted&&!wanted.includes('disabled'),'Expected enabled '+a+' / '+id+' on '+panel(g).slice(0,200))
 }
 g.click(a,id)
 dismiss(g)
 assert(!g.dialog.open,'Interruption should dismiss')
}
const city=(g,a,id='')=>click(g,'city-'+a,id)
function splitLanes(g){
 const jobs=Array.from(panel(g).matchAll(/<span>Gate (\d+)s<\/span><span>Val (\d+)s<\/span>/g),m=>[+m[1],+m[2]])
 assert.equal(jobs.length,4)
 const choices=Array.from({length:16},(_,n)=>{
   let gate=0,desk=0
   const steps=jobs.map(([one,two],idx)=>{
    if(n&(1<<idx)){gate+=one;return 'lookup'}
    gate+=5;desk=Math.max(gate,desk)+two
    return 'side'
   })
   return {finish:Math.max(gate,desk),steps}
 })
 return choices.sort((a,b)=>a.finish-b.finish)
}
function playDoor(g,{lose=false,secret='win'}={}){
 const moves=splitLanes(g).at(lose?-1:0).steps
 moves.slice(visit('club').history.length).forEach(step=>city(g,'rope',visit('club').history.length+'-'+step))
 if(!visit('club').done){
   const options=Array.from(panel(g).matchAll(/data-a="city-last" data-id="([01])"[^>]*>.*?<b>([^<]+)<\/b>/g))
   const correct=options.find(m=>/unused admissions|accepted transfer|admission event/.test(m[2]))
   assert(correct)
   city(g,'last',secret==='win'?correct[1]:secret==='lose'?String(1-Number(correct[1])):'pass')
 }
}
const fields=['when','bank','zone','phone']
function records(g){
 return Array.from(panel(g).matchAll(/class="cy-slip"[^>]*>((?:<span>[^<]+<\/span>){4})/g),m=>Array.from(m[1].matchAll(/<span>([^<]+)<\/span>/g),n=>n[1]))
}
function playBuyer(g,{wrong=false,guess=false,badAdvice=false}={}){
 const rows=records(g)
 assert.equal(rows.length,4)
 const needed=fields.filter((k,i)=>rows.some(r=>r[i]!==rows[0][i]))
 assert.equal(needed.length,2)
 const extra=fields.find(k=>!needed.includes(k))
 if(guess)needed[1]=extra
 for(const key of needed)city(g,'ask',key)
 if(visit('support').prior)city(g,'ready')
 if(guess){city(g,'escalate');return}
 const transcript=panel(g).split('class="cy-quotes">')[1].split('</div>')[0]
 const i=rows.findIndex(r=>needed.every(k=>transcript.includes(r[fields.indexOf(k)])))
 assert(i>=0)
 city(g,'record',String(wrong?(i+1)%4:i))
 if(wrong){city(g,'escalate');return}
 const match=/Identity check required/.test(panel(g))?'hold':/One active ticket/.test(panel(g))?'resend':'retry'
 city(g,'answer',badAdvice?match==='retry'?'resend':'retry':match)
}
function playBoard(g,{slide=false,miss=false,motion=''}={}){
 const html=panel(g)
 const amount=html.includes('Cover a pilot')?'pilot':html.includes('shortfall')?'net':html.includes('whole quarter')?'all':'gap'
 city(g,'amount',amount)
 city(g,'rate',slide?'price':amount==='pilot'?'margin':'fee')
 city(g,'show')
 const check=panel(g)
 const owner=check.includes('staged reversal')?'daniel':check.includes('signed commitment')?'vanessa':check.includes('Can Support')?'camila':'val'
 const other=owner==='daniel'?'vanessa':'daniel'
 if(miss||visit('hq').prior){
   city(g,'witness',other)
   if(!miss)city(g,'second',owner)
 }else city(g,'witness',owner)
 const ok=panel(g).includes({daniel:"rehearsal took 4",vanessa:"total 220",camila:"check 4 orders",val:"handle 4 guests"}[owner])
 city(g,'motion',motion||(ok?'pass':'stop'))
}
function playSite(g,key){
 dismiss(g)
 ;({hq:playBoard,support:playBuyer,club:playDoor})[key](g)
 assert(visit(key).good&&visit(key).done,JSON.stringify(visit(key)))
}
module.exports={playSite,playBoard}

if(require.main===module){
 const key='launchcity.local.l1.ai2'
 function restore(s){
  storage[key]=JSON.stringify(s)
  const g=start();click(g,'start')
  return g
 }
 function boot(seed=1,variant=0){
  for(const k of Object.keys(storage))delete storage[k]
  const first=start();click(first,'start')
  const s=state()
  s.variant=variant
  // Hold the weekly deal constant while comparing independent diagnoses.
  s.company={...s.company,seed,events:[]}
  const g=restore(s)
  click(g,'nav','map')
  assert.match(g.app.innerHTML,/Start visit · 25 min/)
  assert.equal(state().min,550)
  return g
 }
 function book(g,k){
  if(state().city?.active)city(g,"map")
  city(g,'pick',k)
  city(g,'visit',k)
  assert.equal(state().city.active,k)
 }
 function reload(){
  const old=state()
  const g=restore(old)
  assert.deepEqual(state().city,old.city)
  assert.equal(state().min,old.min)
  return g
 }
 function effect(g,k,stat,change){
  const s=state()
  s.plan={order:[s.variant?'count':'pay','pilot','learn'],owner:'daniel',handoff:'clarify'}
  const baseline=structuredClone(s)
  delete baseline.city.visits[k]
  const fn=g.ctx.Plan.sceneAPI.impact
  assert.equal(fn(s)[stat]-fn(baseline)[stat],change,k+' effect on Friday '+stat)
 }
 // A repeatable challenge is necessary for restore. The assignment must
 // never encode the hidden payment diagnosis in names or interview details.
 for(const k of ['club','support','hq']){
  const scenes=[0,1].map(variant=>{
   const g=boot(37,variant)
   book(g,k)
   return panel(g).split('class="cy-saved"')[0]
  })
  assert.equal(scenes[0],scenes[1],k+' leaked the diagnosis before evidence')
 }
 const schedules=new Set(),clues=new Set(),economics=new Set(),speakers=new Set(),advice=new Set()
 let night,ordinary
 for(let seed=1;seed<=30;seed++){
  const g=boot(seed,seed%2)
  book(g,'club')
  const paths=splitLanes(g)
  assert(paths[0].finish<=Number(panel(g).match(/Beat the (\d+)s/)[1]))
  schedules.add(paths[0].steps.join())
  playSite(g,'club')
  if(state().city.secret)night??=seed
  else ordinary??=seed
  assert(state().ev.venue)
  book(g,'support')
  assert.equal(visit('support').prior,'club')
  assert.match(panel(g),/Compare|Interview/)
  playSite(g,'support')
  clues.add(visit('support').questions.join())
  advice.add(visit('support').history.at(-1).split(' · ').at(-1))
  assert(state().ev.customer)
  assert.equal(state().min,600)
  if(seed===1){
   effect(g,'club','wait',-4)
   effect(g,'support','recovery',1)
   city(g,'map')
   city(g,'pick','hq')
   assert.match(g.app.innerHTML,/Both visits booked/)
   g.click('city-visit','hq')
   assert(!visit('hq'))
   book(g,'support')
   const before=state()
   g.click('city-answer','retry')
   assert.deepEqual(state().city,before.city)
   assert.equal(state().min,600)
  }
  const h=boot(seed,seed%2)
  if(seed%4===0){book(h,'support');playSite(h,'support')}
  book(h,'hq')
  playSite(h,'hq')
  assert(state().ev.goal)
  economics.add(visit('hq').amount)
  speakers.add(visit('hq').second||visit('hq').witness)
  if(seed===1){
   effect(h,'hq','rollback',-5)
   effect(h,'hq','recovery',0) // Tracking case. No duplicate charges for Daniel to review.
  }
 }
 assert(night&&ordinary)
 assert(schedules.size>=5)
 assert.equal(clues.size,6)
 assert.equal(economics.size,4)
 assert.equal(speakers.size,4)
 assert.equal(advice.size,3)
 // A partially played challenge can be resumed for free. Reject a stale tap.
 let g=boot(ordinary)
 book(g,'club')
 const step=splitLanes(g)[0].steps[0]
 city(g,'rope','0-'+step)
 g=reload()
 g.click('city-rope','0-'+step)
 g.click('city-rope','2-lookup')
 assert.equal(visit('club').history.length,1)
 city(g,'map')
 g.click('city-visit','hq')
 assert(!visit('hq'))
 city(g,'visit','club')
 playSite(g,'club')
 assert.equal(state().min,575)
 g=boot(night)
 book(g,'club')
 playDoor(g,{secret:'lose'})
 assert(!visit('club').good&&!state().city.secret&&!state().ev.venue)
 g=boot(night)
 book(g,'club')
 playDoor(g,{secret:'pass'})
 assert(visit('club').good&&!state().city.secret)
 g=boot(ordinary)
 book(g,'club')
 playDoor(g,{lose:true})
 assert(!visit('club').good&&!state().ev.venue)
 for(const opts of [{wrong:true},{guess:true},{badAdvice:true}]){
  g=boot()
  book(g,'support')
  playBuyer(g,opts)
  assert(!visit('support').good&&!state().ev.customer&&visit('support').done)
  assert.equal(visit('support').trust,opts.badAdvice?-1:0)
 }
 for(const opts of [{slide:true},{miss:true},{motion:'trade'}]){
  g=boot()
  book(g,'hq')
  playBoard(g,opts)
  assert(!visit('hq').good&&!state().ev.goal&&visit('hq').done)
  if(opts.motion)assert(state().relations.vanessa.score>0)
 }
 // Cross-site assistance changes actual time costs, not just the banner.
 for(const prior of ['support','hq']){
  const fresh=boot(45);book(fresh,'club')
  const before=splitLanes(fresh)
  g=boot(45);book(g,prior);playSite(g,prior);book(g,'club')
  const after=splitLanes(g)
  const single=prior==='support'?'side':'lookup'
  const finish=list=>list.find(row=>row.steps.every(k=>k===single)).finish
  assert.equal(finish(before)-finish(after),20)
  playSite(g,'club')
 }
 // The original prototype charged a visit in advance. Preserve the payment.
 g=boot()
 book(g,'support')
 const old=state()
 delete old.city.visits.support.seed
 old.city.visits.support.questions=['mail','bank']
 g=restore(old)
 assert.match(g.app.innerHTML,/Original booking kept/)
 playSite(g,'support')
 assert.equal(state().min,575)
 const late=state()
 delete late.city
 late.page='map';late.spot='club';late.min=630
 g=restore(late)
 assert.match(g.app.innerHTML,/Start by 10:30 AM/)
 assert.match(g.app.innerHTML,/staffing cutoff/)
 late.min=695
 g=restore(late)
 assert.match(g.app.innerHTML,/Visit closed/)
 g.click('city-visit','club')
 assert(!visit('club'))
 book(g,'hq')
 playSite(g,'hq')
 assert.equal(state().min,720)
 console.log('City passed · 30 weekly deals, '+schedules.size+' door splits, hidden encounter, '+clues.size+' interview pairs, '+economics.size+' board questions, '+speakers.size+' owners, missed calls, saved visits and noon cutoff.')
}

