// Ambient office routines. Runtime belongs to this view, never the career save.
const OfficeLife=(()=>{
 'use strict'
 const keys=['daniel','camila','vanessa'],homes={daniel:{x:235,y:320},camila:{x:440,y:320},vanessa:{x:640,y:320}}
 const coffee={daniel:{x:745,y:485},camila:{x:810,y:470},vanessa:{x:875,y:470}}
 const names={daniel:'Daniel',camila:'Camila',vanessa:'Vanessa'}
 const store=new WeakMap(),speed=55,grid=20,bounds={left:65,right:935,top:208,bottom:580}
 let mounted=null,frameID=null,lastTime=null,motionQuery=null
 function reduced(prefs){
  try{if(!motionQuery&&typeof matchMedia==='function'){motionQuery=matchMedia('(prefers-reduced-motion: reduce)');motionQuery.addEventListener?.('change',()=>{if(mounted)sync(mounted.s,true,mounted.prefs)})}}catch{}
  return !!prefs.reduce||!!motionQuery?.matches
 }
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
 const obstacles=o=>typeof OfficeScene!=='undefined'?OfficeScene.getObstacles(o):[]
 function walkable(o,p,avoid=[]){
  return p.x>=bounds.left&&p.x<=bounds.right&&p.y>=bounds.top&&p.y<=bounds.bottom&&!obstacles(o).some(r=>p.x>r.x-13&&p.x<r.x+r.w+13&&p.y>r.y-8&&p.y<r.y+r.h+8)&&!avoid.some(a=>distance(p,a)<(a.radius||35))
 }
 function line(o,a,b,avoid=[]){
  const n=Math.max(1,Math.ceil(distance(a,b)/3))
  for(let i=0;i<=n;i++)if(!walkable(o,{x:a.x+(b.x-a.x)*i/n,y:a.y+(b.y-a.y)*i/n},avoid))return false
  return true
 }
 function nearest(o,p,avoid=[]){
  if(walkable(o,p,avoid))return {x:p.x,y:p.y}
  let best=null,score=Infinity
  for(let y=bounds.top;y<=bounds.bottom;y+=grid)for(let x=bounds.left;x<=bounds.right;x+=grid){const q={x,y},d=distance(p,q);if(d<score&&walkable(o,q,avoid)){best=q;score=d}}
  return best
 }
 function path(o,from,to,avoid=[]){
  // A passing person may already be within our clearance circle. Keep the
  // real start point; removing that one temporary circle prevents snapping
  // the route origin to the far side of a desk. Per-step yielding still applies.
  avoid=avoid.filter(a=>distance(from,a)>=(a.radius||35))
  const start=nearest(o,from,avoid),end=nearest(o,to,avoid)
  if(!start||!end)return []
  if(line(o,start,end,avoid))return [start,end]
  const cols=Math.floor((bounds.right-bounds.left)/grid)+1,rows=Math.floor((bounds.bottom-bounds.top)/grid)+1
  const nodes=[]
  for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
   const n={x:bounds.left+col*grid,y:bounds.top+row*grid,col,row,id:row*cols+col};n.open=walkable(o,n,avoid);nodes.push(n)
  }
  const connect=p=>nodes.filter(n=>n.open&&line(o,p,n,avoid)).sort((a,b)=>distance(a,p)-distance(b,p))[0]
  const a=connect(start),b=connect(end);if(!a||!b)return []
  const costs=new Map([[a.id,0]]),prior=new Map(),open=[a],closed=new Set()
  while(open.length){
   open.sort((v,w)=>(costs.get(v.id)+distance(v,b))-(costs.get(w.id)+distance(w,b)))
   const n=open.shift();if(closed.has(n.id))continue
   if(n.id===b.id){
    const raw=[end],cursor={n:b};while(cursor.n){raw.push({x:cursor.n.x,y:cursor.n.y});cursor.n=prior.get(cursor.n.id)}raw.push(start);raw.reverse()
    const smooth=[raw[0]];let i=0
    while(i<raw.length-1){let j=raw.length-1;while(j>i+1&&!line(o,raw[i],raw[j],avoid))j--;smooth.push(raw[j]);i=j}
    return smooth.filter((p,i)=>!i||distance(p,smooth[i-1])>.1)
   }
   closed.add(n.id)
   for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
    const col=n.col+dx,row=n.row+dy;if(col<0||row<0||col>=cols||row>=rows)continue
    const next=nodes[row*cols+col];if(!next.open||closed.has(next.id)||!line(o,n,next,avoid))continue
    const cost=costs.get(n.id)+distance(n,next)
    if(cost<(costs.get(next.id)??Infinity)){costs.set(next.id,cost);prior.set(next.id,n);open.push(next)}
   }
  }
  return []
 }
 const assigned=(o,k)=>{
  const task=o.team?.[k]?.task,t=task&&o.contract?.tasks?.[task]
  return !!(task&&t&&t.progress<t.need)
 }
 const taskLabel=(o,k)=>({qa:'Testing the device lab',support:'Preparing support coverage',venue:'Coordinating the venue'})[o.team?.[k]?.task]||'Working at the desk'
 function create(o){
  if(store.has(o))return store.get(o)
  const actors={}
  keys.forEach((k,i)=>{actors[k]={key:k,x:homes[k].x,y:i?350:320,pose:i===2?'phone':i===1?'idle':'work',activity:i===2?'Checking a message':i===1?'Heading for coffee':'Working at the desk',facing:1,frame:0,age:0,timer:[9,0,5][i],route:[],goal:null,cycle:0,blocked:0,holdUntil:0,workUntil:0,assignment:o.team?.[k]?.task||'',needsPlan:i===1}})
  const r={actors,elapsed:0,nextSocial:18,pair:null,pairSerial:0,reduced:false,geometry:(o.upgrades||[]).join('|'),eventPaused:false,playerAnim:{facing:1,until:0,elapsed:0},owner:o}
  store.set(o,r)
  return r
 }
 function publicActor(o,r,a){
  if(r.reduced)return {...homes[a.key],key:a.key,pose:assigned(o,a.key)?'work':'idle',facing:1,frame:0,activity:assigned(o,a.key)?taskLabel(o,a.key):'At the desk',speech:''}
  let speech=''
  if(a.pose==='chat'){
   if(a.holdUntil-r.elapsed>5)speech='Hey. What do you need?'
   else if(r.pair?.started&&r.pair.keys.includes(a.key)){
    const lines=[['Coffee after this?','Give me two minutes.'],['How’s the morning going?','Better after coffee.'],['Quick break after this?','Meet you in the lounge.']][(r.pairSerial-1)%3]
    const elapsed=7-(r.pair.until-r.elapsed),index=r.pair.keys.indexOf(a.key)
    if(index===0&&elapsed<2.9||index===1&&elapsed>3.3&&elapsed<6.7)speech=lines[index]
   }
  }
  return {key:a.key,x:a.x,y:a.y,pose:a.pose,facing:a.facing,frame:a.frame,activity:a.activity,speech}
 }
 function snapshot(o){const r=create(o);return Object.fromEntries(keys.map(k=>[k,publicActor(o,r,r.actors[k])]))}
 function target(o,k){const a=snapshot(o)[k];return a?{x:a.x,y:a.y}:null}
 function state(a,pose,activity,timer){if(pose==='work')a.facing=1;a.pose=pose;a.activity=activity;a.timer=timer;a.age=0;a.frame=0}
 function travel(o,a,dest,pose,activity,duration,avoid=[]){
  const route=path(o,a,dest,avoid)
  if(!route.length){state(a,'idle','Waiting for a clear path',1.5);a.needsPlan=true;return false}
  a.route=route.slice(1);a.goal={x:dest.x,y:dest.y,pose,activity,duration};a.needsPlan=false;a.blocked=0
  if(!a.route.length||distance(a,dest)<.3){a.x=dest.x;a.y=dest.y;a.route=[];state(a,pose,activity,duration)}
  else state(a,'walk',pose==='work'?'Returning to the desk':pose==='coffee'?'Walking to the lounge':pose==='chat'?'Catching up with the team':'Walking across the office',0)
  return true
 }
 function plan(o,r,a){
  a.cycle++;a.needsPlan=false
  if(a.holdUntil>r.elapsed){state(a,'chat','Talking with you',a.holdUntil-r.elapsed);return}
  if(o.team?.[a.key]?.energy<25){travel(o,a,coffee[a.key],'coffee','Taking a breather',11);return}
  if(assigned(o,a.key)||a.workUntil>r.elapsed){travel(o,a,homes[a.key],'work',taskLabel(o,a.key),18+(keys.indexOf(a.key)*3));return}
  const order={daniel:['coffee','work','phone','work'],camila:['coffee','work','idle','work'],vanessa:['work','coffee','phone','work']}[a.key]
  const mode=order[(a.cycle-1)%order.length]
  if(mode==='coffee')travel(o,a,coffee[a.key],'coffee','Coffee break',8)
  else if(mode==='work')travel(o,a,homes[a.key],'work','Working at the desk',11+keys.indexOf(a.key)*2)
  else if(mode==='phone')state(a,'phone','Checking a message',6)
  else state(a,'idle','Stretching between tasks',4)
 }
 function endPair(r){
  if(!r.pair)return
  for(const k of r.pair.keys){const a=r.actors[k];a.route=[];a.goal=null;a.timer=0;a.needsPlan=true}
  r.pair=null;r.nextSocial=r.elapsed+36
 }
 function social(o,r){
  if(r.pair){
   const pair=r.pair,all=pair.keys.map(k=>r.actors[k])
   if(all.some(a=>assigned(o,a.key)||o.team?.[a.key]?.energy<25||a.holdUntil>r.elapsed)){endPair(r);return}
   if(all.every(a=>!a.route.length)){
    if(!pair.started){pair.started=true;pair.until=r.elapsed+7;all.forEach(a=>state(a,'chat','Comparing notes with '+names[all.find(b=>b!==a).key],7))}
    all[0].facing=1;all[1].facing=-1
    if(r.elapsed>=pair.until)endPair(r)
   }
   return
  }
  if(r.elapsed<r.nextSocial)return
  const eligible=keys.filter(k=>!assigned(o,k)&&o.team?.[k]?.energy>=25&&r.actors[k].holdUntil<=r.elapsed)
  if(eligible.length<2){r.nextSocial=r.elapsed+6;return}
  const offset=r.pairSerial++%eligible.length,pair=[eligible[offset],eligible[(offset+1)%eligible.length]]
  r.pair={keys:pair,started:false};r.nextSocial=r.elapsed+42
  const spots=[{x:650,y:420},{x:710,y:420}]
  pair.forEach((k,i)=>travel(o,r.actors[k],spots[i],'chat','Waiting for '+names[pair[1-i]],12))
 }
 function tick(o,r,dt,context){
  r.elapsed+=dt
  const signature=(o.upgrades||[]).join('|')
  if(signature!==r.geometry){r.geometry=signature;for(const a of Object.values(r.actors)){
   if(!walkable(o,a)){const q=nearest(o,a);if(q){a.x=q.x;a.y=q.y}}
   if(a.route.length&&a.goal)travel(o,a,a.goal,a.goal.pose,a.goal.activity,a.goal.duration)
  }}
  social(o,r)
  for(const a of Object.values(r.actors)){
   const member=o.team?.[a.key],task=member?.task||''
   if(task!==a.assignment){a.assignment=task;if(r.pair?.keys.includes(a.key))endPair(r);a.route=[];a.goal=null;a.timer=0;a.needsPlan=true}
   const tired=(member?.energy??85)<25
   if(tired&&!a.tired&&a.holdUntil<=r.elapsed){if(r.pair?.keys.includes(a.key))endPair(r);travel(o,a,coffee[a.key],'coffee','Taking a breather',11)}
   a.tired=tired
   if(a.holdUntil>r.elapsed){a.route=[];state(a,'chat','Talking with you',a.holdUntil-r.elapsed);const p=context.player||o.player;if(p)a.facing=p.x<a.x?-1:1;continue}
   if(a.route.length){
    const next=a.route[0],d=distance(a,next),amount=Math.min(d,speed*dt),candidate={x:a.x+(next.x-a.x)/(d||1)*amount,y:a.y+(next.y-a.y)/(d||1)*amount}
    const player=context.player||o.player,others=Object.values(r.actors).filter(b=>b!==a)
    if(!walkable(o,candidate)){if(a.goal)travel(o,a,a.goal,a.goal.pose,a.goal.activity,a.goal.duration);continue}
    const yields=player&&distance(candidate,player)<37&&distance(candidate,player)<distance(a,player)-.01
    const person=others.find(b=>distance(candidate,b)<34&&distance(candidate,b)<distance(a,b)-.01)
    if(yields||person){
     a.blocked+=dt;a.pose='idle';a.activity='After you'
     if(a.blocked>1.2&&a.goal){const avoid=[...(player?[{...player,radius:39}]:[]),...others.map(b=>({x:b.x,y:b.y,radius:36}))];const route=path(o,a,a.goal,avoid);if(route.length){a.route=route.slice(1);a.blocked=0}}
     continue
    }
    a.blocked=0;a.pose='walk';a.activity=a.goal?.pose==='work'?'Returning to the desk':a.goal?.pose==='coffee'?'Walking to the lounge':'Catching up with the team';a.age+=dt;a.frame=Math.floor(a.age*7)%4
    if(Math.abs(next.x-a.x)>1)a.facing=next.x<a.x?-1:1
    a.x=candidate.x;a.y=candidate.y
    if(d<=amount+.01){a.x=next.x;a.y=next.y;a.route.shift();if(!a.route.length&&a.goal)state(a,a.goal.pose,a.goal.activity,a.goal.duration)}
   }else{
    a.age+=dt;a.frame=a.pose==='work'?Math.floor(a.age*3)%2:a.pose==='coffee'?Math.floor(a.age*.6)%2:0
    a.timer=Math.max(0,a.timer-dt)
    if(!r.pair?.keys.includes(a.key)&&(a.timer<=0||a.needsPlan))plan(o,r,a)
   }
  }
 }
 function step(o,seconds,context={}){
  const r=create(o)
  if(Object.hasOwn(context,'reduced'))r.reduced=!!context.reduced
  if(context.paused||r.reduced)return snapshot(o)
  const duration=Math.max(0,Math.min(120,Number(seconds)||0))
  r.playerAnim.elapsed+=duration
  if(o.event){
   if(!r.eventPaused){for(const a of Object.values(r.actors)){a.eventPose=a.pose;a.eventActivity=a.activity;state(a,'idle','Awaiting your scope decision',a.timer)}r.eventPaused=true}
   return snapshot(o)
  }
  if(r.eventPaused){r.eventPaused=false;for(const a of Object.values(r.actors)){a.pose=a.eventPose||'idle';a.activity=a.eventActivity||'Ready';delete a.eventPose;delete a.eventActivity}}
  let left=duration
  while(left>.00001){const dt=Math.min(.1,left);tick(o,r,dt,context);left-=dt}
  return snapshot(o)
 }
 function signal(o,kind,k){
  if(!o)return
  const r=create(o)
  if(kind==='player-step'){if(k?.dx)r.playerAnim.facing=k.dx<0?-1:1;r.playerAnim.until=r.playerAnim.elapsed+.23;paint(o);return}
  if(kind==='select'&&r.actors[k]){if(o.player&&distance(o.player,r.actors[k])>145)return;if(r.pair?.keys.includes(k))endPair(r);const a=r.actors[k];a.holdUntil=r.elapsed+9;a.route=[];state(a,'chat','Talking with you',9);paint(o);return}
  if(kind==='break'){endPair(r);for(const a of Object.values(r.actors)){a.holdUntil=0;travel(o,a,coffee[a.key],'coffee','Taking a team break',12)}return}
  if(kind==='work'||kind==='assignment'){
   if(kind==='work')endPair(r)
   for(const a of Object.values(r.actors))if((!k||a.key===k)&&assigned(o,a.key)){a.holdUntil=0;if(o.team[a.key].energy<25)travel(o,a,coffee[a.key],'coffee','Taking a breather',11);else{a.workUntil=r.elapsed+24;travel(o,a,homes[a.key],'work',taskLabel(o,a.key),20)}}
  }
 }
 function paint(o,paused=false){
  if(typeof document==='undefined')return
  const r=create(o),all=snapshot(o),layer=document.getElementById('of-people')
  if(layer)layer.setAttribute('data-paused',String(paused))
  for(const k of keys){
   const a=all[k],node=document.getElementById('of-npc-'+k)
   if(node){node.setAttribute('transform','translate('+a.x.toFixed(2)+' '+a.y.toFixed(2)+')');node.setAttribute('data-pose',a.pose);node.setAttribute('data-facing',String(a.facing));node.setAttribute('data-frame',String(a.frame));node.setAttribute('data-world-y',String(a.y))}
   const hotspot=document.querySelector?.('[data-a="office-target"][data-id="'+k+'"]')
   if(hotspot){hotspot.style.left=a.x/10+'%';hotspot.style.top=a.y/6.5+'%';hotspot.setAttribute('title',names[k]+' · '+a.activity);hotspot.setAttribute('data-pose',a.pose);const tag=hotspot.querySelector('.of-activity-tag');if(tag&&tag.textContent!==a.activity)tag.textContent=a.activity;const speech=hotspot.querySelector('.of-smalltalk');if(speech&&speech.textContent!==a.speech)speech.textContent=a.speech}
  }
  const player=document.getElementById('of-player')
  if(player){player.setAttribute('data-pose',r.playerAnim.until>r.playerAnim.elapsed&&!r.reduced?'walk':'idle');player.setAttribute('data-facing',String(r.playerAnim.facing));player.setAttribute('data-frame',String(Math.floor(r.playerAnim.elapsed*7)%4))}
  const prompt=document.getElementById('of-nearby')
  if(prompt&&typeof OfficeScene!=='undefined'&&o.player){
   const near=Object.values(OfficeScene.currentTargets(o)).filter(t=>distance(o.player,t)<85).sort((a,b)=>distance(o.player,a)-distance(o.player,b))[0]
   const text=near?'E · '+near.label:'';if(prompt.textContent!==text)prompt.textContent=text
  }
  if(layer?.children&&layer.appendChild){const children=Array.from(layer.children),ordered=children.slice().sort((a,b)=>{
   const y=n=>Number(n.getAttribute('transform')?.match(/translate\([^ ,]+[ ,]+([^ )]+)/)?.[1]||0)
   return y(a)-y(b)
  });if(ordered.some((n,i)=>n!==children[i]))ordered.forEach(n=>layer.appendChild(n))}
 }
 function stop(){if(frameID!=null&&typeof cancelAnimationFrame==='function')cancelAnimationFrame(frameID);frameID=null;mounted=null;lastTime=null}
 function paused(){return typeof document==='undefined'||document.hidden||!!document.getElementById('dialog')?.open||(typeof AI!=='undefined'&&AI.busy)}
 function frame(now){
  frameID=null;if(!mounted)return
  const {s,o,prefs}=mounted
  if(s.page!=='hub'||s.phase!=='play'||o.briefing||!document.getElementById('of-people')){stop();return}
  const freeze=paused(),gap=lastTime==null?0:now-lastTime,dt=gap>250?0:Math.max(0,Math.min(.1,gap/1000));lastTime=now
  if(!freeze)step(o,dt,{reduced:reduced(prefs),player:o.player})
  paint(o,freeze)
  if(!create(o).reduced&&typeof requestAnimationFrame==='function')frameID=requestAnimationFrame(frame)
 }
 function sync(s,active,prefs={}){
  if(!active||!s?.office||s.page!=='hub'||s.phase!=='play'||s.office.briefing){stop();return}
  const o=s.office,r=create(o),changed=mounted?.o!==o
  if(changed){stop();lastTime=null}
  r.reduced=reduced(prefs);mounted={s,o,prefs};paint(o,paused())
  if(r.reduced){if(frameID!=null&&typeof cancelAnimationFrame==='function')cancelAnimationFrame(frameID);frameID=null;lastTime=null}
  else if(frameID==null&&typeof requestAnimationFrame==='function')frameID=requestAnimationFrame(frame)
 }
 return {create,snapshot,target,step,signal,sync,stop,path,walkable,homes,coffee}
})()
