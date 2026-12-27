const {start}=require('./harness.cjs'),vm=require('node:vm'),assert=require('node:assert/strict')
const g=start(),[C,R]=vm.runInContext('[Campaign,Reach]',g.ctx)
const sample=(level,n)=>{vm.runInContext('Math.random=()=>'+(n/500),g.ctx);const s={min:550,read:{},ev:{},log:[],player:'Sam',phase:'play'};C.enter(s,level,true);return s}
const counts={}
for(const level of Object.keys(R.stories).map(Number)){
 let rates=new Set
 for(let i=1;i<=120;i++){
  let s=sample(level,i),d=s.campaign.reach
  C.act(s,'tab','reach');assert.match(C.view(s),/Audience research/)
  assert(!R.act(s,'post'))
  for(const a of ['creative-'+(i%3),'channel-'+(Math.floor(i/3)%3),'objective-'+(Math.floor(i/9)%3),'post'])assert(R.act(s,a))
  assert(d.post.impressions>=d.post.clicks&&d.post.clicks>=d.post.qualified&&d.post.qualified>=d.post.leads)
  assert.equal(d.post.hot,d.post.impressions>=Math.max(5000,4*d.prior.followers))
  assert(!R.act(s,'post'));assert(!R.act(s,'creative-1'))
  let copy=JSON.parse(JSON.stringify(s))
  for(const mode of ['limit','rescue','boost','target']){
   const t=JSON.parse(JSON.stringify(copy)),b=t.world.cash
   assert(R.act(t,mode));assert(!R.act(t,'limit'))
   if(t.campaign.level>=3){
    const q=R.incident(t)
    assert(q&&q.answers.length===3&&new Set(q.answers).size===3)
    assert(!R.ready(t));assert(R.act(t,'call-'+q.key));assert(R.ready(t))
   }
   const final=R.settle(t,{score:4})
   assert.equal(t.world.cash,b+final.effects.cash)
   assert.equal(t.world.cash,s.campaign.opening.cash+final.revenue-d.post.cost-final.extra-final.burn)
   assert(final.activated<=final.slots&&final.activated<=final.prospects)
   assert(t.career.audience.retained>=0)
   if(final.backlash)assert(final.failure)
   if(mode!=='boost')assert(final.prospects<=d.post.qualified)
   R.settle(t,{score:4});const snap=JSON.stringify(t);R.settle(t,{score:0});assert.equal(JSON.stringify(t),snap)
   if(mode==='limit')assert.equal(final.over,0)
   rates.add((final.hot?'viral':'quiet')+(final.meets?'+':'-'))
   if(final.backlash)rates.add('surge')
   if(final.failure&&!final.hot)rates.add('miss')
  }
 }
 counts[level]=[...rates].sort()
 for(const expected of ['quiet+','quiet-','viral+','viral-','surge','miss'])assert(rates.has(expected),'Missing L'+level+' '+expected)
}
console.log('Social simulation · 480 outcomes per role',counts)
