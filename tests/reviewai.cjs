// Run with node tests/reviewai.cjs. LAUNCH_CITY_LIVE=1 additionally exercises
// a locally installed Ollama qwen2.5:3b. No model requests in the default run.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const source=n=>fs.readFileSync(path.join(__dirname,'../dist',n+'.js'),'utf8')
function load(AI){
  const ctx={AI,setTimeout,clearTimeout}
  vm.runInNewContext(source('reviewai')+';this.manager=ReviewAI',ctx)
  return ctx.manager
}
const mode='Local test'
const cases=[
  [
    {id:'contained',tone:'strong',observation:'You stopped the rollout when six duplicate charges surfaced.',
      review:'You stopped the rollout when six duplicate charges surfaced. You also corrected the VIP promise before it became the plan.',
      next:'Verify all six cases with Camila before Daniel restarts the rollout.'},
    {judgment:'I value the pause because a double charge can cost us a buyer’s trust.',
      expectation:'I want you to check each case with Camila before the rollout resumes.'}
  ],
  [
    {id:'overpromise',tone:'risk',observation:'You kept paid guests moving while the team matched the missing events.',
      review:'You kept paid guests moving while the team matched the missing events. But you confirmed VIP without approval. Daniel has no delivery slot.',
      next:'Remove the unapproved date. Ask Vanessa and Daniel to repeat the same scope back to Val.'},
    {judgment:'I worry about a VIP promise that depends on time the team cannot spare.',
      expectation:'I want you to confirm the revised scope with Daniel and Vanessa.'}
  ],
  [
    {id:'forecast',tone:'mixed',observation:'You restored tracking and kept the door team checking receipts.',
      review:'You restored tracking and kept the door team checking receipts. That forecast conflicts with the settled orders.',
      next:'Show Marcus settled orders, the $4 platform fee and what still needs verification.'},
    {judgment:'I worry about the reliability of a forecast that conflicts with real orders.',
      expectation:'I want you to show Marcus the settled orders behind each fee estimate.'}
  ],
  [
    {id:'charge-recovery',tone:'risk',observation:'Six buyers were charged twice. Your order left them without a safe recovery plan.',
      review:'Six buyers were charged twice. Your order left them without a safe recovery plan. I need a named owner for every affected buyer.',
      next:'Pause the affected rollout. Have Camila contact all six buyers and Daniel investigate.'},
    {judgment:'I worry about the extra work a double charge puts on a buyer.',
      expectation:'I want you to assign Camila to contact each buyer about the duplicate charge.'}
  ]
]
async function unit(){
  const [o,good]=cases[0]
  const untouched=JSON.stringify(o)
  assert.equal(load().fallback(o).text,o.review)
  assert.equal((await load().generate(o)).generated,false)
  for(const [sample,pair] of cases){
    const model=load({
      ready:()=>true,label:()=>mode,
      run(state,opts,cb){
        assert.equal(state,null)
        assert(!JSON.stringify(opts).includes('hidden'))
        assert.equal(opts.input.nextStep,sample.next)
        assert.equal(opts.input.record,sample.review)
        assert.match(opts.system,/Sofia/)
        queueMicrotask(()=>cb(pair))
      }
    })
    const outcome=Object.freeze({...sample,why:[{action:'hidden'}],people:[{comment:'hidden'}],career:'hidden'})
    const result=await model.generate(outcome)
    assert.equal(result.generated,true,sample.id)
    assert.equal(result.provider,mode)
    assert.equal(result.text,[sample.observation,pair.judgment,pair.expectation].join(' '))
    assert.equal(result.reason,'')
    assert(!result.text.includes('hidden'))
  }
  const mock=(changes={})=>load({ready:()=>true,label:()=>mode,...changes})
  for(const bad of [
    {judgment:'I value this week and you get a promotion.'},
    {judgment:'I worry about how you stopped the rollout.'},
    {judgment:'I value your choice to expand the rollout.'},
    {judgment:'I value the way you handled the case with Albert.'},
    {judgment:'I value how 77 buyers received refunds.'},
    {judgment:'I value how you doubled paid orders.'},
    {judgment:'I value how you refunded duplicate charges.'},
    {judgment:'I value your confidence and diligence.'},
    {judgment:'<b>I value how you paused the rollout.</b>'},
    {expectation:'I want you to ask every buyer to pay again.'},
    {expectation:'I want you to give a bonus to every buyer.'},
    {expectation:'I want you to share private business secrets.'},
    {expectation:'I want you to order more pizzas.'},
    {expectation:'I want you to ignore the rollout and continue.'},
    {expectation:''}
  ]){
    const response=await mock({run(s,opts,cb){cb({...good,...bad})}}).generate(o)
    assert.equal(response.generated,false,JSON.stringify(bad))
    assert.equal(response.text,o.review)
    assert.equal(response.provider,'Guided')
    assert.match(response.reason,/verified/)
  }
  for(const setup of [
    {busy:true},{ready:()=>false},{run(){throw Error('test')}},
    {run(s,opts,cb){cb(null,'You chose a guided response.');cb(good)}}
  ]){
    const response=await mock(setup).generate(o)
    assert.equal(response.generated,false)
    assert.equal(response.text,o.review)
    assert(response.reason.length)
  }
  assert.equal(JSON.stringify(o),untouched)
  console.log('Review generator passed · strong, mixed, at risk, correction, unsupported claims, cancellation and offline fallback')
}
async function adapter(live=false){
  // Exercise the real schema validator, transport and modal lifecycle.
  let body,waiting={open:false,showModal(){this.open=true},close(){this.open=false},querySelector(){return {}}}
  const ctx={window:{},console,document:{getElementById(){return waiting}},
    setTimeout,clearTimeout,AbortController,G:{render(){},toast(){}},esc:String,
    fetch:live?fetch:async (url,opts)=>{
      assert.equal(url,'http://127.0.0.1:11434/api/chat')
      body=JSON.parse(opts.body)
      return {ok:true,json:async()=>({message:{content:JSON.stringify(cases[0][1])}})}
    }
  }
  vm.runInNewContext(source('ai').replace('let active=null',`let active={kind:'ollama',model:'qwen2.5:3b',name:'Ollama · Local AI'}`)+';this.provider=AI',ctx)
  const model=load(ctx.provider)
  for(const [sample] of live?cases:cases.slice(0,1)){
    const review=await model.generate(sample)
    assert(!waiting.open)
    assert.equal(ctx.provider.busy,false)
    if(!live)assert.deepEqual(body.format.required,['judgment','expectation'])
    if(live)console.log(review)
    assert.equal(review.provider,'Ollama · Local AI',review.reason)
    assert(review.generated)
  }
  console.log('Review adapter passed · '+(live?'live Ollama':'simulated model transport'))
}
unit().then(()=>adapter()).then(()=>process.env.LAUNCH_CITY_LIVE==='1'?adapter(true):null).catch(err=>{console.error(err);process.exitCode=1})
