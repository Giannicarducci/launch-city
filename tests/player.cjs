// Player progress is process-based, idempotent and isolated from the assessment.
'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const copy=value=>JSON.parse(JSON.stringify(value))
function setup(seed={}){
  const s={version:2,started:true,variant:0,player:'Gianni',phase:'play',page:'incident',min:550,ev:{},log:[],met:{},notes:'',...copy(seed)}
  const events=[],G={esc:value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),icon:()=>'',face:()=>'',
    modal:key=>events.push(key),spend(n,title,detail){if(s.phase!=='play'||s.min+n>720)return false;s.min+=n;s.log.unshift({time:s.min,title,detail});return true}}
  const ctx={G};ctx.window=ctx;vm.createContext(ctx)
  vm.runInContext(fs.readFileSync(path.join(__dirname,'../dist/player.js'),'utf8'),ctx)
  const player=vm.runInContext('Player',ctx)
  return {s,player,events,G}
}
const ev=key=>({title:key,body:'Observed source',source:'Test',time:550})

// Reading, opening screens and the dashboard do not grant experience or time.
{
 const {s,player}=setup(),before=copy(s),p=player.sync(s)
 assert.equal(p.xp,0);assert.equal(p.level,1);assert.equal(p.energy,100)
 assert.equal(p.remaining,170);assert.equal(p.trust,50);assert.equal(p.load,0)
 const profile=copy(s.playerProgress)
 s.page='desk';player.view(s);player.badge(s);player.sync(s)
 assert.deepEqual(copy(s.playerProgress),profile)
 delete s.playerProgress;s.page=before.page;assert.deepEqual(s,before)
 assert.match(player.badge(s),/Player status · PM level 1 · Energy 100 out of 100/)
 assert.match(player.view(s),/Sofia assesses the quality of your choices separately/)
 assert.match(player.view(s),/Discovery/);assert.match(player.view(s),/Analysis/)
 assert.match(player.view(s),/Prioritization/);assert.match(player.view(s),/Alignment/)
 assert.match(player.view(s),/Delivery/);assert.match(player.view(s),/Learning/)
 assert.match(player.view(s),/aria-label="Personal energy"/)
}

// A real checkout check and a pair of independent records award once, in any order.
{
 const {s,player}=setup()
 s.ev.funnel=ev('funnel');assert.equal(player.sync(s).xp,0)
 s.ev.ledger=ev('ledger');assert.equal(player.sync(s).xp,20)
 s.incident={checked:true};assert.equal(player.sync(s).xp,40)
 const once=copy(s.playerProgress)
 for(let n=0;n<5;n++){player.view(s);player.badge(s);player.sync(s)}
 assert.deepEqual(copy(s.playerProgress),once)
 s.ev={};s.incident={checked:false};assert.equal(player.sync(s).xp,40,'earned milestones persist when a view is edited')
 const restored=setup(s);assert.equal(restored.player.sync(restored.s).xp,40)
 assert.equal(restored.player.sync(restored.s).energy,100)
}

// Greetings are not evidence. Existing genuine meetings and saved answers count.
{
 const {s,player}=setup({chat:{threads:{daniel:[{mine:true,social:true,text:'Hi'},{social:true,text:'Hello'}]}}})
 assert.equal(player.sync(s).xp,0)
 s.chat.threads.daniel.push({mine:true,text:'What did the device test show?'},{saved:'tech',text:'Observed device test'})
 s.ev.tech=ev('tech');assert.equal(player.sync(s).stats.alignment.points,1)
 s.met.camila=true;s.ev.customer=ev('customer')
 assert.equal(player.sync(s).stats.alignment.points,2)
 assert.equal(player.sync(s).stats.discovery.points,1)
 s.alerts=[{state:'waiting',observed:0}];assert.equal(player.sync(s).stats.alignment.points,2)
 s.alerts[0]={state:'acknowledged',observed:1};assert.equal(player.sync(s).stats.alignment.points,3)
 assert.equal(player.sync(s).stats.alignment.rank,2)
}

// Plans are counted as activities, never judged against a hidden case diagnosis.
{
 const results=[]
 for(const variant of [0,1]){
  const {s,player}=setup({variant,independent:true})
  s.desk={issueDraft:{title:'A draft',criteria:'An observable result',owner:'daniel',days:1}}
  assert.equal(player.sync(s).stats.prioritization.points,0)
  s.issues=[{title:'A task',criteria:'An observable result',owner:'daniel',days:1,tradeoff:'Defer a broader change'}]
  s.plan={order:['pay','pilot','care'],custom:{},sources:[],metric:'pilot',date:'daily',owner:'vanessa',stop:'none',rationale:''}
  const p=player.sync(s)
  assert.equal(p.load,9);assert.equal(p.stats.prioritization.points,3)
  assert.equal(p.stats.delivery.points,1);assert.equal(p.stats.learning.points,1)
  assert.equal(p.stats.analysis.points,0)
  assert(!player.view(s).includes('tracking gap'))
  assert(!player.view(s).includes('lost orders'))
  results.push(copy(p))
 }
 assert.deepEqual(results[0],results[1])
 const {s,player}=setup({plan:{order:['pay','count','care'],custom:{}}})
 assert.equal(player.sync(s).stats.prioritization.points,1)
 const overload=setup({plan:{order:['pay','count','heavy'],custom:{heavy:{days:6}}}})
 assert.equal(overload.player.sync(overload.s).stats.prioritization.points,0)
 assert.match(overload.player.view(overload.s),/Your plan exceeds the team’s capacity/)
 s.plan.custom.mine={days:4};s.plan.order=['mine'];assert.equal(player.sync(s).load,4)
}

// Personal energy follows simulated activity. Break timing is capped and saved.
{
 const {s,player,events}=setup({min:590})
 assert.equal(player.sync(s).energy,86)
 const before=copy(s)
 player.view(s);player.badge(s);assert.deepEqual(copy(s),before,'reading the dashboard is free')
 assert.equal(player.act('player-break','',s),true)
 assert.equal(s.min,595);assert.equal(s.log[0].title,'Personal break')
 assert.equal(player.sync(s).energy,100);assert.deepEqual(events,['player'])
 assert.equal(player.act('player-break','',s),false,'a full-energy rest cannot consume time')
 assert.equal(s.min,595)
 s.min=615;assert.equal(player.sync(s).energy,93)
 const reloaded=setup(s);assert.equal(reloaded.player.sync(reloaded.s).energy,93)
 const team=setup({min:615,log:[{time:595,title:'Team break'}]})
 assert.equal(team.player.sync(team.s).energy,93)
 const early=setup({min:595,log:[{time:555,title:'Team break'}]})
 assert.equal(early.player.sync(early.s).energy,86,'rest taken at full energy cannot bank future recovery')
 const duplicate=setup({min:615,log:[{time:595,title:'Team break'},{time:595,title:'Team break'}]})
 assert.equal(duplicate.player.sync(duplicate.s).energy,93)
}

// Rest uses the original noon guard and cannot create partial or free recovery.
{
 for(const [min,allowed] of [[715,true],[716,false],[720,false]]){
  const {s,player}=setup({min})
  const before=copy(s)
  assert.equal(player.act('player-break','',s),allowed)
  assert.equal(s.min,min+(allowed?5:0))
  if(!allowed){delete s.playerProgress;assert.deepEqual(s,before)}
 }
 const {s,player,G}=setup({min:590});G.spend=()=>false
 const prior=player.sync(s).energy
 assert.equal(player.act('player-break','',s),false)
 assert.equal(player.sync(s).energy,prior);assert.equal(s.log.length,0)
 s.phase='friday';assert.equal(player.act('player-break','',s),false)
}

// Migration adds profile metadata only. It never fills plans, trust or evidence.
{
 const {s,player}=setup({min:580,notes:'Original notebook',ev:{tech:ev('tech'),bugs:ev('bugs')},met:{daniel:true},
  desk:{issueDraft:{title:'Keep my draft'}},relations:{daniel:{score:2,history:[{detail:'Original trust'}]}}})
 const before=copy(s)
 const p=player.sync(s)
 assert.equal(p.stats.alignment.points,1);assert.equal(p.stats.delivery.points,1)
 assert.equal(p.trust,56)
 delete s.playerProgress;assert.deepEqual(s,before)
 assert.equal(s.plan,undefined)
}

// Only completed weeks bank their earned growth. Restarting cannot farm XP.
{
 const {s,player}=setup({ev:{test:ev('test'),funnel:ev('funnel'),ledger:ev('ledger')}})
 const p=player.sync(s);assert.equal(p.xp,60)
 const unfinished=player.carry(s);assert.equal(unfinished.bankedXP,0)
 s.phase='done'
 const final=player.sync(s),banked=player.carry(s)
 assert.equal(banked.bankedXP,final.xp)
 assert.equal(Object.keys(banked.milestones).length,0)
 const next=setup({playerProgress:banked})
 assert.equal(next.player.sync(next.s).xp,final.xp)
 assert.equal(next.player.sync(next.s).energy,100)
 next.s.incident={checked:true};assert.equal(next.player.sync(next.s).xp,final.xp+20)
 assert.equal(next.player.carry(next.s).bankedXP,final.xp,'discarded unfinished work must not enter career growth')
 assert.deepEqual(copy(player.carry(s)),copy(banked),'carrying the same completed save is deterministic')
}

// Temporary and unstarted runs neither initialize nor mutate player progress.
for(const extra of [{quick:true},{retry:{original:true}},{started:false}]){
 const {s,player}=setup({...extra,min:590}),before=copy(s)
 assert.equal(player.sync(s),null);assert.equal(player.badge(s),'');assert.equal(player.view(s),'')
 assert.equal(player.act('player-break','',s),false);assert.equal(player.carry(s),undefined)
 assert.deepEqual(s,before)
}

// Version-one metadata is normalized and cannot poison visible meters with NaN.
{
 const {s,player}=setup({playerProgress:{version:1,bankedXP:'bad',bankedStats:[],milestones:{unknown:true}}})
 const p=player.sync(s)
 assert.equal(p.xp,0);assert.equal(Object.keys(s.playerProgress.milestones).length,0)
 assert(!player.view(s).includes('NaN'))
}
console.log('Player status passed · real activity XP, idempotent saves, six attributes, timeline energy, personal/team rest, noon guard, trust, capacity, carry, practice isolation and neutral case handling.')

// Exercise the visible HUD, the canonical rest action, save/reload and parking
// through the real dispatcher after the module's focused calculation checks.
{
 const {start,storage,state}=require('./harness.cjs')
 for(const key of Object.keys(storage))delete storage[key]
 let app=start();app.click('start');app.click('prologue-start')
 assert.match(app.app.innerHTML,/PM Lv\. 1/)
 app.click('player');assert.match(app.dialog.innerHTML,/Personal energy/)
 assert.equal(state().min,550)
 app.click('dismiss');app.click('incident-pay');app.click('incident-open','bank')
 assert.equal(Object.keys(state().playerProgress.milestones).length,1)
 app.click('player');app.click('player-break')
 assert.equal(state().min,565)
 assert.equal(state().log[0].title,'Personal break')
 assert.match(app.dialog.innerHTML,/100<em>\/100/)
 const parked=copy(state())
 app.click('menu');app.click('quick-start','0')
 assert.doesNotMatch(app.app.innerHTML,/ps-badge/)
 app.click('player-break');assert.deepEqual(state(),parked)
 app.click('menu');app.click('start')
 assert.deepEqual(state().playerProgress,parked.playerProgress)
 app=start();app.click('start');app.click('player')
 assert.equal(state().min,565)
 assert.deepEqual(state().playerProgress,parked.playerProgress)
 assert.match(app.dialog.innerHTML,/20 career XP/)
}
console.log('Player app integration passed · HUD, canonical rest, free reads, save/reload and parked practice.')
