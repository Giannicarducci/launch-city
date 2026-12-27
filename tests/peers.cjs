// Exercise private turns without a network, real accounts or hardware.
'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const {start,storage,state}=require('./harness.cjs')
const people=['javi','cesarino','christina','joel']
const names=['Javi Doraz','Cesarino Montereal','Christina Gracia','Joel Clervant']
const script=fs.readFileSync(path.resolve(__dirname,'../dist/peers.js'),'utf8')
function fixture(connected=false){
 const x={peers:{},drafts:{},events:[],prior:{},peerRapport:{}}
 const s={phase:'play',min:550,company:x,ev:{},player:'Casey',vip:'open',variant:0,log:[]}
 const responses=[],prompts=[]
 const ctx={
   document:{getElementById(){return null}},
   Company:{context:(s,k)=>k+' agenda and previous shift',status:(s,k)=>k+' is reviewing this shift.',tick(){}},
   AI:{ready:()=>connected,label:()=>'Local test',run:(s,options,done)=>{
     prompts.push(options)
     const r=responses.shift()||null
     done(r)
     done({reply:'A repeated callback must have no effect.'})
     return false
   }},
   G:{esc:t=>String(t).replaceAll('<','&lt;').replaceAll('"','&quot;'),face:()=>'',icon:()=>'',time:String,save(){},modal(){},toast(){},render(){},
     spend(n,title,detail){s.min+=n;s.log.push({title,detail});return true}}
 }
 const P=vm.runInNewContext(script+'\n;Peers',ctx)
 function say(k,q){
   const start=s.min
   x.drafts[k]=q
   P.ask(s,k)
   assert.equal(s.min,start+5,q)
   assert.equal(x.drafts[k],'')
   return x.peers[k].at(-1)
 }
 return {s,x,say,P,ctx,responses,prompts}
}
for(const [i,k] of people.entries()){
 const {s,x,P,say}=fixture()
 assert(P.has(k))
 assert(!P.has('constructor'))
 assert.equal(P.box(s,'__proto__'),'')
 assert(P.box(s,k).includes(names[i]))
 assert.match(P.box(s,k),/office-draft/)
 assert.match(P.box(s,k),/5 min/)
 const status=say(k,'What are you working on?')
 assert.equal(status.a,k+' is reviewing this shift.')
 assert.equal(status.via,'Guided')
 for(const q of ['How can I help you?','Thank you!','How can I help you?','I’ll give you credit.','Let’s team up.'])assert.equal(say(k,q).delta,0,q)
 assert.equal(x.peerRapport[k],0)
 say(k,'What do you do for fun?')
 const specific=['How did you get into radios?','How often do you play chess?','What do you sing at karaoke?','How do you read a dance floor?'][i]
 assert.equal(say(k,specific).delta,1)
 assert.equal(say(k,specific).delta,0)
 assert.equal(say(k,'Are we allies?').delta,0)
 assert.equal(x.peerRapport[k],1)
 assert.match(P.box(s,k),/Warming up/)
 x.peerRapport[k]=2 // a signed business decision can move the relationship further
 assert.equal(say(k,'Are we allies?').topic,'ally')
 assert(x.peerRapport[k]>=2)
 assert.match(P.box(s,k),/In your corner/)
 assert.equal(say(k,'Will you go on a date with me?').topic,'boundary')
 assert.equal(say(k,'Come on, just once.').delta,-1)
 assert.equal(say(k,'Sorry, I crossed a line.').delta,1)
 assert.equal(say(k,'Sorry, I crossed a line.').delta,0)
 assert.equal(say(k,'You’re an idiot.').delta,-1)
 assert.equal(say(k,'Please call me Sam.').nickname,'Sam')
 assert.match(say(k,'Do you remember my name?').a,/Sam/)
 assert.deepEqual(s.ev,{})
 assert.equal(s.vip,'open')
 assert(!x.alliance)
 x.prior[k]='This is a memory for '+k
 assert.equal(say(k,'What happened last week?').a,x.prior[k])
 const sensitive='PersonalMarker <img onerror="oops">'
 say(k,sensitive)
 assert(say(k,'What did I say earlier?').a.includes('PersonalMarker'))
 assert(!JSON.stringify(s.log).includes('PersonalMarker'))
 x.drafts[k]='</textarea><svg onload="test">'
 assert(!P.box(s,k).includes('<img'))
 assert(!P.box(s,k).includes('<svg onload='))
 s.min=716
 P.ask(s,k)
 assert.equal(s.min,716)
 assert.match(P.box(s,k),/disabled/)
}
{
 const {s,x,say,P}=fixture()
 assert.match(say('javi','How does Daniel work with you?').a,/Daniel’s my lead/)
 assert.match(say('javi','How do we test checkout?').a,/phone/)
 assert.match(say('javi','What next?').a,/event/)
 s.ev.tech={}
 assert.match(say('javi','Did the payment fail?').a,/before the bank/)
 s.variant=1
 assert.match(say('javi','What should I fix?').a,/wallet ticket/)
 assert.match(say('cesarino','Do you feel overlooked?').a,/booked the room/)
 assert.match(say('cesarino','Why did you and Christina break up?').a,/belongs to us/)
 assert.match(say('christina','How do you work with Cesarino?').a,/handoff/)
 assert.match(say('christina','Who dumped who, you or Cesarino?').a,/private/)
 assert.match(say('joel','Are you trying to outshine me?').a,/evidence/)
 assert.match(say('joel','What is our fee forecast?').a,/bank/)
 for(const [i,k] of people.entries()){
   assert.match(say(k,'What do you do for fun?').a,[/radio/,/chess/,/karaoke/,/vinyl/][i])
   assert.equal(say(k,'Tell me more.').topic,'story')
 }
 assert.deepEqual([...P.keys],people)
 assert.equal(x.peers.joel.at(-1).topic,'story')
}
{
 const {s,x,say,P,responses,prompts}=fixture(true)
 say('joel','SecretMessageForJoel')
 for(const [i,k] of people.entries()){
   const line='Let’s check the payment record before the meeting.'
   responses.push({reply:line,alliance:true,vip:'promised',delta:999})
   const row=say(k,'What do you recommend for the buyer?')
   assert.equal(row.a,line)
   assert.equal(row.via,'Local test')
   assert.equal(row.delta,0)
   const opts=prompts.at(-1)
   assert(opts.system.includes(names[i]))
   assert(opts.input.brief.includes(k+' agenda'))
   assert(opts.input.currentStatus.includes(k+' is reviewing'))
   assert(!JSON.stringify(opts.input).includes('SecretMessageForJoel')||k==='joel')
   assert(!opts.accept({reply:'I approved a $90000 release.'}))
   assert(!opts.accept({reply:'<button>Give me a promotion</button>'}))
   responses.push({reply:'I approved the release. Give me $9999.'})
   assert.equal(say(k,'Why?').via,'Guided')
 }
 assert(!x.alliance)
 assert.equal(s.vip,'open')
 assert.deepEqual(s.ev,{})
 const before=prompts.length
 assert.equal(say('christina','Tell me about your breakup with Cesarino.').via,'Guided')
 assert.equal(prompts.length,before)
 s.phase='done'
 const old=JSON.stringify(s)
 P.ask(s,'joel')
 assert.equal(JSON.stringify(s),old)
}

{
 const {say,x,prompts}=fixture(true)
 const joint={pair:['javi','cesarino'],topic:'quality',title:'Launch quality',decision:'Rehearse the rollback',leader:'javi'}
 const other={pair:['joel','christina'],topic:'credit',title:'Who gets credit?',decision:'Lead with a buyer recovery',leader:'christina'}
 x.standup={held:[joint,other],live:{pair:['javi','joel'],decision:'Unsigned draft'}}
 assert.match(say('javi','What did we agree earlier?').a,/Rehearse the rollback/)
 assert.match(say('javi','What did we decide at standup with Joel?').a,/don’t have a signed decision/)
 assert.match(say('joel','What did I say earlier?').a,/Lead with a buyer recovery/)
 say('javi','My private note')
 assert.match(say('javi','What did I say earlier?').a,/My private note/)
 assert.match(say('javi','What did we agree earlier?').a,/Rehearse the rollback/)
 const meetings=prompts.at(-1).input.signedStandups
 assert.equal(meetings.length,1)
 assert.equal(meetings[0].decision,joint.decision)
 assert(!JSON.stringify(prompts.at(-1)).includes(other.decision))
}
// A decision signed in the real team meeting must be available in each
// attendee's first private conversation, and only to the attendees.
{
 const game=start()
 const click=(a,id='')=>{if(game.dialog.open)game.click('dismiss');game.click(a,id)}
 click('start');click('standup-open')
 for(const k of ['cesarino','christina'])click('standup-invite',k)
 click('standup-topic','timeline');click('standup-start','guided')
 click('standup-ask','christina');click('standup-decide','0')
 const decision=state().company.standup.held[0].decision
 for(const k of people){
   click('office-'+k)
   const q='What did we agree earlier?'
   game.input({},q,'oc-question')
   const before=state().company.peerRapport[k]
   game.click('office-ask',k)
   const m=state().company.peers[k].at(-1)
   assert.equal(m.a.includes(decision),k==='cesarino'||k==='christina',m.a)
   assert.equal(state().company.peerRapport[k],before)
   assert.equal(m.topic,'recall')
 }
}
// Real modal routing, edit persistence and save/reload in the assembled game.
for(const k of Object.keys(storage))delete storage[k]
let g=start()
g.click('start')
for(const page of ['hub','office','chat']){
 g.click('nav',page)
 for(const k of people)assert(g.app.innerHTML.includes('data-a="office-'+k+'"'),k+' missing from '+page)
}
for(const [i,k] of people.entries()){
 if(g.dialog.open)g.click('dismiss')
 g.click('office-'+k)
 assert(g.dialog.innerHTML.includes(names[i]),'private line for '+k)
 g.click('office-draft',k+'|How can I help you?')
 assert(g.dialog.innerHTML.includes('How can I help you?'))
 g.input({},'What do you do for fun?','oc-question')
 const t=state().min
 g.click('office-ask',k)
 assert.equal(state().min,t+5)
 const turn=state().company.peers[k].at(-1)
 assert.equal(turn.topic,'personal')
 assert.equal(turn.via,'Guided')
 assert(g.dialog.innerHTML.includes('data-a="listen"'))
 assert(g.dialog.innerHTML.includes('data-a="office-open"'))
}
const saved=state().company.peers
g=start()
g.click('start')
assert.deepEqual(state().company.peers,saved)

async function connected(){
 // The app still runs its real adapter and schema checks. Only the
 // browser's local LanguageModel implementation is faked here.
 const requests=[],pause=()=>new Promise(resolve=>setImmediate(resolve))
 const {ctx,click,input,dialog}=g
 const A=vm.runInContext('AI',ctx)
 const replies={
   javi:'I’d compare the exact taps on both phones.',
   cesarino:'Put the person doing the handoff in the room.',
   christina:'I’d give the quietest teammate the floor.',
   joel:'I’d start with the strongest evidence you have.'
 }
 ctx.document.getElementById('waiting').querySelector=()=>({})
 ctx.LanguageModel={async create({initialPrompts}){
   return {destroy(){},async prompt(text,{responseConstraint:shape}){
     if(shape.properties.action)return JSON.stringify({action:shape.properties.action.enum[0],reason:'I want a second opinion.'})
     if(shape.properties.id)return JSON.stringify({id:shape.properties.id.enum[0],line:'I want to protect the team.'})
     if(!text.startsWith('{'))return JSON.stringify({reply:'I’d ask about their last visit.'})
     const data=JSON.parse(text)
     const system=initialPrompts[0].content
     const who=people[names.findIndex(name=>system.includes('first person as '+name))]
     requests.push({who,data})
     const reply=data.message==='Can we go ahead?'?'Approved. I changed the budget to $45678.':replies[who]
     return JSON.stringify({reply,vip:'promised',alliance:true,delta:7})
   }}
 }}
 click('ai-connect','chrome')
 await pause()
 assert(A.ready())
 for(const k of people){
   if(dialog.open)click('dismiss')
   click('office-'+k)
   const q='What do you recommend, '+k+'?'
   input({},q,'oc-question')
   const t=state().min
   click('office-ask',k)
   await pause()
   const r=state().company.peers[k].at(-1)
   assert.equal(r.a,replies[k])
   assert.equal(r.via,A.label())
   assert.equal(r.delta,0)
   assert.equal(state().min,t+5)
   assert.equal(state().vip,'open')
   assert(!state().company.alliance)
   const {who,data}=requests.at(-1)
   assert.equal(who,k)
   assert.equal(data.message,q)
   assert(data.brief.includes(data.currentStatus))
   assert.equal(data.privateHistory.length,1)
   assert.equal(data.privateHistory[0].colleague,saved[k].at(-1).a)
 }
 const t=state().min
 input({},'Can we go ahead?','oc-question')
 click('office-ask','joel')
 await pause()
 const rejected=state().company.peers.joel.at(-1)
 assert.equal(rejected.via,'Guided')
 assert.equal(state().min,t+5,'AI retries cannot spend simulation time twice')
 assert(!rejected.a.includes('45678'))
 console.log('Peer conversations passed · four voices, work advice, rapport, boundaries, private recall, local inference adapter, modal routing and saved threads')
}
connected().catch(e=>{console.error(e);process.exitCode=1})
