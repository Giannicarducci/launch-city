/* Case Studio — source review, independent PM challenges and resumable practice.
   Data stays in the career save. Source links are never crawled. */
(() => {
  'use strict';
  let state, reading=false;
  const e = v=>G.esc(String(v??''));
  const icon = (k,n=18)=>G.icon(k,n);
  const button=(a,id,body,cls='btn',attrs='')=>`<button type="button" data-a="studio-${a}" data-id="${e(id)}" class="${cls}" ${attrs}>${body}</button>`;
  const init=s=>s.studio ||= {route:'browse',custom:[],runs:[],tab:'all',page:0};
  const idOf=c=>String(c.id);
  const cases=d=>[...d.custom,...(window.TrainingCases||[])];
  const lookup=(d,id)=>cases(d).find(c=>idOf(c)===id);
  const runFor=(d,id)=>d.runs.find(r=>r.id===id);
  const clean=(x,n)=>typeof x==='string'? x.trim().slice(0,n):'';
  const notify=t=>{G.toast(t);return false};
  const summarize=(text,limit)=>text.length<=limit?text:text.slice(0,limit-1).trimEnd()+'…';
  const caps={title:85,skill:45,role:60,scene:1200,question:450,twist:650,debrief:750};
  const labels={title:'Challenge title',skill:'Skill to practice',role:'Player role',scene:'Opening situation',question:'First decision',twist:'New information · simulated',debrief:'Coaching target · shown at the end'};
  const fields=Object.keys(caps);
  const top=()=>{if(typeof requestAnimationFrame==='function')requestAnimationFrame(()=>{
    const el=document.querySelector('.st-root');if(!el)return;
    const scroll=el.closest('.pane');if(scroll)scroll.scrollTop=0;
    el.querySelector('h1')?.focus({preventScroll:true});
  })};
  function route(d,r){d.route=r;top();return true}
  function validURL(value){
    try{
      const link=new URL(value);
      return ['http:','https:'].includes(link.protocol)&&!link.username&&!link.password?link.href:'';
    }catch{return ''}
  }
  function sources(c){
    if(!c.sources?.length)return '';
    return `<div class="st-sources"><span class="eyebrow">Source material</span>${c.sources.map(o=>{
      const url=validURL(o.url);
      return url?`<a href="${e(url)}" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">${icon('globe',16)} ${e(o.name||new URL(url).hostname)}</a>`:`<span>${e(o.name||'Personal notes')}</span>`;
    }).join('')}</div>`;
  }
  function view(s){
    state=s;
    const d=init(s);
    if(G.customCaseID){const id=String(G.customCaseID);G.customCaseID='';if(lookup(d,id))openRun(d,id)}
    const c=lookup(d,d.id),r=runFor(d,d.id);
    if(d.route==='play'&&(!c||!r))d.route='browse';
    if(d.route==='review'&&!d.draft)d.route='create';
    const body=d.route==='create'?create(d):d.route==='review'?review(d):d.route==='play'?play(d,c,r):browse(d);
    return `<div class="st-root">${body}</div>`;
  }
  const back=()=>button('browse','',icon('back',16)+' All challenges','st-link');
  const actions=()=>`<div class="st-actions">${back()}</div>`;
  function browse(d){
    const all=cases(d),started=d.runs.filter(r=>r.answers.length<3&&(r.answers.length||r.text));
    const tabs=[['all','All',all.length],['mine','My cases',d.custom.length],['active','In progress',started.length],['done','Completed',d.runs.filter(r=>r.report).length]];
    const set=all.filter(c=>{
      const r=runFor(d,idOf(c));
      return d.tab==='all'||(d.tab==='mine'&&d.custom.includes(c))||(d.tab==='active'&&started.includes(r))||(d.tab==='done'&&r?.report);
    });
    const pages=Math.max(1,Math.ceil(set.length/6));
    d.page=Math.min(d.page,pages-1);
    const resumable=!!(d.draft||d.src?.raw||d.src?.name);
    return `<div class="st-banner"><span class="eyebrow">Launch City &nbsp; / &nbsp; Practice</span>
      <h1 tabindex="-1">Case studio</h1><p>Practice a PM decision, defend it, then adapt when new evidence lands. Your career clock stays paused.</p>
      <div class="row wrap">${button('create','',icon(resumable?'docs':'plus')+(resumable?'Continue draft':'Build a challenge'))}</div></div>
      <div class="st-actions"><div class="st-filters" role="group" aria-label="Filter challenges">${tabs.map(([k,l,n])=>button('tab',k,l+' · '+n,'st-filter','aria-pressed="'+(k===d.tab)+'"')).join('')}</div>
      <span class="muted">Three rounds per case</span></div>
      <div class="st-grid">${set.slice(d.page*6,d.page*6+6).map((c,i)=>{
        const r=runFor(d,idOf(c));
        const resume=r&&(r.text||r.answers.length);
        const go=r?.report?'Debrief':resume?'Resume':'Play';
        const custom=d.custom.includes(c);
        return `<article class="st-card tone-${(custom?2:i)%3}">
          <div class="st-actions"><span class="st-skill">${icon(['target','chart','flag','bolt','users','book'][i],18)} ${e(c.skill)}</span>${custom?'<small>My case</small>':r?.report?icon('check',18):''}</div>
          <h2>${e(c.title)}</h2><p>${e(summarize(c.scene,122))}</p>
          <div class="st-actions"><span>${e(c.role)}</span>${button('open',c.id,icon(r?.report?'award':'play',16)+go,'btn alt','aria-label="'+go+' · '+e(c.title)+'"')}</div>
        </article>`;
      }).join('')}</div>${!set.length?`<div class="panel stack"><h3>${d.tab==='mine'?'Create your first challenge':'Nothing here yet'}</h3><p class="muted">${d.tab==='mine'?'Paste a case study, drop a file or import a challenge you exported.':'Start a case in the full collection. Your progress will appear here.'}</p><div>${d.tab==='mine'?button('create','','Open builder'):button('tab','all','View all challenges')}</div></div>`:''}
      ${pages>1?`<div class="st-actions st-pages">${button('page',d.page-1,icon('back',16)+' Previous','btn ghost',d.page?'':'disabled')}<span class="muted">${d.page+1} / ${pages}</span>${button('page',d.page+1,'Next '+icon('chevron',16),'btn ghost',d.page+1<pages?'':'disabled')}</div>`:''}`;
  }

  // Read only local files chosen by the learner. Subtitle metadata is not evidence.
  function normalize(text){
    return text.replace(/\r/g,'').replace(/^\uFEFF/,'').split('\n')
      .map(l=>l.trim()).filter(l=>l&&!/^(?:WEBVTT\b|NOTE\b|Kind:\s|Language:\s|\d+$|.*\d{1,2}:\d{2}.*-->\s*\d)/i.test(l))
      .map(l=>l.replace(/<[^>\n]{1,80}>/g,'').trim()).filter((l,i,a)=>l&&l!==a[i-1]).join('\n');
  }
  function sample(text){
    if(text.length<=5700)return text;
    return [0,.25,.5,.75,1].map(n=>{const i=Math.floor((text.length-1100)*n);return text.slice(i,i+1100)}).join('\n[…]\n');
  }
  const maxSource=300000;
  function sourceFields(d){
    const o=d.src;
    return `<div class="st-two"><label>Source name <small>Optional</small><input data-st-src="name" maxlength="120" value="${e(o.name)}" placeholder="Article, lecture or notes"></label>
      <label>Source URL <small>Optional</small><input data-st-src="url" type="url" maxlength="800" value="${e(o.url)}" placeholder="https://…"></label></div>`;
  }
  function create(d){
    const src=d.src ||= {raw:'',name:'',url:''};
    return `${actions()}<div class="stack"><span class="eyebrow">01 / Source</span><h1 tabindex="-1">Build a challenge</h1>
      <p class="muted">Use a de-identified case or transcript. The source stays in this browser. Links are for reference and don’t load the page.</p></div>
      <div class="st-edit"><div class="stack">
      <label class="st-drop" id="st-drop">${icon('docs',25)}<strong>${reading?'Reading file…':'Drop a file or choose from your device'}</strong>
      <span>PDF with text, TXT, MD, VTT, SRT or exported case JSON</span>
      <input id="st-local" type="file" accept=".pdf,.txt,.md,.vtt,.srt,.json" ${reading?'disabled':''}></label>
      ${d.error?`<p class="st-error" role="alert">${e(d.error)}</p>`:''}
      <label>Source text<textarea rows="8" maxlength="${maxSource}" data-st-src="raw" placeholder="Or paste a case with a customer problem, a decision and evidence…">${e(src.raw)}</textarea></label>
      <p class="st-small">Long documents use five excerpts from across the text for drafting. Trim to the relevant passage for more control.</p>${sourceFields(d)}</div>
      <aside class="panel stack"><span class="eyebrow">Draft method</span><h2>${AI.ready()?'On-device AI':'Guided template'}</h2>
      <p class="muted">${AI.ready()?'Your device will propose a brief, a decision and a fictional complication. Check the wording and every number before saving.':'The template starts with a source excerpt and prompts for human review. Enable local AI above for a tailored draft.'}</p>
      ${button('generate','',icon('docs')+' Draft from source','btn',reading?'disabled':'')}${button('blank','','Write from scratch','btn ghost',reading?'disabled':'')}
      ${d.draft?button('return-review','','Return to draft','btn ghost'):''}
      <p class="st-small">Importing JSON opens an editable draft. Only the case and its source reference are saved when you finish.</p></aside></div>`;
  }
  function copyFields(o){
    return Object.fromEntries(fields.map(k=>[k,clean(o?.[k],caps[k])]));
  }
  function review(d){
    const c=d.draft;
    const field=(k,rows)=>`<label>${labels[k]}${rows?`<textarea data-st-field="${k}" rows="${rows}" maxlength="${caps[k]}">${e(c[k])}</textarea>`:`<input data-st-field="${k}" maxlength="${caps[k]}" value="${e(c[k])}">`}</label>`;
    return `${actions()}<div class="stack"><span class="eyebrow">02 / Review · ${e(d.method)}</span><h1 tabindex="-1">Edit your challenge</h1>
      <p class="muted">Keep the opening grounded in your source. The new information is a fictional exercise. Verify any AI claims and remove private details.</p></div>
      <div class="st-edit"><div class="stack">${field('title')}<div class="st-two">${field('skill')}${field('role')}</div>${field('scene',5)}${field('question',3)}${field('twist',3)}${field('debrief',4)}
      ${sourceFields(d)}<div class="row wrap">${button('save','play',icon('play')+' Save & play')}${button('save','library','Save for later','btn alt')}</div></div>
      <aside class="panel stack"><span class="eyebrow">Check your source</span>${d.src.raw?`<div class="st-raw">${e(d.src.raw)}</div>`:'<p class="muted">No source text attached. You can add a source reference below the draft.</p>'}
      ${button('source','','Back to source','btn ghost')}${d.confirmDiscard?`<p>Remove this unsaved draft and its source text?</p>${button('discard','','Yes, discard','btn alt')}${button('keep','','Keep draft','btn ghost')}`:button('confirm','','Discard draft','st-link')}</aside></div>`;
  }
  function template(src,text){
    const lines=text.replace(/\s+/g,' ').split(/(?<=[.!?])\s+(?=[A-Z0-9])/);
    const signals=lines.filter(x=>/\d|research|customer|evidence|interview|user/i.test(x));
    const title=clean(src.name,72)||summarize(lines[0].replace(/^#+\s*/,''),65);
    return {title,skill:'Product judgment',role:'Product Manager',
      scene:summarize([...new Set([lines[0],...signals.slice(0,3),...lines.slice(1,3)])].join(' '),680),
      question:'What would you prioritize first? Name the user affected, a fact from the case and the alternative you would defer.',
      twist:'Your delivery window just shrank. A customer-facing teammate reports that one group of users may experience the problem differently. There is time for one test before the next decision.',
      debrief:'Separate what the source established from what is still a hypothesis. Compare the costs of acting and waiting. Specify the smallest test that could change your decision, who owns it and what result would stop the rollout.'};
  }
  function generate(s,d){
    const text=normalize(d.src.raw);
    if(text.length<40)return notify('Paste at least 40 characters of case material or write from scratch.');
    return AI.run(s,{title:'Drafting a playable case…',
      system:'Design a short role-playing exercise for a product manager. The reader has no access to the source. In scene, write 3 full sentences about the real problem, the affected users and the evidence from the notes. Keep the source facts intact. Preserve quantities exactly as provided. Do not infer a headcount from a fraction. In question, ask the reader to make a specific trade-off. In twist, introduce one hypothetical complication that forces a new decision. In debrief, give a practical way to check whether the decision helped. Supply a short title, skill and player role. Use fewer than 200 words overall.',
      input:{sourceName:d.src.name,material:sample(text),task:'Create the exercise. Start the scene with the product and describe what happened. Include source details in the same units, with no additional numbers.'},
      schema:Object.fromEntries(fields.map(k=>[k,'string']))},result=>{
        const c=copyFields(result);
        // A model may return a meeting label instead of an opening, or invent a baseline.
        // Keep useful generated prompts and replace only the unsupported opening in that case.
        const ok=fields.every(k=>c[k])&&c.question.length>=12&&c.twist.length>=12&&c.debrief.length>=12;
        const material=text.replace(/,/g,'');
        const numbers=x=>x.replace(/,/g,'').match(/\b\d+(?:\.\d+)?%?/g)||[];
        const unmatched=numbers(c.scene).some(n=>!numbers(material).includes(n));
        const okScene=c.scene.length>=82&&!unmatched;
        const fallback=template(d.src,text);
        d.draft=ok?{...c,scene:okScene?c.scene:fallback.scene}:fallback;
        d.method=ok?okScene?'AI suggestion':'AI suggestion · source excerpt':'Guided template';
        route(d,'review');
      });
  }

  function sourceData(d){
    const name=d.src.name.trim(), url=validURL(d.src.url.trim());
    if(d.src.url.trim()&&!url)return null;
    return name||url?[{name:name||new URL(url).hostname,url}]:[];
  }
  function clearDraft(d){
    delete d.draft;delete d.src;delete d.method;delete d.confirmDiscard;delete d.error;
  }
  function save(d,launch){
    const c=copyFields(d.draft);
    const missing=fields.find(k=>!c[k]);
    if(missing){
      document.querySelector('[data-st-field="'+missing+'"]')?.focus();
      return notify('Complete the '+labels[missing].toLowerCase()+' field first.');
    }
    const sources=sourceData(d);
    if(!sources)return notify('Use an http or https source URL, or leave the URL empty.');
    const id='personal-'+Date.now().toString(36)+'-'+d.custom.length;
    d.custom.unshift({...c,id,sources});clearDraft(d);
    d.page=0;d.tab='mine';
    if(launch)return openRun(d,id);
    G.toast('Challenge saved in My cases.');return route(d,'browse');
  }
  function exportCase(c,r,withAnswers){
    const payload={format:'launch-city.case.v1',challenge:{...copyFields(c),sources:c.sources||[]}};
    if(withAnswers)payload.practice={responses:r.answers,objection:r.push,feedback:r.report,reflection:r.reflection||''};
    const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}));
    a.href=url;a.download='Launch-City-'+(withAnswers?'Review-':'Case-')+(c.title.replace(/[^a-z0-9]+/ig,'-').slice(0,46)||'Personal')+'.json';
    document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),15000);
    return false;
  }
  async function accept(file){
    if(!file||reading||!state||state.studio?.route!=='create')return;
    const d=init(state);
    try{
      reading=true;d.error='';
      const ext=file.name.split('.').pop().toLowerCase();
      if(!['txt','md','srt','vtt','json','pdf'].includes(ext))throw Error('Choose a PDF, TXT, MD, VTT, SRT or exported JSON file.');
      if(file.size>(ext==='pdf'?20:2)*1024*1024)throw Error('Choose a PDF under 20 MB or a text file under 2 MB.');
      const zone=document.getElementById('st-drop');
      if(zone)zone.querySelector('strong').textContent='Reading file…';
      const raw=ext==='pdf'?await Bundles.pdf(file):await file.text();
      if(state.studio!==d||d.route!=='create')return;
      if(ext==='json'){
        let obj;
        try{const packet=JSON.parse(raw);obj=packet.challenge||packet}catch{throw Error('This file is not valid JSON.')}
        const c=copyFields(obj);
        if(!fields.every(k=>c[k]))throw Error('Choose a complete Launch City challenge JSON.');
        const ref=obj.sources?.[0];
        d.src={raw:'',name:clean(ref?.name,120),url:validURL(clean(ref?.url,800))};
        d.draft=c;d.method='Imported case';route(d,'review');
      }else{
        const body=normalize(raw);
        if(body.length<10)throw Error('No usable text found. Paste text directly for a scanned document.');
        if(body.length>maxSource)throw Error('The text exceeds 300,000 characters. Paste the section you want to practice.');
        d.src={raw:body,name:file.name.replace(/\.[^.]*$/,'').slice(0,120),url:''};
      }
    }catch(error){d.error=clean(error?.message,170)||'This file could not be read. Paste its text instead.'}
    finally{reading=false;if(state.studio===d)G.render()}
  }
  function openRun(d,id){
    if(!lookup(d,id))return false;
    if(!runFor(d,id))d.runs.push({id,text:'',answers:[],round:1});
    d.id=id;return route(d,'play');
  }
  const cues=[
    ['Evidence',/\d|\b(evidence|observ\w*|data|metric\w*|interview\w*|survey\w*|baseline|research|tested?|cohort|report\w*)\b/i,
      'I can’t tell what comes from the case and what’s a guess. What evidence would change your mind?',
      'Link a specific observation to your choice. Name one finding that would reverse it.'],
    ['Trade-off',/\b(defer\w*|instead|delay\w*|rather|stop\w*|forgo|wait|hold|pause|won.t|reject\w*|drop\w*|shelve\w*|sacrific\w*)\b/i,
      'If we back this, something has to give. What would you put on hold, and who feels that cost first?',
      'Compare a credible alternative and state what you are giving up.'],
    ['Outcome',/\b(measur\w*|conversion|retention|rate|outcome|success|adoption|completion|revenue|satisfaction|error\w*|latency|churn|track\w*|threshold|metric\w*)\b|%/i,
      'Suppose everyone agrees to your plan. How will we know it helped the people who need it?',
      'Pick an outcome, a baseline and a threshold that would trigger a change.'],
    ['Ownership',/\b(engineer\w*|support|lead|owner|team|product|design\w*|assign\w*|analyst\w*|marketing|sales|ops|researcher|i will|i.ll)\b/i,
      'Who is accountable if this goes wrong? Tell me how you would bring them into the decision.',
      'Give one person ownership and set the next review point.']
  ];
  function pushback(text){
    const gap=cues.find(([,re])=>!re.test(text));
    return gap?gap[2]:'What is the strongest objection to your plan? Give me a condition that would make you switch to your second choice.';
  }
  function guidedReport(r){
    const body=r.answers.join(' '),found=cues.filter(([,re])=>re.test(body)),missed=cues.filter(([,re])=>!re.test(body));
    return {
      strength:found.length?'Your wording signals '+found.map(c=>c[0].toLowerCase()).join(', ')+'. Check that these ideas actually support your decision.':'You recorded three calls. Make your reasoning visible by pointing to a specific fact.',
      risk:missed.length?'Check for a gap in '+missed[0][0].toLowerCase()+'. '+missed[0][3]:'A term can appear without a sound argument. What result would disprove the explanation you favored?',
      practice:r.answers[0].toLowerCase()===r.answers[2].toLowerCase()?'Your first and last responses match. Explain explicitly why the new information did not change your decision.':(missed[1]?.[3]||'Compare your first and last decisions. Underline the exact new fact that changed, or reinforced, your plan.')
    };
  }
  function submit(s,d,c,r){
    const text=r.text.trim(),step=r.answers.length;
    if(!text)return notify('Enter your own decision before continuing.');
    const commit=()=>{r.answers.push(text);r.text='';top()};
    if(step===0){
      return AI.run(s,{title:'Your manager is weighing the proposal…',
        system:'Respond as a skeptical but fair fictional manager. Ask one specific follow-up about an assumption, risk, stakeholder or trade-off in the player proposal. Max 45 words. Do not add facts or give a model answer.',
        input:{role:c.role,scene:c.scene,question:c.question,proposal:text},schema:{challenge:'string'}},result=>{
          r.push=clean(result?.challenge,520)||pushback(text);
          r.pushMode=result?'AI':'Guided';commit();
        });
    }
    if(step===1){commit();return true}
    if(step===2){
      return AI.run(s,{title:'Reviewing your decisions…',
        system:'Act as a PM mentor. Evaluate all three responses using only the supplied context. Give one justified strength, one specific risk and one concrete exercise to retry. Mention how the learner reacted to the new constraint. Do not reward word count, infer unreported outcomes or claim readiness for work. Write one short sentence per field.',
        input:{role:c.role,scene:c.scene,question:c.question,initial:r.answers[0],pushback:r.push,defense:r.answers[1],newInformation:c.twist,decision:text,teachingGoal:c.debrief},
        schema:{strength:'string',risk:'string',practice:'string'}},result=>{
          commit();r.report=result||guidedReport(r);r.mode=result?'AI':'Guided';
        });
    }
    return false;
  }
  function decisions(r){
    return `<div class="st-record">${r.answers.map((x,i)=>`<div>${i===1?`<p class="muted">${e(r.push)}</p>`:''}<span class="eyebrow">${['Opening decision','Your defense','Final decision'][i]}</span><p>${e(x)}</p></div>`).join('')}</div>`;
  }
  function recap(c,r){
    return `<div class="st-columns"><section class="stack"><div class="panel stack"><div class="st-actions"><h2>Coach’s review</h2><span class="pill">${e(r.mode)}</span></div>
      ${r.mode==='AI'?'<p class="st-small">AI feedback may miss context. Compare it with your own judgment.</p>':'<p class="st-small">Guided feedback checks words and patterns. It cannot judge the quality of your reasoning.</p>'}
      ${[['strength','What stood out'],['risk','Where to probe'],['practice','Try this next']].map(([k,l])=>`<div class="st-review"><h3>${l}</h3><p>${e(r.report[k])}</p></div>`).join('')}
      <label>What will you do differently at work?<textarea rows="3" maxlength="500" data-st-answer="reflection" placeholder="Save one action to try next time…">${e(r.reflection)}</textarea></label></div>
      <div class="row wrap">${button('replay','',icon('refresh')+' Replay') }${button('export-review','',icon('download')+' Export my review','btn alt')}</div></section>
      <aside class="stack"><div class="panel stack"><span class="eyebrow">Coaching target</span><p>${e(c.debrief)}</p></div>
      <details class="st-history" open><summary>This attempt</summary><p>${e(c.question)}</p>${decisions(r)}</details>
      <details class="st-history"><summary>Brief and fictional update</summary><p>${e(c.scene)}</p><p class="st-update">${e(c.twist)}</p></details>
      ${r.previous?`<details class="st-history"><summary>Previous attempt</summary>${decisions(r.previous)}<p>${e(r.previous.reflection)}</p></details>`:''}
      ${sources(c)}</aside></div>`;
  }
  function play(d,c,r){
    const step=r.answers.length;
    const head=`${actions()}<div class="st-actions"><div><span class="eyebrow">${e(c.role)} &nbsp; / &nbsp; Attempt ${r.round}</span><h1 tabindex="-1">${e(c.title)}</h1></div>${button('export','',icon('download',16)+' Export case','st-link')}</div>
      <ol class="st-steps">${['Decide','Defend','Adapt','Review'].map((l,i)=>`<li class="${step>=i?'done':''}" ${step===i?'aria-current="step"':''}><span>${i<step?icon('check',14):i+1}</span>${l}</li>`).join('')}</ol>`;
    if(r.report)return head+recap(c,r);
    const title=['Your first call','Your manager pushes back','The situation changes'][step];
    const prompt=[c.question,r.push,'What would you change or keep? Explain the trade-off, who owns the next step and how you will check the result.'][step];
    const lead=`<section class="panel stack"><span class="eyebrow">${d.custom.includes(c)?'Your case':'Fictional case'} · ${e(c.skill)}</span><p class="st-scene">${e(c.scene)}</p>${sources(c)}</section>`;
    return head+`<div class="st-columns"><aside class="stack">${step===0?lead:`<details class="st-history" open><summary>Case brief</summary><p>${e(c.scene)}</p>${sources(c)}</details><details class="st-history"><summary>Your earlier decisions</summary>${decisions(r)}</details>`}</aside>
      <section class="st-turn stack"><span class="eyebrow">${step===1?e(r.pushMode)+' · Simulated conversation':step===2?'Fictional update':'Round 01'}</span>
      <h2>${title}</h2>${step===2?`<p class="st-update">${e(c.twist)}</p>`:''}<label>${e(prompt)}<textarea data-st-answer="text" maxlength="950" rows="6" placeholder="${['I would…','Here’s what I’m willing to give up…','Given this change…'][step]}">${e(r.text)}</textarea></label>
      <div class="st-actions">${button('submit','',icon('send',17)+['Make the call','Defend my plan','Get feedback'][step])}<button type="button" class="btn alt" data-a="work-ai">Ask AI</button></div>
      </section></div>`;
  }
  function act(a,id,s){
    const d=init(s),c=lookup(d,d.id),r=runFor(d,d.id);
    if(reading&&d.route==='create'&&a!=='studio-browse')return notify('Finish reading the file first.');
    switch(a){
      case 'studio-browse':return route(d,'browse');
      case 'studio-tab':d.tab=id;d.page=0;return true;
      case 'studio-page':d.page=Math.max(0,Number(id));return route(d,'browse');
      case 'studio-create':return route(d,d.draft?'review':'create');
      case 'studio-source':return route(d,'create');
      case 'studio-return-review':return route(d,'review');
      case 'studio-open':return openRun(d,id);
      case 'studio-blank':d.draft=copyFields({role:'Product Manager'});d.method='Manual';return route(d,'review');
      case 'studio-generate':return generate(s,d);
      case 'studio-save':return save(d,id==='play');
      case 'studio-confirm':d.confirmDiscard=true;return true;
      case 'studio-keep':d.confirmDiscard=false;return true;
      case 'studio-discard':clearDraft(d);return route(d,'browse');
      case 'studio-submit':if(c&&r)return submit(s,d,c,r);break;
      case 'studio-replay':
        if(r?.report){
          const previous={push:r.push,answers:r.answers,reflection:r.reflection};
          Object.assign(r,{push:'',answers:[],text:'',reflection:'',report:null,previous,round:r.round+1});top();return true;
        }break;
      case 'studio-export':
      case 'studio-export-review':if(c)return exportCase(c,r,a==='studio-export-review');break;
    }
    return false;
  }
  document.addEventListener('input',ev=>{
    const d=state?.studio,t=ev.target,a=t.dataset;
    if(!d||!a)return;
    if(['name','url','raw'].includes(a.stSrc)&&d.src)d.src[a.stSrc]=t.value;
    else if(fields.includes(a.stField)&&d.draft)d.draft[a.stField]=t.value;
    else if(['reflection','text'].includes(a.stAnswer)&&d.route==='play')runFor(d,d.id)[a.stAnswer]=t.value;
    else return;
    G.save();
  });
  document.addEventListener('change',ev=>{if(ev.target.id==='st-local')accept(ev.target.files?.[0])});
  for(const event of ['dragover','dragleave','drop']){
    document.addEventListener(event,ev=>{
      const zone=ev.target.closest?.('#st-drop');
      if(!zone)return;
      ev.preventDefault();zone.classList.toggle('over',event==='dragover');
      if(event==='drop')accept(ev.dataTransfer?.files?.[0]);
    });
  }
  window.Studio={view,act};
})();

