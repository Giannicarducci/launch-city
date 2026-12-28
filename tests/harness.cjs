// Exercise the full HTML script order, app routing, save and input events in a DOM stub.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict')
const root=path.join(__dirname,'../dist')
const source=process.argv[2]||path.join(root,'index.html')
const storage={}
const localStorage={setItem(k,v){storage[k]=v},getItem(k){return storage[k]}}
const state=()=>JSON.parse(storage['launchcity.local.l1.ai2'])
const programs=(()=>{
 let n=0;const scripts=[]
 for(const m of fs.readFileSync(source,'utf8').matchAll(/<script(?: src="([^"]+)")?>([\s\S]*?)<\/script>/g)){
  const fname=m[1]||'inline'+n
  const code=m[1]?fs.readFileSync(path.join(root,fname),'utf8'):m[2]
  scripts.push(new vm.Script(code,{filename:fname}));n++
 }
 assert(n>=14)
 return scripts
})()
function start(firstDraw=0.19,options={}){
 if(firstDraw&&typeof firstDraw==='object'){options=firstDraw;firstDraw=options.firstDraw??0.19}
 const listeners={}
 function el(){return {open:false,innerHTML:'',classList:{toggle(){},add(){},remove(){}},addEventListener(){},showModal(){this.open=true},close(){this.open=false},querySelector(){return null},setAttribute(){},prepend(){},append(){},appendChild(){},click(){},remove(){}}}
 const target={value:'issue'},ds={app:el(),dialog:el(),toast:el(),waiting:el(),'wa-target':target,'wa-length':el(),'wa-flags':el(),'wa-count':el()}
 const document={getElementById(k){return ds[k]||null},body:el(),querySelector(){return null},querySelectorAll(){return []},addEventListener(k,f,opts){(listeners[k]??=[]).push({f,capture:opts===true||!!opts?.capture})},createElement:el}
 const ctx={document,console,localStorage,URL,Blob,AbortController,TextEncoder,setTimeout(){},clearTimeout(){},clearInterval(){},setInterval(){},requestAnimationFrame(){},addEventListener(){},navigator:options.navigator||{}}
 ctx.window=ctx
 vm.createContext(ctx)
 const random=vm.runInContext('Math.random',ctx)
 ctx.firstDraw=firstDraw
 vm.runInContext('Math.random=()=>firstDraw',ctx)
 for(const script of programs)script.runInContext(ctx)
 ctx.nativeRandom=random
 vm.runInContext('Math.random=nativeRandom',ctx)
 delete ctx.firstDraw;delete ctx.nativeRandom
 const emit=(type,target)=>{
  let stopped=false
  const event={target,preventDefault(){this.defaultPrevented=true},stopImmediatePropagation(){stopped=true}}
  for(const {f} of [...(listeners[type]||[])].sort((a,b)=>Number(b.capture)-Number(a.capture))){f(event);if(stopped)break}
 }
 const click=(a,id='')=>emit('click',{closest(){return {dataset:{a,id}}}})
 const input=(dataset,value,id='',type='input')=>emit(type,{dataset,value,id,closest(){return null},matches(){return false}})
 return {ctx,click,input,target,app:ds.app,dialog:ds.dialog}
}
module.exports={start,storage,state}
