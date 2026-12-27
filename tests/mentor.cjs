'use strict'
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict')
const {start,storage,state}=require('./harness.cjs')
function fresh(){
 for(const k of Object.keys(storage))delete storage[k]
 const g=start()
 g.click('start')
 return g
}
const critical=s=>JSON.stringify([s.min,s.ev,s.vip,s.plan,s.relations,s.alerts,s.company,s.career,s.log])
const g=fresh(),c=g.click
const [C,Company]=vm.runInContext('[Coach,Company]',g.ctx)
const before=critical(state())
c('coach')
const ask=q=>{
 g.input({},q,'mentorAsk')
 c('mentor-send')
 const answer=state().coaching.at(-1)
 assert.equal(answer.ask,q)
 assert.equal(critical(state()),before)
 assert.match(g.dialog.innerHTML,/Guided coaching prompt/)
 return answer.answer
}
assert.match(ask('What is a rollback?'),/restores a previous working version/)
assert.match(ask('Can you give me an example?'),/library app/)
assert.match(ask('Why are purchase events different from paid orders?'),/signal recorded by the app.*payment records/)
assert.match(ask('Can you give me a good example of a product brief?'),/Sample brief.*[Ll]ibrary.*Track/)
assert.match(ask('How can I be a better PM?'),/product manager.*project manager/)
assert.match(ask('What am I overlooking in my plan?'),/priority on your board/)
assert.match(ask('Who should I ask about the VIP date?'),/Vanessa.*Daniel.*Sofia/)
assert.match(ask('As a PM, how do I prioritize the backlog?'),/Triage.*Prioritizing/)
assert.match(ask('What is a conversion rate?'),/completions.*starts/)
assert.match(ask('How does a refund affect contribution?'),/variable costs.*\$2/)
assert.match(ask('Who can approve a rollback?'),/Daniel.*Javi/)
assert.match(ask('When might a stop rule help?'),/trigger a pause/)
assert.match(ask('What is a team-day?'),/person’s work/)
assert.match(ask('How should I write a bug report?'),/expected behavior/)
ask('<script>untrusted example</script>')
assert.doesNotMatch(g.dialog.innerHTML,/<script>untrusted/)
for(const text of ['How can I be a better PM?','Any advice for a new PM?','Hi, Javi, any tips for a first-time PM?', 'What advice would you give to a new product manager?', 'Could you give me some advice on how to become a better PM?', 'Can you help me become a good PM?', 'What makes a great product manager?', 'I want to learn how to be a good PM.', 'I’m a new PM. Any tips?'])assert(C.requested(text),text)
for(const text of ['What should I do about the VIP request?', 'Could you give me some advice on this buyer?', 'Can you help me book a meeting?', 'Any advice? Confirm two weeks.', 'How can I be a better PM? Promise VIP today.', 'What should a PM say to Marcus about the forecast?', 'Give me the ledger', 'What do you recommend for the live release?', 'Please help me prepare the client update'])assert(!C.requested(text),text)
for(const k of ['javi','sofia','alex','camila']){
 const t=fresh(),peer=Company.privateLine(k)
 t.click(peer?'office-'+k:'call',k)
 const saved=critical(state())
 t.input(peer?{}:{contact:k},'Any advice for a new PM?',peer?'oc-question':'cc-ask')
 t.click(peer?'office-ask':'chat-send',k)
 assert.match(t.dialog.innerHTML,/What could go wrong/)
 assert.equal(critical(state()),saved)
}
{
 const t=fresh()
 t.click('office-javi')
 const at=state().min
 t.input({},'How would you test checkout?','oc-question')
 t.click('office-ask','javi')
 assert.equal(state().min-at,5)
 assert.match(state().company.peers.javi.at(-1).a,/phone|order|receipt/i)
}
const ids=Object.keys(Company.cast)
const question=html=>html.match(/<section class="pm-bridge">[\s\S]*?<\/header><p>([^<]+)<\/p>/)?.[1]
for(const [phase,page,step] of [['play','hub','investigate'],['play','plan','decide'],['defense','plan','defense'],['friday','plan','deliver'],['done','plan','review']]){
 const s={...state(),phase,page},orig=JSON.stringify(s)
 const unique=new Set()
 for(const a of ids)for(const b of ids)if(a!==b){
   const html=C.view(s,a+'|'+b)
   assert.equal(question(html),question(C.view(s,b+'|'+a)))
   assert.match(question(html),/\?$/)
   assert(!html.includes('undefined'))
   assert(html.includes('data-pm-check="'+a+'|'+b+'|'+step+'"'))
   unique.add(question(html))
 }
 assert.equal(unique.size,66)
 assert.equal(JSON.stringify(s),orig)
}
assert.match(question(C.view(state(),'jules|javi')),/identity/)
assert.match(question(C.view(state(),'alex|marcus')),/fees/)
assert.match(question(C.view(state(),'val|camila')),/line/)
// Exercise the actual unsaved check button without persisting a practice answer.
const html=fs.readFileSync(process.argv[2]||path.join(__dirname,'../dist/index.html'),'utf8')
const source=[...html.matchAll(/<script(?: src="([^"]+)")?>([\s\S]*?)<\/script>/g)].map(m=>m[1]==='coach.js'?fs.readFileSync(path.join(__dirname,'../dist/coach.js'),'utf8'):m[2]).find(code=>code.includes('const Coach='))
const listeners={}
vm.runInNewContext(source,{Company,document:{addEventListener(type,cb){listeners[type]=cb}}})
const verify=(value,id='camila|javi|investigate')=>{
 const output={},box={querySelector:k=>k==='output'?output:{value}}
 const button={dataset:{pmCheck:id},closest:()=>box}
 listeners.click({target:{closest:()=>button}})
 return output.textContent
}
const snapshot=JSON.stringify(storage)
assert.match(verify(''),/sentence/)
assert.match(verify('I will tell everybody.'),/observation/)
assert.match(verify('I checked the record.'),/reproduction/)
assert.match(verify('The record shows a payment but a second attempt might charge again.'),/owns the next/)
assert.match(verify('Support checked the payment but a second attempt might charge again.'),/independent observation/)
assert.match(verify('Support checked the payment but a second attempt might charge again.','camila|javi|review'),/next week/)
assert.equal(JSON.stringify(storage),snapshot)
console.log('Mentor passed · Guided definitions, PM requests, paid work, 66 unique dilemmas across five moments and unsaved reasoning prompts.')
