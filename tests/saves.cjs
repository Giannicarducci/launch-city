'use strict'
const vm=require('node:vm'),assert=require('node:assert/strict'),{start,storage,state}=require('./harness.cjs')
const next=()=>new Promise(r=>setImmediate(r))
const key='launchcity.local.l1.ai2'
async function test(){
 const g=start(),S=vm.runInContext('Saves',g.ctx),campaign=vm.runInContext('Campaign',g.ctx)
 g.click('saves');assert.match(g.dialog.innerHTML,/Saved on this device/);g.click('dismiss')
 const raw={version:2,player:'You',phase:'play',min:550,ev:{},log:[],read:{},started:true,notes:'Guest record',career:{weeks:2,peopleMemory:{check:true}},people:{files:[{kind:'conduct',text:'sensitive text'},{kind:'performance'}],mail:[{kind:'sensitive',text:'sensitive text'}],check:true,beforeClose:{check:true}},company:{drafts:{javi:'sensitive text'}},studio:{custom:['sensitive text']}}
 const safe=S.clean(raw);assert.doesNotMatch(safe,/sensitive text|"check":true/);assert.equal(S.decode(safe).people.files.length,1)
 assert.equal(raw.people.files.length,2)
 assert.throws(()=>S.decode('{"version":1}'));assert.throws(()=>S.decode('{"__proto__":{}}'));assert.throws(()=>S.decode('x'.repeat(800001)))
 for(let level=2;level<=8;level++){
  const v={version:2,player:'You',min:550,phase:'play',ev:{},read:{},log:[]}
  campaign.enter(v,level,false)
  assert.equal(S.decode(S.clean(v)).campaign.level,level)
  v.campaign.practice=true;assert.throws(()=>S.decode(S.clean(v)))
 }
 const session=new Map()
 g.ctx.sessionStorage={getItem:k=>session.get(k),setItem:(k,v)=>session.set(k,v),removeItem:k=>session.delete(k)}
 let s=raw,active=true,receive,remote=null,fail=false,reads=0,uid='one',writes=0
 const api={user:()=>null,login:async()=>({uid,email:'<one>@game.invalid'}),logout:async()=>{},
  watch:(id,fn)=>{assert.equal(id,uid);reads++;receive=fn;fn(remote);return ()=>{}},
  write:async(id,revision,payload)=>{
   assert.equal(id,uid)
   if(fail)throw Error('offline')
   if(revision!==(remote?.revision||0))throw Error('conflict')
   writes++;remote={revision:revision+1,updatedAt:Date.now(),payload}
   receive(remote);return remote
  }}
 const ui={key,active:()=>active,read:()=>s,load:v=>{s=v;S.changed(s)},refresh(){},show(){}}
 await S.bind(ui,async()=>api)
 const use=async a=>{S.act(s,a);await next()}
 S.changed(s)
 await use('login')
 assert.equal(reads,1);assert.equal(writes,0);assert.doesNotMatch(S.view(s),/<one>/)
 await use('copy')
 assert.equal(S.linked(),true);assert.equal(writes,1);assert.doesNotMatch(remote.payload,/sensitive text/)
 s.notes='Only in Google';S.changed(s);await S.flush();assert.equal(writes,2)
 assert.equal(state().notes,'Guest record')
 fail=true;s.notes='Waiting';S.changed(s);await S.flush()
 assert.match(S.view(s),/did not confirm/);fail=false;await use('now')
 assert.equal(writes,3);assert.match(remote.payload,/Waiting/)
 const other=()=>{remote={...remote,revision:remote.revision+1,payload:remote.payload.replace('Waiting','Outside')};receive(remote)}
 other();s.notes='Offline changes';S.changed(s);await S.flush()
 assert.equal(writes,3);assert.match(S.view(s),/Another device/)
 await use('replace');other();await use('yes');assert.equal(writes,3)
 await use('restore');await use('yes')
 assert.equal(s.notes,'Outside');assert.equal(writes,3)
 active=false;await use('logout');assert.equal(S.linked(),true);active=true
 await use('logout');assert.equal(S.linked(),false);assert.equal(s.notes,'Guest record');assert.equal(session.size,0)
 await use('login');await use('copy');assert.equal(writes,3);await use('cancel')
 await use('restore');assert.equal(s.notes,'Outside')
 s.notes='Local change';S.changed(s);other()
 await use('replace');await use('yes');assert.equal(writes,4);assert.match(remote.payload,/Local change/)
 await use('logout')
 uid='two';remote=null;await use('login');assert(!S.view(s).includes('Local change'));assert.equal(s.notes,'Guest record')
 assert.equal(writes,4);assert.equal(JSON.parse(storage[key]).notes,'Guest record')
 console.log('Saves passed · 7 campaign round trips, HR filtering, practice rejection, offline retry, device conflicts, overwrite confirmation, logout and account isolation')
}
test().catch(err=>{console.error(err);process.exitCode=1})
