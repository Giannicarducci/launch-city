// Validate the content that backs non-checkout weeks, independent of UI order.
// Can run against the source module or the bundled HTML supplied on argv[2].
'use strict'
const assert=require('node:assert/strict')
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const file=process.argv[2]
const read=name=>fs.readFileSync(path.join(__dirname,'../dist',name),'utf8')
const data=file?Array.from(fs.readFileSync(file,'utf8').matchAll(/<script>([\s\S]*?)<\/script>/g),m=>m[1]).find(x=>/^const Assignments =/m.test(x)):read('assignments.js')
assert(data,'Missing story assignments')
const families=vm.runInNewContext(data+'\nAssignments')
const staff=Object.keys(vm.runInNewContext(read('company.js')+'\nCompany.cast'))
const unique=values=>assert.equal(new Set(values).size,values.length)
const text=value=>{
 assert(typeof value==='string'&&value.trim()===value&&value.length)
 assert.doesNotMatch(value,/<[^>]*>|\bundefined\b|\{\w+\}|\bTODO\b/)
}
const person=k=>assert(staff.includes(k),'Unknown coworker '+k)
const keys=['discovery','renewal','access','lineup','shuttle']
assert.deepEqual(Array.from(families,x=>x.id).sort(),keys.slice().sort())
const rankByLength=[0,0,0]
for(const f of families){
 const {id,title,place,reporter,opening,brief,signal,sources,paths,curve,tip}=f
 for(const value of [id,title,place,opening,brief,signal,tip])text(value)
 person(reporter)
 assert.equal(sources.length,4)
 unique(sources.map(x=>x.k))
 for(const {k,label,prompt} of sources){person(k);text(label);text(prompt)}
 assert.equal(paths.length,3)
 for(const name of ['cause','owner','move','metric','explain','success','cost']){
   unique(paths.map(p=>p[name]))
   for(const p of paths)text(p[name])
 }
 for(const p of paths){
   person(p.owner)
   assert.equal(p.records.length,sources.length)
   unique(p.records)
   p.records.forEach(text)
   for(const key of ['cause','move','metric']){
     assert(![opening,brief,signal,tip,...sources.map(v=>v.prompt)].join(' ').includes(p[key]),'Answer in initial brief')
   }
 }
 // At least one source is intentionally inconclusive, yet evidence from
 // multiple independent people separates every pair of explanations.
 assert(sources.some((_,i)=>new Set(paths.map(p=>p.records[i])).size<3),id)
 for(let a=0;a<3;a++)for(let b=a+1;b<3;b++){
   assert(paths[a].records.filter((v,i)=>paths[b].records[i]!==v).length>=2,id)
 }
 assert.equal(curve.length,2)
 unique(curve.map(v=>v.k))
 unique(curve.flatMap(v=>v.choices))
 for(const {k,line,choices,why} of curve){
   person(k)
   assert.equal(choices.length,3)
   for(const value of [line,why,...choices])text(value)
   rankByLength[choices.filter(v=>v.length<choices[0].length).length]++
 }
}
// A "pick the longest option" shortcut should perform near chance.
assert(rankByLength.every(n=>n>=2&&n<=4))
const group=id=>families.find(f=>f.id===id)
const numbers=s=>Array.from(s.replace(/(?<=\d),(?=\d{3}\b)/g,'').matchAll(/\d+/g),m=>Number(m[0]))
const records=(id,i)=>group(id).paths[i].records
const [visitors,oldSaves,saves]=numbers(group('discovery').signal)
const [,shown,fromShown,unseen]=numbers(records('discovery',0)[1])
assert.equal(shown+unseen,visitors)
assert.equal(saves,fromShown)
assert.equal(fromShown/shown,oldSaves/visitors)
const [,oldPct,newPct]=numbers(records('discovery',1)[1])
assert.equal(oldPct*visitors/100,oldSaves)
assert.equal(newPct*visitors/100,saves)
const [,locals,fromLocals,remote]=numbers(records('discovery',2)[2])
assert.equal(locals+remote,visitors)
assert.equal(fromLocals,saves)
assert.equal(fromLocals/locals,oldSaves/visitors)
const [active,all,previous]=numbers(group('renewal').signal)
assert.equal(previous,all)
assert.equal(all-active,6)
assert.match(records('renewal',0)[2],/one signed group agreement.*six remaining rooms/i)
assert.match(records('renewal',1)[2],/six agreements expire/i)
assert.match(records('renewal',2)[3],/zero off-season shows/i)
const [late,guestCount]=numbers(group('access').signal)
assert(guestCount>late)
assert.match(records('access',1)[0],/six pairs/i)
assert.equal(6*2,late)
assert.match(records('access',2)[3],/three groups of four/i)
assert.equal(3*4,late)
const [early,sample,t1,later,t2]=numbers(group('lineup').signal)
assert.equal(early+later,sample)
assert.equal(t2-t1,1)
for(const p of group('lineup').paths){
 assert.match(p.records[0],/forty.*8 PM.*sixty.*9 PM/i)
}
const [reserved,boarded]=numbers(group('shuttle').signal)
assert.equal(reserved-boarded,9)
const [,hour,cutoff,show,end,walk]=numbers(records('shuttle',2)[2])
const [,,arrival,minute]=numbers(records('shuttle',2)[1])
assert.equal(show*60+end+walk,arrival*60+minute)
assert(hour*60+cutoff<show*60+end)
const [riders,confirmed]=numbers(group('shuttle').curve[0].line)
assert.equal(riders-confirmed,6)
assert.match(group('shuttle').curve[0].line,/six-seat van/i)
console.log('Assignments passed · 15 diagnoses, 60 source positions, 10 Friday dilemmas, metrics and chronology. Correct responses by length rank',rankByLength)
