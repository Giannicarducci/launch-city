/* Week-one planning, the handoff at noon, and a replayable work sample. */
(() => {
  'use strict';
  const sections = ['Diagnosis', 'Priorities', 'Measures', 'Review'];
  const projects = {
    pay: ['Repair mobile checkout', 5, 'Correct the mobile form and retest older devices.'],
    count: ['Repair event tracking', 3, 'Reconcile order IDs and recover missing events.'],
    learn: ['Interview buyers', 1, 'Watch a failed attempt and verify what happened.'],
    pilot: ['Pilot a guest list', 2, 'Prepare a manual list with Mirage’s door team.'],
    care: ['Recover affected orders', 2, 'Find affected buyers and verify receipt of tickets.'],
    triage: ['Triage the backlog', 2, 'Review severity and assign the two urgent bugs.']
  };
  const diagnosis = {
    pay: 'Mobile checkout is losing paid orders.',
    count: 'The app is missing purchases that went through.',
    open: 'The numbers disagree. We need to verify what changed.',
    pilot: 'The biggest risk is losing Mirage over its entry lines.'
  };
  const measures = {
    pay: ['Paid orders per mobile checkout start', 'Aim for 75% or better in a comparable week.'],
    count: ['Successful orders missing a purchase event', 'Bring unmatched orders to zero in daily reconciliation.'],
    pilot: ['Guest wait time at Mirage', 'Cut median wait by 20% versus a similar Friday.'],
    care: ['Customers still missing their tickets', 'Resolve at least 95% of confirmed cases within one day.'],
    triage: ['Urgent issues with a verified fix', 'Close both urgent issues after retesting.'],
    volume: ['Number of checkout attempts', 'Get 30% more starts by next week.']
  };
  const stops = {
    pay: 'Pause rollout if duplicate charges appear.',
    count: 'Flag the report if the ledger and event counts diverge.',
    pilot: 'Return to the old list if valid guests are turned away.',
    care: 'Escalate unresolved ticket cases after one hour.',
    none: 'Continue unless Marcus asks us to stop.'
  };
  const roles = {sofia:'Sofia · Product', daniel:'Daniel · Engineering', marcus:'Marcus · CEO', me:'Me · Product manager'};
  const slots = {daily:'Daily, starting Tuesday', fri:'Friday afternoon', next:'The Monday after launch', quarter:'End of quarter'};
  const ownerNames={me:'Me · PM',daniel:'Daniel · Engineering',camila:'Camila · Support',vanessa:'Vanessa · Sales',sofia:'Sofia · Product',val:'Val · Venue',marcus:'Marcus · CEO'};
  const effects={pay:'Repair checkout',count:'Fix tracking',rollback:'Restore the last working form',audit:'Reconcile payments by hand',pilot:'Test the door workflow',care:'Help affected buyers',learn:'Test a hypothesis',triage:'Triage bugs',other:'Explore a new approach'};
  const teams={pay:'daniel',count:'daniel',pilot:'vanessa',learn:'me',care:'camila',triage:'daniel'};
  const floor={pay:5,count:3,rollback:2,audit:1,pilot:2,learn:1,care:2,triage:2,other:1};
  const targetLabels={pay:'Paid orders',count:'Event accuracy',pilot:'Venue experience',care:'Buyer recovery',open:'Discovery',other:'Other'};
  const stepFields = ['fee','contribution','rationale','statement','target','limit'];
  const selectFields = ['metric','stop','date','owner'];
  const ic = (n,z=18) => G.icon(n,z);
  const esc = v => G.esc(String(v ?? ''));
  const getJob = (p,k) => p.custom?.[k] || {title:projects[k][0],days:projects[k][1],owner:teams[k],details:projects[k][2],tradeoff:'',effect:k};
  const load = p => p.order.reduce((t,k)=>t+getJob(p,k).days,0);
  const has = (s,...list) => list.some(k=>!!s.ev[k]);
  const at = (s,k) => s.plan.order.includes(k);
  const jobs = p => p.order.map(k=>getJob(p,k));
  const feasible = j => !j.unclear && j.days>=floor[j.effect] && (!['pay','count','rollback'].includes(j.effect)||j.owner==='daniel');
  const works = (p,e) => jobs(p).some(j=>j.effect===e&&feasible(j));
  const deferred = p => Object.keys(projects).filter(k=>!jobs(p).some(j=>j.effect===k)).map(k=>projects[k][0]);
  const lead = p => p.focus==='mine'?p.statement.trim():diagnosis[p.focus]||'Undecided';
  const outcomeLabel = p => p.metric==='mine'?p.target.trim():measures[p.metric]?.join('. ')||'Open';
  const stopLabel = p => p.stop==='mine'?p.limit.trim():stops[p.stop]||'Open';
  const clip = (t,n=160) => String(t||'').trim().slice(0,n);
  const mode = () => typeof AI!=='undefined'?AI.label():'Guided mode';
  const modeTag = () => `<span class="pl-engine">${ic('bolt',15)} ${esc(mode())}</span>`;
  const customText = (p,key,label,hint,max=480,rows=3,attrs='') => `<label class="pl-field">${esc(label)}<textarea data-pl="${key}" rows="${rows}" maxlength="${max}" placeholder="${esc(hint)}" ${attrs}>${esc(p[key])}</textarea></label>`;
  const problem = j => j.unclear?'The approach does not explain the selected work. Edit the scope or change its interpretation. The team can only investigate it for now.':j.days<floor[j.effect]?`Daniel estimates ${floor[j.effect]} days for this scope. The team can only prepare a prototype.`:!feasible(j)?'Daniel must own a technical change. The team will document it but cannot release it.':'';
  const observed = j => problem(j)||({pay:'Older devices received the form patch.',count:'Daniel deployed the event patch.',rollback:'Daniel restored the previous checkout.',audit:'Finance reconciled orders independently. Event collection is unchanged.',pilot:'The door team prepared a guest list test.',care:'Support contacted buyers about their receipt and ticket.',learn:'The team watched buyers repeat checkout on an older phone.',triage:'Daniel assigned both urgent cases for review.',other:'The team tested the idea on a small scale. Its effect on payments is still unknown.'})[j.effect];
  const interview = (s,k) => {
    const b=G.bond?.(k);
    return b?{trust:b.label,memory:b.history?.slice(-2).map(i=>clip(i.detail,120))}:undefined;
  };
  const rel = (k,n,t) => G.relate?.(k,n,t);
  const run = (s,opt,callback) => {
    if(typeof AI!=='undefined')return AI.run(s,opt,callback);
    callback(null);
  };
  const action = (a,id,label,cls='btn ghost',attrs='') =>
    `<button type="button" class="${cls}" data-a="plan-${a}" data-id="${esc(id)}" ${attrs}>${label}</button>`;
  let current, resetScroll=false;
  const top = () => {
    if(resetScroll) return;
    resetScroll=true;
    requestAnimationFrame(()=>{
      resetScroll=false;
      const el=document.querySelector('.oc-scene, .fx-end, .pl-root');
      if(!el)return;
      for(let node=el.parentElement;node&&node!==document.body;node=node.parentElement) {
        if(node.scrollHeight>node.clientHeight) node.scrollTop=0;
      }
      el.querySelector('h1')?.focus({preventScroll:true});
    });
  };
  const init = s => {
    if(!s.plan?.order) s.plan={step:0,focus:'',sources:[],order:[],metric:'',stop:'',date:'',owner:'',fee:'',contribution:'',rationale:'',handoff:'',reply:''};
    const p=s.plan;
    p.custom??={};p.words??={};p.responses??={};p.typing??={};
    p.statement??='';p.target??='';p.limit??='';
    return p;
  };
  const distinct = value => new Set(value.toLowerCase().match(/[\p{L}\p{N}]+/gu)).size;
  const status = s => {
    const p=init(s);
    return [!!p.focus&&(p.focus!=='mine'||distinct(p.statement)>=3), p.order.length===3&&load(p)<=10&&!p.draft, selectFields.every(k=>!!p[k])&&(p.metric!=='mine'||distinct(p.target)>=3)&&(p.stop!=='mine'||distinct(p.limit)>=3), false];
  };
  const issue = s => {
    const ready=status(s);
    if(!ready[0])return [0,'Describe the problem in at least three words.'];
    if(s.plan.draft)return [1,'Add your unfinished proposal to the plan or cancel the edit.'];
    if(!ready[1])return [1,'Pick three priorities that fit into ten team-days.'];
    if(s.plan.metric==='mine'&&distinct(s.plan.target)<3)return [2,'Name the outcome and a specific target in at least three words.'];
    if(s.plan.stop==='mine'&&distinct(s.plan.limit)<3)return [2,'Describe a trigger and action in at least three words.'];
    if(!ready[2])return [2,'Set a measure, a limit, a review time and a release owner.'];
    return null;
  };
  function draftHeader(s){
    const done=status(s);
    return `<div class="pl-head"><div><div class="eyebrow">Afterglow &nbsp;/&nbsp; Noon meeting</div><h1 tabindex="-1">Week-one brief</h1></div>
      <div class="row wrap"><div class="pl-tag">${ic('clock',16)} ${s.min>=720?'Meeting ready':'Due at noon'}</div>
      ${s.phase==='play'?`<button type="button" class="pl-inline" data-a="nav" data-id="sense">Product sense lab</button><button type="button" class="pl-inline" data-a="work-ai" data-id="challenge">${ic('bolt',16)} Challenge with AI</button>`:''}</div></div>
      <nav class="pl-steps" aria-label="Brief sections">${sections.map((t,i)=>action('step',i,`<span>${done[i]?ic('check',15):i+1}</span>${t}`,'pl-tab',i===s.plan.step?'aria-current="step"':'')).join('')}</nav>`;
  }
  function choice(a,id,heading,detail,checked) {
    return action(a,id,`<span class="pl-radio">${checked?ic('check',14):''}</span><span><strong>${heading}</strong>${detail?`<small>${detail}</small>`:''}</span>`,'pl-choice',`aria-pressed="${checked}"`);
  }
  function sources(s){
    const p=s.plan;
    const entries=Object.entries(s.ev).reverse();
    return `<div class="pl-board"><div class="spread"><h3>Attach evidence</h3><span class="pl-mono" aria-live="polite">${p.sources.length} / 3</span></div>
      ${entries.length ? `<p class="pl-sub">Choose the strongest sources for your claim.</p><div class="pl-sources">${entries.map(([k,e])=>{
        const on=p.sources.includes(k);
        return `<div class="pl-source ${on?'pl-on':''}">
          ${action('source',k,`<span class="pl-mark">${ic(on?'check':'plus',14)}</span><span><small>${esc(e.source)}</small><strong>${esc(e.title)}</strong></span>`,'pl-sourcebtn',`aria-pressed="${on}"`)}
          <details><summary>Read finding</summary><p>${esc(e.body)}</p></details></div>`;
      }).join('')}</div>` : `<p class="pl-sub">No evidence collected yet. You can return to the brief at any time. Every finding you unlock appears here.</p>`}
      <div class="row wrap">${action('tools','desk',ic('chart')+' Workspace','pl-inline')}${action('tools','chat',ic('chat')+' Messages','pl-inline')}</div></div>`;
  }
  function focus(s){
    const p=s.plan;
    return `<div class="pl-cols"><section><h2>What’s your read?</h2>
    <p class="pl-sub">State what you think is happening, who it affects and where you’re uncertain.</p>
    ${customText(p,'statement','Your working diagnosis','I think… The strongest signal is… I still need to check…',460,4)}
    ${p.statement.trim()&&p.focus!=='mine'?action('focus','mine','Use my diagnosis','pl-inline'):''}
    <p id="pl-diagnosis-note" class="pl-fine">${p.focus==='mine'?'Your wording is in the brief.':'Name the user and the signal behind your claim.'}</p>
    ${s.independent?"":`<details class="pl-fold" ${p.focus&&p.focus!=='mine'?'open':''}><summary>Or choose a diagnosis</summary><div class="pl-options">${Object.entries(diagnosis).map(([k,v])=>choice('focus',k,v,'',p.focus===k)).join('')}</div></details>`}
    </section>${sources(s)}</div>`;
  }
  const boardIssues = s => (s.issues||s.desk?.issues||[]).filter(i=>i&&i.title);
  const newJob = (src={}) => ({title:clip(src.title,90),details:clip(src.criteria||src.details,460),tradeoff:clip(src.tradeoff,260),owner:Object.hasOwn(ownerNames,src.owner)?src.owner:'',days:String(src.days||''),effect:src.effect||'',issue:src.issue||src.id||''});
  function jobForm(s){
    const p=s.plan,j=p.draft,open=10-load(p)+(j.edit?p.custom[j.edit].days:0);
    return `<div class="pl-builder">
      <div class="spread wrap"><h3>${j.edit?'Edit proposal':j.issue?'From '+esc(j.issue):'Make your own proposal'}</h3>${modeTag()}</div>
      <label class="pl-field">Project title<input data-job="title" maxlength="90" value="${esc(j.title)}" placeholder="What will your team do?"></label>
      <label class="pl-field">What changes, and how will you test it?<textarea data-job="details" rows="3" maxlength="460" placeholder="Scope the first change and name the evidence you’ll use.">${esc(j.details)}</textarea></label>
      <div class="pl-cash pl-assign">${select(j,'owner','Project lead',ownerNames,'data-job')}<label class="pl-field">Team-days<input type="number" min="1" max="10" step="1" inputmode="numeric" data-job="days" placeholder="1–${open}" value="${esc(j.days)}"></label></div>
      <label class="pl-field">Trade-off<textarea data-job="tradeoff" rows="2" maxlength="260" placeholder="What slips or gets riskier if you do this?">${esc(j.tradeoff)}</textarea></label>
      ${select(j,'effect','Which work will the team do?',effects,'data-job','Interpret my proposal')}
      <p class="pl-fine">Leave on automatic for a first read. You can edit the interpretation before presenting. ${open} days available.</p>
      <div class="row wrap">${action('savejob','',ic('check')+(j.edit?'Update priority':'Add to plan'),'btn')}${action('canceljob','','Cancel')}</div>
    </div>`;
  }
  function priorities(s){
    const p=s.plan,days=load(p),issues=boardIssues(s);
    return `<div class="pl-cols"><section><h2>Set three priorities</h2><p class="pl-sub">Split ten team-days across your own projects, existing work or both.</p>
      ${p.draft?jobForm(s):`<div class="pl-links">${action('newjob','',ic('plus')+' Propose my own work','btn')}
       ${issues.length?`<details class="pl-import"><summary>Import from issue board · ${issues.length}</summary>${issues.map((v,i)=>action('import',i,`<span><strong>${esc(v.id)} · ${esc(v.title)}</strong><small>${esc(v.stage)} · ${esc(v.days)} days</small></span>`,'pl-answer')).join('')}</details>`:''}</div>`}
      <h3 class="pl-bank">Team suggestions</h3>
      <div class="pl-options">${Object.entries(projects).map(([k,[title,d,desc]])=>{
        const on=at(s,k);
        return action('item',k,`<span class="pl-mark">${on?p.order.indexOf(k)+1:ic('plus',15)}</span><span><strong>${title}</strong><small>${desc}</small></span><b>${d}d</b>`,'pl-choice pl-work',`aria-pressed="${on}" ${p.draft?'disabled':''}`);
      }).join('')}</div>
      <p class="pl-sub pl-fine">The full VIP feature needs 15 days. A pilot tests the workflow without shipping the feature.</p></section>
      <section class="pl-board" id="pl-queue"><div class="spread"><h3>Your sequence</h3><span class="pl-mono">${days} / 10 days</span></div>
      <div class="pl-cap" role="meter" aria-label="Team-days allocated" aria-valuenow="${days}" aria-valuemin="0" aria-valuemax="10">${Array.from({length:10},(_,i)=>`<span class="${i<days?'pl-filled':''}"></span>`).join('')}</div>
      <div class="pl-options">${[0,1,2].map(i=>{
        const k=p.order[i];
        if(!k)return `<div class="pl-order pl-empty"><span>${i+1}</span>Open priority</div>`;
        const j=getJob(p,k),title=esc(j.title),disabled=p.draft?' disabled':'';
        return `<div class="pl-order"><div class="pl-item"><span>${i+1}</span><strong>${title} · ${j.days}d</strong>${i?action('promote',k,'Move up','pl-inline',`aria-label="Move ${title} up"${disabled}`):''}${action('item',k,ic('close',16),'pl-x',`aria-label="Remove ${title}"${disabled}`)}</div>
        ${p.custom[k]?`<div class="pl-note"><span>${esc(j.method)} · ${esc(effects[j.effect])}</span>
          <p>${esc(j.feedback)}</p>${problem(j)?`<p class="pl-warning">${esc(problem(j))}</p>`:''}
          ${action('editjob',k,ic('plan',15)+' Edit proposal','pl-inline',disabled)}
          </div>`:''}</div>`;
      }).join('')}</div>
      <p class="pl-sub">${p.order.length?`Start with <strong>${esc(getJob(p,p.order[0]).title)}</strong>. ${10-days} team-day${days===9?'':'s'} remain.`:'Select work in order. You can move any item up or remove it.'}</p>
      ${p.order.length===3?`<h3>Deferred this week</h3><p class="pl-sub">${[...deferred(p),'Full VIP'].join(' · ')}</p>`:''}
      </section></div>`;
  }
  function select(p,k,title,options,field='data-pl',empty='Choose…'){
    return `<label class="pl-field">${esc(title)}<span class="pl-select"><select ${field}="${k}"><option value="">${empty}</option>${Object.entries(options).map(([id,v])=>`<option value="${id}" ${p[k]===id?'selected':''}>${esc(v)}</option>`).join('')}</select>${ic('chevron',15)}</span></label>`;
  }
  const dollars = (p,k,label) => `<label class="pl-field">${label}<span class="pl-money"><span>$</span><input data-pl="${k}" value="${esc(p[k])}" inputmode="decimal" maxlength="8" autocomplete="off" placeholder="0.00"></span></label>`;
  function measuresView(s){
    const p=s.plan;
    return `<div class="pl-cols"><section><h2>What would success look like?</h2><p class="pl-sub">Define what you will measure, your target and the time window.</p>
    ${customText(p,'target','Your own outcome','Increase… from… to… within…',300,2)}
    ${p.target.trim()&&p.metric!=='mine'?action('metric','mine','Use my measure','pl-inline'):''}
    <p id="pl-target-note" class="pl-fine">${p.metric==='mine'?'Your measure is in the brief.':'Include a number and a time window.'}</p>
    ${s.independent?"":`<details class="pl-fold" ${p.metric&&p.metric!=='mine'?'open':''}><summary>Or choose a measure</summary>
    <div class="pl-options">${Object.entries(measures).map(([k,[title,desc]])=>choice('metric',k,title,desc,p.metric===k)).join('')}</div></details>`}</section>
    <section class="pl-board"><h3>Release agreement</h3>
      ${select(p,'stop','When should the team intervene?',{mine:'Write my own trigger',...stops})}
      ${p.stop==='mine'?customText(p,'limit','Trigger and response','If… then…',280,2):''}
      ${select(p,'date','When will you review results?',slots)}
      ${select(p,'owner','Who owns technical rollback?',roles)}
      <div class="pl-econ"><h3>Follow the money</h3><p class="pl-sub">One buyer pays $44 for a ticket they keep. What portion counts toward Marcus’s revenue target? How much is left after variable costs?</p>
      <div class="pl-cash">${dollars(p,'fee','Revenue')}${dollars(p,'contribution','Contribution')}</div>
      <div class="pl-links">${action('tools','docs',ic('book',16)+' Company docs','pl-inline')}${action('tools','test',ic('ticket',16)+' Test a ticket','pl-inline')}</div>
      <p class="pl-fine">Leave an amount blank if unverified. Sofia will flag the gap.</p></div></section></div>`;
  }
  function preview(s,editing=false){
    const p=s.plan;
    const info=(label,value)=>`<div><span>${label}</span><strong>${value}</strong></div>`;
    return `<div class="pl-cols"><section><div class="eyebrow">Working diagnosis</div><h2 class="pl-claim">${esc(lead(p))}</h2>
      <div class="pl-facts">${info('Evidence',p.sources.map(k=>esc(s.ev[k].title)).join(' · ')||'No sources attached')}${info('Proposed order',jobs(p).map((j,i)=>`<span class="pl-priority">${i+1}. ${esc(j.title)} · ${j.days}d<small>${esc(ownerNames[j.owner])} · ${esc(effects[j.effect])}</small>${j.tradeoff?`<small>${esc(j.details)}</small><small>Trade-off · ${esc(j.tradeoff)}</small>`:''}${problem(j)?`<small class="pl-warning">${esc(problem(j))}</small>`:''}</span>`).join('')||'Open')}${info('Held back',['Full VIP',...deferred(p)].join(' · '))}</div></section>
      <section class="pl-board"><h3>Release & review</h3><div class="pl-facts">${info('Outcome',esc(outcomeLabel(p)))}${info('Intervention',esc(stopLabel(p)))}${info('Review',slots[p.date]||'Open')}${info('Technical rollback',roles[p.owner]||'Open')}${info('Per $44 order',`Revenue ${money(p.fee)} · Contribution ${money(p.contribution)}`)}</div></section></div>
      ${editing?`${customText(p,'rationale','Your reasoning for Sofia (optional)','What did you defer, why, and what could change your mind?',700,3)}<p class="pl-fine">Your reasoning goes into the review and downloaded brief. The score reflects evidence and actions.</p>`:p.rationale?`<p class="pl-quote">${esc(p.rationale)}</p>`:''}`;
  }
  const money=v=>v?'$'+esc(v):'unverified';
  function footer(s){
    const p=s.plan, q=issue(s);
    const labels=['Plan priorities','Set measures','Review brief'];
    let out='';
    if(p.step===3){
      out=q?`<div class="pl-notice">${ic('info')} ${q[1]}</div>`:`<div class="pl-notice">${ic('lock')} <span>Presenting locks this brief and ends morning research${s.min<720?` at ${G.time(s.min)}. You’ll jump to noon`:''}. Sofia will ask two follow-up questions.</span></div>`;
    }
    return `${out}<div class="pl-footer">${p.step?action('step',p.step-1,'Back'):action('tools','hub','Back to HQ')}
      ${p.step===3?(q?action('step',q[0],'Edit '+sections[q[0]].toLowerCase(),'btn'):action('submit','',ic('send')+' Present to Sofia','btn')):action('next','',labels[p.step],'btn')}</div>`;
  }
  // The same Monday snapshot can hide different underlying incidents. Don't infer a cause from a dashboard alone.
  const handoffs = s => {
    const pilot=works(s.plan,'pilot');
    return {
      clarify:[pilot?'I’ll ask Sofia to approve a Friday list test. Vanessa, confirm with Val that the full feature has no date.':'No VIP date is approved. Vanessa, tell Val what’s on hold and confirm a discovery call with her today.',pilot?'Vanessa and Daniel both confirm a manual test, conditional on approval. Val will send a sample guest list.':'Vanessa corrects the estimate and books a call. Val wants a concrete update after it.'],
      commit:['Keep the two-week estimate in place. Let’s ask Daniel to move some work after the customer review.','Vanessa forwards the date. Daniel has no approved delivery slot. Val is now planning around a feature you can’t guarantee.'],
      vague:['Say we’re still exploring it. We can finalize scope during next week’s planning.','Sales leaves the original estimate in the account file. Daniel has no release date. They walk away with different expectations.']
    };
  };
  const pitches = {
    loss:'Report a $1,200 drop in weekly platform fees before refunds. Verify recovery against settled orders.',
    gap:'Report a measurement gap. Current payments show no fee decline. Reconcile missing events separately.',
    ask:'Hold the forecast. Match payment and ticket IDs first, then give Marcus a revised figure today.',
    gross:'Report $13,200 of lost revenue and ask Marcus to make it up through higher prices.'
  };
  const checked = s => has(s,'ledger','tech');
  const expectedPitch = s => has(s,'ledger')?(s.variant?'gap':'loss'):'ask';
  const pitchReply = s => {
    const q=s.plan.reply, ledger=has(s,'ledger');
    if(q==='unknown')return 'I still need a fee figure or a clear reason to hold the forecast. Give me a check we can run today.';
    if(q==='gross')return 'That uses the entire $44 as company revenue. The venue keeps $40. We can’t send that forecast.';
    if(q==='ask')return ledger?'We already reconciled the payments. Give Marcus the verified number, then explain what is still uncertain.':'Good. Put a time on that check. We can hold a forecast while still helping affected customers.';
    if(!ledger) return 'You may have a working explanation, but you didn’t check the ledger. What will Marcus rely on when he repeats your number?';
    if(q!==expectedPitch(s))return 'That conflicts with the payment records. Check unique settled orders before updating a revenue forecast.';
    return s.variant?'Exactly. We still have a customer problem even when the money arrived. Let’s verify the tickets got through.':'That ties the fee loss to settled orders. Keep the weekly number separate from our quarterly target.';
  };
  function projection(s){
    const p=init(s);
    return {diagnosis:lead(p),sources:p.sources.map(k=>s.ev[k].title),order:jobs(p).map(j=>({title:j.title,days:j.days,owner:ownerNames[j.owner],tradeoff:j.tradeoff,effect:effects[j.effect],details:j.details})),
      metric:outcomeLabel(p),stop:stopLabel(p),date:slots[p.date],owner:roles[p.owner],rationale:p.rationale,
      defense:{handoff:said(s,'handoff'),reply:said(s,'reply'),friday:said(s,'friday')}};
  }
  // Player-selected content only. Never include inferred categories, teammate feedback,
  // uncited evidence, source bodies, hidden case details or the grading rubric.
  function assistant(s){
    const p=s.plan;
    if(!p?.order)return null;
    const lines=[];
    function add(label,value){
      const text=String(value??'').trim();
      if(text)lines.push(label+' · '+text);
    }
    function project(label,j){
      if(!j)return;
      const parts=[j.title,j.days&&j.days+'d',ownerNames[j.owner],j.details,j.tradeoff&&'Trade-off — '+j.tradeoff];
      add(label,parts.filter(Boolean).join(' · '));
    }
    add('Diagnosis',p.focus&&p.focus!=='mine'?diagnosis[p.focus]:p.statement);
    add('Cited sources',(p.sources||[]).map(k=>s.ev?.[k]?.title).filter(Boolean).join(' / '));
    p.order.forEach((k,i)=>project('Priority '+(i+1),getJob(p,k)));
    project('Unfinished proposal',p.draft);
    add('Outcome',p.metric&&p.metric!=='mine'?measures[p.metric]?.join('. '):p.target);
    add('Intervention',p.stop&&p.stop!=='mine'?stops[p.stop]:p.limit);
    add('Review',slots[p.date]);
    add('Rollback owner',roles[p.owner]);
    add('Revenue per order in dollars',p.fee);
    add('Contribution per order in dollars',p.contribution);
    add('Reasoning',p.rationale);
    for(const [key,label] of [['handoff','Sales response'],['reply','Revenue update'],['friday','Friday decision']]){
      if(p[key])add(label,said(s,key));
      else add('Draft '+label.toLowerCase(),p.typing?.[key]);
    }
    return lines.length?{title:'Week-one brief',body:lines.join('\n')}:null;
  }
  function paste(s,target,text){
    if(s.phase!=='play'||!['diagnosis','rationale'].includes(target)||typeof text!=='string')return false;
    const value=text.trim(),diagnosing=target==='diagnosis';
    const field=diagnosing?'statement':'rationale';
    if(!value||value.length>(diagnosing?460:700)||s.plan?.[field]?.trim())return false;
    if(diagnosing&&s.plan?.focus&&s.plan.focus!=='mine')return false;
    const p=init(s);
    p[field]=value;
    if(diagnosing)p.focus='mine';
    p.step=diagnosing?0:3;
    p.panel='evidence';
    if(!diagnosing)p.showReason=true;
    s.page='plan';
    return true;
  }
  function guess(t){
    const x=t.toLowerCase();
    if(/guest|vip|door|queue|mirage|line at|guestlist|entry|wait time/.test(x))return 'pilot';
    if(/roll ?back|revert|restore .*form|previous version|old(er)? (form|version)|disable .*form/.test(x))return 'rollback';
    if(/manual|hand[- ]check|one.off|cross.check|spreadsheet/.test(x)&&/audit|ledger|reconcil|order|event|payment|settled/.test(x))return 'audit';
    if(/interview|ask (a |the )?(buyer|customer)|observation|usability|user (test|research)|survey|listen|watch .*buy/.test(x))return 'learn';
    if(/track|miss.{0,15}event|analytics|event|instrument|report|discrepancy|logging|miscount|dashboard|telemetry|reconcil|under.?count|not captured/.test(x))return 'count';
    if(/support|refund|email|receipt|delivery|outreach|help.?desk|missing ticket|ticket (access|receipt)|confirmation/.test(x))return 'care';
    if(/checkout|conversion|paid orders?|payment|form|older (device|phone)|double.charg|pay button|transaction|duplicate|purchase|ios|android|cart|abandon|charge/.test(x))return 'pay';
    if(/bug|backlog|severit|triage|ticket/.test(x))return 'triage';
    return 'other';
  }
  const theme = str => ({learn:'open',triage:'other',audit:'count',rollback:'pay'})[guess(str)]||guess(str);
  const tips={
    pay:'Test on the affected devices before widening the rollout. Who can stop a bad release?',
    count:'Verify the new event against a settled order. A better chart alone won’t help a buyer.',
    rollback:'Check that the previous version still accepts valid orders. Reverting buys time for a safer repair.',
    audit:'Compare unique order IDs. Keep the manual check separate from an actual tracking repair.',
    pilot:'Val can test a small group. How will you handle a ticket missing from the list?',
    learn:'Recruit someone who failed and someone who succeeded. Compare what they saw.',
    triage:'Put severity and user impact beside each bug before setting the order.',
    care:'Check that buyers actually received tickets before closing their requests.',
    other:'Make the first test reversible. Tell me what result would justify more time next week.'
  };
  function echoes(value,prompt){
    const tokens=t=>t.toLowerCase().match(/[a-z0-9]+/g)||[];
    const words=tokens(value),source=tokens(prompt).join(' ');
    return words.some((_,i)=>i+6<=words.length&&source.includes(words.slice(i,i+6).join(' ')));
  }
  function saveJob(s){
    const p=s.plan,j=p.draft;
    if(!j)return false;
    const days=Number(j.days),space=10-load(p)+(j.edit?p.custom[j.edit].days:0);
    if(!j.title.trim()||distinct(j.details)<4||distinct(j.tradeoff)<2)return warn('Name the project, give at least four words about the change and test, and describe one trade-off.');
    if(!Object.hasOwn(ownerNames,j.owner))return warn('Choose a project lead.');
    if(!Number.isInteger(days)||days<1||days>space)return warn(`Allocate between 1 and ${space} whole team-days.`);
    const opts={title:'Daniel is reviewing scope…',
      system:'You are Daniel, the engineer on a ticketing team. A PM just proposed a project. In challenge, ask the PM one direct question about a specific failure mode of their proposed change, using one concrete detail from the proposal. Speak in your own words as their colleague. In effect, choose what their actual approach achieves. A checkout code repair is pay, an automatic analytics repair is count, restoring a previous form is rollback, comparing records manually is audit, research is learn, a guest list is pilot, helping buyers is care, sorting bugs is triage, anything else is other.',
      input:{project:j.title,approach:j.details,cost:days,tradeoff:j.tradeoff,lead:ownerNames[j.owner],task:'What could go wrong with the proposed change? Ask me a specific question about it.'},
      schema:{effect:Object.keys(effects),challenge:'string'}};
    return run(s,opts,res=>{
      const described=guess(j.title+' '+j.details);
      const effect=j.effect||res?.effect||described;
      // A manual override is useful when the model misses an unusual solution.
      // Do not let a bare category turn unrelated work into a deployed fix.
      const unclear=!!j.effect&&j.effect!=='other'&&j.effect!==described&&j.effect!==res?.effect&&j.effect!==guess(j.details)&&j.effect!==guess(j.title);
      const key=j.edit||'idea'+(p.seq=(p.seq||0)+1);
      const question=clip(res?.challenge,260);
      const useful=question.includes('?')&&!echoes(question,j.details)&&!echoes(question,opts.system)&&!echoes(question,opts.input.task);
      p.custom[key]={...j,title:j.title.trim(),days,effect,unclear,feedback:useful?question:tips[effect],method:useful?'Daniel · AI':res&&!j.effect?'Daniel · AI scope, guided feedback':'Daniel · Guided'};
      if(!j.edit)p.order.push(key);
      delete p.draft;
      G.toast((j.edit?'Updated':'Added')+' · '+effects[effect]);
      requestAnimationFrame(()=>document.querySelector('#pl-queue')?.scrollIntoView({block:'nearest'}));
    });
  }
  function readBrief(s){
    const p=s.plan;
    const typed=p.focus==='mine'||p.metric==='mine'||p.stop==='mine'||p.rationale.trim()||Object.keys(p.custom).length;
    const apply=r=>{
      const first=getJob(p,p.order[0]);
      p.read={
        focus:p.focus==='mine'?(r?.focus||(/unsure|unclear|unverified|hypothes|investigat|unknown|need (to|more)|check first/i.test(p.statement)?'open':theme(p.statement))):p.focus,
        metric:p.metric==='mine'?(r?.metric||theme(p.target)):p.metric,
        stop:p.stop==='mine'?(r?.stop||theme(p.limit)):p.stop,
        target:p.metric!=='mine'||(r?r.target==='measurable':/\d|zero|half|none|every|all |no (?:more|duplicate)/i.test(p.target)),
        guard:p.stop!=='mine'||(r?r.guard==='actionable':/stop|pause|halt|disable|revert|return|roll ?back|escalate|notify|alert|page|block|freeze|investigate|flag|suspend/i.test(p.limit)),
        note:clip(r?.note,300)||(problem(first)||`You’re leading with “${first.title}”. ${tips[first.effect]}`),
        ai:!!r
      };
      p.startedAt=s.min;s.phase='defense';s.min=720;
      G.record('Presented week-one priorities',jobs(p).map(j=>j.title).join(' · '));top();
    };
    if(!typed){apply(null);return}
    return run(s,{title:'Sofia is reading your brief…',system:`You are Sofia, head of product. Read a first-week proposal. For focus (diagnosis), metric (outcome) and stop (intervention), classify each by subject. pay = actual paid orders and payment safety, count = accuracy of recorded events, pilot = venue entry, care = buyer support, open = uncertainty or research, other = no match. A measurable target has a clear threshold. An actionable guard states when to intervene and what to do. Respond in note as Sofia directly to one specific trade-off in under 35 words. Do not mention scores, give answers, invent events or ask additional questions.`,input:{...projection(s),relationship:interview(s,'sofia')},schema:{focus:Object.keys(targetLabels),metric:Object.keys(targetLabels),stop:Object.keys(targetLabels),target:['measurable','unclear'],guard:['actionable','unclear'],note:'string'}},apply);
  }
  const typeOptions={
    handoff:{clarify:'Correct the date with Sales and the client',commit:'Stand by the unapproved date',vague:'Leave expectations unresolved'},
    reply:{loss:'Quantify the drop in weekly fees',gap:'Identify a reporting gap without claiming a loss',ask:'Hold the figure and verify it',gross:'Count ticket value as company revenue',unknown:'Offer an unverified figure or no specific update'},
    friday:{expand:'Expand rollout',reconcile:'Reconcile missing events while keeping sales open',stop:'Contain the duplicate charge risk and help buyers',monitor:'Monitor orders and delivery without claiming a gain',fix:'Offer another route to pay and repair checkout',other:'Try a different intervention'}
  };
  // Apply the same checks to model output and to guided classifications.
  // A count of orders is not a dollar amount.
  function feeLoss(x){
    const amounts=x.replace(/\b(?:1200|1\.2k)\s+(?:(?:paid|settled|unique|successful|valid|confirmed|mobile|completed)\s+)*(?:orders?|payments?|events?|buyers?|purchases?|transactions?|tickets?|starts?)\b/g,'');
    return /(?:\$|usd\s*)\s*(?:1200(?:\.00)?|1\.2k)\b(?!\d|\.\d)|\b(?:1200|1\.2k|twelve hundred|one thousand two hundred)\s*(?:usd|dollars|(?:in |less in |of )?(?:weekly )?(?:fees?|revenue))\b|(?:fees?|revenue|loss)\s+(?:are |is |fell |down |drop |loss |of |by |declined |decreased |lost |-|= )*(?:1200(?:\.00)?|1\.2k|twelve hundred|one thousand two hundred)\b(?!\d|\.\d)/.test(amounts);
  }
  function feeUnchanged(x){
    const zero='(?:\\$\\s*0(?:\\.0{1,2})?\\b(?!\\d|\\.\\d)|0(?:\\.0{1,2})?\\s*(?:usd|dollars)\\b|zero\\b)';
    return new RegExp('(?:fees?|revenue)(?:\\s+(?:change|impact|difference|loss|drop|decline))?\\s*(?:(?:is|are|of|equals?|remains?)\\s+|[=:]\\s*)?'+zero).test(x)||
      new RegExp('(?:change|impact|difference|loss|drop|decline)\\s*(?:(?:in|to)\\s+(?:weekly\\s+)?(?:fees?|revenue)\\s*)?(?:(?:is|of|equals?)\\s+|[=:]\\s*)?'+zero).test(x)||
      /\b(?:payments?|paid orders?|settled orders?|fees?|revenue)\b.{0,25}\b(?:ha[sv]e? not changed|did not change|stayed the same|remain(?:ed|s)? the same)\b/.test(x)||
      /\b\d+\s+(?:(?:paid|settled|successful|valid|confirmed)\s+)+(?:orders?|payments?)\s+(?:in |for )?both (?:weeks|periods)\b/.test(x);
  }
  // Interpret instructions for this dispatch, rather than every action word in
  // a description. Conditional safeguards remain in the player's wording but
  // do not pause a working checkout before their trigger has occurred.
  function fridayActions(text){
    const normalized=text.toLowerCase().replace(/[’]/g,"'");
    const parts=normalized.split(/[.;\n]+/).flatMap(sentence=>{
      const value=sentence.trim();
      if(/^(?:only )?(?:if|unless|when|once|after|before|provided|in case)\b/.test(value))return [];
      return value.split(/,|\b(?:and|but|then)\b/).filter(part=>
        !/\b(?:if|unless|when|once|provided|in case|only after|only before)\b/.test(part));
    });
    const actionWords='(?:expan\\w*|extend\\w*|roll\\s*out|ship\\w*|deploy\\w*|widen\\w*|launch\\w*|ignor\\w*|disregard\\w*|accept\\w*|tolerat\\w*|overlook\\w*|dismiss\\w*|skip\\w*|paus\\w*|stop\\w*|halt\\w*|hold\\w*|revert\\w*|suspend\\w*|freez\\w*|block\\w*|roll\\s*back|rollback|refund\\w*|shut\\w*|disable\\w*|turn\\s*off)';
    const negated=new RegExp('\\b(?:do not|don\'t|won\'t|wouldn\'t|shouldn\'t|cannot|can\'t|must not|never|not to|not|without|avoid|prevent|no need to|no)(?:\\s+\\w+){0,2}?\\s+'+actionWords+'\\b','g');
    const x=parts.map(part=>part.replace(negated,'')).join('. ');
    const expand=/\b(?:ignore|accept|disregard|overlook|dismiss|skip|tolerate)\b.{0,34}(?:double|duplicat)|\b(?:expand|extend|roll\s*out|ship|deploy|widen|launch)\b.{0,35}(?:all |every|nationwide|everywhere|more venue|the rollout)/.test(x);
    const pause=/\b(?:pause|stop|halt|suspend|freeze|hold|disable|block|shut(?: down)?|turn off)\b.{0,35}\b(?:rollout|release|checkout|patch|payments?|sales|charging|form)\b|\b(?:roll back|revert)\b|\brollback\s+(?:the|this|affected|checkout|release|patch)\b/.test(x);
    const fix=/\b(?:assist\w*|alternative|workaround|fallback)\b|\bmanual (?:order|checkout|sale)|\b(?:fix|repair)\b.{0,25}\b(?:payment|checkout|form)\b|\bweb link\b/.test(x);
    const reconcile=/\breconcil\w*\b|\b(?:match|repair|fix|recover|restore|correct)\b.{0,35}\b(?:events?|tracking|records?|report|gap)\b|\binstrument\w*\b/.test(x);
    const monitor=/\b(?:keep|continue)\b.{0,45}\b(?:open|live|current|previous|working|checkout|rollout|form)\b|\b(?:monitor|verify|stable|watch|receipts?)\b|\bcheck\b.{0,20}\btickets?\b/.test(x);
    return {expand,pause,code:expand?'expand':pause?'stop':fix?'fix':reconcile?'reconcile':monitor?'monitor':/\b(?:expand|widen|roll out)\b/.test(x)?'expand':'other'};
  }
  function resolveDecision(key,text,r){
    const x=text.toLowerCase().replace(/[’]/g,"'").replace(/,/g,'');
    const code=r?.decision||infer(key,text);
    if(key==='reply'){
      if(code==='loss'&&!feeLoss(x))return 'unknown';
      if(code==='gap'&&/(?:fee|revenue).{0,10}(?:loss|down|declin|drop|decreas|fell).{0,8}\$[1-9]/.test(x))return 'unknown';
    }
    if(key==='friday'){
      const actions=fridayActions(text);
      if(actions.expand||actions.pause)return actions.code;
      if(code==='stop')return actions.code;
    }
    return code;
  }
  function infer(key,text){
    const x=text.toLowerCase().replace(/[’]/g,"'");
    if(key==='handoff'){
      if(/no (approved |fixed |confirmed |firm |new |set )?(date|commit|promise|guarantee)|not (yet )?(approved|confirm|promis|commit|guarantee)|(?:won't|can't|cannot|don't|avoid|do not).{0,20}(?:promis|commit|date|ship|guarantee|confirm|launch)|unapproved|unconfirmed|not .*two weeks|retract|cancel|postpone|withdraw|walk back|hold off|push back|no vip|no full|correct|reset|unpromise|nothing .*promis|pending (approval|review)|before (promis|commit)/.test(x))return 'clarify';
      if(/commit|promise|guarantee|ship|release|two weeks|2 weeks|fortnight|deliver|keep the (date|estimate)/.test(x))return 'commit';
      return /(?:seek|request|need|require|get|wait for|pending|prior to|before|until).{0,22}(?:approval|sign.?off|sofia)|(?:postpone|hold|delay|defer|rescind|drop|reject|revise|remove|clarify).{0,18}(?:launch|date|promise|commit|estimate)|(?:pilot|trial|test).{0,16}(?:only|instead)|put .*on hold/.test(x)?'clarify':'vague';
    }
    if(key==='reply'){
      const t=x.replace(/,/g,'');
      if(/13200|\b13\.2k\b/.test(t)&&!/(not|isn't|is not|instead of) (a )?(\$)?13/.test(t))return 'gross';
      if(feeUnchanged(t)||/no (real |actual |confirmed )?(fee |revenue |order |payment )?(decline|loss|drop|impact|decrease|change)|flat|unchanged|no money lost|no lost|tracking (gap|issue|error)|recording (gap|issue)|reporting (gap|issue)|same number|zero (loss|impact)|missing (analytics|events)/.test(t))return 'gap';
      if(feeLoss(t))return 'loss';
      return /hold|verify|reconcil|check|wait|pending|not yet|don't know|uncertain|unverified|confirm|before|compare|validate/.test(t)?'ask':'unknown';
    }
    return fridayActions(text).code;
  }
  function said(s,key){
    const p=s.plan;
    if(p.words?.[key])return p.words[key];
    if(!p[key])return '';
    return (key==='handoff'?handoffs(s)[p.handoff]?.[0]:key==='reply'?pitches[p.reply]:followup(s).a[p.friday]?.[0])||'';
  }
  function actor(s,key,code){
    if(key==='handoff')return handoffs(s)[code][1];
    if(key==='reply')return pitchReply(s);
    const {ok}=followup(s);
    if(ok)return {stop:'I’ll put a host on affected orders and keep duplicate buyers out of the payment queue.',monitor:'I’ll verify tickets against the order list and call support if a receipt is missing.',reconcile:'I’ll trust the paid list tonight and ask support to verify any missing tickets.',fix:'I’ll set up an assisted line for older phones while Daniel works on the form.'}[code];
    return {expand:'I’m keeping this at one door until I know buyers can get through safely.',fix:'What do I tell someone with a paid order already? Check the ledger first.',stop:'I can hold this line, but a full stop may strand paying guests.',reconcile:'My staff need a safe path for the people waiting right now.',monitor:'Watching the dashboard alone won’t tell my team what to do with the next buyer.',other:'I can try a small test. I still need a concrete fallback for the next ticket.'}[code];
  }
  function deliver(s,key,code,typed,res){
    const p=s.plan;
    if(p[key])return;
    if(key==='handoff'&&typeof Rewind!=='undefined')Rewind.captureNoon(s);
    if(key==='friday'&&typeof Rewind!=='undefined')Rewind.capture(s);
    p[key]=code;
    if(typed)p.words[key]=typed;
    const result=clip(res?.reply,410);
    p.responses[key]={text:result||actor(s,key,code),ai:!!result};
    if(key==='handoff'){
      const n=code==='clarify'?1:code==='commit'?-1:0;
      rel('vanessa',n,typeOptions.handoff[code]);rel('daniel',n,typeOptions.handoff[code]);
      if(code==='commit')rel('val',-1,'The full VIP date is still unapproved.');
      G.record('Responded to the VIP conflict',said(s,key));
    }else if(key==='reply'){
      rel('sofia',code===expectedPitch(s)?1:-1,typeOptions.reply[code]);
      G.record('Updated the forecast',said(s,key));
    }else{
      const f=followup(s);
      rel('val',f.ok?1:-1,typeOptions.friday[code]);
      s.phase='done';
      G.record('Friday at Mirage',said(s,key));G.record('Level 1 complete',assessment(s).consequence);
    }
    top();
  }
  function sendDecision(s,key){
    const p=s.plan,text=clip(p.typing[key],900);
    if(p.pendingDecision)return false;
    if(!text)return warn('Tell the team what to do next.');
    if(distinct(text)<3)return warn('Describe what you want the team to do and why.');
    const isFri=key==='friday', isDate=key==='handoff', who=isFri?'val':'sofia', f=isFri?followup(s):null;
    const task=isFri?'Answer briefly as Val Santos. You run Mirage. The doors open in 20 minutes and you need a workable plan for older phones and confirmed guests. React to the player’s plan. A novel, concrete move that solves the actual problem should count as its nearest operational equivalent.':isDate?'Answer briefly as Sofia Reyes, head of product. Sales floated a two-week full VIP launch without your signoff. Daniel has no slot. Clarify means correcting or withdrawing the date and agreeing next steps, not merely mentioning approval. Commit means standing by an unsupported date. Vague means the mismatch remains.':'Answer briefly as Sofia Reyes, head of product. Marcus wants the weekly fee impact of 300 missing purchase events. A missing event need not mean a missing order. If unverified, challenge any forecast. Loss requires identifying $1,200 in weekly fee decline. Gap requires no actual fee drop. Gross means treating ticket value as revenue. Never assume the correct number if not provided.';
    const facts=isFri?{starts:2000,settledOrders:f.paid,loggedEvents:f.logged,duplicateCharges:f.dupes,previousOrders:1500}:isDate?{vip:s.vip,approver:'Sofia',capacity:10,fullVIPDays:15}:{feePerOrder:4,previousOrders:1500,events:1200,orders:has(s,'ledger')?s.variant?1500:1200:'unverified'};
    const input={facts,relationship:interview(s,who),plan:jobs(p).map(j=>clip(j.title,85)),rationale:clip(p.rationale,350),earlierReply:key==='handoff'?'':clip(said(s,'handoff'),200),player:text};
    const schema={decision:Object.keys(typeOptions[key]),reply:'string'};
    return run(s,{title:isFri?'Val is reading your instruction…':'Sofia is reading your response…',system:`${task} Classify only what the player actually proposes. Map by intent, including synonyms and negations. ${JSON.stringify(typeOptions[key])}. In reply, react directly to the player in first person in at most 42 words. Mention one concrete implication, not a grade or a category. No new data or dates.`,input,schema},r=>{
      const code=resolveDecision(key,text,r);
      p.pendingDecision={key,code,text,response:code===r?.decision?r:null};
      G.toast('Review the interpreted action before confirming.');
      top();
    });
  }
  function pendingDecision(s,key){
    const pending=s.plan.pendingDecision;
    if(pending?.key!==key)return '';
    return `<section class="pl-reply oc-write" aria-label="Review interpreted action"><h3>Review your action</h3><p>${esc(pending.text)}</p>
      <label class="pl-field">Interpreted action<select data-decision="${key}" aria-label="Interpreted action">${Object.entries(typeOptions[key]).map(([code,label])=>`<option value="${code}" ${code===pending.code?'selected':''}>${esc(label)}</option>`).join('')}</select></label>
      <p class="pl-fine">${pending.response?'AI':'Guided'} interpretation. Change the action if it missed your intent, or edit your wording. Confirming locks this decision.</p>
      <div class="row wrap">${action('edit-decision',key,'Edit wording')}${action('confirm-decision',key,'Confirm action','btn')}</div></section>`;
  }
  function answerBox(s,key,entries){
    if(s.plan.pendingDecision?.key===key)return pendingDecision(s,key);
    const scene=key==='friday'?'Val':'Sofia';
    const prompts={handoff:'What will you say to Sales, Daniel and Val? What, if anything, will you promise?',reply:'What should Marcus report, what evidence supports it and what remains uncertain?',friday:'Tell Val what to do now, who will own it and what in the data drove your call.'};
    const a=key==='reply'?'pitch':key;
    return `<div class="pl-reply">
      <div class="spread wrap"><h3>Answer ${scene}</h3>${modeTag()}</div>
      <label class="pl-field"><textarea aria-label="Your response to ${scene}" data-reply="${key}" maxlength="900" rows="4" placeholder="${esc(prompts[key])}">${esc(s.plan.typing[key])}</textarea></label>
      <div class="spread wrap">${action('speak',key,ic('send')+' '+(key==='friday'?'Make the call':'Send reply'),'btn')}<small class="muted">Locks this decision</small></div>
      <p class="pl-fine">${typeof AI!=='undefined'&&AI.ready()?'AI interprets your answer. The simulation applies its closest operational effect.':'Guided mode interprets the action and evidence in your answer using simple rules.'}</p>
      ${s.independent?"":`<details class="pl-fold"><summary>Or use a suggested reply</summary><div class="pl-options">${entries.map(([id,txt])=>action(a,id,`${ic('chat')}<span>${esc(txt)}</span>`,'pl-answer')).join('')}</div></details>`}</div>`;
  }
  function reaction(s,key){
    const p=s.plan,r=p.responses[key]||{};
    if(!p[key])return '';
    const label=key==='friday'?'Val':'Sofia';
    return `<div class="pl-result">${G.face(key==='friday'?'val':'sofia',42)}<div><span class="eyebrow">${label} · ${r.ai?'AI response':'Guided response'}</span><p>${esc(r.text||actor(s,key,p[key]))}</p>
    ${p.words[key]?`<small>Interpreted as “${esc(typeOptions[key][p[key]])}”</small>`:''}</div></div>`;
  }
  function conversation(s){
    const p=s.plan;
    const sale=s.vip==='promised'?'Vanessa says you confirmed full VIP in two weeks.':s.vip==='held'||s.vip==='repaired'?'Val knows the date is open, but our sales tracker still lists full VIP in two weeks.':'Vanessa floated two weeks for VIP. Mirage is treating that as a promise.';
    const q1=`${sale} Daniel expects ${works(p,'pilot')?'a manual guest list test only':'no VIP work this week'}. What do you tell them?`;
    const q2='Marcus is asking about 300 fewer purchase events. What should I put in the revenue update?';
    const index=p.handoff?2:1,finished=!!p.reply;
    const entries=index===1?Object.entries(handoffs(s)).map(([k,i])=>[k,i[0]]):Object.entries(pitches);
    if(index===1)entries.push(entries.shift());
    return `<div class="pl-talk">
      <div class="eyebrow">Noon review &nbsp;/&nbsp; ${finished?'Follow-up':index+' of 2'}</div>
      <h1 tabindex="-1">${index===1?'One promise, two stories':'The revenue call'}</h1>
      ${index===2&&!finished?reaction(s,'handoff'):''}
      <div class="pl-speaker">${G.face('sofia',58)}<div><h3>Sofia Reyes</h3><div class="muted">Head of Product</div></div></div>
      ${index===1&&p.read?.note?`<div class="pl-context"><small>${p.read.ai?'AI review':'Guided review'}</small><p>${esc(p.read.note)}</p></div>`:''}
      <p class="pl-line">${index===1?q1:q2}</p>
      ${finished?`<div class="pl-said"><span class="eyebrow">Your response</span><p>${esc(said(s,'reply'))}</p></div>
       ${reaction(s,'reply')}${p.responses.reply?.ai?'<p class="pl-sub">'+esc(pitchReply(s))+'</p>':'<p class="pl-sub"></p>'}${action('finish','',ic('award')+' See how the week went','btn')}`:
        answerBox(s,index===1?'handoff':'reply',entries)}
      <details class="pl-fold"><summary>Check your submitted brief</summary>${preview(s)}<div class="pl-facts">${p.sources.map(k=>`<div><span>${esc(s.ev[k].title)}</span>${esc(s.ev[k].body)}</div>`).join('')}</div></details>
      </div>`;
  }
  function followup(s) {
    const p=s.plan;
    const rollback=works(p,'rollback')&&!works(p,'pay'),pay=works(p,'pay'),tracking=works(p,'count'),host=works(p,'pilot')&&p.handoff==='clarify';
    const recovered=!s.variant&&rollback;
    const [paid,logged,dupes]=s.variant?(tracking?[1500,1500,0]:[1500,1200,0]):recovered?[1460,1460,0]:pay?[1480,1480,6]:[1200,1200,0];
    const opening = host?'We’re trying that separate list tonight. Before I open the doors, tell me where we stand with these payments.':'My staff go on shift in twenty minutes. What should I tell them about tickets on older phones?';
    const a={
      expand:['Expand to every venue. The dashboard is our source of truth.'],
      reconcile:['Keep checkout open. Repair the missing events and verify delivery with support.'],
      stop:['Pause the affected rollout. Ask Daniel to investigate double charges and support to contact the buyers.'],
      monitor:[recovered?'Keep the previous checkout live and monitor failed attempts. Verify receipts before rolling out another form.':'Keep the repaired reporting live. Recheck receipts and tell Marcus there was no lift in orders.'],
      fix:['Offer assisted checkout now. Get Daniel to prioritize the failing payment form on older phones.']
    };
    const expected=s.variant?(tracking?'monitor':'reconcile'):recovered?'monitor':pay?'stop':'fix';
    const why={
      stop:'Conversion recovered from 60% to 74%, but six people were charged twice. Pause the affected release and make those buyers whole before expanding.',
      fix:'Only 1,200 of 2,000 starts converted. The ledger and dashboard agree. A reporting patch cannot recover blocked buyers.',
      monitor:recovered?'Rolling back recovered 260 orders without a duplicate charge. At 73% the rate remains two points below the previous 75%. Check failed attempts before deploying a replacement.':'Both records now show 1,500 orders. Correcting tracking restored visibility. Order volume stayed flat, so there is no revenue lift to claim.',
      reconcile:'The ledger shows 1,500 valid orders and the app recorded 1,200. Keep the working payment path open while the 300 missing events are reconciled.'
    }[expected];
    return {a,expected,opening,why,paid,logged,dupes,ok:p.friday===expected,host};
  }
  function friday(s){
    const {a,opening,paid,logged,dupes,host}=followup(s);
    return `<div class="pl-friday"><div class="pl-scene"><div><div class="eyebrow">Friday · 7:40 PM · Mirage</div><h1 tabindex="-1">Before doors open</h1><p><strong>Val Santos</strong> &nbsp; “${opening}”</p></div></div>
     <div class="pl-week"><section><h2>Mobile orders</h2><p class="pl-sub">The latest 2,000 starts, after your decisions. Before the incident, 1,500 of 2,000 became paid orders.</p>
     <div class="pl-facts">${[['Settled orders',paid],['Purchase events',logged],['Duplicate charges',dupes]].map(([k,v])=>`<div><span>${k}</span><strong>${v.toLocaleString('en-US')}</strong></div>`).join('')}</div>
     <div class="pl-shipped"><h3>What happened this week</h3>${jobs(s.plan).map(j=>`<p><strong>${esc(j.title)}</strong> ${esc(j.effect==='pilot'&&!host&&feasible(j)?'The team prepared a test, but unclear commitments kept it off the door tonight.':observed(j))}</p>`).join('')}</div></section>
     <section><h2>What do you do now?</h2>${answerBox(s,'friday',Object.entries(a).map(([k,r])=>[k,r[0]]))}</section></div></div>`;
  }
  function assessment(s){
    const p=s.plan, main=s.variant?'count':'pay', chosen=k=>works(p,k), cites=(...ks)=>ks.some(k=>p.sources.includes(k)), interview=Object.values(s.met||{}).some(Boolean);
    const read=p.read||p;
    const first=jobs(p)[0], mainFirst=first.effect===main||(!s.variant&&first.effect==='rollback');
    const fix=chosen(main)||(!s.variant&&chosen('rollback')), right=read.focus===main, repair=p.handoff==='clarify';
    const manual=s.variant&&chosen('audit')&&chosen('care')&&has(s,'ledger');
    const blocked=jobs(p).find(j=>problem(j));

    const revenue=p.reply===expectedPitch(s);
    const correctCash=(n,v)=>/^\d+(?:[.,]\d+)?$/.test(n.trim().replace(/^\$ */,'').trim()) && Number(n.replace(/^\$ */,'').trim().replace(',','.'))===v;
    const fee=correctCash(p.fee,4), margin=correctCash(p.contribution,2.5);
    const people=['venue','customer','tickets'].filter(k=>has(s,k));
    const customer=people.length>0, venue=has(s,'venue','tickets'), userAction=chosen('learn')||chosen('care')||(venue&&chosen('pilot'))||(fix&&has(s,'customer','tickets'));
    const grounded=checked(s)&&cites('ledger','tech');
    const alternate=read.focus==='pilot'&&chosen('pilot')&&venue&&cites('venue','tickets','sales');
    const cautious=read.focus==='open'&&!checked(s)&&chosen('learn')&&p.sources.length>0;
    const addressed=((fix||manual)&&(right||alternate||read.focus==='open'))||(cautious&&['learn','care','triage','audit'].includes(first.effect));
    const guard=read.guard!==false&&(read.stop===main||read.stop==='care'||(read.stop==='pilot'&&chosen('pilot'))||read.stop==='pay'&&chosen('rollback'));
    const metric=read.target!==false&&(read.metric===main&&(fix||manual)||read.metric==='pilot'&&chosen('pilot')&&venue||read.metric==='care'&&chosen('care'));
    const outcome=followup(s); const checks=outcome.ok&&metric&&guard&&p.date!=='quarter'&&!(p.date==='fri'&&read.metric==='pilot');
    const safeReply=p.handoff!=='commit';
    const level=(a,b,c)=>!a?0:!b?1:c?3:2;
    const scores=[];
    const row=(label,n,because,todo)=>scores.push({label,n,because,todo});
    row('Understand users',level(customer||chosen('learn')||has(s,'test','sales'),customer&&userAction,people.length>=2&&cites('venue','customer','tickets')&&has(s,'test')),
      customer?`You checked ${people.map(k=>({customer:'Camila’s account',venue:'Val’s needs',tickets:'support cases'})[k]).join(' and ')}. ${userAction?'Your plan includes a response.':'The link to your proposed work is missing.'}`:'Your plan lacks a buyer or host account of what happened.',
      !customer?'Ask Camila for a specific incident and Val about how her door staff handles the line.':!userAction?'Tie one task to an observed problem, then verify the fix with the person affected.':!has(s,'test')?'Try the purchase and refund yourself before generalizing from interviews.':'Return to a buyer after the change to check what improved.');
    const facts=s.variant?'Payments stayed at 1,500. The 300-event shortfall is a tracking gap.':'Settled orders fell from 1,500 to 1,200. The difference is $1,200 in weekly fees before refunds.';
    row('Use evidence',level(p.sources.length||fee||has(s,'ledger','tech','funnel'),fee&&margin&&revenue&&(grounded||cautious||alternate),grounded&&has(s,'test','model')&&has(s,'ledger')&&has(s,'tech')&&cites('ledger')&&revenue),
      `${fee&&margin?'You separated fee revenue from contribution.':'Each $44 purchase yields $4 in fees and $2.50 after variable costs.'} ${facts}`,
      !fee||!margin?'Trace the $40 payout and $1.50 variable cost in Finance’s memo.':!revenue?pitchReply(s):!grounded?'Attach a direct check of the transaction record or technical cause.':'Keep checking app events against independent payment records.');
    row('Set direction',level(p.order.length, addressed&&(grounded||cautious||alternate),mainFirst&&right&&has(s,'goal')&&has(s,'ledger')&&cites('ledger','tech')),
      `You put “${first.title}” first. ${fix?'Your plan covers the underlying failure.':manual?'You’re protecting buyers with a manual reconciliation while the tracking gap stays open.':cautious?'You bought time to verify the problem.':'The source of the incident stays unresolved.'}`,
      !checked(s)?'Verify the gap with Daniel or Finance before writing a release plan.':!fix?`Make room to ${projects[main][0].toLowerCase()}. What will you defer?`:!right&&!alternate?'Adjust your lead claim to fit the evidence you collected.':'Link the trade-off to Marcus’s fee target and say when you will revisit deferred work.');
    row('Lead delivery',level(p.order.length,p.owner==='daniel'&&safeReply&&!blocked,has(s,'bugs','tech')&&has(s,'authority','roles')&&guard&&repair),
      `You allocated ${load(p)} of 10 days. ${p.owner==='daniel'?'Daniel owns technical rollback.':'You assigned rollback outside engineering.'} ${!safeReply?'A 15-day commitment exceeds this week’s capacity.':''}`,
      blocked?problem(blocked):p.owner!=='daniel'?'Confirm the release owner in the team charter. Daniel controls technical rollback.':!safeReply?'Never confirm an external timeline without checking capacity and getting approval.':'Agree on one failure test with engineering before release.');
    const unsafe=s.alerts?.some(a=>a.state==='unsafe'),missed=s.alerts?.some(a=>a.state==='missed');
    const warning=unsafe?'An unsafe answer to an urgent request remains uncorrected. This limits alignment to 1. ':missed?'A teammate missed a decision deadline waiting for your reply. This limits alignment to 2. ':'';
    row('Align people',level(s.vip!=='open'||interview||repair||unsafe||missed,!unsafe&&repair&&(interview||has(s,'authority','roles','sales')),!missed&&['repaired','held'].includes(s.vip)&&has(s,'venue')&&has(s,'roles','authority')),
      `${warning}${s.vip==='promised'?'You initially promised an unapproved date. ':s.vip==='repaired'?'You corrected a commitment before the meeting. ':''}${handoffs(s)[p.handoff][1]}`,
      unsafe?'Correct the unsafe instruction with the person affected and confirm the revised action.':missed?'Acknowledge urgent requests before the deadline. Give a safe interim action and a follow-up time.':!repair?'Say who approves dates and get both sides to confirm the same scope.':!interview?'Check your plan with a teammate before presenting.':'Put the next check-in in writing so the new expectation survives the meeting.');
    row('Own outcomes',level(p.metric,checks,read.metric===main&&read.stop===main&&p.date==='daily'&&mainFirst),
      `You chose “${outcomeLabel(p)}” and a review ${slots[p.date].toLowerCase()}. ${checks?'The check can inform your next decision.':'Your review may miss the outcome or come too late.'}`,
      !outcome.ok?outcome.why:read.target===false?'Give your metric a specific threshold the team can verify.':!metric?`Tie your measure to a project. For the incident, watch ${measures[main][0].toLowerCase()}.`:!guard?'Set a concrete intervention that addresses the failure you investigated.':p.date==='quarter'?'Review early enough to change course this week.':p.date==='fri'&&read.metric==='pilot'?'Check results after the Friday-night pilot has happened.':'Compare similar time windows and check for unintended harm.');
    const consequence=outcome.why+' '+(chosen('care')?'Support has time reserved for customer follow-up. ':'')+(chosen('pilot')&&repair?'Val gets a separate line pilot. Check wait times after the show.':!repair?'Mirage asks why the promised reservation system is missing.':'Val knows that full VIP has no approved date.');return {scores,consequence};
  }
  function summary(s){
    const {scores,consequence}=assessment(s);
    const ready=scores.filter(r=>r.n>=2).length;
    const rating=['Missing','Needs practice','Meets the standard','Strong evidence'];
    return `<div class="pl-head"><div><div class="eyebrow">Level 01 &nbsp;/&nbsp; Friday debrief</div><h1 tabindex="-1">${ready===6?'Brief accepted':ready>=4?'Revise the brief':'Back to discovery'}</h1></div><div class="pl-tag">${ic('award')} ${ready} / 6 skills met</div></div>
      <div class="pl-result">${G.face('sofia',56)}<div><h3>Sofia’s week in review</h3><p>${esc(consequence)}</p></div></div>
      ${reaction(s,'friday')}
      <div class="pl-footer pl-results-actions">${action('export','',ic('download')+' Save work sample','btn ghost')}${action('replay','',ic('refresh')+' Replay level','btn')}</div>
      <h2>Decision review</h2><p class="pl-sub">Each skill needs at least 2 out of 3. ${s.independent?'You worked without mentor hints. Your work assistant was available.':'Coached practice allows hints. Try the other case independently to test what you can do without them.'} Open any skill to see the evidence.</p>
      <div class="pl-scores">${scores.map(({label,n,because,todo})=>`
        <details class="pl-score ${n<2?'pl-low':''}"><summary><span class="pl-badge">${n}/3</span><span><strong>${label}</strong><small>${rating[n]}</small></span>${ic('plus',16)}</summary>
          <p>${esc(because)}</p><p><strong>Try next</strong> &nbsp;${esc(todo)}</p></details>`).join('')}</div>
      <details class="pl-fold"><summary>Your original brief & responses</summary>${preview(s)}
        <div class="pl-facts"><div><span>Message to sales</span>${esc(said(s,'handoff'))}</div><div><span>Revenue update</span>${esc(said(s,'reply'))}</div><div><span>Friday decision</span>${esc(said(s,'friday'))}</div></div></details>
      ${s.plan.read?'<p class="pl-fine">Read as · '+['focus','metric','stop'].map((k,i)=>['Diagnosis','Measure','Guard'][i]+' — '+esc(targetLabels[s.plan.read[k]]||s.plan.read[k])).join(' · ')+'</p>':''}
      <p class="pl-fine">Save a text copy of your simulated work before replaying. The next run changes the underlying case.</p>`;
  }
  function download(s){
    const p=s.plan,{scores,consequence}=assessment(s);
    const decision=k=>[said(s,k),p.words[k]?'Interpreted as '+typeOptions[k][p[k]]:'',p.responses[k]?.text||''].filter(Boolean).join('\n');
    const history=s.assistant?.history;
    const uses=mode=>(mode==='AI'?s.assistant.usedAI:s.assistant.usedGuided)??history.filter(h=>h?.mode===mode).length;
    const file=['LAUNCH CITY  /  SIMULATED WORK SAMPLE',...(typeof Debrief==='undefined'?[]:Debrief.exportLines(s)),'Afterglow • Week-one PM brief • '+s.player,'This is a fictional practice exercise. '+(s.independent?'Independent run.':'Coached run.'),
      ...(Array.isArray(history)?[`Work assistant • AI uses ${uses('AI')} • Guided tools ${uses('Guided')}`]:[]),'',lead(p),'', 'SOURCES',
      ...p.sources.map(k=>s.ev[k].source+' • '+s.ev[k].title+'\n'+s.ev[k].body),...(!p.sources.length?['None attached']:[]),'',
      ...(s.sheetSummary?['WORKBOOK',s.sheetSummary,'']:[]),
      'PRIORITIES  /  '+load(p)+' of 10 days',...jobs(p).map((j,i)=>[`${i+1}. ${j.title} • ${j.days}d • ${ownerNames[j.owner]}`,j.details,j.tradeoff?'Trade-off • '+j.tradeoff:'',j.issue?'Issue • '+j.issue:'','Scope • '+effects[j.effect],observed(j)].filter(Boolean).join('\n')),
      'Deferred work • '+['Full VIP',...deferred(p)].join(', '),'',p.rationale,'',
      'RELEASE AGREEMENT',outcomeLabel(p),stopLabel(p),slots[p.date],roles[p.owner]+' owns technical rollback.',
      'Per kept order • revenue '+(p.fee||'unverified')+', contribution '+(p.contribution||'unverified'),'',
      'NOON DEFENSE',decision('handoff'),decision('reply'),'','FRIDAY DECISION',decision('friday'),'','WEEK-END CONSEQUENCES',consequence,'',
      ...(s.sense&&typeof Sense!=='undefined'?['PRODUCT SENSE LAB',Sense.exportText(s),s.prototype?Prototype.exportText(s):'','']:[]),
      'TIME-SENSITIVE REQUESTS',...(s.alerts||[]).map(t=>[t.k[0].toUpperCase()+t.k.slice(1)+' • '+t.state,t.text,t.message||'No substantive reply'].join('\n')),'',
      'TEAM FEEDBACK',...Object.entries(s.culture?.people||{}).map(([id,x])=>[id[0].toUpperCase()+id.slice(1)+' • '+x.mood+' • Trust '+x.trust+' • Rapport '+x.score+'/100',x.why,x.rows?.at(-1)?.reason].filter(Boolean).join('\n')),
      'Rapport is a fictional relationship signal. It does not rate personality or determine the six skills.','','COACHING NOTES',
      ...scores.map(r=>r.label+'  ('+r.n+'/3)\n'+r.because+'\n'+r.todo+'\n'),'Ratings use simulated actions and decisions. They do not certify job readiness.'].join('\n');
    const link=document.createElement('a'),url=URL.createObjectURL(new Blob([file],{type:'text/plain;charset=utf-8'}));
    link.href=url;link.download='Launch-City-Week-One.txt';document.body.appendChild(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),20000);
  }
  // Keep one action/assessment engine for the board, calls and legacy saves.
  const sceneAPI={
    getJob,jobs,works,projects,measures,diagnosis,stops,roles,slots,ownerNames,esc,
    action,jobForm,preview,act,readBrief,top,sources,assistant,feasible,problem,
    focus,measuresView,priorities,init,customText,issue,effects,followup,deliver,
    sendDecision,pendingDecision,said,actor,reaction,handOffs:handoffs,pitches,observed,assessment,summary
  };
  function sceneLine(s){
    init(s);
    if(s.phase==='play')return typeof Sprint==='undefined'?null:Sprint.line(s,sceneAPI);
    if(typeof OnCall==='undefined')return null;
    if(s.phase==='done'&&typeof Debrief!=='undefined')return Debrief.line(s,sceneAPI);
    if(s.phase==='done')return ['val',s.plan.responses.friday?.text||OnCall.outcome(s,sceneAPI).text];
    return OnCall.line(s,sceneAPI);
  }
  function view(s){
    const p=init(s);
    current=s;
    if(s.phase==='play'&&typeof Sprint!=='undefined')
      return '<div class="pl-root sp-board">'+Sprint.view(s,sceneAPI)+'</div>';
    if(typeof OnCall!=='undefined'){
      if(s.phase==='defense'||s.phase==='friday')return OnCall.view(s,sceneAPI);
      if(s.phase==='done'&&typeof Flow!=='undefined')return Flow.finish(s,sceneAPI);
    }
    let content='';
    if(s.phase==='done')content=summary(s);
    else if(s.phase==='friday')content=friday(s);
    else if(s.phase==='defense')content=conversation(s);
    else content=draftHeader(s)+[focus,priorities,measuresView,state=>preview(state,true)][p.step](s)+footer(s);
    return '<div class="pl-root">'+content+'</div>';
  }
  const warn=msg=>{G.toast(msg);return false};
  function act(a,id,s){
    if(s.independent&&(['plan-handoff','plan-pitch','plan-friday'].includes(a)||(['plan-focus','plan-metric'].includes(a)&&id!=='mine')))return false;
    const p=init(s);
    if(a.startsWith('sprint-'))return s.phase==='play'&&typeof Sprint!=='undefined'?Sprint.act(a,id,s,sceneAPI):false;
    if(a.startsWith('live-'))return (s.phase==='defense'||s.phase==='friday')&&typeof OnCall!=='undefined'?OnCall.act(a,id,s,sceneAPI):false;
    if(s.phase==='done'){
      if(a==='plan-export'){download(s);return false}
      if(a==='plan-replay')G.go('restart');
      return;
    }
    if(['plan-confirm-decision','plan-edit-decision'].includes(a)){
      const pending=p.pendingDecision;
      const expected=s.phase==='friday'?'friday':s.phase==='defense'?!p.handoff?'handoff':!p.reply?'reply':'':'';
      if(!pending||pending.key!==id||id!==expected)return false;
      delete p.pendingDecision;
      if(a==='plan-confirm-decision')deliver(s,id,pending.code,pending.text,pending.response);
      else {p.typing[id]=pending.text;top()}
      return;
    }
    if(p.pendingDecision&&['defense','friday'].includes(s.phase))return false;
    if(s.phase==='friday'){
      if(a==='plan-speak'&&id==='friday')return sendDecision(s,id);
      if(a==='plan-friday'&&followup(s).a[id])deliver(s,'friday',id);
      return;
    }
    if(s.phase==='defense'){
      if(a==='plan-speak'&&((!p.handoff&&id==='handoff')||(p.handoff&&!p.reply&&id==='reply')))return sendDecision(s,id);
      if(a==='plan-handoff'&&handoffs(s)[id]&&!p.handoff)deliver(s,'handoff',id);
      else if(a==='plan-pitch'&&p.handoff&&pitches[id]&&!p.reply)deliver(s,'reply',id);
      else if(a==='plan-finish'&&p.handoff&&p.reply)s.phase='friday';
      top();return;
    }
    if(['plan-newjob','plan-editjob','plan-import'].includes(a)){
      if(p.draft)return false;
      if(a!=='plan-editjob'&&p.order.length===3)return warn('Remove a priority before adding another.');
      if(a!=='plan-editjob'&&load(p)>=10)return warn('Free up at least one team-day.');
      if(a==='plan-editjob'&&p.custom[id])p.draft={...newJob(p.custom[id]),edit:id};
      else if(a==='plan-import'&&boardIssues(s)[id])p.draft=newJob(boardIssues(s)[id]);
      else p.draft=newJob();
      requestAnimationFrame(()=>document.querySelector('.pl-builder input')?.focus());
      return;
    }
    if(a==='plan-canceljob'){delete p.draft;return}
    if(a==='plan-savejob')return saveJob(s);
    if(['plan-focus','plan-item','plan-source','plan-metric','plan-promote'].includes(a)){
      const src=document.querySelector('.pl-sources'), before=src?.scrollTop||0;
      const opened=src?[...src.querySelectorAll('details')].map(e=>e.open):[];
      const previous=document.activeElement;
      const onControl=previous?.dataset?.a===a && previous.dataset.id===id;
      requestAnimationFrame(()=>{
        const list=document.querySelector('.pl-sources');
        if(list){
          list.querySelectorAll('details').forEach((e,i)=>e.open=!!opened[i]);
          list.scrollTop=before;
        }
        if(onControl) Array.from(document.querySelectorAll('.pl-root button')).find(btn=>btn.dataset.a===a && btn.dataset.id===id)?.focus({preventScroll:true});
      });
    }
    switch (a) {
      case 'plan-tools':
        if(id==='chat')s.contact='';
        if(id==='chat'||id==='hub')G.go(id);else{s.tool=id==='desk'?'':id;G.go('desk')}
        top();break;
      case 'plan-step':
        if(s.page!=='plan')G.go('plan');
        if(sections[Number(id)])p.step=Number(id);
        top();break;
      case 'plan-next': {
        const q=issue(s);
        if(q&&p.step===q[0])return warn(q[1]);
        p.step=Math.min(3,p.step+1);top();break;
      }
      case 'plan-focus':if(diagnosis[id]||id==='mine')p.focus=id;break;
      case 'plan-source':{
        const index=p.sources.indexOf(id);
        if(index>=0)p.sources.splice(index,1);
        else if(p.sources.length>=3)return warn('Remove one source before attaching another.');
        else if(s.ev[id])p.sources.push(id);
        break;
      }
      case 'plan-item':{
        if(p.draft||(!projects[id]&&!p.custom[id]))return false;
        const index=p.order.indexOf(id);
        if(index>=0){p.order.splice(index,1);delete p.custom[id];}
        else if(p.order.length>=3)return warn('Your list has three priorities. Remove one to swap.');
        else if(load(p)+projects[id][1]>10)return warn('That exceeds ten team-days. Reduce scope first.');
        else p.order.push(id);
        break;
      }
      case 'plan-promote': {
        const i=p.order.indexOf(id);
        if(i>0)[p.order[i],p.order[i-1]]=[p.order[i-1],p.order[i]];
        break;
      }
      case 'plan-metric':if(measures[id]||id==='mine')p.metric=id;break;
      case 'plan-submit':{
        const q=issue(s);
        if(q){p.step=q[0];top();G.toast(q[1]);break}
        if(p.step!==3)return false;
        return readBrief(s);
      }
    }
  }
  document.addEventListener('input',e=>{
    if(!current)return;
    const {pl:k,job,reply}=e.target.dataset||{},p=current.plan,v=e.target.value;
    if(reply&&Object.hasOwn(typeOptions,reply)&&['defense','friday'].includes(current.phase)){p.typing[reply]=v;G.save();return}
    if(current.phase!=='play')return;
    if(job&&p.draft&&Object.hasOwn(p.draft,job)){p.draft[job]=v;G.save();return}
    if(stepFields.includes(k)) {
      p[k]=v;
      if(k==='statement'||k==='target'){
        const field=k==='statement'?'focus':'metric';
        p[field]=v.trim()?'mine':'';
        const note=document.querySelector(k==='statement'?'#pl-diagnosis-note':'#pl-target-note');
        if(note)note.textContent=v.trim()?'Your wording is in the brief.':'Describe your call in your own words.';
        document.querySelectorAll(`.pl-root [data-a="plan-${field}"][aria-pressed=true]`).forEach(el=>{
          el.setAttribute('aria-pressed','false');
          el.querySelector('.pl-radio').textContent='';
        });
      }
      G.save();
    }
  });
  document.addEventListener('change',e=>{
    const {pl:k,job}=e.target.dataset||{};
    const pending=current?.plan?.pendingDecision,decision=e.target.dataset?.decision;
    if(pending&&decision===pending.key&&Object.hasOwn(typeOptions[decision]||{},e.target.value)){
      pending.code=e.target.value;pending.response=null;G.save();return;
    }
    if(!current||current.phase!=='play')return;
    const p=current.plan;
    if(job&&p.draft&&Object.hasOwn(p.draft,job)){p.draft[job]=e.target.value;G.save();return}
    if(selectFields.includes(k)) {
      const prev=p[k];
      p[k]=e.target.value;
      G.save();
      if(k==='stop'&&(p.stop==='mine'||prev==='mine')){
        G.render();
        document.querySelector(p.stop==='mine'?'[data-pl="limit"]':'[data-pl="stop"]')?.focus();
      }
    }
  });
  window.Plan={sceneAPI,replayTools:{followup,actor,said,fridayLabels:typeOptions.friday,resolveDecision},view,act,line:sceneLine,report:assessment,assessment,context:projection,assistant,paste};
})();


