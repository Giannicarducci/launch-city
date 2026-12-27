// Exercises every decision model through the same verbs as the UI. The exported
// helper returns button IDs for full-campaign integration tests.
'use strict'
const assert=require('node:assert/strict')
const vm=require('node:vm'),fs=require('node:fs')
const copy=x=>JSON.parse(JSON.stringify(x))
const sizes={3:[3,3,3],4:[3,3,3,3],5:[3,3,3,3],6:[2,3,3,3],7:[2,3,3,3],8:[2,3,3,4]}
function *ways(ns,i=0,p=[]){
 if(i===ns.length){yield p;return}
 for(let j=0;j<ns[i];j++)yield*ways(ns,i+1,p.concat('choose-'+i+'-'+j))
}
function run(L,s,ids){
 const draft={campaign:copy(s.campaign)}
 for(const id of ids)assert(L.act(draft,id),id)
 assert(L.act(draft,'sign'))
 const result=L.result(draft)
 return {draft,result}
}
function solve(L,s,minScore=4,route=''){
 if(s.campaign.lab.locked)return []
 for(const ids of ways(sizes[s.campaign.level])){
   const {result}=run(L,s,ids)
   if(result.score>=minScore&&(!route||result.route===route))return ids.concat('sign')
 }
 throw Error('No feasible model for '+s.campaign.level+' · '+minScore+' '+route)
}
module.exports={solve}
if(require.main===module){
 const {start}=require('./harness.cjs')
 const ctx=start().ctx
 if(!vm.runInContext("typeof LeaderLab==='object'",ctx)){
   assert(!process.argv[2],'Missing LeaderLab in packaged build')
   vm.runInContext(fs.readFileSync(__dirname+'/../dist/leaderlab.js','utf8'),ctx)
 }
 const L=vm.runInContext('LeaderLab',ctx)
 let total=0,success=0
 for(const level of [3,4,5,6,7,8])for(const seed of [1,2,51,70,3241277,909002012]){
  const s={campaign:{id:'run'+seed,seed,level,step:4,lab:{}},world:{competitor:{name:'<img>',share:seed>100?100:0},staff:{jules:{status:seed>50?'At rival':'Present'},cesarino:{status:seed>50?'At rival':'Present'}},morale:seed>100?0:100},people:{hire:seed>50}}
  L.init(s)
  const file=L.case(s)
  assert.equal(file.sources.length,4)
  assert.equal(file.stages.length,4)
  for(const v of file.stages){
   assert.equal(v.options.length,3)
   assert.deepEqual(Array.from(v.options,p=>p.score).sort(),[0,1,2])
   for(const item of v.options){
    assert(item.label&&item.why)
    assert(!item.why.includes('undefined'))
    assert(!Object.hasOwn(item.effects,'undefined'))
   }
  }
  const before=copy(s)
  assert(!L.result(s).complete)
  for(const cmd of ['sign','choose-2--1','choose-0-4','choose-1-NaN','constructor','__proto__','choose-10-3','compare'])assert(!L.act(s,cmd))
  assert.deepEqual(copy(s),before)
  const html=L.view(s)
  assert(html.includes('data-a="cp-lab"'))
  assert(!/<img>|NaN|undefined|Infinity|\[object Object\]/.test(html))
  let best=-1,worst=5
  for(const ids of ways(sizes[level])){
   total++
   const {draft,result:r}=run(L,s,ids)
   assert(r.complete)
   assert(Number.isInteger(r.score)&&r.score>=0&&r.score<=4)
   assert(Number.isInteger(r.effects.cash)&&Math.abs(r.effects.cash)<=650)
   assert(r.lines.length>=10&&r.summary)
   if(r.score===4)success++
   assert(!/NaN|undefined|Infinity|\[object Object\]/.test(r.lines.join(' ')))
   assert(!L.act(draft,'clear'))
   assert(!L.act(draft,'sign'))
   assert(!L.act(draft,'choose-0-2'))
   const sealed=copy(draft)
   L.init(sealed)
   assert.deepEqual(copy(L.result(sealed)),copy(r))
   if(level===8){
    assert.equal(r.route,ids[0].endsWith('-0')?'CEO':'Founder')
    if(seed>50)assert(!r.recruit)
   }
   best=Math.max(r.score,best);worst=Math.min(r.score,worst)
  }
  assert.equal(best,4,'Unwinnable '+level+'/'+seed);assert(worst<=1,'No substantial tradeoff '+level+'/'+seed)
  for(const route of (level===8?['CEO','Founder']:[''])){
   const v=copy(s)
   const ids=solve(L,v,4,route)
   for(const id of ids.slice(0,-1)){
    assert(L.view(v).includes('data-id="'+id+'"'))
    L.act(v,id)
   }
   assert(L.act(v,'compare'));assert(L.act(v,'clear'))
   assert(!L.result(v).complete);assert(L.view(v).includes('Saved alternative'))
   assert(L.act(v,'compare-off'));assert(!L.view(v).includes('Saved alternative'))
   for(const id of ids)assert(L.act(v,id))
   assert.equal(L.result(v).score,4)
   assert.equal(L.result(v).route,route)
   assert(!/NaN|undefined|Infinity/.test(L.view(v)))
  }
  s.campaign.done=true
  assert(!L.act(s,'clear'))
  assert(!L.act(s,'choose-0-0'))
 }
 console.log('LeaderLab passed · 12 board packets, '+total+' complete models, '+success+' full-score plans, both CEO and founder paths, departures, comparison, recovery and sign-off')
}
