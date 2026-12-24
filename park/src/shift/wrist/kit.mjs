// The pieces every screen of the device is made of. Each function returns an element; what it can do hangs on `element.dw`.
// Start with openScreen() or createSurface(), put pieces in, and focus, sound and the hour of the day come along.
import {LANDS} from '../../core/lands.mjs'
import {emblem} from '../../style/signs/pictograms.mjs'
import '../../style/lettering.mjs'
import {escapeHtml} from '../../guest/html.mjs'
import {parkHour} from '../../core/park-hour.mjs'
import {glassAt} from './tokens.mjs'
import {kitCss} from './style.mjs'
import {dress, skinOf, svg} from './skin.mjs'
import {hush, calm} from './motion.mjs'
import {shapePath} from './shapes.mjs'
import {createFocus} from './focus.mjs'
import {voice} from './voice.mjs'
import {icon, toteMark} from './icons.mjs'
import {toyPicture} from './toy-pictures.mjs'
import {padInHand} from './pad-hand.mjs'
import {padMark} from '../training/bindings.mjs'
import './pad-marks.mjs'

export {dress, skinOf} from './skin.mjs'
export {icon, iconNames, toteMark} from './icons.mjs'
export {voice, giveVoice} from './voice.mjs'
export {createFocus, topFocus, nextKey} from './focus.mjs'
export {createFace} from './face.mjs'
export {TOTE, ACCENT, MOTION, STAGGER} from './tokens.mjs'
export {Spring, everyFrame, calm} from './motion.mjs'
export {place} from './places.mjs'

/** Any element: make('div', 'class', 'words' | node | [nodes]). Strings are text, never HTML; use {html: '...'} for your own markup. */
export function make(tag, cls = '', inside) {
  const e = document.createElement(tag)
  if (cls) e.className = cls
  fill(e, inside)
  return e
}
export function fill(e, inside) {
  for (const x of [inside].flat(3))
    if (x == null || x === false) continue
    else if (x.html != null) e.insertAdjacentHTML('beforeend', x.html)
    else e.append(x)
  return e
}
/** The little round face of somebody who speaks: their picture, or the first letter of their name. */
export const whoFace = (name, picture) => {
  const e = make('span', 'dw-who')
  if (picture) e.append(Object.assign(new Image(), {src: picture, alt: ''}))
  else e.textContent = name[0].toUpperCase()
  return e
}
export const addCss = (id, css) => {
  if (document.getElementById(id)) return
  const s = make('style')
  s.id = id
  s.textContent = css
  document.head.append(s)
}

// ---- the ground everything lies on ----
const surfaces = new Set()
let settings = {}
/** What the player has chosen: {textSize: 1|1.2|1.4, contrast: true, motion: 'none'}. Every open surface follows. */
export function suit(chosen = {}) {
  settings = chosen
  hush(chosen.motion === 'none')
  for (const s of surfaces) s.dw.light()
}
const asksContrast = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-contrast: more)').matches
/** An empty layer with the kit's look. hour: a fixed hour, or leave it out to follow the park. */
export function createSurface({cls = '', host = document.body, hour} = {}) {
  addCss('dw-css', kitCss())
  const e = make('div', 'dew ' + cls)
  let was = ''
  e.dw = {
    /** Takes the glass of an hour; without one, the hour of the park. */
    light(h = hour ?? parkHour() ?? 12) {
      const g = glassAt(h),
        strong = !!settings.contrast || asksContrast(),
        key = JSON.stringify([g, settings.textSize, strong, settings.motion])
      if (key === was) return
      was = key
      const v = {
        '--a': g.a,
        '--b': g.b,
        '--c': strong ? g.b : g.c,
        '--ink': g.ink,
        '--dim': strong ? g.ink : g.dim,
        '--rim-a': g.rimA,
        '--rim-b': g.rimB,
        '--deep': g.deep,
        '--well': g.well,
      }
      for (const k in v) e.style.setProperty(k, v[k])
      e.style.setProperty('--size', settings.textSize || 1)
      e.classList.toggle('dw-night', g.night)
      e.classList.toggle('dw-strong', strong)
      e.classList.toggle('dw-still', settings.motion === 'none')
    },
    end() {
      surfaces.delete(e)
      e.remove()
    },
  }
  e.dw.light()
  surfaces.add(e)
  host?.append(e)
  return e
}
/** A whole screen with focus. back(): Escape or B. Returns {el, focus, close()}. */
export function openScreen({cls = '', back, first, hour, keys, inside} = {}) {
  const el = createSurface({cls: 'dw-screen ' + cls, hour})
  fill(el, inside)
  const focus = createFocus(el, {back, first: first ?? el.querySelector('.action,button'), keys})
  voice('open')
  return {
    el,
    focus,
    close() {
      focus.end()
      el.dw.end()
      voice('close')
    },
  }
}

// ---- pieces ----
/** A piece of glass. shape: a name in shapes.mjs. lift: 1 lies on a page, 2 floats over the park, 3 is raised over everything. */
export function pod(inside, {shape = 'pod', cls = 'dw-pod', tag = 'div', flat, lift} = {}) {
  const e = make(tag, cls, inside)
  dress(e, {shape, flat, lift})
  return e
}
export const pane = (inside, cls = '') => pod(inside, {shape: 'pane', cls: 'dw-pane ' + cls, lift: 3})
/** Under a finger the glass is squeezed: its corners tighten, and it flows back when it is let go. */
function pressable(e) {
  const skin = skinOf(e)
  let rest = null
  e.dwPress = on => {
    if (on && !rest) {
      rest = skin.name
      skin.morph('pressed')
    } else if (!on && rest) {
      if (skin.name === 'pressed') skin.morph(rest, 'pop')
      rest = null
    }
  }
  e.addEventListener('pointerdown', () => e.disabled || e.dwPress(true))
  for (const n of ['pointerup', 'pointerleave', 'pointercancel']) e.addEventListener(n, () => e.dwPress(false))
}
/** key: the letter on a small cap. tone: 'action' (one on a screen, the first), 'plain', 'quiet' or 'danger'. big or small. */
export function button({label, icon: i, key, tone = 'plain', big, small, press, sound = 'confirm', cls = '', shape = 'pod'}) {
  const e = make('button', `dw-button ${tone} ${big ? 'big' : small ? 'small' : ''} ${cls}`, [
    i && {html: icon(i)},
    label && make('span', '', label),
    key && make('span', 'dw-key', key),
  ])
  e.type = 'button'
  dress(e, {shape})
  pressable(e)
  e.addEventListener('click', ev => {
    voice(sound)
    press?.(ev)
  })
  return e
}
/** A line in a list. Give `press` and it becomes a button. end: words at its right edge. */
export function row({icon: i, art, title, text, end, press, quiet, cls = ''}) {
  const e = pod(
    [
      art,
      i && {html: icon(i)},
      make('div', 'grow', [title && make('b', '', title), text && make('div', 'dw-dim', text)]),
      end != null && make('div', 'end', end),
    ],
    {shape: 'slab', cls: `dw-row ${quiet ? 'quiet' : ''} ${cls}`, tag: press ? 'button' : 'div', flat: true},
  )
  if (press) {
    pressable(e)
    e.addEventListener('click', ev => {
      voice('confirm')
      press(ev)
    })
  }
  return e
}
export const list = (rows, cls = '') =>
  make(
    'div',
    'dw-list dw-arrive ' + cls,
    rows.map((r, i) => (r.style.setProperty('--i', i), r)),
  )

/** Two pools joined by a skin of water; the drop runs from one to the other. */
export function toggle({label, text, value = false, change}) {
  const e = make('button', 'dw-toggle', [
    make('div', 'grow', [make('b', '', label), text && make('div', 'dw-dim', text)]),
    make('span', 'said'),
    make('div', 'pool'),
  ])
  e.type = 'button'
  e.setAttribute('role', 'switch')
  dress(e, {shape: 'slab', flat: true})
  pressable(e)
  e.lastChild.innerHTML = `<svg viewBox="0 0 58 30" width="100%" height="100%" overflow="visible"><path class="bed" d="${shapePath(58, 30, 'bean')}"/><g class="bead"><circle class="ball" cx="15" cy="15" r="11"/><path d="M8 13a7.5 7.5 0 0 1 6-6" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle class="heart" cx="15" cy="15" r="4.5"/><path class="tick" d="M10.5 15.5l3.2 3.2 6-7"/></g></svg>`
  const said = e.querySelector('.said')
  const show = () => {
    e.setAttribute('aria-checked', value)
    said.textContent = value ? 'On' : 'Off'
  }
  e.dw = {
    get value() {
      return value
    },
    set(v) {
      value = v
      show()
    },
  }
  e.addEventListener('click', () => {
    e.dw.set(!value)
    voice('toggle', {on: value})
    change?.(value)
  })
  show()
  return e
}
/** Arrows and drag move it. show(value): the words at its end. text: what it does. ends: ['Slower', 'Faster']. usual: the value most people want, which gets a mark. */
export function slider({
  label,
  text,
  ends,
  usual,
  value = 0,
  min = 0,
  max = 1,
  step = (max - min) / 10,
  show = v => Math.round((100 * (v - min)) / (max - min)) + '%',
  change,
}) {
  const words = make('div', 'value'),
    bead = make('div', 'bead'),
    fillBar = make('i'),
    track = make('div', 'track', [usual != null && make('i', 'usual'), make('div', 'dw-tube', fillBar), bead]),
    e = make('div', 'dw-slider', [make('b', '', label), words, text && make('div', 'dw-dim', text), track, ends && make('div', 'ends', ends.map(w => make('span', '', w)))])
  if (usual != null) e.style.setProperty('--usual', (usual - min) / (max - min))
  dress(e, {shape: 'slab', flat: true})
  dress(bead, {shape: 'bead'})
  Object.assign(e, {tabIndex: 0})
  for (const [k, v] of Object.entries({'data-focus': '', role: 'slider', 'aria-label': label, 'aria-valuemin': min, 'aria-valuemax': max}))
    e.setAttribute(k, v)
  const set = (v, tell) => {
    v = Math.min(max, Math.max(min, Math.round((v - min) / step) * step + min))
    if (tell && v === value) return
    value = v
    e.style.setProperty('--p', (value - min) / (max - min))
    words.textContent = show(value)
    e.setAttribute('aria-valuenow', value)
    if (tell) {
      voice('tick', {at: (value - min) / (max - min)})
      change?.(value)
    }
  }
  const drag = ev => {
    const r = track.getBoundingClientRect()
    set(min + ((ev.clientX - r.x) / r.width) * (max - min), true)
  }
  e.addEventListener('pointerdown', ev => {
    e.setPointerCapture(ev.pointerId)
    drag(ev)
  })
  e.addEventListener('pointermove', ev => e.hasPointerCapture(ev.pointerId) && drag(ev))
  e.dwStep = d => set(value + d * step, true)
  e.dw = {
    get value() {
      return value
    },
    set,
  }
  set(value)
  return e
}
const DROP = 'M8 1.6C10.4 5 13 7.6 13 10.4a5 5 0 0 1-10 0C3 7.6 5.6 5 8 1.6Z'
/** The drop that fills on whatever is chosen: put it first in anything that can wear `dw-chosen`. */
export const drop = () => ({html: `<svg class="dw-drop" viewBox="0 0 16 16" aria-hidden="true"><path class="cup" d="${DROP}"/><path class="fill" d="${DROP}"/></svg>`})
/** One to choose from a few, each with a drop that fills when it is chosen. choices: [[value, words]]; change(value). */
export function pick({label, text, value, choices, change}) {
  const set = choices.map(([v, words]) => {
      const b = button({
        label: words,
        small: true,
        sound: 'toggle',
        cls: 'choice',
        press: () => {
          if (v === value) return
          show(v)
          change?.(v)
        },
      })
      b.querySelector('span').insertAdjacentHTML('beforebegin', drop().html)
      b.setAttribute('role', 'radio')
      return b
    }),
    show = v => {
      value = v
      set.forEach((b, i) => {
        const on = choices[i][0] === v
        b.setAttribute('aria-checked', on)
        b.classList.toggle('dw-chosen', on)
      })
    }
  show(value)
  const e = make('div', 'dw-pick', [
    make('div', 'grow', [make('b', '', label), text && make('div', 'dw-dim', text)]),
    make('div', 'set', set),
  ])
  e.setAttribute('role', 'radiogroup')
  e.setAttribute('aria-label', label)
  e.dw = {
    get value() {
      return value
    },
    set: show,
  }
  return e
}
/** A tube that fills. tone: '', 'good', 'sap', 'alarm' or 'frost'. */
export function meter({value = 0, tone = '', label} = {}) {
  const e = make('div', 'dw-meter ' + tone, make('div', 'dw-tube', make('i')))
  e.setAttribute('role', 'meter')
  if (label) e.setAttribute('aria-label', label)
  e.dw = {
    set(v, t = tone) {
      e.className = 'dw-meter ' + (tone = t)
      e.style.setProperty('--p', Math.min(1, Math.max(0, v)))
      e.setAttribute('aria-valuenow', Math.round(v * 100))
    },
  }
  e.dw.set(value)
  return e
}
const ARC = 'M22.5 77.500A39 39 0 1 1 77.5 77.500',
  ARC_LONG = 183.8
/** An open ring that fills, with a number in it. size: across, in the kit's pixels. */
export function dial({value = 0, words = '', label = '', size = 96, color} = {}) {
  const e = make('div', 'dw-dial', [
    {
      html: `<svg viewBox="0 0 100 100"><path class="groove" d="${ARC}"/><path class="level" d="${ARC}" stroke-dasharray="${ARC_LONG} 300"/><path class="shine" d="M24.5 75A36 36 0 1 1 75.5 75" stroke-dasharray="169 300"/></svg>`,
    },
    make('div', 'in', [make('b'), make('small', '', label)]),
  ])
  e.style.setProperty('--d', size)
  if (color) e.style.setProperty('--fill', color)
  const [, level, shine] = e.querySelectorAll('path')
  e.dw = {
    set(v, w = words) {
      v = Math.min(1, Math.max(0, v))
      level.style.strokeDashoffset = ARC_LONG * (1 - v)
      level.style.opacity = v > 0.005 ? 1 : 0
      shine.style.strokeDashoffset = 169 * (1 - Math.max(0, v - 0.02))
      shine.style.opacity = v > 0.05 ? 1 : 0
      e.querySelector('b').textContent = w
    },
  }
  e.dw.set(value)
  return e
}
/** A number whose digits roll. set(words) takes digits, ':' and '.'. */
export function numeral(value = '0') {
  const e = make('span', 'dw-num')
  let was = ''
  e.dw = {
    set(v) {
      v = String(v)
      if (v === was) return
      if (v.length !== was.length || [...v].some((c, i) => /\d/.test(c) !== /\d/.test(was[i]))) {
        e.replaceChildren(
          ...[...v].map(c =>
            /\d/.test(c)
              ? make(
                  'span',
                  '',
                  make(
                    'i',
                    '',
                    [...'0123456789'].map(d => make('em', '', d)),
                  ),
                )
              : make('span', 'sep', c),
          ),
        )
      }
      was = v
      ;[...v].forEach((c, i) => {
        if (/\d/.test(c)) {
          e.children[i].firstChild.style.transform = `translateY(-${c * 10}%)`
          e.children[i].classList.toggle('one', c === '1')
        } else e.children[i].textContent = c
      })
      e.setAttribute('aria-label', v)
    },
  }
  e.setAttribute('role', 'img')
  e.dw.set(value)
  return e
}
export const badge = (words, tone = '', i) => pod([i && {html: icon(i)}, words], {cls: 'dw-badge ' + tone, tag: 'span', shape: 'pod'})
const crests = new Map()
/** A land's own emblem in a bead of its own light. */
export function landMark(land, cls = '') {
  const L = LANDS[land] || LANDS.crew,
    e = make('span', 'dw-land ' + cls)
  let url = crests.get(land)
  if (!url) {
    const c = make('canvas')
    c.width = c.height = 96
    try {
      emblem(c.getContext('2d'), LANDS[land] ? land : 'crew', 0, 0, 96, '#fffaf0', L.wall[0])
    } catch {}
    crests.set(land, (url = c.toDataURL()))
  }
  const v = {'--w1': L.wall[0], '--w2': L.wall[1], '--glow': L.glow}
  for (const k in v) e.style.setProperty(k, v[k])
  const m = make('img')
  m.src = url
  m.alt = L.name
  e.title = L.name
  e.append(m)
  return e
}
/** The toy's own picture, taken from the shelf. Until it is there, a parcel. */
export function toy(key, cls = '') {
  const e = make('span', 'dw-toy ' + cls)
  toyPicture(key, url => {
    if (!url) return e.replaceChildren(...make('div', '', {html: icon('gift')}).children)
    const m = make('img')
    m.src = url
    m.alt = ''
    e.replaceChildren(m)
  })
  return e
}
/** Somebody says something. replies: [{id, label}]; answer(id) is called once. */
export function bubble({from, text, replies, answer, right}) {
  const e = pod([from && make('b', '', from), make('p', '', text)], {shape: right ? 'dropRight' : 'drop', cls: 'dw-bubble', lift: 2})
  if (replies?.length)
    e.append(
      make(
        'div',
        'dw-replies',
        replies.map(r =>
          button({
            label: r.label,
            small: true,
            tone: r.tone || 'plain',
            press: () => {
              e.querySelector('.dw-replies')?.remove()
              answer?.(r.id)
            },
          }),
        ),
      ),
    )
  return e
}
/** Buds on a stem. items: [{id, label, icon, count}]; change(id, way): way is 1 to the right, -1 to the left, for slideIn(). shoulders: show the pad's marks at both ends. */
export function tabs(items, {value = items[0].id, change, shoulders} = {}) {
  const e = make('div', 'dw-tabs')
  e.setAttribute('role', 'tablist')
  const vine = svg('svg', {class: 'vine', 'aria-hidden': 'true'})
  vine.innerHTML = '<path class="line"/><path class="shine"/><path class="bulb"/>'
  const buds = items.map(it => {
    const b = make('button', 'dw-tab', [it.icon && {html: icon(it.icon)}, make('span', '', it.label), make('span', 'count')])
    b.type = 'button'
    b.setAttribute('role', 'tab')
    dress(b, {shape: 'bud'})
    pressable(b)
    b.addEventListener('click', () => {
      if (it.id === value) return
      const way = Math.sign(items.indexOf(it) - items.findIndex(t => t.id === value))
      voice('tick', {at: items.indexOf(it) / items.length})
      e.dw.set(it.id)
      change?.(it.id, way)
    })
    return b
  })
  e.append(vine, ...buds)
  if (shoulders) {
    const caps = [4, 5].map(() => make('span', 'dw-key turn')),
      name = () => {
        if (!e.isConnected && e.dw.shown) return removeEventListener('dw:hand', name)
        e.dw.shown = e.isConnected
        caps.forEach((c, i) => (c.textContent = padMark(4 + i, padInHand() || '')))
      }
    vine.after(caps[0])
    e.append(caps[1])
    addEventListener('dw:hand', name)
    requestAnimationFrame(name)
  }
  const draw = () => {
    const h = e.offsetHeight,
      w = e.offsetWidth
    if (!w) return
    let d = `M-14 ${h + 6}`,
      bulbs = ''
    buds.forEach((b, i) => {
      const x = b.offsetLeft + b.offsetWidth / 2
      d += `S${x - b.offsetWidth * 0.4} ${h + (i % 2 ? 11 : 4)} ${x} ${h + (i % 2 ? 5 : 8)}`
      bulbs += `M${x - 7} ${h + 6}Q${x - 3} ${h} ${x - 5} ${h - 7}H${x + 5}Q${x + 3} ${h} ${x + 7} ${h + 6}Z`
    })
    d += `S${w} ${h + 9} ${w + 16} ${h - 2}`
    const [line, shine, bulb] = vine.children
    line.setAttribute('d', d)
    shine.setAttribute('d', d)
    shine.setAttribute('transform', 'translate(0 -1.500)')
    bulb.setAttribute('d', bulbs)
  }
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(draw).observe(e)
  e.dw = {
    get value() {
      return value
    },
    set(id) {
      value = id
      buds.forEach((b, i) => {
        b.setAttribute('aria-selected', items[i].id === id)
        skinOf(b).morph(items[i].id === id ? 'pod' : 'bud', 'pop')
      })
    },
    /** A small number on a bud; 0 takes it away. */
    count(id, n) {
      buds[items.findIndex(i => i.id === id)].querySelector('.count').textContent = n || ''
    },
    step(d) {
      const i = (items.findIndex(t => t.id === value) + d + items.length) % items.length
      buds[i].click()
    },
  }
  e.dw.set(value)
  return e
}
/** What has just been put on a page comes from the side it lies on: way 1 from the right, -1 from the left. */
export function slideIn(e, way = 0) {
  const from = {opacity: 0, transform: calm() || !way ? 'none' : `translateX(${way * 20}px)`}
  e.animate?.([from, {opacity: 1, transform: 'none'}], {duration: 200, easing: 'cubic-bezier(.2,.7,.2,1)'})
}
/** A tile: art under glass, its name shown while it is lit. art: any element; it is cut to the tile's shape. */
export function tile({art, name, mark, press, shape = 'pod', cls = '', ratio, sound = 'confirm'}) {
  const e = make('button', 'dw-tile ' + cls, [make('div', 'art', art), mark && make('div', 'mark', mark)])
  e.type = 'button'
  e.setAttribute('aria-label', name)
  if (ratio) e.style.setProperty('--ratio', ratio)
  const skin = dress(e, {shape}),
    cut = () => e.style.setProperty('--clip', `path("${skin.path}")`)
  skin.painted = cut
  cut()
  pressable(e)
  e.addEventListener('click', ev => {
    voice(sound)
    press?.(ev)
  })
  return e
}
/** Something that scrolls: the edge behind which there is more fades. Gives the element back. */
export function showMore(e) {
  e.classList.add('dw-scroll')
  const look = () => {
    const below = e.scrollHeight - e.clientHeight - e.scrollTop
    e.style.setProperty('--above', Math.min(24, Math.max(0, e.scrollTop)) + 'px')
    e.style.setProperty('--below', Math.min(24, Math.max(0, below - 1)) + 'px')
  }
  e.addEventListener('scroll', look, {passive: true})
  e.addEventListener('animationend', look) // what arrives from below makes the page longer until it is there
  if (typeof ResizeObserver !== 'undefined') {
    const o = new ResizeObserver(look)
    o.observe(e)
    new MutationObserver(() => {
      for (const c of e.children) o.observe(c)
      look()
    }).observe(e, {childList: true, subtree: true})
    for (const c of e.children) o.observe(c)
  }
  return e
}
/** An empty place. art: a face or a picture; title: what is the case; line: what to do about it; action: a button that does it. */
export const nothing = ({art, title, line, action}) =>
  make('div', 'dw-nothing', [art && make('div', 'art', art), make('h3', '', title), line && make('p', '', line), action])
/** Tiles in rows. named(name): called with the name of the lit tile, for one caption that all of them share. */
export function grid(tiles, {cols = 4, named, cls = ''} = {}) {
  const e = make('div', 'dw-grid dw-arrive ' + cls, tiles)
  tiles.forEach((t, i) => t.style.setProperty('--i', i))
  e.style.setProperty('--cols', cols)
  if (named) e.addEventListener('dw:lit', ev => named(ev.target.getAttribute('aria-label'), ev.target))
  return e
}
/** A question over everything. choices: [{label, tone, press}], the harmless one first: it is lit. Returns {close()}.
 * Escape takes the last choice, or the first when the last has the tone 'danger': going back never loses anything. */
export function modal({title, text, inside, choices = [{label: 'Carry on', tone: 'action'}], hour}) {
  const el = createSurface({cls: 'dw-modal', hour})
  let screen
  const close = () => {
    screen.end()
    el.dw.end()
    voice('close')
  }
  const buttons = choices.map(c =>
      button({
        ...c,
        press: () => {
          close()
          c.press?.()
        },
      }),
    ),
    middle = (text || inside) && make('div', 'dw-middle dw-scroll', [text && make('p', '', text), inside]),
    p = pane([title && make('h2', '', title), middle, make('div', 'dw-actions', buttons)], 'dw-in')
  if (middle) showMore(middle)
  p.style.animation = 'dwin var(--open) both'
  p.setAttribute('role', 'dialog')
  p.setAttribute('aria-modal', 'true')
  p.setAttribute('aria-label', title || text || '')
  el.append(p)
  screen = createFocus(el, {first: buttons[0], back: () => (choices.at(-1).tone === 'danger' ? buttons[0] : buttons.at(-1)).click()})
  voice('open')
  return {el, close}
}
export {escapeHtml}
