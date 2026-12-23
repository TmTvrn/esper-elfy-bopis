import {test} from 'node:test'
import assert from 'node:assert/strict'
import {ACTIONS, canBind, keysFor, labelFor, rebind} from '../bindings.mjs'
import {readPad, shape} from '../gamepad.mjs'
import {SETTINGS, fit, loadSettings, readSettings, saveSettings} from '../settings.mjs'

test('no key, mouse button or pad button does two things', () => {
  for (const kind of ['keys', 'mouse', 'pad']) {
    const all = Object.values(ACTIONS).flatMap(a => a[kind] || [])
    assert.equal(new Set(all).size, all.length, kind)
  }
})
test('prompts name the key or button of the device', () => {
  assert.equal(labelFor('use', 'keys'), 'E')
  assert.equal(labelFor('use', 'pad'), 'A')
  assert.equal(labelFor('use', 'touch'), 'Use')
  assert.equal(labelFor('drift', 'pad'), 'RB')
  assert.equal(labelFor('run', 'pad'), 'RT')
  assert.equal(labelFor('move', 'keys'), 'W A S D')
})
test('a new key trades places with whoever had it', () => {
  const own = rebind({}, 'scan', 'KeyE')
  assert.equal(labelFor('scan', 'keys', own), 'E')
  assert.equal(labelFor('use', 'keys', own), 'F')
  const keys = Object.values(keysFor(own)).flat()
  assert.equal(new Set(keys).size, keys.length)
  assert.ok(!canBind('pause', 'KeyK') && !canBind('use', 'Escape') && canBind('use', 'KeyK'))
})
test('a stick rests in its dead zone and reaches full at the rim', () => {
  assert.equal(shape(0.1, 0.05).r, 0)
  assert.equal(shape(1, 0).x, 1)
  const d = shape(0.8, 0.8)
  assert.ok(Math.abs(Math.hypot(d.x, d.y) - 1) < 1e-9, 'a corner is no faster')
  assert.ok(shape(0.5, 0).x < 0.5, 'finer near the middle')
})
test('a pad says what has just gone down', () => {
  const button = value => ({value, pressed: value > 0.5}),
    pad = {axes: [0, 0, 0, 0], buttons: Array.from({length: 17}, (_, i) => button(i === 0 ? 1 : i === 7 ? 0.5 : 0))}
  const first = readPad(pad)
  assert.ok(first.down[0] && first.gas > 0.4 && first.used)
  assert.ok(!readPad(pad, first).down[0])
})
test('settings stay inside their limits and survive saving', () => {
  assert.equal(fit('fov', 400), 95)
  assert.equal(fit('pace', 'fast'), 1)
  assert.equal(fit('motion', 'wild'), 'full')
  for (const [id, s] of Object.entries(SETTINGS)) assert.equal(fit(id, s.first), s.first, id)
  const box = new Map(),
    store = {getItem: k => box.get(k) ?? null, setItem: (k, v) => box.set(k, v)}
  saveSettings({...readSettings(), relaxed: true, keys: {use: 'KeyK'}}, store)
  const back = loadSettings(store)
  assert.ok(back.relaxed)
  assert.equal(back.keys.use, 'KeyK')
  assert.equal(loadSettings({getItem: () => '{broken'}).fov, 68)
})
