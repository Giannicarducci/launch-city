// Case Studio is temporarily unavailable. Existing drafts must survive real career saves.
const assert = require('node:assert/strict')
const {start, storage, state} = require('./harness.cjs')
const key = 'launchcity.local.l1.ai2'
let game = start()

function check(label, expected, modal = false) {
  const {app, dialog} = game
  assert.equal(dialog.open, modal, label + ' dialog state')
  const visible = modal ? dialog.innerHTML : app.innerHTML
  assert.ok(expected.test(visible), label + ' did not open')
  const content = app.innerHTML + (modal ? visible : '')
  assert.ok(!/\bcase\s+studio\b|data-a=["']studio(?:-|["'])|data-studio|nostudio-sentinel/i.test(content),
    label + ' exposes Case Studio')
}
function panel(action, expected) {
  game.click(action)
  check(action, expected, true)
  game.click('dismiss')
}
function staleActions(expected) {
  for (const action of ['studio', 'studio-open', 'studio-back']) {
    game.click(action, action === 'studio-open' ? 'old-draft' : '')
    check('stale ' + action, expected)
  }
}

check('title', /Start career/)
assert.equal(typeof game.ctx.Studio, 'undefined')
panel('settings', /Settings/)
staleActions(/Start career/)
game.click('mix-start')
check('field assignment', /LEVEL 01/i)
panel('settings', /Settings/)
panel('career-profile', /Career record/)
panel('story-help', /Rae Morgan/)

// Simulate upgrading a guest save from the last build that offered Studio.
const legacy = {route:'browse', custom:[{id:'old-draft', title:'nostudio-sentinel'}],
  runs:[{id:'old-draft', score:78}], tab:'all', page:0}
storage[key] = JSON.stringify({...state(), studio:legacy})
game = start()
check('returning title', /Continue/)
game.click('start')
check('resumed career', /LEVEL 01/i)
staleActions(/LEVEL 01/i)
game.click('story-read', '0')
assert.ok(state().story.read.includes(0), 'career did not save after opening evidence')
assert.deepEqual(state().studio, legacy)

const saved = storage[key]
game = start()
panel('cp-map', /Career map/)
game.click('cp-map')
game.click('cp-practice', '2')
check('Level 2 practice', /Practice.*Product Manager/is)
panel('cp-help', /Rae Morgan/)
game.click('cp-leave')
check('return from practice', /Continue/)
assert.equal(storage[key], saved, 'practice overwrote the guest career')
game.click('start')
assert.deepEqual(state().studio, legacy)
assert.ok(state().story.read.includes(0))

// The original checkout case has its own settings and coaching menus.
for (const k of Object.keys(storage)) delete storage[k]
game = start()
game.click('start')
game.click('nav', 'hub')
check('checkout hub', /Afterglow HQ/)
panel('settings', /Settings/)
panel('career-profile', /Career record/)
panel('coach', /Rae Morgan/)
staleActions(/Afterglow HQ/)
console.log('PASS · Case Studio hidden, legacy data preserved, Level 2 practice isolated')
