// The page's own controls round the picture: the list of views, the tour buttons, the switches, dragging, the wheel and the walking keys.
import {ctx} from '../core/scene-context.mjs'
import {levels, shortcuts, artTour, bohTour} from './views/tours.mjs'
import {seats} from '../building/fittings/shared.mjs'
const $ = id => document.getElementById(id)

/** Writes a view's name, place and words under the picture. */
export function caption(name, place, words) {
  $('title').textContent = name
  $('tag').textContent = place
  $('key').textContent = words
}
export const placeName = level => (level === 'all' ? 'Whole site' : levels[level])

export function makeViewControls({canvas, cam, views, view, lighting, changed}) {
  const {options} = lighting,
    keys = {},
    active = (id, on) => $(id).classList.toggle('active', on)
  function choose(id) {
    if (id === 'bayGolden') lighting.setHour(19.3)
    $('sit').hidden = !['roomDining', 'roomKitchen'].includes(id)
    $('sit').textContent = 'Sit'
    if (!views[id]) id = 'Devoura'
    view.choose(id)
    const [name, level, , , , words] = views[id]
    caption(name, view.cut ? 'Deck plan' : placeName(level), words)
    $('goto').value = id
    for (const el of document.querySelectorAll('[data-id]')) el.classList.toggle('active', el.dataset.id === id)
  }
  const button = (text, title, onclick) => Object.assign(document.createElement('button'), {textContent: text, title, onclick})

  for (const [id, [name]] of Object.entries(views)) $('goto').add(new Option(name, id))
  for (const id of Object.keys(views)) {
    if (
      (id.startsWith('room') && !shortcuts[id]) ||
      id.startsWith('boh') ||
      id.startsWith('art') ||
      ['TREE', 'Arrival', 'Clock'].includes(id)
    )
      continue
    const b = document.createElement('button')
    b.textContent = shortcuts[id] || (id.startsWith('deck') ? levels[id.slice(4)] : id)
    b.dataset.id = id
    b.onclick = () => choose(id)
    $(id.startsWith('deck') ? 'decks' : 'tours').append(b)
  }
  let stop = -1
  $('tours').append(
    button('Back of house ▸', 'Step through the crew campus, dock, basin and Underway', () => {
      stop = (stop + 1) % bohTour.length
      choose(bohTour[stop])
    }),
  )
  // The arrows step on from the view that is showing, if it is on the tour.
  const artStep = d => {
    const i = artTour.indexOf(view.selected),
      n = artTour.length
    choose(artTour[i < 0 ? (d > 0 ? 0 : n - 1) : (i + d + n) % n])
  }
  $('tours').append(
    button('◂', 'Previous Art Room view', () => artStep(-1)),
    button('Art Room ▸', 'Step through every new Art Room display in walking order', () => artStep(1)),
  )

  function sit() {
    if (view.seated) {
      const {pos, yaw, tilt} = view.seated
      choose(view.selected)
      cam.position.copy(pos)
      view.aim(yaw, tilt)
      return
    }
    const area = view.selected === 'roomKitchen' ? 'CAFE' : 'DIN',
      distance = q => Math.hypot(q.x - cam.position.x, q.z + cam.position.z)
    view.sit(seats.filter(q => q.area === area && !q.occupied).sort((a, b) => distance(a) - distance(b))[0])
    $('sit').textContent = 'Stand up'
    $('tag').textContent = 'Loop   /   Seated'
    $('key').textContent = 'Drag to look around. Stand up to return to the aisle.'
  }
  $('sit').onclick = sit
  $('goto').onchange = e => choose(e.target.value)
  $('eye').onclick = () => {
    view.atCart = !view.atCart
    choose(view.selected)
    lighting.light()
  }
  $('doors').onclick = () => {
    const open = (options.openDoors = !options.openDoors)
    active('doors', open)
    ctx.groups.doorsG.visible = !open && (!view.cut || view.deck === 'G')
    changed()
  }
  $('people').onclick = () => {
    options.hidePeople = !options.hidePeople
    active('people', options.hidePeople)
    choose(view.selected)
  }
  $('plain').onclick = () => {
    options.plain = !options.plain
    active('plain', options.plain)
    lighting.show()
    changed()
  }
  for (const id of ['gray', 'night', 'shafts'])
    $(id).onclick = () => {
      options[id] = !options[id]
      lighting.light()
    }
  $('reset').onclick = () => {
    view.atCart = false
    for (const id of ['plain', 'doors', 'people']) active(id, false)
    lighting.reset()
    choose(view.selected)
  }

  canvas.onpointerdown = e => canvas.setPointerCapture(e.pointerId)
  canvas.onpointermove = e => {
    if (canvas.hasPointerCapture(e.pointerId)) view.drag(e.movementX, e.movementY)
  }
  canvas.onwheel = e => view.zoom(e.deltaY)
  window.onkeydown = e => {
    keys[e.code] = true
    if (e.code === 'KeyH') document.body.classList.toggle('clean')
  }
  window.onkeyup = e => (keys[e.code] = false)
  window.onblur = () => {
    for (const k in keys) delete keys[k]
  }
  window.onhashchange = () => choose(location.hash.slice(1))
  const axis = (plus, minus) => +!!keys[plus] - +!!keys[minus]
  return {
    choose,
    /** The switches that follow the light, so they are right when the hour turned them. */
    refresh() {
      $('shafts').setAttribute('aria-pressed', String(options.shafts))
      for (const id of ['night', 'gray', 'shafts']) active(id, options[id])
      active('eye', view.atCart)
    },
    /** Moves the camera by the keys held down for `seconds`. */
    walk(seconds) {
      const speed = seconds * (keys.ShiftLeft ? 9 : 3),
        f = axis('KeyW', 'KeyS'),
        r = axis('KeyD', 'KeyA'),
        h = axis('KeyE', 'KeyQ')
      if (!view.seated && (f || r || h)) view.move(f * speed, r * speed, h * speed)
    },
  }
}
