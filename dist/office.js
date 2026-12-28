// The office is additive to the existing career. All work uses its canonical clock.
const Office=(()=>{
 'use strict'
 const crew={daniel:{role:'Engineering',trait:'Methodical · device specialist',skill:'qa'},camila:{role:'Support',trait:'Empathetic · customer advocate',skill:'support'},vanessa:{role:'Partnerships',trait:'Outgoing · venue connector',skill:'venue'}}
 const projects=[
  {id:'mirage',client:'MIRAGE / OPERATIONS',title:'Get the crew Friday-ready',desc:'Set up the device lab, prepare the support rota, and coordinate the venue checklist.',reward:450,need:20},
  {id:'handoff',client:'AFTERGLOW / TEAM SYSTEMS',title:'Build a better handoff',desc:'Organize the test library, refine support coverage, and set up partner check-ins.',reward:600,need:25},
  {id:'studio',client:'SOL BAY / EXPANSION',title:'Make room for the next launch',desc:'Prepare shared equipment, train the support rotation, and coordinate the next venue.',reward:850,need:30}
 ]
 const jobs={qa:{title:'Device lab',detail:'Set up the test phones and regression checklist.',skill:'qa'},support:{title:'Support rota',detail:'Prepare coverage and the escalation directory.',skill:'support'},venue:{title:'Venue checklist',detail:'Coordinate contacts and the entrance walkthrough.',skill:'venue'}}
 const studioMultiplier=1.5
 const upgrades={plants:{title:'Green corners',desc:'Palms, planters, and a little Sol Bay life.',cost:150,level:1},lounge:{title:'Recharge lounge',desc:'A proper coffee station. Breaks restore 32 energy instead of 22.',cost:450,level:2},studio:{title:'Launch studio',desc:'A furnished collaboration corner. Each crew member completes '+((studioMultiplier-1)*100)+'% more work per block.',cost:800,level:3}}
 const workRate=(o,specialist=true)=>(specialist?10:6)*(o.upgrades.includes('studio')?studioMultiplier:1)
 const esc=x=>G.esc(x),ic=(n,z=17)=>G.icon(n,z)
 const btn=(a,id,text,cl='btn',disabled=false)=>'<button type="button" data-a="'+a+'" data-id="'+esc(id)+'" class="'+cl+'" '+(disabled?'disabled':'')+'>'+text+'</button>'
 const name=k=>Chat.people[k].name.split(' ')[0]
 function init(s){
  if(!s.office||s.office.version!==1)s.office={version:1,layout:2,player:{x:490,y:540},credits:350,xp:0,level:1,completed:[],upgrades:[],team:Object.fromEntries(Object.keys(crew).map(k=>[k,{energy:85,task:''}])),contract:null,event:null,tab:'projects',selected:'',journal:[]}
  const o=s.office
  o.player=OfficeScene.safePosition(o,o.player)
  if(o.layout!==2)o.layout=2
  return o
 }
 const note=(o,text)=>{o.journal.unshift(text);o.journal=o.journal.slice(0,8)}
 const project=o=>projects.find(p=>!o.completed.includes(p.id))
 function minimumWork(o,p){
  const blocks=Math.ceil(p.need/workRate(o)),recovery=o.upgrades.includes('lounge')?32:22
  let energy=Object.values(o.team).map(t=>Math.max(0,Math.min(100,Number.isFinite(t.energy)?t.energy:85))),minutes=0
  for(let n=0;n<blocks;n++){
   const breaks=Math.max(0,Math.ceil((25-Math.min(...energy))/recovery))
   minutes+=breaks*5+10;energy=energy.map(value=>Math.min(100,value+breaks*recovery)-9)
  }
  return minutes
 }
 const finished=o=>o.contract&&Object.values(o.contract.tasks).every(t=>t.progress>=t.need)
 function status(o,k){const t=o.team[k];return t.energy<25?'Needs a break':!t.task?'Available':o.contract?.tasks[t.task]?.progress>=o.contract?.tasks[t.task]?.need?'Ready to hand off':'Working · '+jobs[t.task].title}
 function bar(value,max,cl=''){return '<span class="of-meter '+cl+'"><i style="width:'+Math.min(100,Math.max(0,value/max*100))+'%"></i></span>'}
 function tabs(o){return '<nav class="of-tabs" aria-label="Office panels">'+[['projects','plan','Projects'],['team','users','Team'],['space','office','Office']].map(([k,i,t])=>btn('office-tab',k,ic(i)+t,o.tab===k?'active':'','')).join('')+'</nav>'}
 function projectPanel(s,o){
  const c=o.contract,p=c?projects.find(p=>p.id===c.id):project(o)
  if(!p)return '<div class="of-panel-copy"><span class="of-kicker">ALL THREE DELIVERED</span><h2>A crew that clicks.</h2><p>Your office projects are complete. Take your evidence and priorities to Sofia.</p>'+btn('go','plan',ic('plan')+' Prepare noon brief')+'</div>'
  if(!c)return '<div class="of-project-intro"><span class="of-kicker">'+p.client+'</span><h2>'+p.title+'</h2><p>'+p.desc+'</p><div class="of-contract-meta"><span>'+ic('clock')+' '+minimumWork(o,p)+' min · specialist plan, including breaks</span><strong>+'+p.reward+' office fund</strong></div><div class="of-project-art" aria-hidden="true">'+ic('ticket',56)+'<span>AFTERGLOW<br><b>CREW FIRST.</b></span></div><p class="of-muted">Office work and breaks use your investigation time. Projects fund office upgrades; they do not award PM evidence or skill credit.</p>'+btn('office-accept',p.id,ic('plus')+' Accept office project','btn of-wide',s.min+minimumWork(o,p)>720)+'<small class="of-muted">Assign your specialists, run a work block, then collect the handoff.</small></div>'
  const done=finished(o)
  return '<div class="of-project-active"><div class="of-panel-heading"><span class="of-kicker">'+p.client+'</span><h2>'+p.title+'</h2><p>'+ (done?'The team is ready. Collect the project to grow your office.':'Match each job to a specialist. The team works together in ten-minute blocks.')+'</p></div><div class="of-tasks">'+Object.entries(c.tasks).map(([id,t])=>{
   const owner=Object.keys(crew).find(k=>o.team[k].task===id),ready=t.progress>=t.need
   return '<article class="of-task '+(ready?'done':'')+'"><div class="spread"><h3>'+ic(ready?'check':id==='qa'?'gear':id==='support'?'support':'ticket')+jobs[id].title+'</h3><span>'+Math.round(t.progress/t.need*100)+'%</span></div>'+bar(t.progress,t.need)+'<div class="of-assignee">'+(owner?G.face(owner,23)+' '+name(owner):'No owner')+'<span>'+(ready?'Ready':owner?(crew[owner].skill===id?'Specialist match':'Learning the role'):'Choose a teammate')+'</span></div><div class="of-assign-buttons" aria-label="Assign '+jobs[id].title+'">'+Object.keys(crew).map(k=>btn('office-assign',k+':'+id,name(k),owner===k?'selected':'',ready)).join('')+'</div></article>'
  }).join('')+'</div>'+ (done?btn('office-collect','',ic('check')+' Collect +'+c.reward+' fund','btn of-wide'): '<div class="of-project-foot">'+ic('info',15)+' '+(o.upgrades.includes('studio')?'Studio active: ':'')+'Specialists do '+workRate(o)+' work per block; other roles do '+workRate(o,false)+'.</div>')+'</div>'
 }
 function teamPanel(s,o){
  const selected=crew[o.selected]?o.selected:'daniel'
  return '<div class="of-panel-heading"><span class="of-kicker">PEOPLE MAKE THE PROJECT</span><h2>Your crew</h2><p>Balance their work and energy. Talk to them for the decisions that matter.</p></div><div class="of-cast-focus of-focus-'+selected+'">'+G.face(selected,260)+'<div><span class="of-kicker">'+crew[selected].role+'</span><strong>'+esc(Chat.people[selected].name)+'</strong><small>'+crew[selected].trait+'</small></div></div><div class="of-team-list">'+Object.keys(crew).map(k=>'<article class="of-person '+(selected===k?'selected':'')+'"><div class="row">'+G.face(k,42)+'<div><h3>'+name(k)+'</h3><span>'+crew[k].role+'</span></div><b class="of-energy '+(o.team[k].energy<25?'low':'')+'">'+o.team[k].energy+'<small>energy</small></b></div><p>'+crew[k].trait+'</p>'+bar(o.team[k].energy,100,o.team[k].energy<25?'low':'')+'<div class="of-person-status">'+esc(status(o,k))+'</div><div class="row">'+btn('call',k,ic('chat')+' Talk','btn alt')+btn('team',k,'Trust history','of-text-btn')+'</div></article>').join('')+'</div><div class="of-other-people"><span class="of-kicker">ALSO IN YOUR CONTACTS</span><div>'+['sofia','marcus','val'].map(k=>btn('call',k,G.face(k,26)+name(k),'of-contact')).join('')+'</div></div>'
 }
 function spacePanel(s,o){return '<div class="of-panel-heading"><span class="of-kicker">MAKE IT YOURS</span><h2>From loft to launch HQ.</h2><p>Deliver office projects to unlock the next tier. Upgrades stay with this career.</p></div><div class="of-level-card"><span>OFFICE LEVEL</span><strong>0'+o.level+'</strong><b>'+['','Shared loft','Growing crew','Launch headquarters'][o.level]+'</b>'+bar(o.xp,3)+'<small>'+o.xp+' / 3 projects delivered</small></div><div class="of-upgrades">'+Object.entries(upgrades).map(([id,u])=>{const owned=o.upgrades.includes(id),locked=o.level<u.level;return '<article><div class="spread"><h3>'+ic(id==='plants'?'heart':'office')+u.title+'</h3><span>'+ (owned?'Installed':u.cost+' fund')+'</span></div><p>'+u.desc+'</p>'+btn('office-buy',id,owned?ic('check')+' Installed':locked?'Unlocks at level '+u.level:'Install · '+u.cost+' fund','btn '+(owned?'ghost':'alt'),owned||locked||o.credits<u.cost)+'</article>'}).join('')+'</div>'}
 function context(s,o){
  if(o.selected==='desk')return '<div class="of-context"><span class="of-kicker">YOUR DESK</span><h3>Follow the evidence.</h3><div class="row wrap">'+btn('nav','desk','Workspace','btn alt')+btn('go','incident','Try checkout','btn ghost')+btn('go','trace','Payments','btn ghost')+'</div></div>'
  if(o.selected==='board')return '<div class="of-context"><span class="of-kicker">SPRINT BOARD</span><h3>Three priorities. Ten team-days.</h3>'+btn('go','plan','Prepare your brief '+ic('chevron'),'btn alt')+'</div>'
  if(o.selected==='lounge')return '<div class="of-context"><span class="of-kicker">COFFEE & A RESET</span><h3>A little breathing room.</h3><p>A five-minute team break restores '+(o.upgrades.includes('lounge')?32:22)+' energy.</p>'+btn('office-break','',ic('heart')+' Take a break · 5 min','btn alt',s.min+5>720||Object.values(o.team).every(t=>t.energy===100))+'</div>'
  return ''
 }
 function eventPanel(o){return '<section class="of-event" role="region" aria-label="Office disruption"><div class="of-kicker">'+ic('alert')+' INCOMING / SCOPE CHANGE</div><h3>“One more thing…”</h3><p>The venue asks for a custom seating checklist. Keep the agreed scope, or give every task five more work for an extra 200 fund.</p><div>'+btn('office-event','protect','Hold the scope','btn')+btn('office-event','expand','Add the request','btn ghost')+'</div></section>'}
 function view(s){
  const o=init(s)
  if(o.briefing)return '<section class="of-briefing">'+btn('office-briefing','','← Back to the office','btn alt')+Flow.hub(s)+'</section>'
  const active=o.contract&&!finished(o),canWork=active&&!o.event&&Object.values(o.team).some(t=>t.task&&t.energy>=25&&o.contract.tasks[t.task]?.progress<o.contract.tasks[t.task]?.need)&&s.min+10<=720
  return '<main class="of-root"><header class="of-heading"><div><span class="of-kicker">SOL BAY / MONDAY</span><h1>The office<span>.</span></h1></div><div class="of-stats"><div>'+ic('office')+'<span>HEADQUARTERS<b>Level 0'+o.level+'</b></span></div><div>'+ic('bag')+'<span>OFFICE FUND<b>'+o.credits.toLocaleString('en-US')+'</b></span></div><div class="of-delivered">'+ic('check')+'<span>DELIVERED<b>'+o.completed.length+' / 3</b></span></div></div></header><div class="of-layout"><section class="of-world"><div class="of-scene-container">'+OfficeScene.view(o,s)+(o.event?eventPanel(o):'')+'</div><div class="of-command"><div class="of-command-copy"><span class="of-live-dot"></span><div><b>'+ (finished(o)?'Ready for handoff':o.event?'Your crew needs a decision':active?'Your crew is on it':'A new day. Your move.')+'</b><small>'+(active?'Assign jobs in Projects, then advance the shared clock.':'Accept an office project or get back to the PM case.')+'</small></div></div><div class="row">'+btn('office-break','',ic('heart')+' Break <small>5 min</small>','btn ghost',s.min+5>720||Object.values(o.team).every(t=>t.energy===100))+btn('office-work','',ic('play')+' Work <small>10 min</small>','btn',!canWork)+'</div></div><div class="of-crew-strip">'+Object.keys(crew).map(k=>btn('office-target',k,G.face(k,32)+'<span><b>'+name(k)+'</b><small>'+esc(status(o,k))+'</small></span><em>'+o.team[k].energy+'%</em>','of-crew-chip')).join('')+'</div><div class="of-mission"><div>'+ic('flag',22)+'<span><b>Your first Monday</b><small>Sofia still needs your evidence and three priorities by noon.</small></span></div>'+btn('office-briefing','','PM briefing '+ic('chevron'),'of-text-btn')+'</div></section><aside class="of-sidebar">'+tabs(o)+'<div class="of-panel">'+context(s,o)+(o.tab==='team'?teamPanel(s,o):o.tab==='space'?spacePanel(s,o):projectPanel(s,o))+'<div class="of-journal" aria-live="polite">'+(o.journal[0]?ic('check',14)+' '+esc(o.journal[0]):'Your office progress saves with your career.')+'</div></div></aside></div><nav class="of-shortcuts" aria-label="Quick actions">'+[['go','incident','Checkout'],['go','trace','Payments'],['go','sense','Product sense lab'],['room','','Team room'],['team','','Team trust'],['work-ai','','Ask AI']].map(([a,id,t])=>btn(a,id,t,'of-text-btn')).join('')+'</nav></main>'
 }
 function act(a,id,s){
  if(s.phase!=='play')return false
  const o=init(s)
  if(a==='office-tab'){if(['projects','team','space'].includes(id)){o.tab=id;o.selected=''}return}
  if(a==='office-briefing'){o.briefing=!o.briefing;return}
  if(a==='office-target'){
   const target=OfficeScene.target(id,o);if(!target)return false
   if(!Object.hasOwn(crew,id))o.player={x:target.x,y:target.y};o.selected=id
   if(Object.hasOwn(crew,id)){o.tab='team';OfficeLife.signal(o,'select',id)}
   if(id==='upgrade')o.tab='space'
   if(id==='exit'){G.go('map');return}
   return
  }
  if(a==='office-accept'){
   const p=project(o);if(o.contract||!p||p.id!==id)return false
   if(s.min+minimumWork(o,p)>720){G.toast('This project needs at least '+minimumWork(o,p)+' minutes including recovery. Prepare your noon brief instead.');return false}
   o.contract={id:p.id,reward:p.reward,worked:0,eventSeen:false,tasks:Object.fromEntries(Object.keys(jobs).map(k=>[k,{progress:0,need:p.need}]))};o.event=null
   Object.values(o.team).forEach(t=>t.task='');note(o,'Project accepted · '+p.title);G.record('Office project accepted',p.title);return
  }
  if(a==='office-assign'){
   const [k,task]=id.split(':');if(!Object.hasOwn(crew,k)||!Object.hasOwn(jobs,task)||!o.contract||o.contract.tasks[task].progress>=o.contract.tasks[task].need)return false
   Object.entries(o.team).forEach(([who,t])=>{if(who!==k&&t.task===task)t.task=''})
   o.team[k].task=task;OfficeLife.signal(o,'assignment',k);note(o,name(k)+' assigned to '+jobs[task].title);return
  }
  if(a==='office-work'){
   const c=o.contract;if(!c||finished(o)||o.event)return false
   const working=Object.keys(crew).filter(k=>o.team[k].task&&o.team[k].energy>=25&&c.tasks[o.team[k].task]?.progress<c.tasks[o.team[k].task]?.need)
   if(!working.length){G.toast('Assign an available teammate before starting a work block.');return false}
   if(!G.spend(10,'Office work block',working.map(name).join(', ')+' advanced the office project.'))return false
   working.forEach(k=>{const member=o.team[k],t=c.tasks[member.task],rate=workRate(o,crew[k].skill===member.task);t.progress=Math.min(t.need,t.progress+rate);member.energy=Math.max(0,member.energy-9)})
   OfficeLife.signal(o,'work')
   c.worked+=10
   if(c.id==='mirage'&&!c.eventSeen){c.eventSeen=true;o.event='scope';note(o,'The venue has requested a scope change.')}
   else note(o,finished(o)?'All jobs ready · collect your handoff.':'Work block complete · 10 minutes elapsed.')
   return
  }
  if(a==='office-event'){
   if(o.event!=='scope'||!o.contract||!['protect','expand'].includes(id))return false
   if(id==='expand'){Object.values(o.contract.tasks).forEach(t=>t.need+=5);o.contract.reward+=200}
   o.event=null;note(o,id==='expand'?'Extra checklist accepted · +5 work per job, +200 fund.':'Scope protected · the agreed work stays on track.');G.record('Office scope decision',o.journal[0]);return
  }
  if(a==='office-break'){
   if(Object.values(o.team).every(t=>t.energy===100))return false
   if(!G.spend(5,'Team break','The office crew took a breather.'))return false
   const amount=o.upgrades.includes('lounge')?32:22
   Object.values(o.team).forEach(t=>t.energy=Math.min(100,t.energy+amount));OfficeLife.signal(o,'break');note(o,'Coffee break · +'+amount+' crew energy.');return
  }
  if(a==='office-collect'){
   if(!finished(o)||o.completed.includes(o.contract.id))return false
   const {id:completed,reward}=o.contract;o.completed.push(completed);o.credits+=reward;o.xp=o.completed.length;o.level=Math.min(3,1+o.xp);o.contract=null;o.event=null;Object.values(o.team).forEach(t=>t.task='')
   note(o,'Project delivered · +'+reward+' fund · office level '+o.level);G.record('Office handoff',o.journal[0]);G.toast('Project delivered. Your office is growing.');return
  }
  if(a==='office-buy'){
   const u=Object.hasOwn(upgrades,id)?upgrades[id]:null;if(!u||o.upgrades.includes(id)||o.credits<u.cost||o.level<u.level)return false
   o.credits-=u.cost;o.upgrades.push(id);o.player=OfficeScene.safePosition(o,o.player);note(o,u.title+' installed.');G.record('Office upgrade',u.title);return
  }
  return false
 }
 function key(e,s){
  if(s.page!=='hub'||s.phase!=='play'||s.office?.briefing)return false
  const k=e.key.toLowerCase(),delta={w:[0,-16],arrowup:[0,-16],s:[0,16],arrowdown:[0,16],a:[-16,0],arrowleft:[-16,0],d:[16,0],arrowright:[16,0]}[k],o=init(s)
  if(k==='e'){
   const near=Object.entries(OfficeScene.currentTargets(o)).sort((a,b)=>Math.hypot(o.player.x-a[1].x,o.player.y-a[1].y)-Math.hypot(o.player.x-b[1].x,o.player.y-b[1].y))[0]
   if(near&&Math.hypot(o.player.x-near[1].x,o.player.y-near[1].y)<125){act('office-target',near[0],s);G.render()}
   else G.toast('Move closer to a teammate or workstation, then press E.')
   return true
  }
  if(!delta)return false
  const x=Math.max(65,Math.min(935,o.player.x+delta[0])),y=Math.max(208,Math.min(580,o.player.y+delta[1]))
  const hit=(OfficeScene.getObstacles?OfficeScene.getObstacles(o):OfficeScene.obstacles||[]).some(r=>x>r.x-13&&x<r.x+r.w+13&&y>r.y-8&&y<r.y+r.h+8)||Object.values(OfficeLife.snapshot(o)).some(actor=>Math.hypot(x-actor.x,y-actor.y)<23)
  if(!hit){o.player={x,y};OfficeLife.signal(o,'player-step',{dx:delta[0],dy:delta[1]});const player=document.getElementById('of-player');if(player){player.setAttribute('transform','translate('+x+' '+y+')');const layer=player.parentNode;if(layer?.id==='of-people'){const ordered=Array.from(layer.children).sort((a,b)=>Number(a.getAttribute('transform').split(' ')[1].replace(')',''))-Number(b.getAttribute('transform').split(' ')[1].replace(')','')));ordered.forEach(node=>layer.appendChild(node))}}const near=Object.entries(OfficeScene.currentTargets(o)).find(([,t])=>Math.hypot(x-t.x,y-t.y)<85);const prompt=document.getElementById('of-nearby');if(prompt)prompt.textContent=near?'E · '+near[1].label:'';G.save()}
  return true
 }
 return {init,view,act,key,crew,jobs,projects,upgrades}
})()
