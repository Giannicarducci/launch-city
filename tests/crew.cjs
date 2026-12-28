// New hires share a shift with the old office. Preserve active saves and private boundaries.
const {start,state,storage}=require('./harness.cjs')
const assert=require('node:assert/strict')
const vm=require('node:vm')
const hires=['javi','cesarino','christina','joel']
function fresh(){
 for(const k of Object.keys(storage))delete storage[k]
 const g=start(), C=vm.runInContext('Company',g.ctx)
 let s
 const orig=C.prepare;C.prepare=(v,...rest)=>{s=v;return orig(v,...rest)}
 g.click('start')
 return {g,C,s,x:s.company}
}
{
 const {g,C,s,x}=fresh()
 const c=g.click
 const close=()=>{for(let i=0;i<5&&g.dialog.open;i++)c('dismiss')}
 x.seed=17;s.roster={javi:'driven',cesarino:'adversarial',joel:'driven',christina:'adversarial'}
 const advance=t=>{close();g.ctx.G.spend(t-s.min,'Check','');close();g.ctx.G.render()}
 advance(620);c('nav','office')
 const f=k=>x.events.find(v=>v.k===k)
 assert.equal(f('javi').reply.k,'daniel')
 assert.equal(f('cesarino').reply.k,'christina')
 assert.equal(f('christina').reply.k,'cesarino')
 assert(g.app.innerHTML.includes('I dated this man.'))
 c('office-help','cesarino')
 assert.equal(s.min,635);assert.equal(x.peerRapport.cesarino,1)
 advance(640);c('nav','office')
 assert.equal(f('joel').id,'lead')
 assert.equal(f('joel').reply.k,'sofia')
 assert(g.app.innerHTML.includes('Leading a strong pitch earns +1 reputation.'))
 c('office-help','joel')
 assert.equal(s.min,640)
 g.ctx.G.gain('ledger','Payment reconciliation','Settled orders checked against app events.','Finance')
 c('office-help','joel')
 assert.equal(s.min,655)
 assert.equal(x.peerRapport.joel,1)
 assert.equal(C.led(s),2)
 assert.equal(state().company.events.find(q=>q.k==='joel').answer,640)
 assert(g.app.innerHTML.includes('You open the board pitch.'))
 close();c('office-joel')
 c('office-draft','joel|PRIVATE_DRAFT')
 assert.equal(state().company.drafts.joel,'PRIVATE_DRAFT')
 assert(!C.context(s,'sofia').includes('PRIVATE_DRAFT'))
}
{
 const {s,x,C}=fresh()
 // v6: the old first five people have already acted by 10:15.
 x.roster=x.roster.filter(k=>!hires.includes(k))
 x.hours=[560,575,585,595,610,630,650,665]
 s.min=615;C.tick(s)
 const old=JSON.stringify(x.events)
 delete x.hours;delete x.peerRapport;delete x.peers
 C.init(s);C.init(s)
 assert.equal(x.cursor,5);assert.equal(JSON.stringify(x.events),old)
 assert.deepEqual([...x.hours],[560,575,585,595,610,620,630,640,650,665])
 assert.deepEqual([...x.roster].filter(k=>hires.includes(k)),['christina','joel'])
 for(const k of hires)assert.equal(x.peerRapport[k],0)
 C.tick(s,720);C.tick(s,720)
 assert.equal(new Set(x.events.map(v=>v.k)).size,10)
 assert.equal(x.events.length,10)
}
{
 const {s,x,C,g}=fresh(),c=g.click
 c('standup-open');c('standup-invite','javi');c('standup-invite','joel')
 c('standup-topic','quality');c('standup-start','guided')
 assert.equal(C.led(s),0)
 c('standup-ask','joel');c('standup-decide','0')
 const signed=x.standup.held[0].decision
 assert.equal(C.led(s),1)
 assert(C.proof(s).voice)
 assert(C.context(s,'joel').includes(signed))
 assert(C.context(s,'javi').includes(signed))
 assert(!C.context(s,'val').includes(signed))
 s.roster={daniel:'quiet',camila:'quiet',javi:'driven'}
 C.tick(s,570)
 assert(!x.events.find(v=>v.k==='javi').reply)
}
console.log('Crew passed · witnessed replies, evidence and meeting memory, draft saves, v6 migration and off-duty roles.')
