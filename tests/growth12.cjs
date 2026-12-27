'use strict'
const vm=require('node:vm'),assert=require('node:assert/strict')
const {start}=require('./harness.cjs')
const L=vm.runInContext('LeaderLab',start().ctx)
const clone=x=>JSON.parse(JSON.stringify(x))
let count=0
for(const share of [0,31,100])for(let seed=1;seed<=6;seed++){
 const fans=seed%2===1
 const s={campaign:{level:3,id:'week'+seed,lab:{},seed,step:0},world:{competitor:{share}}}
 L.init(s)
 s.world.competitor.share=66
 const html=L.view(s)
 assert(html.includes('Monday snapshot'))
 assert(html.includes('held '+share+'%'))
 assert(html.includes(fans?'160 fans':'160 seats'))
 assert(html.includes(fans?'per invited fan':'per available treatment seat'))
 let best=0
 for(let t=0;t<3;t++)for(let a=0;a<4;a++)for(let r=0;r<3;r++){
   const y=clone(s)
   for(const action of ['choose-0-'+t,'choose-1-'+a,'choose-2-'+r,'compare','sign'])assert(L.act(y,action))
   const record=L.result(y)
   best=Math.max(best,record.score)
   if(a===3)assert.match(record.summary,/second matched event/)
   if(fans&&t===0&&a===2||!fans&&t===2)assert.match(record.summary,/duplicate offers/)
   if(r!==1)assert.match(record.summary,/inconclusive/)
   assert(!L.act(y,'clear'))
   assert.equal(L.result(clone(y)).summary,record.summary)
   count++
 }
 assert.equal(best,4)
 const legacy=clone(s)
 delete legacy.campaign.lab.profile.marketWave
 assert(!L.act(legacy,'choose-1-3'))
}
console.log('Growth console passed · '+count+' forecasts with channel saturation, repeat events, overlap, eligible denominator and frozen Monday population')
