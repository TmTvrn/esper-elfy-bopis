// The catalog: every toy the park sells. Those you have picked stand there in their own light; the others are only a shape so far.
// On a wide window the toy you look at has a page of its own beside the shelves.
import products from '../../../data/shift-products.json'
import {openScreen, make, pane, button, addCss, numeral, createFace, landMark, nothing, showMore, voice} from './kit.mjs'
import {catalogCss, vessel} from './catalog-style.mjs'
import {toyPicture} from './toy-pictures.mjs'

const KEY = 'park.day.catalog'
const ROUND = {r: [0.5, 0.5, 0.5, 0.5], bow: 0}
const read = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {}
  } catch {
    return {}
  }
}
/** One more of these was picked. */
export function remember(key) {
  const seen = read()
  seen[key] = (seen[key] || 0) + 1
  try {
    localStorage.setItem(KEY, JSON.stringify(seen))
  } catch {} // without storage the catalog stays empty
}
export const found = () => Object.keys(read()).length

/** The toy's picture with the light that lies on a glossy pack, or only its shape as long as nobody has picked it. */
function picture(url, yours) {
  if (!yours) {
    const e = make('i', 'toy')
    e.style.setProperty('--of', `url("${url}")`)
    return e
  }
  const e = make('span', 'c-pack', [Object.assign(new Image(), {src: url, alt: ''}), make('i', 'gloss')])
  e.style.setProperty('--of', `url("${url}")`)
  return e
}
/** What a toy on its own page stands in front of: a small sun, and three sparks. */
const sun = () => {
  const e = make('div', 'c-sun')
  for (const [x, y, k] of [[8, 38, 1], [4, 54, 0.6], [92, 30, 0.8]]) {
    const s = make('i', 'c-star')
    Object.assign(s.style, {left: x + '%', top: y + '%', scale: k})
    e.append(s)
  }
  return e
}
/** where(key): {land, landName, sign} of its shelf, once the park knows. start(): clocks in; without it an empty catalog has only Back. */
export function openCatalog({back, hour, where = () => null, start} = {}) {
  addCss('dw-catalog-css', catalogCss)
  const seen = read(),
    list = products.filter(p => p.key.startsWith('stock/')).sort((a, b) => !!seen[b.key] - !!seen[a.key] || a.name.localeCompare(b.name)),
    mine = list.filter(p => seen[p.key]).length,
    of = new Map(list.map(p => [p.key, p]))
  let screen,
    large = 0,
    unpour = null
  const watch = new IntersectionObserver(es => {
    for (const e of es)
      if (e.isIntersecting) {
        watch.unobserve(e.target)
        toyPicture(e.target.dataset.key, url => url && e.target.append(picture(url, seen[e.target.dataset.key])))
      }
  })
  const close = () => {
      watch.disconnect()
      clearTimeout(large)
      unpour?.()
      screen.close()
    },
    away = () => {
      close()
      back?.()
    },
    out = button({label: 'Back', icon: 'back', sound: 'back', press: away, shape: {r: [0.5, 0.46, 0.5, 0.48], bow: 2}}),
    top = line =>
      make('div', 'top', [make('h2', '', 'Catalog'), make('p', 'dw-dim', line || ''), make('b', 'n', [numeral(mine), ` of ${list.length}`])])

  if (!mine) {
    const face = createFace(74)
    screen = openScreen({
      cls: 'dw-catalog',
      hour,
      back: () => (away(), true),
      inside: pane(
        [
          top(),
          nothing({
            art: face.el,
            title: 'No toys in here yet',
            line: 'Pick one on any shift and it moves in, with its name, its shelf and how often you have carried it.',
            action:
              start &&
              button({
                label: 'Clock in',
                icon: 'week',
                tone: 'action',
                big: true,
                sound: 'launch',
                press: () => {
                  close()
                  start()
                },
              }),
          }),
          make('div', 'foot', out),
        ],
        'none',
      ),
    })
    return screen
  }

  const show = make('div', 'show'),
    name = make('h3'),
    home = make('div', 'c-home'),
    often = make('p', 'dw-dim'),
    page = make('div', 'c-page', [show, name, home, often]),
    now = make('div', 'now'),
    tiles = list.map(p => {
      const n = seen[p.key],
        e = make('button', 'c-toy ' + (n ? 'has' : 'new'), n > 1 && make('span', 'times', '×' + n))
      e.type = 'button'
      e.dataset.key = p.key
      e.dwShape = ROUND
      e.setAttribute('aria-label', n ? p.name : 'Not picked yet')
      e.dwPress = on => e.classList.toggle('down', on)
      e.addEventListener('pointerdown', () => e.dwPress(true))
      for (const up of ['pointerup', 'pointerleave', 'pointercancel']) e.addEventListener(up, () => e.dwPress(false))
      e.addEventListener('click', () => {
        voice(n ? 'confirm' : 'tick')
        show.classList.remove('hop', 'fresh')
        void show.offsetWidth
        show.classList.add('hop')
      })
      return e
    })
  let at = ''
  function look(key) {
    if (key === at) return
    at = key
    const p = of.get(key),
      n = seen[key],
      shelf = where(key)
    name.textContent = n ? p.name : 'Not picked yet'
    often.textContent = n ? (n === 1 ? 'You have picked it once' : `You have picked it ${n} times`) : 'It has a name. Pick it and it will tell you'
    // The shelf of a toy you do not know stays a secret; its land does not.
    home.replaceChildren(
      ...(shelf ? [landMark(shelf.land), make('div', '', [shelf.landName, n ? make('small', '', `Shelf ${shelf.sign}`) : make('small', '', 'Somewhere around here')])] : []),
    )
    now.replaceChildren(
      make('b', '', name.textContent),
      make('span', 'dw-dim', [shelf && (n ? `${shelf.landName}, shelf ${shelf.sign}` : `Somewhere in ${shelf.landName}`), shelf && n > 1 && ` · ×${n}`]),
    )
    const put = (url, first) => {
      if (!url || at !== key) return
      show.replaceChildren(...(n ? [sun(), picture(url, n), make('div', 'c-mirror', Object.assign(new Image(), {src: url, alt: ''}))] : [picture(url, n)]))
      if (first) {
        show.classList.remove('hop', 'fresh')
        void show.offsetWidth
        show.classList.add('fresh')
      }
    }
    show.replaceChildren()
    toyPicture(key, url => put(url, true))
    // The sharp picture is only taken of what somebody stays with.
    clearTimeout(large)
    if (page.offsetWidth) large = setTimeout(() => toyPicture(key, url => put(url), {large: true}), 180)
  }
  const all = make('div', 'all', tiles)
  showMore(all)
  all.addEventListener('dw:lit', e => look(e.target.dataset.key))
  const glass = make('div', 'dw-pane full', [
    top(mine < list.length ? 'Every toy you have ever picked' : 'That is all of them. The park is quietly impressed'),
    make('div', 'main', [all, page]),
    make('div', 'foot', [out, now]),
  ])
  screen = openScreen({
    cls: 'dw-catalog',
    hour,
    first: tiles[0],
    back: () => (away(), true),
    inside: glass,
  })
  unpour = vessel(glass)
  look(list[0].key)
  for (const t of tiles) watch.observe(t)
  return screen
}
