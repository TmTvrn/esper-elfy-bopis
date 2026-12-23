// The catalog: every toy the park sells. Those you have picked stand there in their own light; the others are only a shape so far.
// On a wide window the toy you look at has a page of its own beside the shelves.
import products from '../../../data/shift-products.json'
import {openScreen, make, pane, button, addCss, pod, numeral, createFace, landMark, nothing, showMore, skinOf, voice} from './kit.mjs'
import {toyPicture} from './toy-pictures.mjs'

const KEY = 'park.day.catalog'
const css = `
.dw-catalog{display:grid;place-items:center;grid-template-rows:minmax(0,1fr);padding:var(--s-48)}
.dw-catalog>.dw-pane{width:min(calc(1184*var(--u)),100%);max-height:100%;height:100%;display:flex;flex-direction:column;gap:var(--s-12);animation:dwin var(--open) both}
.dw-catalog>.dw-pane.none{width:min(calc(620*var(--u)),100%);height:auto}
.dw-catalog .top{display:flex;align-items:baseline;gap:var(--s-16)}.dw-catalog .top .dw-dim{flex:1;min-width:0}.dw-catalog .top .n{font:var(--f-title);white-space:nowrap}.dw-catalog .top .n .dw-num{vertical-align:baseline;overflow:visible;clip-path:inset(0)}
.dw-catalog .main{flex:1;min-height:0;display:flex;gap:var(--s-24)}
.dw-catalog .all{flex:1;min-width:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(calc(max(76px,112*var(--u))),1fr));gap:max(8px,var(--s-12));align-content:start;padding-bottom:var(--s-24)} /* own: two targets are never nearer than 8 px */
.dew .c-toy{display:grid;place-items:center;height:calc(max(76px,116*var(--u)));grid-template:minmax(0,1fr)/minmax(0,1fr);padding:var(--s-16);transition:transform var(--pop)}.dew .c-toy[data-lit]{transform:scale(1.05)}
.c-toy .toy,.c-page .toy{grid-area:1/1;max-width:100%;max-height:100%;object-fit:contain}
.c-toy>img.toy{filter:drop-shadow(0 calc(4*var(--u)) calc(3*var(--u)) color-mix(in srgb,var(--deep) 40%,transparent));animation:dwin var(--pop) both}
/* Yours: it stands in a pool of light. Not yours yet: a shape in the water, and quiet glass. */
.c-light{position:absolute;inset:4%;border-radius:50%;pointer-events:none;background:radial-gradient(closest-side,#fff,color-mix(in srgb,#fff 60%,transparent) 45%,transparent)}
.dw-night .c-light{background:radial-gradient(closest-side,color-mix(in srgb,var(--focus-a) 80%,transparent),color-mix(in srgb,var(--focus) 34%,transparent) 62%,transparent)}
.c-toy.new .dw-skin{opacity:.42}
i.toy{width:84%;aspect-ratio:1;background:linear-gradient(color-mix(in srgb,var(--rim-b) 34%,transparent),color-mix(in srgb,var(--rim-b) 58%,transparent));-webkit-mask:var(--of) center/contain no-repeat;mask:var(--of) center/contain no-repeat}
.dw-strong i.toy{background:var(--dim)}
.c-toy .times{position:absolute;right:11%;bottom:11%;padding:var(--s-2) var(--s-6);border-radius:1em;background:color-mix(in srgb,var(--b) 88%,transparent);font:var(--f-key)}
.c-page{display:none;flex:none;width:calc(304*var(--u));padding:var(--s-20) var(--s-24);flex-direction:column;align-items:center;justify-content:center;gap:var(--s-12);text-align:center}
.c-page .show{position:relative;display:grid;place-items:center;width:100%;height:calc(280*var(--u));margin-bottom:var(--s-8)}.c-page .show img.toy{filter:drop-shadow(0 calc(10*var(--u)) calc(8*var(--u)) color-mix(in srgb,var(--deep) 42%,transparent))}.c-page i.toy{height:78%;width:auto}
.c-page .show.fresh>.toy{animation:dwin var(--pop) both}.show.hop>.toy{animation:chop calc(var(--slow)*2.6) ease-out}@keyframes chop{0%{transform:scale(1.14,.82) translateY(6%)}45%{transform:scale(.94,1.08) translateY(-11%) rotate(-4deg)}100%{transform:none}}
.c-page h3{font:var(--f-title);text-wrap:balance}.c-home{display:flex;align-items:center;gap:var(--s-12);text-align:left;font:var(--f-label)}.c-home small{display:block}
.dw-catalog .foot{display:flex;align-items:center;gap:var(--s-24)}.dw-catalog .foot .now{flex:1;min-width:0;text-align:right}.foot .now{padding-right:var(--s-8)}.foot .now b{font:var(--f-label);display:block}
@media(min-width:1200px){.c-page{display:flex}.dw-catalog .foot .now{display:none}}
@media(max-height:520px){.dw-catalog{padding:var(--s-24) var(--s-48)}.dw-catalog>.dw-pane{padding:var(--s-16) var(--s-32) var(--s-20);gap:var(--s-8)}}`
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

/** The toy's picture, or only its shape as long as nobody has picked it. */
function picture(url, yours) {
  const e = make(yours ? 'img' : 'i', 'toy')
  if (yours) {
    e.src = url
    e.alt = ''
  } else e.style.setProperty('--of', `url("${url}")`)
  return e
}
/** where(key): {land, landName, sign} of its shelf, once the park knows. start(): clocks in; without it an empty catalog has only Back. */
export function openCatalog({back, hour, where = () => null, start} = {}) {
  addCss('dw-catalog-css', css)
  const seen = read(),
    list = products.filter(p => p.key.startsWith('stock/')).sort((a, b) => !!seen[b.key] - !!seen[a.key] || a.name.localeCompare(b.name)),
    mine = list.filter(p => seen[p.key]).length,
    of = new Map(list.map(p => [p.key, p]))
  let screen,
    large = 0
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
      screen.close()
    },
    away = () => {
      close()
      back?.()
    },
    out = button({label: 'Back', icon: 'back', sound: 'back', press: away}),
    top = line =>
      make('div', 'top', [make('h2', '', 'Catalog'), make('p', 'dw-dim', line), make('b', 'n', [numeral(mine), ` of ${list.length}`])])

  if (!mine) {
    const face = createFace(74)
    screen = openScreen({
      cls: 'dw-catalog',
      hour,
      back: () => (away(), true),
      inside: pane(
        [
          top('Every toy you have ever picked'),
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
    page = pod([show, name, home, often], {shape: 'slab', cls: 'c-page', flat: true}),
    now = make('div', 'now'),
    tiles = list.map(p => {
      const n = seen[p.key],
        e = pod([n && make('span', 'c-light'), n > 1 && make('span', 'times', '×' + n)], {tag: 'button', cls: 'c-toy ' + (n ? '' : 'new'), flat: true})
      e.type = 'button'
      e.dataset.key = p.key
      e.setAttribute('aria-label', n ? p.name : 'Not picked yet')
      e.dwPress = on => skinOf(e).morph(on ? 'pressed' : 'pod', on ? 'press' : 'jelly')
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
      show.replaceChildren(...(n ? [make('span', 'c-light')] : []), picture(url, n))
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
  screen = openScreen({
    cls: 'dw-catalog',
    hour,
    first: tiles[0],
    back: () => (away(), true),
    inside: pane([
      top(mine < list.length ? 'Every toy you have ever picked' : 'That is all of them. The park is quietly impressed'),
      make('div', 'main', [all, page]),
      make('div', 'foot', [out, now]),
    ]),
  })
  look(list[0].key)
  for (const t of tiles) watch.observe(t)
  return screen
}
