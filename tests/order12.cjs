const {start}=require('./harness.cjs'),vm=require('node:vm')
const assert=require('node:assert/strict')
const g=start(),C=vm.runInContext('Campaign',g.ctx)
for(let l=2;l<=8;l++){
 let sums=[0,0,0,0,0],count=[0,0,0,0,0],full=[0,0,0,0,0]
 for(let i=1;i<301;i++){
  const s={min:550,read:{},ev:{},log:[],player:'Sam',phase:'play'}
  vm.runInContext('Math.random=()=>'+(i/310),g.ctx)
  C.enter(s,l,true)
  const stages=C.case(s).stages
  const ts=stages.map((st,j)=>s.campaign.order[j].map(k=>st.options[k]))
  for(let m=0;m<5;m++){
   const score=ts.reduce((v,t)=>v+(m>=3?t.reduce((a,b)=>(m===3?a.label.length>=b.label.length:a.label.length<=b.label.length)?a:b):t[m]).score,0)
   sums[m]+=score;count[m]+=score>=5;full[m]+=score===8
  }
 }
 for(const n of sums.slice(0,3))assert(Math.abs(n/300-4)<0.35)
 for(const n of full.slice(3))assert.equal(n,0)
 console.log(l, 'A B C longest shortest', sums.map(v=>(v/300).toFixed(2)),count,full)
}
