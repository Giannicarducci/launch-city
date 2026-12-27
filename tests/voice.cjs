// Run the real game from its script tags with deterministic mock browser audio.
// No hardware, network, language download or microphone permission is needed.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict')
const root=path.join(__dirname,'../dist')
const source=process.argv[2]||path.join(root,'index.html')
const scripts=Array.from(fs.readFileSync(source,'utf8').matchAll(/<script(?: src="([^"]+)")?>([\s\S]*?)<\/script>/g),
  ([,file,code],i)=>new vm.Script(file?fs.readFileSync(path.join(root,file),'utf8'):code,{filename:file||'inline'+i}))
function game({support=true,voices=true}={}){
 const events={},storage={},timers=new Map(),hosts={},recorders=[],overlap=[]
 let now=0,serial=0,recording=null,talking=null,entry=null,mentor=null,room=null,decision=null
 const listen=(type,fn)=>(events[type]??=[]).push(fn)
 const emit=(type,target)=>{for(const fn of events[type]||[])fn({target})}
 const later=(fn,ms)=>{const key=++serial;timers.set(key,{fn,at:now+ms});return key}
 function tick(ms){
  const end=now+ms
  for(let n=0;n<500;n++){
   const next=[...timers].filter(([,t])=>t.at<=end).sort((a,b)=>a[1].at-b[1].at)[0]
   if(!next){now=end;return}
   const [key,t]=next
   timers.delete(key);now=t.at;t.fn()
  }
  throw Error('Timer loop')
 }
 function el(extra={}){return {open:false,innerHTML:'',dataset:{},classList:{toggle(){},add(){},remove(){}},addEventListener(){},
  showModal(){this.open=true},close(){this.open=false},querySelector(){return null},querySelectorAll(){return []},
  setAttribute(){},prepend(){},append(){},appendChild(){},focus(){},click(){},remove(){},closest(){return null},
  dispatchEvent(e){emit(e.type,this)},...extra}}
 function textarea(html,find){
  const m=[...html.matchAll(/<textarea\b([^>]*)>([\s\S]*?)<\/textarea>/g)].find(a=>a[1].includes(find))
  if(!m)return null
  return el({id:m[1].match(/\bid="([^"]+)"/)?.[1],maxLength:Number(m[1].match(/maxlength="(\d+)"/)?.[1]||0),
   dataset:{reply:m[1].match(/data-reply="([^"]+)"/)?.[1],contact:m[1].match(/data-contact="([^"]+)"/)?.[1],room:m[1].match(/data-room="([^"]+)"/)?.[1]},
   value:m[2].replaceAll('&#39;',"'").replaceAll('&quot;','"').replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&amp;','&')})
 }
 function surface(modal){
  const elem=el()
  let html=''
  Object.defineProperty(elem,'innerHTML',{get:()=>html,set:v=>{
   html=v
   if(modal){room=textarea(v,'data-room="text"');mentor=textarea(v,'id="mentorAsk"')}
   else {entry=textarea(v,'id="cc-ask"');decision=textarea(v,'data-reply=')}
   for(const type of modal?['room','mentor']:['call','chat','decision']){
    const tag='data-mic="'+type+'"'
    hosts[type]=v.includes(tag)?el({dataset:{mic:type},innerHTML:v.slice(v.indexOf(tag))}):null
   }
  }})
  return elem
 }
 const dom={app:surface(false),dialog:surface(true),waiting:el(),toast:el()}
 const document={hidden:false,body:el(),createElement:el,addEventListener:listen,
  getElementById(k){return k==='cc-ask'?entry:k==='mentorAsk'?mentor:dom[k]||null},
  querySelector(q){return q==='textarea[data-reply]'?decision:q==='textarea[data-room="text"]'?room:hosts[q.match(/^\[data-mic="([^"]+)"\]$/)?.[1]]||null},
  querySelectorAll(){return []}}
 class Recognition {
  static available(){return Promise.resolve('available')}
  constructor(){this.processLocally=false;recorders.push(this)}
  start(){
   if(recording||talking)overlap.push('recognition started twice or during speech')
   recording=this;this.onstart?.()
  }
  result(text,final=true){
   const results=[].concat(text).map(t=>Object.assign([{transcript:t}],{isFinal:final}))
   this.onresult?.({resultIndex:0,results})
  }
  stop(){if(recording===this)recording=null;this.onend?.()}
  abort(){this.aborted=true;this.stop()}
  fail(error){this.onerror?.({error});this.stop()}
 }
 const speechSynthesis={
  getVoices(){return voices?[{lang:'en-US',name:'Samantha',localService:true}]:[]},
  speak(u){if(recording||talking)overlap.push('speech overlapped');talking=u;u.onstart?.()},
  cancel(){const u=talking;talking=null;u?.onerror?.({error:'canceled'})}
 }
 const localStorage={setItem(k,v){storage[k]=v},getItem(k){return storage[k]}}
 const ctx={document,console,localStorage,URL,Blob,AbortController,TextEncoder,Event,setTimeout:later,clearTimeout:n=>timers.delete(n),
  clearInterval(){},setInterval(){},requestAnimationFrame(){},addEventListener:listen,navigator:{},speechSynthesis,
  SpeechSynthesisUtterance:class{constructor(text){this.text=text}},isSecureContext:true}
 if(support)ctx.webkitSpeechRecognition=Recognition
 ctx.window=ctx
 vm.createContext(ctx)
 vm.runInContext('Math.random=()=>0.19',ctx)
 for(const s of scripts)s.runInContext(ctx)
 function click(a,id='',type='call'){
  const b=el({dataset:{a,id},closest(q){return q==='[data-mic]'?hosts[type]:this}})
  emit('click',b)
 }
 function mic(a,type='call'){
  assert(hosts[type]?.innerHTML.includes('data-a="mic-'+a+'"'),'No '+a+' control in '+type)
  click('mic-'+a,'',type)
 }
 const state=()=>JSON.parse(storage['launchcity.local.l1.ai2'])
 click('start');click('nav','hub')
 return {click,mic,tick,state,recorders,dom,hosts,document,ctx,
  call(k='sofia'){click('call',k)},
  get rec(){return recording},get speech(){return talking},
  typed(value){entry.value=value;emit('input',entry)},
  finishVoice(){assert(talking);const u=talking;talking=null;u.onend?.()},
  hide(){document.hidden=true;emit('visibilitychange',document)},
  clean(){assert.deepEqual(overlap,[]);assert.equal(recording,null)}
 }
}
function begin(g,k){
 g.call(k)
 g.mic('start')
 assert.equal(g.recorders.length,0,'choosing a provider must be silent')
 g.mic('browser')
 assert(g.rec&&g.rec.interimResults)
 assert.equal(g.speech,null)
}

async function check(){
 {
  const g=game()
  const before=JSON.stringify(g.state())
  g.click('menu');g.click('quick-start','0')
  for(const key of ['handoff','reply','friday']){
   if(key==='friday')g.click('plan-finish')
   g.click('live-type',key)
   g.mic('start','decision')
   if(!g.rec)g.mic('browser','decision')
   const draft='I need to verify this decision.'
   g.rec.result(draft);g.tick(3000)
   assert.equal(g.document.querySelector('textarea[data-reply]').value,draft)
   g.clean()
   g.click('live-type',key)
   if(key==='friday'){g.click('live-release','pause');g.click('live-crew','support')}
   g.click('live-send',key)
  }
  assert.match(g.dom.app.innerHTML,/Release paused/)
  g.click('ending-tab','review')
  assert.match(g.speech.text,/duplicate charges/)
  g.click('menu');g.clean()
  assert.equal(JSON.stringify(g.state()),before)
  console.log('Quick play voice, dictation at all three decisions, spoken manager review and career isolation passed.')
 }
 // Repeated final events must produce a single message per turn.
 {
  const g=game()
  begin(g)
  const a=g.rec
  a.result('Who approves',false)
  a.result(['Who approves','dates?'])
  a.result(['Who approves','dates?'])
  g.tick(1000)
  assert.equal(g.state().min,550)
  g.tick(1200)
  const first=g.state().chat.threads.sofia
  assert.equal(first.at(-2).text,'Who approves dates?')
  assert.equal(first.at(-1).mode,'Guided')
  assert.equal(g.state().min,555)
  assert(g.speech?.text)
  a.stop()
  g.tick(2000)
  assert.equal(g.rec,null,'do not hear character speech as a new turn')
  g.finishVoice();g.tick(800)
  assert(g.rec&&g.rec!==a)
  g.rec.result('What is my budget?')
  g.mic('finish')
  assert.equal(g.state().min,560)
  assert.equal(g.state().chat.threads.sofia.length,first.length+2)
  const last=g.speech
  g.mic('interrupt');g.tick(700)
  last.onend()
  g.tick(2000)
  assert.equal(g.recorders.length,3)
  g.mic('stop')
  g.tick(6000);g.clean()
 }
 // Inject a deterministic stand-in for Chrome's model, leaving AI.run, prompt
 // construction, game accounting and speech playback on their normal paths.
 {
  const g=game(),flush=()=>new Promise(resolve=>setImmediate(resolve))
  let resolveReply,heard=''
  const utterance='I need to sign off before Sales shares a date.'
  const send=JSON.stringify({reply:utterance})
  const button={click(){this.onclick({preventDefault(){}})}}
  g.dom.waiting.querySelector=q=>q==='button'?button:{}
  g.ctx.LanguageModel={create:async()=>({destroy(){},prompt(text){
   if(!text.includes('Latest PM message'))return send
   heard=text
   return new Promise(resolve=>{resolveReply=resolve})
  }})}
  g.click('ai-connect','chrome');await flush()
  g.click('dismiss')
  begin(g)
  g.rec.result('Who approves external dates?')
  g.tick(3000);await flush()
  assert.match(heard,/"channel":"call"/)
  assert.match(heard,/Who approves external dates/)
  assert.equal(g.dom.waiting.open,false,'show thinking inside call')
  assert.equal(g.state().min,550)
  assert.equal(g.rec,null)
  assert.equal(g.speech,null)
  resolveReply(send);await flush()
  assert.equal(g.speech?.text,utterance)
  assert.equal(g.state().chat.threads.sofia.at(-1).mode,'AI')
  assert.equal(g.state().min,555)
  g.finishVoice();g.tick(800)
  g.rec.result('Who owns the schedule?');g.tick(3000);await flush()
  g.mic('guided');await flush()
  assert.equal(g.state().chat.threads.sofia.at(-1).mode,'Guided')
  resolveReply(send);await flush()
  assert.equal(g.state().min,560,'late model reply cannot spend twice')
  g.mic('stop');g.tick(20000)
  g.clean()
 }
 for(const cancel of [g=>g.click('go','hub'),g=>g.call('camila'),g=>g.click('settings'),g=>g.hide(),g=>g.mic('stop')]){
  const g=game()
  begin(g)
  const a=g.rec,late=a.onend
  a.result('We should pause the rollout.')
  cancel(g)
  assert(a.aborted)
  late();g.tick(10000)
  assert.equal(g.state().min,550)
  assert.equal(g.recorders.length,1)
  g.clean()
 }
 {
  const g=game()
  begin(g)
  g.rec.result('Turn to cancel')
  g.rec.stop();g.mic('stop');g.tick(1000)
  assert.equal(g.state().min,550)
  g.clean()
 }
 for(const error of ['not-allowed','no-speech','network','audio-capture','idle']){
  const g=game()
  begin(g)
  if(error==='idle')g.tick(20000)
  else g.rec.fail(error)
  assert.match(g.hosts.call.innerHTML,/role="alert"/)
  g.tick(70000)
  assert.equal(g.recorders.length,1,'failed recognition must not loop')
  assert.equal(g.state().min,550)
  g.clean()
 }
 {
  const g=game({support:false})
  g.call();g.mic('start')
  assert.match(g.hosts.call.innerHTML,/No speech recognition/)
  g.mic('stop');g.typed('Who approves dates?');g.click('chat-send','sofia')
  assert.equal(g.state().min,555)
  g.clean()
 }
 {
  const g=game()
  begin(g)
  g.rec.result('Where should we',false)
  g.tick(5000)
  assert.equal(g.state().min,550)
  assert.equal(g.state().chat.drafts.sofia,'Where should we')
  g.mic('start')
  g.rec.result('begin?')
  g.tick(3000)
  assert.equal(g.state().chat.drafts.sofia,'Where should we begin?')
  assert.equal(g.state().min,550)
  g.clean()
 }
 {
  const g=game()
  begin(g)
  const a=g.rec
  a.result('Spoken draft')
  g.typed('Manual edit');g.tick(4000)
  assert(a.aborted)
  assert.equal(g.state().chat.drafts.sofia,'Manual edit')
  assert.equal(g.state().min,550)
  g.clean()
 }
 {
  const g=game()
  begin(g)
  g.rec.result('Hold the release')
  g.mic('edit');g.tick(4000)
  assert.equal(g.state().chat.drafts.sofia,'Hold the release')
  assert.equal(g.state().min,550)
  g.clean()
 }
 {
  const g=game()
  begin(g,'vanessa')
  g.rec.result('Yes. Tell Val VIP is confirmed in two weeks.')
  g.tick(4000)
  assert.equal(g.state().chat.confirm.contact,'vanessa')
  assert.equal(g.state().vip,'open')
  assert.equal(g.state().min,550)
  assert.equal(g.recorders.length,1)
  g.click('chat-commit')
  assert.equal(g.state().min,555)
  assert.equal(g.state().vip,'promised')
  g.clean()
 }
 {
  const g=game({voices:false})
  g.call();g.mic('start')
  await new Promise(resolve=>setImmediate(resolve))
  g.mic('local')
  assert.equal(g.rec.processLocally,true)
  g.rec.result('Who approves dates?')
  g.tick(5000)
  assert.equal(g.state().min,555)
  assert.equal(g.recorders.length,2)
  assert.equal(g.rec.processLocally,true)
  g.mic('stop')
  g.clean()
 }
 for(const [type,open,draft] of [
  ['chat',g=>g.click('contact','sofia'),s=>s.chat.drafts.sofia],
  ['room',g=>g.click('room'),s=>s.roomDraft.text],
  ['mentor',g=>g.click('coach'),s=>s.askDraft]
 ]){
  const g=game()
  open(g)
  g.mic('start',type);g.mic('browser',type)
  g.rec.result('What should I consider?');g.tick(3000)
  assert.equal(draft(g.state()),'What should I consider?')
  assert.equal(g.state().min,550)
  g.clean()
 }
 console.log('Voice integration passed · simulated AI, turn taking, interruptions, cancellation, permissions, saved drafts, VIP confirmation and on-device mode')
}
check().catch(err=>{console.error(err);process.exitCode=1})

