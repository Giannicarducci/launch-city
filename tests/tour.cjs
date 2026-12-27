// Exercise the gallery without a clock, then through the actual app routes.
const {start,state,storage}=require('./harness.cjs')
const assert=require('node:assert/strict')
const vm=require('node:vm'),path=require('node:path'),fs=require('node:fs')
const stops=['outside','lobby','office','team','website']
const root=path.join(__dirname,'../dist')
const css=fs.readFileSync(path.join(root,'tour.css'),'utf8')
assert.deepEqual([...css.matchAll(/url\("assets\/afterglow-([a-z]+)\.png"\)/g)].map(m=>m[1]),stops)
assert(css.includes('background-size:contain')&&!css.includes('var(--tr-shot)')&&css.includes('prefers-reduced-motion'))
const isPhoto=(html,k)=>assert(html.includes('class="tr-image tr-'+k+'" role="img" aria-label="'),k+' needs the right image and an accessible description')
// This small event target lets us store the actual capture-phase handlers and
// confirm that they never intercept another screen's keyboard controls.
const events={},actions=[]
let route=false,dialog=false
const document={
 addEventListener(k,f){events[k]=f},
 querySelector(selector){
  if(selector==='dialog[open]')return dialog?{}:null
  if(!route)return null
  if(selector==='.tr-tour')return {}
  const action=selector.match(/data-a="([^"]+)"/)?.[1]
  if(action)return {click:()=>actions.push(action)}
 }
}
const ctx=vm.createContext({document,requestAnimationFrame(){},G:{icon:k=>k,esc:x=>String(x).replaceAll('"','&quot;')}})
const tour=vm.runInContext(fs.readFileSync(path.join(root,'tour.js'),'utf8')+'\nTour',ctx)
const empty=Object.freeze({started:false}),live=Object.freeze({started:true,phase:'play',company:{}})
const keys=key=>events.keydown({key,preventDefault(){},stopImmediatePropagation(){}})
keys('ArrowRight')
route=true;dialog=true;keys('Escape')
assert.equal(actions.length,0)
dialog=false
keys('ArrowRight');keys('ArrowLeft');keys('Escape')
assert.deepEqual(actions.splice(0),['tour-next','tour-prev','tour-exit'])
const swipe=(x,y)=>{
 const target={closest:()=>true}
 events.touchstart({target,touches:[{clientX:100,clientY:100}]})
 events.touchend({target,changedTouches:[{clientX:x,clientY:y}]})
}
swipe(40,100);swipe(180,101);swipe(100,180)
assert.deepEqual(actions.splice(0),['tour-next','tour-prev'])
tour.open('"><bad>')
isPhoto(tour.view(null),'outside')
assert(!tour.select('tour-zoom','',empty))
assert(!tour.select('tour-scene','constructor',empty))
assert(!tour.select('tour-exit','',empty))
assert(tour.select('tour-prev','',empty))
isPhoto(tour.view(empty),'website')
for(const k of stops){
 tour.open(k)
 const shot=tour.view(empty)
 isPhoto(shot,k)
 assert(!shot.includes('tour-office')&&!shot.includes('tour-standup'))
 assert.doesNotMatch(shot,/<a\s|<iframe|https?:\/\//i)
 assert.equal(shot.includes('tour-cast'),k==='team')
 assert.equal((shot.match(/data-a="tour-scene"/g)||[]).length,5)
 assert.equal((shot.match(/aria-current="true"/g)||[]).length,1)
 const key=k==='team'?'cast':k==='office'?'standup':'office'
 assert(tour.view(live).includes('data-a="tour-'+key+'"'))
 for(const s of [{...live,quick:true},{...live,retry:true},{...live,phase:'done'}]){
  assert.doesNotMatch(tour.view(s),/data-a="tour-(?:office|standup)"/)
 }
 assert(tour.select('tour-detail','',empty))
 if(k==='team'){
  assert.match(shot,/Who’s who/)
  assert.match(tour.view(empty),/class="tr-tags"/)
  assert.match(tour.view(empty),/Javi, Daniel, Vanessa, Marcus, Cesarino, Joel/)
  assert.match(tour.view(empty),/Camila, Jules, <strong>Gianni \(you\)<\/strong>, Sofia, Christina, Alex/)
 }else assert.match(tour.view(empty),/<blockquote>.*<cite>/)
 keys('Escape')
 assert(tour.select('tour-full','',empty))
 isPhoto(tour.view(empty),k)
 assert.match(tour.view(empty),/tr-tour tr-full/)
 assert(!tour.select('tour-detail','',empty))
 keys('Escape')
 assert(tour.select('tour-zoom','',empty))
 assert.match(tour.view(empty),/tr-tour tr-full tr-zoom/)
 keys('ArrowRight');swipe(35,100);keys('Escape')
 assert.deepEqual(actions.splice(0),['tour-detail','tour-full','tour-zoom'])
 assert(tour.select('tour-next','',empty))
 assert.doesNotMatch(tour.view(empty),/tr-zoom/)
 isPhoto(tour.view(empty),stops[(stops.indexOf(k)+1)%stops.length])
}


// Use the game's own UI helpers and a running shift, with a frozen snapshot.
for(const k in storage)delete storage[k]
const game=start()
game.click('start')
const snapshot=JSON.stringify(state())
const liveApi=vm.runInContext('Tour',game.ctx)
const shift=Object.freeze(state())
for(const k of stops){
 liveApi.open(k)
 const guide=liveApi.view(shift)
 isPhoto(guide,k)
 assert.match(guide,/data-a="tour-exit"/)
 assert(liveApi.select('tour-detail','',shift))
 if(k==='team'){
  const html=liveApi.view({...shift,player:'</strong><script>bad</script>'})
  assert.doesNotMatch(html,/<script>/i)
  assert.match(html,/&lt;script&gt;/)
 }
 assert(liveApi.select('tour-full','',shift))
 assert(liveApi.select('tour-zoom','',shift))
 assert(liveApi.select('tour-prev','',shift))
}
assert.equal(JSON.stringify(shift),snapshot)
assert.equal(JSON.stringify(state()),snapshot)

// Source and packaged versions must wire the same visible controls.
for(const k in storage)delete storage[k]
let app=start()
function press(a,id){
 const ui=app.dialog.open?app.dialog.innerHTML:app.app.innerHTML
 const button=ui.split('<button').slice(1).map(s=>s.split('>')[0])
  .find(s=>s.includes('data-a="'+a+'"')&&(id===undefined||s.includes('data-id="'+id+'"'))&&!s.includes('disabled'))
 assert(button,'Missing enabled '+a+' '+(id||''))
 app.click(a,id??button.match(/data-id="([^"]+)"/)?.[1]??'')
}
press('tour')
isPhoto(app.app.innerHTML,'outside')
const before=storage['launchcity.local.l1.ai2']
for(const k of stops){
 press('tour-scene',k)
 isPhoto(app.app.innerHTML,k)
 press('tour-detail')
 press('tour-full')
 press('tour-zoom')
 assert.match(app.app.innerHTML,/tr-tour tr-full tr-zoom/)
 press('tour-zoom')
 press('tour-full')
}
press('tour-next')
isPhoto(app.app.innerHTML,'outside')
assert.equal(storage['launchcity.local.l1.ai2'],before)
press('tour-exit')
press('start')
const clock=state().min
const enter=()=>{
 press('nav','hub')
 press('tour','lobby')
 isPhoto(app.app.innerHTML,'lobby')
 assert.match(app.app.innerHTML,/tr-tour tr-guide/)
}
enter()
press('tour-scene','team')
press('tour-detail')
assert.match(app.app.innerHTML,/Standing · left to right/)
press('tour-cast')
assert.match(app.app.innerHTML,/Company map/)
press('cast-exit')
if(!app.app.innerHTML.includes('tr-tour tr-guide'))enter()
press('tour-scene','office')
press('tour-standup')
assert.equal(state().page,'standup')
enter()
press('tour-scene','lobby')
press('tour-office')
assert.equal(state().page,'office')
press('tour','office')
isPhoto(app.app.innerHTML,'office')
press('tour-exit')
assert.equal(state().page,'office')
assert.equal(state().min,clock)
console.log('Tour passed · 5 stops, ordered team key, full photo, zoom, keys, swipe, pre-shift safety and live navigation.')

