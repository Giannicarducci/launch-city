'use strict'
const {start}=require('./harness.cjs')
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs')
const ctx=start().ctx
if(!vm.runInContext("typeof ProductLab==='object'",ctx)){
 assert(!process.argv[2],'Missing ProductLab in packaged version')
 vm.runInContext(fs.readFileSync(__dirname+'/../dist/productlab.js','utf8'),ctx)
}
const P=vm.runInContext('ProductLab',ctx)
const fresh=seed=>{const s={campaign:{seed,level:2,lab:{}}};P.init(s);return s}
let total=0,eligible=0,unsafe=0,successful=0
for(let i=0;i<3;i++){
 const s=fresh(i+3),x=s.campaign.lab,d=P.case(s)
 const moves=(...ids)=>ids.forEach(id=>P.act(s,id))
 assert.equal(d.stages.length,4)
 assert.equal(d.sources.length,4)
 for(const stage of d.stages){
   assert.equal(stage.options.length,3)
   assert.equal(Math.max(...stage.options.map(a=>a.score)),2)
   for(const o of stage.options)assert(o.label&&o.why&&o.effects)
 }
 assert.equal(P.case(fresh(i+6)).title,d.title)
 moves('run','publish','follow-0','add-7','try-0','int-1-9')
 assert.equal(x.live,false);assert.equal(x.trial,-1)
 assert.equal(P.result(s).complete,false)
 moves('int-0-0','int-0-0','int-0-1','job-'+d.job,'goal-'+d.goal)
 assert.deepEqual(Array.from(x.interviews),['int-0-0','int-0-1'])
 P.input(s,{dataset:{lab:'pl-promise'},value:'<ghost> & test'})
 assert(!P.view(s).includes('<ghost>'))
 moves('add-1','try-1','run','add-1')
 assert.equal(x.runs.length,0)
 // Exhaust every nonempty scope and response, including failed tests.
 for(let mask=1;mask<32;mask++){
   const run=JSON.parse(JSON.stringify(s)),lab=run.campaign.lab
   for(let j=0;j<5;j++)if(mask>>j&1)P.act(run,'add-'+j)
   assert(lab.sprint.reduce((a,j)=>a+d.backlog[j][1],0)<=9)
   P.act(run,'try-1');P.act(run,'run');P.act(run,'publish');assert(!lab.live)
   P.act(run,'try-0');P.act(run,'run')
   assert(P.view(run).includes('data-id="publish"'))
   P.act(run,'publish');assert(lab.live&&!P.result(run).complete)
   assert(P.view(run).includes('Pilot readout'))
   const frozen=JSON.stringify(run)
   P.act(run,'add-2');P.act(run,'try-1');P.act(run,'goal-1')
   P.input(run,{dataset:{lab:'pl-promise'},value:'overwrite'});P.init(run)
   assert.equal(JSON.stringify(run),frozen)
   for(let j=0;j<3;j++){
     const y=JSON.parse(frozen)
     P.act(y,'follow-'+j);P.act(y,'follow-'+((j+1)%3))
     assert.equal(y.campaign.lab.follow,j)
     const r=P.result(y)
     assert(r.complete&&r.score>=0&&r.score<=4)
     assert(r.lines.some(line=>line.includes('<ghost>')))
     assert(!P.view(y).includes('<ghost>'))
     if(!d.guards.every(i=>lab.sprint.includes(i))){assert(r.score<2);unsafe++}
     if(r.score>=2)eligible++
     total++
   }
 }
 // A legal, high-performing path from the UI for each of the three products.
 const [a,b,c,k]=[[0,2,3,1],[1,3,4,0],[1,2,4,2]][i]
 for(const id of ['add-'+a,'add-'+b,'add-'+c,'try-0','run','try-1','run','publish','follow-'+k]){
   assert(P.view(s).includes('data-id="'+id+'"'))
   P.act(s,id)
 }
 assert.equal(P.result(s).score,4);successful++
}
assert(unsafe>0&&eligible>0)
console.log('Backstage passed · '+successful+' full builds and '+total+' scope attempts and responses, including '+unsafe+' blocked unsafe promotion outcomes')
// A PM with a slim, safe sprint can pay for a coached cohort. The coach
// changes what can be claimed and must not add to the same convenience gain.
for(let i=0;i<3;i++){
 const s=fresh(i+9),d=P.case(s),play=(s,...ids)=>ids.forEach(id=>P.act(s,id))
 assert.match(P.view(s),/Closed simulation/)
 play(s,'int-0-0','int-1-0','job-'+d.job,'goal-'+d.goal,...d.guards.map(k=>'add-'+k),'try-0','run','try-1','run','preview')
 assert.match(P.view(s),/Research gap/)
 assert.match(P.view(s),/or change how you introduce/)
 play(s,'int-0-1','guided')
 assert(!s.campaign.lab.preview)
 play(s,'preview')
 const slim=JSON.parse(JSON.stringify(s)),heavy=JSON.parse(JSON.stringify(s))
 play(slim,'publish')
 assert.match(P.view(slim),/Two matched groups/)
 assert.match(P.view(slim),/percentage points/)
 assert.match(P.view(slim),/never met the coach/)
 play(slim,'follow-2')
 assert.equal(P.result(slim).score,4)
 assert.equal(P.result(slim).effects.cash,80)
 assert.match(P.result(slim).lines.join(' '),/Staffed coaching/)
 play(heavy,'add-'+d.backlog.findIndex(item=>item[3]===4),'try-0','run','try-1','run','preview')
 assert.match(P.view(heavy),/saving the fee/)
 play(heavy,'publish','follow-2')
 assert.equal(P.result(heavy).summary,P.result(slim).summary)
 play(s,'solo','publish','follow-1')
 assert.equal(P.result(s).score,3)
 assert.doesNotMatch(P.result(s).lines.join(' '),/Staffed coaching/)
 const legacy=JSON.parse(JSON.stringify(heavy))
 delete legacy.campaign.lab.design;delete legacy.campaign.lab.guided;legacy.campaign.lab.follow=d.best
 assert.equal(P.result(legacy).score,4)
 assert.equal(P.result(legacy).effects.cash,470)
}
console.log('All 3 Backstage experiments passed · matched controls, thin builds, coaching costs, overlap, research gaps and existing saves')
