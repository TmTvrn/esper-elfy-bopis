// Thick glass: a wall you can see into. From the outside in: a thread of light, the wall itself, a brighter thread where the wall
// ends, and calm glass for the words. Everything is one path, stroked wider and wider inside its own outline, so any shape can have it.
import {svg, skinOf} from './skin.mjs'
import {smooth} from './shapes.mjs'
import {addCss} from './kit.mjs'

export const thickCss = `
:where(.tg){position:relative}.tg{isolation:isolate;--wall-w:5.5;--thread:2;--lit:#fff;--thick:color-mix(in srgb,var(--rim-b) 20%,var(--b))}
.tg>.dw-skin{display:none}
.tg-skin{position:absolute;inset:0;width:100%;height:100%;z-index:-1;overflow:visible;pointer-events:none;filter:drop-shadow(0 0 calc(4*var(--u)) color-mix(in srgb,#fff 60%,var(--rim-b))) drop-shadow(calc(1*var(--u)) calc(4*var(--u)) calc(4*var(--u)) color-mix(in srgb,var(--deep) 30%,transparent))}
.tg-skin path{fill:none}
.tg-skin .tb{fill-opacity:var(--tg-body,.97)}
.tg-skin .a{stop-color:color-mix(in srgb,var(--a) 55%,var(--b))}.tg-skin .b{stop-color:color-mix(in srgb,var(--b) 88%,var(--c))}.tg-skin .c{stop-color:color-mix(in srgb,var(--c) 72%,var(--b))}
.tg-skin .soak{stroke-opacity:.1;stroke-width:calc(2*(var(--wall-w) + var(--deep-w))*var(--u))}
.tg-skin .top{transform:translateY(calc(1.8*var(--u)))}
.tg-skin .thread{stroke-width:calc(2*(var(--wall-w) + var(--thread))*var(--u))}
.tg-skin .wall{stroke-width:calc(2*var(--wall-w)*var(--u))}
.tg-skin .edge{stroke-width:calc(1.6*var(--u))}
.tg-skin :is(.w0,.w1,.w2){stop-color:var(--thick)}.tg-skin .w0{stop-color:color-mix(in srgb,var(--thick) 45%,var(--lit))}.tg-skin .w2{stop-color:color-mix(in srgb,var(--thick) 70%,var(--c))}
.tg-skin :is(.t0,.t1,.t2,.p0,.p1,.e0,.e1){stop-color:var(--lit)}.tg-skin .t1{stop-opacity:.42}.tg-skin .p0{stop-opacity:.85}.tg-skin .p1{stop-opacity:0}
.tg-skin .e1{stop-color:color-mix(in srgb,var(--rim-b) 45%,var(--lit))}
.dw-night .tg{--lit:color-mix(in srgb,var(--rim-b) 45%,#fff);--thick:color-mix(in srgb,var(--rim-b) 30%,var(--b))}
.dw-night .tg-skin{filter:drop-shadow(0 0 calc(3*var(--u)) color-mix(in srgb,var(--rim-b) 60%,transparent)) drop-shadow(calc(1*var(--u)) calc(4*var(--u)) calc(4*var(--u)) var(--deep))}
.dw-night .tg-skin .soak{stroke-opacity:.03}.dw-night .tg-skin .p0{stop-opacity:.16}.dw-night .tg-skin :is(.t0,.t2){stop-opacity:.85}.dw-night .tg-skin .t1{stop-opacity:.4}
.dw-night .tg-skin .w0{stop-color:color-mix(in srgb,var(--thick) 80%,var(--lit))}
/* Chosen: the wall itself lights up. */
.tg:is(.dw-chosen,.t-sap)>.tg-skin{--thick:var(--on,#35e2f4)}
.tg.dw-chosen{--wall-w:4.5;--thread:2.4}
.tg.dw-chosen>.tg-skin{filter:drop-shadow(0 0 calc(5*var(--u)) #19dff4) drop-shadow(0 0 calc(2*var(--u)) #19dff4)} /* own: light, not a surface */
.tg.dw-chosen>.tg-skin .edge{stroke:color-mix(in srgb,var(--line) 62%,var(--focus));stroke-width:calc(1.8*var(--u))}
.dw-strong .tg-skin :is(.soak,.pool,.thread){display:none}.dw-strong .tg-skin .edge{stroke:var(--line);stroke-width:calc(2.4*var(--u))}.dw-strong .tg.dw-chosen>.tg-skin .edge{stroke-width:calc(4*var(--u))}.dw-strong .tg-skin{--tg-body:1;filter:none}

.tg-skin .net{stroke:var(--lit);stroke-opacity:.55}.tg-skin :is(.k0,.k1,.k2){stop-color:var(--lit)}.tg-skin .k1{stop-opacity:.55}.tg-skin .k2{stop-opacity:0}.dw-night .tg-skin .net{stroke-opacity:.25}.dw-night .tg-skin .k0{stop-opacity:.6}.dw-night .tg-skin .k1{stop-opacity:.2}.dw-strong .tg-skin :is(.within,.over){display:none}

/* Somebody's portrait under a round glass, on a ground of their own color. */
.dew .tg-orb{--ring:calc(2.4*var(--u));border-radius:50%;position:relative;overflow:visible;background:radial-gradient(circle at 34% 22%,color-mix(in srgb,var(--hue) 55%,#fff) 0,transparent 58%),radial-gradient(circle at 60% 105%,color-mix(in srgb,var(--hue) 66%,#fff),transparent 46%),var(--hue);
box-shadow:0 0 0 var(--ring) #fff,0 0 calc(1.5*var(--u)) calc(var(--ring) + .8*var(--u)) color-mix(in srgb,var(--rim-b) 65%,transparent),0 0 calc(9*var(--u)) calc(4*var(--u)) #ffffffd8,calc(1*var(--u)) calc(5*var(--u)) calc(7*var(--u)) calc(1*var(--u)) color-mix(in srgb,var(--deep) 42%,transparent)}
.dew .tg-orb img{border-radius:50%;width:100%;height:100%;object-fit:cover;object-position:50% 50%}
.dew .tg-orb:after{content:"";position:absolute;inset:0;border-radius:50%;box-shadow:inset calc(1.5*var(--u)) calc(2*var(--u)) calc(3*var(--u)) #ffffff80,inset calc(-1*var(--u)) calc(-3*var(--u)) calc(6*var(--u)) color-mix(in srgb,var(--hue) 45%,transparent)}
.dw-night .tg-orb{box-shadow:0 0 0 var(--ring) color-mix(in srgb,var(--rim-b) 35%,#fff),0 0 calc(10*var(--u)) calc(3*var(--u)) color-mix(in srgb,var(--rim-b) 60%,transparent),0 calc(5*var(--u)) calc(7*var(--u)) var(--deep)}
.dw-strong .tg-orb{box-shadow:0 0 0 calc(3*var(--u)) var(--line)}
`
/** One pixel of the kit in real pixels, for shapes that need to know it. */
export const unit = () => Math.max(0.62, Math.min(innerWidth / 1280, innerHeight / 720))
let made = 0
const look =
  typeof ResizeObserver === 'undefined'
    ? null
    : new ResizeObserver(list => {
        for (const {target} of list) skins.get(target)?.()
      })
const skins = new WeakMap()
/**
 * Gives an element walls. A dressed one keeps its shape, its ring and its squeeze; for any other, path(w, h, u) draws the outline.
 * within(w, h, u, id, outline) and over(...) give SVG that lies in the glass under its walls, or on top of them. Gives the element back.
 */
export function thicken(el, {path, within, over} = {}) {
  addCss('tg-css', thickCss)
  const id = 'tg' + ++made,
    stops = (...s) => s.map(([at, cls]) => `<stop offset="${at}" class="${cls}"/>`).join(''),
    s = svg('svg', {class: 'tg-skin', 'aria-hidden': 'true'})
  s.innerHTML = `<defs><linearGradient id="${id}b" x1="0" y1="0" x2=".1" y2="1">${stops([0, 'a'], [0.45, 'b'], [1, 'c'])}</linearGradient>
<linearGradient id="${id}t" x1="0" y1="0" x2=".04" y2="1">${stops([0, 't0'], [0.16, 't0'], [0.5, 't1'], [0.84, 't2'])}</linearGradient>
<linearGradient id="${id}w" x1="0" y1="0" x2="0" y2="1">${stops([0, 'w0'], [0.3, 'w1'], [1, 'w2'])}</linearGradient>
<linearGradient id="${id}e" x1="0" y1="0" x2=".06" y2="1">${stops([0, 'e0'], [0.45, 'e1'], [1, 'e0'])}</linearGradient>
<linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1">${stops([0, 'p0'], [0.1, 'p0'], [0.3, 'p1'])}</linearGradient><radialGradient id="${id}p" cx=".93" cy=".9" r=".2">${stops([0, 'p0'], [1, 'p1'])}</radialGradient><clipPath id="${id}c"><path data-d/></clipPath></defs>
<path data-d class="tb" style="fill:url(#${id}b)"/><g clip-path="url(#${id}c)"><g class="within"></g><path data-d class="pool" style="fill:url(#${id}p)"/>${[11, 9.5, 8, 6.7, 5.5, 4.4, 3.4, 2.6].map(n => `<path data-d class="soak" stroke="url(#${id}t)" style="--deep-w:${n}"/>`).join('')}<path data-d class="thread" stroke="url(#${id}t)"/><path data-d class="thread top" stroke="url(#${id}g)"/><path data-d class="wall" stroke="url(#${id}w)"/></g><path data-d class="edge" stroke="url(#${id}e)"/><g class="over"></g>`
  el.classList.add('tg')
  el.prepend(s)
  const all = s.querySelectorAll('[data-d]'),
    set = d => {
      s.setAttribute('viewBox', `0 0 ${el.offsetWidth || 1} ${el.offsetHeight || 1}`)
      for (const p of all) p.setAttribute('d', d)
      for (const [draw, name] of [
        [within, 'within'],
        [over, 'over'],
      ])
        if (draw) s.querySelector('.' + name).innerHTML = draw(el.offsetWidth, el.offsetHeight, unit(), id, d)
    },
    skin = !path && skinOf(el)
  if (skin) {
    skin.painted = set
    if (skin.path) set(skin.path)
  } else {
    const fit = () => el.offsetWidth && set(path(el.offsetWidth, el.offsetHeight, unit()))
    skins.set(el, fit)
    look?.observe(el)
    fit()
  }
  return el
}

const n = v => v.toFixed(1)
/** A long pod whose left end swells around a portrait. */
export function faced(w, h, u) {
  const d = Math.min(4.5 * u, h * 0.05), // how much slimmer it is where the words stand
    R = Math.min(h / 2, 66 * u),
    r = Math.min(h / 2 - d, 62 * u),
    a = R * 1.4,
    b = R * 1.7,
    c = R * 2.4
  return `M${n(R)} 0C${n(a)} 0 ${n(b)} ${n(d)} ${n(c)} ${n(d)}L${n(w - r)} ${n(d)}A${n(r)} ${n(r)} 0 0 1 ${n(w)} ${n(d + r)}L${n(w)} ${n(h - d - r)}A${n(r)} ${n(r)} 0 0 1 ${n(w - r)} ${n(h - d)}L${n(c)} ${n(h - d)}C${n(b)} ${n(h - d)} ${n(a)} ${n(h)} ${n(R)} ${n(h)}A${n(R)} ${n(R)} 0 0 1 0 ${n(h - R)}L0 ${n(R)}A${n(R)} ${n(R)} 0 0 1 ${n(R)} 0Z`
}
// Where the outline swells and where it draws in: [how far round from the top left, clockwise, 0 to 1; how wide; how far out].
const LOBES = [
  [0.02, 0.035, 5],
  [0.11, 0.06, -4],
  [0.205, 0.035, 5],
  [0.36, 0.06, -5],
  [0.47, 0.045, 5],
  [0.6, 0.06, -3],
  [0.71, 0.04, 4],
  [0.84, 0.05, -4],
  [0.93, 0.04, 3],
]
/** A sheet of standing water: a pane whose sides were never quite straight. waist: how far its long sides draw in. turn: 0 is the sheet; other numbers sway otherwise, for the streams inside its wall. */
export const sheet = (...a) => smooth(sheetPoints(...a))
/** The same as points. */
export function sheetPoints(w, h, u, turn = 0, waist = 0) {
  const R = Math.min(76 * u, w * 0.17, h * 0.2),
    round = 2 * (w + h - 4 * R) + 2 * Math.PI * R,
    P = []
  let gone = -(Math.PI * R) / 4 // the way round is counted from the middle of the top left corner
  const put = (x, y, nx, ny) => {
    const s = (gone / round + 1) % 1,
      far = c => Math.min(Math.abs(s - c), 1 - Math.abs(s - c)),
      o = turn
        ? 4.5 * Math.sin((s * 7 + turn) * 2 * Math.PI)
        : LOBES.reduce((v, [c, wide, out]) => v + out * Math.exp(-((far(c) / wide) ** 2)), 0)
    P.push([x + nx * o * u, y + ny * o * u])
  }
  const SIDE = [
    [R, 0, 1, 0],
    [w, R, 0, 1],
    [w - R, h, -1, 0],
    [0, h - R, 0, -1],
  ] // where each side begins, and its way
  SIDE.forEach(([x, y, tx, ty], i) => {
    const long = (tx ? w : h) - 2 * R,
      steps = Math.max(3, Math.round(long / (34 * u))),
      a0 = Math.PI + (i * Math.PI) / 2,
      cx = x + -ty * R,
      cy = y + tx * R
    for (let j = 0; j < 6; j++, gone += (Math.PI * R) / 12) {
      const a = a0 + (j * Math.PI) / 12
      put(cx + Math.cos(a) * R, cy + Math.sin(a) * R, Math.cos(a), Math.sin(a))
    }
    for (let j = 0; j < steps; j++, gone += long / steps) {
      const inward = ty ? waist * u * Math.sin((Math.PI * j) / steps) ** 2 : 0
      put(x + (tx * long * j) / steps - ty * inward, y + (ty * long * j) / steps, ty, -tx)
    }
  })
  return P
}
/** Bubbles in the glass. list: [x, y, radius] in pixels. */
export const bubbles = list =>
  list
    .map(
      ([x, y, r]) =>
        `<g transform="translate(${n(x)} ${n(y)}) scale(${n(r)})"><circle r="1" fill="#fff" fill-opacity=".16"/><circle r=".92" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width=".16"/><path d="M-.55 -.15A.6 .6 0 0 1 -.1 -.58" style="fill:none;stroke:#fff;stroke-width:.26;stroke-linecap:round"/></g>`,
    )
    .join('')
/** Light that water throws: long threads in a strip from y to y + deep, with a bright knot wherever two of them meet. */
export function caustics(w, y, deep, u, id) {
  const line = i => x =>
      y + deep * (0.5 + 0.3 * Math.sin((x / w) * (6 + i * 1.7) + i * 2.1) + 0.17 * Math.sin((x / w) * (15 - i * 2.3) + i)),
    lines = [0, 1, 2, 3].map(line),
    step = w / 48
  let out = `<defs><radialGradient id="${id}k"><stop offset="0" class="k0"/><stop offset=".3" class="k1"/><stop offset="1" class="k2"/></radialGradient></defs>`,
    last = -99
  const knots = []
  lines.forEach((f, i) => {
    out += `<path class="net" style="stroke-width:${n((i % 2 ? 1 : 1.9) * u)}" d="M${Array.from({length: 49}, (_, j) => `${n(j * step)} ${n(f(j * step))}`).join('L')}"/>`
    for (const g of lines.slice(i + 1))
      for (let x = 0; x < w; x += step) if ((f(x) - g(x)) * (f(x + step) - g(x + step)) < 0) knots.push([x + step / 2, f(x + step / 2)])
  })
  for (const [x, v] of knots.sort((a, b) => a[0] - b[0]))
    if (x - last > 34 * u) {
      last = x
      out += `<ellipse cx="${n(x)}" cy="${n(v)}" rx="${n(26 * u)}" ry="${n(6 * u)}" style="fill:url(#${id}k)"/>`
    }
  return out
}
/** The ground behind each of the crew. */
export const HUE = {ottaline: '#ff7a5c', pim: '#58b4ff', pell: '#a878f2', gutter: '#ffbe3d', desk: '#8fdc96', brightly: '#ff8fc4'}
/** Puts a portrait under round glass. */
export const orb = (el, hue) => {
  addCss('tg-css', thickCss)
  el.classList.add('tg-orb')
  el.style.setProperty('--hue', hue)
  return el
}
