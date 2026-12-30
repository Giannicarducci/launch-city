// Deliberate bad input must neither earn work progress nor turn a quotation,
// ordinary swearing, an apology or an HR report into a conduct dismissal.
'use strict'
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict')
const packaged=process.argv[2]
const source=packaged?Array.from(fs.readFileSync(packaged,'utf8').matchAll(/<script>([\s\S]*?)<\/script>/g),m=>m[1]).find(s=>/^const InputGuard=/m.test(s)):fs.readFileSync(path.join(__dirname,'../dist/inputguard.js'),'utf8')
assert(source,'InputGuard module is missing from the game')
const guard=vm.runInNewContext(source+'\nInputGuard')
const clone=v=>JSON.parse(JSON.stringify(v))
const fixture=()=>({phase:'play',min:550,ev:{},career:{weeks:2,rank:1,rep:65,reserve:6400},careerResult:{title:'Earlier review'}})
for(const value of ['asdfghjkl','qwertyuiop','aaaaaaaaa','banana banana','blah blah blah']){
 const s=fixture(),before=clone(s)
 const r=guard.inspect(s,value,{kind:'note',recipient:'mentor'})
 assert.equal(r.category,'nonsense',value)
 assert(r.blocked&&!r.ended&&!r.warning)
 assert.match(r.body,/question|task|customer|evidence/i)
 assert.equal(s.career.inputGuard.strikes,0)
 assert.equal(s.min,before.min)
 assert.deepEqual(s.ev,before.ev)
 assert.deepEqual(s.careerResult,before.careerResult)
 for(const key of ['weeks','rank','rep','reserve'])assert.equal(s.career[key],before.career[key])
}
for(const value of [
 'I have not done PM work before.','What does PM mean?','I disagree with your recommendation.',
 'This bug is fucking frustrating.','What the fuck happened to the payment count?',
 'The banana supplier needs an updated delivery date.','Our qwerty keyboard is not working.',
 '12345','Thank you','lol','¿Cómo puedo comparar estos datos?','你好',
 'You are not an idiot.',"You aren't useless.","I don't think you are an idiot.",
 'I will not say fuck you.',"I didn't call you an idiot.",'Please do not say fuck you to customers.',
 'I apologize for saying fuck you.','I am sorry I called you an idiot.',
 'A customer said "fuck you" during the call.','My colleague called me a useless idiot.',
 'I want to report that a manager said “fuck you” and “you are useless”.',
 'The message read: "Shut the fuck up". I need help reporting this.',
 'What does "fuck you" mean?','A player wrote "fuck you"; how do I report it?',
 '"You are stupid" was what the customer said to me.','I was told "you are an idiot" in a meeting.','Why did you say "you are stupid"?',
 'Your plan has a stupid dependency.','I feel useless and need help.'
]){
 const s=fixture(),before=clone(s)
 assert.equal(guard.inspect(s,value,{kind:'message',recipient:'camila'}),false,value)
 assert.deepEqual(s,before,'a normal or reported message changed game state: '+value)
}
for(const kind of ['hr','hr-report','hr-help','human-resources']){
 const s=fixture(),before=clone(s)
 assert.equal(guard.inspect(s,'fuck you',{kind,recipient:'joshune'}),false,'HR report context must stay exempt')
 assert.deepEqual(s,before,'HR report text created a conduct ledger')
}
for(const value of ['Fuck you.','fuckyou','You are a useless idiot.',"You're a fucking moron.",'You stupid idiot.','Shut the fuck up.',"I disagree, but fuck you.",'I reported the incident. Fuck you.','Sorry, but fuck you.','The player said "fuck you". Now you are an idiot.','"You are stupid" was what the customer said to me, but fuck you.','The customer said "you are stupid", and fuck you.']){
 const s=fixture(),r=guard.inspect(s,value,{kind:'message',recipient:'daniel'})
 assert(r?.blocked&&r.warning===1&&!r.ended,'direct insult was not warned: '+value)
 assert.match(r.body,/warning 1 of 3/i)
}
{
 let s=fixture(),original=clone(s)
 for(let n=1;n<=3;n++){
  const r=guard.inspect(s,n===1?'Fuck you.':n===2?'You are useless.':"You're an idiot.",{kind:'message',recipient:'sofia'})
  assert.equal(r.warning,n)
  assert.equal(r.ended,n===3)
  assert.equal(s.career.inputGuard.events.length,n)
  assert.equal(s.career.inputGuard.strikes,n)
  assert.deepEqual(s.careerResult,original.careerResult,'input policy rewrote a career review')
  assert.equal(s.phase,'play','pure guard changed the game phase')
  assert.equal(s.min,550)
  assert(!JSON.stringify(s.career.inputGuard).includes('Fuck you'),'raw abuse was copied into the guard ledger')
  s=clone(s)
  guard.init(s)
  if(n===2)assert.match(guard.view(s),/final warning/i)
 }
 assert(guard.ended(s))
 assert.match(guard.view(s),/Marcus Cole/)
 assert.match(guard.view(s),/employment.*ends now/i)
 const before=JSON.stringify(s.career.inputGuard)
 assert(guard.inspect(s,'A later normal question',{kind:'message'}).ended)
 assert.equal(JSON.stringify(s.career.inputGuard),before,'an ended run accumulated more strikes')
}
{
 const s={min:550}
 guard.inspect(s,'fuck you',{recipient:'daniel'})
 assert.equal(s.inputGuard.strikes,1)
 s.career={weeks:0}
 guard.init(s)
 assert.equal(s.career.inputGuard.strikes,1,'creating the career reset an earlier warning')
 assert(!Object.hasOwn(s,'inputGuard'))
 const next={career:clone(s.career)}
 guard.inspect(next,'you are useless',{recipient:'camila'})
 assert.equal(next.career.inputGuard.strikes,2,'the next assignment reset career-wide warnings')
 const separatePractice={quick:true,career:clone(s.career)}
 guard.inspect(separatePractice,'fuck you',{recipient:'camila'})
 assert.equal(s.career.inputGuard.strikes,1,'isolated practice changed the saved career')
}
{
 const s={career:{inputGuard:{strikes:2,events:[{warning:1,category:'direct-insult',recipient:'<unsafe>',text:'private text'},{warning:2,category:'direct-insult',recipient:'javi'}]}},inputGuard:{strikes:1,events:[{warning:1,category:'direct-insult',recipient:'javi'}]}}
 const ledger=guard.init(s)
 assert.equal(ledger.strikes,2)
 assert.equal(ledger.events.length,2)
 assert.doesNotMatch(JSON.stringify(ledger),/private text|unsafe/)
 assert.doesNotMatch(guard.view(s),/<unsafe>/)
}

console.log('Input guard passed · narrow nonsense redirects, direct-insult warnings, quoted reports/negation/apologies/HR exemptions, career-wide persistence and three-strike CEO dismissal without changing game results.')
