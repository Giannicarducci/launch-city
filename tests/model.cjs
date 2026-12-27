const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path')
const code=name=>fs.readFileSync(path.join(__dirname,'../dist/'+name+'.js'),'utf8')
const box={window:{},console,document:{addEventListener(){},getElementById(){return null}},setTimeout,clearTimeout,fetch,AbortController}
vm.createContext(box)
vm.runInContext(code('ai').replace('return {run,ready,label,settings,connect','return {infer,run,ready,label,settings,connect')+';window.adapter=AI;',box)
const adapter=box.window.adapter
const provider={kind:'ollama',model:'qwen2.5:3b'}
async function test(){
 let opts,cb
 const harness={window:{},document:{addEventListener(){}},G:{bond:()=>({score:0,label:'Open',history:[]}),time:n=>String(n),spend:()=>true,record(){},gain(k,t,b){s.ev[k]={title:t,body:b}},relate(){},esc:String,icon:()=>'',face:()=>'',toast(){}},AI:{run(s,o,done){opts=o;cb=done},label:()=>provider.model,ready:()=>true}}
 const s={variant:0,player:'Gianni',phase:'play',page:'chat',min:550,read:{},met:{},ev:{},log:[],vip:'open'}
 vm.runInNewContext(code('chat'),harness)
 const Chat=harness.window.Chat
 for(const [k,txt] of [['daniel','Could you walk me through a purchase on an older phone? I want to understand what happens before the bank responds.'],['daniel','If we diverted that group to a manual checkout for one night, what problem could we create?'],['vanessa','Please hold off on confirming a VIP release date until we talk to Sofia.'],['marcus','What would you consider a successful quarter? Which revenue do you mean?']]){
  Chat.send(s,k,txt)
  assert(opts)
  const start=Date.now()
  const result=await adapter.infer(provider,opts,AbortSignal.timeout(90000))
  console.log(k,JSON.stringify(result),Date.now()-start)
  cb(result);assert.equal(s.chat.threads[k].at(-1).mode,'AI')
 }
 assert(s.ev.tech)
 console.log('Evidence keys:',Object.keys(s.ev))
}
test().catch(e=>{console.error(e);process.exitCode=1})
