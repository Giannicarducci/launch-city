// Verify a what-if against the normal Friday dispatch, including capped trust.
// Simulation hooks throw if the practice path calls into the real run.
'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const code=k=>fs.readFileSync(path.join(__dirname,'../dist/'+k+'.js'),'utf8')
const keys=['sofia','daniel','camila','val','vanessa','marcus']
let live=null
function career(){
  if(!live)throw new Error('Practice tried to mutate or read the real career')
  return live
}
const ctx={
  Chat:{people:Object.fromEntries(keys.map(k=>[k,{name:k,role:'Test'}]))},
  requestAnimationFrame:()=>{},document:{addEventListener(){},querySelector:()=>null},
  G:{
    icon:()=>'',face:()=>'',time:k=>String(k),esc:k=>String(k),cue(){},toast(){},
    save:career,go:career,render:career,
    bond:k=>ctx.Director.bond(career(),k),relate:(...args)=>ctx.Director.relate(career(),...args),
    record:(title,detail)=>career().log.unshift({time:live.min,title,detail})
  }
}
ctx.window=ctx
vm.createContext(ctx)
for(const [file,name] of [['plan'],['oncall','OnCall'],['director','Director'],['culture','Culture'],['rewind','Rewind'],['outcomes','Outcomes']]){
  vm.runInContext(code(file)+(name?'\nthis.'+name+'='+name:''),ctx,{filename:file+'.js'})
}
const {Plan,Director,Culture,Rewind}=ctx
const clone=s=>JSON.parse(JSON.stringify(s))
function build(variant,eff,initialTrust){
  const main=variant?'count':'pay',ev={}
  for(const k of ['ledger','model','goal','tickets','tech','venue','test','bugs','authority'])ev[k]={title:k,body:k}
  const custom=eff==='rollback'?{rollback:{effect:'rollback',owner:'daniel',title:'Restore the older form',days:2}}:{}
  const s={phase:'friday',page:'plan',min:720,player:'Sam',variant,vip:'held',ev,met:{val:true},log:[{time:720,title:'Updated the forecast'}],
    relations:{},culture:{seed:{val:3}},room:[],chat:{threads:{}},alerts:[],plan:{
      order:[eff,'learn','care'],sources:['ledger','tech','tickets'],fee:'4',contribution:'2.5',focus:main,metric:main,stop:main,
      date:'daily',owner:'daniel',custom,handoff:'clarify',reply:variant?'gap':'loss',words:{},typing:{},responses:{},rationale:'',
      read:{focus:main,metric:main,stop:main,target:true,guard:true},oncall:{date:'hold',release:'local',crew:'',custom:{}}}}
  for(const k of keys)Director.bond(s,k)
  for(let i=0;i<Math.abs(initialTrust);i++)Director.relate(s,'val',Math.sign(initialTrust),'Earlier decision')
  return s
}
function submit(start,move){
  const s=live=clone(start)
  if(move.typed){
    s.independent=true
    s.plan.typing.friday=move.text
    Plan.act('plan-speak','friday',s)
    assert.equal(s.phase,'friday')
    assert(s.plan.pendingDecision)
    Plan.act('plan-confirm-decision','friday',s)
  }else{
    Plan.act('live-release',move.release,s)
    Plan.act('live-crew',move.crew,s)
    Plan.act('live-send','friday',s)
  }
  assert.equal(s.phase,'done')
  Culture.sync(s)
  live=null
  return s
}
const moves=['pause','local','all'].flatMap(release=>['door','engineer','support'].map(crew=>({release,crew})))
moves.push({typed:true,text:'Pause the rollout and have support check the double charges.'})
moves.push({typed:true,text:'Please open an assisted line for older phones.'})
moves.push({typed:true,text:'Keep the successful rollback live, monitor orders, and have Camila verify receipts.'})
moves.push({typed:true,text:'Keep checkout open and monitor receipts. Stop only if duplicate charges appear.'})
moves.push({typed:true,text:'Keep the patch live and refund the six duplicate charges without pausing the rollout.'})
let total=0
for(const [variant,eff] of [[0,'pay'],[1,'count'],[0,'rollback'],[0,'pilot'],[1,'pilot']]){
  for(const trust of [-3,0,3]){
    const before=build(variant,eff,trust)
    assert.equal(Rewind.resolve(before,moves[0]),null)
    const original=submit(before,trust===3?{release:eff==='pay'?'pause':'local',crew:eff==='pilot'?(variant?'engineer':'door'):'support'}:{release:'all',crew:'support'})
    assert.equal(original.rewind.val,trust)
    const saved=JSON.stringify(original)
    for(const move of moves){
      const canonical=submit(before,move)
      const branch=Rewind.resolve(original,move)
      assert.equal(branch.plan.friday,canonical.plan.friday)
      assert.equal(branch.plan.words.friday,canonical.plan.words.friday)
      assert.deepEqual(clone(branch.relations),clone(canonical.relations))
      assert.deepEqual(clone(branch.culture),clone(canonical.culture))
      assert.deepEqual(clone(branch.log),clone(canonical.log))
      assert.deepEqual(clone(Plan.report(branch)),clone(Plan.report(canonical)))
      assert.deepEqual(clone(Rewind.evaluate(branch)),clone(Rewind.evaluate(canonical)))
      const old=clone(original)
      delete old.rewind
      assert.deepEqual(clone(Rewind.resolve(old,move).relations),clone(canonical.relations))
      assert.equal(JSON.stringify(original),saved)
      total++
    }
    for(const bad of [{},{release:'all',crew:'__proto__'},{typed:true,text:'no'}])assert.equal(Rewind.resolve(original,bad),null)
    assert.equal(JSON.stringify(original),saved)
  }
}
console.log('Rewind passed · '+total+' dispatch comparisons, free text, legacy saves, capped trust, unchanged career')

// Exercise the modal listener with production handlers without external DOM packages.
{
  const original=submit(build(0,'pay',0),{release:'all',crew:'door'})
  original.plan.words.friday='<img src=x onerror=1>'
  const snapshot=JSON.stringify(original),nodes=new Map(),events={}
  const modal={
    className:'',innerHTML:'',open:false,removed:false,
    setAttribute(){},showModal(){this.open=true},remove(){this.removed=true},
    close(){this.open=false;events.close()},
    querySelector(k){if(!nodes.has(k))nodes.set(k,{focus(){},disabled:false,textContent:''});return nodes.get(k)},
    addEventListener(k,fn){events[k]=fn}
  }
  ctx.document.createElement=tag=>{assert.equal(tag,'dialog');return modal}
  ctx.document.body={append:el=>assert.equal(el,modal)}
  ctx.G.esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
  const speech=[]
  ctx.Flow={hush(){}}
  ctx.G.say=(who,text)=>speech.push({who,text})
  const click=(rw,id)=>events.click({target:{closest:()=>({dataset:{rw,id}})}})
  assert(Rewind.open(original))
  assert(modal.open)
  assert.match(modal.innerHTML,/&lt;img src=/)
  assert(!modal.innerHTML.includes('<img'))
  click('release','pause')
  click('crew','support')
  click('send')
  assert.match(modal.innerHTML,/A safer way through/)
  assert.match(modal.innerHTML,/Release paused/)
  assert.match(modal.innerHTML,/Val holds the rollout/)
  assert.equal(speech.at(-1).who,'val')
  click('again')
  click('type')
  assert.match(modal.innerHTML,/Guided interpretation/)
  const type=value=>events.input({target:{id:'rw-order',value}})
  type('x')
  assert(modal.querySelector('[data-rw="send"]').disabled)
  type('Please expand to all venues immediately.')
  assert(!modal.querySelector('[data-rw="send"]').disabled)
  assert.equal(modal.querySelector('#rw-preview').textContent,'Expand rollout')
  click('send')
  assert.match(modal.innerHTML,/Same result at the door/)
  click('back')
  assert(!modal.open&&modal.removed)
  assert.equal(JSON.stringify(original),snapshot)
  console.log('Rewind modal passed · alternate result, typed interpretation, Val voice, safe exit, original preserved')
}
