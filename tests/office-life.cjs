// The ambient office is a visual simulation, isolated from career time/results.
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const copy=v=>JSON.parse(JSON.stringify(v))
const keys=['daniel','camila','vanessa']
const fresh=()=>({version:1,layout:2,player:{x:490,y:540},credits:350,xp:0,level:1,completed:[],upgrades:[],team:{daniel:{energy:85,task:''},camila:{energy:85,task:''},vanessa:{energy:85,task:''}},contract:null,event:null,tab:'projects',selected:'',journal:[]})
function harness(){
 const listeners={},frames=new Map();let nextFrame=0
 const nodes=new Map()
 const document={hidden:false,getElementById:id=>nodes.get(id)||null,querySelector(){return null},querySelectorAll(){return []},addEventListener(type,handler){(listeners[type]??=[]).push(handler)}}
 const ctx={console,document,WeakMap,Map,Set,Math,Array,Object,Number,String,JSON,performance:{now:()=>0},requestAnimationFrame(fn){frames.set(++nextFrame,fn);return nextFrame},cancelAnimationFrame(id){frames.delete(id)},AI:{busy:false}}
 ctx.window=ctx
 vm.createContext(ctx)
 if(process.argv[2]){
  const html=fs.readFileSync(process.argv[2],'utf8')
  const modules=[...html.matchAll(/<script(?: src="[^"]+")?>([\s\S]*?)<\/script>/g)].map(m=>m[1]).filter(code=>code.includes('const OfficeScene=')||code.includes('const OfficeLife='))
  assert.equal(modules.length,2,'standalone must bundle the office scene and life engine')
  for(const code of modules)vm.runInContext(code,ctx)
 }else for(const filename of ['office-scene.js','office-life.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../dist',filename),'utf8'),ctx,{filename})
 const life=vm.runInContext('OfficeLife',ctx)
 const frame=time=>{const pending=[...frames.values()];frames.clear();pending.forEach(fn=>fn(time))}
 return {ctx,life,frames,frame,document,nodes,listeners}
}
const {life}=harness()
const advance=(o,seconds,context={})=>{for(let n=0;n<Math.ceil(seconds*10);n++)life.step(o,.1,context)}
function collisionFree(o,p){assert(life.walkable(o,p),`actor entered furniture at ${p.x}, ${p.y}`);assert(p.x>=65&&p.x<=935&&p.y>=208&&p.y<=580,'actor left the office floor')}
function safePath(o,from,to){
 const route=life.path(o,from,to)
 assert(route.length>0,'reachable floor points require a route')
 let previous=from
 for(const point of route){
  const length=Math.hypot(point.x-previous.x,point.y-previous.y),count=Math.max(1,Math.ceil(length/3))
  for(let n=1;n<=count;n++)collisionFree(o,{x:previous.x+(point.x-previous.x)*n/count,y:previous.y+(point.y-previous.y)*n/count})
  previous=point
 }
 assert(Math.hypot(previous.x-to.x,previous.y-to.y)<25,'route must reach its destination')
}

// Runtime data is ephemeral and must not silently earn funds, spend work, or
// change energy, trust, evidence or time while the player watches the office.
{
 const o=fresh(),career={min:550,phase:'play',ev:{ledger:{body:'Verified orders'}},notes:'Original notes',relations:{daniel:{score:2}},office:o},before=JSON.stringify(career)
 life.create(o)
 const initial=copy(life.snapshot(o))
 assert.deepEqual(Object.keys(initial).sort(),keys.slice().sort())
 const poses=new Set(),speech=new Set(),moved=new Set(),last=copy(initial)
 for(let tick=0;tick<1800;tick++){
  life.step(o,.1)
  const snapshot=life.snapshot(o)
  for(const key of keys){
   const actor=snapshot[key]
   collisionFree(o,actor)
   poses.add(actor.pose)
   if(actor.speech){speech.add(actor.speech);assert.equal(actor.pose,'chat','smalltalk belongs only to social interactions');assert(actor.speech.length<80)}
   assert(Number.isFinite(actor.x)&&Number.isFinite(actor.y))
   assert([-1,1].includes(actor.facing),'characters need a valid facing')
   assert(Number.isFinite(actor.frame))
   assert(Math.hypot(actor.x-last[key].x,actor.y-last[key].y)<=8,'movement must remain continuous rather than teleport')
   if(Math.hypot(actor.x-initial[key].x,actor.y-initial[key].y)>45)moved.add(key)
   last[key]=copy(actor)
   assert.deepEqual(copy(life.target(o,key)),{x:actor.x,y:actor.y},'interaction targets follow the live character')
  }
 }
 assert(moved.size>=2,'staggered office routines should visibly move coworkers')
 assert(poses.has('walk'),'coworkers must walk between activities')
 assert(poses.has('work'),'coworkers must visibly work at their desks')
 assert(poses.has('coffee'),'coworkers must take a coffee break')
 assert(poses.has('chat'),'coworkers should pause to interact naturally')
 assert(speech.size>=2,'social exchanges should include alternating brief lines')
 assert.equal(JSON.stringify(career),before)
}

// Existing furniture and the optional collaboration table must both be routed
// around. Check the line segments between waypoints, not just the grid cells.
for(const studio of [false,true]){
 const o=fresh();if(studio)o.upgrades=['studio']
 safePath(o,{x:320,y:540},{x:700,y:420})
 safePath(o,{x:440,y:320},{x:817,y:468})
 safePath(o,{x:640,y:320},{x:235,y:320})
 const before=JSON.stringify(o)
 for(let n=0;n<1200;n++){
  life.step(o,.1)
  for(const actor of Object.values(life.snapshot(o)))collisionFree(o,actor)
 }
 assert.equal(JSON.stringify(o),before)
}

// Calls, hidden tabs, and reduced motion must not fast-forward the ambient
// simulation, and recreating the view must not restart a person's route.
{
 const o=fresh();advance(o,6)
 const before=copy(life.snapshot(o))
 life.create(o)
 assert.deepEqual(copy(life.snapshot(o)),before,'create must reuse an existing office runtime')
 life.step(o,100,{paused:true})
 assert.deepEqual(copy(life.snapshot(o)),before)
 const reduced=fresh();life.step(reduced,5,{reduced:true})
 const still=copy(life.snapshot(reduced));life.step(reduced,60,{reduced:true})
 assert.deepEqual(copy(life.snapshot(reduced)),still,'reduced motion should retain stationary poses')
}

// Assignment/work signals prioritize desks, while exhausted staff visibly seek
// recovery. Those animations still cannot complete a task or restore energy.
{
 const o=fresh()
 o.contract={tasks:{qa:{progress:0,need:20},support:{progress:0,need:20},venue:{progress:0,need:20}}}
 o.team.daniel.task='qa';o.team.camila.task='support';o.team.vanessa.task='venue'
 const before=JSON.stringify(o)
 life.signal(o,'work')
 const working={daniel:0,camila:0,vanessa:0}
 for(let i=0;i<450;i++){
  life.step(o,.1)
  for(const [key,actor] of Object.entries(life.snapshot(o)))if(actor.pose==='work'){
   working[key]++
   assert(Math.hypot(actor.x-life.homes[key].x,actor.y-life.homes[key].y)<1,'working actors must sit at their own station')
  }
 }
 for(const key of keys)assert(working[key]>250,'assigned crew should spend most of their routine at the desk')
 assert.equal(JSON.stringify(o),before)
 o.team.daniel.energy=10
 let recoveredVisually=false
 for(let i=0;i<450;i++){life.step(o,.1);if(life.snapshot(o).daniel.pose==='coffee')recoveredVisually=true}
 assert(recoveredVisually,'an exhausted teammate should seek the lounge')
 assert.equal(o.team.daniel.energy,10,'ambient coffee must not grant free game energy')
 assert.equal(o.contract.tasks.qa.progress,0)
 o.player={x:65,y:580}
 const far=copy(life.snapshot(o))
 life.signal(o,'select','camila')
 assert.deepEqual(copy(life.snapshot(o)),far,'inspecting from across the office must not interrupt a routine')
 const camila=life.target(o,'camila');o.player={x:camila.x+50,y:camila.y+40}
 life.signal(o,'select','camila')
 assert.equal(life.snapshot(o).camila.pose,'chat')
 advance(o,1,{player:o.player})
 assert.equal(life.snapshot(o).camila.activity,'Talking with you')
}

// RAF lifecycle does not leak extra loops across view renders, fast-forward
// after tab/dialog pauses, or keep running after leaving the HQ screen.
{
 const h=harness(),o=fresh(),s={page:'hub',phase:'play',office:o,min:550},before=JSON.stringify(s)
 h.nodes.set('of-people',{children:[],setAttribute(){},appendChild(){}})
 const dialog={open:false};h.nodes.set('dialog',dialog)
 h.ctx.G={save(){assert.fail('ambient animation must not save the career')},render(){assert.fail('ambient animation must not render the whole app')}}
 h.life.sync(s,true,{reduce:false})
 assert.equal(h.frames.size,1)
 const sameRuntime=h.life.create(o),beforeRender=copy(h.life.snapshot(o))
 h.life.sync(s,true,{reduce:false})
 assert.equal(h.life.create(o),sameRuntime)
 assert.equal(h.frames.size,1,'rerender must not schedule a second RAF loop')
 assert.deepEqual(copy(h.life.snapshot(o)),beforeRender)
 for(let time=0;time<=3000;time+=100)h.frame(time)
 assert(sameRuntime.elapsed>2,'active HQ frames should advance the visual simulation')
 let paused=copy(h.life.snapshot(o)),elapsed=sameRuntime.elapsed
 h.document.hidden=true;h.frame(3100);h.frame(33000)
 assert.deepEqual(copy(h.life.snapshot(o)),paused)
 assert.equal(sameRuntime.elapsed,elapsed)
 h.document.hidden=false;h.frame(33100)
 assert(sameRuntime.elapsed-elapsed<=.101,'resuming a hidden tab must not catch up elapsed wall time')
 dialog.open=true;paused=copy(h.life.snapshot(o));h.frame(33200);h.frame(50000)
 assert.deepEqual(copy(h.life.snapshot(o)),paused)
 dialog.open=false;h.ctx.AI.busy=true;h.frame(50100)
 assert.deepEqual(copy(h.life.snapshot(o)),paused)
 h.ctx.AI.busy=false;h.frame(50200)
 assert.equal(JSON.stringify(s),before)
 s.page='chat';h.frame(50300)
 assert.equal(h.frames.size,0,'leaving HQ must stop RAF scheduling')
 s.page='hub';h.life.sync(s,true,{reduce:true})
 const reduced=copy(h.life.snapshot(o));h.frame(60000);h.frame(60100)
 assert.deepEqual(copy(h.life.snapshot(o)),reduced)
 h.life.sync(s,false,{})
 assert.equal(h.frames.size,0)
 h.life.stop();assert.equal(h.frames.size,0)
}

// A player in the route makes coworkers yield or replan, never snap across
// furniture. Moving people and a newly installed table retain legal floor feet.
{
 const o=fresh();o.player={x:620,y:405}
 let previous=copy(life.snapshot(o)),yielded=false
 for(let n=0;n<1500;n++){
  if(n===500)o.player={x:810,y:470}
  life.step(o,.1)
  const all=life.snapshot(o)
  for(const [key,actor] of Object.entries(all)){
   collisionFree(o,actor)
   assert(Math.hypot(actor.x-previous[key].x,actor.y-previous[key].y)<=8,'replanning near people must not teleport an actor')
   assert(Math.hypot(actor.x-o.player.x,actor.y-o.player.y)>30,'coworkers must not pass through the player')
   if(actor.activity==='After you')yielded=true
  }
  previous=copy(all)
 }
 assert(yielded,'a player in the corridor should elicit yielding behavior')
 const r=life.create(o),actor=r.actors.daniel
 actor.x=490;actor.y=480;actor.route=[];actor.goal=null;actor.timer=2;actor.needsPlan=false
 assert(life.walkable(o,actor))
 o.upgrades.push('studio');life.step(o,.1)
 collisionFree(o,life.snapshot(o).daniel)
 previous=copy(life.snapshot(o))
 for(let n=0;n<500;n++){
  life.step(o,.1)
  for(const [key,current] of Object.entries(life.snapshot(o))){
   collisionFree(o,current)
   assert(Math.hypot(current.x-previous[key].x,current.y-previous[key].y)<=8,'new geometry must not leave an unsafe subsequent route')
  }
  previous=copy(life.snapshot(o))
 }
}

// OS motion preference is honored as well as the in-game setting, and a live
// preference change stops/restarts a single loop without rebuilding the app.
{
 const h=harness(),o=fresh(),s={page:'hub',phase:'play',office:o},handlers=[]
 h.nodes.set('of-people',{children:[],setAttribute(){},appendChild(){}})
 const preference={matches:true,addEventListener(type,handler){if(type==='change')handlers.push(handler)}}
 h.ctx.matchMedia=query=>{assert.equal(query,'(prefers-reduced-motion: reduce)');return preference}
 h.life.sync(s,true,{reduce:false})
 assert.equal(h.frames.size,0,'OS reduced motion must not run a continuous RAF loop')
 const before=copy(h.life.snapshot(o));h.frame(0);h.frame(1000)
 assert.deepEqual(copy(h.life.snapshot(o)),before)
 preference.matches=false;handlers.forEach(handler=>handler())
 assert.equal(h.frames.size,1)
 h.frame(2000);h.frame(2100)
 preference.matches=true;handlers.forEach(handler=>handler())
 assert.equal(h.frames.size,0)
 h.life.stop()
}

// A scope decision pauses coworkers, but must not leave the player's last
// walking frame running forever or retain a prompt for a coworker who left.
{
 const h=harness(),o=fresh(),attrs={}
 h.nodes.set('of-player',{setAttribute(k,v){attrs[k]=v}})
 const prompt={textContent:''};h.nodes.set('of-nearby',prompt)
 o.event='scope'
 h.life.signal(o,'player-step',{dx:1,dy:0})
 assert.equal(attrs['data-pose'],'walk')
 h.life.step(o,.5)
 h.life.sync({page:'hub',phase:'play',office:o},true,{})
 assert.equal(attrs['data-pose'],'idle')
 assert.equal(h.life.create(o).elapsed,0,'the waiting coworkers stay paused')
 const near=h.life.target(o,'daniel');o.player={x:near.x+45,y:near.y+15}
 h.life.sync({page:'hub',phase:'play',office:o},true,{})
 assert.match(prompt.textContent,/Daniel/)
 o.player={x:330,y:575}
 h.life.sync({page:'hub',phase:'play',office:o},true,{})
 assert.equal(prompt.textContent,'')
 h.life.stop()
}

console.log('Office life passed · routines, continuous movement, collisions, live targets, work/fatigue, smalltalk, save isolation, pauses and OS reduced motion.')
