// Player wellbeing and practice progress. These signals do not grade a diagnosis.
const Player=(()=>{
  'use strict'
  const attributes={
    discovery:['Discovery','Notice what buyers and venue staff actually experience.','search'],
    analysis:['Analysis','Compare independent records and support a claim with evidence.','chart'],
    prioritization:['Prioritization','Turn findings into bounded work and explain a trade-off.','plan'],
    alignment:['Alignment','Seek useful perspectives and respond to people who need you.','users'],
    delivery:['Delivery','Check feasibility, assign responsibility and direct the launch.','flag'],
    learning:['Learning','Complete experiments, set follow-up checks and finish the week.','book']
  }
  const people={daniel:'Daniel',camila:'Camila',vanessa:'Vanessa',sofia:'Sofia',marcus:'Marcus',val:'Val'}
  const days={pay:5,count:3,learn:1,pilot:2,care:2,triage:2}
  const eligible=s=>!!(s?.started&&!s.quick&&!s.retry)
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,Number.isFinite(n)?n:min))
  const count=n=>clamp(Math.floor(Number(n)),0,1000000)
  const esc=x=>G.esc(String(x??''))
  const icon=(n,z=18)=>G.icon(n,z)
  const btn=(a,id,text,cls='btn',attrs='')=>'<button type="button" class="'+cls+'" data-a="'+a+'" data-id="'+esc(id)+'" '+attrs+'>'+text+'</button>'
  const labels=['Fractured','Guarded','Skeptical','Open','Receptive','Confident','Trusted']
  const meter=(label,value,max=100,cls='')=>'<span class="ps-meter '+cls+'" role="meter" aria-label="'+esc(label)+'" aria-valuemin="0" aria-valuemax="'+max+'" aria-valuenow="'+value+'"><i style="width:'+clamp(value/max*100,0,100)+'%"></i></span>'
  function usefulPeople(s){
    const keys={daniel:'tech',camila:'customer',vanessa:'sales',val:'venue',sofia:'roles',marcus:'goal'}
    return Object.keys(people).filter(k=>
      !!(s.met?.[k]&&s.ev?.[keys[k]])||
      (s.chat?.threads?.[k]||[]).some((m,n,thread)=>!m.mine&&!m.social&&!m.group&&m.saved&&s.ev?.[m.saved]&&thread.slice(0,n).some(p=>p.mine&&!p.social&&!p.group)))
  }
  function workload(s){
    const p=s.plan||{},order=Array.isArray(p.order)?p.order:[]
    return {slots:order.length,load:order.reduce((total,k)=>total+clamp(Number(p.custom?.[k]?.days??days[k]),0,30),0)}
  }
  function milestones(s){
    const ev=s.ev||{},p=s.plan||{},useful=usefulPeople(s),work=workload(s)
    const issues=(s.issues||[]).filter(j=>j?.title?.trim()&&j.criteria?.trim()&&j.owner&&Number(j.days)>0)
    const custom=Object.values(p.custom||{})
    const statedTradeoff=String(p.rationale||'').trim()||custom.some(j=>String(j?.tradeoff||'').trim())||issues.some(j=>String(j.tradeoff||'').trim())
    const responded=(s.alerts||[]).some(a=>a.observed>0&&['acknowledged','answered','repaired','unsafe'].includes(a.state))
    const list=[
      ['checkout','discovery','Checked the buyer’s checkout record',!!(s.incident?.checked||ev.test)],
      ['buyer','discovery','Collected a buyer account',!!(ev.customer||ev.tickets)],
      ['venue','discovery','Investigated the venue’s needs',!!ev.venue],
      ['records','analysis','Compared app events with paid orders',!!(ev.funnel&&ev.ledger)],
      ['economics','analysis','Reviewed the ticket economics',!!ev.model],
      ['sources','analysis','Attached evidence to the brief',(p.sources||[]).some(k=>!!ev[k])],
      ['task','prioritization','Wrote a task with an observable outcome',issues.length>0],
      ['capacity','prioritization','Built a three-priority plan within capacity',work.slots===3&&work.load>0&&work.load<=10&&!p.draft],
      ['tradeoff','prioritization','Recorded a trade-off',!!statedTradeoff],
      ['teammate','alignment','Asked a teammate for a useful finding',useful.length>0],
      ['perspectives','alignment','Collected a second teammate’s perspective',useful.length>1],
      ['request','alignment','Responded to an incoming work request',responded],
      ['feasibility','delivery','Checked technical findings and capacity',!!(ev.tech&&ev.bugs)],
      ['release','delivery','Assigned release responsibility and a stop rule',!!(p.owner&&p.stop)],
      ['friday','delivery','Directed the Friday launch',!!(p.friday||p.responses?.friday?.text)],
      ['experiment','learning','Completed the test purchase and refund',!!ev.test],
      ['followup','learning','Set an outcome measure and follow-up time',!!(p.metric&&p.date)],
      ['week','learning','Completed the week',s.phase==='done']
    ]
    return list.map(([id,attribute,label,done])=>({id,attribute,label,done,xp:20}))
  }
  function energy(s){
    const now=clamp(Number(s.min),550,720)
    // Replay break timing so rest taken at full energy cannot be banked for later.
    const seen=new Set(),breaks=(Array.isArray(s.log)?s.log:[]).filter(row=>{
      if(!['Team break','Personal break'].includes(row?.title)||!Number.isFinite(row.time)||row.time<555||row.time>now)return false
      const id=row.title+':'+row.time
      if(seen.has(id))return false
      seen.add(id);return true
    }).sort((a,b)=>a.time-b.time)
    let value=100,last=550
    for(const row of breaks){
      const start=Math.max(last,row.time-5)
      value=clamp(value-(start-last)*.35+20,0,100)
      last=row.time
    }
    return Math.round(clamp(value-(now-last)*.35,0,100))
  }
  function sync(s){
    if(!eligible(s))return null
    const all=milestones(s),known=new Set(all.map(m=>m.id))
    if(!s.playerProgress||s.playerProgress.version!==1)s.playerProgress={version:1,bankedXP:0,bankedStats:{},milestones:{}}
    const p=s.playerProgress
    p.bankedXP=count(p.bankedXP)
    if(!p.bankedStats||typeof p.bankedStats!=='object'||Array.isArray(p.bankedStats))p.bankedStats={}
    for(const key of Object.keys(attributes))p.bankedStats[key]=count(p.bankedStats[key])
    if(!p.milestones||typeof p.milestones!=='object'||Array.isArray(p.milestones))p.milestones={}
    for(const key of Object.keys(p.milestones))if(!known.has(key))delete p.milestones[key]
    for(const m of all)if(m.done&&!p.milestones[m.id])p.milestones[m.id]={time:clamp(Number(s.min),550,720)}
    const earned=all.filter(m=>!!p.milestones[m.id])
    const xp=p.bankedXP+earned.reduce((total,m)=>total+m.xp,0)
    const stats=Object.fromEntries(Object.keys(attributes).map(key=>{
      const points=p.bankedStats[key]+earned.filter(m=>m.attribute===key).length
      return [key,{points,rank:1+Math.floor(points/3),within:points%3}]
    }))
    const bonds=Object.keys(people).map(k=>({key:k,name:people[k],score:clamp(Number(s.relations?.[k]?.score||0),-3,3)}))
    const mean=bonds.reduce((sum,b)=>sum+b.score,0)/bonds.length
    const trust=Math.round((mean+3)/6*100)
    const open=(s.alerts||[]).filter(a=>['waiting','acknowledged','unsafe'].includes(a.state)).length
    return {xp,level:1+Math.floor(xp/80),within:xp%80,energy:energy(s),stats,earned,bonds,trust,trustLabel:labels[clamp(Math.round(mean)+3,0,6)],
      remaining:s.phase==='play'?Math.max(0,720-clamp(Number(s.min),550,720)):0,...workload(s),open}
  }
  function badge(s){
    const p=sync(s)
    if(!p)return ''
    return btn('player','',G.face('player',28)+'<span class="ps-badge-copy"><b>PM Lv. '+p.level+'<span class="ps-badge-title"> · Status</span></b><small>Energy '+p.energy+'</small>'+meter('Player energy',p.energy,100,p.energy<40?'low':'')+'</span>',
      'ps-badge'+(p.energy<40?' ps-tired':''),'aria-label="Player status · PM level '+p.level+' · Energy '+p.energy+' out of 100" title="Open your player status"')
  }
  function view(s){
    const p=sync(s)
    if(!p)return ''
    const canRest=s.phase==='play'&&s.min+5<=720&&p.energy<100
    const condition=p.energy>=75?'Fresh':p.energy>=40?'Tiring':'Running low'
    const status=p.load>10?'Your plan exceeds the team’s capacity.':p.open?p.open+' work '+(p.open===1?'request needs':'requests need')+' a reply.':s.phase==='done'?'Your week is complete.':p.earned.length?'You’re building momentum.':'Your first day is just beginning.'
    const resource=(ic,title,value,detail,bar='',cls='')=>'<article class="ps-resource '+cls+'"><span class="ps-resource-title">'+icon(ic)+title+'</span><strong>'+value+'</strong>'+bar+'<small>'+detail+'</small></article>'
    const recent=p.earned.slice().sort((a,b)=>(s.playerProgress.milestones[b.id]?.time||0)-(s.playerProgress.milestones[a.id]?.time||0)).slice(0,4)
    return '<div class="ps-root"><section class="ps-identity">'+G.face('player',84)+'<div><span class="eyebrow">YOUR CHARACTER</span><h3>'+esc(s.player||'Product manager')+'</h3><p>Product manager · Level '+p.level+'</p></div><span class="ps-level" aria-label="Player level '+p.level+'">'+p.level+'</span></section>'+
      '<section class="ps-growth"><div class="spread"><b>'+p.xp+' career XP</b><small>'+p.within+' / 80 to level '+(p.level+1)+'</small></div>'+meter('Experience toward next player level',p.within,80)+'<p>'+esc(status)+'</p></section>'+
      '<section class="ps-resources" aria-label="Current wellbeing and workload">'+
      resource('bolt','Personal energy',p.energy+'<em>/100</em>',condition+' · '+(s.phase==='play'?'Active game time uses energy.':'Last recorded Monday energy.'),meter('Personal energy',p.energy,100,p.energy<40?'low':''),p.energy<40?'ps-warning':'')+
      resource('clock','Morning time',p.remaining+'<em> min</em>',s.phase==='play'?'Until Sofia’s noon review.':'The morning investigation has ended.',meter('Morning minutes remaining',p.remaining,170))+
      resource('plan','Team workload',p.load+'<em>/10 days</em>',p.slots+' / 3 priorities selected.',meter('Selected team-days',p.load,Math.max(10,p.load),p.load>10?'low':''),p.load>10?'ps-warning':'')+
      resource('heart','Team trust',p.trust+'<em>/100</em>',esc(p.trustLabel)+' · average of six relationships.',meter('Average team trust',p.trust))+'</section>'+
      '<section class="ps-rest"><div><b>Take care of your energy</b><p>A five-minute break restores up to 20 energy. Reading, walking and free navigation use none. Energy does not lock your actions.</p></div>'+btn('player-break','',icon('moon')+' Take a break <small>5 min</small>','btn alt',canRest?'':'disabled')+'</section>'+
      '<section class="ps-attributes"><div class="spread"><h3>PM attributes</h3><small>Practice grows your profile</small></div><p class="ps-explain">Unique work milestones earn XP once per case. These levels track experience; Sofia assesses the quality of your choices separately after Friday.</p><div class="ps-stat-grid">'+Object.entries(attributes).map(([key,[title,about,ic]])=>{
        const stat=p.stats[key]
        return '<article class="ps-stat"><div class="spread"><span>'+icon(ic)+'<b>'+title+'</b></span><strong>Rank '+stat.rank+'</strong></div>'+meter(title+' progress toward next rank',stat.within,3)+'<p>'+esc(about)+'</p><small>'+stat.points+' '+(stat.points===1?'milestone':'milestones')+' · '+stat.within+' / 3 toward next rank</small></article>'
      }).join('')+'</div></section>'+
      '<section class="ps-bottom"><div><h3>Recent growth</h3><ul class="ps-recent">'+(recent.length?recent.map(m=>'<li>'+icon('check',16)+'<span>'+esc(m.label)+'</span><b>+20 XP</b></li>').join(''):'<li class="ps-empty">Your completed work will appear here.</li>')+'</ul></div><div><div class="spread"><h3>Your support network</h3>'+btn('team','','Trust history','ps-text')+'</div><div class="ps-bonds">'+p.bonds.map(b=>'<span>'+G.face(b.key,25)+'<b>'+b.name+'</b><small>'+labels[b.score+3]+'</small></span>').join('')+'</div></div></section></div>'
  }
  function act(a,id,s){
    if(a!=='player-break'||!eligible(s)||s.phase!=='play')return false
    const before=sync(s)
    if(before.energy>=100||!Number.isFinite(s.min)||s.min+5>720)return false
    if(!G.spend(5,'Personal break','You stepped away for five minutes to recover your energy.'))return false
    sync(s);G.modal?.('player');return true
  }
  function carry(s){
    const snapshot=sync(s)
    if(!snapshot)return undefined
    const old=s.playerProgress,completed=s.phase==='done'
    return {version:1,bankedXP:old.bankedXP+(completed?snapshot.earned.reduce((sum,m)=>sum+m.xp,0):0),
      bankedStats:Object.fromEntries(Object.keys(attributes).map(key=>[key,old.bankedStats[key]+(completed?snapshot.earned.filter(m=>m.attribute===key).length:0)])),milestones:{}}
  }
  return {sync,badge,view,act,carry}
})()
