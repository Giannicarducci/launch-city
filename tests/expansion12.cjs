'use strict'
const vm=require('node:vm'),assert=require('node:assert/strict')
const L=vm.runInContext('LeaderLab',require('./harness.cjs').start().ctx)
let count=0
for(let seed=1;seed<=6;seed++){
 const s={campaign:{level:6,id:'deal'+seed,seed,lab:{}}}
 L.init(s)
 let success=0
 for(let a=0;a<2;a++)for(let b=0;b<4;b++)for(let c=0;c<3;c++)for(let d=0;d<3;d++){
  const y=JSON.parse(JSON.stringify(s))
  for(const [i,v] of [a,b,c,d].entries())assert(L.act(y,'choose-'+i+'-'+v))
  assert(L.act(y,'sign'))
  const r=L.result(y),lisbon=seed%2===1,rights=a===(lisbon?0:1)
  const valid=rights&&b!==0&&c===(lisbon?1:2)&&d===(lisbon?1:2)
  if(valid){assert.equal(r.score,4);assert.match(r.summary,/Break-even/);success++}
  else{assert(r.score<2);assert.match(r.summary,/blocked/)}
  if(!rights)assert(r.lines.includes('Year-one receipts · $0k'))
  if(!lisbon)assert.match(r.lines.join(' '),/one-off/)
  count++
 }
 assert.equal(success,3)
}
console.log('Expansion passed · '+count+' proposals, zero proceeds without rights, integration and training vetoes, three valid financing structures per market')
