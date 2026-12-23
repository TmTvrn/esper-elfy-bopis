// The plain half of the sound: which events speak, what the band plays, where a thing is heard, what is felt.
import assert from 'node:assert/strict'
import {test} from 'node:test'
import {cuesFor, musicFor, warnings} from '../day-cues.mjs'
import {place} from '../device.mjs'
import {createHaptics, FEEL} from '../haptics.mjs'
import {RECIPES} from '../recipes.mjs'
import {note} from '../scale.mjs'
import {composeBar, MOODS} from '../score.mjs'

test('every cue an event asks for exists', () => {
  const events = [
    {kind: 'phase'},
    {kind: 'clockIn'},
    {kind: 'offer'},
    {kind: 'flash'},
    {kind: 'taken'},
    {kind: 'picked', line: {got: 2}},
    {kind: 'scanned', right: true},
    {kind: 'scanned', right: false},
    {kind: 'empty'},
    {kind: 'soft', melt: 0.4},
    {kind: 'soft', melt: 1},
    {kind: 'packed'},
    {kind: 'staged'},
    {kind: 'nearby'},
    {kind: 'arrived'},
    {kind: 'runner', state: 'back'},
    {kind: 'sorry'},
    {kind: 'lost'},
    {kind: 'message', from: 'juno', text: 'Hi'},
    {kind: 'phase', id: 'rush'},
    {kind: 'play', cue: 'peg'},
    {kind: 'vehicle', id: 'cart'},
    {kind: 'tier', tier: 2},
    {kind: 'boost', power: 1},
    {kind: 'bell'},
    {kind: 'dropped', line: {size: 'L'}},
    {kind: 'damage', level: 1},
    {kind: 'message'},
    {kind: 'writeUp'},
    {kind: 'door', open: true},
    {kind: 'tube', state: 'sent'},
    {kind: 'ping'},
    {kind: 'spree', state: 'horn'},
    {kind: 'grab', value: 8},
    ...['person', 'shelf', 'display', 'prop', 'wall', 'cart'].flatMap(what =>
      ['brush', 'knock', 'crash'].map(force => ({kind: 'hit', force, contact: {what, speed: 8, x: 1, z: 2}})),
    ),
  ]
  for (const e of events) {
    const cues = cuesFor(e)
    assert.ok(cues.length, `nothing for ${e.kind}`)
    for (const [name] of cues) assert.equal(typeof RECIPES[name], 'function', `${e.kind} asks for ${name}`)
  }
  // the window is the guests' own to sound: they keep a hush before the face
  assert.deepEqual(cuesFor({kind: 'handed', mood: 0, wrong: []}), [])
  assert.deepEqual(cuesFor({kind: 'hit', force: 'brush', contact: {what: 'wall', speed: 0.3}}), [])
})

test('every cue from a break is heard', () => {
  const asked = 'coin drop peg wall star cup wind strain go sproing light gate lap grind buzz best finish stop barrel mud'
  for (const cue of asked.split(' ')) {
    const [[name]] = cuesFor({kind: 'play', cue})
    assert.equal(typeof RECIPES[name], 'function', `${cue} asks for ${name}`)
  }
})

test('a promise is warned about once', () => {
  const seen = new Set(),
    view = {orders: [{no: 3, state: 'carted', left: 28}]}
  assert.deepEqual(warnings(view, seen), ['runningOut'])
  assert.deepEqual(warnings(view, seen), [])
})

test('the music follows the day', () => {
  const at = (id, orders = []) => musicFor({phase: {id, name: id}, orders})
  assert.equal(at('morning')[0], 'morning')
  assert.equal(at('Afternoon')[0], 'midday')
  assert.equal(at('midday')[0], 'midday')
  assert.equal(at('break')[0], 'break')
  assert.equal(at('closing')[0], 'closing')
  assert.equal(at('rush', [{left: 10}, {left: 30}, {left: 50}, {left: 200}])[1].tension, 1)
  assert.equal(musicFor({phase: {}}, {spree: {state: 'go', left: 8}})[1].lift, true)
  assert.equal(musicFor({phase: {}}, {over: true})[0], 'office')
})

test('every mood writes the same bar twice, inside the bar and in the scale', () => {
  // D Lydian: the device and the band share it
  const allowed = new Set([0, 2, 4, 6, 7, 9, 11])
  for (const name of Object.keys(MOODS))
    for (let bar = 0; bar < 16; bar++) {
      const a = composeBar(name, bar, {tension: 1}),
        b = composeBar(name, bar, {tension: 1})
      assert.deepEqual(a, b)
      assert.ok(a.notes.length)
      for (const n of a.notes) {
        assert.ok(n.at >= 0 && n.at < 4.2, `${name} bar ${bar} beat ${n.at}`)
        if (!['shake', 'kick', 'tok'].includes(n.layer)) assert.ok(allowed.has(((n.s % 12) + 12) % 12), `${name} ${n.layer} plays ${n.s}`)
      }
    }
  assert.ok(composeBar('rush', 0, {tension: 1}).beat < composeBar('rush', 0).beat)
  assert.equal(note(5), note(0) * 2)
})

test('a thing is heard from its side and fades with distance', () => {
  const ear = {x: 0, z: 0, yaw: 0, l: '0'}
  assert.ok(place(ear, {x: 10, z: 0}).pan > 0.7)
  assert.ok(place(ear, {x: -10, z: 0}).pan < -0.7)
  assert.ok(place(ear, {x: 0, z: 5}).gain > place(ear, {x: 0, z: 20}).gain)
  assert.equal(place(ear, {x: 0, z: 60}).gain, 0)
  assert.ok(place(ear, {x: 0, z: 5, l: '1'}).gain < place(ear, {x: 0, z: 5, l: '0'}).gain)
})

test('vibration can be turned off', () => {
  let buzzed = 0
  const haptics = createHaptics({nav: {vibrate: () => buzzed++}})
  assert.ok(haptics.fire('crunch', 0))
  haptics.on = false
  assert.equal(haptics.fire('crunch', 0), false)
  assert.equal(buzzed, 1)
  for (const name of Object.keys(FEEL)) assert.ok(RECIPES[name], `${name} is felt but never heard`)
})
