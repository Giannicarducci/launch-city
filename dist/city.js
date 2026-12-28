// A city visit has a place, a purpose and activities using the existing career.
const City=(()=>{
 'use strict'
 const places={
  hq:{name:'Afterglow HQ',district:'Downtown',icon:'office',person:'daniel',role:'Engineering · Daniel Park',tag:'PLAN & DELIVER',purpose:'Run your team. Make a plan the company can deliver.',description:'Your office is the base for Monday. Manage the crew, compare business records, and prepare your three priorities for Sofia.',visit:'Enter HQ',activity:'Team, records & sprint planning',checks:[['funnel','App events'],['ledger','Paid orders'],['bugs','Backlog']]},
  club:{name:'Mirage',district:'Beach district',icon:'music',person:'val',role:'Venue partner · Val Santos',tag:'MEET THE CLIENT',purpose:'See what Friday needs at the door.',description:'Meet Val at the venue. Walk through the entrance plan, hear the client’s constraints, and try the ticket flow guests will use.',visit:'Visit Mirage',activity:'Venue walkthrough & ticket flow',checks:[['venue','Venue walkthrough'],['test','Checkout investigation']]},
  support:{name:'Support',district:'Pier 8',icon:'support',person:'camila',role:'Support lead · Camila Torres',tag:'UNDERSTAND THE BUYER',purpose:'Hear what happened on the customer’s side.',description:'Join Camila at the support desk. Read the weekend cases or listen to a buyer before deciding what the team should do next.',visit:'Visit Support',activity:'Customer cases & buyer calls',checks:[['tickets','Weekend cases'],['customer','Buyer’s story']]}
 }
 const own=(o,k)=>Object.hasOwn(o,k),esc=x=>G.esc(x),icon=(k,z=18)=>G.icon(k,z)
 const button=(a,id,label,cl='btn',disabled=false)=>'<button type="button" data-a="'+a+'" data-id="'+esc(id)+'" class="'+cl+'" '+(disabled?'disabled':'')+'>'+label+'</button>'
 function init(s){
  if(!s.city||s.city.version!==1)s.city={version:1,location:'hq',scene:'',visited:{hq:true}}
  const c=s.city
  if(!own(places,c.location))c.location='hq'
  if(!['club','support'].includes(c.scene))c.scene=''
  if(!c.visited||typeof c.visited!=='object'||Array.isArray(c.visited))c.visited={hq:true}
  if(!own(places,s.spot))s.spot=c.location
  return c
 }
 function arrive(s,id){
  if(!own(places,id))return false
  const c=init(s);c.location=id;c.scene=id==='hq'?'':id;c.visited[id]=true
  return true
 }
 const progress=(s,p)=>p.checks.filter(([k])=>!!s.ev?.[k]).length
 function evidence(s,p){return '<div class="ct-checks" aria-label="Evidence at '+esc(p.name)+'">'+p.checks.map(([k,title])=>'<span data-evidence="'+k+'" class="'+(s.ev?.[k]?'recorded':'')+'">'+icon(s.ev?.[k]?'check':'note',14)+'<b>'+title+'</b><small>'+(s.ev?.[k]?'Recorded':'Pending')+'</small></span>').join('')+'</div>'}
 function contact(p){return '<div class="ct-contact">'+G.face(p.person,42)+'<span><b>'+esc(Chat.people[p.person].name)+'</b><small>'+esc(Chat.people[p.person].role)+'</small></span><span class="ct-contact-dot" title="Available to talk"></span></div>'}
 function visited(c,id){return c.location===id?'<span class="ct-location-badge">'+icon('pin',13)+' You are here</span>':c.visited[id]?'<span class="ct-visited">'+icon('check',13)+' Visited</span>':''}
 function overview(s,c){
  const id=s.spot,p=places[id],remaining=Math.max(0,720-s.min)
  return '<main class="ct-root"><header class="ct-heading"><div><div class="eyebrow">SOL BAY / YOUR WORKDAY</div><h1>Choose your next stop<span>.</span></h1><p>Visit a place, do the work, then bring what you learn back to HQ.</p></div><div class="ct-current"><span>'+icon('pin',15)+' CURRENT LOCATION</span><b>'+places[c.location].name+'</b><small>'+remaining+' min until the noon brief</small></div></header><div class="ct-overview"><section class="ct-map"><div class="ct-map-title"><span>EXPLORE SOL BAY</span><b>One city. Three places to work.</b></div>'+Object.entries(places).map(([key,item])=>button('city-select',key,'<span class="ct-pin-icon">'+icon(item.icon,21)+'</span><span><b>'+item.name+'</b><small>'+item.district+'</small></span>'+(c.location===key?'<i aria-label="Current location"></i>':''),'ct-pin ct-pin-'+key+(id===key?' selected':''))).join('')+'<div class="ct-map-instruction">'+icon('info',15)+' Select a pin to preview a place. Choose Visit to enter.</div></section><section class="ct-preview ct-preview-'+id+'"><div class="ct-preview-image"><span class="ct-district">'+p.district+'</span>'+visited(c,id)+'</div><div class="ct-preview-body"><div class="eyebrow">'+p.tag+'</div><h2>'+p.name+'</h2><p class="ct-purpose">'+p.purpose+'</p>'+button('city-enter',id,icon(id==='hq'?'home':'chevron',18)+p.visit,'btn ct-enter')+'<p class="ct-description">'+p.description+'</p>'+contact(p)+'<div class="ct-available"><span>WHAT YOU CAN DO HERE</span><b>'+p.activity+'</b></div>'+evidence(s,p)+(id==='hq'?button('tool','analytics',icon('chart',16)+' Open analytics','btn ghost ct-secondary'):'')+'<small class="ct-free">Entering a place is free. Activities show their own time cost.</small></div></section></div><section class="ct-destinations" aria-label="City destinations">'+Object.entries(places).map(([key,item])=>'<article class="ct-destination '+(id===key?'selected':'')+'"><div><span class="eyebrow">'+item.district+'</span><h3>'+item.name+'</h3><p>'+item.activity+'</p></div><div class="ct-destination-foot"><span>'+progress(s,item)+' / '+item.checks.length+' findings recorded</span>'+button('city-enter',key,item.visit+' '+icon('chevron',15),'ct-link')+'</div></article>').join('')+'</section></main>'
 }
 function actionCard(a,id,ic,title,body,cost,disabled=false){return button(a,id,'<span class="ct-action-icon">'+icon(ic,23)+'</span><span><b>'+title+'</b><small>'+body+'</small></span><em>'+cost+'</em>','ct-action',disabled)}
 function destination(s,c){
  const id=c.scene,p=places[id],partner=id==='club',meeting=partner?'partner':'listening',cost=partner?20:15,done=!!s.meetings?.[meeting]
  const freeTest=!!(s.ev?.test||s.desk?.open||(s.incident?.trial&&s.incident.screen!=='pay'))
  const actions=partner?
   actionCard('call','val','chat','Talk to Val','Ask about the venue, the client request, or Friday’s door plan.','5 min / reply')+
   actionCard(done?'city-recap':'meetAsk','partner','users',done?'Review the walkthrough':'Walk the venue together',done?'Revisit Val’s notes or ask a follow-up.':'Spend time at the entrance and record the venue’s needs.',done?'Open recap':'20 min',!done&&s.min+20>720)+
   actionCard('go','incident','ticket','Try the ticket flow','Open the existing checkout replay and investigate the buyer’s experience.',freeTest?'Free replay':'10 min test',s.min+10>720&&!freeTest):
   actionCard('call','camila','chat','Talk to Camila','Ask what support has heard, or give the team a next step.','5 min / reply')+
   actionCard('tool','support','support','Read customer cases','Open the weekend inbox with the original support notes.',s.ev?.tickets?'Reviewed':'10 min to review',!s.ev?.tickets&&s.min+10>720)+
   actionCard(done?'city-recap':'meetAsk','listening','users',done?'Review the buyer call':'Listen to a buyer',done?'Revisit the conversation or ask Camila a follow-up.':'Hear a customer describe the checkout experience.',done?'Open recap':'15 min',!done&&s.min+15>720)
  return '<main class="ct-root ct-visit"><header class="ct-visit-nav">'+button('city-back','',icon('back',17)+' Back to city','btn ghost')+'<span>'+icon('pin',15)+' YOU ARE AT '+p.name.toUpperCase()+'</span>'+button('city-enter','hq',icon('home',17)+' Return to HQ','btn alt')+'</header><div class="ct-visit-layout"><section class="ct-place-art ct-place-'+id+'"><div class="ct-place-title"><span>'+p.district+' / Monday</span><h1>'+p.name+'</h1><p>'+p.purpose+'</p></div></section><section class="ct-place-work"><div class="eyebrow">'+p.tag+'</div><h2>Your visit starts here.</h2><p>'+p.description+'</p>'+contact(p)+'<div class="ct-actions">'+actions+'</div>'+evidence(s,p)+'<div class="ct-next">'+icon('flag',19)+'<span><b>Bring it back to the team.</b><small>Your notes stay with the career. Use them when setting priorities and preparing the noon brief.</small></span>'+button('city-enter','hq','Back to HQ '+icon('chevron',16),'ct-link')+'</div></section></div></main>'
 }
 function view(s){const c=init(s);return c.scene?destination(s,c):overview(s,c)}
 function act(a,id,s){
  if(s.phase!=='play')return false
  const c=init(s)
  if(a==='city-recap'){if(!['partner','listening'].includes(id)||!s.meetings?.[id])return false;G.modal('recap',id);return false}
  if(a==='city-select'){if(!own(places,id))return false;s.spot=id;return}
  if(a==='city-back'){c.scene='';G.go('map');return}
  if(a==='city-enter'){
   if(!own(places,id))return false
   const previous=c.location;arrive(s,id);s.spot=id
   if(previous!==id)G.record?.('Visited '+places[id].name,'Arrived in '+places[id].district+'.')
   G.go(id==='hq'?'hub':'map');return
  }
  return false
 }
 return {init,arrive,view,act,places}
})()
