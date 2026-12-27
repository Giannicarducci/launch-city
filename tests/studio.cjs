/* node tests/studio.cjs — exercise actual catalog and scripted case logic with a fake model boundary. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const s={min:550}, events={}, stubs=[], prompts=[], notices=[];
let exported;
const box={
  document:{addEventListener(k,f){events[k]=f},getElementById(){return null},querySelector(){return null},createElement(){return {click(){},remove(){}}},body:{append(){}}},
  URL:class extends URL{static createObjectURL(x){exported=x;return 'blob:test'} static revokeObjectURL(){}},
  Blob,setTimeout:f=>f(),
  G:{esc:x=>String(x).replace(/[<>"']/g,'_'),icon:()=>'',save(){},toast:t=>notices.push(t),render(){view()}},
  AI:{ready:()=>false,label:()=>'Guided mode',run(s,o,f){prompts.push(o);f(stubs.shift()||null);box.G.render();return false;}},
  Bundles:{pdf:async()=>('A customer interviewed the product manager about why checkout on mobile failed. ').repeat(100)}
};
box.window=box;vm.createContext(box);
for(const f of ['casesA','casesB','studio'])vm.runInContext(fs.readFileSync(path.resolve(__dirname,'../archived/studio/'+f+'.js'),'utf8'),box);
function view(){return box.Studio.view(s)}
function act(a,id=''){box.Studio.act('studio-'+a,id,s);return view()}
function set(k,key,value){events.input({target:{dataset:{[k]:key},value}})}
function answer(text){set('stAnswer','text',text);return act('submit')}
async function file(name,txt=''){events.change({target:{id:'st-local',files:[{name,size:txt.length,async text(){return txt}}]}});await new Promise(resolve=>setImmediate(resolve));return view()}
(async()=>{
 const all=box.TrainingCases;
 assert.equal(all.length,18);assert.equal(new Set(all.map(c=>c.id)).size,18);
 assert.match(view(),/All · 18/);
 assert.equal((view().match(/class="st-card/g)||[]).length,6);
 assert.ok(act('page','2').includes(all[16].title.replace(/[<>"']/g,'_')));
 for(const challenge of all){
   const text=x=>x.replace(/[<>"']/g,'_');
   box.G.customCaseID=challenge.id;
   assert.ok(view().includes(text(challenge.scene)));
   const first=answer('Interview 3 users, then check the funnel.');
   assert.match(first,/manager pushes back/);
   assert.ok(!first.includes(text(challenge.twist))&&!first.includes(text(challenge.debrief)));
   assert.ok(answer('I would defer the new feature until we have a baseline.').includes(text(challenge.twist)));
   const end=answer('I would check conversion daily with engineering.');
   assert.ok(end.includes(text(challenge.debrief))&&end.includes('Guided feedback'));
   assert.ok(end.includes('https://'));
   act('browse');
 }
 assert.equal(s.min,550);assert.equal(s.studio.runs.filter(x=>x.report).length,18);
 act('open',all[0].id);set('stAnswer','reflection','Compare segments');act('replay');
 set('stAnswer','text','Unfinished response');act('browse');act('tab','active');
 assert.match(view(),/In progress · 1/);
 assert.match(act('open',all[0].id),/Unfinished response/);
 stubs.push({challenge:'What is the riskiest assumption?'});
 assert.match(act('submit'),/riskiest assumption/);
 answer('Escalate this to the team.');
 stubs.push({strength:'You decided',risk:'Check the loss',practice:'Interview a buyer.'});
 assert.match(answer('Do this on Wednesday.'),/Interview a buyer/);assert.match(view(),/Compare segments/);
 act('browse');act('create');
 await file('captions.srt','1\n00:00:01,000 --> 00:00:05,500\nThis is a problem for 12 customers. How should the PM respond?\n');
 assert.ok(!s.studio.src.raw.includes('-->'));act('generate');
 assert.ok(s.studio.draft.scene.includes('12 customers'));
 set('stField','title','My case <script>');set('stSrc','url','javascript:alert(0)');
 act('save','library');assert.equal(s.studio.custom.length,0);
 set('stSrc','url','https://example.com/');
 const start=act('save','play');
 assert.equal(s.studio.custom.length,1);assert.ok(!start.includes('<script>'));
 assert.ok(!s.studio.src);
 act('export');
 const raw=await exported.text();assert.ok(!raw.includes('Unfinished response'));
 act('browse');act('create');
 await file('challenge.json',raw);assert.equal(s.studio.route,'review');
 assert.equal(s.studio.draft.title,'My case <script>');act('save','library');
 act('create');await file('sheet.pdf');act('generate');
 assert.ok(prompts.at(-1).input.material.length<=5700);
 act('discard');act('create');
 const error=await file('broken.json','zzz');assert.match(error,/not valid JSON/);
 set('stSrc','raw','This new company wants to launch a competing product. Should it?');
 stubs.push({...box.TrainingCases[0]});
 assert.match(act('generate'),/AI suggestion/);
 assert.equal(s.studio.draft.title,all[0].title);
 console.log('Studio passed • 18 three-round challenges, guided and mock AI, resume, replay, SRT, stub PDF, JSON export/import, malformed source and link rejection');
})().catch(error=>{console.error(error);process.exitCode=1});
