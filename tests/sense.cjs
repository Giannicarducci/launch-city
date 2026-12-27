'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm')
const listeners={}
const env={AI:{ready:()=>false},G:{icon:()=>'',face:()=>'',esc:x=>String(x).replaceAll('<','&lt;').replaceAll('"','&quot;'),save(){}},
 requestAnimationFrame:f=>f(),document:{addEventListener(k,f){(listeners[k]??=[]).push(f)},getElementById:()=>null,querySelector:()=>null},clearInterval(){},setInterval:()=>1}
vm.createContext(env)
for(const file of ['sense','prototype'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../dist/'+file+'.js'),'utf8'),env)
const S=vm.runInContext('Sense',env),P=vm.runInContext('Prototype',env)
for(const independent of [false,true]){
 let s={phase:'play',page:'sense',min:600,independent,ev:{test:{title:'Guest receipt',body:'Interview <notes>'},other:{title:'Hidden title',body:'Hidden evidence'}}}
 const view=()=>S.view(s),act=(a,k='')=>{S.act('sense-'+a,String(k),s);return view()}
 const type=(se,value,n)=>listeners.input.forEach(f=>f({target:{dataset:{se,n},value:String(value)}}))
 assert.equal(S.debrief(s),'')
 assert.match(view(),/Challenge with AI/);assert.equal(S.context(s),null);assert.equal(S.exportText(s),'')
 assert.doesNotMatch(view(),/Hidden evidence/)
 type('source','otherFake');assert.equal(S.context(s),null)
 for(const [k,v] of Object.entries({source:'test',question:'What happened to the charge?',ifA:'If settled, find the ticket.',ifB:'If lost, contact the host.',user:'A guest <img> with a dead screen',motivation:'Enter',hesitation:'Double charge',business:'Protect trust',now:'Live venue'}))type(k,v)
 assert.match(view(),/Interview &lt;notes>/);assert.doesNotMatch(view(),/<img>/)
 assert.match(S.context(s).body,/Guest receipt/);assert.doesNotMatch(S.context(s).body,/Hidden|Interview|1,200/)
 act('tab',1)
 type('name','Wait in line',0);type('name','Risk paying twice',1)
 for(const k of ['impact','reach','help']){type(k,1,0);type(k,3,1)}
 assert.match(S.debrief(s),/lower priority/)
 act('up',1);assert.equal(s.sense.pains[0].impact,3)
 act('add');act('add');assert.equal(s.sense.pains.length,3)
 type('quick','Check for a receipt');type('ambitious','Replace charge attempts with a hold');act('pick','quick')
 type('cut','Too hard');assert.match(S.debrief(s),/beyond effort/)
 type('cut','We have not tested whether users understand a hold.')
 type('metric','90% enter within one minute');type('limit','Stop if money is taken twice')
 s=JSON.parse(JSON.stringify(s))
 assert.match(act('tab',2),/One guest, one ticket/)
 assert.match(view(),/Your first release · Check for a receipt/)
 P.act('proto-lookup','verify',s);P.act('proto-sample','paid',s);P.act('proto-start','',s)
 assert.match(act('review'),/One path tested/)
 P.act('proto-sample','empty',s);P.act('proto-cap','one',s);P.act('proto-start','',s);P.act('proto-confirm','',s)
 act('time');type('pitch','Our guests need trust before they can enter this room.')
 assert.equal(s.min,600);assert.equal(s.phase,'play')
 assert.equal(Object.keys(s.ev).length,2)
 assert.match(S.exportText(s),/Business judgment[\s\S]*User empathy[\s\S]*Product judgment[\s\S]*Prototyping[\s\S]*Communication/)
 s.phase='done';assert.equal(view(),'');assert.equal(S.act('sense-tab','0',s),false)
 assert.match(S.debrief(s),/Five practice notes/)
}
console.log('Product sense passed · both modes, evidence isolation, prototype integration, saved notes, feedback, timer, export and Friday lock.')
