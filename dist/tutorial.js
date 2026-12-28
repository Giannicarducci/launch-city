// Rae's guided start observes career work. It never awards evidence or makes a decision.
const Tutorial=(()=>{
  'use strict'
  const steps=['welcome','checkout','compare','teammate','draft','handoff']
  const titles={welcome:'Meet Rae',checkout:'Try checkout',compare:'Compare evidence',teammate:'Talk to a teammate',draft:'Draft one priority',handoff:'Take the lead'}
  const esc=x=>G.esc(String(x??''))
  const btn=(a,id,text,cls='btn')=>'<button type="button" data-a="tutorial-'+a+'" data-id="'+esc(id)+'" class="'+cls+'">'+text+'</button>'
  const career=s=>s.started&&!s.independent&&!s.quick&&!s.retry
  const eligible=s=>career(s)&&s.tutorial?.version===1
  let focusRequested=false
  function prologue(s,inGame=false){
    const fresh=inGame&&s.phase==='play'&&s.page==='incident'&&!s.incident?.trial&&!s.ev.test&&!s.ev.ledger&&!s.plan?.order?.length
    return '<div class="pg-intro"><span class="pg-kicker">DAY ONE / AFTERGLOW / SOL BAY</span><p>You’re the new product manager at a ticketing company. Buyers are reporting blank checkout screens. Sofia, Head of Product, wants your assessment and a plan by noon.</p></div>'+
      '<div class="pg-grid"><section class="pg-card"><span class="pg-number">01</span><h3>Your job</h3><p>Understand the problem, choose what matters and give the team a clear outcome. Daniel leads engineering; Camila brings the buyer’s story. Your decisions shape what happens at Friday’s launch.</p></section>'+
      '<section class="pg-card"><span class="pg-number">02</span><h3>Your assignment</h3><p>Gather evidence, then propose <b>three priorities within ten team-days</b>. Use the Sprint board to prepare your brief. Presenting it to Sofia ends the morning; Friday puts your plan to the test.</p></section></div>'+
      '<section class="pg-controls"><h3>How to play</h3><dl><div><dt>'+G.icon('bag',18)+' Investigate</dt><dd>Use Checkout, Payments and Messages. Findings are saved in <b>Notes</b>. Draft a task in the Workspace.</dd></div>'+
      '<div><dt>'+G.icon('clock',18)+' Watch the clock</dt><dd>You start with <b>170 simulated minutes</b>. Actions show their cost; a sent reply uses five minutes. Reading, walking and drafting are free. Office projects also use this clock.</dd></div>'+
      '<div><dt>'+G.icon('home',18)+' Move around</dt><dd>Click dock icons to change screens. At HQ, click a person or station, or use <b>WASD / arrows</b> to walk and <b>E</b> to interact.</dd></div>'+
      '<div><dt>'+G.icon('users',18)+' Get support</dt><dd>'+(s.independent?'You chose independent play. The work assistant is available; Rae reviews your decisions afterward.':'Rae gives you one step at a time. Use Mentor for help, and Player status to check your energy and growth.')+' AI and voice are optional; the game works without a model download.</dd></div></dl></section>'+
      '<section class="pg-first"><span>'+G.icon('ticket',25)+'</span><div><b>'+(s.independent?'Your independent run':'Your first task')+'</b><p>'+(s.independent?'Choose your own investigation. Decide which evidence you need, then prepare your three priorities. Player status shows your energy and progress.':'On the checkout phone, tap <b>Pay $44</b> with test money. When confirmation goes blank, inspect <b>Bank</b> and <b>Wallet</b>. Establish what happened before deciding what to change.')+'</p></div></section>'+
      '<div class="pg-footer"><small>Office projects are optional. Your main assignment is the checkout investigation and noon brief.</small><button type="button" class="btn" data-a="'+(inGame?'prologue-start':'dismiss')+'">'+(fresh?s.independent?'Begin independent run':'Start with checkout':inGame?'Return to my game':'Got it')+' '+G.icon('chevron',17)+'</button></div>'
  }
  function start(s,{legacy=false}={}){
    if(!career(s)||s.phase!=='play')return
    if(!s.tutorial||s.tutorial.version!==1){
      const planning=legacy&&(s.page==='plan'||s.plan?.order?.length||s.plan?.focus)
      s.tutorial={version:1,status:planning?'complete':'active',welcome:legacy,done:{checkout:false,compare:false,teammate:false,draft:false},collapsed:false,closed:!!planning,
        feedback:legacy&&!planning?'I’ve picked up your saved research. Anything you already checked counts.':'',reason:planning?'planning':''}
    }
    const t=s.tutorial
    if(!['active','skipped','complete'].includes(t.status))t.status='active'
    if(!t.done||typeof t.done!=='object'||Array.isArray(t.done))t.done={}
    observe(s)
  }
  function facts(s){
    // A greeting, a social message or merely opening a call is not an investigation.
    const teammate=['daniel','camila','vanessa','val','sofia','marcus'].some(k=>
      (s.chat?.threads?.[k]||[]).some((m,n,thread)=>!m.mine&&!m.social&&!m.group&&m.saved&&s.ev[m.saved]&&
        thread.slice(0,n).some(p=>p.mine&&!p.social&&!p.group)))||
      !!(s.met?.daniel&&s.ev.tech||s.met?.camila&&s.ev.customer||s.met?.val&&s.ev.venue||s.met?.vanessa&&s.ev.sales)||
      !!(s.meetings?.standup&&s.ev.tech||s.meetings?.listening&&s.ev.customer||s.meetings?.partner&&s.ev.venue)
    // Existing validated issues count, including work completed before reaching this step.
    const draft=(s.issues||[]).some(j=>j.title?.trim()&&j.criteria?.trim())
    return {checkout:!!(s.incident?.checked||s.ev.test),compare:!!(s.ev.funnel&&s.ev.ledger),teammate,draft}
  }
  function current(s){
    const t=s.tutorial
    if(t.status==='complete')return 'handoff'
    if(!t.welcome)return 'welcome'
    return steps.slice(1,-1).find(k=>!t.done[k])||'handoff'
  }
  function observe(s){
    if(!eligible(s))return
    const t=s.tutorial,found=facts(s),fresh=[]
    for(const k of Object.keys(found))if(found[k]&&!t.done[k]){t.done[k]=true;fresh.push(k)}
    const feedback={checkout:'You checked a record beyond the confirmation screen. Keep what you observed separate from your explanation.',
      compare:'You now have app events and settled orders for the same weeks. Ask what each source counts and whether they agree.',
      teammate:'You asked for information and received a finding. How does that answer support or challenge your other evidence?',
      draft:'You wrote a task with an observable outcome. Check that a teammate could tell when it is done.'}
    if(fresh.length)t.feedback=fresh.map(k=>feedback[k]).join(' ')
    if(s.phase!=='play'){
      t.status='complete';t.closed=true;return
    }
    // The final board is the player's decision space, even if they take a shortcut.
    if(s.page==='plan'&&t.status!=='complete'){
      t.closed=t.status==='skipped';t.status='complete';t.reason='planning';t.collapsed=false
    }else if(t.welcome&&Object.values(found).every(Boolean)&&t.status==='active'){
      t.status='complete';t.reason='learned';t.collapsed=false
    }
  }
  function content(s,key){
    const d=s.incident
    if(key==='welcome')return {
      text:'I’m Rae, your PM mentor. Your job is to understand the problem, decide what matters and give the team a clear outcome.',
      why:'Sofia expects your assessment and three priorities by noon. You have ten team-days of capacity. We’ll practise the investigation together; you’ll make the calls.',
      action:btn('begin','','Start with the buyer'),
      extra:'<details class="tu-team"><summary>Meet your team</summary><p><b>Sofia · Product</b> approves customer dates. <b>Daniel · Engineering</b> estimates work and owns releases. <b>Camila · Support</b> brings buyer stories.</p><p><b>Vanessa · Sales</b> knows the account. <b>Val · Mirage</b> runs the venue. <b>Marcus · CEO</b> sets the business goal.</p></details>'}
    if(key==='checkout')return {
      text:d?.trial?'Inspect Wallet or Bank on the test phone. What record exists after that blank screen?':'Tap Pay on the test phone, then inspect Wallet or Bank. See the buyer’s experience for yourself.',
      why:'A missing confirmation is a symptom. An independent record helps you check what actually happened before advising a buyer.',
      action:btn('route','checkout',s.page==='incident'?'Show the next control':'Go to checkout')}
    if(key==='compare')return {
      text:!s.ev.funnel&&!s.ev.ledger?'Pull app events and match bank orders. Compare the same two weeks and device group.':!s.ev.ledger?'Match bank orders with the app events you pulled. Compare the same two weeks and device group.':'Pull app events and compare them with the bank orders you matched. Use the same two weeks and device group.',
      why:'A chart measures an event; a payment record measures settled orders. Comparing sources tests your first explanation.',
      action:btn('route','compare',s.page==='trace'?'Show the next source':'Compare records')}
    if(key==='teammate')return {
      text:'Ask Daniel a question that could change your understanding of checkout. Or ask Camila for a specific buyer’s story.',
      why:'Useful questions seek a concrete observation. Connect the answer to a record you checked, rather than treating an opinion as proof.',
      action:btn('route','teammate',s.page==='call'&&s.contact==='daniel'?'Show the reply box':'Talk to Daniel'),
      extra:'<p class="tu-foot">Type your own question or use an opener. Sending a reply uses the normal five minutes.</p>'}
    if(key==='draft')return {
      text:'Turn one finding into a task. Write the outcome, choose an owner, estimate the work and create the issue.',
      why:'In the acceptance criteria, say what someone should observe when the work is done. This is a proposal; the final priorities are still yours.',
      action:btn('route','draft','Open task draft'),
      extra:'<p class="tu-foot">Use your own words. Drafting is free and does not add work to the sprint.</p>'}
    return {
      text:s.tutorial.reason==='learned'?'You’ve tried the product, compared records, questioned a teammate and drafted an outcome. You’re ready to lead the rest of the morning.':'You’re moving into planning. Take the lead from here; you can return to research whenever you need.',
      why:'Choose your final three priorities, explain the trade-offs to Sofia and run Friday’s launch. I’ll stop the guided steps here. Mentor and the work assistant stay available.',
      action:btn('dismiss','','I’ll take it from here'),extra:''}
  }
  function view(s){
    if(!eligible(s)||s.phase!=='play')return ''
    const t=s.tutorial
    if(t.status==='skipped'||t.status==='complete'&&t.closed)return ''
    const key=current(s),n=steps.indexOf(key)
    if(t.collapsed)return '<aside class="tu-panel tu-small" aria-label="Rae’s guided start"><span>'+G.face('mentor',30)+' <b>Rae</b> · '+esc(titles[key])+'</span>'+btn('resume','','Resume guide','btn alt')+'</aside>'
    const c=content(s,key)
    return '<aside class="tu-panel'+(key==='handoff'?' tu-handoff':'')+'" aria-labelledby="tu-title">'+
      '<header class="tu-header">'+G.face('mentor',46)+'<div><b>Rae Morgan</b><small>PM mentor · Guided start</small></div>'+(key!=='handoff'?btn('collapse','','<span aria-hidden="true">−</span><span class="tu-sr">Minimize guidance</span>','tu-icon'):'')+'</header>'+
      '<ol class="tu-progress" aria-label="Tutorial progress">'+steps.map((k,i)=>{
        const done=k==='welcome'?t.welcome:!!t.done[k]
        return '<li class="'+(i===n?'tu-now':done?'tu-done':'')+'"'+(i===n?' aria-current="step"':'')+'><span class="tu-sr">'+esc(titles[k])+(done?' · completed':i===n?' · current':' · not completed')+'</span></li>'
      }).join('')+'</ol>'+
      '<div class="tu-copy"><span class="tu-kicker">'+(n+1)+' / 6 · YOUR FIRST MONDAY</span><h2 id="tu-title">'+titles[key]+'</h2>'+
      (t.feedback&&key!=='welcome'?'<p class="tu-feedback" role="status">'+G.icon('check',16)+' '+esc(t.feedback)+'</p>':'')+
      '<p>'+esc(c.text)+'</p><p class="tu-why">'+esc(c.why)+'</p>'+ (c.extra||'')+'</div>'+
      '<footer class="tu-actions">'+c.action+(key!=='handoff'?btn('skip','','Skip guide','tu-text')+'<small>Resume via Mentor · coaching is free</small>':'<small>Your decisions and research stay yours.</small>')+'</footer></aside>'
  }
  function canResume(s){
    const p=s.plan||{}
    return s.tutorial.reason==='planning'&&s.page!=='plan'&&!p.order?.length&&!p.focus&&!p.metric&&!p.stop&&!p.date&&!p.owner&&!p.draft
  }
  function controls(s){
    if(!eligible(s)||s.phase!=='play')return ''
    const t=s.tutorial
    return '<section class="tu-controls"><b>Rae’s guided start</b><p>'+ (t.status==='complete'?'You’re leading the rest of the level. Ask Rae about your approach anytime.':t.status==='skipped'?'Guidance is skipped. Your investigation and all tools are still available.':'Short steps through the first investigation. Explore in any order; your work counts.')+'</p>'+ (t.status==='complete'?(canResume(s)?btn('resume','','Resume guided investigation','btn alt'):''):btn(t.status==='skipped'||t.collapsed?'resume':'collapse','',t.status==='skipped'||t.collapsed?'Resume guided start':'Minimize guided start','btn alt'))+'</section>'
  }
  function act(a,id,s){
    if(!eligible(s)||s.phase!=='play')return false
    const t=s.tutorial
    if(a==='tutorial-dismiss'&&t.status==='complete'){t.closed=true;return}
    if(t.status==='complete'){
      if(a==='tutorial-resume'&&canResume(s)){t.status='active';t.closed=false;t.reason='';t.collapsed=false;observe(s);return}
      return false
    }
    if(a==='tutorial-skip'){t.status='skipped';return}
    if(a==='tutorial-resume'){t.status='active';t.collapsed=false;observe(s);return}
    if(t.status!=='active')return false
    if(a==='tutorial-collapse'){t.collapsed=!t.collapsed;return}
    if(a==='tutorial-begin'){
      t.welcome=true;t.feedback='Start with an observation. You can explore freely; I’ll keep track of the work you do.'
      if(!t.done.checkout)G.go('incident')
      observe(s);focusRequested=true;return
    }
    if(a!=='tutorial-route')return false
    if(id==='checkout')G.go('incident')
    else if(id==='compare')G.go('trace')
    else if(id==='teammate')Flow.act(s,'call','daniel')
    else if(id==='draft'){
      s.tool='backlog';G.go('desk');Desk.act('desk-new-issue','',s)
    }else return false
    focusRequested=true
  }
  function highlight(s){
    document.querySelectorAll('.tu-target').forEach(el=>el.classList.remove('tu-target'))
    if(!eligible(s)||s.tutorial.status!=='active'||s.tutorial.collapsed)return
    const key=current(s)
    let selector=''
    if(key==='checkout'&&s.page==='incident')selector=s.incident?.trial?'[data-a="incident-open"][data-id="wallet"], [data-a="incident-open"][data-id="bank"]':'[data-a="incident-pay"]'
    if(key==='compare'&&s.page==='trace')selector='[data-a="trace-open"][data-id="'+(!s.ev.funnel?'funnel':'ledger')+'"]'
    if(key==='teammate'&&['call','chat'].includes(s.page))selector='#cc-ask'
    if(key==='draft'&&s.page==='desk'&&s.desk?.editing)selector=!s.desk.issueDraft?.title?.trim()?'[data-ds-issue="title"]':!s.desk.issueDraft?.criteria?.trim()?'[data-ds-issue="criteria"]':'[data-a="desk-save-issue"]'
    const targets=selector?document.querySelectorAll(selector):[]
    targets.forEach(el=>el.classList.add('tu-target'))
    if(focusRequested){targets[0]?.focus?.({preventScroll:true});targets[0]?.scrollIntoView?.({block:'nearest'});focusRequested=false}
  }
  return {start,observe,view,act,controls,highlight,prologue}
})()
