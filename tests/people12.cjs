'use strict'
const vm=require('node:vm'),assert=require('node:assert/strict')
const L=vm.runInContext('LeaderLab',require('./harness.cjs').start().ctx)
let count=0
for(let seed=1;seed<7;seed++)for(const h of [0,1])for(const status of ['Off duty','At rival','On duty'])for(const load of [1,85]){
 const s={campaign:{level:4,id:'people'+seed,seed,lab:{}},people:{hire:h},world:{morale:55,staff:{[seed%2?'camila':'cesarino']:{load,status}}}}
 L.init(s)
 function sign(pay){
  const y=JSON.parse(JSON.stringify(s))
  for(const id of ['choose-0-'+(seed%2?2:1),'choose-1-'+(seed%2?1:2),'choose-2-'+pay,'choose-3-1','sign'])assert(L.act(y,id))
  return L.result(y)
 }
 const decline=sign(0),basic=sign(1),relief=sign(2)
 assert(decline.score<2)
 assert.match(decline.summary,/declined/)
 assert.equal(relief.score,4)
 assert(relief.effects.morale>decline.effects.morale)
 assert.match(relief.lines.join(' '),/separate from HR/)
 if(status!=='On duty'||load===85)assert.match(relief.summary,/restored/)
 assert(basic.score<=relief.score)
 count+=3
}
console.log('People leadership passed · '+count+' staffing outcomes with unavailable coworkers, fatigue, prior HR hire, protected rest and declined offers')
