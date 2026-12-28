(() => {
  'use strict';
  const people = {
    marcus: {name:'Marcus Cole',role:'CEO',time:543,
      hello:'Welcome! We need to increase revenue by 30% this quarter. I have some ideas about introducing premium tickets. Let’s talk.',
      hint:'Ask about growth, fees or premium tickets'},
    daniel: {name:'Daniel Park',role:'Engineering Lead',time:545,
      hello:'Hey, can we meet ASAP? We’ve got 38 open bugs and nobody has decided what we’re building next.',
      hint:'Ask about checkout, capacity or releases'},
    vanessa: {name:'Vanessa Cruz',role:'Sales Director',time:547,
      hello:'Our biggest client, Mirage, wants a VIP reservation feature. I told them we’d probably have it ready in two weeks. Can you confirm?',
      hint:'Ask about the account, timing or alternatives'},
    camila: {name:'Camila Torres',role:'Customer Success',time:549,
      hello:'Thank God you’re here. We’ve received a lot of complaints lately. Let me know when you’re available.',
      hint:'Ask about a complaint, a pattern or the door'},
    sofia: {name:'Sofia Reyes',role:'Head of Product',time:540,
      hello:'I’ll be in the boardroom at noon. Bring your initial assessment and your priorities for the week. I can take a few questions here between meetings.',
      hint:'Ask about ownership, expectations or trade-offs'},
    val: {name:'Val Santos',role:'Owner of Mirage',
      hint:'Ask about Friday, guests or a pilot'}
  };
  const names = Object.keys(people);
  const run = (x,s) => typeof x === 'function' ? x(s) : x;
  const peopleKey = k => names.includes(k);
  const first = id => people[id].name.split(' ')[0];
  const choose = (s,a,b) => s.variant === 1 ? b : a;
  const done = (s,contact,topic) => !!s.chat.asked[contact]?.[topic];
  const canAsk = (s,contact) => topics[contact].filter(t => !done(s,contact,t.id) && (!t.when || t.when(s)));
  const topics = {
    marcus: [
      {id:'premium',label:'Premium tickets',cost:5,
        ask:'What makes you think premium tickets will work?',
        match:/premi|vip|higher price|upgrade|idea|feature|propos/i,
        answer:'Val says people would pay for a shorter line. I like the upside, but I’ve only heard from one venue. I’d rather see what buyers actually do before we change the price.'},
      {id:'goal',label:'Revenue target',cost:5,
        ask:'What exactly is the 30% measured against?',
        match:/target|30|quarter|revenue|goal|metric|baseline|grow|success|sales|kpi|objectiv|priorit|north star|period|compare/i,
        answer:'We earned $120,000 in service fees last quarter. I need $156,000 this quarter. Count fees we keep after refunds. The face value of the tickets belongs to the venues.',
        clue:['goal','The CEO’s growth target','Grow quarterly platform fee revenue from $120,000 to $156,000. Ticket face value belongs to venues.']},
      {id:'fees',label:'How we get paid',cost:5,
        ask:'How much does Afterglow keep on a $40 ticket?',
        match:/fee|cost|profit|margin|money|earn|keep|charge|40|economic|model|worth|price|pricing/i,
        answer:'A buyer pays $44. The venue gets $40 and we book $4. Processing takes $1.50, so $2.50 is left before overhead. I own fee changes. Finance has the refund rules in the documents.'},
      {id:'check',label:'Trust in reporting',cost:5,
        ask:'Which number would you put in front of the board?',
        match:/board|dashboard|order|pay|actual|check|trust|data|report|track|settle|decline/i,
        answer:s=>s.ev.ledger ? 'Use your reconciliation. Bring the confirmed number, explain the difference from the dashboard, and flag if the mobile sample covers only part of the business.' : 'Finance checks settled orders against tickets issued. A dashboard is useful for trends, but I don’t want to quote it to the board before we know it ties to the books.'}
    ],
    daniel:[
      {id:'capacity',label:'Team capacity',cost:5,
        ask:'What can we realistically fit in this week?',
        match:/capacit|fit|time|this week|people|availab|bandwidth|staff|resourc|team|workload|days|effort|estimate|vip/i,
        answer:'Ten engineering days left across the team. Full VIP alone would take fifteen. We could try a manual guest list for two, assuming someone at the venue can run it.'},
      {id:'tech',label:'Live checkout test',cost:5,
        ask:'Can you reproduce the checkout complaints on a real device?',
        match:/reproduc|older|mobile|form|fail|charge|checkout|payment|confirm|declin|issue|track|ticket|browser|device|wallet|test|ledger|diagnos|bug.*affect|impact|root cause|user.*(hit|hurt|affected)/i,
        answer:s=>choose(s,
          'I just tried the new form on an older phone. It fails before the bank gets the request. No charge, no ticket. On a newer phone it works. A fix and regression tests would take five engineering days.',
          'On an older phone I paid once and got a valid ticket in my wallet. The confirmation event never arrived and the email came late. Repairing the tracking would take three engineering days.'),
        clue:s=>choose(s,
          ['tech','Checkout failure reproduced','Daniel’s older phone failed before bank authorization on the new mobile form. A fix and tests take five engineering days.'],
          ['tech','The ticket exists','Daniel’s older phone produced a valid wallet ticket. The confirmation event was missing and email arrived late. Tracking repair takes three engineering days.'])},
      {id:'bugs',label:'Bug triage',cost:5,
        ask:'How many of the 38 bugs actually need urgent attention?',
        match:/38|bug|triage|urg|priorit|sever|report|backlog|problem|blocker|critical|first|worry/i,
        answer:'Two are high priority. The rest include small layout issues and duplicates. I’d allow two team-days to sort the backlog. That won’t fix the underlying bugs.'},
      {id:'release',label:'Release authority',cost:5,
        ask:'Who decides whether to pause or reverse a release?',
        match:/owner|release|rollback|roll back|revert|pause|ship|who|authority|decision|stop|deploy|revers/i,
        answer:s=>s.ev.tech ? choose(s,
          'I own that call. I’d start with the affected path. I’ll check settled orders, failed attempts and double charges before declaring recovery.',
          'I own that call. I’d keep the working payment path up while we verify wallet access and reconcile the missing events. A rollback could interrupt good orders.')
          :'I own releases and rollbacks. Tell me what users are experiencing and what to protect. I’ll check the technical options and own recovery. Product decides which work moves out.'},
      {id:'check',label:'Acceptance test',cost:5,when:s=>!!s.ev.tech,
        ask:'How would we know it’s safe to close this issue?',
        match:/check|accept|safe|close|resolv|verify|success|risk|monitor|next|doub|again|fix/i,
        answer:s=>choose(s,
          'I’d run an older phone through purchase, retry and refund. One completed purchase should produce one charge and one ticket. I’d compare older-device success to its baseline before expanding.',
          'I’d compare each settled order with a ticket, a confirmation event and its email timestamp. A retry must not add another order. Late email needs a separate recovery check.')}
    ],
    vanessa:[
      {id:'sales',label:'What Mirage was told',cost:5,
        ask:'What did Val actually hear, and how big is this account?',
        match:/mean|told|promis|hear|said|ask|request|account|share|worth|revenue|fee|stake|contract|expect|week|tim|deadline|scope|impact|when|urg|why|business|big|import|risk/i,
        answer:s=>s.vip==='promised' ? 'When we first spoke, I floated two weeks as an estimate. Now that you’ve confirmed, I sent Val a firm date. Mirage brought in 20% of our platform fees last quarter.' : (s.vip==='repaired'||s.vip==='held') ? 'I originally said we might have it in two weeks. Val now knows that’s unconfirmed. They brought in 20% of our fees last quarter, so I’d like to keep her involved.' : 'I said “probably two weeks.” There’s no signed deadline, and Sofia hasn’t approved one. Mirage brought in 20% of last quarter’s platform fees. I don’t want to lose them.',
        clue:['sales','Mirage account exposure','Mirage generated 20% of last quarter’s platform fees. Sales floated a two-week estimate without an approved delivery date.']},
      {id:'hold',label:'Hold the date',cost:5,when:s=>s.vip==='open',vip:'held',
        ask:'Keep the date open. Let’s check what Val needs and get approval before we commit.',
        answer:'I’ve let Val know the timing is still open. She wants to talk about Friday’s line. You can reach her directly here.'},
      {id:'promise',label:'Confirm two weeks',cost:5,when:s=>s.vip==='open',vip:'promised',
        ask:'Confirm full VIP in two weeks. Tell Val she can count on it.',
        answer:'Sent. She’s telling her events team to plan around it. I’ll let you handle the release date with Sofia and Daniel.'},
      {id:'repair',label:'Correct the promise',cost:5,when:s=>s.vip==='promised',vip:'repaired',
        ask:'I confirmed too soon. Please correct my message to Val. We need to review scope and approval before setting a date.',
        answer:'I called her. She’s frustrated that she already briefed her staff, but she understands the full release date is open again. She asked us to check in before she starts printing anything.'},
      {id:'alternative',label:'A smaller trial',cost:5,
        ask:'Would Val discuss a smaller trial instead of a full build?',
        match:/pilot|trial|small|test|manual|alt|export|list|queue|door|guest|friday|line|pain|problem|intro|connect|Val|vip|mirage/i,
        answer:s=>s.ev.venue?'If Val is open to a manual list, I can coordinate the conversation. Get the door team to name who will own changes after the list is printed.': 'She said the real issue happens at the door. I’d ask her to walk you through a busy night before spending time on a reservation system. She’s in your messages.'},
      {id:'readback',label:'Handoff check',cost:5,when:s=>s.vip!=='open',
        ask:'Can you repeat what we’ve committed to so far?',
        match:/readback|commit|clear|align|confirm|now|update|check|repeat/i,
        answer:s=>s.vip==='promised'?'Full VIP reservations for Mirage in two weeks. I’m treating it as final and so is Val.':'The full VIP release has no confirmed date. Any Friday test would be separate. If we agree to try one, I need the scope and a contact at the door.'}
    ],
    camila:[
      {id:'pattern',label:'How widespread?',cost:5,
        ask:'Is there a pattern across the support queue?',
        match:/many|common|repeat|how (much|often)|how big|pattern|frequent|count|queue|trend|severity|priorit|scope|widespread|biggest/i,
        answer:'Several threads mention older phones. Some people wrote in twice. Ticket counts won’t tell you how many buyers were affected. We need to match reports to order records.'},
      {id:'customer',label:'A buyer’s last attempt',cost:5,
        ask:'Walk me through the last complaint in the buyer’s own words.',
        match:/walk|example|detail|what|issue|problem|complaint|last|buyer|customer|feedback|phone|report|case|actual|support|tell|payment|ticket|order|checkout|charg|refund|experience/i,
        answer:s=>choose(s,
          'One buyer wrote, “I tapped Pay, got sent back to the form and there was nothing in my wallet.” They tried twice on an older phone. I couldn’t find a charge for either attempt.',
          'One buyer wrote, “I paid, but nothing came to my inbox.” We checked their wallet together. The ticket was there. The email arrived after they’d already asked me to help.'),
        clue:s=>choose(s,
          ['customer','A buyer got stuck','One older-phone buyer returned to the payment form twice. Support found no wallet ticket and no matching charge.'],
          ['customer','Buyer couldn’t find a ticket','A customer had a valid wallet ticket before a delayed email arrived. Support confirmed the ticket with them.'])},
      {id:'door',label:'Venue complaints',cost:5,
        ask:'What do the Mirage guests say about the door?',
        match:/venue|mirage|vip|line|guest|door|val|club|staff|event/i,
        answer:'A group had to wait while the host searched for a name in a chat thread. They said they didn’t know who to ask. Val can tell you how her team checks people in.'},
      {id:'help',label:'Customer recovery',cost:5,
        ask:'What could the support team do for customers right now?',
        match:/help|recover|respond|follow|remedy|triage|solve|fix|communicat|reply|message|handling|guid/i,
        answer:s=>choose(s,
          'I can flag older-phone reports and check for a charge before anyone tries again. I need a clear path for orders we can’t identify and a time for our next update.',
          'I can show customers how to find wallet tickets and warn against buying twice. We still need someone to track late email and check for buyers with no ticket at all.')}
    ],
    sofia:[
      {id:'expect',label:'The noon review',cost:5,
        ask:'What would make the noon briefing useful to you?',
        match:/noon|brief|priorit|goal|first|expect|review|success|meeting|plan|want|week|focus/i,
        answer:'Help me see where value comes from and where it’s leaking. Bring three priorities within capacity, one thing we’ll hold, and the evidence that could make you change your mind.'},
      {id:'roles',label:'Decision owners',cost:5,
        ask:'Which calls can I make, and who signs off on everything else?',
        match:/owner|who|approv|author|can i|can we|role|decid|decision|sign|date|fee|release|power|responsib|roadmap|roll ?back|scope|chain of command|report to/i,
        answer:'You and the product team set priorities. Daniel owns technical releases and rollbacks. Marcus signs off on fees. Any external delivery date comes through me.',
        clue:['roles','Decision owners','Product chooses priorities. Daniel owns releases and rollbacks, Marcus owns fees, and Sofia approves external dates.']},
      {id:'sales',label:'Mirage concern',cost:5,
        ask:'Where do you stand on the Mirage request?',
        match:/sales|vanessa|promis|mirage|val|vip|pressure|stake|customer|conflict|client|risk/i,
        answer:s=>s.vip==='promised'?'I never signed off on a two-week release. Please correct that with Vanessa before Val builds a launch around it. I’m happy to discuss a smaller trial.': 'I want to keep the relationship. Remember, asking someone to test a manual process and announcing a full launch are two different commitments. Bring me the scope first.'}
    ],
    val:[
      {id:'venue',label:'Last Friday at Mirage',cost:5,
        ask:'Could you walk me through what happened at the door last Friday?',
        match:/last|story|walk|why|queue|entry|guest|door|need|line|problem|matter|pain|want|try|friday|issue|experience|happen|how do|what|request|priority/i,
        answer:s=>(s.vip==='promised'?'Vanessa says the app is coming in two weeks. ':'')+'Last Friday a host had to dig through texts for a VIP name while the whole line stalled. I need a separate guest list. We could try a simple export this Friday before you build anything.',
        clue:['venue','Mirage needs a faster door','Val wants a separate VIP guest list to reduce waits. She’ll consider a manual export this Friday, distinct from a full reservations launch.']},
      {id:'trial',label:'Test a manual list',cost:5,
        ask:'Would a manual export be worth trying? Who could run it?',
        match:/manual|test|trial|pilot|small|sheet|list|csv|export|alternative|instead|host|staff|operate|run/i,
        answer:'Yes, if I know who’s handling late changes. Our host can check the names on a separate list this Friday. Let’s agree on a fallback before we use it.'},
      {id:'outcome',label:'Measuring the pilot',cost:5,
        ask:'How would your team know the night ran better?',
        match:/measur|faster|time|metric|result|better|works|success|improv|benefit|value|goal|impact|wait|risk/i,
        answer:'Compare how long it takes to check a guest in during the busiest hour. Record how many people we have to turn away by mistake, too. Fast isn’t good if the wrong people get in.'},
      {id:'expect',label:'What sales promised',cost:5,
        ask:'What delivery date are you planning around?',
        match:/expect|promis|plan|date|two week|when|told|vanessa|launch|reserv|vip/i,
        answer:s=>s.vip==='promised'?'Vanessa just confirmed two weeks for the whole reservation system. My team is planning on that.':s.vip==='repaired'?'I had to walk back the announcement after Vanessa called. I know now that the rollout date is open. I’d like one contact for updates.':s.vip==='held'?'Vanessa said to hold off on announcing a date. I’m still open to trying something simpler.':'I heard “probably two weeks” from Vanessa. I haven’t printed the flyers yet. Are you looking at the line itself?'}
    ]
  };
  // Each stakeholder can speak to their own records. Cross-team information arrives
  // through the player's messages or a documented commitment, never an omniscient feed.
  const voices={
    marcus:{
      role:'Speak plainly as the executive accountable for platform service fees.',
      ask:'What would that change in the fees we actually keep, and when would you know?',
      agree:'I can take a small bet to the board. Give me one number that would make us stop.',
      friction:'I’m not taking a second unsupported claim to the board. Which part can Finance verify?',
      quote:'Check the settlement ledger before we attach a dollar figure. If all we have is events, say so.',
      respond:'I can’t authorize that on a hunch. Show me what a single order contributes, then tell me how many orders this could change.'},
    daniel:{
      role:'You own technical releases. Be precise about failure modes and how they affect buyers.',
      ask:'I can estimate it once you give me one user action and what should happen next. Which path should we test?',
      agree:'Let’s put the edge case in the ticket. What result would make me stop the rollout?',
      friction:'My team needs an agreed trade-off in writing. Which piece of work actually comes out?',
      quote:'I can reproduce one case, but that won’t tell us how often it happens. Finance can verify how many orders settled.',
      respond:'That changes scope. We’ve got ten days across the team. What work would you drop, and how should we test the first cut?'},
    vanessa:{
      role:'You want to keep the Mirage account. Val manages the venue. A pilot is separate from a full launch.',
      ask:'What, word for word, can I tell Val? She’s trying to staff Friday.',
      agree:'That gives me something concrete to take back. Who should I pull into the next call?',
      friction:'I can’t ask Val to change the story again without something in writing. Give me a scope and a person to call.',
      quote:'The two weeks started as my estimate. If she needs something sooner, are we talking about a pilot or a launch?',
      respond:'Before I forward anything, tell me what’s a test and what Val can promise her door team.'},
    camila:{
      role:'Speak plainly and empathetically for buyers. One complaint cannot establish frequency.',
      ask:'I’ve got someone waiting on a ticket. What should I say if they ask whether it’s safe to pay again?',
      agree:'We can try that with one buyer. Where should my team send exceptions?',
      friction:'We can’t put this on buyers. Tell me exactly how my team should protect them.',
      quote:'One report can show us a failure mode. To count affected buyers, I’d match the cases against the orders.',
      respond:'I can take a small version of that to the support team. Give us a first step for the buyer and a way to escalate.'},
    sofia:{
      role:'Be candid about trade-offs and assumptions. Leave product decisions to the PM.',
      ask:'What’s the decision you want me to make, and what would change your recommendation?',
      agree:'Bring that to the review with your strongest piece of evidence and the work you’re willing to defer.',
      friction:'I’m going to need more than another assurance. Whose account did you check yourself?',
      quote:'What did you observe directly? What part is still a hypothesis?',
      respond:'Walk me through what you would defer for this. I’ll need the downside before I can back it.'},
    val:{
      role:'You want guests admitted quickly and accurately. Keep it short and skip technical jargon.',
      ask:'I have a line out the door on Friday. What do you want my host to do when a guest isn’t on the list?',
      agree:'I can make a small test work. Who can my host reach if someone changes a name at the last minute?',
      friction:'I’m not changing the door plan again until someone owns the fallback. Who is that?',
      quote:'My host shouldn’t be searching through messages while people wait. I’d try one list with one person in charge of changes.',
      respond:'Talk me through the first guest at the door. What would they do differently, and who’s there if it goes wrong?'}
  };
  function init(s) {
    if (!s.chat) {
      const threads={};
      names.forEach(k => {
        const p=people[k];
        threads[k]=p.hello?[{time:p.time,text:p.hello}]:[];
      });
      s.chat={threads,asked:{},drafts:{},confirm:null};
    }
    s.chat.promises??={};
    return s.chat;
  }
  function notify(s,key,text,time=s.min) {
    if(!peopleKey(key))return;
    init(s).threads[key].push({time,text});
    s.read[key]=false;
  }
  const norm=q=>q.toLowerCase().replace(/[’']/g,'').replace(/\s+/g,' ').trim();
  const loose = {
    marcus:['check','fees','goal','premium'],daniel:['tech','release','capacity','bugs'],
    camila:['customer','help','pattern','door'],sofia:['roles','expect','sales'],
    vanessa:['sales','alternative','readback'],val:['venue','trial','outcome','expect']
  };
  const lookup=(k,id)=>topics[k].find(t=>t.id===id);
  const available=(s,k)=>topics[k].filter(t=>!t.vip&&(!t.when||t.when(s)));
  // Renew the subject from the immediately preceding work turn. Don't infer it
  // across a new topic, a personal aside, or a message from another teammate.
  function followUp(s,k,text){
    const previous=s.chat?.threads?.[k]?.at(-1)
    if(!previous?.topic||previous.social||previous.mine||previous.group)return null
    const q=norm(text).replace(/[,.!?:…]/g,' ').replace(/\s+/g,' ').trim()
      .replace(/^(?:(?:okay|ok|right|great|yeah|um|uh|and|so|but|then|thanks|well|got it|hey|daniel|sofia|val|camila|vanessa|marcus) )+/,'')
    const topic=previous.topic
    const answer=(id,reply)=>({id,reply})
    if(/^(?:can you (?:repeat|say) that(?: again)?|say that again|one more time|i missed that|come again|repeat that)$/.test(q))return answer(topic,previous.text)
    if(k==='daniel'&&topic==='tech'){
      if(/^(?:how (?:long|much time|many days|much effort)(?: (?:would|will|does|do|could|did|is|are) (?:that|this|it|we|you|a fix|the fix|the repair))?(?: (?:take|need|require|going to take|take you))?(?: (?:to )?(?:fix|repair|resolve|test|do|build|for)(?: (?:that|this|it|a fix|the fix|the repair))?)?|whats (?:the|your) (?:estimate|eta)|when can (?:you|we) fix (?:it|that))$/.test(q))
        return answer('tech',choose(s,'Five engineering days, including regression tests. That leaves five for everything else.','Three engineering days to repair the tracking. That leaves seven for everything else.'))
      if(/^(?:did (?:it|that|the payment) (?:go through|work)|were they charged|did they pay|did they get (?:a|the) ticket)$/.test(q))
        return answer('tech',choose(s,'No. The bank never received the request, so there’s no charge and no ticket.','Yes. One charge, one ticket. The missing confirmation made it look like a failure.'))
      if(/^(?:why|how come|what broke|what went wrong|where did it fail|why is that)$/.test(q))return answer('tech',choose(s,'The older phone stalls on the new form before it contacts the bank. I still need to isolate the cause.','The order completes, but the confirmation event never makes it to the report. I still need to trace where it goes missing.'))
    }
    if(k==='daniel'&&topic==='capacity'&&/^(?:would it fit|can we do (?:both|it)|how short are we)$/.test(q))return answer('capacity','Full VIP would put us five days over capacity. We can fit a manual trial in two days.')
    if(k==='camila'&&['customer','pattern'].includes(topic)&&/^(?:how many(?: of them| people| others)?|how (?:often|common|widespread|bad)(?: is (?:it|this|that))?|is that common)$/.test(q))return answer('pattern','I’ve seen several reports on older phones. One buyer can contact us twice, so I need to match the cases to orders before counting people.')
    if(k==='marcus'&&['goal','fees'].includes(topic)&&/^(?:how much (?:more|is that|do we (?:keep|need))|in dollars|whats the (?:difference|gap)|what does that come to)$/.test(q))return topic==='goal'?answer('goal','We need another $36,000 in platform fees to go from $120,000 to $156,000.'):answer('fees','We keep $2.50 per order after the $1.50 variable cost.')
    if(k==='val'&&['venue','trial'].includes(topic)&&/^(?:who (?:can|could|would|will) (?:handle|run|own|do) (?:that|it|this)|who owns (?:it|that)|when can we try (?:it|that))$/.test(q))return answer('trial','One of my hosts can run a separate list on Friday. I still need a plan for last-minute changes.')
    if(k==='sofia'&&topic==='roles'&&/^(?:who (?:can |has to )?(?:approve|approves|sign off on|owns) (?:it|that|this)|is that you)$/.test(q))return answer('roles','If you mean the date we give a client, that’s me. Daniel owns the release and rollback.')
    if(k==='vanessa'&&topic==='sales'&&/^(?:is (?:it|that) (?:a promise|signed|confirmed|binding|official)|did you promise (?:that|it))$/.test(q))return answer('sales',s.vip==='promised'?status.promised:'Two weeks was my estimate. We don’t have a signed deadline.')
    return null
  }
  function matchTopic(s,k,q) {
    const opts=available(s,k), words=norm(q);
    const follow=followUp(s,k,q)
    if(follow)return opts.find(t=>t.id===follow.id)
    if(k==='daniel'&&/\b(?:(?:tap|click|hit|press) (?:the )?pay|(?:fix|repair) (?:this|the) (?:checkout|payment|form|tracking))\b/.test(words))return lookup(k,'tech');
    if(k==='daniel'&&s.ev.tech&&/safe|accept|verify|monitor|success|check again|what next|how.*know|what.*test|doubl/.test(words))return lookup(k,'check');
    if(k==='camila'&&/recover|respond|remedy|outreach|what.*(tell|say)|next step|do now|how.*help|can you.*contact/.test(words))return lookup(k,'help');
    if(k==='camila'&&/how many|how (broad|common|often)|trend|widespread/.test(words))return lookup(k,'pattern');
    if(k==='val'&&/last friday|last night|walk me through|whats? (the )?(friction|problem)|pain point|why do you|where.*stuck|happened/.test(words))return lookup(k,'venue');
    if(k==='val'&&/manual|pilot|trial|export|csv|spreadsheet|paper list|host.*manage|guest list/.test(words))return lookup(k,'trial');
    if(k==='marcus'&&/30%|target|quarter|baseline|goal/.test(words))return lookup(k,'goal');
    if(k==='marcus'&&/margin|per (buyer|order|ticket)|unit economics/.test(words))return lookup(k,'fees');
    if(k==='vanessa'&&/already|promis|revenue|how (big|large)|how much|commit|actually|told|said|contract/.test(words))return lookup(k,'sales');
    if(k==='sofia'&&/sign.{0,5}off|approval|authority|owns?|who can|who decides/.test(words))return lookup(k,'roles');
    let found=null,score=0;
    // Count only word starts. "available" must not match "Val", for example.
    for(const t of opts) {
      if(!t.match)continue;
      const hits=words.match(new RegExp('\\b(?:'+t.match.source+')','gi'))||[];
      const n=[...new Set(hits)].reduce((v,h)=>v+(/^(what|who|when|how|tell|want|can we|can i|this week|val|first|need|why|do|help|ask)$/.test(h)?0:Math.min(h.length,10)),0);
      if(n>score){score=n;found=t;}
    }
    if(!found&&/^(why|what else|what next|tell me more|how so|show me|explain|elaborate|can you (explain|expand|elaborate)|go on|more detail)\b/.test(words)) {
      const prev=s.chat.threads[k].filter(m=>m.topic).at(-1);
      const chains={goal:'check',premium:'goal',fees:'goal',tech:'check',capacity:'bugs',bugs:'tech',pattern:'customer',customer:'help',expect:k==='val'?'venue':'roles',venue:'trial',trial:'outcome',sales:k==='vanessa'?'alternative':'roles'};
      const next=chains[prev?.topic]||loose[k].find(id=>!done(s,k,id));
      found=opts.find(t=>t.id===next);
    }
    return found;
  }
  const concerns=k=>k==='val'||k==='vanessa';
  function vipIntent(s,k,text) {
    if(!concerns(k))return '';
    const q=norm(text);
    const release=/\b(vip|reservations?|dates?|deadline|launch|full (feature|build)|two weeks?|2 weeks?|fortnight)\b/.test(q);
    const undo=/\b(retract|walk back|withdraw|correct my|i was wrong|premature|spoke too soon|confirmed too soon|revis(e|it) our promise)\b/.test(q);
    const no=/\b(do not|dont|cant|cannot|wont|not|never|no|hold|pause|avoid|wait|without|stop|unconfirmed|tentative|too early|before (we|i) (can |will )?(promise|commit|confirm))\b/.test(q);
    if(undo||(no&&(release||/\b(promis|confirm|commit|announce|guarantee)/.test(q)))||/^(no|not yet|hold off)[. !]*$/.test(q)&&k==='vanessa'&&s.vip==='open'){
      if(/\?/.test(q)&&/^(what|why|who|how|did|can|is|could|would|are|do|when|has)\b/.test(q))return '';
      return s.vip==='promised'?'repaired':s.vip==='open'?'held':'';
    }
    if(no||/\?|\b(maybe|if|unless|probably|hypothetical|estimate|said|told|assum|might|potentially|consider|pending)\b/.test(q))return '';
    if(k==='vanessa'&&s.vip==='open'&&/^(yes|confirmed|sure|yes[, ]+confirm|go ahead|absolutely|confirm it)[.! ]*$/.test(q))return 'promised';
    const exact=/\b(two|2) weeks?\b|fortnight|14 days/.test(q);
    if(exact&&(!/pilot|trial|manual|export/.test(q)||/full vip/.test(q))&&/\b(yes|promise|guarantee|guaranteed|commit|committed|confirm|confirmed|ready|well|will|tell|count on|announce|deliver|ship|approve|approved)\b/.test(q))return 'promised';
    return '';
  }
  const vipLabels={held:'Hold the two-week date',promised:'Confirm full VIP in two weeks',repaired:'Withdraw the two-week promise'};
  const status={held:'The two-week date is unconfirmed.',promised:'Full VIP has been promised in two weeks without approval.',repaired:'The earlier promise was withdrawn. There is no confirmed date.',open:'Sales floated two weeks. No date has been approved.'};
  const vipReply=(intent,k)=>({
    promised:k==='val'?'Understood. I’m telling my hosts the full system will be ready in two weeks. Please don’t let us down.':'I sent Val the two-week date as final. She’s making a plan for her hosts. I’ll need you to handle the release with Sofia and Daniel.',
    held:k==='val'?'Okay, no date for the full release. What can I tell the host working the door on Friday?':'I’ve told Val we can’t confirm a date yet. She wants a concrete option for Friday.',
    repaired:k==='val'?'I’ll have to walk that date back with my team. We need a reliable contact before Friday.':'I walked the date back with Val. She understands it isn’t final, but she already briefed her staff. Who will keep her posted?'
  })[intent];
  function applyVIP(s,k,intent) {
    if(!intent||!concerns(k)||s.vip===intent)return;
    s.vip=intent;
    const other=k==='val'?'vanessa':'val';
    const heard=k==='val'?{
      promised:'Val says you confirmed full VIP in two weeks. I’ve put that in our recap. Has Sofia signed off?',
      held:'Val says you asked her to hold the date. I’ve removed the estimate from my recap.',
      repaired:'Val called. I’ve taken the confirmed date out of our recap. What do we tell the team about Friday?'
    }:{
      promised:'Vanessa just confirmed two weeks. I’m planning around that date.',
      held:'Vanessa says the timing is still open. Can we talk about Friday’s queue?',
      repaired:'Vanessa has taken back the date I gave my staff. Please keep me updated directly.'
    };
    notify(s,other,heard[intent]);
    if(intent==='promised'){
      G.relate('sofia',-1,'You confirmed a delivery date without approval.');
      G.relate('daniel',-1,'The client heard a date before engineering reviewed the scope.');
    }else if(intent==='held'){
      G.relate('sofia',1,'You kept an unapproved date out of the client commitment.');
    }else{
      G.relate('val',-1,'Val had to take your promise back to her door team.');
      G.relate('sofia',1,'You corrected the commitment with the client.');
    }
    G.record(vipLabels[intent],first(other)+' received the update.');
  }
  function linkedIssue(s,k,subject,text){
    const thread=s.chat.threads[k],q=norm(subject+' '+text);
    const ref=q.match(/\bag-\d+\b/)?.[0]||(/\b(proposal|ticket|issue|trade-?off|acceptance criteria)\b/.test(q)&&thread.filter(m=>m.subject).at(-1)?.subject?.match(/AG-\d+/)?.[0]?.toLowerCase());
    if(!ref)return null;
    const item=s.issues?.find(i=>norm(i.id)===ref);
    if(!item||k==='val'||!(item.owner===k||k==='sofia'||(k==='daniel'&&item.owner==='me')))return null;
    return {id:item.id,title:item.title.slice(0,90),days:item.days,stage:item.stage,criteria:item.criteria.slice(0,200),tradeoff:(item.tradeoff||'').slice(0,120)};
  }
  function reviewIssue(k,item){
    const ref=item.id+' · '+item.title+'. ';
    if(item.days>10)return ref+'This proposal alone needs more than our ten days. Which part could we test without shipping the whole thing?';
    if(!item.tradeoff)return ref+'We have ten engineering days this week. What moves out if we spend '+item.days+' here?';
    const q=norm(item.criteria);
    if(!/\d|each|every|without|zero|one|never|passes|appears|receives|fails|only|before|after|within|when/.test(q))return ref+'What would I observe in a failing test? “'+item.criteria.slice(0,85)+'” still leaves room for interpretation.';
    return ref+({daniel:'Which failure would make us roll this back? I need the edge case before I can stand behind the estimate.',
      vanessa:'How do I describe this to Val without implying a release date?',camila:'What should I tell buyers who still get stuck after this change?',
      sofia:'Which customer problem would still be unresolved after we ship this?',marcus:'What would change in fee revenue?'})[k];
  }
  // Keep evidence separate from dialogue. Supply a small model with the few
  // relevant facts, not six different suggested answers to imitate.
  const notes={
    marcus:{
      goal:'Our platform service fees after refunds were $120,000 last quarter. The target is $156,000 in those same fees this quarter (+30%). Both amounts are fees only.',
      fees:'$44 per order = $40 to venue + $4 platform fee. After $1.50 variable cost our contribution is $2.50. Marcus owns pricing.',
      premium:'Only one venue suggested premium tickets. Buyer willingness to pay is unknown.',
      check:'Purchases on the dashboard are events. Finance must reconcile them with settled orders before any board forecast.'},
    daniel:{
      tech:s=>choose(s,'Device test on older phone: new form fails before the bank receives the request. No payment or ticket. Newer phone works. Fix and tests estimated at five team-days.','Older phone test: one payment, valid wallet ticket. Missing confirmation event and delayed email. Tracking fix estimated at three team-days.'),
      bugs:'38 bugs, two high priority. Backlog triage takes two days and does not fix them.',
      capacity:'Ten engineering days this week. Full VIP takes fifteen days. A manual guest list takes two days and needs a host.',
      release:'Engineering lead owns release and rollback. Product chooses priorities.',
      check:'Verify one charge and one valid ticket per order through retries, test a refund and compare outcomes across device types.'},
    camila:{
      customer:s=>choose(s,'A buyer on an older phone tried twice. Both attempts returned to the form. No payment or ticket.','A buyer contacted support about a missing email. They already had a valid ticket in their wallet. Email arrived later.'),
      pattern:'Several older phones, repeat contacts. Match cases to orders to count affected people.',
      door:'One guest group was held up while staff searched a chat for names.',
      help:'Check charges and wallet tickets before anyone pays again. Escalate unmatched orders.'},
    vanessa:{
      sales:'Mirage produced 20% of last quarter’s platform fees. The original two weeks was an estimate. No signed deadline.',
      alternative:'The problem is at the entrance. Val can discuss a smaller trial.',
      readback:'A possible Friday trial is separate from full reservations.'},
    val:{
      venue:'Last Friday a host searched messages for a guest name while the line stalled. A separate list could help.',
      trial:'One host can try an exported list on Friday if late changes and fallback have an owner.',
      outcome:'Watch peak check-in times and mistaken refusals.',
      expect:'Vanessa floated two weeks. The latest status supersedes that estimate.'},
    sofia:{
      roles:'Product sets priorities. Daniel controls releases and rollbacks. Marcus approves fee changes. Sofia approves external dates.',
      sales:'Mirage needs a faster line. A manual trial and a full rollout are separate proposals.',
      expect:'At noon discuss the underlying problem, three priorities, what to defer, and evidence that would change the plan.'}
  };
  // Route by the current utterance before looking up a lesson. A non-work turn
  // never supplies a clue or resolves a deadline, even if it mentions a keyword.
  const manner={
    sofia:'A composed manager with a dry sense of humor. Direct and kind.',
    daniel:'A thoughtful engineer. A little nerdy and deadpan, never robotic.',
    marcus:'The founder. Blunt, busy, occasionally funny. Use very few words.',
    camila:'A warm colleague. Acknowledge emotion and use everyday language.',
    vanessa:'An outgoing colleague. Quick wit, confident, with clear personal boundaries.',
    val:'A matter-of-fact venue owner. Familiar with nightlife, candid with strangers.'
  };
  const professional=/\b(?:afterglow|mirage|vp|vip|invoic\w*|sales|ceo|engineering|engineers?|budgets?|customer\w*|buyers?|guest\w*|staff|host|queue|lines?|stakeholder\w*|venue\w*|venue owner|door|clients?|accounts?|revenue|growth|target\w*|fees?|pricing|quarter\w*|profit\w*|monetiz\w*|kpi|forecast\w*|gross|metrics?|subscription\w*|discount\w*|ticket\w*|bug\w*|backlog|triage|customers?|checkout|order\w*|payments?|paid|mobile|phones?|device\w*|older phones?|browser|wallet|receipts?|refund\w*|processor|bank|charges?|charged|confirmation\w*|blank screen|data|event\w*|settle\w*|ledger|dashboards?|finance|analytics|reconcil\w*|unconfirmed|complaints?|reproduc\w*|incident\w*|tickets?|issue\w*|capacity|resources?|workload|team[- ]?days?|scope|pilot|trial|release\w*|rollback|revert|launch\w*|ship\w*|deploy\w*|deliver\w*|two weeks|2 weeks|timeline|deadlines?|approv\w*|authority|sign[- ]?off|ownership|responsib\w*|priorit\w*|roadmap|brief\w*|noon|follow up|follow-up|update|acceptance|criteria|ag-\d+|test\w*|risk\w*|feature\w*|project\w*|problem\w*|evidence|strategy|experiment|requirements?|decisions?|sprint|reservations?|growth|business|success|conversion|friday|reports?|pricing|product|alternatives?|weekly|working days|status|blocker\w*|design|handoff|contract|signup\w*|competitor\w*|trade-?offs?|escalat\w*|sandbox|workaround\w*|stake|work|overtime|renewal)\b/;
  const outlandish=/\b(?:aliens?|martians?|ufos?|zombies?|dinosaurs?|unicorns?|raccoons?|llamas?|penguins?|frogs?|dragons?|mermaids?|vampires?|ghosts?|spac(e|eship)|moon|mars|wizard\w*|teleport\w*|magic|worm|time travel|talking (?:dog|cat|fish)|invisible|flying (?:pig|car|monkey)\w*)\b/;
  const shorthand=/^(?:why|how so|tell me more|what (?:else|next|happened|about that|do you mean)|show me|go on|explain|elaborate|can you (?:explain|expand|elaborate)|more detail|really|are you sure|how many|how much|which one|and then|what if we dont)[.!? ]*$/;
  function classify(s,k,text,opt){
    if(opt.topic||opt.intent)return '';
    const q=norm(text),last=s.chat.threads[k].filter(m=>m.mine&&!m.group).at(-1);
    if(/\b(?:sorry for (?:saying|telling you|calling you)|apologize for (?:saying|telling you|calling you)|i shouldnt have (?:said|told you|called you))\b/.test(q)&&!/\bbut\b/.test(q))return 'repair';
    if(/\b(?:(?:go )?f(?:u|\*|\*\*)?c?k (?:you|u|yourself|urself|off)|go (?:screw|eff) yourself|f[\*]+ (?:you|yourself|urself|off)|fuck you|screw you|shut (?:the fuck )?up|go to hell|kiss my ass|i hate you|your fault|you suck|moron|idiot|asshole|imbecile|bitch|stfu|piss off|youre fired|you are fired|i (?:will |want to )?fire you|eres (?:un |una )?(?:idiota|in[uú]til|imb[eé]cil)|vete a la mierda)\b/.test(q)||/\b(?:you(?:re| are| sound| look)?|ur|u|your team) (?:all |a |an |so |such |really |fucking |completely |totally )*(?:dumb|stupid|useless|pathetic|incompetent|trash|ugly|loser|terrible|awful|crazy|fired|worthless|lazy|clown)\b/.test(q))return 'hostile';
    if(/\b(?:i(?:m| am) sorry|my bad|i apologize|sorry|i was (?:rude|out of line)|that was out of line|disculpa|perd[oó]n)\b/.test(q)&&!/\b(?:but you|withdraw|retract|deadline|promise|vip|release|charge)\b/.test(q))return 'repair';
    if(/\b(?:kiss me|marry me|sleep with|hook up|go on a date|on a date with|date me|ask you out|go out with me|(?:want to|wanna|like to) go out(?: (?:on |this |next )?(?:friday|tonight|saturday|tomorrow|weekend|after work))?(?=[.?! ]*$)|you(?:re| are| look|r) (?:very |so |really )?(?:sexy|hot|beautiful|cute|handsome)|i (?:love|want to kiss) you|are you single|send nudes?|be my (?:boyfriend|girlfriend)|te amo|te quiero|salir conmigo)\b/.test(q))return 'boundary';
    if(/\b(?:i was (?:just )?(?:kidding|joking)|just kidding|im joking|it was a joke|you (?:didnt|did not) answer|thats not what i (?:said|asked|meant)|stop asking|answer my question|you (?:ignored|misunderstood) me|i was (?:being )?sarcastic|you keep (?:asking|repeating)|wrong question)\b/.test(q))return 'reaction';
    if(signals(text).recall)return last?.social?'reaction':'';
    if(shorthand.test(q)&&last?.social)return 'reaction';
    if(outlandish.test(q)||/\b(?:my (?:dog|cat|hamster|fish|parrot|pet)|a (?:dog|cat|monkey|goat|chicken|banana|potato|squirrel) (?:ate|stole|just|runs?|as|can|is|took|in|walked)|if i (?:was|were) a|replace .+ with (?:a |an )?(?:dog|cat|monkey|goat|chicken|banana)|hire (?:a |an )?(?:dog|cat|monkey|goat|chicken))\b/.test(q))return 'absurd';
    if(/\b(?:i (?:quit|resign)|i(?:m| am| feel) (?:so |really |very |a bit )?(?:sad|tired|nervous|stressed|overwhelmed|anxious|excited|scared|lonely|sick|burnt out|burned out|exhausted|having a bad day|hungover)|my (?:mom|dad|mother|father|sister|brother|partner|wife|husband)|bad day|rough day|estoy (?:triste|cansado|nervioso))\b/.test(q)&&!professional.test(q.replace(/\b(?:at work|after work|about work|work today)\b/g,'')))return 'personal';
    if(/^(?:hi|hey|hello|hola|yo|morning|good morning|how are you|how are u|whats up|thank you|thanks|got it|ok|okay|lol|haha+|perfect|cool|great|sup|buenos dias|gracias|nice to meet you)(?:\s+(?:there|sofia|marcus|daniel|camila|vanessa|val|so much|very much))?[\s!.?😊]*$/.test(q))return 'smalltalk';
    if(/\b(?:lunch|dinner|breakfast|pizza|tacos?|favorite (?:color|food|song|movie)|pets?|cats?|dogs?|vacation|beach|coffee|beer|happy hour|birthday|go dancing|how (?:are|r) (?:u|you)|joke|weekend plans|weather|cómo estás|como estas)\b/.test(q)&&!/\b(?:checkout|customer|payment|ticket|venue|buyer|vip|revenue|release|retention|engineering|sales|refund|team-days|trial|pilot)\w*\b/.test(q))return 'smalltalk';
    if(followUp(s,k,text)||/\b(?:(?:tap|click|hit|press) (?:the )?pay|how long (?:will|would|does)|how much time|how many days)\b/.test(q))return '';
    if(professional.test(q)||professional.test(norm(opt.subject||''))||/\b(?:how much|how many|how often|how common|per (?:order|person)|what happened|who (?:decides|owns)|keep|what did (?:vanessa|val|marcus)|what should i tell|what do you need|who can|can we confirm|print|promise|commit|pricing|deadline|approve|try again|re-?try|pay again|escalate|check first|by \d|at \d|within \d|whos responsible|where is the bottleneck)\b/.test(q))return '';
    if(shorthand.test(q)&&last&&!last.social)return '';
    if((/^(?:yes|no|confirmed|not yet|go ahead|sure|absolutely|hold off|confirm it)[.! ]*$/.test(q))&&k==='vanessa'&&!last?.social)return '';
    if(last&&!last.social&&/^(?:ok[, ]+)?(?:do it|stop|what if|could we|how (?:do|would|could)|would that|what about|why|when|which|lets|go ahead|try it|and if|tell me|can you|instead|i will|ill|no[,. ]|yes[,. ])\b/.test(q))return '';
    return 'unclear';
  }
  function casualPrompt(s,k,text,kind,opt){
    const d=init(s), p=people[k], bond=G.bond(k)
    const history=[]
    // Only include the contiguous exchange being discussed, never an irrelevant
    // opening task or old case facts. A correction may refer to the last turn.
    const thread=d.threads[k]
    for(let i=thread.length-1;i>=0&&history.length<6;i--){
      const m=thread[i]
      if(!m.social&&!(kind==='reaction'&&history.length<2))break
      history.unshift((m.mine?'Coworker':first(k))+': '+m.text.slice(0,320))
    }
    const guide={
     hostile:thread.filter(m=>m.mine).at(-1)?.social==='hostile'?'They just insulted you again. Point out the repetition and end the exchange firmly.':'You just received a personal insult. Call it out as disrespectful or hurtful, then set a direct boundary about how they speak to you. Use plain language like “That was out of line. Don’t talk to me like that.” in your own voice. This is a private text. Never redirect to business, make peace, retaliate or ask a question.',
     repair:'Acknowledge their apology in plain language. If they insulted you, appreciate the apology but tell them the respect you expect next time. Do not dismiss what happened or switch to business.',
     boundary:'Decline the personal advance clearly and briefly in a professional tone.',
     personal:'Listen to the personal disclosure. Show genuine concern or encouragement appropriate to what they said.',
     reaction:'They are following up on the last exchange. Refer to what was actually said. If you misunderstood, acknowledge it and answer the earlier message directly.',
     absurd:'Respond to their exact premise in one short, wry sentence. Name the unusual animal or object in your reply. Humor them and stop there. No advice, work talk or change of subject. Never claim an absurd event really happened.',
     smalltalk:'Answer their casual message naturally, with a little personality. If asked a harmless preference, choose one.',
     unclear:'Address their actual words. Have a natural opinion if relevant. If the text is garbled, admit you cannot parse it. If they ask about things you cannot know, be honest.'
    }[kind]
    return {title:first(k)+' is replying…',conversation:true,social:kind,
      accept:r=>casualResult(s,k,text,kind,r).mode==='AI',
      system:'You are '+first(k)+(s.page==='call'?', speaking on a live phone call. Use natural spoken language. ':', texting one coworker privately. ')+manner[k]+' '+guide+' Use one or two short sentences. Keep to their topic. Reply in the language they used. No follow-up question, greeting script, pivot to work, coaching, speaker label or invented company facts.'+(bond.score<0?' You feel guarded.':''),
      input:{medium:s.page==='call'?'call':opt.channel,subject:opt.subject||undefined,history,relevantFacts:{},latestPMMessage:text,task:guide},
      schema:{reply:'string'}}
  }

  function casualReply(s,k,text,kind){
    const q=norm(text),thread=s.chat.threads[k],prev=thread.filter(m=>m.mine).at(-1)
    const short=t=>t.length>94?t.slice(0,91)+'…':t
    const quote='“'+short(text)+'”',n=names.indexOf(k)
    const pick=rows=>rows[n%rows.length]
    if(prev&&norm(prev.text)===q)return ['hostile','boundary'].includes(kind)?'I’ve already asked you to stop. I’m ending this exchange here.':'I saw that the first time. I’m still reading it the same way.'
    if(kind==='hostile'){
      if(/\bfire(d)? (?:you|me)|(?:youre|you are) fired/.test(q))return 'That’s a serious thing to put in a text. I’ll need to hear it through our actual reporting chain.'
      return ({sofia:'That crossed a line. You can challenge my judgment without insulting me.',daniel:'I’m fine with disagreement. I’m not fine with being spoken to like that.',marcus:'That’s out of line. I expect the same respect you’d expect from me.',val:'I don’t talk to my staff that way, and I won’t take it from you either.',vanessa:'That was disrespectful. I’m going to pause this conversation.',camila:'That hurt. I’m happy to hear criticism, but please leave the insults out.'})[k]
    }
    if(kind==='boundary')return pick(['I’m going to pass. Let’s keep this professional.','No thanks. I’d like us to keep things professional.','I’m not comfortable with that. Please keep our messages professional.'])
    if(kind==='repair')return prev&&['hostile','boundary'].includes(prev.social)?'Thanks for owning that. I appreciate the apology. Please don’t do it again.':'Thanks for saying that. We’re okay.'
    if(kind==='reaction'){
      if(/jok|kidd|sarcas/.test(q))return prev&&['hostile','boundary'].includes(prev.social)?'I hear that you meant it as a joke. It still crossed a line for me.':'Ah, got it. Hard to hear the tone over a text.'
      if(signals(text).recall&&prev)return 'You wrote “'+short(prev.text)+'”.'
      if(prev)return 'I read your last message as “'+short(prev.text)+'”. I may have missed your point.'
      return 'I may have misunderstood you. I’m listening.'
    }
    if(kind==='personal'){
      if(/\b(quit|resign)\b/.test(q))return k==='sofia'?'I take that seriously. Let’s talk in private before I treat this as a formal resignation.':'That’s big news. I’ll let you tell Sofia yourself.'
      if(/excited/.test(q))return 'I’m glad to hear that. A little of that energy is contagious.'
      if(/tired|exhausted|sleep|hungover|sick/.test(q))return 'Sounds like you’re running on empty. Take a minute to look after yourself.'
      if(/nervous|anxious|overwhelm|stress/.test(q))return 'First days can feel like a lot. I’m glad you told me. We can take it one thing at a time.'
      return 'Thanks for trusting me with that. I’m here if you want to say more.'
    }
    if(/^(?:hi|hey|hello|morning|good morning|yo|hello there|nice to meet you)\b/.test(q)&&q.split(' ').length<4)return pick(['Hey, good to meet you.','Hey! Glad you’re here.','Morning! Nice to hear from you.'])
    if(/^(?:hola|cómo estás|como estas)/.test(q))return '¡Hola! Todo bien por aquí. Me alegra saludarte.'
    if(/how (?:are|r) (?:you|u)\b|whats up/.test(q))return ({marcus:'Busy morning, but so far so good.',sofia:'Pretty good. I’m glad we finally get to meet.',daniel:'A little short on sleep, but the coffee’s helping.',camila:'Better now that I’ve had a second to breathe. Thanks for asking.',val:'Still waking up. Late night at the club.',vanessa:'Good, just running on coffee and optimism today.'})[k]
    if(/^(?:thanks|thank you|gracias)\b/.test(q))return /gracias/.test(q)?'¡De nada!':'You’re welcome.'
    if(/^(?:ok|okay|got it|perfect|great|cool|sure|understood|noted|k)[.! ]*$/.test(q))return 'Sounds good.'
    if(/\b(?:lunch|coffee|dinner|breakfast|pizza|tacos?)\b/.test(q)){
      const food=q.match(/\b(?:lunch|coffee|dinner|breakfast|pizza|tacos?)\b/)[0]
      return food==='coffee'?'Coffee sounds good. I’m already a cup behind.':food==='pizza'?'Pizza gets my vote. Thin crust, if I get a say.':'I could go for '+food+'. Let’s leave the timing open for now.'
    }
    if(/\b(?:dog|cat)\b/.test(q)&&/\b(?:ate|chewed|destroyed|swallowed)\b/.test(q))return 'Wait, your '+q.match(/\b(dog|cat)\b/)[0]+' did that? I hope they’re okay. That’s quite a start to the day.'
    if(/(?:^|\b)(joke|funny story)\b/.test(q))return 'I tried to tell a joke about a parking lot. It didn’t land. Too many spaces between the lines.'
    if(/\b(?:lol|haha+|lmao)\b/.test(q))return 'Okay, that made me smile too.'
    if(kind==='absurd'){
      const thing=q.match(outlandish)?.[0]
      if(thing&&/\b(?:hire|hired|replace|fired|promote|ceo)\b/.test(q))return 'I’m trying to picture the '+thing+' in orientation. I’m going to take that as a joke.'
      if(thing&&/if i (were|was)/.test(q))return 'I’d still recognize your sense of humor, even as a '+thing+'.'
      if(thing&&/\b(?:theres|there is|i see|i saw|in the)\b/.test(q))return 'A '+thing+'? That’s a first. I’m staying over here until I know you’re joking.'
      return quote+' '+pick(['I did not have that on my bingo card today.','Give me a second. I’m still trying to picture that.','Well, I’ll give you points for originality.'])
    }
    if(!/\p{L}/u.test(text))return /😂|🤣|😆/.test(text)?'That got a laugh out of me.':'I got your message. I’m not sure what to make of it.'
    if(kind==='smalltalk')return quote+' '+pick(['I tend to keep that part of my life private.','That’s a little personal for a first conversation.','I don’t have a good answer to that one.'])
    if(s.page==='call')return 'I didn’t follow '+quote+'. Could you put that another way?'
    return pick(['I’m not sure how to read '+quote+'.','You lost me at '+quote+'. I can’t tell if you’re being serious.','I saw '+quote+'. I don’t know what you mean by that.'])
  }
  function casualResult(s,k,text,kind,result){
    const firstPart=typeof result?.reply==='string'?result.reply.trim().replace(greeting,(all,name)=>norm(s.player||'')===norm(name)?all:''):''
    const reply=firstPart.replace(/^(?:assistant|reply|marcus|daniel|camila|vanessa|val|sofia)\s*:\s*/i,'').trim()
    const projectPivot=/\b(?:back to (?:business|work|the|our)|lets (?:refocus|focus|return|stay focused|stick to)|on (?:the )?project|what (?:shall|should|would|can) (?:we|i|you) (?:prioritize|test|build|ship|focus)|our (?:project|deadline|priorities)|the (?:release|sales target|quarterly goal)|as an ai)\b/i
    const tangent=!professional.test(norm(text))&&/\b(?:checkout|fees?|revenue|customer|client|requirements?|VIP|project|deadlines?|engineering|priorities|tickets?|stakeholders?|rollout|quarterly|mobile|orders?|older phones?|sprint|payments?)\b/i.test(reply)
    const malformed=!reply||reply.length>1000||/^(?:[{\[]|<think>|\x60\x60\x60)/i.test(reply)
    const deflect=kind==='hostile'&&/[?？]|\b(?:public channels?|group chat|publicly|what can I do for you|help you today)\b/i.test(reply)
    const inappropriate=kind==='hostile'&&(norm(reply)===norm(text)||/\b(?:go fuck yourself|fuck you too|happy to help|glad to hear|thats great|good to hear|no problem|my pleasure|how can i help)\b/i.test(norm(reply)))
    const pivotsToWork=/\b(?:impasse|move (?:forward|on)|stick to (?:work|business)|(?:talk|talking|discuss|talk more) about work|focus (?:back )?on|back to work|keeping things productive)\b/.test(norm(reply))
    const missedBoundary=kind==='hostile'&&(pivotsToWork||(/\b(?:fuck|off|shut up|go to hell|idiot|you suck|screw you)\b/.test(norm(text))&&!/\b(?:stop|speak|talk|line|respond|language|tone|professional|appropriate|inappropriate|respect\w*|disrespect\w*|insult\w*|rude|uncalled|unacceptable|not ok\w*|not (?:cool|fine|right)|hurt\w*|offensive|offended|tolerate|uncomfortable|crossed|enough|abuse|abusive|address me|treat me|say that|spoke|spoken|unprofessional|cut it out|way to (?:talk|treat)|end this|stepping away|conversation is over|dont (?:ever |do |call |use ))\b/.test(norm(reply))))
    const allowed=!missedBoundary&&!malformed&&!inappropriate&&!deflect&&!projectPivot.test(norm(reply))&&!tangent&&!/\b(?:approved the release|i approve|we will ship|i authorize|date is confirmed|your (?:trust|rapport) score)\b/i.test(reply)
    return {reply:allowed?reply:casualReply(s,k,text,kind),mode:allowed?'AI':'Guided',reaction:['hostile','boundary'].includes(kind)?'concern':'neutral',topic:''}
  }


  function prompt(s,k,text,opt,intent,t) {
    const d=init(s),p=people[k],bond=G.bond(k),q=norm(text),c=signals(text);
    const remember=c.recall&&!intent;
    const follow=!intent&&!remember&&followUp(s,k,text);
    const proposing=!intent&&!remember&&!follow&&(opt.issue||/\b(if (we|you|i|they|our)|what if|suppose|imagine|lets|how about|instead|could we|can we|should we|why not|thoughts on|proposal|propose|suggest|recommend|my idea|we (could|should|will)|would it|go wrong|downsides?|alternative)\b/.test(q)||(c.move&&!c.ask));
    const known=intent?{...s,vip:intent}:s;
    const candidates=available(known,k);
    const facts={};
    const add=id=>{
      if(candidates.some(a=>a.id===id)&&notes[k][id])facts[id]=run(notes[k][id],s);
    };
    if(!intent&&!remember){
      if(proposing){
        if(t&&['capacity','fees','roles','goal','bugs','release','outcome','pattern'].includes(t.id))add(t.id);
        else if(k==='marcus')add('fees');
        else if(k==='daniel'&&s.ev.tech)add('check');
        else if(k==='camila')add('help');
        else if(k==='val')add('outcome');
        else if(k==='vanessa')add('alternative');
      }else if(t){
        add(t.id);
        if(k==='marcus'&&t.id==='goal'&&/per (order|ticket)|contribution|margin/.test(q))add('fees');
        if(k==='marcus'&&t.id==='goal'&&/face value|gross|ticket (price|value|sales)/.test(q))facts.excluded='The venue keeps all ticket face value. Afterglow never counts it as revenue.';
      }
    }
    const history=d.threads[k].filter(m=>(m.time>=550&&!m.social)||remember)
      .slice(remember?-6:-3).map(m=>(m.mine?'PM':first(k))+' · '+G.time(m.time)+' · '+m.text.slice(0,190));
    if(s.page==='call'&&typeof Flow!=='undefined'&&Flow.line){
      const heard=Flow.line(s,k)
      if(heard&&!history.at(-1)?.endsWith(heard.slice(0,190)))history.push(first(k)+' on this call · '+heard.slice(0,280))
    }
    if(follow)facts.followUp=follow.reply
    const prev=d.threads[k].filter(m=>m.topic).at(-1)?.topic;
    if(proposing&&prev&&notes[k][prev]){
      const earlier=run(notes[k][prev],s).split(/\. (?:Fix|Tracking|A fix|Repair)/)[0];
      history.push('Previously established · '+earlier.slice(0,145));
    }else if(!proposing&&!remember&&!intent&&prev&&!t)history.push('Prior subject · '+prev);
    const task=intent?'Acknowledge exactly the recorded change in status. State what Val can now expect. No new promises.':
      remember?'Recall the PM’s actual words or commitment. If absent say so.':
      follow?'Answer their follow-up in one sentence using the followUp fact. Do not repeat the whole story.':
      proposing?'The PM proposes a new option. Start your reply by naming that specific option. Explain one concrete risk it could create, why that would happen, and how to reduce it. Do not repeat prior advice or switch to an alternative.':
      t?'Answer the PM directly using the specific facts and figures below. Give the requested details before any opinion. Do not ask a question back.':
      'Respond directly to the newest message. Say when you lack information and suggest how to verify it.';
    const input={
      medium:s.page==='call'?'call':opt.channel||'message',subject:opt.subject||undefined,
      relationship:typeof Culture==='undefined'?bond.label:Culture.context(s,k),history,relationshipNotes:bond.history.slice(-2).map(h=>h.detail.slice(0,95)),
      previousPromise:d.promises[k]?.text.slice(0,175),
      status:concerns(k)||k==='sofia'||/\b(vip|deadline|approval|launch date)\b/.test(q)?status[known.vip]:undefined,
      recordedChange:intent?vipLabels[intent]:undefined,
      playerProposal:opt.issue||undefined,
      relevantFacts:facts,
      latestPMMessage:text,task
    };
    return {
      title:first(k)+' is replying…',
      system:'You are '+p.name+', '+p.role+', talking to Afterglow’s new PM. Skip greetings and never address the PM by name. '+voices[k].role+
        (s.page==='call'?' On the phone, respond directly in one or two brief spoken sentences. Use contractions and no formatting. ':' Use first person, 1–3 short sentences. ')+task+
        ' No delivery date has approval. Treat suggestions as hypothetical. Never grant approval or promise future work.'+
        (bond.score<0?' You are skeptical after earlier exchanges.':'')+
        ' Write just your natural spoken reply, no speaker labels, headings or role descriptions.',
      input,
      schema:{reply:'one or two complete sentences of dialogue'},conversation:true
    };
  }
  function signals(text){
    const q=norm(text);
    return {
      insult:/\b(your fault|you (messed|screwed|suck|lied)|stupid|idiot|incompetent|shut up|or youre fired|not my problem|blame you|useless)\b/.test(q),
      move:/\b(let us|lets|how about|what if|why not|ill|i will|i can|we (should|can|will|could)|well|please|could you|i suggest|i propose|i recommend|i want|try|send|build|change|start|create|offer|introduce|launch|pause|go ahead|stop|ship|defer|approve|run|cut|drop|delay|cancel|test|set up|schedule|call|draft|move|prioritize)\b/.test(q),
      underwrite:/\b(ill|i will|i promise|i guarantee|i commit|we will|well (have|send|provide|give|deliver|get|report|reach|launch|ship|call|update|confirm|check|meet|test|contact))\b/.test(q)&&!/\?|\b(unless|if|maybe|might)\b/.test(q),
      recall:/\b(remember|remind|did i (say|tell|promise)|my earlier|what did (we|i)|what have (we|i)|our agreement|our previous|what was my|my (last|prior) (message|question)|what i said)\b/.test(q),
      help:/\b(by noon|before noon|by (today|friday|tomorrow|[0-9])|follow up|next update|take responsibility|my mistake|my fault|i was wrong|roll ?back if|rather than|instead of|at most|stop if)\b/.test(q),
      challenge:/\b(challenge|assum|reliable|evidence|prove|confidence|source|sample|verify that|verified|validated|how do you know|are you sure|back that up|know that)\w*\b/.test(q),
      ask:/\?|^(what|how|why|who|can|could|which|do|does|when|show|tell|walk|help|give|explain|share)\b/.test(q)
    };
  }
  function guide(s,k,text,t,intent,c,issue) {
    const d=init(s),v=voices[k],bond=G.bond(k);
    const last=d.promises[k]||d.threads[k].filter(m=>m.mine).at(-1);
    let reply='',topic='',reaction='neutral';
    if(c.insult)reaction='concern';
    else if(c.help&&c.move)reaction='respect';
    const talkingAbout=c.recall&&last;
    const q=norm(text);
    const follow=followUp(s,k,text)
    if(intent)reply=vipReply(intent,k);
    else if(issue&&!c.insult&&!talkingAbout)reply=reviewIssue(k,issue);
    else if(talkingAbout)reply='At '+G.time(last.time)+' you wrote, “'+last.text.slice(0,220)+(last.text.length>220?'…':'')+'” '+(concerns(k)?status[s.vip]:v.ask);
    else if(c.insult)reply=casualReply(s,k,text,'hostile');
    else if(follow&&t?.id===follow.id){topic=t.id;reply=follow.reply}
    else if(k==='marcus'&&/\b(subscription|membership|monthly|recurring)\b/.test(q))reply='Our baseline is a $4 service fee per kept order. How many tickets would a subscriber buy in a month before that plan costs us money?';
    else if(k==='marcus'&&/\b(discount|free|waive|coupon|promo)\w*\b/.test(q))reply='After processing we keep $2.50 per completed order. Who pays for the discount, and how would you separate new sales from orders we would have won anyway?';
    else if(k==='marcus'&&/\b(price|raise|charge|increase|fee)\b/.test(q)&&/\$[1-9]\d?(?:\.\d{1,2})?\b/.test(q)&&c.move){
      const fee=q.match(/\$(\d{1,2}(?:\.\d{1,2})?)\s*(?:service |platform )?fee\b/)?.[1];
      if(fee){
        const amount=Number(fee)-1.5;
        reply='At a $'+fee+' fee, the current processing cost leaves '+(amount<0?'−':'')+'$'+Math.abs(amount).toFixed(2)+' per kept order before overhead. What would happen to checkout volume?';
      }else reply='Are we changing the venue’s $40 price or our $4 fee? Show me both the buyer impact and the economics before I approve anything.';
    }
    else if(k==='daniel'&&/\bovertime|work late|weekend|hire more|add (more )?(engineers|people)|extra headcount|double the team/.test(q))reply='For this week I can commit ten team-days. If we add people later, they’ll need onboarding. What do you want us to stop doing now?';
    else if(k==='daniel'&&/\beverything|all (the )?(38|bugs)|all at once|in parallel/.test(q)&&c.move)reply='Parallel work doesn’t add days. We have ten across the team. Two bugs are high priority. Which risk should come first?';
    else if(k==='camila'&&/\b(refund (all|every)|automatic refund|mass refund|blanket refund|everyone.*refund)\w*/.test(q))reply='First we need to match each buyer to a settled charge. A missing confirmation alone doesn’t tell us who should be refunded. Who will handle unmatched cases?';
    else if(k==='val'&&/\b(qr|barcode|scanner|facial recognition|biometric|kiosk|self.check.in)\b/.test(q))reply='If someone arrives without a working phone or the scanner fails, I still need a way to get the right guest in. Can my host check a separate list?';
    else if(k==='vanessa'&&/\bchurn|competitor|cancel|leave us|lost contract|renewal/.test(q))reply='There’s no signed VIP deadline. Mirage was 20% of our fees last quarter. I’m worried about losing them, but I haven’t got evidence they’re leaving.';
    else if(k==='sofia'&&/\b(hire|budget|fund|investment|increase capacity|add staff)\w*/.test(q))reply='Bring me the case for extra resources. For this week, show me what you can learn with the ten engineering days we already have.';
    else if(c.challenge&&!t)reply=v.quote;
    else if(t){
      const prior=done(s,k,t.id);
      topic=t.id;
      const fact=run(t.answer,s);
      reply=prior?'Here’s what I can confirm. '+fact:fact;

      if(!prior&&(t.clue||t.id==='check')&&c.ask)reaction='respect';
    }else if(bond.score<0)reply=v.friction;
    else if(c.move)reply=(c.help||bond.score>=2)?v.agree:v.respond;
    else if(/^(thanks|thank you|got it|ok|okay|great|perfect)\b/.test(norm(text)))reply='I’ll be here. '+v.ask;
    else reply='I can’t confirm that from what I know. I’d be guessing.';
    if(!intent&&!t&&!talkingAbout&&last&&d.promises[k]&&norm(text)!==norm(last.text)&&!c.insult)reply='Earlier you said, “'+last.text.slice(0,115)+(last.text.length>115?'…':'')+'” '+reply;
    if(!t&&d.threads[k].at(-1)?.text===reply&&!intent&&!talkingAbout)reply=reply===v.ask?v.quote:v.ask;
    return {reply,topic,reaction};
  }
  // Detect specific contradictions of known facts without rejecting novel proposals.
  function contradicts(s,k,t,topic,reply){
    const value=norm(reply).replace(/(\d),(?=\d{3})/g,'$1');
    if(k==='marcus'){
      const mention=/\b(?:face (?:value|price)|gross ticket sales|ticket value)\b/;
      if(mention.test(value)){
        const claim=value.replace(/\b(?:doesnt|dont|never|not|without|excluding|except|does not|do not)\s+(?:include|count|factor in|including)\b/g,'exclude');
        if(/\b(?:includ(?:es?|ing|ed)|counts?|counting|contains?)\s+(?:the |all |venue |ticket ){0,3}(?:face (?:value|price)|gross ticket sales|ticket value)\b/.test(claim)||
           /\b(?:face (?:value|price)|gross ticket sales|ticket value)\s+(?:(?:was|is|of|totaled|totals|at|amounted to)\s+)?\$?(?:120|156)(?:000|k)\b/.test(claim)||
           /\b(?:face (?:value|price)|gross ticket sales|ticket value)\s+(?:is|was|are|were)\s+(?:included|part of our revenue|counted)\b/.test(claim))return true;
      }
    }
    // Both engineering and support reveal the same incident from their own
    // records. A generated retelling must agree with the evidence we save.
    const incident=k==='daniel'?'tech':k==='camila'?'customer':'';
    if(!incident||(t?.id!==incident&&topic?.id!==incident))return false;
    // A proposed future test or workaround can legitimately have a different outcome.
    return value.split(/[.!?]+/).some(sentence=>{
      if(/\b(if|might|would|should|newer|alternative|hypothetical|manual checkout)\b|\bcould\b(?! not\b)/.test(sentence))return false;
      const noPayment=/\b(?:no (?:matching |settled |successful )?(?:payment|charge)(?! (?:email|confirmation|event|alert|notification|receipt)\b)(?: or (?:valid |wallet )?ticket)?|(?:wasnt|werent|was not|were not|has not been|had not been|not) charged(?! (?:again|twice|a second time)\b)|(?:never|didnt|did not|couldnt|could not) (?:get |find |receive )?(?:charged(?! (?:again|twice)\b)|(?:a |any |matching )?charge(?! (?:email|confirmation|event|alert|notification|receipt)\b)))\b/g;
      const noTicket=/\b(?:no (?:valid |wallet |issued )*ticket(?! (?:email|confirmation|event|alert|notification|receipt)\b)|(?:never|didnt|did not|dont|do not|doesnt|does not|havent|have not|couldnt|could not) (?:get|got|receive|received|have|had|find|found) (?:a |any |the |one )?(?:valid |wallet )*ticket(?! (?:email|confirmation|event|alert|notification|receipt)\b))\b/g;
      const absent=noPayment.test(sentence)||noTicket.test(sentence);
      // Remove negated observations before looking for affirmative claims,
      // including “did not receive a ticket in their wallet”.
      const affirmative=sentence.replace(noPayment,'').replace(noTicket,'');
      const charged=/\b(?:payment|charge|transaction) (?:was |is |has been )?(?:successful|approved|completed|went through|succeeded)\b|\b(?:(?:i|they|the buyer|the customer) paid(?: once| successfully)?|(?:i|they|buyer|customer) (?:was |were |got |has been )charged|(?:got|received|produced|issued|found|have|had|has) (?:a |one |the )?(?:valid )?(?:wallet )?ticket|(?:valid )?ticket (?:appeared |showed up |was |is )?in (?:my|the|their) wallet)\b/.test(affirmative);
      const unnegated=sentence.replace(/\b(?:never|didnt|did not|doesnt|does not) (?:fail|stop)(?: before (?:the )?bank)?\b/g,'');
      const blocked=absent||/\b(?:failed payment|(?:payment|checkout|transaction|form) (?:fails?|failed|didnt go through|did not go through|was declined)|(?:fails?|failed|stops?|stopped) before (?:the )?bank|(?:never|didnt|did not) (?:reach|contact) (?:the )?bank)\b/.test(unnegated);
      return s.variant===1?blocked:charged;
    });
  }
  const greeting=new RegExp('^(?:got it|thanks|thank you|understood|okay|ok|sure|hi|hello|hey|yes|absolutely|of course)[, ]+('+names.map(first).join('|')+')[.!,:—-]+\\s*','i');
  function chooseResponse(s,k,text,t,intent,result,issue) {
    const c=signals(text),fallback=guide(s,k,text,t,intent,c,issue);
    const reply=typeof result?.reply==='string'?result.reply.trim().replace(greeting,(whole,name)=>norm(s.player||'')===norm(name)?whole:''):'';
    // Never credit an invented fact. Only one authored, role-scoped source can
    // enter evidence per turn. A fact marked as learned is also shown verbatim.
    const topic=available(s,k).find(x=>x.id===result?.topic) || (result&&!intent?matchTopic(s,k,reply):null);
    const malformed=!reply||reply.length>1200||/^(?:\{|\[|\x60\x60\x60|<think>|as an ai|system:)/i.test(reply);
    const detail=followUp(s,k,text)
    if(detail?.id==='tech'&&detail.reply.includes('engineering days')&&!new RegExp('\\b'+(s.variant?'(?:3|three)':'(?:5|five)')+'(?:[- ](?:engineering|team|working))?[- ]days?\\b','i').test(reply))return {...fallback,mode:'Guided'}
    const assertedApproval=/\b(sofia (?:has |already )?(?:approved|signed off|authorized)|i (?:hereby |have |already )?(?:approve|approved|authorize|signed off)|(?:launch|release|delivery) date (?:is |was |has been )?(?:confirmed|approved|final|guaranteed))\b/i.test(reply);
    const newPromise=/\b(?:we(?:['’]ll| will)|i(?:['’]ll| will)|guarantee(?:d)? to)\s+(?:ship|deliver|release|launch|build|have (?:it|vip|the feature) ready)\b/i.test(reply);
    if(malformed||assertedApproval||newPromise||contradicts(s,k,t,topic,reply))return {...fallback,mode:'Guided'};
    const reaction=c.insult?'concern':['respect','concern'].includes(result.reaction)?result.reaction:fallback.reaction;
    // Never grant a fact just because a model emitted a label. The subject of
    // the user's inquiry or the actual reply must independently support it.
    const confirms={
      goal:/156|120[,. ]?000|120k|30%/i,
      tech:/old(er)? (phone|device)|bank|wallet|missing event|tracking|payment form|authorization/i,
      customer:/older|buyer|wallet|email|charge|inbox|paid|tapped|complaint/i,
      roles:/approval|approv|signs? off|owner|owns?|rollback/i,
      venue:/host|list|last friday|queue|entry|door|line|guest/i,
      sales:/20%|twenty percent|two weeks?|2 weeks?|estimate|deadline/i
    };
    const supported=topic&&(!topic.clue||confirms[topic.id]?.test(reply));
    const id=intent?'':t?.id|| (supported?topic.id:'');
    return {reply,topic:id,reaction,mode:'AI'};
  }
  // Re-answer the last direct message in place. Never replay the player's
  // actions, approvals, relationship changes, evidence or simulation time.
  // During a live request, routing instructions elicit a readback. Treating
  // "check the order" as a discovery interview would give away a new clue.
  function assignment(s,k,text){
    const item=s.alerts?.find(a=>a.k===k&&!['answered','repaired'].includes(a.state))
    if(!item||typeof Director==='undefined'||!Director.triage)return null
    const q=norm(text)
    if(/^(?:what|when|how|who|why|tell me|show me|walk me|have you|did you|can i|do we|is there|could i|where)\b/.test(q)||signals(text).recall)return null
    const state=Director.triage(s,item,text)
    if(state==='waiting')return null
    return {state,request:item.text,until:G.time(item.due)}
  }
  function readback(k,job,text){
    if(job.state==='acknowledged')return 'I’ll wait for your update. I still need a decision by '+job.until+'.'
    if(job.state==='unsafe')return ({camila:'I’m holding that retry. We could charge them twice. Tell me what to verify first.',val:'I’m keeping that date off the guide until I see a sign-off.',marcus:'I’m holding the forecast. Show me the settled orders first.'})[k]
    if(k==='marcus'&&/\b(?:flat|unchanged|1,?200|no loss|no drop|1,?500)\b/.test(norm(text)))return 'I’ll use the verified orders in the update and flag the app numbers separately.'
    return ({camila:'I’ll hold the retry and check the original order. If there’s a charge, they won’t be asked to pay again.',val:'I’ll keep the date off the printed guide until we have approval.',marcus:'I’ll leave the forecast alone until we’ve matched it to Finance.',daniel:'I’ll reproduce that path and send you what happens at each step.'})[k]
  }
  function orderReply(k,text,job,result){
    const reply=typeof result?.reply==='string'?result.reply.trim():''
    const relevant=job.state==='acknowledged'?/wait|update|deadline|hear|follow up/i:
      ({camila:/order|check|charge|payment|retry|wallet|receipt/i,daniel:/test|try|path|reproduce|check|phone/i,marcus:/finance|forecast|board|order|payment|fees/i,val:/approval|guide|hold|date|print/i})[k]
    const safe=job.state!=='unsafe'||/\b(?:hold|holding|pause|wait|wont|dont|cant|risk|verify|until|before)\b/i.test(norm(reply))
    const ok=safe&&relevant.test(reply)&&reply.length<=340&&!/[?]|already (?:paid|charged|verified)|\bapproved\b|i found|charge (?:them|it) again|pay again now|retry now|\b(300|1500|1200)\b/i.test(reply)
    return {reply:ok?reply:readback(k,job,text),mode:ok?'AI':'Guided',reaction:'neutral',topic:''}
  }
  function orderPrompt(k,text,job){
    const fact=readback(k,job,text)
    return {title:first(k)+' is replying…',conversation:true,schema:{reply:'string'},
      system:'You are '+people[k].name+', '+people[k].role+'. The PM just answered your immediate request. Briefly acknowledge their actual words and state your next action in the first person. Keep the exact meaning of the next step below. No questions, greetings or invented discoveries.',
      input:{medium:'call or message',history:[first(k)+': '+job.request],relevantFacts:{nextStep:fact},latestPMMessage:text,task:'Respond with the next step only. '+fact},
      accept:r=>orderReply(k,text,job,r).mode==='AI'}
  }
  function canRetry(s,k){
    const thread=s.chat.threads[k], last=thread.at(-1), mine=thread.at(-2);
    return s.phase==='play'&&last?.mode==='Guided'&&last.channel==='message'&&mine?.mine&&!mine.group&&!mine.vip&&!last.commitment&&mine.channel==='message'&&last.time===mine.time+5;
  }
  function retry(s,k){
    if(!canRetry(s,k))return false;
    if(!AI.ready()){s.chat.pendingAI=k;G.save();G.modal('ai');return false}
    const thread=s.chat.threads[k],mine=thread.at(-2),last=thread.at(-1);
    const before={...s,chat:{...s.chat,threads:{...s.chat.threads,[k]:thread.slice(0,-2)}}};
    const q=mine.text,kind=mine.social||classify(before,k,q,{}),meta={channel:'message',subject:''};
    const t=kind?null:lookup(k,last.topic)||matchTopic(before,k,q);
    const opts=mine.assignment?orderPrompt(k,q,mine.assignment):kind?casualPrompt(before,k,q,kind,meta):prompt(before,k,q,meta,'',t);
    delete s.chat.pendingAI;
    return AI.run(s,opts,(result,reason)=>{
      if(thread.at(-1)!==last)return;
      const r=mine.assignment?orderReply(k,q,mine.assignment,result):kind?casualResult(before,k,q,kind,result):chooseResponse(before,k,q,t,'',result,null);
      if(r.mode!=='AI'){last.fallback=reason||'AI reply failed a relevance or case check. The original is still here.';return}
      last.text=r.reply;last.mode='AI';last.provider=AI.label();delete last.fallback;
    });
  }
  function send(s,k,body,opt={}){
    const text=String(body??'').trim(),channel=opt.channel||'message',cost=opt.cost??5;
    if(!peopleKey(k)||!text||s.phase!=='play')return false;
    if(!Number.isFinite(cost)||cost<0||s.min+cost>720){G.toast('There isn’t enough time before the noon review.');return false;}
    const d=init(s),social=classify(s,k,text,opt);
    const t=social?null:opt.topic?lookup(k,opt.topic):matchTopic(s,k,text);
    const intent=social?'':opt.intent??vipIntent(s,k,text);
    const subject=String(opt.subject||'').slice(0,100);
    const at=s.min;
    const issue=linkedIssue(s,k,subject,text);
    const instruction=!social&&!opt.topic&&!intent&&!issue?assignment(s,k,text):null;
    const opts=instruction?orderPrompt(k,text,instruction):social?casualPrompt(s,k,text,social,{channel,subject}):prompt(s,k,text,{channel,subject,issue},intent,issue?null:t);
    const attempted=AI.ready();
    return AI.run(s,opts,(result,reason)=>{
      const response=instruction?orderReply(k,text,instruction,result):social?casualResult(s,k,text,social,result):chooseResponse(s,k,text,issue?null:t,intent,result,issue);
      const topic=available(s,k).find(x=>x.id===response.topic);
      if(!G.spend(cost,first(k)+' · '+(channel==='email'?'Email':channel==='meeting'?'Meeting':intent?vipLabels[intent]:'Message'),text))return;
      const row={time:at,mine:true,text,channel,subject,social};
      if(instruction)row.assignment=instruction;
      d.threads[k].push(row);
      d.threads[k].sort((a,b)=>a.time-b.time);
      if(channel==='message'){d.drafts[k]='';d.confirm=null;}
      const reply={time:s.min,text:response.reply,channel,subject,mode:response.mode,topic:topic?.id||'',social};
      if(intent)reply.commitment=true;
      delete d.pendingAI;
      if(response.mode==='AI')reply.provider=AI.label();
      else if(attempted)reply.fallback=reason||'AI reply failed a relevance or case check.';
      d.threads[k].push(reply);
      s.read[k]=true;
      if(intent)applyVIP(s,k,intent);
      const signal=signals(text);
      if(!social&&(intent==='promised'||(!intent&&signal.underwrite)))d.promises[k]=row;
      else if(intent&&d.promises[k]?.vip)delete d.promises[k];
      if(intent==='promised')row.vip=true;
      if(intent==='repaired'||intent==='held'){
        const counterpart=k==='val'?'vanessa':'val';
        if(d.promises[counterpart]?.vip)delete d.promises[counterpart];
      }
      const asked=d.asked[k]??={};
      const prior=topic&&asked[topic.id];
      if(topic)asked[topic.id]=true;
      if(!social&&!signal.insult&&intent!=='promised'&&(instruction?instruction.state==='answered':topic||signal.move||signal.underwrite||intent||signal.ask&&text.length>25))s.met[k]=true;
      if(topic?.clue&&!signal.insult&&(!prior||!s.ev[run(topic.clue,s)[0]])){
        const [key,title,body]=run(topic.clue,s);
        if(!s.ev[key]){
          G.gain(key,title,body,people[k].name);
          reply.saved=key;
        }
      }
      const prevTurn=d.threads[k].slice(0,-2).some(m=>m.mine&&norm(m.text)===norm(text));
      if(!prevTurn&&intent!=='promised'){
        if(response.reaction==='concern')G.relate(k,-1,first(k)+' pushed back on “'+text.slice(0,115)+(text.length>115?'…':'')+'”');
        else if(response.reaction==='respect'&&!prior)G.relate(k,1,first(k)+' appreciated “'+text.slice(0,115)+(text.length>115?'…':'')+'”');
      }
      opt.done?.(reply.text);
    });
  }
  const icon=(name,size=18)=>G.icon(name,size);
  const esc=x=>G.esc(String(x??''));
  const btn=(id,label,cls='btn ghost',data='',extra='')=>'<button type="button" data-a="chat-'+id+'" data-id="'+esc(data)+'" class="'+cls+'" '+extra+'>'+label+'</button>';
  const avatar=(k,n)=>'<span class="cc-avatar">'+G.face(k,n)+'</span>';
  const toLog=()=>'<button type="button" class="btn ghost cc-log" data-a="go" data-id="log">'+icon('note')+' Evidence</button>';
  const mode=()=>'<button type="button" class="cc-mode cc-status '+(AI.ready()?'cc-live':'cc-off')+'" data-a="ai" aria-label="Conversation settings, '+esc(AI.label())+'">'+icon('bolt',15)+(AI.ready()?'AI on · '+esc(AI.label().split(' · ')[0]):'AI off · Enable')+'</button>';
  function roster(s,compact=false){
    const d=init(s);
    const order=names.slice().sort((a,b)=>(d.threads[b].at(-1)?.time??0)-(d.threads[a].at(-1)?.time??0));
    return '<div class="cc-inbox">'+order.map(k=>{
      const p=people[k],last=d.threads[k].at(-1), unread=last&&!s.read[k],selected=k===s.contact;
      const stamp=last?'<time>'+esc(G.time(last.time))+'</time>':'';
      return btn('open',avatar(k,compact?37:48)+'<span class="cc-row-text"><span class="cc-id"><strong>'+esc(p.name)+'</strong>'+
        (unread?'<i class="cc-unread" aria-label="Unread"></i>':'')+(compact?'':stamp)+'</span>'+
        '<span class="cc-role">'+p.role+'</span>'+
        '<span class="cc-excerpt">'+(last?(last.mine?'You · ':'')+esc(last.text):'Start a conversation')+'</span></span>'+(compact?'':icon('chevron',17)),
        'cc-person'+(unread?' cc-fresh':'')+(selected?' cc-selected':''),k,selected?'aria-current="true"':'');
    }).join('')+'</div>';
  }
  function inbox(s){
    return '<div class="cc-main"><div class="cc-head"><div><span class="eyebrow">Afterglow HQ</span><h1>Messages</h1></div><button data-a="room" class="btn alt">'+icon('users')+' Team room</button></div>'+
      '<div class="cc-hint">'+mode()+'<span>Pick a conversation. Ask a question, negotiate or propose your own move.</span></div>'+
      roster(s)+'</div>';
  }
  function timeline(s,id) {
    const entries=init(s).threads[id];
    if(!entries.length)return '<div class="cc-away">'+avatar(id,56)+'<h3>'+people[id].name+'</h3><p>Vanessa shared Val’s details. She can talk before noon.</p></div>';
    return entries.map((m,i)=>{
      const via=m.channel==='email'?'Email':m.channel==='meeting'?'Meeting':'';
      const proof=m.saved&&s.ev[m.saved];
      const tag=m.mode==='AI'?'AI · '+esc((m.provider||'Local').split(' · ')[0]):m.mode==='Guided'?'Guided · scripted':esc(m.mode);
      const redo=i===entries.length-1&&canRetry(s,id);
      return '<div class="cc-turn'+(m.mine?' cc-mine':'')+'"><span class="cc-stamp">'+
        (m.mine?'You':first(id))+' · '+esc(G.time(m.time))+(via?' · '+via:'')+(!m.mine&&m.mode?' · '+tag:'')+
        '</span><p>'+(m.subject?'<b>'+esc(m.subject)+'</b>':'')+esc(m.text)+'</p>'+
        (m.fallback?'<div class="cc-warning" role="status">'+esc(m.fallback)+'</div>':'')+
        (redo?btn('retry',AI.ready()?'Get AI reply · 0 min':'Enable AI for this reply','cc-mode cc-retry',id):'')+
        (proof?'<details class="cc-proof"><summary>'+icon('note',15)+' Saved · '+esc(proof.title)+'</summary><div>'+esc(proof.body)+'</div></details>':'')+
        '</div>';
    }).join('');
  }
  // The PM's assistant may read only what is visible in the active thread.
  // Keep the stakeholder prompt, scoring metadata and unrelated drafts private.
  function assistant(s){
    const k=s.contact;
    if(s.page!=='chat'||!peopleKey(k))return null;
    const d=init(s),p=people[k],draft=d.drafts[k]||'';
    const rows=d.threads[k].slice(-6).map(m=>{
      const sender=m.mine?'You':first(k);
      const channel=m.channel==='email'?' · Email':m.channel==='meeting'?' · Meeting':'';
      const text=(m.subject?m.subject+' — ':'')+m.text;
      return [G.time(m.time),sender+channel,text.length>420?text.slice(0,419)+'…':text].join(' · ');
    });
    const body=[p.name+' · '+p.role,draft?'Your unsent draft · '+draft:'',...rows].filter(Boolean).join('\n');
    return {title:'Messages with '+p.name,body};
  }
  function paste(s,k,text){
    if(!peopleKey(k)||s.phase!=='play'||s.min+5>720||typeof text!=='string'||!text.trim())return false;
    const input=text.trim(),current=s.chat?.drafts?.[k]||'';
    const next=!current.trim()?input:current.trim()===input||current.endsWith('\n'+input)?current:current+'\n'+input;
    if(next.length>900)return false;
    const d=init(s);
    d.drafts[k]=next;
    d.confirm=null;
    s.page='chat';s.contact=k;
    return true;
  }
  function controls(s,id){
    const d=init(s),pending=d.confirm?.contact===id?d.confirm:null,list=canAsk(s,id);
    if(s.min+5>720)return '<div class="cc-wrapup"><p>No time for another message before noon. Your transcript and brief are still available.</p><button class="btn" data-a="go" data-id="plan">Open brief</button></div>';
    if(pending)return '<section class="cc-confirm"><div class="eyebrow">Client commitment</div><h3>'+esc(vipLabels[pending.intent])+'?</h3><p class="cc-preview">'+esc(pending.text)+'</p>'+
        '<p class="cc-meta">This will update both Val and Vanessa. You can also send it as a discussion without changing the date.</p>'+
        '<div class="cc-actions">'+btn('cancel','Edit','btn ghost')+btn('discuss','Discuss only · 5 min','btn alt')+btn('commit','Confirm · 5 min','btn')+'</div></section>';
    const suggestions=list.map(t=>btn('reply','<span>'+esc(t.ask)+'</span>'+icon('plus',16),'cc-choice',t.id)).join('');
    return '<section class="cc-custom">'+
      '<div class="cc-bar"><label for="cc-ask">Message '+first(id)+'</label>'+mode()+
      '<button type="button" class="cc-mode" data-a="work-ai" data-id="reply" aria-haspopup="dialog" title="Create a draft to review before sending">'+icon('bolt',15)+'Draft with AI</button></div>'+
      (concerns(id)?'<div class="cc-statement">'+icon('flag',14)+esc(status[s.vip])+'</div>':'')+
      '<div class="cc-field"><textarea rows="2" maxlength="900" data-contact="'+id+'" id="cc-ask" placeholder="Ask anything or propose a plan…">'+esc(d.drafts[id]||'')+'</textarea>'+
      btn('send',icon('send',18)+'<span>Send</span><small>5 min</small>','cc-send',id,'aria-label="Send message, 5 minutes"')+'</div>'+
      (typeof Mic==='undefined'?'':Mic.panel('chat'))+'<div class="cc-help" role="status">'+(AI.ready()?'Live AI is replying. Verify claims against evidence.':'AI is off. Replies are scripted until you enable a model.')+'</div>'+
      (suggestions&&!s.independent?'<details class="cc-suggest"><summary>Suggested openings</summary><div class="cc-options">'+suggestions+'</div></details>':'')+'</section>';
  }
  function thread(s,id){
    const p=people[id],bond=G.bond(id),prior=s.chat.promises[id];
    s.read[id]=true;
    const unread=names.filter(k=>k!==id&&!s.read[k]&&s.chat.threads[k].length).length;
    requestAnimationFrame(()=>{
      const log=document.querySelector('.cc-history');
      if(log)log.scrollTop=log.scrollHeight;
    });
    return '<div class="cc-main cc-thread"><div class="cc-head">'+btn('inbox',icon('back')+' Messages'+(unread?' <span class="cc-count">'+unread+'</span>':''),'cc-back')+'<div class="row">'+(typeof Flow==='undefined'?'':'<button class="cc-mode fc-dial" data-a="call" data-id="'+id+'">'+Flow.phone+' Call</button>')+toLog()+'</div></div>'+
      '<div class="cc-convo"><aside class="cc-sidebar" aria-label="Switch conversation">'+roster(s,true)+'</aside>'+
      '<section class="cc-channel"><div class="cc-profile">'+avatar(id,44)+'<div><h2>'+p.name+'</h2>'+
      '<span class="cc-role">'+p.role+'</span></div>'+(typeof Culture!=='undefined'?Culture.chip(s,id):'<span class="cc-bond">'+esc(bond.label)+'</span>')+'</div>'+
      (prior?'<details class="cc-memory"><summary>Your commitment · '+esc(G.time(prior.time))+'</summary><p>'+esc(prior.text)+'</p></details>':'')+
      '<div class="cc-history" tabindex="0" role="log" aria-label="Conversation with '+first(id)+'">'+timeline(s,id)+'</div>'+
      controls(s,id)+'</section></div></div>';
  }
  let active;
  function view(s) {
    active=s;init(s);
    return peopleKey(s.contact)?thread(s,s.contact):inbox(s);
  }
  function focusDraft(){
    requestAnimationFrame(()=>{
      const el=document.getElementById('cc-ask');
      if(el){el.focus();el.setSelectionRange(el.value.length,el.value.length);}
    });
  }
  function act(a,id,s){
    const d=init(s),k=s.contact;
    if(a==='chat-open'&&peopleKey(id)){
      s.contact=id;s.read[id]=true;d.confirm=null;return;
    }
    if(a==='chat-inbox'){delete d.pendingAI;s.contact='';d.confirm=null;return;}
    if(!peopleKey(k))return false;
    if(a==='chat-retry'&&id===k)return retry(s,k);
    if(a==='chat-cancel'){d.confirm=null;focusDraft();return;}
    if(a==='chat-reply'){
      const t=canAsk(s,k).find(x=>x.id===id);
      if(!t)return false;
      if(d.drafts[k]?.trim()&&d.drafts[k]!==t.ask){
        const box=document.getElementById('cc-ask');
        if(box&&d.drafts[k].length+t.ask.length<900){
          d.drafts[k]=d.drafts[k].trim()+' '+t.ask;
        }else{G.toast('Please shorten or clear the current draft first.');return false;}
      }else d.drafts[k]=t.ask;
      focusDraft();return;
    }
    if((a==='chat-commit'||a==='chat-discuss')&&d.confirm?.contact===k){
      return send(s,k,d.confirm.text,{intent:a==='chat-commit'?d.confirm.intent:'',topic:a==='chat-discuss'?'':d.confirm.topic});
    }
    if(a!=='chat-send'||id!==k)return false;
    const text=(d.drafts[k]||'').trim();
    if(!text){G.toast('Write a message first.');focusDraft();return false;}
    const topic=canAsk(s,k).find(t=>t.ask===text);
    const intent=topic?.vip||(!classify(s,k,text,{topic:topic?.id})&&vipIntent(s,k,text));
    if(intent&&intent!==s.vip){d.confirm={contact:k,text,intent,topic:topic?.id};return;}
    return send(s,k,text,{topic:topic?.id});
  }
  document.addEventListener('toggle',e=>{
    if(e.target.open&&e.target.classList?.contains('cc-suggest')){
      const parent=e.target.closest('.cc-channel');
      if(parent)parent.scrollTop=parent.scrollHeight;
    }
  },true);
  document.addEventListener('input',e=>{
    const el=e.target;
    if(el.id!=='cc-ask'||!active||!['chat','call'].includes(active.page)||el.dataset.contact!==active.contact)return;
    init(active).drafts[active.contact]=el.value;
    G.save();
  });
  document.addEventListener('keydown',e=>{
    if(e.target.id!=='cc-ask'||e.key!=='Enter'||e.shiftKey||e.isComposing)return;
    e.preventDefault();
    document.querySelector('.cc-send')?.click();
  });
  window.Chat={init:s=>{active=s;return init(s)},openers:canAsk,commitment:key=>vipLabels[key],people,view,act,notify,send,assistant,paste,canRetry};
})();
