// This driver uses the records and action labels visible in the dialog.
// It never looks up the saved secret to choose the response.
'use strict'
const {start,state,storage}=require('./harness.cjs')
const assert=require('node:assert/strict'),vm=require('node:vm')
function reset(){for(const key of Object.keys(storage))delete storage[key]}
const rules=[
 [/Authorization only/,'Track the hold'],[/Two different settlement IDs/,'Send Finance both'],
 [/No transfer is recorded/,'Refresh the reader'],[/replacement was accepted/,'Verify the current holder'],
 [/18 holds expired/,'Replay the failed'],[/signed group block/,'Confirm the group cutoff'],
 [/already in the first file/,'Deduplicate'],[/40 distinct new/,'Report new settlements'],
 [/never left Afterglow/,'Retry the original'],[/suppression rule/,'Respect the opt-out'],
 [/No request left/,'Contain the new request'],[/Entitlement upgraded/,'Refresh the saved entitlement']
]
function handoff(g,{miss=false,from='',check=true}={}){
 const c=g.click
 c('dispatch-open',from)
 const before=g.dialog.innerHTML
 const ref=before.match(/data-a="dispatch-check" data-id="([^"]+)"/)?.[1]
 assert(ref)
 assert(!rules.some(([re])=>re.test(before)),'unopened record leaked')
 if(check)c('dispatch-check',ref)
 const html=g.dialog.innerHTML
 assert(!html.includes('{n}'))
 const rule=rules.find(([re])=>re.test(html))
 assert(rule,html.replace(/<[^>]*>/g,' ').slice(0,460))
 const opts=Array.from(html.matchAll(/data-a="dispatch-pick" data-id="([^"]+)"[^>]*>([\s\S]*?)<\/button>/g))
 assert.equal(opts.length,2)
 const choice=opts.find(m=>m[2].includes(rule[1])!==miss)
 assert(choice)
 c('dispatch-pick',choice[1])
 c('dispatch-sign',ref)
 assert.match(g.dialog.innerHTML,/Handed off at/)
 if(from)c('dispatch-return')
 else c('dismiss')
 return rules.indexOf(rule)
}
module.exports={handoff}
if(require.main===module){
 const reached=new Set(),varieties=new Set(),openings=new Set(),orders=new Set()
 for(let i=0;i<128;i++){
  reset()
  const g=start(i%2?.9:.1),c=g.click
  vm.runInContext('Math.random=()=>'+(i+1)+'/131',g.ctx)
  c('start')
  const [D,C]=vm.runInContext('[Dispatch,Company]',g.ctx)
  const s=state()
  assert.equal(s.variant,i%2)
  openings.add(s.company.caseId+'-'+s.variant)
  c('nav','office')
  assert.match(g.app.innerHTML,/dispatch-open/)
  c('dispatch-open')
  const ref=state().company.dispatch.ref
  c('dispatch-pick',ref+'|0');c('dispatch-sign',ref)
  assert.equal(state().company.dispatch.final,false)
  c('dispatch-open');c('dismiss')
  const miss=i%3===0
  const r=handoff(g,{miss})
  const after=state()
  reached.add(r);varieties.add(r+':'+after.variant)
  assert.equal(after.min,555)
  assert.equal(D.won(after),!miss)
  assert.equal(Object.values(D.effects(after))[0]>0,miss)
  assert(after.company.followup.owner)
  assert(!Object.keys(after.ev).length)
  assert.equal(D.need({...after,company:{...after.company,week:2}}),miss)
  const stored=JSON.stringify(after.company.dispatch)
  c('dispatch-check',ref);c('dispatch-pick',ref+'|1');c('dispatch-sign',ref)
  assert.equal(state().min,555)
  const reload=start()
  reload.click('start')
  assert.equal(JSON.stringify(state().company.dispatch),stored)
  const next=structuredClone(after)
  for(let n=0;n<11;n++){
    const before=next.company.dispatch.family
    D.settle(next);D.settle(next)
    assert.equal(next.career.office.dispatchHistory.length,n+1)
    delete next.company.dispatch;next.company.week++
    D.init(next)
    assert.notEqual(next.company.dispatch.family,before)
  }
  D.settle(next)
  assert.equal(new Set(next.career.office.dispatchHistory.map(d=>d.family+'-'+d.cause)).size,12)
  const history=next.career.office.dispatchHistory
  const a=history.slice(0,6).map(d=>d.family).join(''),b=history.slice(6).map(d=>d.family).join('')
  assert.equal(new Set(a).size,6)
  assert.equal(new Set(b).size,6)
  orders.add(a+'-'+b)
  next.phase='done'
  assert(!D.review(next).includes('{n}'))
  assert.match(D.review(next),/Held for on-call/)
  assert.equal(D.active(next),false)
 }
 assert.equal(openings.size,6)
 assert(orders.size>20)
 assert([...orders].some(s=>s.slice(0,6)!==s.slice(7)))
 console.log('First shift combos',openings.size,'12-week case orderings',orders.size)
 assert.equal(reached.size,12)
 assert.equal(varieties.size,24)
 console.log('Mirage passed · 128 fresh careers, all 24 problem combinations, hidden evidence, both orders, retries, lock, cost, 12-week variety and persistence')
}
