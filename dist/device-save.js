// Local device careers are separate from Google careers and temporary practice.
// Compare and write under one Web Lock when the browser provides it.
const DeviceSave=(()=>{
 'use strict'
 const object=v=>!!v&&typeof v==='object'&&!Array.isArray(v)
 const array=(v,test=()=>true)=>Array.isArray(v)&&v.every(test)
 const optional=(o,k,test)=>o[k]===undefined||test(o[k])
 function valid(s){
  if(!object(s)||s.version!==2||!object(s.ev)||!object(s.read)||!array(s.log,object))return false
  if(!['play','defense','friday','done'].includes(s.phase)||!Number.isFinite(s.min)||s.min<550||s.min>720)return false
  if(!optional(s,'variant',v=>v===0||v===1)||s.quick||s.retry||s.campaign?.practice)return false
  if(!Object.values(s.ev).every(object))return false
  for(const k of ['met','meetings','campaign','world','story'])if(!optional(s,k,object))return false
  for(const k of ['chat','desk','plan','company','career','people','roster','relations'])if(s[k]!=null&&!object(s[k]))return false
  for(const k of ['events','alerts','issues','room','coaching'])if(!optional(s,k,v=>array(v,object)))return false
  for(const k of ['notes','player'])if(!optional(s,k,v=>typeof v==='string'))return false
  if(s.chat){
   if(!object(s.chat.threads)||!Object.values(s.chat.threads).every(v=>array(v,m=>object(m)&&typeof m.text==='string')))return false
   for(const k of ['asked','drafts','promises'])if(!optional(s.chat,k,object))return false
  }
  if(s.plan){
   for(const k of ['order','sources'])if(!optional(s.plan,k,v=>array(v,x=>typeof x==='string')))return false
   for(const k of ['custom','typing','words','responses'])if(!optional(s.plan,k,object))return false
   if(s.plan.sources?.some(k=>!s.ev[k]))return false
  }
  if(s.campaign){
   const c=s.campaign
   if(!Number.isInteger(c.level)||c.level<2||c.level>8||!object(s.world)||!object(s.career)||!object(c.lab))return false
   for(const k of ['read','picks','notes','history','order'])if(!optional(c,k,Array.isArray))return false
  }
  if(s.story)for(const k of ['read','picks','notes'])if(!optional(s.story,k,Array.isArray))return false
  if(s.desk){
   if(!optional(s.desk,'mail',v=>array(v,t=>object(t)&&array(t.entries,object))))return false
   for(const k of ['drafts','issueDraft','sheet'])if(s.desk[k]!=null&&!object(s.desk[k]))return false
  }
  // Absent lab states initialize lazily. Once initialized, retain optional
  // older fields but reject values the active renderers cannot safely read.
  if(s.sense!=null){
   const d=s.sense
   if(!object(d)||!Number.isInteger(d.tab)||d.tab<0||d.tab>2)return false
   if(!array(d.pains,p=>object(p)&&typeof p.name==='string'&&['impact','reach','help'].every(k=>optional(p,k,v=>Number.isInteger(v)&&v>=0&&v<=3))))return false
   for(const k of ['question','ifA','ifB','business','now','user','motivation','hesitation','quick','ambitious','cut','metric','limit','reflection','pitch','source'])if(!optional(d,k,v=>typeof v==='string'))return false
   if(!optional(d,'pick',v=>['','quick','ambitious'].includes(v))||!optional(d,'until',Number.isFinite)||!optional(d,'review',v=>typeof v==='boolean'))return false
  }
  if(s.prototype!=null){
   const p=s.prototype
   if(!object(p)||typeof p.copy!=='string'||!['paid','empty'].includes(p.sample)||!['start','review','result'].includes(p.stage)||!object(p.results))return false
   for(const [k,values] of Object.entries({lookup:['verify','retry'],review:['show','skip'],cap:['zero','one','any'],rescue:['receipt','hold','refund']}))if(!optional(p,k,v=>values.includes(v)))return false
   for(const k of ['prompt','source','suggestion'])if(!optional(p,k,v=>typeof v==='string'))return false
   const result=r=>object(r)&&typeof r.safe==='boolean'&&typeof r.resolved==='boolean'&&Number.isInteger(r.charges)&&r.charges>=0&&typeof r.detail==='string'&&['hold','refund'].every(k=>optional(r,k,v=>typeof v==='boolean'))
   if(!Object.entries(p.results).every(([k,r])=>['paid','empty'].includes(k)&&(r==null||result(r))))return false
   if(p.stage==='result'&&!result(p.results[p.sample]))return false
  }
  // Retired feature data (including Studio drafts and old office progress) is
  // deliberately preserved; it has no active rendering or assessment path.
  return true
 }
 function parse(raw){
  try{
   const s=JSON.parse(raw,(k,v)=>{if(k==='__proto__'||k==='constructor')throw Error('Invalid key');return v})
   return valid(s)?s:null
  }catch{return null}
 }
 function open(storage,{key='launchcity.local.l1.ai2',lock}={}){
  const backup=key+'.backup',damaged=key+'.damaged'
  let expected=null,state=null,status='new',error=null
  try{
   expected=storage.getItem(key)||null;state=parse(expected)
   if(state)status='ready'
   else if(expected){state=parse(storage.getItem(backup));status=state?'recovered':'invalid'}
  }catch(e){status=expected&&!state?'invalid':'unavailable';error=e}
  const changed=()=>(storage.getItem(key)||null)!==expected
  function commit(next){
   if(status==='invalid')return {status}
   try{
    if(changed()){status='conflict';return {status}}
    if(next!==expected){
     if(expected)storage.setItem(parse(expected)?backup:damaged,expected)
     if(changed()){status='conflict';return {status}}
     storage.setItem(key,next);expected=next
    }
    status='ready';error=null;return {status}
   }catch(e){error=e;return {status:'unavailable'}}
  }
  function write(value){
   if(status==='invalid')return {status}
   if(!valid(value))return {status:'invalid-state'}
   let next
   try{next=JSON.stringify(value)}catch{return {status:'invalid-state'}}
   return lock?Promise.resolve().then(()=>lock(()=>commit(next))).catch(e=>{error=e;return {status:'unavailable'}}):commit(next)
  }
  function replaceDamaged(){
   try{if(changed()){status='conflict';return false}if(expected)storage.setItem(damaged,expected);status='ready';return true}
   catch(e){error=e;return false}
  }
  return {state,write,changed,replaceDamaged,get status(){return status},get original(){return expected},get error(){return error}}
 }
 return {valid,parse,open}
})()
