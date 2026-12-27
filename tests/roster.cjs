// Exercise the actual menu, full-screen map and gameplay settings. No edits
// to a save are needed to change who acts or how they handle their turn.
const {start,state,storage}=require('./harness.cjs')
const assert=require('node:assert/strict')
const original=['alex','camila','daniel','jules','marcus','sofia','val','vanessa']
const newIds=['javi','cesarino','christina','joel']
const actorIds=[...original,...newIds].sort()
const moods=['auto','kind','driven','adversarial','quiet']
let g
function boot(clear=false){
 if(clear)for(const k of Object.keys(storage))delete storage[k]
 g=start()
}
function press(a,id=''){
 if(['cast','cast-exit'].includes(a)||a.startsWith('roster-')){
  const text=g.dialog.open?g.dialog.innerHTML:g.app.innerHTML
  const candidates=Array.from(text.matchAll(/<button [^>]*>/g),m=>m[0])
  assert(candidates.find(el=>el.includes('data-a="'+a+'"')&&el.includes('data-id="'+id+'"')&&!el.includes('disabled')),'Expected enabled '+a+' / '+id)
 }
 g.click(a,id)
}
const cast=(a,id='')=>press('roster-'+a,id)
const active=()=>Object.values(state().roster).filter(v=>v!=='quiet').length
function dismiss(){for(let i=0;i<6&&g.dialog.open;i++)g.click('dismiss')}
function map(){
 dismiss()
 press('settings')
 press('cast')
 assert.match(g.app.innerHTML,/Company map/)
}
boot(true)
press('cast')
assert.equal(state().started,false)
assert.deepEqual(Object.keys(state().roster).sort(),actorIds)
assert.equal(active(),12)
assert.equal((g.app.innerHTML.match(/data-a="roster-person"/g)||[]).length,15)
assert.match(g.app.innerHTML,/12<span> \/ 12<\/span>/)
assert.match(g.app.innerHTML,/aria-label="Javi reports to Daniel"/)
const roster=require('node:vm').runInContext('Roster',g.ctx)
const saved=Object.fromEntries(original.map((k,i)=>[k,moods[i%moods.length]]))
const legacy={roster:{...saved},castNotes:{jules:'Protect access.'}}
assert.deepEqual(roster.settings(legacy),{...saved,...Object.fromEntries(newIds.map(k=>[k,'auto']))})
assert.equal(legacy.castNotes.jules,'Protect access.')
assert.equal(Object.keys(roster.settings({roster:null})).length,12)
// Check both directions. The relationship button opens the associated profile
// and a stale click or an unknown name cannot replace the selection.
const people={
 javi:['Javi Doraz','Software Developer','daniel','Daniel Park','Reports to'],
 cesarino:['Cesarino Montereal','Project Manager','christina','Christina Gracia','Ex-partner'],
 christina:['Christina Gracia','Scrum Master','cesarino','Cesarino Montereal','Ex-partner'],
 joel:['Joel Clervant','Product Strategy Lead','sofia','Sofia Reyes','Strategy partner']
}
const visibleName=()=>g.app.innerHTML.match(/<h2>([^<]+)<\/h2>/)[1]
const notes={}
for(const [k,[name,job,to,other,bond]] of Object.entries(people)){
 cast('person',k)
 assert.equal(visibleName(),name)
 assert(g.app.innerHTML.includes('<b>'+job+'</b>'))
 assert(g.app.innerHTML.includes(bond+' · '+other.split(' ')[0]))
 assert(g.app.innerHTML.includes('data-portray="'+k+'"'))
 assert(g.app.innerHTML.includes('ro-inspect'))
 notes[k]=name+' · direct and curious'
 g.input({portray:k},notes[k])
 g.click('roster-link','mentor')
 assert.equal(visibleName(),name)
 cast('link',to)
 assert.equal(visibleName(),other)
 cast('link',k)
 assert.equal(visibleName(),name)
 assert(g.app.innerHTML.includes(notes[k]))
 cast('map')
 assert(!g.app.innerHTML.includes('ro-inspect'))
}
assert.deepEqual(state().castNotes,notes)
// Next and previous let a phone user edit all 15 cards without returning to the tree.
cast('person','marcus')
const seen=new Set()
for(let i=0;i<15;i++){
 seen.add(visibleName())
 cast('step','next')
}
assert.equal(seen.size,15)
assert.equal(visibleName(),'Marcus Cole')
cast('step','prev')
assert.equal(visibleName(),'Rae Morgan')
cast('person','javi')
cast('mode','quiet')
assert.equal(active(),11)
cast('undo')
assert.equal(visibleName(),'Javi Doraz')
assert.equal(active(),12)
assert.equal(state().castNotes.javi,notes.javi)
cast('map')
for(const id of ["player","mentor","joshune"]){
 cast('person',id)
 assert.match(g.app.innerHTML,/Fixed role/)
 assert.doesNotMatch(g.app.innerHTML,/data-a="roster-mode"/)
 g.click('roster-mode','quiet')
 assert.equal(active(),12)
}
for(const k of actorIds){
 cast('person',k)
 if(k==='jules'){
  assert.match(g.app.innerHTML,/openly queer/)
  assert.match(g.app.innerHTML,/They \/ them/)
 }
 const lines=new Set()
 for(const mode of moods){
  cast('mode',mode)
  lines.add(g.app.innerHTML.match(/class="ro-quote" aria-live="polite">([^<]+)/)[1])
  assert.equal(state().roster[k],mode)
 }
 assert.equal(lines.size,5,k+' behavior previews')
 cast('map')
}
assert.equal(active(),0)
g.click('roster-count','less')
assert.equal(active(),0)
for(let n=1;n<=actorIds.length;n++){
 cast('count','more')
 assert.equal(active(),n)
 assert(g.app.innerHTML.includes(' · Adversarial.</b>'))
}
assert(Object.values(state().roster).every(v=>v==='adversarial'))
cast('preset','default')
assert(Object.values(state().roster).every(v=>v==='auto'))
cast('preset','learn')
assert.equal(active(),4)
assert.deepEqual(Object.entries(state().roster).filter(([,v])=>v!=='quiet').map(([k])=>k).sort(),['camila','daniel','sofia','val'])
cast('preset','rivalry')
assert.deepEqual(newIds.map(k=>state().roster[k]),['adversarial','driven','adversarial','driven'])
assert.equal(active(),12)
cast('undo')
assert.equal(active(),4)
cast('person','jules')
cast('mode','driven')
const customized=state().roster
press('cast-exit')
boot()
press('cast')
assert.deepEqual(state().roster,customized)
assert.deepEqual(state().castNotes,notes)
g.click('roster-person','__proto__')
g.click('roster-mode','constructor')
assert.deepEqual(state().roster,customized)
press('cast-exit')
press('start')
assert.equal(state().min,550)
assert.deepEqual(state().roster,customized)
press('nav','map')
press('city-visit','club')
dismiss()
assert.equal(state().min,575)
const past=state().company.events
assert(past.length>0&&past.every(e=>customized[e.k]!=='quiet'))
map()
cast('person','jules')
cast('mode','quiet')
press('cast-exit')
assert.equal(state().min,575)
assert.deepEqual(state().company.events,past)
require('./city.cjs').playSite(g,'club')
press('city-map')
press('city-pick','hq')
press('city-visit','hq')
dismiss()
assert.equal(state().min,600)
assert(!state().company.events.some(v=>v.k==='jules'))
press('restart')
press('confirmRestart')
assert.equal(active(),4)
assert.equal(state().roster.jules,'quiet')
assert.deepEqual(state().castNotes,notes)
for(const [mode,move] of [['kind','access'],['adversarial','names'],['driven','labor'],['quiet',undefined]]){
 boot(true)
 press('cast')
 for(let i=0;i<actorIds.length;i++)cast('count','less')
 cast('person','jules')
 cast('mode',mode)
 press('cast-exit')
 press('start')
 press('nav','map');press('city-visit','club');dismiss()
 require('./city.cjs').playSite(g,'club')
 press('city-map');press('city-pick','support');press('city-visit','support');dismiss()
 assert.deepEqual(state().company.events.map(v=>v.id),move?[move]:[])
}
console.log('Roster passed · menu, live settings, 12 people, 3 fixed roles, relationship links, custom direction, previous saves, all behaviors, 0–12 active, undo, reload, preserved history and different Office interventions.')

