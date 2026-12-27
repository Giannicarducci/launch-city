'use strict'
const vm=require('node:vm'),assert=require('node:assert/strict')
const L=vm.runInContext('LeaderLab',require('./harness.cjs').start().ctx)
let count=0
for(let seed=1;seed<=6;seed++)for(const status of ['On duty','At rival','Off duty']){
 const s={campaign:{level:8,id:'charter'+seed,seed,lab:{}},world:{staff:{jules:{status},cesarino:{status}}}}
 L.init(s)
 let wins=[0,0]
 for(let a=0;a<2;a++)for(let b=0;b<4;b++)for(let c=0;c<3;c++)for(let d=0;d<4;d++){
  const y=JSON.parse(JSON.stringify(s))
  for(const [i,v] of [a,b,c,d].entries())assert(L.act(y,'choose-'+i+'-'+v))
  assert(L.act(y,'sign'))
  const r=L.result(y),staffed=d===2||d===0&&status==='On duty'
  if(!staffed||c!==seed%2||b===0||!a&&b===2)assert(r.score<4)
  if(r.score===4)wins[a]++
  assert.equal(r.route,a?'Founder':'CEO')
  assert.equal(!!r.recruit,d===0&&status==='On duty')
  assert.match(r.summary,a?/founder votes/:/board support/)
  assert.match(r.lines.join(' '),/Stress balance/)
  if(b===3)assert.match(r.lines.join(' '),/\$60k restricted/)
  count++
 }
 assert(wins.every(n=>n>=2))
}
console.log('Charter passed · '+count+' signed plans including both routes, unavailable colleagues, equity and board control, escrow and stress scenarios')
