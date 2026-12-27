const {start}=require('./harness.cjs'), vm=require('node:vm'), assert=require('node:assert/strict')
const g=start(),[C,R]=vm.runInContext('[Campaign,Reach]',g.ctx)
const init=(level,seed)=>{const s={version:2,min:550,ev:{},read:{},log:[],phase:'play',player:'You'};C.enter(s,level,true);s.campaign.seed=seed;delete s.campaign.reach;R.boot(s);C.act(s,'tab','reach');return s}
const modes=['limit','rescue','boost','target']
const sigName=['demo/news','crowd/feed','host/creator','demo/feed','crowd/creator','host/news']
const cap=(v,a=0,b=100)=>Math.max(a,Math.min(b,v))
const totals={}
function add(target,k,v=1){
 target[k]=(target[k]||0)+v
 totals[k]=(totals[k]||0)+v
}
const copy=o=>JSON.parse(JSON.stringify(o))
const cfg={seeds:300,settlements:72}
for(const level of [2,3,4,5,6,7,8]){
 const stats={},qnames=new Set(),followups=new Set()
 const s=init(level,1), x=s.campaign
 for(let seed=1;seed<=cfg.seeds;seed++){
   x.seed=seed
   const warm=seed%3===0
   const prior=s.career.audience={followers:warm?500+seed*12:1200,retained:warm?seed:0,debt:warm?seed%11:0,momentum:warm?(seed%7)-3:0,last:''}
   s.people.capacity=seed%2;s.world.morale=warm?seed%101:55
   for(let cr=0;cr<3;cr++)for(let ch=0;ch<3;ch++)for(let ob=0;ob<3;ob++){
    delete x.reach;s.world.cash=26200;R.boot(s)
    const pending=s.world.cash
    for(const a of ['creative-'+cr,'channel-'+ch,'objective-'+ob,'post'])assert(R.act(s,a),a)
    const d=x.reach, p=d.post
    assert(!R.act(s,'post')&&!R.act(s,'channel-0'))
    assert.equal(p.cost,[0,100,420][ch]);assert.equal(s.world.cash,pending-p.cost)
    assert(p.impressions>=p.clicks&&p.clicks>=p.qualified&&p.qualified>=p.leads&&p.leads>=0)
    assert.equal(p.hot,p.impressions>=Math.max(5000,prior.followers*4))
    assert.equal(Math.max(...p.trend),100)
    add(stats,'campaigns')
    for(let j=0;j<4;j++){
      let prev=null
      for(let score=0;score<=4;score++){
       const r=R.outcome(s,{score},modes[j])
       assert.equal(r.extra,[0,240,360,120][j])
       assert.equal(r.effects.cash,r.revenue-r.extra-r.burn)
       assert.equal(r.revenue,r.activated*28)
       assert(r.served>=0&&r.served<=r.slots&&r.activated<=r.served&&r.activated<=r.prospects)
       assert(r.activated>=0&&r.lost>=0&&r.lost<=prior.retained&&r.queued>=0&&r.over>=0)
       assert(r.prospects<=p.qualified*(j===2?2:1))
       assert(!r.backlash||r.failure)
       if(j<=1)assert.equal(r.over,0)
       assert(r.followers>=0&&r.followers<=p.clicks*(j===2?2:1))
       if(prev){
        assert(r.activated>=prev.activated&&r.revenue>=prev.revenue&&r.net>=prev.net)
        assert(r.lost<=prev.lost)
        assert(!r.failure||prev.failure)
        if(r.activated>prev.activated)add(stats,'improves')
       }
       assert(r.hot===p.hot);assert(r.meets===(r.activated>=p.goal))
       assert(!/undefined|NaN/.test(r.headline));assert(Number.isFinite(r.growth))
       add(stats,'outcomes');add(stats,(p.hot?'viral':'quiet')+(r.meets?'Win':'Miss'))
       if(r.backlash)add(stats,'surge')
       if(r.failure)add(stats,'blocked')
       if(r.failure&&!r.hot)add(stats,'blockedQuiet')
       if(r.effects.cash-p.cost<0)add(stats,'negativeCash')
       if(r.effects.trust<0)add(stats,'lostTrust')
       if(r.lost>0)add(stats,'churn')
       if(r.meets&&r.effects.cash-p.cost>0)add(stats,'profitableWin')
       prev=r
      }
    }
    assert.equal(s.world.cash,pending-p.cost)
   }
 }
 for(const key of ['quietWin','quietMiss','viralWin','viralMiss','blocked','blockedQuiet','negativeCash','surge','lostTrust','churn','profitableWin','improves'])assert(stats[key]>0,key)
 for(let i=1;i<=cfg.settlements;i++){
  const s=init(level,i),before=s.world.cash
  if(i%5===0){
   delete s.campaign.reach;s.campaign.step=3;R.migrate(s);assert(s.campaign.reach.post.auto)
   const snap=JSON.stringify(s);R.migrate(s);assert.equal(snap,JSON.stringify(s))
  }else{
   for(const a of ['creative-'+(i%3),'channel-'+(Math.floor(i/3)%3),'objective-'+(Math.floor(i/9)%3),'post'])assert(R.act(s,a))
  }
  assert(!R.ready(s));assert(R.view(s).includes('Choose one response'))
  for (const mode of modes){
   const v=copy(s);assert(R.act(v,mode));assert(!R.act(v,'target'))
   const q=R.incident(v)
   if(q){assert(!R.ready(v));qnames.add(q.title);followups.add(q.text);assert.equal(new Set(q.answers).size,3)}
   assert.equal(!!q,level>2)
   assert.equal(R.view(v).includes('unauthorized transfer blocks'),level===8&&v.campaign.reach.post.hot)
   for(const index of q?[0,1,2]:[-1]){
    const t=copy(v), correct=!q||index===q.key
    if(q){
     assert(!R.act(t,'call-3'));assert(R.act(t,'call-'+index))
     assert(!R.act(t,'call-'+((index+1)%3)))
    }
    assert(R.ready(t))
    const score=i%5, unadjusted=R.outcome(t,{score}),w=copy(t.world)
    const r=R.settle(t,{score})
    const cost=t.campaign.reach.post.cost
    const veto=level===8&&t.campaign.reach.post.hot&&!correct
    if(veto){assert(r.failure&&r.note.includes('council stopped'));add(stats,'refused')}
    assert.equal(r.lines[6],r.note)
    assert.equal(r.delay,!r.failure&&!r.meets&&r.effects.cash-cost < -200)
    if(r.delay)add(stats,'delayed')
    add(stats,'settled')
    if(q)add(stats,correct?'correct':'incorrect')
    assert.equal(t.world.cash,before+r.revenue-cost-r.extra-r.burn-(correct?0:160))
    assert.equal(t.world.cash,before-cost+r.effects.cash)
    assert.equal(r.rep,unadjusted.rep-(correct?0:1))
    assert.equal(t.world.trust,cap(w.trust+unadjusted.effects.trust+(q?(correct?1:-2):0)))
    for(const k of ['growth','morale','quality'])assert.equal(t.world[k],cap(w[k]+r.effects[k]))
    if(q){
     assert.equal(r.followup.good,correct);assert.equal(t.career.pressMemory.earned,correct)
     assert.equal(r.followup.choice,q.answers[index])
     const key=r.followup.person
     const diff=t.world.staff[key].bond-w.staff[key].bond
     assert.equal(diff,correct?3:-4)
    }
    const audience=t.career.audience
    assert.equal(audience.retained,r.net);assert.equal(audience.followers,1200+r.followers)
    assert(audience.debt>=0&&audience.debt<=10)
    const txt=JSON.stringify(t)
    R.settle(t,{score:0});assert.equal(txt,JSON.stringify(t))
    const text=R.report(r)
    assert(!/\b(undefined|NaN|null)\b/.test(text))
    const net=t.world.cash-before
    const money=(net<0?'−':'')+'$'+Math.abs(net).toLocaleString('en-US')
    assert(r.headline.endsWith(money+' net'))
    if(level<8&&i%11===0){
      const next=copy(t)
      C.enter(next,level+1,true)
      assert.equal(next.campaign.reach.prior.followers,audience.followers)
      assert.equal(next.campaign.reach.prior.debt,audience.debt)
      if(q)assert.equal(next.campaign.reach.echo.earned,correct)
      add(stats,'handoffs')
    }
   }
  }
 }
 add(stats,'questions',followups.size)
 console.log('L'+level,JSON.stringify(stats),[...qnames].join(' / '))
}
console.log('TOTAL',JSON.stringify(totals))
