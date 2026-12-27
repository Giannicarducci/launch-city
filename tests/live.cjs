// Optional integration check with Ollama's local Qwen model already installed.
'use strict'
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict')
const code=name=>fs.readFileSync(path.join(__dirname,(['studio','casesA','casesB'].includes(name)?'../archived/studio/':'../dist/')+name+'.js'),'utf8')
const provider={kind:'ollama',model:'qwen2.5:3b'}
const runtime={window:{},console,document:{addEventListener(){},getElementById(){return null}},setTimeout,clearTimeout,fetch,AbortController}
vm.createContext(runtime)
vm.runInContext(code('ai').replace('return {run,ready,label,settings,connect','return {infer,run,ready,label,settings,connect')+';window.adapter=AI;',runtime)
const adapter=runtime.window.adapter
const state={variant:0,player:'Local tester',phase:'play',page:'chat',min:550,read:{},met:{},ev:{},log:[],vip:'open'}
let pending
const events={}
const env={
 document:{addEventListener(k,f){(events[k]??=[]).push(f)},querySelector(){return null},querySelectorAll(){return[]},getElementById(){return null}},
 requestAnimationFrame:f=>f(),time:String,face:()=>'',esc:String,URL,console,
 G:{bond:()=>({score:0,label:'Open',history:[]}),time:String,spend(n){state.min+=n;return true},modal(){},save(){},render(){},record(title,detail){state.log.push({title,detail})},gain(k,t,b){state.ev[k]={title:t,body:b}},relate(){},esc:String,icon:()=>'',face:()=>'',toast(t){console.log('notice',t)}},
 AI:{run(s,opts,done){assert(!pending);pending={opts,done};return false},label:()=>provider.model,ready:()=>true}
}
env.window=env;vm.createContext(env)
for(const mod of ['chat','huddle','casesA','casesB','studio','plan'])vm.runInContext(code(mod),env)
const room=vm.runInContext('Room',env)
const {Plan,Studio}=env
const type=(dataset,value)=>events.input.forEach(f=>f({target:{dataset,value}}))
async function generate(topic){
 assert(pending,topic+' did not request an AI turn')
 const {opts,done}=pending;pending=null
 const start=Date.now()
 const result=await adapter.infer(provider,opts,AbortSignal.timeout(90000))
 console.log(topic,'in',Date.now()-start+'ms',JSON.stringify(result))
 done(result)
}
async function test(){
 const errors=[]
 async function check(label,fn){try{await fn();console.log('PASS',label)}catch(e){console.error('FAIL',label,e);errors.push(label);pending=null}}
 await check('Team room',async()=>{
  const text='What if our door host gave every guest with a blank phone screen a numbered paper wristband and let them wait in the lounge while support checks their existing ticket? What could go wrong and who would handle it?'
  state.roomDraft={a:'camila',b:'daniel',text}
  room.hold(state)
  await generate('Camila + Daniel')
  const meeting=state.room[0]
  assert.equal(meeting.mode,'AI');assert.equal(meeting.pm,text)
  assert.notEqual(meeting.first,meeting.second)
  assert.match(meeting.first+' '+meeting.second,/wristband|paper|lounge|numbered/i)
  for(const k of ['camila','daniel']){
    const line=state.chat.threads[k].at(-1)
    assert.equal(line.channel,'meeting');assert.equal(line.mode,'AI')
    assert(line.text.includes(meeting.first)&&line.text.includes(meeting.second))
  }
  assert.equal(state.min,560)
  if(!/camila/i.test(meeting.second))console.warn('The second speaker did not address Camila by name.')
 })
 await check('Studio',async()=>{
  state.page='studio'
  Studio.view(state);Studio.act('studio-create','',state);Studio.view(state)
  const notes='A neighborhood ceramics studio runs four pottery wheels. Every Saturday it posts 24 reservation slots. Last month, half of the people on the waitlist saw a cancellation notice too late to attend. Members want a standby line at the door, while the owner can spare only one volunteer. Should we try a standby line or adjust when alerts go out?'
  type({stSrc:'raw'},notes)
  assert.equal(state.studio.src.raw,notes)
  Studio.act('studio-generate','',state)
  await generate('Pasted pottery reservation case')
  const d=state.studio
  assert.match(d.method,/^AI suggestion( · source excerpt)?$/);assert.equal(d.route,'review')
  assert(!/\b12\b/.test(d.draft.scene),'Do not invent a waitlist size from a proportion')
  console.log('Studio draft method',d.method)
  for(const field of ['title','role','skill','scene','question','twist','debrief'])assert(d.draft[field].trim())
  assert.match(d.draft.scene,/pottery|ceramic|wheel/i)
  const title=d.draft.title
  Studio.act('studio-save','play',state)
  assert(!d.src);assert.equal(d.custom[0].title,title)
  assert.match(Studio.view(state),/Your first call/)
 })
 await check('Custom priority',async()=>{
  state.page='plan';Plan.view(state)
  Plan.act('plan-step','1',state);Plan.act('plan-newjob','',state)
  const proposal={title:'Bring back the last stable checkout',details:'Roll back to the previous working form only on older phones. Test a purchase on two affected devices.',tradeoff:'Defer the new form rollout until we can reproduce the defect.',days:'2',owner:'daniel'}
  for(const [job,value] of Object.entries(proposal))type({job},value)
  Plan.act('plan-savejob','',state)
  await generate('Daniel reviews a new priority')
  const job=state.plan.custom[state.plan.order[0]]
  assert.equal(job.title,proposal.title);assert.equal(job.days,2)
  assert.match(job.method,/AI/);assert.equal(job.effect,'rollback')
  assert.equal(Plan.context(state).order[0].tradeoff,proposal.tradeoff)
  assert(Plan.view(state).includes(job.feedback))
 })
 assert.deepEqual(errors,[])
 console.log('All 3 local model tests passed')
}
test().catch(e=>{console.error(e);process.exitCode=1})
