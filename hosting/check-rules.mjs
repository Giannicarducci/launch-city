// Only address the local Realtime Database emulator and a synthetic namespace.
import {readFile} from 'node:fs/promises'
import {strict as assert} from 'node:assert'
import {createMockUserToken} from '@firebase/util'
const host = process.env.FIREBASE_DATABASE_EMULATOR_HOST
assert.match(host || '', /^127\.0\.0\.1:[0-9]{1,5}$/, 'Start the local database emulator and set FIREBASE_DATABASE_EMULATOR_HOST')
const project = 'demo-launch-city'
const endpoint = path => 'http://' + host + '/' + path + '.json?ns=' + project + '-default-rtdb'
const rules = await readFile(new URL('../database.rules.json',import.meta.url),'utf8')
const setup = await fetch(endpoint('.settings/rules'), {method:'PUT',headers:{authorization:'Bearer owner'},body:rules,redirect:'error'})
assert.equal(setup.status,200,await setup.text())
const mock = (sub,provider='google.com')=>createMockUserToken({sub,firebase:{sign_in_provider:provider,identities:{}}},project)
const uid = 'alice-' + process.pid + '-' + Date.now()
const alice = mock(uid)
const bob = mock('bob')
const password = mock(uid, 'password')
const anonymous = mock(uid, 'anonymous')
const at = 'careers/' + uid
let total = 0
const check = async (name, expected, token, path = at, value, method = value === undefined?'GET':'PUT')=>{
  const url = endpoint(path) + (token ? '&auth='+encodeURIComponent(token):'')
  const result = await fetch(url,{method,body:JSON.stringify(value),redirect:'error'})
  const body = await result.text()
  assert.equal(result.status, expected, name + ' returned ' + result.status + ' ' + body.slice(0,100))
  if (expected === 401) assert.match(body, /permission denied/i,name)
  total++
  return JSON.parse(body)
}
const save = (revision, payload = '{"version":2}') => ({revision,payload,updatedAt:{'.sv':'timestamp'}})
await check('No session',401,null)
await check('Cannot claim another account',401,bob)
await check('No password sessions',401,password)
await check('No anonymous sessions',401,anonymous)
await check('Cannot list user IDs',401,alice,'careers')
await check('No root access',401,alice,'')
await check('No anonymous writes',401,null,at,save(1))
await check('Cannot create another career',401,bob,at,save(1))
await check('No password writes',401,password,at,save(1))
await check('No anonymous account writes',401,anonymous,at,save(1))
await check('Cannot skip initial revision',401,alice,at,save(2))
await check('No invalid initial revision',401,alice,at,save(0))
await check('Owner creates',200,alice,at,save(1))
const data = await check('Owner reads',200,alice)
assert.equal(data.payload,save(1).payload)
assert.equal(data.revision,1)
assert(Number.isSafeInteger(data.updatedAt))
await check('Cannot read another save',401,bob)
await check('Cannot read another payload',401,bob,at+'/payload')
await check('Cannot overwrite another save',401,bob,at,save(2))
await check('Cannot delete save',401,alice,at,null)
await check('Cannot delete payload',401,alice,at+'/payload',null)
await check('Cannot replay stale revision',401,alice,at,save(1))
await check('No skipped revisions',401,alice,at,save(3))
await check('No fractional revisions',401,alice,at,save(1.5))
await check('Require numeric revision',401,alice,at,save('2'))
await check('Reject wrong timestamp',401,alice,at,{...save(2),updatedAt:0})
await check('No extra fields',401,alice,at,{...save(2),extra:true})
await check('No priorities',401,alice,at,{...save(2),'.priority':1})
await check('No empty payloads',401,alice,at,save(2,''))
await check('No missing payloads',401,alice,at,save(2,null))
await check('No object payloads',401,alice,at,save(2,{version:2}))
await check('No oversized payload',401,alice,at,save(2,'A'.repeat(800001)))
await check('Accept size boundary',200,alice,at,save(2,'A'.repeat(800000)))
await check('Owner replaces',200,alice,at,save(3))
await check('No cross-user multi-update',401,alice,'careers',{[uid]:save(4),bob:save(1)},'PATCH')
assert.equal((await check('Rejected update leaves save intact',200,alice)).revision,3)
console.log(total+' local Realtime Database emulator checks passed')

// Run the same watcher and transaction code as the shipped game in two
// separate Firebase SDK sessions. Google identities are emulator fixtures.
import {initializeApp,deleteApp} from 'firebase/app'
import {getDatabase,connectDatabaseEmulator} from 'firebase/database'
import {storage} from './provider.mjs'
import {setTimeout as delay} from 'node:timers/promises'
// The Node Firebase WebSocket transport ignores NO_PROXY on loopback.
// Keep these local-only emulator requests out of any HTTP proxy.
delete process.env.HTTP_PROXY
delete process.env.http_proxy
const ownerId = 'sync-' + uid
const sessions = ['A','B'].map(name=>{
  const app=initializeApp({projectId:project,databaseURL:'https://'+project+'-default-rtdb.firebaseio.com'},name)
  const db=getDatabase(app)
  connectDatabaseEmulator(db,'127.0.0.1',Number(host.split(':')[1]),{mockUserToken:mock(ownerId)})
  const auth={currentUser:{uid:ownerId}}
  const api=storage(db,auth)
  const record={app,auth,api,values:[]}
  record.stop=api.watch(ownerId,v=>record.values.push(v),e=>{record.error=e})
  return record
})
const waitFor = async (rev)=>{
  for(let i=0;i<250;i++){
    for(const session of sessions)if(session.error)throw session.error
    if(sessions.every(s=>s.values.length && (s.values.at(-1)?.revision??0)===rev))return
    await delay(20)
  }
  assert.fail('Both sessions should observe revision '+rev)
}
try {
  const [A,B]=sessions
  await waitFor(0)
  assert.deepEqual(A.values,[null])
  assert.throws(()=>A.api.watch('bob',()=>{}), /account/)
  await assert.rejects(A.api.write('bob',0,'other'),/account/)
  const first=await A.api.write(ownerId,0,'initial')
  assert.equal(first.revision,1)
  assert.ok(Number.isSafeInteger(first.updatedAt))
  await waitFor(1)
  assert.equal(B.values.at(-1).payload,'initial')
  const race=await Promise.allSettled(sessions.map((s,i)=>s.api.write(ownerId,1,'candidate '+i)))
  const wins=race.filter(r=>r.status==='fulfilled')
  assert.equal(wins.length,1)
  assert.match(race.find(r=>r.status==='rejected').reason.message,/conflict/)
  await waitFor(2)
  for(const session of sessions)assert.equal(session.values.at(-1).payload,wins[0].value.payload)
  await assert.rejects(B.api.write(ownerId,1,'stale'),/conflict/)
  await B.api.write(ownerId,2,'confirmed')
  await waitFor(3)
  assert.equal(A.values.at(-1).payload,'confirmed')
  A.auth.currentUser=null
  await assert.rejects(A.api.write(ownerId,3,'signed out'),/account/)
  console.log('SDK sync passed across two sessions, including a one-winner race, stale write rejection, retry, and account guards')
} finally {
  for(const s of sessions){s.stop();await deleteApp(s.app)}
}
