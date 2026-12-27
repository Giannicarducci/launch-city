// Optional test. Run with Ollama and a locally installed Qwen2.5:3b.
'use strict'
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const code=n=>fs.readFileSync(path.join(__dirname,'../dist/'+n+'.js'),'utf8')
const box={window:{},document:{addEventListener(){}},console,fetch,AbortController,setTimeout,clearTimeout}
const ui={open:false,showModal(){this.open=true},close(){this.open=false},querySelector(){return {}}}
box.document.getElementById=()=>ui
const s={phase:'play',min:550,variant:0,ev:{},log:[],vip:'open',read:{},met:{},page:'chat'}
let complete
box.G={bond:k=>box.D.bond(s,k),time:String,esc:String,save(){},record(){},toast(e){console.log('Notice',e)},gain(k,t,b){s.ev[k]={title:t,body:b}},relate(...args){box.D.relate(s,...args)},spend(n){s.min+=n;return true},render(){complete?.()}}
box.esc=String
async function main(){
 const context={...box}
 context.window=context
 vm.createContext(context)
 vm.runInContext(code('ai').replace('let active=null',"let active={kind:'ollama',model:'qwen2.5:3b',name:'Ollama · Local AI'}"),context)
 for(const name of ['chat','culture','director'])vm.runInContext(code(name),context)
 vm.runInContext('window.D=Director;window.C=Culture;',context)
 box.D=context.D
 let fails=0
 const pairs=[['sofia','go fuck yourself'],['sofia','I’m sorry, that was rude.'],['daniel','My dog just ate my laptop.'],['camila','Would you still like me if I were a worm?'],['marcus','What if we fired everyone and hired a raccoon as our CEO?'],['val','Where did you last go on vacation?'],['vanessa','go fuck yourself'],['daniel','Can you reproduce the mobile checkout on an older phone?']]
 for(const [k,msg] of pairs){
   s.contact=k
   const done=new Promise(resolve=>{complete=resolve})
   context.Chat.send(s,k,msg)
   await done
   context.C.sync(s)
   const m=s.chat.threads[k].at(-1)
   console.log(k,msg,'=>',m.mode,m.text,'rapport',s.culture.people[k].score)
   if(!m.mine&&m.mode==='AI'&&(!m.social||!/\b(?:our fees|VIP|priority|checkout|team-days|test plan|project|sprint)\b/i.test(m.text))){}else fails++
   if(m.social)assert.equal(Object.keys(s.ev).length,0)
 }
 assert(s.ev.tech)
 assert.equal(fails,0)
 console.log('Live conversation passed.')
}
main().catch(e=>{console.error(e);process.exitCode=1})
