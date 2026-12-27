// Replay through the real workspace sandbox, with no browser or model required.
'use strict'
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
function replay(variant, initial){
  const s = initial||{variant,page:'incident',phase:'play',min:550,log:[],ev:{}}
  const cues=[],speech=[],awards=[]
  const G={
    icon:()=>'',face:()=>'',time:n=>String(n),toast(){},esc:String,
    spend(n,title,detail){if(s.min+n>720)return false;s.min+=n;G.record(title,detail);return true},
    record(title,detail){s.log.push({title,detail})},
    gain(key,title,body,source){s.ev[key]={title,body,source};awards.push(key)},
    cue(name){cues.push(name)},say(k,line){speech.push({k,line})}
  }
  const context={G,document:{addEventListener(){}}}
  context.window=context
  vm.createContext(context)
  for(const name of ['desk','incident']){
    vm.runInContext(fs.readFileSync(path.join(__dirname,'../dist/'+name+'.js'),'utf8'),context)
  }
  const incident = vm.runInContext('Incident',context)
  const view=()=>incident.view(s)
  const act=(code,id='')=>incident.act('incident-'+code,id,s)
  const fromDesk=(code,id)=>context.Desk.act('desk-'+code,id,s)
  return {s,view,act,fromDesk,awards,cues,speech,line:()=>incident.line(s)}
}
const openings=[],blanks=[]
for(const variant of [0,1]){
  const {s,view,act,fromDesk,awards,speech,cues}=replay(variant)
  openings.push(view())
  assert.match(view(),/Pay \$44/)
  assert.match(view(),/10 min/)
  assert.equal(s.min,550)
  assert.equal(speech.length,0)
  assert.equal(act('open','wallet'),false)
  assert.equal(act('refund'),false)
  assert.equal(act('pay'),true)
  assert(s.desk.open&&s.min===560)
  assert.equal(act('pay'),false)
  assert.equal(act('compare'),false)
  blanks.push(view())
  assert.match(view(),/No confirmation/)
  assert.doesNotMatch(view(),/Check weekly totals/)
  assert.equal(s.incident.checked,false)
  assert.equal(act('open','mail'),true)
  assert.match(view(),/No new mail/)
  assert.equal(s.incident.checked,false)
  assert.equal(act('open','__proto__'),false)
  assert.equal(act('open','bank'),true)
  assert.match(view(),variant?/−\$44\.00/:/No transactions/)
  assert.match(view(),/data-id="trace"/)
  assert.match(view(),/data-id="daniel"/)
  assert.match(view(),/data-id="hub"/)
  assert(s.incident.checked)
  assert.equal(act('refund'),false)
  assert.equal(act('open','wallet'),true)
  if(!variant){
    assert.match(view(),/Wallet empty/)
    assert.equal(act('refund'),false)
    assert.equal(act('compare'),true)
  }else{
    assert.equal(act('compare'),false)
    assert.match(view(),/There’s the ticket/)
  }
  assert.equal(act('compare'),false)
  assert.match(view(),/#AG-0286/)
  assert.match(view(),/Refund test order/)
  assert.equal(awards.length,0)
  assert.equal(act('refund'),true)
  assert.match(view(),/−\$1\.50/)
  assert.equal(act('refund'),false)
  assert.equal(act('open','wallet'),false)
  assert.equal(speech.length,cues.length)
  assert(speech.every(row=>row.k==='camila'&&row.line.length<115))
  assert.deepEqual(awards,['test'])
  assert.deepEqual(Object.keys(s.ev),['test'])
  assert.equal(s.ev.test.source,'Afterglow sandbox')
  assert.equal(s.min,560)
  s.page='desk'
  fromDesk('review','test')
  assert.equal(s.min,560)
  assert.equal(act('pay'),false)
  assert.equal(s.desk.step,'buy')
  assert.equal(s.desk.device,'current')
}
assert.equal(openings[0],openings[1])
assert.equal(blanks[0],blanks[1])
{
  const g=replay(1)
  g.s.page='desk'
  g.fromDesk('review','test')
  g.fromDesk('flow','pay')
  g.fromDesk('flow','wallet')
  const workspace=JSON.stringify(g.s.desk)
  g.s.page='incident'
  assert.match(g.view(),/Free replay/)
  g.act('pay')
  const loaded=replay(1,JSON.parse(JSON.stringify(g.s)))
  assert.match(loaded.view(),/No confirmation/)
  assert.match(loaded.line()[1],/pay again, check the wallet/)
  loaded.act('open','wallet')
  loaded.act('refund')
  assert.equal(loaded.s.min,560)
  assert(loaded.s.ev.test)
  assert.equal(JSON.stringify(loaded.s.desk),workspace)
}
{
  const g=replay(0)
  g.s.min=715
  assert.equal(g.act('pay'),false)
  assert.match(g.view(),/No time left/)
  assert.equal(g.s.min,715)
  assert.equal(g.s.incident.screen,'pay')
  assert.equal(g.cues.length,0)
  g.s.min=710
  assert.equal(g.act('pay'),true)
  assert.equal(g.s.min,720)
  g.s.phase='done'
  assert.equal(g.act('open','wallet'),false)
}
console.log('Incident passed · identical opening, two outcomes, receipt checks, refund, shared clock, saves and untouched workspace orders')
