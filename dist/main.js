(()=>{
'use strict'
const root=document.getElementById('app'),dialog=document.getElementById('dialog');
const KEY='launchcity.local.l1.ai2',OPTIONS=KEY+'.options'
let s,parked=null,originalWeek=null,options={reduce:false},screen='menu',fromStudio='menu',dialogKey='',timer,failed=false,sessionToast=[],onTurn=false,careerStore,saveConflict=false,saveNotice='';
function fresh(variant=0){return {version:2,variant,player:'Gianni',min:550,phase:'play',page:'hub',vip:'open',tool:'',contact:'',met:{},read:{sofia:true,val:true},ev:{},log:[],notes:'',meetings:{},events:[],spot:'hq',started:false,intro:0}}
function read(){
 try{const prefs=JSON.parse(localStorage.getItem(OPTIONS));if(prefs&&typeof prefs==='object'&&!Array.isArray(prefs))options={...options,...prefs}}catch{}
 careerStore=CareerSave.open({getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)},
  {lock:navigator.locks?.request?job=>navigator.locks.request(KEY,{mode:'exclusive'},job):undefined})
 failed=careerStore.status==='unavailable'
 if(careerStore.status==='recovered')saveNotice='Your last good backup was recovered. The damaged save is preserved separately.'
 if(careerStore.state)return {...fresh(careerStore.state.variant),...careerStore.state}
 return fresh()
}
s=read()
Flow.audioSettings(options)
Mic.bind(()=>({s,screen,dialog:dialog.open?dialogKey:'',voice:options.voice!==false}))
const careerUI=()=>screen==='game'&&!parked&&!originalWeek&&!s.quick&&!s.retry
const guidedCareer=()=>careerUI()&&!s.independent
function persistenceProblem(){
 if(parked||originalWeek)return ''
 if(saveConflict)return 'save-conflict'
 if(careerStore.status==='invalid')return 'save-recovery'
 try{if(careerStore.changed()){saveConflict=true;return 'save-conflict'}}catch{}
 return ''
}
function writable(){const problem=persistenceProblem();if(!problem)return true;if(!AI.busy)modal(problem);return false}
function save(){
 if(careerUI())Player.sync(s)
 if(guidedCareer())Tutorial.observe(s)
 try{localStorage.setItem(OPTIONS,JSON.stringify(options))}catch{}
 if(parked||originalWeek||!(s.started||s.studio))return
 const savingStore=careerStore
 const report=result=>{
  if(savingStore!==careerStore)return false
  if(result.status==='conflict'){saveConflict=true;if(!parked&&!originalWeek&&!AI.busy)modal('save-conflict');return false}
  if(result.status==='invalid')return false
  if(result.status!=='ready'){
   if(!failed)toast(result.status==='invalid-state'?'This career could not be saved safely. Download a copy from Settings.':'Saving is unavailable. Keep this tab open and download a copy from Settings.')
   failed=true;return false
  }
  failed=false;return true
 }
 const result=savingStore.write(s)
 return result?.then?result.then(report):report(result)
}
function downloadSave(raw,name='Launch-City-career-backup.json'){
 const url=URL.createObjectURL(new Blob([raw],{type:'application/json'})),a=document.createElement('a')
 a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)
}
function toast(msg){
 if(onTurn){sessionToast.push(msg);return}
 if(dialog.open){
  const alert=dialog.querySelector('.dialogNote')||document.createElement('p')
  alert.className='dialogNote';alert.setAttribute('role','status');alert.textContent=msg
  dialog.querySelector('.modalBody')?.prepend(alert);dialog.scrollTop=0
  clearTimeout(timer);timer=setTimeout(()=>alert.remove(),4000);return
 }
 const el=document.getElementById('toast');clearTimeout(timer);el.textContent=msg;el.classList.add('up');timer=setTimeout(()=>el.classList.remove('up'),3400)
}
function record(title,detail){s.log.unshift({time:s.min,title,detail})}
function gain(key,title,body,source){
 if(s.ev[key])return;s.ev[key]={title,body,source,time:s.min};toast('Evidence saved · '+title)
}
function spend(mins,title,detail){
 if(s.phase!=='play'||mins<0||!Number.isFinite(mins)||s.min+mins>720){toast('Too close to noon. You can still edit the sprint board.');return false}
 const before=s.min;s.min+=mins;record(title,detail);Director.interrupt(s,before,title)
 function news(k,t,text){Chat.notify(s,k,text,t);s.events.unshift({k,t,text});toast('New message from '+Chat.people[k].name.split(' ')[0])}
 if(before<615&&s.min>=615)news('vanessa',615,s.vip==='promised'?'I put two weeks in the client recap. Val’s asking whether that includes mobile check-in. Are we sure?':s.vip==='open'?'Val has our two-week estimate in her notes. Can I put it in the client recap?':'I’ve held the date. Val wants to know what we can test before Friday.')
 if(before<675&&s.min>=675)news('sofia',675,s.ev.ledger?'Finance saw your request. Bring the number you can stand behind and what it means for our fees.':'Marcus is taking an update to the board. Tell me at noon which numbers you trust and why.')
 if(before<705&&s.min>=705)toast('15 minutes or less until your noon review.')
 if(s.min===720)toast('It’s noon. Take your sprint board to Sofia.')
 return true
}
function go(name){
 if(['restart','settings','help','ai','coach','team'].includes(name))return modal(name)
 if(s.phase!=='play'){s.page='plan';return}
 if(name==='log'&&s.page!=='log')s.from=s.page;
 if(name==='hub')City.arrive(s,'hq')
 s.page=name
}
function bt(a,id,body,cls='btn',attrs=''){return '<button class="'+cls+'" data-a="'+a+'" data-id="'+esc(id)+'" '+attrs+'>'+body+'</button>'}
const dot=(a,i,t)=>bt(a,'',icon(i,21),'round','aria-label="'+t+'" title="'+t+'"')
const link=(to,body,cls)=>bt('go',to,body,cls)
const aiBadge=()=>bt('ai','',icon('bolt',18)+'<span>'+(AI.ready()?AI.label():'Enable AI')+'</span>','engineBadge'+(AI.ready()?' connected':''),'aria-label="AI settings · '+AI.label()+'"')
const util=()=>'<div class="row">'+(careerUI()&&s.phase==='done'?Player.badge(s):'')+aiBadge()+dot('sound',radio.on?'sound':'mute',radio.on?'Mute radio':'Turn radio on')+dot('settings','gear','Settings')+'</div>'
const loc=()=>'<div class="loc">'+sunset+'<span>SOL BAY<small>FLORIDA</small></span></div>'
const radioUI=()=>`<div class="row"><button class="radioBtn" data-a="sound" aria-label="${radio.on?'Pause':'Play'} Sol Bay FM"><span class="round">${icon(radio.on?'pause':'play',16)}</span><span><small>SOL BAY FM</small><b>${radio.title}</b></span><span class="wave ${radio.on?'live':''}">${[7,14,22,12,19,9,15,6].map((v,i)=>'<i style="--h:'+v+'px;--d:-'+i*.17+'s"></i>').join('')}</span></button>${radio.on?bt('skipTrack','',icon('chevron',17),'trackNext','aria-label="Next track"'):''}</div>`
function menu(){return `<main class="cover"><div class="atop">${loc()}${util()}</div>
<div class="menuMain">${mark}<div class="tagline">Product Manager Simulator</div>
<div class="menuActions">${bt('start','','<span>'+icon('play',24)+(s.started?s.phase==='done'?'View results':'Continue':'Start career')+'</span>','heroBtn')}</div>
<div class="subMenu">${bt('quick-info','',icon('bolt',16)+' Quick play <small>2 min</small>','menuMinor rq-start')}${bt('help','',icon('info',16)+' How to play','menuMinor')}${s.started?'<span>Level 01 · '+(s.independent?'Independent':'Coached')+'</span>':bt('independent','',icon(s.independent?'star':'users',16)+(s.independent?' Independent':' Coached'),'menuMinor','title="Switch coaching on or off" aria-pressed="'+!s.independent+'"')}</div>
</div><div class="bottom">${radioUI()}<div class="chapter"><b>Level 01</b> Your first Monday</div></div></main>`}
const keys=['marcus','daniel','vanessa','camila','sofia','val']
function unread(){return keys.filter(k=>!s.read[k])}
const nav=[['hub','home','HQ'],['chat','chat','Messages'],['desk','bag','Workspace'],['map','map','City'],['calendar','calendar','Calendar'],['log','note','Notes'],['plan','plan','Sprint']]
function dock(){return '<nav class="dock" aria-label="Game navigation">'+nav.map(([k,i,l])=>bt('nav',k,'<span>'+icon(i,22)+(k==='chat'&&unread().length?'<b>'+unread().length+'</b>':'')+'</span>'+l,'dockApp '+(s.page===k?'active':''),s.page===k?'aria-current="page"':'')).join('')+'</nav>'}
function hud(){
 if(s.phase==='done')return Debrief.header(s,util(),Flow.voiceButton(options),sunset)
 const left=720-s.min;return `<header class="hud">
${bt('objective','',sunset+'<span class="hudTitle"><small>'+(originalWeek?'PRACTICE':parked?'QUICK PLAY':'LEVEL 01')+'</small><strong>Your first Monday</strong></span>','row mission','aria-label="Mission objectives"')}
<div class="clock">${icon('clock',19)}<b>${s.phase==='done'?'8:00 PM':s.phase==='friday'?'7:40 PM':time(s.min)}</b><span class="until">${s.phase==='play'?left?left+' min to review':'Sprint due':s.phase==='done'?'Week in review':s.phase==='friday'?'Friday':'Noon review'}</span></div>
<div class="row hudRight">${careerUI()?Player.badge(s):''}${parked||originalWeek?bt('menu','',icon('close',17)+(originalWeek?' End replay':' Exit practice'),'btn ghost rq-exit'):Work.badge()}${Flow.voiceButton(options)}${bt('coach','',face('mentor',30)+'<span>Mentor</span>','coachBtn','aria-label="Talk to your PM mentor"')}${s.phase==='play'?bt('go','log',icon('note',18)+Object.keys(s.ev).length,'noteCount','aria-label="View evidence"'):''}${dot('settings','gear','Settings')}</div>
</header>`
}
const vipStatus=()=>({open:'Vanessa is waiting for a reply about a two-week estimate.',promised:'You backed a two-week VIP date. The team has not approved it.',held:'Sales is holding off on a date for the VIP feature.',repaired:'You withdrew the two-week commitment. Val expects an update.'})[s.vip]
function mapView(){return City.view(s)}
const meetings={
 standup:['Engineering stand-up',15,'daniel','Compare a device test with the open bug list.',s=>s.variant?'I can find a valid ticket in the wallet, but on the older phone the confirmation event never reached our report. We have 10 team-days. Reconnecting tracking takes three.':'The new form on the older phone freezes before we contact the bank. No ticket. We have 10 team-days. Repairs and regression tests take five.','tech','Device test with Daniel'],
 listening:['Listen to a customer call',15,'camila','Listen to a buyer describe the confirmation screen.',s=>s.variant?'I never saw a success screen, but my ticket was in the wallet. I almost paid twice before I found it.':'I pressed Pay on my old phone three times. Nothing happened. There was no ticket in my wallet and the bank showed no charge.','customer','Buyer call'],
 partner:['Mirage walkthrough',20,'val','Talk through Friday’s entrance setup with Val.',s=>'We lose time matching names to the main queue. Can I test a separate guest list with one door host on Friday? I need a way to get people in faster, even if it’s manual.','venue','Mirage walkthrough']
}
function calendar(){
 return `<div class="solo stack"><div class="eyebrow">Monday · Sol Bay</div><h1>Calendar</h1><div class="panel meetingFixed"><div class="eyebrow">12:00 PM · Boardroom</div><h2>Week-one brief with Sofia</h2><p class="muted">Your assessment and three priorities. Presenting ends the morning.</p>${link('plan','Prepare brief','btn alt')}</div>
 <div class="panel stack"><h2>Team room</h2><p>Bring two colleagues together around your own question or catch up on their discussions.</p><div>${bt('room','','Open team room','btn alt')}</div></div><h2>Available meetings</h2><p class="muted">The team can meet now. Reserving a block starts the meeting.</p>
 ${Object.entries(meetings).map(([k,[name,cost,who,about]])=>`<div class="panel meetingCard"><div class="row">${face(who,48)}<div><h3>${name}</h3><p class="muted">${about}</p></div></div>${s.meetings[k]?bt('contact',who,'View recap','btn alt'):bt('meetAsk',k,icon('clock',16)+' '+cost+' min','btn ghost',s.min+cost>720?'disabled':'')}</div>`).join('')}
 <h2>Commitments</h2><div class="panel stack"><p>${vipStatus()}</p><div>${bt('contact','vanessa','Message Vanessa','btn alt')}</div></div></div>`
}
function log(){
 const ev=Object.values(s.ev).reverse()
 return `<div class="solo stack"><div class="spread wrap"><h1>Field notes</h1>${bt('return','',icon('back')+' Return','btn ghost')}</div>
 <div class="row wrap">${['Evidence','Timeline','My notes'].map((v,i)=>bt('tab',i,v+(i===0?' · '+ev.length:''),(s.tab||0)===i?'btn':'btn ghost')).join('')}</div>
 ${s.tab===2?`<label class="stack">Private notebook<textarea rows="9" id="fieldnotes" maxlength="6000" placeholder="What do you need to verify before noon?">${esc(s.notes)}</textarea></label><span class="muted">For your reference only. These notes do not affect your score.</span>`:s.tab===1?s.log.map(o=>`<article class="panel stack"><span class="eyebrow">${time(o.time)}</span><h3>${esc(o.title)}</h3><p class="muted">${esc(o.detail||'')}</p></article>`).join('')||'<p>No actions yet.</p>':ev.map(o=>`<article class="panel stack"><span class="eyebrow">${esc(o.source)} · ${time(o.time)}</span><h3>${esc(o.title)}</h3><p class="muted">${esc(o.body)}</p></article>`).join('')||'<p>Ask questions or investigate in the workspace. Findings will appear here for your brief.</p>'}
 <div>${link('plan','Open sprint board')}</div></div>`
}
function studio(){
 return '<div class="game inApp finish"><header class="hud"><div class="row">'+bt('studio-back','',icon('back',19)+(fromStudio==='game'?'Back to career':'Main menu'),'btn ghost')+'</div>'+aiBadge()+'</header><main class="pane studioContainer">'+Studio.view(s)+'</main></div>'
}
function game(){
 const tutorial=guidedCareer()?Tutorial.view(s):''
 let body=s.page==='incident'?Incident.view(s):s.page==='trace'?Flow.trace(s):s.page==='call'?Flow.call(s):s.page==='hub'?Office.view(s):s.page==='map'?mapView():s.page==='chat'?Chat.view(s):s.page==='desk'?Desk.view(s):s.page==='calendar'?calendar():s.page==='log'?log():s.page==='sense'?Sense.view(s):Plan.view(s)
 const focus=s.page!=='hub'&&s.page!=='map';
 return `<div class="game sc-${s.page} ph-${s.phase} ${focus?'inApp':''} ${s.phase!=='play'?'finish':''} ${tutorial?'has-tutorial':''} ${tutorial&&s.tutorial.collapsed?'tu-condensed':''}">${hud()}${tutorial}${focus?'<main class="pane">'+body+'</main>':body}${s.phase==='play'?dock():''}</div>`
}
function modal(k,id=''){
 Mic.leave()
 dialogKey=k;let t='',b=''
 const item=(title,body)=>'<div><h3>'+title+'</h3><p class="muted" style="margin-top:5px">'+body+'</p></div>'
 dialog.className=k==='prologue'?'prologueDialog':k==='player'?'playerDialog':k==='work'?'workDialog':k==='team'?'teamDialog':''
 if(k==='quick-info'){t='Play the final shift';b=Debrief.quickInfo()}
 else if(k==='prologue'){t='Your first Monday';b=Tutorial.prologue(s,screen==='game');if(screen==='game'&&!parked&&!originalWeek)s.prologueSeen=true}
 else if(k==='player'){t='Player status';b=Player.view(s)}
 else if(k==='work'){t='PM work assistant';b=Work.view()}
 else if(k==='ai'){t='Local AI';b=AI.settings()
  if(s.phase==='done'&&screen==='game'&&!s.weekReview?.generated)b=(AI.ready()?bt('ending-ai','',icon('bolt',17)+' Generate Sofia’s review'):'<p class="muted">Connect below, then select Generate Sofia’s review. Your decisions stay locked.</p>')+b
  const pending=s.chat?.pendingAI
  if(screen==='game'&&['chat','call'].includes(s.page)&&pending&&pending===s.contact&&Chat.canRetry(s,pending))b=(AI.ready()?bt('chat-retry',pending,'Get AI reply · 0 min'):'<p class="muted">Connect a model here to replace the last scripted reply without spending another turn.</p>')+b
 }
 else if(k==='team'){t='Team trust';b=bt('room','',icon('chat')+' Team room')+Culture.view(s,id)}
 else if(k==='room'){t='Team room';b=Room.view(s)}
 else if(k==='interruption'){t='Incoming call';b=Flow.incoming(s,id);Flow.cue('message');Flow.say(id,s.alerts.find(a=>a.k===id)?.text)}
 else if(k==='coach'){t='Your mentor';b=s.independent&&s.phase!=='done'?item('Independent run','Rae will debrief with you after your Friday decision. Until then, rely on your team and the evidence you find.')+bt('dismiss','','Got it'):(guidedCareer()?Tutorial.controls(s):'')+Director.coaching(s)}
 else if(k==='save-conflict'){
  t='A newer career is saved in another tab'
  b='<p>This tab has stopped saving so it cannot overwrite your newer progress. Download this tab’s work if you want to keep it, then load the latest career.</p><div class="row wrap">'+bt('save-current','','Download this tab','btn alt')+bt('save-latest','','Load latest career')+'</div>'
 }else if(k==='save-recovery'){
  t='Your saved career needs recovery'
  b='<p>The saved data could not be read safely, and no valid backup was found. It has been kept intact. Download it before starting a new career if you want to retain a copy.</p><div class="row wrap">'+bt('save-original','','Download saved data','btn alt')+bt('save-new','','Start a new career')+'</div>'
 }else if(k==='settings'){
  t='Settings'
  b=bt('ai','',icon('bolt')+' Local AI · '+AI.label(),'btn alt')+(careerUI()?bt('player','',icon('heart')+' Player status','btn alt'):'')+(screen==='game'&&!parked&&!originalWeek?bt('team','',icon('users')+' Team trust','btn ghost'):'')+'<div class="spread"><b>Character voices</b>'+bt('voice','',options.voice===false?'Off':'On','btn alt')+'</div><div class="spread"><b>Sound effects</b>'+bt('effects','',options.effects===false?'Off':'On','btn alt')+'</div><div class="spread"><b>Sol Bay FM</b>'+bt('sound','',radio.on?'On':'Off','btn alt')+'</div><div class="spread"><b>Reduced motion</b>'+bt('reduce','',options.reduce?'On':'Off','btn alt')+'</div>'+
  (document.fullscreenEnabled?bt('full','',icon('full')+(document.fullscreenElement?'Exit full screen':'Full screen'),'btn ghost'):'')+bt('help','',icon('book')+' How to play','btn ghost')+
  (parked||originalWeek?bt('menu','',icon('back')+(originalWeek?' Back to original review':' Exit practice'),'btn alt'):s.started?(screen!=='menu'?bt('menu','',icon('home')+' Main menu','btn alt'):'')+bt('restart','',icon('refresh')+' Restart level','btn ghost'):'')+
  '<p class="muted">'+(parked||originalWeek?'Practice is temporary. Your career is safe.':saveConflict?'Saving is paused because another tab has newer progress.':failed?'Local saving is unavailable. Keep the game open.':saveNotice||'Progress saves in this browser. A last-good backup is kept locally. Clearing site data will remove your saves.')+'</p>'+(!parked&&!originalWeek?bt('save-current','','Download career backup','btn ghost'):'')
 }else if(k==='help'){
 t='How to play'
 b=bt('prologue','',icon('book')+' Read the prologue','btn alt')+item('Take the phone','Try the checkout. Check the wallet and bank before telling anyone to pay again.')+item('Work the floor','From HQ, call a teammate and choose Start voice. Pause to send. Use My turn to interrupt or Stop mic to switch to typing. Each reply costs five game minutes. Enable AI for generated dialogue.')+item('Run the week','Trace the money, then open Sprint. Give the team three jobs. Settle the schedule and the forecast at noon. Run the door on Friday.')+item('Friday review','See how your instructions played out at Mirage. Open Sofia’s review and select Why? for the decisions behind it. Try Friday again without changing your career.')+item('Need help?','Ask AI drafts work for you to review. Your mentor offers hints in coached play. Voice, sound and motion controls are in Settings.')+bt('dismiss','','Got it')
 }else if(k==='restart'){
 t='Restart Level 1?';b='<p>Your current progress and review will be replaced. The next week brings a different issue.</p><label class="row"><input id="solo-run" type="checkbox" '+(s.independent?'checked':'')+'> Run without coaching</label><label class="row"><input id="carry" type="checkbox" checked> Keep a little of the team’s trust in the next case</label><div class="row wrap">'+bt('confirmRestart','','Start new case')+bt('dismiss','','Keep this one','btn alt')+'</div>'
 }else if(k==='objective'){
 t='Your assignment'
 b=item('Noon · Sofia Reyes','Explain the situation and propose three priorities for your first week. Be ready to explain your trade-offs.')+item('What you’re being evaluated on','Understanding users, checking evidence, setting direction, leading delivery, aligning people and measuring the result. Missing a hint won’t lock you out.')+item('Current commitments',vipStatus())+item('Time left',s.phase==='play'?(720-s.min)+' minutes for research. At noon you can still prepare your brief.':'The morning is over. Your submitted brief is locked.')+bt('dismiss','','Got it')
 }else if(k==='meetAsk'||k==='recap'){
 const [name,cost,who,about,answer]=meetings[id];t=name;b='<div class="row">'+face(who,54)+'<div><h3>'+Chat.people[who].name+'</h3><p class="muted">'+Chat.people[who].role+'</p></div></div>'
 b+=k==='meetAsk'?item(time(s.min)+' – '+time(s.min+cost),about)+bt('meet',id,'Start meeting · '+cost+' min'):'<p>“'+answer(s)+'”</p><span class="muted">Saved to your field notes.</span>'+bt('contact',who,'Ask a follow-up')+bt('dismiss','','Back to calendar','btn ghost')
 }
 dialog.innerHTML='<section class="modalBody"><div class="spread"><h2>'+t+'</h2>'+dot('dismiss','close','Close')+'</div>'+b+'</section>'
 if(!dialog.open)dialog.showModal();dialog.scrollTop=0;if(k==='team'&&id)requestAnimationFrame(()=>dialog.querySelector('.cu-row[open]')?.scrollIntoView({block:'start'}))
}
function render(reset=false){
 const scroll=root.querySelector('.pane')?.scrollTop||0,chatScroll=root.querySelector('.cc-scroll')?.scrollTop||0
 const active=document.activeElement,focused=active&&root.contains?.(active)?{id:active.id,action:active.dataset?.a,item:active.dataset?.id||'',label:active.getAttribute?.('aria-label')}:null
 document.body.classList.toggle('still',!!options.reduce)
 if(screen==='game'){Room.sync(s);Director.handleAlerts(s);Culture.sync(s);if(careerUI())Player.sync(s);if(guidedCareer())Tutorial.observe(s)}
 root.innerHTML=screen==='menu'?menu():screen==='studio'?studio():game()
 if(focused){
  const candidates=root.querySelectorAll?.('button[data-a],input,textarea,select,a,summary')||[]
  const next=Array.from(candidates).find(el=>!el.disabled&&(focused.id?el.id===focused.id:focused.action?el.dataset.a===focused.action&&(el.dataset.id||'')===focused.item:focused.label&&el.getAttribute('aria-label')===focused.label))
  if(next)next.focus({preventScroll:true})
  else{const target=root.querySelector('[aria-label="Interpreted action"]')||root.querySelector('h1')||root.querySelector('main h2')||root.querySelector('main');if(target){if(target.tagName!=='SELECT')target.setAttribute('tabindex','-1');target.focus({preventScroll:true})}}
 }
 Mic.sync()
 Flow.sync(s,screen,options)
 OfficeLife.sync(s,screen==='game'&&s.page==='hub'&&s.phase==='play'&&!s.office?.briefing,options)
 if(!reset){let el=root.querySelector('.pane');if(el)el.scrollTop=scroll;el=root.querySelector('.cc-scroll');if(el)el.scrollTop=chatScroll}
 if(guidedCareer())Tutorial.highlight(s)
 save()
 if(!dialog.open){const problem=persistenceProblem();if(problem&&!AI.busy)modal(problem)}
 if(screen==='game'&&!dialog.open&&!AI.busy)Director.nextAlert(s)
}
window.G={say:Flow.say,cue:Flow.cue,go,save,render,gain,spend,record,toast,icon,face,esc,time,modal,bond:k=>Director.bond(s,k),relate:(...args)=>Director.relate(s,...args)}
function launch(){
 const legacy=s.started
 Debrief.reset();s.started=true;screen='game'
 if(s.phase!=='play')s.page='plan'
 else if(s.intro<3){s.intro=3;s.page='incident';Flow.cue('message')}
 if(guidedCareer())Tutorial.start(s,{legacy})
 if(s.phase==='play'&&!s.prologueSeen&&!parked&&!originalWeek)modal('prologue')
 if(failed)toast('Local saving unavailable. Keep this tab open.')
}
function action(a,id){
 if(a==='dismiss'&&dialogKey.startsWith('save-')){dialog.close();return false}
 if(a==='save-current'||a==='save-original'){
  downloadSave(a==='save-original'?careerStore.original:JSON.stringify(s,null,2),a==='save-original'?'Launch-City-original-save.json':undefined)
  if(persistenceProblem())modal(persistenceProblem());return false
 }
 if(a==='save-latest'){
  Mic.leave();Flow.hush();saveConflict=false;s=read();parked=null;originalWeek=null;Debrief.reset();screen='menu';dialog.close();return
 }
 if(a==='save-new'){
  if(!careerStore.replaceDamaged()){modal(careerStore.status==='conflict'?'save-conflict':'save-recovery');return false}
  s=fresh();saveNotice='Your previous saved data is preserved separately.';launch();return
 }
 if(a==='voice'||a==='effects'){
   options[a]=options[a]===false
   if(a==='voice')Flow.voiceToggle()
   if(a==='effects'&&options.effects)Flow.cue('tap')
   if(dialog.open)modal('settings')
   return
 }
 if(a==='independent'&&screen==='menu'&&!s.started){s.independent=!s.independent;return}

 if(a==='sound'||a==='skipTrack'||a==='reduce'||a==='full'){
 if(a==='full'){(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>toast('Full screen is unavailable.'));dialog.close();return false}
 if(a==='reduce')options.reduce=!options.reduce
 else if((a==='sound'?radio.toggle():radio.skip())===false)toast('Audio unavailable here.')
 if(dialog.open)modal('settings')
 return
 }
 if(dialog.open)dialog.close()
 if(a==='ending-noon'&&s.phase==='done'&&!originalWeek){
   const trial=Rewind.noon(s)
   if(!trial)return false
   originalWeek=s;s=trial;Debrief.reset();Flow.hush();return
 }
 if(originalWeek&&a==='menu'){
   s=originalWeek;originalWeek=null;Debrief.reset('why');Flow.hush();return
 }
 if(originalWeek&&['studio','quick-info','restart','confirmRestart','plan-replay','quick-start'].includes(a))return false
 if(a==='quick-info'){modal(a);return false}
 if(a==='quick-start'&&(screen==='menu'||parked)){
  if(!parked)parked=s;Debrief.reset();s=Debrief.practice(fresh(id==='1'?1:0));screen='game';return
 }
 if(parked&&a==='menu'){s=parked;parked=null;screen='menu';Flow.hush();return}
 if(parked&&['studio','confirmRestart','restart','plan-replay'].includes(a)){modal('quick-info');return false}
 if(a==='rewind-open'&&s.phase==='done'){Flow.hush();Rewind.open(s);return false}
 if(a.startsWith('ending-')&&s.phase==='done')return Debrief.act(a,id,s)
 if(a==='dismiss'){if(dialogKey==='interruption')Flow.hush();if(screen==='game')Director.nextAlert(s);return false}
 if(a==='prologue-start'&&screen==='game'&&s.phase==='play'){
  if(guidedCareer()&&s.tutorial?.status==='active'&&!s.tutorial.welcome)return Tutorial.act('tutorial-begin','',s)
  return
 }
 if(a==='player'){if(careerUI()){modal('player');save()}return false}
 if(a.startsWith('player-'))return careerUI()?Player.act(a,id,s):false
 if(a.startsWith('tutorial-'))return guidedCareer()?Tutorial.act(a,id,s):false
 if(a.startsWith('city-'))return City.act(a,id,s)
 if(a.startsWith('office-'))return Office.act(a,id,s)
 if(a.startsWith('incident-')&&s.phase==='play')return Incident.act(a,id,s)
 if(a.startsWith('trace-')||a==='call')return Flow.act(s,a,id)
 if(a.startsWith('sprint-')||a.startsWith('live-'))return Plan.act(a,id,s)
 if(a.startsWith('sense-'))return Sense.act(a,id,s)
 if(a.startsWith('proto-'))return Prototype.act(a,id,s)
 if(a.startsWith('work-'))return Work.act(a,id,s,screen==='studio')
 if(a==='ai-connect')return AI.connect(id)
 if(a==='room'){modal('room');return}
 if(a==='holdMeeting')return Room.hold(s)
 if(a==='mentor-send')return s.independent&&s.phase!=='done'?false:Director.ask(s)
 if(a==='studio'){fromStudio=screen;screen='studio';G.customCaseID=id;return}
 if(a==='studio-back'){screen=fromStudio;return}
 if(a.startsWith('studio-'))return Studio.act(a,id,s)
 if(['settings','help','prologue','restart','objective','meetAsk','team','ai','coach'].includes(a)){modal(a,id);save();return false}
 if(a==='menu'){screen='menu';return}
 if(a==='start'){launch();return}
 if(a==='confirmRestart'){const old=s;s=fresh(old.variant?0:1);s.studio=old.studio;s.playerProgress=Player.carry(old);s.lastReport=old.phase==='done'?{variant:old.variant,independent:old.independent,ending:old.weekHandoff,scores:Plan.report(old).scores.map(r=>r.n)}:old.lastReport
 s.independent=document.getElementById('solo-run')?.checked??!!old.independent;
 if(document.getElementById('carry')?.checked){s.relations=Director.carry(old);s.culture=Culture.carry(old)}launch();return}
 if(a.startsWith('chat-'))return Chat.act(a,id,s)
 if(a.startsWith('plan-'))return Plan.act(a,id,s)
 if(a.startsWith('desk-'))return Desk.act(a,id,s)
 if(a==='go'||a==='nav'){
 if(a==='nav'){if(id==='map')City.init(s).scene='';if(id==='chat')s.contact='';if(id==='desk')s.tool='';if(id==='log')s.tab=0}
 if(id==='log')s.tab=0
 go(id)
 }else if(a==='tool'){s.tool=id;go('desk')}
 else if(a==='contact'){s.contact=id;go('chat')}
 else if(a==='return'){go(s.from||'hub')}
 else if(a==='tab')s.tab=Number(id)
 else if(a==='spot')return City.act('city-select',id,s)
 else if(a==='meet'){
 const [title,cost,k,,answer,key,clue]=meetings[id]
 if(s.meetings[id]||!spend(cost,title,answer(s)))return false
 s.meetings[id]=s.min;s.met[k]=true;Chat.notify(s,k,answer(s),s.min);s.read[k]=true
 gain(key,clue,answer(s),Chat.people[k].name);modal('recap',id);Flow.say(k,answer(s))
 }
}
document.addEventListener('click',e=>{
 let b=e.target.closest('button[data-a]');if(!b||b.disabled)return;
 let {a,id=''}=b.dataset
 if(!a.startsWith('save-')&&!(a==='dismiss'&&dialogKey.startsWith('save-'))&&!writable())return
 if(a.startsWith('mic-')){Mic.act(a,b);return}
 if(AI.busy){
  if(Mic.waiting()&&a==='go'&&id==='hub'){Mic.leave();go('hub');render(true)}
  return
 }
 Mic.leave()
 if(a==='listen'){Flow.say(id,b.dataset.words,true);return}
 if(a==='nav'||a==='contact'||a==='tool'||a==='go')Flow.cue('tap')
 let old=s.page+'-'+s.tool+'-'+s.contact+'-'+s.phase+'-'+screen
 onTurn=true;sessionToast=[]
 try{
 let result=action(a,id)
 if(result!==false)render(old!==s.page+'-'+s.tool+'-'+s.contact+'-'+s.phase+'-'+screen||a==='nav'||a==='tab'||a==='ending-tab'||a==='ending-ai'||a==='quick-start')
 }finally{onTurn=false;if(sessionToast.length)toast(sessionToast.join(' • '))}
})
dialog.addEventListener('close',()=>{Mic.sync();if(!dialog.open&&!AI.busy&&screen==='game'&&!persistenceProblem())Director.nextAlert(s)})
dialog.addEventListener('click',e=>{if(e.target===dialog){Mic.leave();dialog.close()}})
dialog.addEventListener('cancel',e=>{if(Mic.active()){e.preventDefault();Mic.leave()}})
document.addEventListener('input',e=>{if(e.target.dataset?.room&&s.roomDraft){s.roomDraft[e.target.dataset.room]=e.target.value;save()}if(e.target.id==='mentorAsk'){s.askDraft=e.target.value;save()}if(e.target.id==='fieldnotes'){s.notes=e.target.value;save()}})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&Mic.active()){e.preventDefault();Mic.leave();return}
 if(dialog.open||AI.busy||e.target.closest('input,textarea,select,button,a,summary')||e.metaKey||e.ctrlKey||e.altKey)return
 if(screen==='game'&&Office.key(e,s)){e.preventDefault();return}
 if(e.key==='Escape'){e.preventDefault();modal('settings');return}
 if(e.key==='Enter'&&screen==='menu'){e.preventDefault();launch();render(true)}
 else if(screen==='game'&&s.phase==='play'&&/^[1-7]$/.test(e.key)){action('nav',nav[Number(e.key)-1][0]);render(true)}
})
// Capture stale-tab edits before feature listeners can mutate the career.
for(const type of ['input','change','drop','keydown'])document.addEventListener(type,e=>{
 if(e.target.closest?.('[data-a^="save-"]'))return
 if(dialog.open&&dialogKey.startsWith('save-')&&dialog.contains?.(e.target))return
 if(!persistenceProblem())return
 e.preventDefault();e.stopImmediatePropagation();writable()
},{capture:true})
window.addEventListener('storage',e=>{
 if(e.key!==KEY||parked||originalWeek)return
 if(persistenceProblem()&&!AI.busy)modal(persistenceProblem())
})
render()
if(saveNotice)toast(saveNotice)
})()
