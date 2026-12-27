// Optional test. Requires a local Ollama server with Qwen2.5 3B.
'use strict'
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const code=n=>fs.readFileSync(path.join(__dirname,'../dist/'+n+'.js'),'utf8')
let pending,output='',target='issue'
const context={setTimeout,clearTimeout,fetch,AbortController,console,window:{},document:{addEventListener(){},getElementById(){return {value:target}}},esc:String,icon:()=>'',Plan:{assistant:()=>null},Desk:{assistant:()=>null,paste(s,k,t,title){output=t;return true}},G:{modal(){},toast(){},save(){},render(){}}}
vm.createContext(context)
vm.runInContext(code('ai').replace('return {run,ready,label,settings,connect','return {infer,run,ready,label,settings,connect')+';window.infer=AI.infer;',context)
const game={...context,AI:{ready:()=>true,label:()=> 'Test',run(s,opts,cb){pending={opts,cb}}}}
vm.createContext(game); vm.runInContext(code('work')+';window.Work=Work;',game)
const W=game.window.Work
const state={phase:'play',page:'hub',min:570,ev:{phone:{title:'Engineering test',source:'Daniel',body:'Older phones fail on the new payment form before the request reaches the bank. Newer devices work.'},buyer:{title:'Buyer report',source:'Camila',body:'The customer repeated checkout twice and saw no charge or wallet ticket.'}}}
async function main(){
 for(const kind of ['issue','challenge']){
   W.act('work-ai',kind,state,false)
   W.act('work-run','',state,false)
   assert(!JSON.stringify(pending.opts).includes('variant'))
   const result=await context.window.infer({kind:'ollama',model:'qwen2.5:3b'},pending.opts,AbortSignal.timeout(90000))
   pending.cb(result)
   console.log(kind,JSON.stringify(result))
   assert.match(result.draft,/phone|form|checkout|bank|buyer|charge|customer|device|request|payment|ticket/i)
   assert.equal(state.assistant.history[0].mode,'AI')
   if(kind==='issue'){
     W.act('work-use','',state,false)
     assert(output);assert.equal(state.min,570)
   }
 }
 console.log('Generated two PM work artifacts with live local AI. No time or action side effects.')
}
main().catch(e=>{console.error(e);process.exitCode=1})
