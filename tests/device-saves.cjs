// Local save protection must retain the eight-level world, confidential device
// records and retired drafts while leaving the Google save contract unchanged.
'use strict'
const assert=require('node:assert/strict'),vm=require('node:vm')
const {start,storage,state}=require('./harness.cjs')
const KEY='launchcity.local.l1.ai2',BACKUP=KEY+'.backup',DAMAGED=KEY+'.damaged'
const copy=x=>JSON.parse(JSON.stringify(x)),clear=()=>{for(const k of Object.keys(storage))delete storage[k]}
const memory=seed=>({data:{...seed},getItem(k){return this.data[k]??null},setItem(k,v){this.data[k]=String(v)}})
const flush=()=>new Promise(resolve=>setImmediate(resolve))
clear()
let game=start();game.click('start')
const base=state(),D=vm.runInContext('DeviceSave',game.ctx),S=vm.runInContext('Saves',game.ctx),C=vm.runInContext('Campaign',game.ctx)
const prototype=vm.runInContext('Prototype',game.ctx),sense=vm.runInContext('Sense',game.ctx)
assert(D.valid(base));assert(D.parse(JSON.stringify(base)))

// Legitimate "prototype" work is data, not a prototype-pollution key.
const practiced=copy(base)
sense.view(practiced);prototype.view(practiced);prototype.act('proto-start','',practiced)
practiced.sense.question='Which ticket state changes the first action?';practiced.sense.tab=2
const legacy={...copy(practiced),studio:{custom:[{title:'Retired draft'}],runs:[{id:'old',score:78}]}}
assert(D.parse(JSON.stringify(legacy)))
assert.deepEqual(copy(S.decode(S.clean(legacy)).prototype),legacy.prototype)
assert.deepEqual(copy(S.decode(S.clean(legacy)).sense),legacy.sense)
assert.doesNotThrow(()=>sense.view(copy(legacy)))
assert.doesNotThrow(()=>prototype.context(copy(legacy)))
assert(!S.decode(S.clean(legacy)).studio)
assert.equal(D.parse('{"__proto__":{}}'),null)
assert.equal(D.parse('{"constructor":{}}'),null)
// Null/absent states initialize on demand, and older optional fields can be
// missing. An initialized lab must retain its directly dereferenced structure.
const lazy={...copy(base),sense:null,prototype:null}
assert(D.valid(lazy));sense.view(lazy);prototype.view(lazy);assert(D.valid(lazy))
for(const key of ['chat','desk','plan','company','career','people','roster','relations']){
 const lazyContainer={...copy(base),[key]:null}
 assert(D.valid(lazyContainer),'nullable '+key+' initializes through its existing feature module')
 assert(D.parse(JSON.stringify(lazyContainer)))
 assert.doesNotThrow(()=>S.decode(S.clean(lazyContainer)))
}
const partial=copy(legacy)
delete partial.sense.pick;delete partial.sense.source;delete partial.prototype.prompt
delete partial.sense.pains[0].impact;delete partial.prototype.lookup;partial.prototype.results.empty=null
assert(D.valid(partial));assert.doesNotThrow(()=>sense.view(partial))
for(const mutate of [s=>s.sense='bad',s=>s.sense={},s=>s.sense.tab=3,s=>s.sense.pains={},
 s=>s.sense.pains=[null,null],s=>s.sense.pains[0].name=7,s=>s.sense.pains[0].impact='3',
 s=>s.sense.question={},s=>s.sense.pick='missing',s=>s.sense.until='tomorrow',s=>s.sense.review='yes',
 s=>s.prototype='bad',s=>s.prototype={},s=>s.prototype.copy=7,s=>s.prototype.sample='unknown',
 s=>s.prototype.stage='unknown',s=>s.prototype.results=[],s=>s.prototype.results.paid.charges='1',
 s=>delete s.prototype.results.paid.detail,s=>s.prototype.results={},s=>s.prototype.results.paid.refund='yes']){
 const bad=copy(legacy);mutate(bad)
 assert.equal(D.valid(bad),false);assert.equal(D.parse(JSON.stringify(bad)),null)
 assert.throws(()=>S.decode(JSON.stringify(bad)))
}

// Every playable role's actual state survives device and Google validation.
for(let level=2;level<=8;level++){
 const career=copy(legacy)
 C.enter(career,level,false)
 career.notes='Level '+level+' work'
 const raw=JSON.stringify(career),disk=memory({[KEY]:raw}),save=D.open(disk)
 assert.equal(save.status,'ready','Level '+level)
 assert.equal(save.state.campaign.level,level)
 assert.deepEqual(copy(save.state),copy(career))
 assert.equal(S.decode(S.clean(career)).campaign.level,level)
 career.notes+=' continued';assert.equal(save.write(career).status,'ready')
 assert.equal(JSON.parse(disk.data[BACKUP]).campaign.level,level)
 assert.equal(JSON.parse(disk.data[KEY]).campaign.level,level)
 career.campaign.practice=true;assert.equal(D.valid(career),false)
}

for(const mutate of [s=>s.log={},s=>s.ev=[],s=>s.read=[],s=>s.min='550',s=>s.min=721,
 s=>s.chat={threads:{camila:{}}},s=>s.plan={order:{},sources:[]},s=>s.campaign={level:9,lab:{}},s=>s.quick=true]){
 const bad=copy(base);mutate(bad)
 assert.equal(D.valid(bad),false)
 assert.throws(()=>S.decode(JSON.stringify(bad)))
 const raw=JSON.stringify(bad),disk=memory({[KEY]:raw}),save=D.open(disk)
 assert.equal(save.status,'invalid');assert.equal(save.write(base).status,'invalid');assert.equal(disk.data[KEY],raw)
}

// Sequential stale writes and delayed model callbacks cannot replace newer work.
{
 const raw=JSON.stringify(base),disk=memory({[KEY]:raw}),a=D.open(disk),b=D.open(disk)
 assert.equal(a.write({...base,notes:'New work'}).status,'ready')
 assert.equal(b.write({...base,notes:'Stale callback'}).status,'conflict')
 assert.equal(JSON.parse(disk.data[KEY]).notes,'New work');assert.equal(disk.data[BACKUP],raw)
}

// Actual app actions are intercepted before the stale model can mutate state.
clear()
const first=start();first.click('start')
const second=start();second.click('start')
first.click('incident-pay');const latest=storage[KEY]
second.click('nav','hub')
assert.equal(storage[KEY],latest);assert.match(second.dialog.innerHTML,/newer device career/i)
second.click('device-download');assert.equal(storage[KEY],latest)
second.click('device-latest');second.click('start');assert.equal(state().min,560)
second.click('nav','hub');assert.equal(state().page,'hub')

// The last-good device backup includes private device records, not a cloud copy.
for(const damaged of ['{unfinished',JSON.stringify({...legacy,log:{}})]){
 clear();storage[KEY]=damaged;storage[BACKUP]=JSON.stringify(legacy)
 game=start();game.click('start')
 assert.equal(storage[DAMAGED],damaged)
 assert.deepEqual(state().prototype,legacy.prototype);assert.deepEqual(state().studio,legacy.studio)
}
clear();storage[KEY]='{unfinished';game=start();game.click('start')
assert.equal(storage[KEY],'{unfinished');assert.match(game.dialog.innerHTML,/needs recovery/)
game.click('device-original');assert.equal(storage[KEY],'{unfinished')
game.click('cp-map');game.click('cp-practice','8');game.click('cp-tab','reach');game.click('cp-leave')
assert.equal(storage[KEY],'{unfinished','isolated practice must not replace a damaged career')
game.click('device-new');assert.equal(state().started,false);assert.equal(storage[DAMAGED],'{unfinished')
game.click('mix-start');assert(state().story);assert.equal(state().mix,true)

{
 const raw=JSON.stringify(base),disk=memory({[KEY]:raw}),save=D.open(disk)
 disk.setItem=()=>{throw Error('Quota exceeded')}
 assert.equal(save.write({...base,notes:'Keep unsaved work'}).status,'unavailable');assert.equal(disk.data[KEY],raw)
 const broken=memory({[KEY]:'{unfinished'}),read=broken.getItem.bind(broken)
 broken.getItem=k=>{if(k===BACKUP)throw Error('Backup unavailable');return read(k)}
 const guarded=D.open(broken)
 assert.equal(guarded.status,'invalid');assert.equal(guarded.write(base).status,'invalid')
 assert.equal(broken.data[KEY],'{unfinished')
}

// Career-map rehearsals preserve both guest slots for all seven later roles.
clear();game=start();game.click('mix-start')
const guest=storage[KEY],backup=storage[BACKUP]
for(let level=2;level<=8;level++){
 game.click('cp-map');game.click('cp-practice',String(level))
 game.click('cp-tab','reach');game.click('cp-tab','desk');game.click('cp-leave')
 assert.equal(storage[KEY],guest);assert.equal(storage[BACKUP],backup)
}

;(async()=>{
 let queue=Promise.resolve()
 const lock=job=>{const result=queue.then(job);queue=result.catch(()=>{});return result}
 const raw=JSON.stringify(base),disk=memory({[KEY]:raw}),a=D.open(disk,{lock}),b=D.open(disk,{lock})
 const results=await Promise.all([a.write({...base,notes:'First writer'}),b.write({...base,notes:'Competing writer'})])
 assert.equal(results[0].status,'ready');assert.equal(results[1].status,'conflict')
 assert.equal(JSON.parse(disk.data[KEY]).notes,'First writer')
 const current=D.open(disk,{lock}),draft={...base,notes:'One'}
 const one=current.write(draft);draft.notes='Two';const two=current.write(draft)
 assert.equal((await one).status,'ready');assert.equal((await two).status,'ready')
 assert.equal(JSON.parse(disk.data[KEY]).notes,'Two');assert.equal(JSON.parse(disk.data[BACKUP]).notes,'One')
 clear();storage[KEY]=JSON.stringify(base)
 const navigator={locks:{request(name,options,job){assert.equal(name,KEY);assert.equal(options.mode,'exclusive');return lock(job)}}}
 const tabA=start({navigator}),tabB=start({navigator});await flush()
 tabA.click('start');tabA.click('nav','hub');await flush()
 const newer=storage[KEY]
 tabB.input({},'An older tab must not replace this','fieldnotes');await flush()
 assert.equal(storage[KEY],newer);assert.match(tabB.dialog.innerHTML,/newer device career/)
 tabB.click('device-latest');tabB.click('start');await flush()
 assert.equal(state().page,'hub');assert.equal(state().notes,base.notes)
 console.log('Device saves passed · seven career levels, prototype/retired drafts, malformed recovery, stale tabs/callbacks, serialized writers, quota failures and all-role practice isolation.')
})().catch(error=>{console.error(error);process.exitCode=1})
