// Your room: what you have won and been given stands on the shelves. Look closer, or move things about.
import * as T from 'three'
import {createSet, solid} from './stage-set.mjs'
import {buildRoom, slotAt, slotSize, untidy, SLOTS, HONOR, COLS} from './room-set.mjs'
import {CSS} from './screen-style.mjs'
import {createSurface, pane, button, make, nothing, icon, addCss, createFocus, voice} from '../../wrist/kit.mjs'
import {buildGift} from '../../guests/gift-models.mjs'
import {moveThing, unpackGifts} from '../record.mjs'
import {facing, hangPrints} from '../../../merchandise/studio-prints.mjs'

// The two middle shelves fill first, then the others, scattered the way things get put down.
const ORDER = [[1, 2], [0, 3]].flatMap(rows =>
  Array.from({length: COLS * 4}, (_, i) => (i * 7) % (COLS * 4)).map(k => rows[k >= COLS * 2 ? 1 : 0] * COLS * 2 + (k % (COLS * 2))),
)
const worth = q => (q.special ? 1000 : 0) + (q.value || 30)

/** save: the day's save. back(): leaves the room. Returns {close(), set, look(id), select(slot)}. */
export function openRoom(kit, {save, back}) {
  const record = unpackGifts(save),
    set = createSet(kit, {sky: '#3a2038', fov: 48, packs: 60}),
    {scene, mesh, sprites, camera} = set
  buildRoom(set, {best: record.runs[0]?.score})

  // ---- the things ----
  // The best thing you have takes the place of honor, unless you have put something there yourself.
  const honored = record.room.find(q => q.slot === HONOR),
    best = [...record.room].sort((a, b) => worth(b) - worth(a))[0]
  if (best && !honored?.chosen && best !== honored) {
    if (honored) honored.slot = best.slot
    best.slot = HONOR
  }
  const free = ORDER.filter(n => !record.room.some(q => q.slot === n))
  for (const item of record.room) if (item.slot == null || item.slot >= SLOTS) item.slot = free.shift()
  save.set('spree', record)

  const things = record.room
    .filter(q => q.slot != null)
    .map(item => {
      const t = {item, turn: untidy(item.slot, 3) * 0.42, spin: 0, lift: 0}
      if (item.kind === 'gift') {
        t.object = buildGift(item.key)
        // it came in a box, and the box stands behind it
        hangPrints(t.object, item.key, [{key: 'gift_' + item.key, w: 0.176, h: 0.22, deep: 0.03, on: facing([-0.05, 0.11, 0.085], [0, -1])}])
        t.height = 0.2
        scene.add(t.object)
      } else {
        t.handle = set.packs.add(item.key)
        if (!t.handle) return null
        fit(t)
      }
      if (item.special === 'golden') {
        t.glow = sprites.make('gold', 0.55)
        scene.add(t.glow)
      }
      return t
    })
    .filter(Boolean)
  function fit(t) {
    const s = t.handle.size,
      roomy = t.item.slot === HONOR ? 1.5 : 1
    t.scale = Math.min(1.35 * roomy, (slotSize.w * 0.9 * roomy) / s.x, (slotSize.h * 0.84 * roomy) / s.y, (0.28 * roomy) / s.z)
    t.height = s.y * t.scale
  }
  const at = slot => things.find(t => t.item.slot === slot)

  const marker = mesh(
    new T.TorusGeometry(0.15, 0.012, 8, 36).rotateX(Math.PI / 2),
    new T.MeshBasicMaterial({color: '#7ff3ff', toneMapped: false}),
  )
  marker.visible = false

  // ---- the screen over it ----
  const root = createSurface({cls: 'dw-screen spc', hour: 19.5})
  addCss('spc-css', CSS) // after the kit's own rules, which it adds to
  const title = pane(
      [make('h2', '', 'Your room'), things.length > 0 && make('div', 'dw-dim', `${things.length} thing${things.length === 1 ? '' : 's'} on the shelves`)],
      'spc-title',
    ),
    words = make('div', 'words'),
    buttons = make('div', 'do'), // both are cleared and refilled; the pane around them keeps its glass
    leave = button({label: 'Back', key: kit.touch ? '' : 'Esc', cls: 'spc-back', press: () => (mode === 'browse' ? back() : enter('browse'))}),
    empty =
      !things.length &&
      pane(
        nothing({art: {html: icon('gift')}, title: 'Nothing here yet', line: 'Win something on Friday, or be nice to a guest.'}),
        'spc-empty',
      ),
    capped = key => (kit.touch ? '' : key)
  root.append(make('div', 'spc-frame spc-room', [title, empty || pane([words, buttons], 'spc-card'), leave]))
  let chosen = at(HONOR) || at(ORDER.find(n => at(n))) || null,
    cursor = chosen?.item.slot ?? HONOR,
    mode = 'browse', // 'browse', 'close', 'move'
    drag = null,
    pan = 0,
    hint = 0

  function show() {
    if (empty) return
    words.textContent = ''
    buttons.textContent = ''
    const item = chosen?.item
    if (mode === 'move') words.append(make('b', '', `Moving: ${item.name}`), make('p', 'dw-dim', 'Pick a new place for it.'))
    else if (item) {
      words.append(
        make('b', '', item.times > 1 ? `${item.name}  \u00d7${item.times}` : item.name),
        make(
          'p',
          '',
          item.kind === 'gift'
            ? `A gift. ${item.story}`
            : `${item.special === 'golden' ? 'The golden pack. ' : item.special === 'giant' ? 'The giant one. ' : ''}Worth ${item.value}, from ${item.where}.`,
        ),
        make('p', 'dw-dim', item.when),
      )
    } else words.append(make('p', 'dw-dim', 'An empty place.'))
    if (mode === 'close') buttons.append(button({label: 'Put it back', key: capped('E'), tone: 'action', press: () => enter('browse')}))
    else if (mode === 'move') buttons.append(button({label: 'Put it here', key: capped('E'), tone: 'action', press: () => select(cursor)}))
    else if (item)
      buttons.append(
        button({label: 'Look closer', key: capped('E'), tone: 'action', press: () => enter('close')}),
        button({label: 'Move it', key: capped('M'), press: () => enter('move')}),
      )
  }
  function enter(next) {
    if (next !== 'browse' && !chosen) return
    mode = next
    voice(next === 'browse' ? 'close' : 'open')
    if (mode === 'close') chosen.spin = 0
    show()
  }
  function select(slot) {
    cursor = slot
    if (mode === 'move') {
      const from = chosen.item.slot,
        other = at(slot)
      moveThing(save, chosen.item.id, slot)
      chosen.item.slot = slot
      if (other && other !== chosen) other.item.slot = from
      // bigger on the pedestal, ordinary size on a shelf
      for (const t of [chosen, other]) if (t?.handle) fit(t)
      chosen.lift = 1
      if (other) other.lift = 1
      voice('confirm')
      mode = 'browse'
    } else {
      chosen = at(slot) || null
      if (chosen) chosen.lift = 0.6
      voice('tick', {at: (slot % 12) / 11})
    }
    show()
  }
  /** The place one press away. The honor sits between the two units, level with the middle shelves. */
  function beside(n, step) {
    const across = Math.abs(step) === 1
    if (n === HONOR) return across ? 12 + (step < 0 ? 5 : 6) : n
    const col = n % 12,
      row = Math.floor(n / 12)
    if (across && (row === 1 || row === 2) && col === (step > 0 ? 5 : 6)) return HONOR
    return across ? row * 12 + Math.max(0, Math.min(11, col + step)) : Math.max(0, Math.min(3, row + step / 12)) * 12 + col
  }
  const keys = e => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      const step = {ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1, ArrowUp: -12, KeyW: -12, ArrowDown: 12, KeyS: 12}[e.code]
      if (step && mode !== 'close') select(beside(cursor, step))
      else if (step) chosen.spin += step > 0 ? 0.5 : -0.5
      else if (/^(KeyE|Enter|Space)$/.test(e.code)) mode === 'move' ? select(cursor) : enter(mode === 'close' ? 'browse' : 'close')
      else if (e.code === 'KeyM' && mode === 'browse') enter('move')
      else if (e.code === 'Escape') mode === 'browse' ? back() : enter('browse')
      else return
      e.preventDefault()
      e.stopImmediatePropagation()
    },
    ray = new T.Raycaster(),
    pointer = new T.Vector2(),
    plane = new T.Plane(new T.Vector3(0, 0, 1), -slotAt(0).z),
    hit = new T.Vector3()
  /** The shelf place under the pointer, or -1. */
  function under(e) {
    pointer.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2)
    ray.setFromCamera(pointer, camera)
    if (!ray.ray.intersectPlane(plane, hit)) return -1
    for (let n = 0; n < SLOTS; n++) {
      const p = slotAt(n)
      if (Math.abs(hit.x - p.x) < slotSize.w / 2 && hit.y > p.y - 0.03 && hit.y < p.y + slotSize.h - 0.06) return n
    }
    return -1
  }
  const down = e => {
      if (!e.target.closest('button,.dw-pane')) drag = {x: e.clientX, at: e.clientX, far: 0}
    },
    move = e => {
      if (!drag) return
      drag.far = Math.max(drag.far, Math.abs(e.clientX - drag.x))
      if (mode === 'close') chosen.spin += (e.clientX - drag.at) * 0.012
      else if (camera.aspect < 1.3) pan = Math.max(-1.6, Math.min(1.6, pan - (e.clientX - drag.at) * 0.006))
      drag.at = e.clientX
    },
    up = e => {
      if (drag && drag.far < 8 && mode !== 'close') {
        const n = under(e)
        if (n >= 0) {
          const again = mode === 'browse' && n === chosen?.item.slot
          select(n)
          if (again) enter('close')
        }
      }
      drag = null
    }
  addEventListener('keydown', keys, true)
  root.addEventListener('pointerdown', down)
  root.addEventListener('pointermove', move)
  addEventListener('pointerup', up)
  const focus = createFocus(root, {keys: false})
  show()

  // ---- every picture ----
  const eye = new T.Vector3(0, 1.45, 2.3),
    look = new T.Vector3(0, 1.15, -1.9),
    wantEye = new T.Vector3(),
    wantLook = new T.Vector3(),
    v = new T.Vector3(),
    q = new T.Quaternion(),
    up3 = new T.Vector3(0, 1, 0)
  let first = true
  set.run((t, dt) => {
    const k = kit.still || first ? 1 : 1 - Math.exp(-dt * 7),
      narrow = camera.aspect < 1.3
    first = false
    if (mode === 'close') {
      slotAt(chosen.item.slot, wantLook)
      wantLook.y += chosen.height / 2
      wantLook.z += 0.55
      wantEye.copy(wantLook).add(v.set(0, 0.1, Math.max(0.75, chosen.height * 2.6)))
      wantLook.y -= chosen.height * 0.12
    } else {
      const sway = kit.still ? 0 : Math.sin(t * 0.25) * 0.08
      wantEye.set((narrow ? pan : 0) + sway, 1.45, 2.35)
      wantLook.set((narrow ? pan : 0) + sway * 0.4, 1.1, -1.9)
    }
    camera.position.copy(eye.lerp(wantEye, k))
    camera.lookAt(look.lerp(wantLook, k))
    for (const th of things) {
      slotAt(th.item.slot, v)
      th.lift = Math.max(0, th.lift - dt * 3)
      v.y += Math.sin(th.lift * Math.PI) * 0.07
      let turn = th.turn
      if (mode === 'close' && th === chosen) {
        v.z += 0.55
        turn = th.spin + (kit.still ? 0 : Math.sin(t * 0.6) * 0.35)
      }
      if (mode === 'move' && th === chosen) v.y += 0.06 + (kit.still ? 0 : Math.sin(t * 5) * 0.015)
      if (th.now) v.lerpVectors(th.now, v, kit.still ? 1 : 1 - Math.exp(-dt * 10))
      th.now = (th.now || new T.Vector3()).copy(v)
      q.setFromAxisAngle(up3, turn)
      if (th.handle) th.handle.set(v, q, th.scale)
      else {
        th.object.position.copy(v)
        th.object.quaternion.copy(q)
      }
      th.glow?.position.set(v.x, v.y + th.height / 2, v.z - 0.1)
    }
    slotAt(cursor, v)
    marker.visible = mode !== 'close' && things.length > 0
    marker.position.set(v.x, v.y + 0.012, v.z)
    marker.scale.setScalar(1 + (kit.still ? 0 : Math.sin(t * 4) * 0.05))
  })

  return {
    set,
    select,
    look: () => enter('close'),
    close() {
      removeEventListener('keydown', keys, true)
      removeEventListener('pointerup', up)
      focus.end()
      root.dw.end()
      for (const t of things) t.object?.removeFromParent() // gift models share their shapes: not ours to free
      set.dispose()
    },
  }
}
