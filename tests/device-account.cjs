// A protected guest slot must never lock its owner out of a separate Google
// career. Run the shipped script order and main UI handlers with a fake provider.
'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const root=path.join(__dirname,'../dist'),source=process.argv[2]||path.join(root,'index.html')
const KEY='launchcity.local.l1.ai2',copy=value=>JSON.parse(JSON.stringify(value))
const scripts=[...fs.readFileSync(source,'utf8').matchAll(/<script(?: src="([^"]+)")?>([\s\S]*?)<\/script>/g)]
  .map((m,i)=>({name:m[1]||'inline'+i,code:m[1]?fs.readFileSync(path.join(root,m[1]),'utf8'):m[2]}))
const settle=()=>new Promise(resolve=>setImmediate(resolve))
const memory=seed=>({data:{...seed},getItem(k){return this.data[k]??null},setItem(k,v){this.data[k]=String(v)}})
async function boot(storage,remote=null){
  const listeners={},session=new Map()
  const el=()=>({open:false,innerHTML:'',classList:{toggle(){},add(){},remove(){}},addEventListener(){},showModal(){this.open=true},close(){this.open=false},querySelector(){return null},setAttribute(){},prepend(){},append(){},appendChild(){},click(){},remove(){}})
  const app=el(),dialog=el(),nodes={app,dialog,toast:el(),waiting:el()}
  dialog.contains=target=>!!target.inDialog
  const document={getElementById:k=>nodes[k]||null,body:el(),querySelector(){return null},querySelectorAll(){return []},createElement:el,
    addEventListener(type,f,options){(listeners[type]??=[]).push({f,capture:options===true||!!options?.capture})}}
  let writes=0,receive,connected,hooks
  const provider={user:()=>null,login:async()=>({uid:'cloud-player',email:'player@game.invalid'}),logout:async()=>{},
    watch(uid,fn){assert.equal(uid,'cloud-player');receive=fn;fn(remote);return ()=>{}},
    async write(uid,revision,payload){
      assert.equal(uid,'cloud-player');assert.equal(revision,remote?.revision||0)
      writes++;remote={revision:revision+1,payload,updatedAt:Date.now()};receive(remote);return remote
    }}
  const ctx={document,console,localStorage:storage,sessionStorage:{getItem:k=>session.get(k),setItem:(k,v)=>session.set(k,v),removeItem:k=>session.delete(k)},
    URL,Blob,AbortController,TextEncoder,navigator:{},setTimeout(){},clearTimeout(){},setInterval(){},clearInterval(){},requestAnimationFrame(){},addEventListener(){}}
  ctx.window=ctx;vm.createContext(ctx)
  for(const script of scripts){
    // Inject the provider through the supported bind contract, retaining main's
    // own read/load/saveDevice callbacks rather than substituting fake state.
    if(/Saves\.bind\(\{key:KEY/.test(script.code)){
      const saves=vm.runInContext('Saves',ctx),bind=saves.bind
      saves.bind=value=>{hooks=value;connected=bind(value,async()=>provider);return connected}
    }
    vm.runInContext(script.code,ctx,{filename:script.name})
  }
  await connected;await settle()
  function emit(type,target,extra={}){
    let stopped=false
    const event={target,...extra,preventDefault(){this.defaultPrevented=true},stopImmediatePropagation(){stopped=true}}
    for(const {f} of [...(listeners[type]||[])].sort((a,b)=>Number(b.capture)-Number(a.capture))){f(event);if(stopped)break}
    return event
  }
  const click=(a,id='')=>emit('click',{closest(){return {dataset:{a,id}}}})
  return {ctx,app,dialog,click,emit,read:()=>hooks.read(),saves:vm.runInContext('Saves',ctx),get writes(){return writes},get remote(){return remote}}
}
async function use(g,action){g.click(action);await settle()}
async function test(){
  const seed=await boot(memory())
  seed.click('start')
  const base=copy(seed.read()),campaign=vm.runInContext('Campaign',seed.ctx)
  for(let level=2;level<=8;level++)for(const problem of ['invalid','stale']){
    const cloud=copy(base);campaign.enter(cloud,level,false);cloud.notes='Separate cloud Level '+level
    const payload=seed.saves.clean(cloud)
    assert.equal(seed.saves.decode(payload).campaign.level,level)
    const disk=memory({[KEY]:problem==='invalid'?'{unfinished':JSON.stringify(base)})
    const g=await boot(disk,{revision:1,payload,updatedAt:Date.now()})
    if(problem==='stale'){
      const writer=await boot(disk)
      writer.click('start');writer.click('incident-pay')
      g.click('nav','hub')
      assert.match(g.dialog.innerHTML,/newer device career/)
    }else assert.match(g.dialog.innerHTML,/needs recovery/)
    const protectedGuest=disk.data[KEY]
    assert.match(g.dialog.innerHTML,/Open Account &amp; saves|Open Account & saves/)
    await use(g,'saves')
    assert.match(g.dialog.innerHTML,/Sign in with Google/)
    const child={inDialog:true,dataset:{},value:'',id:'',closest(){return null},matches(){return false}}
    assert(!g.emit('input',child).defaultPrevented,'account input remains available')
    assert(!g.emit('keydown',child,{key:'Tab'}).defaultPrevented,'account keyboard navigation remains available')
    await use(g,'save-login')
    assert.match(g.dialog.innerHTML,/Play cloud career/)
    await use(g,'save-restore')
    assert(g.saves.linked())
    assert.equal(g.read().campaign.level,level)
    assert.equal(disk.data[KEY],protectedGuest)
    assert.equal(g.writes,0,'loading the cloud career does not replace either career')
    g.click('start');g.click('cp-tab','reach')
    assert.equal(g.read().campaign.level,level)
    assert.equal(disk.data[KEY],protectedGuest)
    await use(g,'saves');await use(g,'save-now')
    assert.equal(g.writes,1,'linked changes still save through the cloud provider')
    assert.equal(g.saves.decode(g.remote.payload).campaign.level,level)
    assert.equal(disk.data[KEY],protectedGuest)
    await use(g,'save-logout')
    if(g.saves.linked())await use(g,'save-yes')
    assert(!g.saves.linked())
    assert.equal(disk.data[KEY],protectedGuest)
    assert.equal(g.writes,1,'logout does not replace either saved career')
    g.click('start')
    assert.match(g.dialog.innerHTML,problem==='invalid'?/needs recovery/:/newer device career/)
    await use(g,'saves');assert.match(g.dialog.innerHTML,/Sign in with Google/)
  }
  console.log('Device/account integration passed · invalid and stale guests, all seven cloud roles, account input/keyboard access, cloud loading/play, logout and preserved device bytes')
}
test().catch(error=>{console.error(error);process.exitCode=1})
