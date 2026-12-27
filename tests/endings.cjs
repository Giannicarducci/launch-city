// Exercise the same scripts & actual click handlers as the standalone game.
// Mock the Chrome model transport only. No downloaded model or paid key.
const {start,storage,state}=require('./harness.cjs')
const assert=require('node:assert/strict')
const key='launchcity.local.l1.ai2'
const tick=()=>new Promise(r=>setImmediate(r))
const quick=(g,v=0,commit=false,unsafe=false)=>{
 const {click,app,dialog}=g
 click('quick-info')
 assert.match(dialog.innerHTML,/Play the final shift/)
 click('quick-start',String(v))
 assert.match(app.innerHTML,/Answer Sofia/)
 if(!commit)click('live-date','hold')
 click('live-send','handoff')
 click('live-source','ledger')
 click('live-send','reply')
 click('plan-finish')
 click('live-release',unsafe?'all':v?'local':'pause')
 click('live-crew','support')
 click('live-send','friday')
 assert.match(app.innerHTML,/Sofia’s review/)
 click('ending-tab','review')
}
const test=async()=>{
 let g=start()
 g.click('start')
 const current=storage[key]
 assert(state().started)
 g.click('menu')
 for(const [v,commit,unsafe,title] of [
  [0,false,false,'A delay you can defend'],[1,false,false,'On time, in sync'],
  [1,true,false,'On time, out of sync'],[0,true,false,'A delay and a rift'],
  [0,false,true,'Six cases still open']
 ]){
  quick(g,v,commit,unsafe)
  assert.equal(g.app.innerHTML.match(/<h1[^>]*>([^<]*)/)[1],title)
  assert.match(g.app.innerHTML,/Guided review/)
  assert.match(g.app.innerHTML,/Enable AI review/)
  g.click('ending-tab','team')
  g.click('ending-person','daniel')
  assert.match(g.app.innerHTML,/Daniel Park/)
  g.click('ending-tab','why')
  assert.match(g.app.innerHTML,/Noon · VIP date/)
  if(!unsafe){
    assert.match(g.app.innerHTML,/Replay from noon/)
    g.click('ending-noon')
    if(commit)g.click('live-date','hold')
    g.click('live-send','handoff')
    g.click('live-source','ledger')
    g.click('live-send','reply')
    g.click('plan-finish')
    g.click('live-release',v?'local':'pause')
    g.click('live-crew','support')
    g.click('live-send','friday')
    g.click('ending-tab','review')
    assert.match(g.app.innerHTML,/Original week/)
    assert.match(g.app.innerHTML,/Reactions changed for/)
    assert.equal(storage[key],current)
    g.click('menu')
    assert.match(g.app.innerHTML,/Why this ending/)
    g.click('ending-tab','review')
    assert.equal(g.app.innerHTML.match(/<h1[^>]*>([^<]*)/)[1],title)
  }
  g.click('ending-tab','skills')
  assert.match(g.app.innerHTML,/sample ratings/)
  g.click('menu')
  assert.equal(storage[key],current)
 }
 console.log('Quick play passed • five distinct endings. No changes to saved career.')
 // Materialize a fixture from the actual quick path via the final export action.
 let saved
 const capture=g.ctx.Plan.act
 g.ctx.Plan.act=(a,id,s)=>{if(a==='plan-export'){saved=JSON.parse(JSON.stringify(s));return false}return capture(a,id,s)}
 quick(g)
 g.click('plan-export')
 assert(saved.weekHandoff.title&&saved.plan.friday)
 delete saved.quick
 delete saved.weekReview
 delete saved.weekHandoff
 delete saved.rewind
 delete saved.preNoon
 storage[key]=JSON.stringify(saved)
 g=start()
 g.click('start')
 assert.equal(state().weekHandoff.id,'contained')
 const record=state().weekHandoff
 g.click('ending-tab','review')
 assert.match(g.app.innerHTML,/Guided review/)
 const {ctx,click,dialog}=g
 const waiting=ctx.document.getElementById('waiting')
 waiting.querySelector=()=>({})
 let responses=0,empty=()=>{}
 ctx.LanguageModel={
  availability:async()=>'available',
  create:async()=>({destroy:empty,prompt:async (p,opts)=>{
    const keys=opts.responseConstraint.required.join()
    if(keys==='reply')return JSON.stringify({reply:'Walk me through your last purchase.'})
    assert.equal(keys,'judgment,expectation')
    assert.match(p,/duplicate charges/)
    assert(!p.includes('Gianni'))
    responses++
    return JSON.stringify(responses===1?{judgment:'I will promote you today.',expectation:'No need to check.'}:
     {judgment:'I value the pause because a duplicate charge can cost us trust.',expectation:'I want you to check each case with Camila before the rollout resumes.'})
  }})
 }
 click('ai')
 click('ai-connect','chrome')
 await tick()
 assert.match(dialog.innerHTML,/Generate Sofia’s review/)
 click('ending-ai')
 await tick()
 assert(!waiting.open)
 assert.equal(responses,2)
 assert.equal(state().weekReview.generated,true)
 assert.match(g.app.innerHTML,/AI review · Chrome/)
 assert.match(g.app.innerHTML,/I value the pause/)
 assert.deepEqual(state().weekHandoff,record)
 const aiText=state().weekReview.text
 g=start()
 g.click('start');g.click('ending-tab','review')
 assert(g.app.innerHTML.includes(aiText))
 assert.deepEqual(state().weekHandoff,record)
 g.click('restart');g.click('confirmRestart')
 assert.equal(state().lastReport.ending.id,'contained')
 assert(!state().weekReview)
 assert.equal(state().phase,'play')
 console.log('Review flow passed • legacy save, Chrome transport simulation, invalid result, retry, generated feedback, reload and next run.')
}
test().catch(e=>{console.error(e);process.exitCode=1})
