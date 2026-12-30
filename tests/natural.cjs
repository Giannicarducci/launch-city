// Offline integration. Pass the packaged HTML as argv[2] or run against dist.
'use strict'
const assert=require('node:assert/strict')
const {start,storage,state}=require('./harness.cjs')
function fresh(variant=0,seed={}){
  for(const key of Object.keys(storage))delete storage[key]
  let h=start()
  h.click('start')
  if(variant||Object.keys(seed).length){
    storage['launchcity.local.l1.ai2']=JSON.stringify({...state(),variant,...seed})
    h=start()
    h.click('start')
  }
  const {click,input,dialog,app}=h
  function open(k,channel='call'){
    if(dialog.open)click('dismiss')
    click(channel==='call'?'call':'contact',k)
  }
  function say(k,text,channel='call'){
    open(k,channel)
    input({contact:k},text,'cc-ask')
    click('chat-send',k)
    return state().chat.threads[k].findLast(m=>m.mode!=='Scenario')
  }
  return {...h,say,open,html:()=>app.innerHTML}
}
function world(k){
  const s=state()
  return {clock:s.min,vip:s.vip,met:s.met,ev:s.ev,log:s.log,alerts:s.alerts,relationships:s.relations,
    mood:s.culture.people[k],promises:s.chat.promises,asked:s.chat.asked}
}
for(const v of [0,1]){
  const answers=new Set()
  for(const [pronoun,channel] of [['we','call'],['I','chat'],['we','chat'],['I','call']]){
    const g=fresh(v)
    const first=g.say('camila','What did the last buyer see after they tapped Pay?',channel)
    assert.equal(first.saved,'customer')
    const answer=g.say('camila','What should '+pronoun+' tell them?',channel)
    assert.equal(answer.topic,'help')
    assert.match(answer.text,v?/wallet tickets/:/check for a charge/)
    assert.equal(state().min,560)
    answers.add(answer.text)
    assert.match(g.say('camila','Could they be charged twice?',channel).text,v?/second charge/:/no charge/)
    assert.match(g.say('camila','Should they try again?',channel).text,/hold off/)
    assert.equal(g.say('camila','How many people called about this?',channel).topic,'pattern')
  }
  assert.equal(answers.size,1)
  const g=fresh(v)
  assert.equal(g.say('daniel','What changed since last week?').saved,'tech')
  assert.equal(g.say('daniel','How do we know?').topic,'check')
  assert.match(g.say('daniel','How long would it take to fix?').text,v?/Three engineering days/:/Five engineering days/)
  assert.equal(g.say('daniel','Could we roll back to the old version today?').topic,'release')
  assert.match(g.say('daniel','How risky is that?').text,v?/working purchase/:/newer phones/)
  assert.match(g.say('daniel','Which bugs are urgent?').text,/two team-days.*first or second.*clear both/i)
  assert.match(g.say('daniel','What if we put it third?').text,/Third leaves one open/)
  assert.match(g.say('daniel','And if we skip it?').text,/carry both/)
  assert.equal(g.say('sofia','What can I decide on my own?').saved,'roles')
  assert.match(g.say('sofia','What happens if I miss the deadline?').text,/noon/)
  assert.equal(g.say('marcus','What does success look like?').saved,'goal')
  assert.match(g.say('marcus','What did we make last quarter?').text,/\$120,000/)
  assert.match(g.say('marcus','How much of that came from Mirage?').text,/Vanessa/)
  assert(!state().ev.sales)
  assert.equal(g.say('vanessa','What exactly did you tell Val?').saved,'sales')
  assert.match(g.say('marcus','How much of that came from Mirage?').text,/\$24,000/)
  assert.equal(g.say('vanessa','Is there a workaround we can offer now?').topic,'alternative')
  assert.equal(g.say('val','What happened on Friday?').saved,'venue')
  assert.match(g.say('val','How long did they wait?').text,/didn’t time/)
  assert.match(g.say('val','Would a printed guest list work for one night?').text,/late changes/)
  assert.match(g.say('val','How many people usually show up?').text,/head count/)
}
for(const k of ['marcus','sofia','camila','daniel','val','vanessa']){
  for(const channel of ['call','chat']){
    const g=fresh()
    g.open(k,channel)
    const before=world(k)
    const clarify=g.say(k,'fjdkq',channel)
    assert(clarify.clarify&&clarify.picks.length===2)
    assert.match(clarify.text,/\?$/)
    assert.match(g.html(),/Clarify · 0 min/)
    assert.deepEqual(world(k),before)
    if(channel==='chat'){
      g.click('chat-edit-last',k)
      assert.equal(state().chat.drafts[k],'fjdkq')
    }
    const answer=g.say(k,'The second one',channel)
    assert.equal(answer.topic,clarify.picks[1],k+' · '+channel)
    assert.equal(state().min,before.clock+5)
  }
}
{
  const g=fresh()
  g.ctx.G.spend(25,'Research','')
  g.ctx.G.render()
  g.open('camila')
  const before=world('camila')
  assert.equal(before.alerts[0].state,'waiting')
  const m=g.say('camila','Erm what was the thing again?')
  assert.equal(m.clarify,true)
  assert(g.html().includes(m.text))
  assert.deepEqual(world('camila'),before)
  g.say('camila','Should they try again?')
  assert.equal(state().alerts[0].state,'waiting')
  g.say('camila','Tell the buyer to pay again now.')
  assert.equal(state().alerts[0].state,'waiting','Typed direction must wait for confirmation')
  const item=state().alerts[0],key=item.k+':'+item.time+':'+item.due
  g.click('dir-pick',key+'|retry');g.click('dir-confirm',key)
  assert.equal(state().alerts[0].state,'unsafe')
  const unsafe=world('camila')
  g.say('camila','Fzzzzx')
  assert.deepEqual(world('camila'),unsafe)
  g.say('camila','Do not retry. Check the wallet and bank order first.')
  assert.equal(state().alerts[0].state,'unsafe','Typed correction must wait for confirmation')
  g.click('dir-pick',key+'|verify');g.click('dir-confirm',key)
  assert.equal(state().alerts[0].state,'repaired')
  assert(!state().ev.customer)
}
{
  const g=fresh()
  for(const q of ['What if we confirm VIP in two weeks?', 'Can we confirm VIP in two weeks', 'We will ship VIP in two weeks if Sofia approves.', 'I didn’t confirm VIP in two weeks.']){
    g.say('vanessa',q)
    assert(!state().chat.confirm,q)
    assert.equal(state().vip,'open')
    assert(!state().chat.promises.vanessa)
  }
  g.say('vanessa','We shouldn’t promise a date until Sofia signs off.')
  assert.equal(state().chat.confirm.intent,'held')
  g.click('chat-commit')
  assert.equal(state().vip,'held')
  assert.match(g.say('vanessa','What did I just tell you?').text,/shouldn’t promise/)
  assert.equal(state().read.val,false)
  g.say('vanessa','Yes, confirm full VIP in two weeks.')
  assert.equal(state().chat.confirm.intent,'promised')
  g.click('chat-commit')
  assert.equal(state().vip,'promised')
  g.say('val','Do not withdraw the VIP date.')
  assert(!state().chat.confirm)
  assert.equal(state().vip,'promised')
  g.say('val','Withdraw the VIP date.')
  assert.equal(state().chat.confirm.intent,'repaired')
  g.click('chat-commit')
  assert.equal(state().vip,'repaired')
  assert(!state().chat.promises.vanessa)
}
{
  const g=fresh()
  g.say('vanessa','We will deliver full VIP in two weeks.')
  assert.equal(state().chat.confirm.intent,'promised')
  g.click('chat-discuss')
  assert.equal(state().min,555)
  assert.equal(state().vip,'open')
  assert(!state().chat.promises.vanessa)
  assert(!state().met.vanessa&&!state().ev.sales)
  assert.match(state().chat.threads.vanessa.at(-1).text,/out of the client recap/)
}
{
  const g=fresh(0,{independent:true})
  const q=g.say('val','Um, which thing?','chat')
  assert(q.clarify)
  assert(!g.html().includes('data-a="chat-reply"'))
  assert(g.html().includes('data-a="chat-edit-last"'))
  assert.equal(g.say('val','The first one, please.').topic,q.picks[0])
  assert.equal(state().min,555)
}
{
  const g=fresh()
  g.say('daniel','I’ll share the acceptance criteria by noon.')
  assert.match(g.say('daniel','What did I promise you?','chat').text,/acceptance criteria/)
  assert.doesNotMatch(g.say('camila','What did I promise you?').text,/acceptance criteria/)
  assert(!state().met.camila)
  assert(!state().ev.tech)
  const m=g.say('daniel','It’s not your fault. Can you check the mobile form?')
  assert.equal(m.saved,'tech')
  assert(!state().culture.people.daniel.rows.some(r=>r.id==='blame'))
  assert(!state().relations.daniel.history.some(x=>x.delta<0))
}
{
  const career={v:1,weeks:1,rank:0,rep:45,rival:50,funding:50,pip:false,contracts:0,
    history:[{ally:'val',met:false,wait:22,open:3,pick:'delegate'}]}
  const g=fresh(1,{career,chat:null})
  g.open('val','chat')
  assert.match(g.html(),/I backed you/)
  assert.match(g.say('camila','What happened last week?').text,/3 charge reviews/)
  g.open('camila','chat')
  assert.equal(state().chat.threads.camila.filter(m=>m.priorWeek).length,1)
  assert(!state().met.camila&&!state().ev.customer)
  assert.equal(g.say('camila','What happened to this buyer?').saved,'customer')
  g.click('career-pick','cover')
  g.click('career-ally','camila')
  assert.match(g.say('camila','What did we agree?').text,/Fund buyer recovery/)
}
console.log('Natural dialogue passed · paired phrasing, six roles, calls, messages, both scenarios, free clarifications, spoken choices, requests, negation, promises and prior weeks.')
