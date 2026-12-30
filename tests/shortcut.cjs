// Replay the exact 9:45 AM shortcut from the last edition, with ordinary player clicks.
const assert=require('node:assert/strict')
const {start,state}=require('./harness.cjs')
let g=start(),c=g.click
const orig=g.ctx.document.getElementById
g.ctx.document.getElementById=id=>id==='carry'&&g.dialog.innerHTML.includes('id="carry" type="checkbox" checked')?{checked:true}:orig(id)
const api=g.ctx.Plan.sceneAPI
function dismiss(){for(let i=0;i<5&&g.dialog.open;i++) c('dismiss')}
function msg(k,q,choice=''){
 dismiss();c('nav','hub');c('call',k);g.input({contact:k},q,'cc-ask');c('chat-send',k);dismiss()
 if(choice){const item=state().alerts.find(a=>a.k===k&&!['answered','repaired'].includes(a.state));assert(item);const key=item.k+':'+item.time+':'+item.due;c('dir-pick',key+'|'+choice);c('dir-confirm',key);dismiss()}
}
c('start')
for(let j=0;j<4;j++){
 if(j){c('restart');c('confirmRestart')}
 const v=state().variant,focus=v?'count':'pay'
 c('nav','hub');c('go','trace');c('trace-open','ledger');c('trace-open','model');dismiss()
 msg('val','What happened at the door last Friday?')
 c('nav','hub');c('career-desk');c('career-pick','delegate');c('career-ally','val');dismiss()
 c('nav','plan')
 for(const k of [focus,'pilot','care'])c('sprint-item',k)
 c('sprint-panel','evidence');g.input({spFocus:'true'},focus,'','change');c('sprint-pin','ledger')
 c('sprint-panel','release');c('sprint-link')
 for(const pl of ['metric','stop'])g.input({pl},focus,'','change')
 c('sprint-assign','daniel');c('sprint-schedule','daily');c('sprint-submit');dismiss()
 msg('camila','Check the bank for a settled order and do not retry the payment until we know.','verify')
 msg('marcus','Hold the forecast until the finance team verifies the ledger against paid orders.','keep')
 c('nav','plan');const min=state().min
 c('sprint-submit');c('present-now','sprint-submit');c('live-date','hold');c('live-send','handoff');c('live-source','ledger');c('live-send','reply');c('plan-finish');c('floor-open')
 c('live-release',v?'local':'pause');c('live-crew','support');c('live-send','friday');c('ending-tab','review')
 const s=state(),r=s.careerResult
 assert(r);assert.equal(r.n,j+1);assert.equal(min,585);assert.equal(r.salary,96000);assert(!r.offer&&!r.panel);assert(!r.office.qualify);assert(!s.ev.test);assert.equal(s.career.rank,0);assert.equal(s.alerts.filter(q=>q.state==='answered').length,2)
 console.log('9:45 shortcut · week',r.n,s.company.caseId,'salary',r.salary,'promotion credits',s.career.office.streak)
}
assert.equal(new Set(state().career.history.map(h=>h.n)).size,4)
console.log('Shortcut blocked across all 4 weeks with team trust retained.')
