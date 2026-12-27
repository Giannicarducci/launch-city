const Director=(()=>{
 const team=['daniel','sofia','vanessa','camila','marcus','val']
 function bond(s,k){
  const record=(s.relations??={})[k]??={score:0,history:[]}
  record.label=['Fractured','Guarded','Skeptical','Open','Receptive','Confident','Trusted'][record.score+3]
  return record
 }
 function relate(s,k,delta,detail){
  if(!team.includes(k))return
  const b=bond(s,k)
  b.score=Math.max(-3,Math.min(3,b.score+delta))
  b.history.push({time:s.min,detail,delta});bond(s,k)
 }
 const btn=(a,id,txt,cl='btn')=>'<button class="'+cl+'" data-a="'+a+'" data-id="'+esc(id)+'">'+txt+'</button>'
 const name=k=>Chat.people[k].name.split(' ')[0]
 function relationships(s){
  return '<div class="stack"><p class="muted">People remember how you work with them. Their expectations shape later conversations. Open a name to see why.</p>'+team.map(k=>{
   const b=bond(s,k),p=Chat.people[k],follow=s.chat?.promises?.[k]
   return '<details class="person"><summary>'+face(k,42)+'<span><strong>'+p.name+'</strong><small>'+p.role+'</small></span><b class="'+(b.score<0?'skeptical':b.score>0?'confident':'')+'">'+b.label+'</b></summary><div class="stack">'+
   '<p>'+esc(Room.people[k][0])+'</p>'+(follow?'<p>Your last commitment · “'+esc(follow.text)+'”</p>':'')+
   (b.history.length?b.history.slice(-5).reverse().map(t=>'<p class="muted">'+(t.prev?'Past case':time(t.time))+' · '+esc(t.detail)+'</p>').join(''):'<p class="muted">No change in trust yet.</p>')+
   (s.phase==='play'?btn('contact',k,'Talk to '+name(k),'btn alt'):'')+'</div></details>'
  }).join('')+'</div>'
 }
 function carry(s){
   let obj={}
   for(const k of team){
    const b=bond(s,k)
    if(b.score!==0)obj[k]={score:Math.sign(b.score),history:[{prev:true,delta:0,detail:name(k)+' remembers your working relationship as '+b.label.toLowerCase()+'. This is a new case with new facts.'}]}
   }
   return obj
 }
 function interrupt(s,before,action){
   function ping(k,text,due){
    const item={k,text,due,time:s.min,seen:false,state:'waiting'}
    ;(s.alerts??=[]).push(item)
    Chat.notify(s,k,text,s.min)
   }
   if(!s.alerts?.length&&(s.min>=575||/stand-up|customer call|walkthrough/i.test(action))){
    if(s.vip==='promised')ping('val','My operations lead is about to print a VIP date on the staff guide. Is that release approved? I need an answer before 10:30.',630)
    else if(/customer call/i.test(action))ping('daniel','I need to know which failure you want me to reproduce before 10:30. Which customer path should I try first?',630)
    else ping('camila','A buyer wants to try paying again after seeing a blank screen. I need a reply before 10:30. What should I tell them to check first?',630)
   }
   if(before<650&&s.min>=650)ping('marcus',s.ev.ledger?'We have finance records. Can I use the dashboard number to update our fee forecast? Send me your reasoning by 11:35.':'I see fewer mobile purchases. Can I cut the fee forecast based on this? I need your read by 11:35.',695)
 }
 function triage(s,item,message){
    const t=message.toLowerCase().replace(/[’']/g,'').replace(/\s+/g,' ').trim()
    if(!t)return 'waiting'
    const negative=/\b(no|do not|dont|never|hold|stop|avoid|pause|wait|without|until|before|prevent|not yet|cannot|cant)\b/.test(t)
    const proof=/\b(check|match|confirm|verify|review|reconcile|look|search|find|escalate|compare|investigate|audit|inspect|validate|trace|wait|ask)\w*/.test(t)
    const ack=/\b(ill|i will|follow up|update|checking|give me|will review|let me check|get back|circle back|report back)\b/.test(t)&&/\b(by|within|minutes?|mins?|noon|hours?|in \d+)\b|\d:\d{2}/.test(t)
    // Promising a future check is an acknowledgment. An instruction to the
    // recipient to pause or verify can still resolve their immediate question.
    const pending=ack&&/\b(ill|i will|let me|im|currently) (check|verify|reconcile|confirm|review|investigat|look|ask|compar|updat)/.test(t)
    const bypass=/\b(?:no need to|dont|do not|skip|without|ignore) (?:(?:the|a|any|even|first|ever|need to) ){0,2}(?:verify|check|review|waiting|wait|confirm|approval|sofia|ledger|reconcil|look)/.test(t)
    if(item.k==='camila'){
      const attempt=/\b(retry|pay again|try again|recharge|buy another|another payment|resubmit|second payment|retrying|paying again|charge (?:them |the buyer )?again)\b/
      const hold=/\b(?:do not|dont|never|avoid|stop|pause|hold off|no|wait to|prevent|not to|without)\b(?: (?:let them|tell them to|allow|a|any|more|another|asking them to))? (retry|pay|try|recharge|buy|another|resubmit|second|retrying|paying|trying|charge again)\b|\b(wait|hold|before)\b[^.,;]{0,30}\b(retry|pay again|second payment|paying|retrying|another payment)\b/
      const afterCheck=/\b(if|once|only after|after|when|unless)\b.{0,58}\b(no (?:paid |matching |valid |settled )?(?:order|charge|payment|transaction)|payment failed|payment was declined|declined|not charged|wasnt charged|hasnt been charged|didnt go through)\b/
      const retry=t.search(attempt)
      const danger=/\b(?:anyway|regardless|even if|without checking|without verifying|pay again now|retry now|retry immediately|no ticket|no receipt|no email|blank screen|no confirmation)\b/
      if(retry>=0&&!hold.test(t)){
        if(bypass||(/\b(anyway|regardless|even if)\b/.test(t)&&!afterCheck.test(t)))return 'unsafe'
        if(!afterCheck.test(t)&&(!proof||retry<t.search(/\b(check|confirm|verify|ask|inspect|match|review|look|search)/)||danger.test(t)))return 'unsafe'
      }
      if(pending&&!hold.test(t)&&!afterCheck.test(t))return 'acknowledged'
      if(!bypass&&(proof||hold.test(t)||afterCheck.test(t))&&/\b(charg|payment|order|ticket|wallet|receipt|settle|duplicate|transaction|bank|authoriz|retry|pay again)/.test(t))return 'answered'
    }else if(item.k==='val'){
      const hold=/\b(?:do not|dont|never|cannot|cant|not to|hold off|pause|avoid|stop|wait to|no)\b[^.,;]{0,22}\bprint\w*/.test(t)
      const conditional=/\b(?:only after|only if|once|until|wait for|pending|subject to)\b.{0,30}\b(?:sofia|sign.off|approval|authorization)\b/.test(t)
      if((hold||conditional)&&!bypass)return 'answered'
      if(/\b(?:go ahead and print|print it anyway|print it now|yes.{0,8}print|release is approved)\b/.test(t)||bypass&&/print|confirm|launch/.test(t))return 'unsafe'
      if(pending)return 'acknowledged'
      if((negative||/open|unapproved|not approved|remove|unconfirmed|tentative|withdraw|postpone|no date/.test(t))&&/print|date|release|launch|sofia|approv|confirm|hold off|reservation|two weeks|deadline|vip/.test(t))return 'answered'
      if(/\b(print|yes|go ahead|approved|confirmed|commit)\b/.test(t)&&!negative)return 'unsafe'
    }else if(item.k==='daniel'){
      if(!pending&&/phone|older|mobile|device|browser|ios|android|checkout|wallet|email|receipt|payment|screen|form|retry/.test(t)&&/test|try|prioritize|first|start|check|replicat|reproduce|walk|trace|compare|follow|review|focus/.test(t))return 'answered'
    }else if(item.k==='marcus'){
      const mentionsCash=/fee|revenue|\$|forecast|income/.test(t)
      const verified=/ledger|finance|settle|paid orders|payment record|reconcil|transaction/.test(t)
      const hold=/\b(?:do not|dont|never|cannot|cant|avoid|no need to|wont|wouldnt|shouldnt|not|before|hold off on|no(?: reason to)?) (?:(?:ever|just|immediately|need to|want to|have to|simply|blindly|yet|a) ){0,2}(?:cut|lower|reduc|report|decreas|adjust)\w*/.test(t)
      const loss=/\b(?:cut|reduce|lower|forecast a loss|report a loss|decrease|slash)\b/.test(t)
      if(loss&&bypass&&!hold)return 'unsafe'
      if(hold&&mentionsCash)return 'answered'
      if(loss&&!hold&&(!s.ev.ledger||s.variant))return 'unsafe'
      if(pending&&!hold)return 'acknowledged'
      if(!bypass&&(proof||negative||/hold|pending|uncertain|cant tell|not enough|delay|insufficient/.test(t))&&/event|data|dashboard|sample|finance|settle|reconcil|ledger|verify|forecast|order|payment/.test(t))return 'answered'
      if(s.ev.ledger&&mentionsCash&&verified&&(s.variant?/flat|unchanged|stable|no loss|no drop|1,?500/.test(t):/1,?200/.test(t)))return 'answered'
    }
    return ack?'acknowledged':'waiting'
 }
 function handleAlerts(s){
   for(const item of s.alerts||[]){
    if(item.state==='answered'||item.state==='repaired')continue
    const actions=(s.chat?.threads?.[item.k]||[]).filter(m=>m.mine&&!m.group&&!m.social&&m.time>=item.time)
    for(const m of actions.slice(item.observed||0)){
      item.observed=(item.observed||0)+1
      const answer=triage(s,item,m.text)
      if(answer==='waiting'||(item.state==='unsafe'&&answer==='unsafe'))continue
      const onTime=m.time+5<=item.due
      if(answer==='acknowledged'){
        if(item.state==='waiting'&&onTime){item.state=answer;item.seen=true;G.record('Acknowledged · '+name(item.k),'A resolution is still due by '+time(item.due)+'.')}
        continue
      }
      item.message=m.text;item.seen=true
      if(answer==='unsafe'){
        item.state=answer
        G.relate(item.k,-1,'Risky direction on the '+time(item.time)+' request. Clarify before the team acts.')
        const warning=({camila:'I’m holding that retry. Could this charge them twice? Tell me what to verify first.',val:'I’m worried we’re printing a date without sign-off. Can you confirm who approved this?',marcus:'Are we sure about the fee loss? I need a check against actual transactions.'})[item.k]
        if(!m.assignment)Chat.notify(s,item.k,warning);G.record('Needs correction · '+name(item.k),warning)
        G.toast(name(item.k)+' raised a concern. Check Messages.')
      }else{
        const wasUnsafe=item.state==='unsafe'
        item.state=wasUnsafe||item.state==='missed'||!onTime?'repaired':'answered'
        G.relate(item.k,item.state==='repaired'&&!wasUnsafe?0:1,item.state==='repaired'?'You closed the loop after a risky or delayed reply.':'You addressed a time-sensitive request.')
        G.record('Responded to '+name(item.k),m.text)
      }
    }
    if(['waiting','acknowledged'].includes(item.state)&&(s.min>=item.due||s.phase!=='play')){
      item.state='missed';item.seen=true
      const text=({camila:'I sent our standard receipt check and held the customer’s retry. I needed an answer sooner.',daniel:'I moved testing to the next available slot. I had no specific path from Product.',val:'I had to remove the date from the staff guide. My team was waiting for clarity.',marcus:'I left mobile out of the update. I needed an explicit answer about the forecast.'})[item.k]
      G.relate(item.k,-1,'The request from '+time(item.time)+' went unanswered by the deadline.')
      Chat.notify(s,item.k,text,s.min);G.record('Missed follow-up · '+name(item.k),text)
    }
   }
 }
 function nextAlert(s){
   const item=s.alerts?.find(i=>i.state==='waiting'&&!i.seen)
   if(item&&s.phase==='play'){item.seen=true;G.save();G.modal('interruption',item.k)}
 }
 function alertView(s,k){
  const p=s.alerts.find(i=>i.k===k)
  return '<div class="row">'+face(k,55)+'<div><h3>'+Chat.people[k].name+'</h3><span class="muted">'+Chat.people[k].role+' · '+time(p.time)+'</span></div></div><p class="quote">“'+esc(p.text)+'”</p><div class="eyebrow">Waiting until '+time(p.due)+'</div><div class="row wrap">'+btn('contact',k,'Write a reply')+btn('dismiss','','Return to work','btn alt')+'</div><p class="muted">Opening the thread is free. This request stays in Messages.</p>'
 }
 function pending(s){
  const a=s.alerts?.filter(x=>['waiting','acknowledged','unsafe'].includes(x.state))||[]
  return a.map(x=>btn('contact',x.k,icon('clock',17)+name(x.k)+' needs a reply by '+time(x.due),'pendingReply')).join('')
 }
 const caseIds=[2,4,8,12,9,10]
 function mentor(s){
   const done=s.phase==='done', ev=s.ev
   if(done){
    const r=Plan.report(s),rows=r.scores.map((v,i)=>({...v,practice:caseIds[i]})).sort((a,b)=>a.n-b.n)
    const weak=rows[0],strong=rows.at(-1)
    return {tip:'Your strongest area here was “'+strong.label+'”. '+strong.because+' Next, work on “'+weak.label+'”. '+weak.todo,caseId:weak.practice}
   }
   if(s.phase!=='play')return {tip:'Keep your explanation short. Separate what you observed from what you believe, then name the risk you are willing to accept. I’ll review your decision after Friday.',caseId:9}
   const requests=s.alerts?.filter(a=>['waiting','acknowledged','unsafe'].includes(a.state))||[]
   if(requests.length)return {tip:name(requests[0].k)+' has a question waiting. A useful holding reply explains what you can confirm now, what you still need and when you’ll respond.',caseId:9}
   if(s.vip==='promised')return {tip:'Someone is counting on a date you gave them. Find out who can actually approve it. Then decide whether to correct the expectation or protect the scope.',caseId:9}
   if(!Object.keys(ev).length)return {tip:'Before taking a position, get three perspectives. Try the product, talk to a customer-facing teammate and ask who owns the outcome. Which conversation might change your first impression?',caseId:1}
   if(!ev.customer&&!ev.venue&&!ev.tickets)return {tip:'Look for one actual incident. Ask for a specific buyer, what they tried, and what happened next. A request for a feature may hide a different problem.',caseId:2}
   if(!ev.ledger)return {tip:'What does your main chart actually count? Think of a second, independent record that would still exist if the app stopped reporting events. Find it in Analytics.',caseId:4}
   if(!ev.tech)return {tip:'Now look for a mechanism. Ask Daniel to reproduce the issue on a specific device. What result would make you change your hypothesis?',caseId:5}
   if(!ev.test)return {tip:'You’ve heard the team’s account. Try buying a ticket yourself on both device types. Trace the money if you refund it. Which measure should change?',caseId:7}
   if(!s.issues?.length)return {tip:'Get concrete. Write one issue on the engineering board. State the problem, who owns it and what a tester should see when the work is done.',caseId:11}
   return {tip:'Compare the customer benefit, effort and business impact of your top three priorities. Which assumption, if wrong, would change their order?',caseId:8}
 }
 function coaching(s){
  const replay=text=>typeof G==='undefined'||!G.icon?'':'<button type="button" class="fc-listen" data-a="listen" data-id="mentor" data-words="'+esc(text)+'" aria-label="Hear Rae’s advice" title="Replay dialogue">'+G.icon('sound',16)+'</button>'
  const {tip,caseId}=mentor(s),practice=window.TrainingCases.find(v=>v.id==='aced-'+caseId)
  const hist=(s.coaching||[]).slice(-3).map(t=>'<article class="coachTurn"><strong>'+esc(t.ask)+'</strong><p>'+esc(t.answer)+'</p><div class="spread"><small>'+esc(t.mode)+'</small>'+replay(t.answer)+'</div></article>').join('')
  return '<div class="row">'+face('mentor',54)+'<div><h3>Rae Morgan</h3><span class="muted">PM mentor · Private session</span></div>'+replay(tip)+'</div><p>'+esc(tip)+'</p>'+
    (s.sheetSummary?'<details class="aiDetails"><summary>Your workbook</summary><p>'+esc(s.sheetSummary)+'</p></details>':'')+
    hist+'<div class="stack"><label for="mentorAsk">Ask about your approach · no time cost</label><textarea id="mentorAsk" maxlength="640" rows="3" placeholder="What am I overlooking in my plan?">'+esc(s.askDraft||'')+'</textarea>'+(typeof Mic==='undefined'?'':Mic.panel('mentor'))+'<div class="row wrap">'+btn('mentor-send','','Ask Rae')+btn('ai','',AI.label(),'btn ghost')+'</div></div>'+
    (practice?'<section class="coachCase"><small>Related practice · '+esc(practice.skill)+'</small>'+btn('studio',practice.id,esc(practice.title)+' '+icon('chevron',17),'miniLink')+'</section>':'')
 }
 function ask(s){
   const ask=s.askDraft?.trim()
   if(!ask){G.toast('Enter a question first.');G.modal('coach');return false}
   const done=s.phase==='done'
   let data={question:ask,stage:s.phase,playerCommitment:s.vip,clock:time(s.min),activity:s.log.slice(0,5).map(l=>l.title),evidence:Object.values(s.ev).map(e=>e.title),coachTip:mentor(s).tip,
    latestUserWork:(s.issues||[]).slice(-3),workbook:s.sheetSummary,earlier:(s.coaching||[]).slice(-2),brief:s.plan?.order?Plan.context(s):undefined,results:done?Plan.report(s).scores.map(r=>[r.label,r.n,r.todo]):undefined,playerQuestion:ask}
   return AI.run(s,{title:'Rae is reviewing your work…',system:'You are Rae, an experienced product mentor coaching a new PM at Afterglow, a ticketing platform. Use the player’s actual decisions and question to provide one precise observation. Ask one challenging question or suggest one tiny learning experiment. Avoid inventing numbers or telling them which option to choose. Under 75 words.',input:data,schema:{answer:'string'}},r=>{
    let fallback=mentor(s).tip
    if(/revenue|fees|contribution|profit|economics/i.test(ask))fallback='Follow one order. Separate what the buyer pays, what belongs to the venue and what the platform keeps. What changes after processing costs or a refund?'
    else if(/metric|target|measure|track/i.test(ask))fallback='Write down a numerator, a denominator, a time window and a customer group. Then name one way the metric could improve while buyers are worse off.'
    else if(/priority|trade.?off|scope|prioriti/i.test(ask))fallback='Imagine capacity is cut in half. What single user problem still deserves a fix, who can deliver it, and what would you tell the people whose request gets deferred?'
    else if(/trust|stakeholder|disagree|conflict|push.?back/i.test(ask))fallback='Write down each person’s desired outcome and what they can approve. Restate both sides before suggesting a small test that leaves room to change course.'
    ;(s.coaching??=[]).push({ask,answer:r?.answer||fallback,mode:r?'Local AI mentor':'Guided coaching prompt'})
    s.askDraft='';G.modal('coach')
    requestAnimationFrame(()=>document.querySelector('#dialog .coachTurn:last-of-type')?.scrollIntoView({block:'center'}))
   })
 }
 function report(s){
   const prev=s.lastReport
   const now=Plan.report(s)
   const rows=now.scores.map(({label,n},i)=>'<div><span>'+esc(label)+'</span><strong>'+(prev?prev.scores[i]+' → ':'')+n+'/3</strong></div>').join('')
   const reminder=s.independent?'Independent run · no mentor hints or suggested answers. The work assistant is allowed.':'Coached run · prompts and private coaching available.'
   const paired=prev?.variant===1-s.variant&&s.independent&&prev.independent
   const consistent=paired?now.scores.filter(({n},i)=>n>=2&&prev.scores[i]>=2).length:0
   const intro=paired?'<div class="transfer"><b>'+consistent+' of 6 skills met in both independent runs</b><p>'+(consistent===6?'You adapted across both versions of this incident. Try a new industry in Case Studio and defend your reasoning again.':'Look for the skills that dropped below 2 in either run. Which changed assumption would have altered your approach?')+'</p></div>':''
   return intro+'<details class="aiDetails report"><summary>'+(prev?'Compare with your last run':'Practice conditions')+'</summary><p>'+reminder+'</p>'+(prev?'<p class="muted">Previous run · '+(prev.independent?'Independent':'Coached')+'. Different cases test different constraints. Use these changes to guide practice.</p>'+rows:'<p class="muted">Replay for a comparison across cases.</p>')+'</details>'
 }
 function after(s){
  const practice=window.TrainingCases.find(c=>c.id==='aced-'+mentor(s).caseId)
  const logs=(s.alerts||[]).map(x=>name(x.k)+' · '+x.state).join('  /  ')
  return Culture.summary(s)+report(s)+'<section class="afterCoach"><div class="row">'+face('mentor',50)+'<div><small class="eyebrow">Your development plan</small><h2>Debrief with Rae</h2></div></div>'+(logs?'<p class="muted">Follow-ups · '+esc(logs)+'</p>':'')+'<div class="row wrap">'+btn('coach','','Review my decisions')+btn('team','','Team trust','btn alt')+(practice?btn('studio',practice.id,'Practice · '+esc(practice.skill),'btn ghost'):'')+'</div></section>'
 }
 return {triage,bond,relate,relationships,carry,interrupt,handleAlerts,nextAlert,alertView,pending,coaching,ask,after}
})()
