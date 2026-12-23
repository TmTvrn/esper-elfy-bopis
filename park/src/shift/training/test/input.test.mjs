import {test} from 'node:test'
import assert from 'node:assert/strict'
import {ACTIONS, canBind, keysFor, labelFor, padMark, rebind} from '../bindings.mjs'
import {padFamily, readPad, shape} from '../gamepad.mjs'
import {marksFont} from '../../wrist/pad-marks.mjs'
import {BUTTONS, DISC} from '../thumb-places.mjs'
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
test('marks are those of the pad in the hand', () => {
  const hand = {
    'Xbox 360 Controller (XInput STANDARD GAMEPAD)': ['A', 'LB', 'RB'],
    'DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)': ['✕', 'L1', 'R1'],
    'Pro Controller (STANDARD GAMEPAD Vendor: 057e Product: 2009)': ['B', 'L', 'R'],
    'Some Pad (Vendor: 1234)': ['◒', 'LB', 'RB'],
  }
  for (const [id, marks] of Object.entries(hand))
    assert.deepEqual(
      ['use', 'prev', 'next'].map(a => labelFor(a, 'pad', {}, padFamily(id))),
      marks,
      id,
    )
  assert.equal(padMark(99), '')
})
test('the key that pings also goes to the next page', () => {
  assert.equal(labelFor('next', 'keys'), 'Q')
  assert.equal(labelFor('next', 'keys', {ping: 'KeyT'}), 'T')
  assert.equal(labelFor('prev', 'keys') + labelFor('next', 'touch'), '')
})
test('the font of marks is a whole number of words and says how long its parts are', () => {
  const f = marksFont(),
    v = new DataView(f.buffer)
  assert.equal(v.getUint32(0), 0x10000)
  for (let i = 0; i < v.getUint16(4); i++) assert.ok(v.getUint32(12 + 16 * i + 8) + v.getUint32(12 + 16 * i + 12) <= f.length)
})
test('thumb buttons are 44 or more, 8 apart, and leave the upper corner to the cars', () => {
  for (const [a, , size, x, y] of BUTTONS) {
    const r = DISC[size] / 2
    assert.ok(DISC[size] >= 44)
    assert.ok(x - r >= 8 && y - r >= 8 && y + r <= 260, a)
    for (const [b, , other, x2, y2] of BUTTONS)
      if (b !== a) assert.ok(Math.hypot(x - x2, y - y2) - r - DISC[other] / 2 >= 7.9, `${a} and ${b}`)
  }
})
