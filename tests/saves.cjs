const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const Store=vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../dist/saves.js'),'utf8')+';CareerSave')
const {start,storage,state}=require('./harness.cjs')
const KEY=Store.key,clear=()=>{for(const k of Object.keys(storage))delete storage[k]},copy=v=>JSON.parse(JSON.stringify(v))
const memory=seed=>({data:{...seed},getItem(k){return this.data[k]??null},setItem(k,v){this.data[k]=String(v)}})
clear()
let app=start();app.click('start')
const original=state()
assert(Store.valid(original))

// Reject malformed collections before they can reach the rendering/game handlers.
for(const mutate of [s=>s.log={},s=>s.ev=[],s=>s.read=[],s=>s.min='550',s=>s.min=721,s=>s.variant=7,
 s=>s.chat={threads:{camila:{}}},s=>s.plan={sources:{},order:[]},s=>s.studio={custom:[],runs:[{answers:{}}]},
 s=>s.phase='unknown',s=>s.office={version:1,team:{},completed:[],upgrades:[]}]){
 const bad=copy(original);mutate(bad);assert.equal(Store.valid(bad),false)
 const disk=memory({[KEY]:JSON.stringify(bad)}),save=Store.open(disk)
 assert.equal(save.status,'invalid');assert.equal(save.state,null)
 assert.equal(save.write(original).status,'invalid');assert.equal(disk.data[KEY],JSON.stringify(bad))
}

// Version-one office saves must have every structure used directly by its UI
// and actions. Malformed office data should recover a backup before rendering.
app.click('nav','hub');app.click('office-accept','mirage')
const officeCareer=state()
assert(Store.valid(officeCareer))
for(const mutate of [o=>delete o.credits,o=>o.journal={},o=>o.journal=[null],o=>o.level=9,
 o=>o.completed=['unknown'],o=>o.upgrades=['unknown'],o=>o.team.daniel.task='unknown',
 o=>o.team.daniel.energy='85',o=>o.team.extra={energy:85,task:''},o=>o.contract.id='unknown',
 o=>delete o.contract.tasks.qa,o=>o.contract.tasks.extra={progress:0,need:20},
 o=>o.contract.tasks.qa.need=0,o=>o.contract.tasks.qa.progress=21,o=>delete o.contract.reward]){
 const bad=copy(officeCareer);mutate(bad.office)
 assert.equal(Store.valid(bad),false)
 const raw=JSON.stringify(bad),disk=memory({[KEY]:raw,[Store.backup]:JSON.stringify(officeCareer)}),save=Store.open(disk)
 assert.equal(save.status,'recovered')
 assert.equal(JSON.stringify(save.state),JSON.stringify(officeCareer))
 assert.equal(disk.data[KEY],raw,'opening recovery must retain the damaged primary')
}
clear();const brokenOffice=copy(officeCareer);delete brokenOffice.office.credits
storage[KEY]=JSON.stringify(brokenOffice);storage[Store.backup]=JSON.stringify(officeCareer)
app=start();app.click('start');app.click('nav','hub')
assert.equal(state().office.credits,officeCareer.office.credits)
assert.match(app.app.innerHTML,/The office/)
assert.equal(storage[Store.damaged],JSON.stringify(brokenOffice))

// Older lazily initialized office versions still migrate through Office.init.
for(const version of [0,2]){
 clear();const old=copy(original);old.office={version,partial:true}
 assert(Store.valid(old));storage[KEY]=JSON.stringify(old)
 app=start();app.click('start');app.click('nav','hub')
 assert.equal(state().office.version,1)
 assert.equal(state().office.credits,350)
 assert.equal(state().office.team.daniel.energy,85)
}

// The compare-before-write also protects callbacks that complete after another tab saved.
{
 const raw=JSON.stringify(original),disk=memory({[KEY]:raw}),a=Store.open(disk),b=Store.open(disk)
 const newer={...original,min:560,notes:'The new investigation'}
 assert.equal(a.write(newer).status,'ready')
 assert.equal(disk.data[Store.backup],raw)
 assert.equal(b.write({...original,notes:'Stale tab'}).status,'conflict')
 assert.equal(disk.data[KEY],JSON.stringify(newer));assert.equal(disk.data[Store.backup],raw)
 const latest=Store.open(disk);assert.equal(latest.state.min,560)
 assert.equal(latest.write({...newer,notes:'Continued safely'}).status,'ready')
}

// App-level protection catches a stale action before it can change or save the career.
clear()
const first=start();first.click('start')
const second=start();second.click('start')
first.click('incident-pay');const latest=storage[KEY]
assert.equal(state().min,560)
second.click('nav','hub')
assert.equal(storage[KEY],latest)
assert.match(second.dialog.innerHTML,/newer career|another tab/i)
second.click('save-current');assert.equal(storage[KEY],latest)
second.click('save-latest');second.click('start')
assert.equal(state().min,560)
second.click('nav','hub');assert.equal(state().page,'hub')

// Recover a last-good save, preserving both player work and the damaged bytes.
for(const damaged of ['{unfinished',JSON.stringify({...original,log:{}})]){
 clear();storage[KEY]=damaged;storage[Store.backup]=JSON.stringify(original)
 app=start();app.click('start')
 assert.equal(state().variant,original.variant);assert.equal(state().min,original.min)
 assert.equal(storage[Store.damaged],damaged)
 assert.match(app.ctx.document.getElementById('toast').textContent,/backup was recovered/)
}

// Without a valid backup, starting fresh requires an explicit recovery action.
clear();storage[KEY]='{unfinished'
app=start();app.click('start')
assert.equal(storage[KEY],'{unfinished');assert.match(app.dialog.innerHTML,/needs recovery/)
app.click('save-original');assert.equal(storage[KEY],'{unfinished')
app.click('save-new');assert.equal(state().started,true)
assert.equal(storage[Store.damaged],'{unfinished')

// Storage failures preserve the primary and never report a successful write.
{
 const disk=memory({[KEY]:'{unfinished'})
 const read=disk.getItem.bind(disk)
 disk.getItem=k=>{if(k===Store.backup)throw Error('Backup unavailable');return read(k)}
 const save=Store.open(disk)
 assert.equal(save.status,'invalid');assert.equal(save.write(original).status,'invalid')
 assert.equal(disk.data[KEY],'{unfinished')
}
{
 const raw=JSON.stringify(original),disk=memory({[KEY]:raw}),save=Store.open(disk)
 disk.setItem=()=>{throw Error('Quota exceeded')}
 assert.equal(save.write({...original,notes:'Unsaved work'}).status,'unavailable')
 assert.equal(disk.data[KEY],raw)
 disk.setItem=(k,v)=>{disk.data[k]=v}
 assert.equal(save.write({...original,notes:'Saved after recovery'}).status,'ready')
 assert.equal(JSON.parse(disk.data[KEY]).notes,'Saved after recovery')
}

// Temporary practice still leaves both career slots unchanged.
clear();app=start();app.click('start');app.click('menu')
const career=storage[KEY],backup=storage[Store.backup]
app.click('quick-start','1');app.click('nav','hub');app.click('menu')
assert.equal(storage[KEY],career);assert.equal(storage[Store.backup],backup)
console.log('Career saves passed · stale tabs/callbacks, validated recovery, preserved originals, quota failures, reload and practice isolation.')

;(async()=>{
 // All tabs use the same named Web Lock; simultaneous writes cannot both win.
 let queue=Promise.resolve()
 const lock=job=>{const work=queue.then(job);queue=work.catch(()=>{});return work}
 const raw=JSON.stringify(original),disk=memory({[KEY]:raw})
 const a=Store.open(disk,{lock}),b=Store.open(disk,{lock})
 const results=await Promise.all([a.write({...original,notes:'First tab'}),b.write({...original,notes:'Second tab'})])
 assert.equal(results[0].status,'ready');assert.equal(results[1].status,'conflict')
 assert.equal(JSON.parse(disk.data[KEY]).notes,'First tab');assert.equal(disk.data[Store.backup],raw)
 // Rapid edits in one tab keep their order and snapshot the work at request time.
 const latest=Store.open(disk,{lock}),draft={...original,notes:'Draft one'}
 const first=latest.write(draft);draft.notes='Draft two';const second=latest.write(draft)
 assert.equal((await first).status,'ready');assert.equal((await second).status,'ready')
 assert.equal(JSON.parse(disk.data[KEY]).notes,'Draft two')
 assert.equal(JSON.parse(disk.data[Store.backup]).notes,'Draft one')
 const rejected=Store.open(disk,{lock:()=>Promise.reject(Error('Lock unavailable'))})
 assert.equal((await rejected.write({...draft,notes:'Must not overwrite'})).status,'unavailable')
 assert.equal(JSON.parse(disk.data[KEY]).notes,'Draft two')
 // Exercise the application's async save callbacks, not just the store helper.
 clear();storage[KEY]=JSON.stringify(original)
 const navigator={locks:{request(name,options,job){assert.equal(name,KEY);assert.equal(options.mode,'exclusive');return lock(job)}}}
 const tabA=start({navigator}),tabB=start({navigator})
 await new Promise(resolve=>setImmediate(resolve))
 tabA.click('start');tabA.click('nav','hub')
 await new Promise(resolve=>setImmediate(resolve))
 const latestCareer=storage[KEY]
 tabB.input({},'Do not overwrite the newer work','fieldnotes')
 await new Promise(resolve=>setImmediate(resolve))
 assert.equal(storage[KEY],latestCareer)
 assert.match(tabB.dialog.innerHTML,/newer career|another tab/i)
 tabB.click('save-latest');tabB.click('start')
 await new Promise(resolve=>setImmediate(resolve))
 assert.equal(state().page,'hub');assert.equal(state().notes,original.notes)
 console.log('Concurrent saves passed · serialized writers, immutable queued snapshots, edit ordering and lock failures.')
})().catch(error=>{console.error(error);process.exitCode=1})
