// Exercise the real AI adapter without downloading a model or making requests.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict')
const packaged=process.argv[2]&&path.resolve(process.argv[2])
const inline=packaged?Array.from(fs.readFileSync(packaged,'utf8').matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)).filter(m=>! /\bsrc\s*=/.test(m[1])).map(m=>m[2]):null
const markers={ai:/\bconst\s+AI\s*=/,chat:/\bwindow\.Chat\s*=/}
function source(name){
 if(!inline)return fs.readFileSync(path.join(__dirname,'../dist/'+name+'.js'),'utf8')
 const found=inline.filter(code=>markers[name].test(code))
 assert.equal(found.length,1,'Expected exactly one inline '+name+' module in '+packaged)
 return found[0]
}
const flush=()=>new Promise(resolve=>setImmediate(resolve))
function dialog(){
 const nodes={button:{},p:{},progress:{}}
 return {open:false,innerHTML:'',showModal(){this.open=true},close(){this.open=false},querySelector(k){return nodes[k]||{}}}
}
async function checkout(variant,k,reply,expected){
 const s={variant,min:550,phase:'play',page:'chat',vip:'open',read:{},met:{},ev:{},log:[],contact:k},waiting=dialog()
 let finish
 const done=new Promise(resolve=>{finish=resolve})
 const ctx={window:{},console,AbortController,setTimeout,clearTimeout,esc:String,requestAnimationFrame(){},
  document:{getElementById(){return waiting},addEventListener(){},querySelector(){return null}},
  G:{icon(){return ''},face(){return ''},esc:String,time:String,save(){},toast(){},render(){},record(){},relate(){},
   spend(n){s.min+=n;return true},gain(key,title,body){s.ev[key]={title,body}},bond(){return {score:0,label:'Neutral',history:[]}}},
  fetch:async(url,opts)=>{
   assert.equal(url,'http://127.0.0.1:11434/api/chat')
   assert.equal(JSON.parse(opts.body).messages.length,2)
   return {ok:true,json:async()=>({message:{content:JSON.stringify({reply})}})}
  }}
 vm.createContext(ctx)
 vm.runInContext(source('ai').replace('let active=null',"let active={kind:'ollama',model:'mock',name:'Mock local'}")+';this.adapter=AI',ctx)
 vm.runInContext(source('chat'),ctx)
 const C=ctx.window.Chat
 C.view(s)
 C.send(s,k,k==='camila'?'Walk me through the last buyer complaint.':'Can you reproduce checkout on the older phone?',{done:finish})
 await done
 const last=s.chat.threads[k].at(-1),key=k==='camila'?'customer':'tech'
 assert.equal(last.mode,expected,JSON.stringify({variant,k,reply,last}))
 assert.equal(s.min,555)
 assert(s.ev[key],'critical evidence should still be supplied by the authored case')
 assert.match(s.ev[key].body,variant?/valid.*(?:wallet )?ticket|valid wallet ticket/:/no matching charge|before bank authorization/i)
 if(expected==='Guided')assert.notEqual(last.text,reply)
 else assert.equal(last.text,reply)
 assert.equal(ctx.adapter.busy,false)
 assert.equal(waiting.open,false)
}
async function discovery(outcome){
 let serial=0,requestSignal
 const timers=new Map(),waiting=dialog(),ctx={window:{},AbortController,esc:String,
  document:{getElementById(){return waiting}},G:{render(){},modal(){},toast(){}},
  setTimeout(fn,ms){const id=++serial;timers.set(id,{fn,ms});return id},clearTimeout(id){timers.delete(id)},
  fetch:async(url,opts)=>{
   assert.equal(url,'http://127.0.0.1:11434/api/tags')
   requestSignal=opts.signal
   // For stalled requests, headers arrived but the response body never finishes.
   return {ok:true,json:outcome==='success'?async()=>({models:[{name:'local-chat:3b'},{name:'remote-chat',remote_host:'example.invalid'}]}):()=>new Promise(()=>{})}
  }}
 vm.createContext(ctx);vm.runInContext(source('ai')+';this.adapter=AI',ctx)
 ctx.adapter.connect('list');await flush()
 if(outcome==='success'){
  assert.equal(ctx.adapter.busy,false);assert.equal(waiting.open,false)
  assert.match(ctx.adapter.settings(),/<option>local-chat:3b<\/option>/)
  assert.doesNotMatch(ctx.adapter.settings(),/remote-chat/)
  assert.equal(timers.size,0)
  return
 }
 assert(ctx.adapter.busy&&waiting.open)
 if(outcome==='cancel')waiting.querySelector('button').onclick({preventDefault(){}})
 else {
  const timeout=[...timers.values()].find(t=>t.ms===5000)
  assert(timeout,'discovery timeout must remain active while reading JSON')
  timeout.fn()
 }
 await flush()
 assert(requestSignal.aborted)
 assert.equal(ctx.adapter.busy,false)
 assert.equal(waiting.open,false)
 assert.match(ctx.adapter.settings(),/Setup stopped/)
}
async function main(){
 for(const k of ['daniel','camila'])for(const variant of [0,1]){
  await checkout(variant,k,variant?'The payment failed before bank approval. The buyer has no valid ticket in their wallet.':'The buyer was charged and received a valid ticket in their wallet.','Guided')
  await checkout(variant,k,variant?'The buyer had a valid wallet ticket. No ticket email had arrived.':'The buyer was not charged and did not receive a ticket in their wallet.','AI')
  await checkout(variant,k,variant?'If a new checkout failed before bank approval, the buyer would have no ticket.':'If a manual checkout worked, the buyer could receive a valid wallet ticket.','AI')
  if(variant)await checkout(variant,k,'The buyer had a valid wallet ticket. No payment confirmation event arrived.','AI')
 }
 await discovery('success');await discovery('timeout');await discovery('cancel')
 console.log('AI boundaries passed · both incident sources and cases, negation, hypothetical proposals, stalled discovery body, timeout and cancellation · '+(packaged?'packaged HTML':'source'))
}
main().catch(error=>{console.error(error);process.exitCode=1})
