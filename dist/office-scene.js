// The original cast, illustrated as adult full-body sprites in the Sol Bay office.
const OfficeScene=(()=>{
 'use strict'
 const targets={
  daniel:{x:235,y:350,label:'Daniel · Engineering'},camila:{x:440,y:350,label:'Camila · Support'},vanessa:{x:640,y:350,label:'Vanessa · Sales'},
  desk:{x:230,y:552,label:'Your desk · Workspace'},board:{x:150,y:208,label:'Sprint board · Noon brief'},
  lounge:{x:817,y:468,label:'Break room · Restore energy'},upgrade:{x:873,y:213,label:'Office upgrades'},exit:{x:490,y:564,label:'City · Leave HQ'}
 }
 const obstacles=[{x:175,y:185,w:135,h:115},{x:365,y:185,w:135,h:115},{x:548,y:185,w:140,h:115},{x:65,y:385,w:215,h:155},{x:735,y:225,w:225,h:103},{x:765,y:335,w:165,h:90},{x:20,y:205,w:110,h:150}]
 function person(key,x,y,player=false,life={}){
  return `<g id="${player?'of-player':'of-npc-'+key}" data-pose="${life.pose||'idle'}" data-facing="${life.facing||1}" data-frame="${life.frame||0}" class="of-sim-person ${player?'of-you':'of-npc of-npc-'+key}" transform="translate(${x} ${y})"><ellipse cy="1" rx="27" ry="7" fill="#241a21" opacity=".33" filter="url(#of-soft-shadow)"/><g class="of-person-body"><foreignObject x="-60" y="-168" width="120" height="170"><div xmlns="http://www.w3.org/1999/xhtml" class="of-cast-sprite of-cast-${key}"></div></foreignObject></g>${player?'<g class="of-player-marker"><circle cy="2" r="31" fill="none" stroke="#8dffe0" stroke-width="1.8" opacity=".9"/><path d="m0-184 6 7-6 7-6-7Z" fill="#a5ffe4"/></g>':''}</g>`
 }
 const prop=(type,x,y,w,h)=>`<foreignObject x="${x}" y="${y}" width="${w}" height="${h}"><div xmlns="http://www.w3.org/1999/xhtml" class="of-upgrade-prop of-prop-${type}"></div></foreignObject>`
 function upgrades(o){
  const has=id=>o.upgrades?.includes(id)
  return (has('plants')?prop('plant',294,246,75,112)+prop('plant',680,421,75,112):'')+
   (has('lounge')?prop('lamp',711,312,70,160):'')+
   (has('studio')?prop('studio',363,397,248,116):'')
 }
 function view(o,s){
  const p=o.player||{x:490,y:540},keys=['daniel','camila','vanessa'],icons={desk:'bag',board:'plan',lounge:'heart',upgrade:'plus',exit:'map'}
  const live=typeof OfficeLife!=='undefined'?OfficeLife.snapshot(o):{}
  const buttons=Object.entries(currentTargets(o)).map(([id,t])=>`<button type="button" class="of-hotspot of-hotspot-${id} ${o.selected===id?'selected':''}" data-a="office-target" data-id="${id}" style="left:${t.x/10}%;top:${t.y/6.5}%" aria-label="${t.label}"><span class="of-hotspot-dot">${G.icon(icons[id]||'chat',14)}</span><span class="of-hotspot-name">${keys.includes(id)?t.label.split(' · ')[0]:id==='desk'?'Your desk':id==='board'?'Sprint board':id==='upgrade'?'Upgrade':id==='exit'?'City':'Take a break'}</span>${keys.includes(id)?'<span class="of-activity-tag" aria-hidden="true">'+(live[id]?.activity||'At the office')+'</span><span class="of-smalltalk" aria-hidden="true">'+(live[id]?.speech||'')+'</span>':''}</button>`).join('')
  const people=[...keys.map(k=>({key:k,...targets[k],...live[k]})),{key:'player',...p}].sort((a,b)=>a.y-b.y)
  return `<div class="of-scene-shell" tabindex="0" aria-label="Walkable Afterglow office. Use WASD or arrow keys to move, E to interact, or select any marked person or station."><div class="of-scene-canvas"><svg class="of-scene-art" viewBox="0 0 1000 650" role="img" aria-label="Realistic illustrated Sol Bay waterfront office with the original Afterglow cast"><defs><filter id="of-soft-shadow"><feGaussianBlur stdDeviation="3"/></filter><linearGradient id="of-stone"><stop stop-color="#c4b39c"/><stop offset=".5" stop-color="#f0dfc4"/><stop offset="1" stop-color="#a39782"/></linearGradient><linearGradient id="of-leaf" x2=".9" y2="1"><stop stop-color="#708546"/><stop offset=".5" stop-color="#355a37"/><stop offset="1" stop-color="#14382e"/></linearGradient><linearGradient id="of-brass"><stop stop-color="#795c34"/><stop offset=".5" stop-color="#e1c78d"/><stop offset="1" stop-color="#806538"/></linearGradient><linearGradient id="of-walnut" x2="0" y2="1"><stop stop-color="#a77951"/><stop offset=".5" stop-color="#a07650"/><stop offset="1" stop-color="#785039"/></linearGradient><linearGradient id="of-monitor" x2="0" y2="1"><stop stop-color="#ce7a83"/><stop offset=".5" stop-color="#f3bd88"/><stop offset="1" stop-color="#5c5f83"/></linearGradient></defs><foreignObject width="1000" height="650"><div xmlns="http://www.w3.org/1999/xhtml" class="of-interior-art"></div></foreignObject>${upgrades(o)}<g id="of-people">${people.map(c=>person(c.key,c.x,c.y,c.key==='player',c)).join('')}</g></svg><div class="of-hotspots">${buttons}</div></div><div class="of-scene-caption"><span class="of-live-dot"></span> AFTERGLOW HQ <span>GOLDEN HOUR / SOL BAY</span></div><div class="of-scene-controls"><span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> Move</span><span><kbd>E</kbd> Interact</span><span>or click a station</span></div><div id="of-nearby" class="of-nearby" aria-live="polite"></div></div>`
 }
 const getObstacles=o=>o?.upgrades?.includes('studio')?[...obstacles,{x:363,y:453,w:248,h:55}]:obstacles
 const walkable=(o,p)=>Number.isFinite(p?.x)&&Number.isFinite(p?.y)&&p.x>=65&&p.x<=935&&p.y>=208&&p.y<=580&&!getObstacles(o).some(r=>p.x>r.x-13&&p.x<r.x+r.w+13&&p.y>r.y-8&&p.y<r.y+r.h+8)
 function safePosition(o,p){
  if(walkable(o,p))return p
  const origin={x:Number.isFinite(p?.x)?p.x:490,y:Number.isFinite(p?.y)?p.y:540}
  const clamp=p=>({x:Math.max(65,Math.min(935,p.x)),y:Math.max(208,Math.min(580,p.y))})
  const candidates=[clamp(origin),{x:490,y:540}]
  for(const r of getObstacles(o))candidates.push(...[{x:r.x-14,y:origin.y},{x:r.x+r.w+14,y:origin.y},{x:origin.x,y:r.y-9},{x:origin.x,y:r.y+r.h+9}].map(clamp))
  return candidates.filter(p=>walkable(o,p)).sort((a,b)=>Math.hypot(a.x-origin.x,a.y-origin.y)-Math.hypot(b.x-origin.x,b.y-origin.y))[0]||{x:490,y:540}
 }
 const target=(id,o)=>Object.hasOwn(targets,id)?{...targets[id],...(typeof OfficeLife!=='undefined'&&['daniel','camila','vanessa'].includes(id)?OfficeLife.target(o,id):{})}:null
 const currentTargets=o=>Object.fromEntries(Object.keys(targets).map(id=>[id,target(id,o)]))
 return {view,targets,target,currentTargets,obstacles,getObstacles,walkable,safePosition}
})()
