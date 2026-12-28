// Exercise the office through the actual app dispatcher and career save path.
const assert=require('node:assert/strict')
const vm=require('node:vm')
const {start,storage,state}=require('./harness.cjs')
const KEY='launchcity.local.l1.ai2'
const copy=value=>JSON.parse(JSON.stringify(value))
const clear=()=>{for(const key of Object.keys(storage))delete storage[key]}
function launch(seed){
  clear()
  if(seed)storage[KEY]=JSON.stringify(seed)
  const app=start()
  app.click('start');app.click('nav','hub')
  return app
}
function reload(seed){
  storage[KEY]=JSON.stringify(seed)
  const app=start();app.click('start');app.click('nav','hub');return app
}
const assign=app=>{
  for(const [person,task] of [['daniel','qa'],['camila','support'],['vanessa','venue']])
    app.click('office-assign',person+':'+task)
}

// A version-two career from before the office existed keeps its evidence,
// original draft, trust and clock. The new state is initialized only at HQ.
clear()
let app=start();app.click('start')
const legacy=state()
assert(!legacy.office)
legacy.min=560
legacy.ev.test={title:'Existing finding',body:'Keep the original buyer evidence.',source:'Buyer',time:550}
legacy.notes='My original notes'
legacy.desk={issueDraft:{title:'Original ticket',criteria:'Preserve these criteria.'},editing:true}
legacy.relations={daniel:{score:1,history:[{time:550,delta:1,detail:'Original conversation'}]}}
app=reload(legacy)
let saved=state(),o=saved.office
assert.equal(saved.min,560)
assert.deepEqual(saved.ev,legacy.ev)
assert.deepEqual(saved.desk,legacy.desk)
assert.equal(saved.notes,legacy.notes)
assert.deepEqual(saved.relations.daniel.history,legacy.relations.daniel.history)
assert.equal(o.version,1)
assert.equal(o.credits,350)
assert.equal(o.level,1)
assert.match(app.app.innerHTML,/The office/)

// Accepting a contract is free; idle/unassigned work cannot consume time.
app.click('office-accept','mirage')
assert.equal(state().min,560)
assert.equal(state().office.contract.id,'mirage')
const unassigned=copy(state().office)
app.click('office-work')
assert.equal(state().min,560)
assert.deepEqual(state().office,unassigned)
app.click('office-accept','handoff')
assert.equal(state().office.contract.id,'mirage')

// One owner per task, and each person can own only one task at a time.
app.click('office-assign','camila:qa')
app.click('office-assign','daniel:qa')
assert.equal(state().office.team.camila.task,'')
assert.equal(state().office.team.daniel.task,'qa')
app.click('office-assign','daniel:venue')
assert.equal(state().office.team.daniel.task,'venue')
assert(!Object.values(state().office.team).some(member=>member.task==='qa'))
assign(app)
app.click('office-work')
saved=state();o=saved.office
assert.equal(saved.min,570)
assert.equal(o.team.daniel.energy,76)
assert.equal(o.contract.tasks.qa.progress,10)
assert.equal(o.event,'scope')
const waiting=copy(o)
app.click('office-work')
assert.equal(state().min,570)
assert.deepEqual(state().office,waiting)
app.click('office-event','protect')
assert.equal(state().office.event,null)
assert.equal(state().office.contract.tasks.qa.need,20)
assert.equal(state().office.contract.reward,450)
app.click('office-event','expand')
assert.equal(state().office.contract.reward,450)
app.click('office-work')
app.click('office-collect')
saved=state();o=saved.office
assert.equal(saved.min,580)
assert.deepEqual(o.completed,['mirage'])
assert.equal(o.credits,800)
assert.equal(o.level,2)
assert.equal(o.contract,null)
const delivered=copy(o)
app.click('office-collect')
assert.deepEqual(state().office,delivered)

// Office tiers and actual funds both gate upgrades; repeat purchases are free
// of side effects. The next contract retains the same canonical clock.
app.click('office-buy','studio')
assert.equal(state().office.credits,800)
assert(!state().office.upgrades.includes('studio'))
app.click('office-buy','lounge')
assert.equal(state().office.credits,350)
assert.deepEqual(state().office.upgrades,['lounge'])
app.click('office-buy','lounge')
assert.equal(state().office.credits,350)
app.click('office-buy','plants')
assert.equal(state().office.credits,200)
app.click('office-accept','handoff');assign(app)
for(let block=0;block<3;block++)app.click('office-work')
app.click('office-collect')
assert.equal(state().min,610)
assert.equal(state().office.level,3)
assert.equal(state().office.credits,800)
const beforeStudio=copy(state())
app.click('office-buy','studio')
assert.equal(state().office.credits,0)
assert(state().office.upgrades.includes('studio'))
const bought=copy(state().office)
app.click('office-buy','studio');app.click('office-buy','missing')
assert.deepEqual(state().office,bought)
app.click('office-accept','studio');assign(app)
app.click('office-work')
assert.equal(state().office.contract.tasks.qa.progress,15)
app.click('office-work')
assert.equal(state().office.team.daniel.energy,22)
assert(Object.values(state().office.contract.tasks).every(task=>task.progress===task.need))
const readyHandoff=copy(state().office)
app.click('office-work')
assert.equal(state().min,630)
assert.deepEqual(state().office,readyHandoff)
app.click('office-break')
assert.equal(state().min,635)
assert.equal(state().office.team.daniel.energy,54)
app.click('office-collect')
assert.deepEqual(state().office.completed,['mirage','handoff','studio'])
assert.equal(state().office.credits,850)
assert.equal(state().office.xp,3)
app.click('office-accept','mirage')
assert.equal(state().office.contract,null)

// Reload keeps project rewards, progression, energy and old career content.
const beforeReload=state()
app=start();app.click('start');app.click('nav','hub')
assert.deepEqual(state().office,beforeReload.office)
assert.deepEqual(state().ev,beforeReload.ev)
assert.deepEqual(state().desk,beforeReload.desk)

// Practice uses a parked career and cannot mutate its saved office or clock.
const career=copy(state())
app.click('menu');app.click('quick-start','0')
app.click('office-break');app.click('office-buy','plants')
assert.deepEqual(state(),career)
app.click('menu');app.click('start');app.click('nav','hub')
assert.deepEqual(state().office,career.office)
assert.equal(state().min,career.min)

// Expanding scope changes every job and reward exactly once.
app=launch()
app.click('office-accept','mirage');assign(app);app.click('office-work')
app.click('office-event','expand')
assert.equal(state().office.contract.reward,650)
assert(Object.values(state().office.contract.tasks).every(task=>task.need===25))
app.click('office-event','expand')
assert.equal(state().office.contract.reward,650)
for(let block=0;block<2;block++)app.click('office-work')
app.click('office-collect')
assert.equal(state().office.credits,1000)

// A mismatched owner makes slower progress; an ordinary break restores 22.
const training=copy(state())
training.office.team.daniel.energy=50
app=reload(training)
app.click('office-break')
assert.equal(state().office.team.daniel.energy,72)
app.click('office-accept','handoff')
app.click('office-assign','camila:qa')
app.click('office-work')
assert.equal(state().office.contract.tasks.qa.progress,6)

// Base coffee and upgraded coffee cap energy, while the noon guard prevents
// partially advancing work or spending energy after time has run out.
const nearNoon=copy(state())
nearNoon.min=711
nearNoon.office.upgrades=[]
nearNoon.office.team.daniel.energy=85
nearNoon.office.team.camila.energy=95
nearNoon.office.team.vanessa.energy=100
nearNoon.office.contract={id:'handoff',reward:600,worked:0,eventSeen:false,tasks:{qa:{progress:0,need:25},support:{progress:0,need:25},venue:{progress:0,need:25}}}
nearNoon.office.team.daniel.task='qa'
nearNoon.office.credits=0
app=reload(nearNoon)
const noonOffice=copy(state().office)
app.click('office-work')
assert.equal(state().min,711)
assert.deepEqual(state().office,noonOffice)
app.click('office-buy','plants')
assert.equal(state().office.credits,0)
assert(!state().office.upgrades.includes('plants'))
app.click('office-break')
assert.equal(state().min,716)
assert.equal(state().office.team.daniel.energy,100)
assert.equal(state().office.team.camila.energy,100)
const noMoreBreaks=copy(state().office)
app.click('office-break')
assert.equal(state().min,716)
assert.deepEqual(state().office,noMoreBreaks)
const late=copy(state());late.office.team.daniel.energy=50
app=reload(late)
app.click('office-break')
assert.equal(state().min,716)
assert.equal(state().office.team.daniel.energy,50)
const lateAccept=copy(state());lateAccept.office.contract=null
app=reload(lateAccept);app.click('office-accept','handoff')
assert.equal(state().office.contract,null)
assert.equal(state().min,716)

// Movement updates only the actor transform and nearby prompt. It is free on
// the shared clock and does not render the app or change any work progress.
app=launch()
const walking=copy(state()),beforeScene=app.app.innerHTML
app.ctx.officeTest=walking
const oldLookup=app.ctx.document.getElementById
let transforms=[],saves=0,renders=0,prompt={textContent:''}
app.ctx.document.getElementById=id=>id==='of-player'?{setAttribute(name,value){transforms.push([name,value])}}:id==='of-nearby'?prompt:oldLookup(id)
app.ctx.G.save=()=>saves++
app.ctx.G.render=()=>renders++
const press=key=>vm.runInContext('Office.key({key:'+JSON.stringify(key)+'}, officeTest)',app.ctx)
assert.equal(press('d'),true)
assert.equal(walking.office.player.x,506)
assert.equal(walking.office.player.y,540)
assert.deepEqual(transforms.at(-1),['transform','translate(506 540)'])
assert.equal(walking.min,550)
assert.equal(saves,1)
assert.equal(renders,0)
assert.equal(app.app.innerHTML,beforeScene)
assert.equal(press('z'),false)

// Solid workstations stop the player rather than allowing them through desks.
const furniture=JSON.parse(vm.runInContext('JSON.stringify(OfficeScene.obstacles[0])',app.ctx))
const belowFurniture={x:furniture.x+furniture.w/2,y:furniture.y+furniture.h+17}
walking.office.player=copy(belowFurniture)
const saveCount=saves,transformCount=transforms.length
press('w')
assert.deepEqual(copy(walking.office.player),belowFurniture)
assert.equal(saves,saveCount)
assert.equal(transforms.length,transformCount)

// The collaboration table becomes an obstacle only after installing studio.
const studioTable=JSON.parse(vm.runInContext('JSON.stringify(OfficeScene.getObstacles({upgrades:["studio"]}).at(-1))',app.ctx))
const belowTable={x:studioTable.x+studioTable.w/2,y:studioTable.y+studioTable.h+17}
walking.office.player=copy(belowTable)
walking.office.upgrades=[]
press('w')
assert.equal(walking.office.player.y,belowTable.y-16)
walking.office.player=copy(belowTable)
walking.office.upgrades=['studio']
press('w')
assert.equal(walking.office.player.y,belowTable.y)

// World bounds hold, prompts track nearby teammates, and E opens their team
// panel. Movement outside HQ and while reading the briefing is ignored.
walking.office.player={x:65,y:580}
press('a');press('s')
assert.deepEqual(copy(walking.office.player),{x:65,y:580})
const danielTarget=JSON.parse(vm.runInContext('JSON.stringify(OfficeScene.targets.daniel)',app.ctx))
walking.office.player={x:danielTarget.x+80,y:danielTarget.y}
press('w')
assert.match(prompt.textContent,/E · Daniel/)
press('e')
assert.equal(walking.office.selected,'daniel')
assert.equal(walking.office.tab,'team')
assert.equal(renders,1)
assert.equal(walking.min,550)
walking.page='chat'
assert.equal(press('d'),false)
walking.page='hub';walking.office.briefing=true
assert.equal(press('d'),false)

// Installing furniture under the player must leave a walkable, saved position.
app=launch()
const furnishing=copy(state());furnishing.office.level=3;furnishing.office.credits=1000;furnishing.office.player={x:490,y:480}
app=reload(furnishing);app.click('office-buy','studio')
const furnished=state();app.ctx.edgeOffice=furnished.office
assert.equal(vm.runInContext('OfficeScene.walkable(edgeOffice,edgeOffice.player)',app.ctx),true)
assert.notDeepEqual(furnished.office.player,{x:490,y:480})
assert.equal(furnished.min,furnishing.min)
assert.equal(furnished.office.credits,200)
const trapped=copy(furnished);trapped.office.player={x:490,y:480}
app=reload(trapped);app.ctx.edgeOffice=state().office
assert.equal(vm.runInContext('OfficeScene.walkable(edgeOffice,edgeOffice.player)',app.ctx),true,'existing trapped saves must recover too')

// Each project must fit its actual minimum number of work blocks before noon.
for(const [completed,id] of [[['mirage'],'handoff'],[['mirage','handoff'],'studio']]){
 const lateProject=copy(furnishing);lateProject.min=700;lateProject.office.completed=completed;lateProject.office.contract=null;lateProject.office.player={x:490,y:540}
 app=reload(lateProject);app.click('office-accept',id)
 assert.equal(state().office.contract,null,'a thirty-minute project cannot start with twenty minutes left')
 lateProject.min=690;app=reload(lateProject);app.click('office-accept',id)
 assert.equal(state().office.contract.id,id)
}

// Minimum duration includes recovery, including the recharge-lounge upgrade.
for(const [energy,startMin,lounge,canAccept] of [[10,690,false,false],[40,690,false,false],[10,680,false,true],[40,685,false,true],[20,685,false,false],[20,685,true,true]]){
 const forecast=copy(furnishing);forecast.office.player={x:490,y:540};forecast.office.completed=['mirage'];forecast.office.contract=null;forecast.office.upgrades=lounge?['lounge']:[];forecast.min=startMin
 for(const member of Object.values(forecast.office.team))member.energy=energy
 app=reload(forecast);app.click('office-accept','handoff')
 assert.equal(!!state().office.contract,canAccept,'forecast must include the breaks needed by a tired crew')
}

// The last purchasable upgrade must save a real block and crew energy on the
// project available when it unlocks. Forecast, progress and copy must agree.
const studioResults=[]
let legacyStudio
for(const installed of [false,true]){
 const finalProject=copy(beforeStudio);finalProject.min=600
 for(const member of Object.values(finalProject.office.team))member.energy=85
 app=reload(finalProject)
 if(installed)app.click('office-buy','studio')
 assert.match(app.app.innerHTML,new RegExp((installed?20:30)+' min · specialist plan'))
 assert.match(app.app.innerHTML,/Office work and breaks use your investigation time/)
 assert.match(app.app.innerHTML,/do not award PM evidence or skill credit/)
 app.click('office-tab','space')
 assert.match(app.app.innerHTML,/Each crew member completes 50% more work per block/)
 app.click('office-tab','projects');app.click('office-accept','studio');assign(app)
 assert.match(app.app.innerHTML,new RegExp('Specialists do '+(installed?15:10)+' work per block; other roles do '+(installed?9:6)))
 let blocks=0
 while(!Object.values(state().office.contract.tasks).every(task=>task.progress===task.need)){
  app.click('office-work');blocks++
  assert(blocks<=3,'a full specialist crew must finish the available final project')
  if(installed&&blocks===1)legacyStudio=copy(state())
 }
 studioResults.push({blocks,min:state().min,energy:state().office.team.daniel.energy})
 assert.deepEqual(state().ev,finalProject.ev,'office work must not award PM evidence')
 app.click('office-collect')
 assert.deepEqual(state().office.completed,['mirage','handoff','studio'])
}
assert.deepEqual(studioResults,[{blocks:3,min:630,energy:58},{blocks:2,min:620,energy:67}])

// Existing studio ownership and partial work survive the balance update.
for(const task of Object.values(legacyStudio.office.contract.tasks))task.progress=12
app=reload(legacyStudio)
assert.deepEqual(state().office,legacyStudio.office)
app.click('office-work')
assert(Object.values(state().office.contract.tasks).every(task=>task.progress===27))

// A tired crew still requires an explicit paid break before unfinished work.
const fatigue=copy(beforeStudio);fatigue.min=600
for(const member of Object.values(fatigue.office.team))member.energy=25
app=reload(fatigue);app.click('office-accept','studio');assign(app);app.click('office-work')
assert.equal(state().office.team.daniel.energy,16)
const tired=copy(state())
app.click('office-work')
assert.deepEqual(state(),tired,'fatigue must stop progress and clock spending')
app.click('office-break')
assert.equal(state().min,615)
assert.equal(state().office.team.daniel.energy,48)
app.click('office-work')
assert.equal(state().office.contract.tasks.qa.progress,20)
assert.equal(state().office.team.daniel.energy,39)

console.log('Office passed · legacy saves, assignments, scope, clock, fatigue, upgrades, rewards, reload, practice isolation, movement, collisions and interactions.')
