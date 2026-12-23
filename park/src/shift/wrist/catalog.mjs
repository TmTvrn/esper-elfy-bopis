// The catalog: every toy the park sells. Those you have picked stand there in color; the others are only a shape so far.
import products from '../../../data/shift-products.json'
import {openScreen, make, pane, button, addCss, pod, numeral} from './kit.mjs'
import {toyPicture} from './toy-pictures.mjs'

const KEY = 'park.day.catalog'
const css = `
.dw-catalog{display:grid;place-items:center;padding:calc(22*var(--u))}.dw-catalog>.dw-pane{width:min(calc(1130*var(--u)),100%);height:calc(100dvh - 44*var(--u));display:flex;flex-direction:column;gap:calc(10*var(--u));animation:dwin var(--open) both}
.dw-catalog .top{display:flex;align-items:baseline;gap:calc(16*var(--u))}.dw-catalog .top .n{margin-left:auto;font-size:calc(20*var(--t))}
.dw-catalog .all{flex:1;min-height:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(calc(116*var(--u)),1fr));gap:calc(9*var(--u));align-content:start}
.dew .c-toy{display:grid;place-items:center;height:calc(120*var(--u));padding:calc(13*var(--u))}.c-toy img{max-width:100%;max-height:100%;filter:drop-shadow(0 4px 3px #0b244055)}.c-toy.new{opacity:.75}.c-toy.new img{filter:brightness(0) opacity(.2)}.dw-night .c-toy.new img{filter:brightness(0) invert(1) opacity(.25)}
.c-toy .times{position:absolute;right:6%;bottom:5%;font:600 calc(13*var(--t)) Fredoka,system-ui;color:var(--dim)}
.dw-catalog .foot{display:flex;align-items:center;gap:calc(14*var(--u));min-height:calc(48*var(--u))}.dw-catalog .foot h3{flex:1}`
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

export function openCatalog({back, hour} = {}) {
  addCss('dw-catalog-css', css)
  const seen = read(),
    list = products.filter(p => p.key.startsWith('stock/')).sort((a, b) => !!seen[b.key] - !!seen[a.key] || a.name.localeCompare(b.name)),
    name = make('h3', '', 'Pick something'),
    watch = new IntersectionObserver(es => {
      for (const e of es)
        if (e.isIntersecting) {
          watch.unobserve(e.target)
          toyPicture(e.target.dataset.key, url => {
            if (!url) return
            const m = make('img')
            m.src = url
            m.alt = ''
            e.target.append(m)
          })
        }
    }),
    tiles = list.map(p => {
      const e = pod(seen[p.key] ? make('span', 'times', '×' + seen[p.key]) : null, {
        tag: 'button',
        shape: 'pod',
        cls: 'c-toy ' + (seen[p.key] ? '' : 'new'),
        flat: true,
      })
      e.type = 'button'
      e.dataset.key = p.key
      e.dataset.name = seen[p.key] ? p.name : 'Not picked yet'
      e.setAttribute('aria-label', e.dataset.name)
      return e
    }),
    all = make('div', 'all dw-scroll', tiles),
    n = numeral(tiles.filter(t => !t.classList.contains('new')).length),
    close = () => {
      watch.disconnect()
      screen.close()
      back?.()
    },
    out = button({label: 'Back', icon: 'back', sound: 'back', press: close}),
    screen = openScreen({
      cls: 'dw-catalog',
      hour,
      first: tiles[0] || out,
      back: () => (close(), true),
      inside: pane([
        make('div', 'top', [
          make('h2', '', 'Catalog'),
          make('p', 'dw-dim', 'Every toy you have ever picked'),
          make('b', 'n', [n, ` of ${list.length}`]),
        ]),
        all,
        make('div', 'foot', [name, out]),
      ]),
    })
  all.addEventListener('dw:lit', e => (name.textContent = e.target.dataset.name))
  for (const t of tiles) watch.observe(t)
  return screen
}
