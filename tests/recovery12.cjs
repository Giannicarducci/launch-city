'use strict'
const vm=require('node:vm'),assert=require('node:assert/strict')
const L=vm.runInContext('LeaderLab',require('./harness.cjs').start().ctx)
let count=0
for(let seed=1;seed<=6;seed++){
 const s={campaign:{level:7,id:'board'+seed,seed,lab:{}}}
 L.init(s)
 let success=0
 for(let a=0;a<2;a++)for(let b=0;b<4;b++)for(let c=0;c<3;c++)for(let d=0;d<3;d++){
  const y=JSON.parse(JSON.stringify(s))
  for(const [i,v] of [a,b,c,d].entries())assert(L.act(y,'choose-'+i+'-'+v))
  assert(L.act(y,'sign'))
  const r=L.result(y),bridge=seed%2===1
  const qualifies=a===Number(bridge)&&(b===1||b===3)&&c===Number(bridge)&&d===Number(bridge)
  if(qualifies){assert.equal(r.score,4);success++}
  else assert(r.score<2)
  if(seed===3&&qualifies)assert.match(r.summary,/Day 7 after month six/)
  if(!bridge&&b===1&&qualifies){assert.match(r.summary,/\$110k/);assert.match(r.summary,/\$45k/)}
  if(!bridge&&a)assert.match(r.summary,/declines/)
  count++
 }
 assert.equal(success,2)
}
console.log('Recovery passed · '+count+' plans, floor breaches, unsigned receipts, late payment, reset trigger and protected staffing')
