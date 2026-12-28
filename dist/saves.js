// Career persistence: validate before use and compare before replacing a save.
const CareerSave = (() => {
 'use strict'
 const key='launchcity.local.l1.ai2',backup=key+'.backup',damaged=key+'.damaged'
 const object=v=>!!v&&typeof v==='object'&&!Array.isArray(v)
 const optional=(o,k,test)=>o[k]===undefined||test(o[k])
 const records=(o,test)=>object(o)&&Object.values(o).every(test)
 const array=(v,test=()=>true)=>Array.isArray(v)&&v.every(test)
 function valid(s){
  if(!object(s)||s.version!==2||![0,1].includes(s.variant)||!Number.isFinite(s.min)||s.min<550||s.min>720)return false
  if(!['play','defense','friday','done'].includes(s.phase)||!object(s.ev)||!object(s.read)||!array(s.log,object))return false
  if(!Object.values(s.ev).every(object))return false
  for(const k of ['met','meetings','desk','plan','chat','office','city','tutorial','studio','culture','relations','assistant','incident','sense','prototype'])if(!optional(s,k,object))return false
  for(const k of ['events','alerts','issues','room','coaching'])if(!optional(s,k,v=>array(v,object)))return false
  if(!optional(s,'notes',v=>typeof v==='string')||!optional(s,'player',v=>typeof v==='string'))return false
  if(s.chat){
   if(!records(s.chat.threads,v=>array(v,m=>object(m)&&typeof m.text==='string')))return false
   for(const k of ['drafts','asked','promises'])if(!optional(s.chat,k,object))return false
  }
  if(s.plan){
   for(const k of ['order','sources'])if(!optional(s.plan,k,v=>array(v,x=>typeof x==='string')))return false
   for(const k of ['custom','typing','words','responses'])if(!optional(s.plan,k,object))return false
   if(s.plan.sources?.some(k=>!s.ev[k]))return false
  }
  if(s.phase!=='play'&&(!s.plan||!Array.isArray(s.plan.order)))return false
  if(s.studio&&(!array(s.studio.custom,object)||!array(s.studio.runs,r=>object(r)&&array(r.answers,v=>typeof v==='string'))))return false
  if(s.relations&&!Object.values(s.relations).every(r=>object(r)&&optional(r,'history',v=>array(v,object))))return false
  if(s.desk){
   if(!optional(s.desk,'mail',v=>array(v,t=>object(t)&&array(t.entries,object))))return false
   for(const k of ['drafts','issueDraft','sheet'])if(s.desk[k]!=null&&!object(s.desk[k]))return false
  }
  if(s.office?.version===1){
   const o=s.office
   const projects=['mirage','handoff','studio'],upgrades=['plants','lounge','studio'],people=['daniel','camila','vanessa'],jobs=['qa','support','venue']
   const knownList=(value,keys)=>array(value,v=>keys.includes(v))&&new Set(value).size===value.length
   const exactKeys=(value,keys)=>object(value)&&Object.keys(value).length===keys.length&&keys.every(k=>Object.hasOwn(value,k))
   if(!knownList(o.completed,projects)||!knownList(o.upgrades,upgrades)||!array(o.journal,v=>typeof v==='string'))return false
   if(!Number.isFinite(o.credits)||o.credits<0||!Number.isFinite(o.xp)||o.xp<0||!Number.isInteger(o.level)||o.level<1||o.level>3)return false
   if(!exactKeys(o.team,people)||!people.every(k=>object(o.team[k])&&Number.isFinite(o.team[k].energy)&&o.team[k].energy>=0&&o.team[k].energy<=100&&['',...jobs].includes(o.team[k].task)))return false
   if(o.contract!=null){
    const c=o.contract
    if(!object(c)||!projects.includes(c.id)||!Number.isFinite(c.reward)||c.reward<0||!Number.isFinite(c.worked)||c.worked<0||!exactKeys(c.tasks,jobs))return false
    if(!Object.values(c.tasks).every(t=>object(t)&&Number.isFinite(t.progress)&&t.progress>=0&&Number.isFinite(t.need)&&t.need>0&&t.progress<=t.need))return false
   }
  }
  return true
 }
 function parse(raw){try{const s=JSON.parse(raw);return valid(s)?s:null}catch{return null}}
 function open(storage,{lock}={}){
  let expected=null,status='new',state=null,original=null,error=null
  try{
   expected=storage.getItem(key)||null
   state=parse(expected)
   if(state)status='ready'
   else if(expected){
    original=expected;state=parse(storage.getItem(backup))
    status=state?'recovered':'invalid'
   }
  }catch(e){status=expected&&!state?'invalid':'unavailable';error=e}
  function changed(){return (storage.getItem(key)||null)!==expected}
  function commit(next){
   if(status==='invalid')return {status:'invalid'}
   try{
    if(changed()){status='conflict';return {status}}
    if(next!==expected){
     // A failed backup must not replace the career or hide the saving failure.
     if(expected)storage.setItem(parse(expected)?backup:damaged,expected)
     if(changed()){status='conflict';return {status}}
     storage.setItem(key,next);expected=next
    }
    status='ready';error=null;return {status}
   }catch(e){error=e;return {status:'unavailable'}}
  }
  function write(value){
   if(status==='invalid')return {status:'invalid'}
   if(!valid(value))return {status:'invalid-state'}
   // Snapshot now: later edits must not change the work waiting for the lock.
   let next
   try{next=JSON.stringify(value)}catch{return {status:'invalid-state'}}
   return lock?Promise.resolve().then(()=>lock(()=>commit(next))).catch(e=>{error=e;return {status:'unavailable'}}):commit(next)
  }
  function replaceDamaged(){
   try{
    if(changed()){status='conflict';return false}
    if(expected)storage.setItem(damaged,expected)
    status='ready';return true
   }catch(e){error=e;return false}
  }
  return {state,write,changed,replaceDamaged,get status(){return status},get original(){return original||expected},get error(){return error}}
 }
 return {key,backup,damaged,valid,parse,open}
})()
