// Public behavior of the company actor simulation, including model failures,
// identical save round trips, private-data isolation and departed colleagues.
'use strict'
const assert=require('node:assert/strict'),vm=require('node:vm')
const {start}=require('./harness.cjs')
const game=start(),ctx=game.ctx
const [L,AI,C]=vm.runInContext('[LivingCo,AI,Company]',ctx)
const clone=o=>JSON.parse(JSON.stringify(o))
const keys=Object.keys(C.cast)
const secret='never-forward-8531'
function fresh(seed=1,roster={}){
 const s={player:'Gianni',phase:'play',roster,career:{rep:58,reserve:6980,office:{bond:2,last:{javi:'I checked the last order.'}},teamMemory:{staff:{jules:{trust:1,links:{javi:2},memory:'That rehearsal worked.'}}}},
  campaign:{level:2,week:3,id:'week3',step:0,seed,attempt:1,lab:{},picks:[],read:[],notes:[secret],history:[]},
  people:{mail:[{text:secret}],files:[{command:secret}]},notes:secret}
 const before=clone(s)
 L.init(s);L.start(s)
 const after=clone(s)
 delete after.world
 assert.deepEqual(after,before,'Only world is mutated')
 assert.equal(s.world.cash,26980)
 assert.equal(s.world.staff.jules.bond,10)
 assert.equal(s.world.staff.alex.bond,10)
 assert.equal(s.world.staff.jules.links.javi,16)
 assert(s.world.staff.jules.memory.includes('That rehearsal worked.'))
 assert.equal(s.world.step,0)
 const same=clone(s);L.init(s);L.start(s);assert.deepEqual(clone(s),same)
 return s
}
function next(s,seed){
 const c=s.campaign
 c.week++;c.id='week'+c.week;c.seed=seed;c.step=0;c.read=[]
 L.start(s)
 assert.equal(s.world.week,c.week)
 assert.equal(s.world.step,0)
}
function turn(s,fx={},actor='camila'){
 const i=s.campaign.step
 assert(L.advance(s,i,fx,actor))
 assert.equal(s.world.step,i+1)
 const same=clone(s)
 assert.equal(L.advance(s,i,fx,actor),false)
 assert.deepEqual(clone(s),same)
 s.campaign.step++
}
function action(s,suffix){
 const opt=L.options(s).find(item=>item.id.split('-')[1]===suffix)
 assert(opt,'No '+suffix+' option')
 assert(L.act(s,opt.id))
 const same=clone(s)
 assert(!L.act(s,opt.id))
 assert.deepEqual(clone(s),same)
 assert.equal(L.options(s).length,0)
}
const initial=fresh()
assert(!L.advance(initial,3,{cash:100}))
assert(!L.act(initial,'0-lead'))
initial.campaign.read=[1,1]
assert(!L.act(initial,'0-lead'),'Cannot get credit twice for a single record')
initial.campaign.read.push(3)
const ally=clone(initial),rival=clone(initial)
const who=initial.world.claim.k
action(ally,'share');action(rival,'lead')
assert(ally.world.staff[who].bond>rival.world.staff[who].bond)
assert(ally.world.rival[who]>rival.world.rival[who])
assert(ally.world.staff[who].memory.includes('shared'))
assert(rival.world.staff[who].memory.includes('took'))
turn(ally)
assert(!L.act(ally,'0-share'))
turn(ally,{cash:143,trust:12,oppose:'javi',ally:'christina'})
assert(ally.world.staff.christina.bond>ally.world.staff.javi.bond)
turn(ally);turn(ally)
assert(!L.options(ally).length)
next(ally,5)
assert(ally.world.staff.christina.personal.length)
assert.equal(ally.world.cycle,2)
assert.equal(ally.world.turns,4)
assert(L.summary(ally).length>20)
const quiet=fresh(4,Object.fromEntries(keys.map(k=>[k,'quiet'])))
for(let i=0;i<4;i++)turn(quiet)
assert.equal(L.feed(quiet).length,0)
assert.equal(L.options(quiet).length,0)
assert.equal(quiet.world.marketLog.length,1)
for(const k of keys){
 assert.equal(L.available(quiet,k),false)
 assert.match(L.ask(quiet,k),/off duty/)
}
const single=fresh(23,{...quiet.roster,alex:'auto'})
for(let i=0;i<4;i++)turn(single)
assert(L.feed(single).every(m=>m.k==='alex'&&!m.to))
assert(single.world.projects.every(p=>p.owner!=='alex'||p.progress<100))
const help=fresh(),bare=clone(help)
help.campaign.coverage=1
const progress=s=>s.world.projects.reduce((v,p)=>v+p.progress,0)
turn(help);turn(bare)
assert.equal(progress(help)-progress(bare),15)
assert(help.world.covered)
for(let i=1;i<4;i++)turn(help)
assert.equal(help.world.feed.filter(v=>v.text.includes('relief specialist')).length,1)
help.campaign.review={qualify:true,decisions:[{label:'Launch in one venue',note:secret}]}
help.campaign.owner='christina'
L.carry(help);L.carry(help)
assert.equal(help.world.products.length,1)
assert(!JSON.stringify(help.world).includes(secret))
assert.equal(help.world.products[0].owner,'christina')
next(help,12)
assert(!help.world.covered)
assert(help.world.feed.some(v=>v.week===4&&v.k==='christina'&&v.text.includes('from week 3')))
const outcomes=new Set()
let held=0,poached=0,rehires=0,better=0,pairs=0
for(let n=1;n<=80;n++){
 const s=fresh(n)
 let opening=s.world.cash
 for(let j=0;j<6;j++){
   if(j)next(s,n*23+j)
   const w=s.world
   for(let i=0;i<4;i++){
    if(L.options(s).some(v=>v.id.includes('recruit-'))){
     action(s,'recruit');rehires++
    }
    const test=w.offer&&i===2&&L.options(s).some(v=>v.id.endsWith('-stay'))?clone(s):null
    const k=w.offer?.k
    turn(s)
    if(test){
      action(test,'stay')
      turn(test)
      const left=w.staff[k].status==='At rival',also=test.world.staff[k].status==='At rival'
      assert(!also||left)
      if(left)poached++
      else held++
      if(left&&!also)better++
    }
    assert(w.staff&&w.projects.length===3&&new Set(w.projects.map(p=>p.name)).size===3)
    assert(w.projects.every(p=>p.progress>=0&&p.progress<=100&&p.due>=w.week))
    for(const key of ['trust','growth','quality','morale'])assert(Number.isFinite(w[key])&&w[key]>=0&&w[key]<=100)
    for(const actor of keys){
      const p=w.staff[actor]
      assert(Number.isFinite(p.load)&&p.load>=0&&p.load<=100)
      assert(Number.isFinite(p.bond)&&Math.abs(p.bond)<=100)
      if(p.status==='At rival')assert(!L.available(s,actor))
    }
    assert(L.feed(s).every(a=>keys.includes(a.k)&&a.text&&!a.text.includes('undefined')&&(!a.to||keys.includes(a.to)&&a.to!==a.k)))
   }
   outcomes.add(w.competitor.lastMove)
   pairs+=w.feed.filter(p=>p.to&&p.week===w.week).length
   assert(!JSON.stringify(w).includes(secret))
   assert.equal(w.cash,opening+w.ledger.reduce((n,v)=>n+(v.net.cash||0),0))
   const reload=clone(s)
   L.start(reload)
   assert.deepEqual(clone(s),reload)
 }
 assert(s.world.completed.length>0)
 assert(s.world.completed.every(p=>p.owner!==p.reviewer))
 assert.equal(s.world.marketLog.length,6)
}
assert(pairs&&held&&poached&&better&&rehires)
assert(['cut','ship','pitch','hire'].every(k=>outcomes.has(k)))
console.log('LivingCo · 480 simulated weeks',JSON.stringify({moves:[...outcomes],pairs,held,poached,better,rehires}))
async function model(){
 AI.ready=()=>true;AI.label=()=>'offline test'
 ctx.G.save=()=>{}
 let calls=[]
 AI.plan=async opts=>{
   calls.push(opts)
   return {via:'offline test',action:opts.schema.action[0]}
 }
 const s=fresh()
 await L.prepare(s)
 assert.equal(calls.length,1)
 assert(!JSON.stringify(calls).includes(secret))
 assert(!JSON.stringify(calls).includes('checked the last order'))
 assert(!JSON.stringify(calls).includes('That rehearsal worked.'))
 assert(s.world.plan)
 await L.prepare(s)
 assert.equal(calls.length,1)
 turn(s)
 assert(L.feed(s).some(v=>v.via==='offline test'))
 for(const scenario of ['wrong actor','moved','intervened','off duty','closed','cancel','malformed','offline']){
  const v=fresh()
  AI.plan=async opts=>{
    if(scenario==='offline')throw Error('disconnected')
    if(scenario==='moved')turn(v)
    if(scenario==='off duty')v.roster=quiet.roster
    if(scenario==='intervened')action(v,'share')
    if(scenario==='closed')v.campaign=null
    return scenario==='malformed'?{}:{via:'offline test',action:scenario==='wrong actor'?'promote':opts.schema.action[0]}
  }
  await L.prepare(v,()=>scenario!=='cancel')
  assert(!v.world.plan,scenario)
 }
 console.log('LivingCo · bounded planner, private data isolation, stale choices and interrupted generation passed')
}
model().catch(e=>{console.error(e);process.exitCode=1})
