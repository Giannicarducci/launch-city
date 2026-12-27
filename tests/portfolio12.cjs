'use strict'
const vm=require('node:vm'),assert=require('node:assert/strict')
const L=vm.runInContext('LeaderLab',require('./harness.cjs').start().ctx)
let count=0
for(let seed=1;seed<=6;seed++){
 const s={campaign:{level:5,id:'board'+seed,seed,lab:{}}}
 L.init(s)
 let success=0
 for(let a=0;a<3;a++)for(let b=0;b<3;b++)for(let c=0;c<3;c++)for(let d=0;d<4;d++){
  const y=JSON.parse(JSON.stringify(s))
  for(const [i,v] of [a,b,c,d].entries())assert(L.act(y,'choose-'+i+'-'+v))
  assert(L.act(y,'sign'))
  const out=L.result(y)
  const cost=[2,4,6][a]+[0,3,5][b]+[0,1,3][c]+[0,2,4,2][d]
  if(cost>11||/Engineering slots · [5-9]/.test(out.lines.join(' ')))assert(out.score<2)
  if(out.score===4)success++
  assert.match(out.lines.join(' '),/three-year contribution/)
  count++
 }
 assert(success>=2)
}
console.log('Capital allocation passed · '+count+' plans, reserve veto, staffing veto, three-year model and at least two viable strategies per packet')
