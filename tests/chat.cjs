const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path')
const src=fs.readFileSync(path.join(__dirname,'../dist/chat.js'),'utf8')
function newGame(variant=0,connected=false){
 let s={variant,min:550,phase:'play',page:'chat',vip:'open',read:{},met:{},ev:{},log:[],contact:''}
 let keys={},events={},responses=[],prompts=[];
 let ctx={window:{},requestAnimationFrame(){},document:{addEventListener(k,f){events[k]=f},querySelector(){return null}},G:{
  icon(){return ''},face(){return ''},esc(x){return String(x).replace(/</g,'&lt;').replace(/>/g,'&gt;')},time(n){return 't'+n},save(){},toast(){},
  spend(min,title,text){if(s.min+min>720)return false;s.min+=min;s.log.push({title,text});return true},
  gain(k,title,body,who){s.ev[k]={title,body,who}},
  record(title,text){s.log.push({title,text})},
  bond(k){return keys[k]??={score:0,label:'Neutral',history:[]}},
  relate(k,delta,detail){const bond=this.bond(k);bond.score+=delta;bond.history.push({time:s.min,delta,detail})}
 },AI:{
   ready(){return connected},label(){return connected?'Qwen · Local AI':'Guided mode'},
   run(gs,opt,callback){prompts.push(opt);callback(responses.shift()||null);return false}
 }}
 vm.runInNewContext(src,ctx)
 const C=ctx.window.Chat
 ctx.Chat=C
 C.view(s)
 function turn(k,text){
  C.act('chat-open',k,s)
  C.view(s)
  events.input({target:{id:'cc-ask',dataset:{contact:k},value:text}})
  C.act('chat-send',k,s)
  return C.view(s)
 }
 return {s,C,turn,prompts,responses,keys,ctx}
}
{
 const {s,ctx,turn,prompts,responses,keys}=newGame(0,true)
 vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../dist/director.js'),'utf8'),ctx)
 ctx.Company={context:()=> 'I am checking which customer to call.'}
 s.alerts=[{k:'camila',time:550,state:'waiting',text:'Can the buyer pay again?',due:630}]
 const q='Maybe they should try again.'
 turn('camila',q)
 assert.equal(prompts.length,0,'ambiguous instructions are free to edit before any model call')
 assert.equal(s.min,550)
 responses.push({reply:'I will check the order, then charge their card again.',reaction:'respect',topic:'customer',action:'retry'})
 turn('camila','Hold off. Check the order first.')
 const row=s.chat.threads.camila.at(-2),reply=s.chat.threads.camila.at(-1)
 assert(row.clarify&&reply.clarify)
 assert.equal(reply.mode,'Guided')
 assert.equal(keys.camila?.score||0,0)
 assert.equal(prompts.length,0,'A proposed request direction must wait for explicit confirmation')
 assert(!s.met.camila)
 const D=vm.runInNewContext('Director',ctx),key='camila:550:630'
 D.act(s,'pick',key+'|verify')
 assert(!s.met.camila)
 D.act(s,'confirm',key)
 assert.equal(s.alerts[0].state,'answered')
 assert(s.met.camila)
 assert.equal(keys.camila.score,1)
 assert(!s.ev.customer)
}
for(const k of ['camila','marcus','val','sofia','daniel','vanessa']){
 const {s,ctx,turn,prompts,responses}=newGame(0,true)
 ctx.Company={status:(s,k)=>k+' is working on the project.',context:(s,k)=>k+' has a personal agenda.'}
 for(const q of ['Status?', 'What did you do?', 'What are you working on?', 'What have you done so far?']){
   responses.push({reply:'I’m working on my part of the project.',reaction:'concern',topic:'roles'})
   turn(k,q)
   const [row,reply]=s.chat.threads[k].slice(-2)
   assert(row.inquiry&&row.statusCheck)
   assert.equal(reply.mode,'AI')
   const facts=prompts.at(-1).input.relevantFacts
   assert.equal(facts.lastUpdate,ctx.Company.status(s,k))
   assert.equal(facts.myWork,ctx.Company.context(s,k))
   assert(!s.met[k]&&!reply.saved&&!reply.topic)
 }
 turn(k,'Any update?')
 assert.equal(s.chat.threads[k].at(-1).text,ctx.Company.status(s,k))
}
for(let variant=0;variant<2;variant++){
 const {s,C,turn}=newGame(variant)
 const cases={marcus:['What is the exact 30% target?', 'goal'],sofia:['Who approves external dates?', 'roles'],daniel:['Can you reproduce the mobile checkout on older phones?','tech'],camila:['Walk me through a real buyer complaint.','customer'],vanessa:['How much revenue did this account bring in?', 'sales'],val:['What happened at the door last Friday?','venue']}
 for(const [k,[text,clue]] of Object.entries(cases)){
  const html=turn(k,text)
  assert(html.includes('cc-proof'),k+' proof should render')
  assert(s.ev[clue],clue+' should be awarded')
  assert(s.met[k])
 }
 assert.match(s.ev.tech.body,variant?/wallet ticket/:/before bank/)
 assert.match(s.ev.customer.body,variant?/delayed email/:/no wallet/)
 assert.equal(s.min,580)
 assert.equal(s.vip,'open')
 assert.equal(!!s.chat.confirm,false)
 assert.doesNotThrow(()=>JSON.stringify(s))
 const before=s.min
 turn('daniel','What about a fundamentally different idea?')
 assert.equal(s.chat.threads.daniel.at(-1).clarify,true)
 assert.equal(s.min,before)
 turn('daniel','Can you reproduce the mobile checkout on older phones?')
 assert.equal(s.min,before+5)
 assert.equal(Object.keys(s.ev).length,6)
 s.min=720
 let stale=false
 C.send(s,'marcus','What if we sell tokens?',{done:()=>{stale=true}})
 assert.equal(stale,false)
 assert.equal(s.min,720)
}
{
 const {s,C,turn,keys}=newGame()
 turn('vanessa','Can we confirm VIP in two weeks?')
 assert.equal(s.vip,'open')
 turn('vanessa','Yes. Tell Val VIP is confirmed in two weeks.')
 assert(s.chat.confirm)
 assert.equal(s.min,555)
 C.act('chat-cancel','',s)
 assert.equal(s.vip,'open')
 turn('vanessa','Yes. Tell Val VIP is confirmed in two weeks.')
 C.act('chat-commit','',s)
 assert.equal(s.vip,'promised')
 assert.equal(keys.sofia.score,-1)
 assert.equal(s.read.val,false)
 assert(s.chat.promises.vanessa)
 turn('val','I need to retract my earlier promise. Please do not announce a date.')
 C.act('chat-commit','',s)
 assert.equal(s.vip,'repaired')
 assert.equal(keys.sofia.score,0)
 assert(!s.chat.promises.vanessa)
 assert.equal(s.read.vanessa,false)
 turn('vanessa','Do not promise a new date until Sofia signs off.')
 assert.equal(s.vip,'repaired')
}
{
 const {s,C,turn,prompts,responses,keys}=newGame()
 turn('daniel','I’ll share my acceptance criteria by noon.')
 turn('daniel','What did I promise you?')
 assert.match(s.chat.threads.daniel.at(-1).text,/acceptance criteria by noon/)
 assert(prompts.at(-1).input.previousPromise.includes('by noon'))
 assert(prompts.at(-1).input.history.some(line=>line.includes('acceptance criteria')))
 assert.equal(keys.daniel.score,1)
 responses.push({reply:'I wouldn’t use tokens. <img onerror=alert(1)>',topic:'none',reaction:'concern'})
 const html=turn('marcus','<script>alert(1)</script> Should we invoice by tokens instead?')
 assert(!html.includes('<img'))
 assert(!html.includes('<script>'))
 assert.match(html,/AI/)
 assert.equal(keys.marcus.score,0,'model reaction cannot adjust trust')
 assert(!prompts.at(-1).input.history.some(x=>x.includes('acceptance criteria')))
 assert(!JSON.stringify(prompts.at(-1).input).includes('older phone'))
 let body=''
 responses.push({reply:'One buyer got stuck on an older phone.',topic:'customer',reaction:'respect'})
 C.send(s,'camila','Tell me about a buyer.',{channel:'email',subject:'Support detail',cost:5,done:reply=>{body=reply}})
 assert.equal(body,'One buyer got stuck on an older phone.')
 assert(s.ev.customer)
 assert.equal(s.chat.threads.camila.at(-1).subject,'Support detail')
 assert.equal(s.chat.threads.camila.at(-1).channel,'email')
 responses.push({reply:'I am not sure.',topic:'roles',reaction:'neutral'})
 C.send(s,'sofia','Hello!',{channel:'meeting',cost:0})
 assert(!s.ev.roles)
 assert(s.chat.threads.sofia.at(-1).mode==='AI')
}
{
 const {s,C,turn}=newGame()
 turn('vanessa','Please don’t commit to two weeks.')
 C.act('chat-commit','',s)
 assert.equal(s.vip,'held')
 turn('vanessa','We will deliver the full system in four weeks.')
 assert.equal(s.vip,'held')
 assert.equal(s.chat.promises.vanessa.text,'We will deliver the full system in four weeks.')
}
{
 const {s,C,turn,prompts,keys}=newGame()
 assert.equal(C.assistant(s),null)
 s.independent=true
 const html=turn('daniel','Can you trace a mobile checkout failure?')
 assert.match(html,/data-a="work-ai" data-id="reply"/)
 assert.match(html,/Draft with AI/)
 s.chat.drafts.daniel='I would like to follow up.'
 s.chat.drafts.marcus='PRIVATE_FINANCE'
 s.chat.threads.daniel.at(-1).topic='HIDDEN_SCORE_TAG'
 s.chat.threads.sofia.push({text:'PRIVATE_PRODUCT'})
 const {title,body}=C.assistant(s)
 assert.match(title,/Daniel Park/)
 assert.match(body,/Engineering Lead/)
 assert.match(body,/mobile checkout failure/)
 assert.match(body,/I would like to follow up/)
 assert(!/PRIVATE_|HIDDEN_/.test(body))
 s.page='hub'
 assert.equal(C.assistant(s),null)
 const before=JSON.stringify([s.min,s.log,s.ev,s.met,s.chat.threads,s.vip,keys,prompts])
 assert.equal(C.paste(s,'__proto__','Invalid'),false)
 assert.equal(C.paste(s,'daniel','  '),false)
 assert.equal(C.paste(s,'daniel','x'.repeat(900)),false)
 assert.equal(s.chat.drafts.daniel,'I would like to follow up.')
 assert.equal(s.page,'hub')
 const note='Could you review this? <script>alert(1)</script>'
 assert.equal(C.paste(s,'daniel',note),true)
 assert.equal(C.paste(s,'daniel',note),true)
 assert.equal(s.page,'chat')
 assert.equal(s.contact,'daniel')
 assert.equal(s.chat.drafts.daniel,'I would like to follow up.\n'+note)
 assert(!C.view(s).includes('<script>'))
 assert.equal(C.paste(s,'vanessa','We will ship in two weeks.'),true)
 assert.equal(s.contact,'vanessa')
 assert.equal(s.chat.drafts.marcus,'PRIVATE_FINANCE')
 assert.equal(JSON.stringify([s.min,s.log,s.ev,s.met,s.chat.threads,s.vip,keys,prompts]),before)
 s.min=716
 assert.equal(C.paste(s,'sofia','Too late.'),false)
 s.min=600;s.phase='defense'
 assert.equal(C.paste(s,'sofia','No longer in chat.'),false)
}
{
 const {s,C,turn,responses}=newGame()
 s.player='Gianni'
 responses.push({reply:'Got it, Val. The VIP release date is still pending.'})
 turn('vanessa','Please hold off on confirming a VIP release date until we talk to Sofia.')
 C.act('chat-commit','',s)
 assert.equal(s.chat.threads.vanessa.at(-1).text,'The VIP release date is still pending.')
 assert.equal(s.chat.threads.vanessa.at(-1).mode,'AI')
 responses.push({reply:'We need $156,000 in fees, including the ticket face value of $120,000 last quarter.'})
 turn('marcus','What would you consider a successful quarter? Which revenue do you mean?')
 assert.equal(s.chat.threads.marcus.at(-1).mode,'Guided')
 assert.match(s.chat.threads.marcus.at(-1).text,/service fees last quarter/)
 responses.push({reply:'We do not include the ticket face value in revenue. The target is $156,000.'})
 turn('marcus','Does the revenue goal include face value?')
 assert.equal(s.chat.threads.marcus.at(-1).mode,'AI')
}
for(const variant of [0,1]){
 const {s,turn,responses}=newGame(variant)
 responses.push({reply:variant?'On my older phone the form failed before the bank got the request. No payment or ticket.':'On an older phone I paid once and received a valid ticket.'})
 turn('daniel','Walk me through the checkout on your older phone.')
 assert.equal(s.chat.threads.daniel.at(-1).mode,'Guided')
 assert.match(s.chat.threads.daniel.at(-1).text,variant?/valid ticket/:/No charge/)
 responses.push({reply:variant?'The payment succeeded on my older phone. The confirmation event was missing.':'On my older phone it failed before the bank got the request. No payment or ticket.'})
 turn('daniel','How did your older phone do on that checkout?')
 assert.equal(s.chat.threads.daniel.at(-1).mode,'AI')
}
for(const variant of [0,1]){
 const {s,turn,responses}=newGame(variant)
 responses.push({reply:variant?'The payment failed before bank approval. The buyer has no valid ticket in their wallet.':'The buyer was charged and received a valid ticket in their wallet.'})
 turn('camila','Walk me through the last buyer complaint.')
 assert.equal(s.chat.threads.camila.at(-1).mode,'Guided')
 assert.match(s.chat.threads.camila.at(-1).text,variant?/ticket was there/:/couldn’t find a charge/)
 assert.match(s.ev.customer.body,variant?/valid wallet ticket/:/no matching charge/)
 responses.push({reply:variant?'The buyer had a valid wallet ticket. No ticket email had arrived.':'The buyer was not charged and did not receive a ticket in their wallet.'})
 turn('camila','What happened to the buyer?')
 assert.equal(s.chat.threads.camila.at(-1).mode,'AI','negated payment and ticket claims should preserve their meaning')
}
console.log('Chat passed · both cases, six contacts, time bounds, free input, recall, trust, VIP approval and correction, model response boundaries, meeting + email support, scoped AI context and safe draft insertion')
for(const k of ['sofia','marcus','daniel','camila','vanessa','val']){
 const {s,turn,prompts}=newGame()
 const html=turn(k,'go fuck yourself')
 const thread=s.chat.threads[k]
 assert.match(html,/AI off · Enable/)
 assert.match(html,/Guided · scripted/)
 assert.match(html,/Enable AI for this reply/)
 assert.equal(thread.at(-1).social,'hostile')
 assert.doesNotMatch(thread.at(-1).text,/\?|project|checkout|priority/i)
 assert.equal(prompts[0].input.history.length,0)
 assert.equal(Object.keys(prompts[0].input.relevantFacts).length,0)
 assert.equal(prompts[0].input.latestPMMessage,'go fuck yourself')
 turn(k,'go fuck yourself')
 assert.match(thread.at(-1).text,/already asked/i)
 turn(k,'I’m sorry, that was rude.')
 assert.equal(thread.at(-1).social,'repair')
 assert.match(thread.at(-1).text,/apology/i)
 assert.match(prompts.at(-1).input.history.join(' '),/go fuck yourself/)
 assert.equal(s.vip,'open')
 assert(!s.met[k]&&!s.chat.confirm)
 assert.equal(Object.keys(s.ev).length,0)
}
{
 const {s,turn,prompts}=newGame()
 for(const [k,text,kind] of [['daniel','My dog just ate my laptop.','absurd'],['val','Where did you last go on vacation?','smalltalk'],['marcus','There’s a llama in the kitchen.','absurd'],['sofia','Do you own a cat?','smalltalk'],['camila','Do you want to go on a date?','boundary'],['vanessa','Are you single?','boundary'],['marcus','asdlk987we','unclear']]){
  turn(k,text)
  assert.equal(prompts.at(-1).social,kind)
  assert(!s.met[k]&&!s.chat.confirm)
  assert.equal(Object.keys(s.ev).length,0)
 }
 turn('daniel','Can you reproduce the mobile checkout on older phones?')
 assert(s.ev.tech&&s.met.daniel)
}
{
 const {s,turn,C,responses,keys,prompts}=newGame(0,true)
 responses.push({reply:'Which project should we focus on?'})
 const html=turn('sofia','go fuck yourself')
 assert.match(html,/AI on · Qwen/)
 assert.match(html,/Get AI reply · 0 min/)
 assert.match(html,/failed a relevance/)
 const thread=s.chat.threads.sofia, last=thread.at(-1)
 assert.equal(last.mode,'Guided')
 assert.doesNotMatch(last.text,/\?/)
 assert.equal(prompts[0].accept({reply:'Which project should we focus on?'}),false)
 assert.equal(prompts[0].accept({reply:'Stop speaking to me like that.'}),true)
 const snapshot=()=>JSON.stringify([s.min,s.vip,s.ev,s.met,s.log,keys,thread.length])
 const before=snapshot()
 responses.push({reply:'You crossed a line. Stop.'})
 C.act('chat-retry','sofia',s)
 assert.equal(last.mode,'AI')
 assert.equal(last.text,'You crossed a line. Stop.')
 assert(!last.fallback)
 assert.equal(snapshot(),before)
 C.act('chat-retry','sofia',s)
 assert.equal(prompts.length,2)
 assert.equal(snapshot(),before)
}
console.log('Social conversation passed · private context, six contacts, consequences, resuming work and free AI retry')
{
 const {s,turn,prompts}=newGame()
 turn('sofia','Sorry, go fuck yourself.')
 assert.equal(prompts.at(-1).social,'hostile')
 assert.equal(prompts.at(-1).accept({reply:'I’m glad to hear that!'}),false)
 assert.equal(prompts.at(-1).accept({reply:'Go fuck yourself.'}),false)
 turn('sofia','Sorry for saying “go fuck yourself.”')
 assert.equal(prompts.at(-1).social,'repair')
 turn('val','Do you want to go out Friday?')
 assert.equal(prompts.at(-1).social,'boundary')
 turn('sofia','I’m having a bad day at work.')
 assert.equal(prompts.at(-1).social,'personal')
 assert.equal(Object.keys(s.ev).length,0)
}
{
 const {turn,prompts}=newGame()
 turn('sofia','go fuck yourself')
 const accepts=reply=>prompts.at(-1).accept({reply})
 assert(!accepts("I think we've reached an impasse, let's just stick to work."))
 assert(!accepts("I won't respond to that. Just stop and we can talk about work."))
 assert(!accepts("How is your day going?"))
 assert(accepts("Don't talk to me that way."))
 assert(accepts("That's inappropriate."))
}

// Follow-ups should use the last work exchange and preserve the actual scenario.
for(const variant of [0,1]){
 const {s,turn,prompts,responses}=newGame(variant,true)
 s.page='call'
 const ask=(k,q)=>{turn(k,q);return s.chat.threads[k].at(-1)}
 ask('daniel','Can you reproduce checkout on the older phone?')
 const answer=ask('daniel','And how long would it take to fix?')
 assert.match(answer.text,variant?/three engineering days/i:/five engineering days/i)
 assert.doesNotMatch(answer.text,/lost me|serious/i)
 assert.equal(prompts.at(-1).input.medium,'call')
 assert.equal(prompts.at(-1).input.relevantFacts.followUp,answer.text)
 assert.equal(s.min,560)
 responses.push({reply:'Twenty engineering days.'})
 assert.equal(ask('daniel','So how long').text,answer.text)
 responses.push({reply:variant?'About three engineering days.':'About five engineering days.'})
 assert.equal(ask('daniel','How many days?').mode,'AI')
 assert.equal(ask('daniel','Can you repeat that?').text,variant?'About three engineering days.':'About five engineering days.')
 assert.equal(ask('daniel','Can we have pizza?').social,'smalltalk')
 assert.equal(ask('daniel','How long?').topic,'')
 ask('marcus','What is the target this quarter?')
 assert.match(ask('marcus','And in dollars?').text,/36,000/)
 ask('camila','Walk me through one buyer complaint.')
 assert.match(ask('camila','How common is that').text,/orders/)
 ask('val','What exactly happened last Friday?')
 assert.match(ask('val','Who could run that?').text,/hosts/)
 ask('sofia','Who approves release dates?')
 assert.match(ask('sofia','Is that you?').text,/that’s me/)
 ask('vanessa','What did you tell Val about the deadline?')
 assert.match(ask('vanessa','Is that binding?').text,/signed deadline/)
}
console.log('Phone follow-ups passed for six teammates and both scenarios.')
