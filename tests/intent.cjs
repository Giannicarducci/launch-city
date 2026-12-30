// Exercise live alerts through both of the player's direct channels.
'use strict'
const assert=require('node:assert/strict')
const vm=require('node:vm')
const {start,storage,state}=require('./harness.cjs')
function fresh(k,channel='call',alert=true){
  for(const key of Object.keys(storage))delete storage[key]
  const h=start(),{ctx,click,input,dialog}=h
  click('start')
  if(alert){
    ctx.G.spend(k==='marcus'?50:25,'Research','')
    ctx.G.render()
    assert(state().alerts.find(a=>a.k===k))
  }
  if(dialog.open)click('dismiss')
  click(channel==='call'?'call':'contact',k)
  function say(text){
    input({contact:k},text,'cc-ask')
    click('chat-send',k)
    const s=state(),msgs=s.chat.threads[k]
    return {s,row:msgs.at(-2),reply:msgs.at(-1),item:s.alerts?.find(a=>a.k===k)}
  }
  function confirm(choice){
    const item=state().alerts.find(a=>a.k===k&&!['answered','repaired'].includes(a.state)),key=item.k+':'+item.time+':'+item.due
    click('dir-pick',key+'|'+choice);click('dir-confirm',key)
    const s=state(),msgs=s.chat.threads[k]
    return {s,row:msgs.findLast(m=>m.mine&&m.alertDecision),reply:msgs.findLast(m=>!m.mine&&m.channel==='request'),item:s.alerts.find(a=>a.k===k)}
  }
  return {...h,say,confirm}
}
for(const channel of ['call','message']){
  const scores=[]
  for(const q of ["Don't try again until we check their order.","We shouldn't try again until we check their order.",'Before they try again, verify the order.']){
    const h=fresh('camila',channel),start=state().min
    const proposed=h.say(q)
    assert.equal(proposed.item.state,'waiting',q)
    assert(proposed.row.clarify&&proposed.reply.clarify)
    assert(!proposed.s.met.camila)
    const {row,reply,item,s}=h.confirm('verify')
    assert.equal(item.state,'answered')
    assert.equal(row.alertDecision.choice,'verify')
    assert.match(reply.actionLabel,/Hold retry/)
    assert.equal(s.min,start+5)
    assert.equal(s.relations.camila.score,1)
    assert(!s.ev.customer)
    scores.push(s.culture.people.camila.score)
  }
  assert.equal(new Set(scores).size,1,'same direction must yield same rapport')
  {
    const h=fresh('marcus',channel),start=state()
    const q='Maybe we should cut the forecast. I’m not sure.'
    const m=h.say(q)
    assert(m.reply.clarify)
    assert.equal(m.item.state,'waiting')
    for(const key of ['min','log','alerts','relations','ev','met'])assert.deepEqual(m.s[key],start[key],key)
    assert.equal(m.s.culture.people.marcus.score,start.culture.people.marcus.score)
    h.click('chat-edit-last','marcus')
    assert.equal(state().chat.drafts.marcus,q)
    const n=h.say('Leave the forecast alone. Those are app events, not settled orders.')
    assert.equal(n.item.state,'waiting')
    assert(n.reply.clarify)
    const confirmed=h.confirm('keep')
    assert.equal(confirmed.item.state,'answered')
    assert.equal(confirmed.row.alertDecision.choice,'keep')
    assert.match(confirmed.reply.actionLabel,/Hold the forecast/)
    assert.equal(confirmed.s.min,start.min+5)
    assert.equal(confirmed.s.relations.marcus.score,1)
  }
  {
    const h=fresh('marcus',channel)
    const n=h.say("The forecast is wrong. Just use the dashboard and don't bother checking.")
    assert.equal(n.item.state,'waiting')
    assert(n.reply.clarify)
    const bad=h.confirm('guess')
    assert.equal(bad.item.state,'unsafe')
    assert.equal(bad.row.alertDecision.choice,'guess')
    assert.equal(bad.s.relations.marcus.score,-1)
    assert.equal(h.say("Don't use the dashboard. Check Finance.").item.state,'unsafe')
    assert.equal(h.confirm('keep').item.state,'repaired')
  }
}
for(const [k,q,answer] of [
  ['camila','Did anybody get billed?',/charge|ticket/i],
  ['camila',"What's the customer saying?",/buyer|charge|ticket/i],
  ['vanessa','Why exactly do they need reservations?',/guests/],
  ['vanessa','Would Val take a spreadsheet this week?',/export|guest list|pilot|trial|manual|host/i],
  ['val','How many hosts do you have?',/one host/],
  ['val','Can you get your staff to measure how long the line takes on Friday?',/check-ins/],
  ['daniel','How many hours per person is that?',/hours per person/],
  ['marcus','Why not raise our service fee to $5?',/\$3.50/]
]){
  const h=fresh(k,'call',false)
  const {reply}=h.say(q)
  assert.match(reply.text,answer,q+' → '+reply.text)
}
{
  const h=fresh('camila'),s=state(),D=vm.runInContext('Director',h.ctx),C=vm.runInContext('Culture',h.ctx)
  D.relate(s,'camila',2,'Helped a buyer.')
  const next={...s,relations:D.carry(s),culture:C.carry(s)}
  assert.equal(next.relations.camila.label,'Receptive')
  delete next.relations.camila.label
  assert.match(C.context(next,'camila'),/Trust receptive/)
  assert(!C.view(next).includes('undefined'))
}
console.log('Intent passed · equal treatment of paraphrases, safe instructions, edits, paid replies, pressure, trust carry and natural questions')
