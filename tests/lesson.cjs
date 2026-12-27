// Compare two real saved careers, then exercise every standard sprint
// in both incident types. The debrief itself must never run settlement.
'use strict'
const assert=require('node:assert/strict'),vm=require('node:vm')
const {play,reset}=require('./career.cjs')
const {state,storage}=require('./harness.cjs')
const career=order=>{
  reset()
  const {g}=play({order,fresh:true,fixed:true,field:true,pick:'delegate',ally:''})
  const api=g.ctx.Plan.sceneAPI,L=vm.runInContext('Lesson',g.ctx),s=state()
  const old=JSON.stringify(storage),html=L.view(s)
  assert(g.app.innerHTML.includes(html))
  assert.match(html,/PM practice/)
  assert.match(html,/Try next week/)
  assert(!html.includes(' open>'))
  assert.equal(JSON.stringify(storage),old)
  return {z:api.impact(s),L,s,html,api}
}
const a=career(['pay','pilot','care']),b=career(['pilot','pay','care'])
const number=n=>n.toLocaleString('en-US')
const cells=(label,x,y)=>'<th scope="row">'+label+'</th><td>'+x+'</td><td>'+y+'</td>'
for(const [x,y] of [[a,b],[b,a]]){
  assert(x.html.includes(cells('Paid orders',number(x.z.paid),number(y.z.paid))))
  assert(x.html.includes(cells('Door wait',x.z.wait+' min',y.z.wait+' min')))
  assert(x.html.includes('fee difference is $100'))
  assert.match(x.html,/25 extra paid orders at \$4 each/)
}
const {L,api,s}=a
const sample=(p,changes={})=>({...s,...changes,plan:{...s.plan,...p}})
assert.equal(L.view({phase:'play'}),'')
assert.equal(L.view({phase:'done'}),'')
const review=run=>{
  const before=JSON.stringify(run)
  const html=L.view(run)
  assert.equal(html,L.view(run))
  assert.equal(JSON.stringify(run),before)
  assert.match(html,/^<details class="pm-lesson"><summary>/)
  assert.match(html,/This run[^]*What if/)
  assert.doesNotMatch(html,/undefined|NaN|<button|PRIVATE_SENTINEL/)
  return html
}
// The same Friday capacity, even if dispatch is unsafe or not a single
// reviewer can finish. A different order cannot conjure another shift.
for(const run of [sample({friday:'expand'}),sample({order:['pay','triage','learn'],friday:'expand'},{company:null,crisis:{pick:'skip'},city:{}})]){
  const z=api.impact(run),other=api.impact({...run,plan:{...run.plan,friday:'stop'}}),html=review(run)
  assert.match(html,/pause fix/i)
  assert(html.includes(cells('Review slots by 8 PM',z.recovery,z.recovery)))
  assert(html.includes(cells('Charge reviews pending',6,other.open)))
  assert(html.includes(cells('Door wait',z.wait+' min',other.wait+' min')))
}
const pilot=sample({handoff:'commit'})
assert(review(pilot).includes(cells('Door wait',api.impact(pilot).wait+' min',a.z.wait+' min')))
const owner=sample({owner:'me'})
assert(review(owner).includes(cells('Rollback prep',api.impact(owner).rollback+' min',a.z.rollback+' min')))
const empty=sample({order:['pay','pilot','learn']},{company:null,crisis:{pick:'skip'},city:{}})
const swap=review(empty)
assert.match(swap,/Replace buyer interviews in slot 3 with buyer recovery/)
assert(swap.includes(cells('Charge reviews pending',6,1)))
const tracking=sample({order:['count','pilot','care'],friday:'monitor',reply:'gap'},{variant:true})
const missing=sample({order:['triage','pilot','care'],friday:'reconcile',reply:'gap'},{variant:true})
assert(review(missing).includes(cells('App events','1,200','1,500')))
assert(review(missing).includes(cells('Weekly fees','$6,000','$6,000')))
assert(review(tracking).includes('The bank total stays fixed.'))
assert(review({...tracking,quick:true}).includes(cells('Fee shortfall','$0','$1,200')))
assert(review(sample({reply:'gross'})).includes(cells('Fee shortfall','$1,200','$0')))
const custom=sample({order:['restore','pilot','care'],friday:'monitor',custom:{restore:{
  effect:'rollback',days:2,owner:'daniel',title:'<script>PRIVATE_SENTINEL</script>',details:'PRIVATE_SENTINEL'
}}})
assert.match(review(custom),/checkout rollback/)
let total=0
const keys=Object.keys(api.projects)
for(const variant of [true,false])for(const i of keys)for(const j of keys)for(const k of keys){
  const order=[i,j,k]
  if(new Set(order).size!==3)continue
  const run=sample({order,reply:variant?'gap':'loss'},{variant})
  if(api.jobs(run.plan).reduce((n,x)=>n+x.days,0)>10)continue
  run.plan.friday=api.impact(run).expected
  const html=review(run)
  const slots=html.match(/Swap .+? in slot (\d) with .+? in slot (\d)\./)
  if(slots){
    const from=Number(slots[1])-1,to=Number(slots[2])-1
    const copy=order.slice()
    copy[from]=order[to];copy[to]=order[from]
    const x=api.impact(run),y=api.impact({...run,plan:{...run.plan,order:copy}})
    assert.equal(x.expected,y.expected)
    if(!variant)assert(html.includes('fee difference is $'+Math.abs(x.goal.fees-y.goal.fees)))
    if(html.includes('>Door wait<'))assert(html.includes(cells('Door wait',x.wait+' min',y.wait+' min')))
  }
  total++
}
assert.equal(total,240)
console.log('Lesson passed · paired career runs, 240 sprint cases, capacity, owner, permissions, forecast, privacy and no save changes.')
