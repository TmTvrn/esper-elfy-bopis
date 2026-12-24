// How the catalog looks: one large vessel of glass whose edge has caught the light of the hour, round slots, and a page with the toy in its own sun.
// Everything is painted once. Nothing here moves by itself.
import {svg} from './skin.mjs'
import {ribbon, smooth} from './shapes.mjs'

/** The outline of the vessel as points: a round box whose sides are never quite straight. in: how far inside its edge. */
function points(w, h, inside = 0, bend = 6) {
  const u = Math.min(w / 1225, h / 652),
    r = Math.min(66 * u, h * 0.22),
    P = [],
    side = (x0, y0, x1, y1, n, wave) => {
      const nx = Math.sign(y1 - y0),
        ny = -Math.sign(x1 - x0)
      for (let i = 0; i < n; i++) {
        const k = i / n,
          out = wave(k) * u - inside
        P.push([x0 + (x1 - x0) * k + nx * out, y0 + (y1 - y0) * k + ny * out])
      }
    },
    corner = (cx, cy, a0) => {
      for (let i = 0; i < bend; i++) {
        const a = a0 + (i / bend) * (Math.PI / 2)
        P.push([cx + Math.cos(a) * (r - inside), cy + Math.sin(a) * (r - inside)])
      }
    },
    hump = k => Math.sin(Math.PI * k),
    {sin, PI} = Math
  corner(r, r, PI)
  side(r, 0, w - r, 0, 16, k => hump(k) * (6 * sin(k * 9 + 0.6) - 2))
  corner(w - r, r, -PI / 2)
  side(w, r, w, h - r, 12, k => hump(k) * (9 * sin(k * 7.5 + 1.2) - 7))
  corner(w - r, h - r, 0)
  side(w - r, h, r, h, 16, k => hump(k) * (3.4 * sin(k * 10 + 2) + 1))
  corner(r, h - r, PI / 2)
  side(0, h - r, 0, r, 12, k => hump(k) * (9 * sin(k * 7 + 0.4) - 7))
  return P
}
const outline = (...a) => smooth(points(...a))
/** A stream of light that follows the edge. */
const stream = (w, h, inside, wide, from, long) => ribbon(points(w, h, inside, 18), points(w, h, inside + 10, 18), wide, from, long)
/** A lazy wave from one side of the vessel to the other, for the light on its floor. */
const wave = (w, y, a, turns, shift) => {
  let d = ''
  for (let i = 0; i <= 80; i++) {
    const k = i / 80,
      v = y + a * Math.sin(k * Math.PI * 2 * turns + shift) + a * 0.45 * Math.sin(k * Math.PI * 4.6 * turns + shift * 2)
    d += `${i ? 'L' : 'M'}${(k * w).toFixed(1)} ${v.toFixed(1)}`
  }
  return d
}
// Bubbles that cling to the wall: how far down, how far in, how large.
const BUBBLES = [[0, 0.12, 19, 10], [0, 0.16, 25, 3.4], [0, 0.35, 21, 7], [0, 0.4, 24, 2.8], [0, 0.55, 19, 3.2], [0, 0.71, 20, 4.6], [0, 0.755, 17, 9.5], [0, 0.815, 14, 6], [1, 0.125, 21, 6], [1, 0.19, 24, 3], [1, 0.565, 18, 3], [1, 0.62, 17, 8], [1, 0.665, 22, 3], [1, 0.905, 58, 13], [1, 0.885, 92, 3.6]]
const STREAMS = [
  [13, 13, 0.96, 0.17, 0.3, 'li'], [14, 14, 0.33, 0.16, 0.3, 'li'], [14, 14, 0.62, 0.12, 0.3, 'li'], [13, 12, 0.85, 0.12, 0.3, 'li'],
  [5, 5, 0.03, 0.1, 1, 'ho'], [7, 4, 0.17, 0.07, 0.9, 'ho'], [5, 5.5, 0.27, 0.05, 1, 'ho'], [9, 4, 0.31, 0.12, 1, 'ho'], [5, 5, 0.4, 0.09, 1, 'ho'], [6, 6, 0.5, 0.13, 1, 'ho'], [5, 5, 0.66, 0.09, 1, 'ho'], [8, 5, 0.77, 0.1, 1, 'ho'], [5, 6, 0.87, 0.05, 1, 'ho'], [9, 4, 0.93, 0.06, 0.9, 'ho'],
  [10, 2.6, 0.0, 0.15, 0.95, 'wh'], [8, 2.6, 0.2, 0.09, 0.95, 'wh'], [14, 2.2, 0.28, 0.13, 0.85, 'wh'], [7, 3, 0.37, 0.06, 1, 'wh'], [11, 2.4, 0.45, 0.14, 0.8, 'wh'], [8, 2.8, 0.6, 0.09, 0.95, 'wh'], [12, 2.4, 0.74, 0.13, 0.9, 'wh'], [6, 3, 0.9, 0.07, 1, 'wh'],
  [21, 1.8, 0.05, 0.1, 0.55, 'wh'], [22, 1.8, 0.3, 0.09, 0.6, 'wh'], [21, 1.8, 0.8, 0.11, 0.6, 'wh'],
  [16, 4, 0.25, 0.05, 0.8, 'aq'], [15, 4, 0.955, 0.05, 0.8, 'aq'], [15, 4, 0.7, 0.05, 0.6, 'aq'], [16, 3.4, 0.13, 0.05, 0.6, 'aq'],
]
let made = 0

/** Lays the vessel behind the words of `el` and keeps it the size of `el`. Returns a function that lets it go. */
export function vessel(el) {
  const id = 'cv' + ++made,
    s = svg('svg', {class: 'c-vessel', 'aria-hidden': 'true'})
  s.innerHTML = `<defs>
<linearGradient id="${id}b" x1="0" y1="0" x2=".08" y2="1"><stop offset="0" class="v0"/><stop offset=".2" class="v1"/><stop offset=".62" class="v2"/><stop offset="1" class="v3"/></linearGradient>
<linearGradient id="${id}r" x1="0" y1="0" x2="1" y2="1"><stop offset="0" class="r0"/><stop offset=".22" class="r1"/><stop offset=".45" class="r2"/><stop offset=".6" class="r1"/><stop offset=".8" class="r2"/><stop offset="1" class="r0"/></linearGradient>
<linearGradient id="${id}w" x1="0" y1="0" x2="1" y2="0"><stop offset="0" class="w0"/><stop offset=".2" class="w1"/><stop offset=".5" class="w2"/><stop offset=".8" class="w1"/><stop offset="1" class="w0"/></linearGradient>
<linearGradient id="${id}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="f0"/><stop offset="1" class="f1"/></linearGradient>
<radialGradient id="${id}s"><stop offset="0" stop-color="#fff"/><stop offset=".14" stop-color="#fffbe2"/><stop offset=".34" class="s1"/><stop offset="1" class="s0"/></radialGradient>
<radialGradient id="${id}o" cx=".5" cy=".5"><stop offset=".55" stop-color="#fff" stop-opacity=".06"/><stop offset=".9" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity=".85"/></radialGradient>
<clipPath id="${id}c"><path class="edge"/></clipPath></defs>
<path class="edge body" fill="url(#${id}b)"/><g class="light" clip-path="url(#${id}c)"><path class="edge soak"/><path class="edge soak two"/><path class="sheet" fill="url(#${id}f)"/><path class="sheet b" fill="url(#${id}f)"/>
<path class="thread" stroke="url(#${id}w)"/><path class="thread b" stroke="url(#${id}w)"/><path class="thread c" stroke="url(#${id}w)"/><g class="glints" fill="url(#${id}s)"></g></g>
<g class="streams"></g><path class="edge glow" stroke="url(#${id}r)"/><path class="edge rim" stroke="url(#${id}r)"/><path class="edge line"/><g class="sparks" fill="url(#${id}s)"></g><g class="beads"></g>`
  el.prepend(s)
  const q = c => s.querySelector('.' + c),
    dot = (x, y, rx, ry, o) => `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" opacity="${o}"/>`
  let was = ''
  const fit = () => {
    const w = el.offsetWidth,
      h = el.offsetHeight
    if (!w || !h || was === w + 'x' + h) return
    was = w + 'x' + h
    const u = Math.min(w / 1225, h / 652),
      e = outline(w, h)
    s.setAttribute('viewBox', `0 0 ${w} ${h}`)
    for (const p of s.querySelectorAll('.edge')) p.setAttribute('d', e)
    // Inside the wall light runs in several streams: [how far in, width, where it begins and how long it is in parts of the way round, how bright, color].
    q('streams').innerHTML = STREAMS.map(([deep, wide, from, long, o, c]) => `<path class="${c}" d="${stream(w, h, deep * u, wide * u, from, long)}" opacity="${o}"/>`).join('')
    const [a, b, c] = [wave(w, h - 36 * u, 17 * u, 1.75, 2.2), wave(w, h - 27 * u, 14 * u, 2.1, 0.2), wave(w, h - 17 * u, 7 * u, 2.6, 4)]
    ;[...s.querySelectorAll('.thread')].forEach((p, i) => p.setAttribute('d', [a, b, c][i]))
    ;[...s.querySelectorAll('.sheet')].forEach((p, i) => p.setAttribute('d', [a, b][i] + `L${w} ${h}L0 ${h}Z`))
    q('glints').innerHTML = [[0.13, 9, 60, 14, 0.9], [0.235, 12, 80, 24, 1], [0.33, 30, 34, 9, 0.8], [0.47, 13, 90, 26, 1], [0.585, 33, 46, 12, 0.9], [0.69, 11, 84, 24, 1], [0.83, 20, 60, 15, 0.9], [0.93, 40, 40, 11, 0.8]].map(([x, y, rx, ry, o]) => dot(x * w, h - y * u, rx * u, ry * u, o)).join('')
    q('sparks').innerHTML = [[0.31, 1, 90, 7], [0.7, 0, 110, 7], [0.955, 9, 26, 8], [0.03, 17, 14, 14], [0.99, 60, 7, 40]].map(([x, y, rx, ry]) => dot(x * w, y * u, rx * u, ry * u, 0.95)).join('') + dot(w * 0.02, h * 0.62, 6 * u, 60 * u, 0.7) + dot(w - 9 * u, h * 0.73, 6 * u, 60 * u, 0.7)
    q('beads').innerHTML = BUBBLES.map(([right, y, x, r]) => {
      const cx = right ? w - x * u : x * u,
        cy = y * h,
        R = r * u
      return `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${R.toFixed(1)}" fill="url(#${id}o)"/><circle cx="${(cx - R * 0.36).toFixed(1)}" cy="${(cy - R * 0.38).toFixed(1)}" r="${(R * 0.2).toFixed(1)}" fill="#fff"/>`
    }).join('')
  }
  const o = new ResizeObserver(fit)
  o.observe(el)
  fit()
  return () => o.disconnect()
}

export const catalogCss = `
.dw-catalog{--lilac:#cbb2ff;--gold:color-mix(in srgb,var(--c) 45%,#ffe29a);--hot:color-mix(in srgb,var(--gold) 50%,#ffb038);--slot:max(76px,calc(114*var(--u)));display:grid;place-items:center;grid-template-rows:minmax(0,1fr);padding:var(--s-32) var(--s-24)}
.dw-catalog:not(.dw-night,.dw-strong){background:radial-gradient(4.2% 0.43% at 5% 96.6%,#ffd9a8,color-mix(in srgb,color-mix(in srgb,var(--hot) 60%,#ff7a5a) 62%,transparent) 36%,transparent),radial-gradient(2.8% 0.31% at 5.5% 98.6%,#ffd9a8,color-mix(in srgb,color-mix(in srgb,var(--hot) 60%,#ff7a5a) 62%,transparent) 36%,transparent),radial-gradient(2.2% 0.25% at 14% 97.4%,#ffd9a8,color-mix(in srgb,color-mix(in srgb,var(--hot) 60%,#ff7a5a) 62%,transparent) 36%,transparent),radial-gradient(5.8% 0.50% at 25% 96.6%,#ffd9a8,color-mix(in srgb,color-mix(in srgb,var(--hot) 60%,#ff7a5a) 62%,transparent) 36%,transparent),radial-gradient(3.8% 0.31% at 24% 98.8%,#ffd9a8,color-mix(in srgb,color-mix(in srgb,var(--hot) 60%,#ff7a5a) 62%,transparent) 36%,transparent),radial-gradient(3.0% 0.28% at 36% 97.8%,#ffd9a8,color-mix(in srgb,color-mix(in srgb,var(--hot) 60%,#ff7a5a) 62%,transparent) 36%,transparent),radial-gradient(5.0% 0.43% at 47.5% 96.6%,#ffd9a8,color-mix(in srgb,color-mix(in srgb,var(--hot) 60%,#ff7a5a) 62%,transparent) 36%,transparent),radial-gradient(3.0% 0.31% at 48.5% 98.7%,#ffd9a8,color-mix(in srgb,color-mix(in srgb,var(--hot) 60%,#ff7a5a) 62%,transparent) 36%,transparent),radial-gradient(2.5% 0.25% at 58% 97.6%,#ffd9a8,color-mix(in srgb,color-mix(in srgb,var(--hot) 60%,#ff7a5a) 62%,transparent) 36%,transparent),radial-gradient(6.0% 0.50% at 69% 96.6%,#ffd9a8,color-mix(in srgb,color-mix(in srgb,var(--hot) 60%,#ff7a5a) 62%,transparent) 36%,transparent),radial-gradient(3.8% 0.31% at 70% 98.7%,#ffd9a8,color-mix(in srgb,color-mix(in srgb,var(--hot) 60%,#ff7a5a) 62%,transparent) 36%,transparent),radial-gradient(2.5% 0.25% at 80% 97.7%,#ffd9a8,color-mix(in srgb,color-mix(in srgb,var(--hot) 60%,#ff7a5a) 62%,transparent) 36%,transparent),radial-gradient(5.5% 0.43% at 88% 96.7%,#ffd9a8,color-mix(in srgb,color-mix(in srgb,var(--hot) 60%,#ff7a5a) 62%,transparent) 36%,transparent),radial-gradient(3.2% 0.31% at 87% 98.8%,#ffd9a8,color-mix(in srgb,color-mix(in srgb,var(--hot) 60%,#ff7a5a) 62%,transparent) 36%,transparent),radial-gradient(2.5% 0.31% at 97% 97.6%,#ffd9a8,color-mix(in srgb,color-mix(in srgb,var(--hot) 60%,#ff7a5a) 62%,transparent) 36%,transparent),radial-gradient(70% 16% at 50% 56%,color-mix(in srgb,var(--hot) 40%,transparent),transparent),linear-gradient(color-mix(in srgb,var(--deep) 26%,#232064e8),color-mix(in srgb,var(--deep) 14%,#80528fc0) 50%,color-mix(in srgb,var(--deep) 20%,#4a3c8cb0) 62%,color-mix(in srgb,var(--deep) 26%,#1f2468cc))} /* own: the sky dims behind the glass, so that its edge can shine */
.dw-catalog:not(.dw-night,.dw-strong)>.dw-pane{--ink:#24103a}
.dw-catalog.dw-night{--gold:color-mix(in srgb,var(--rim-b) 60%,#ffe29a)}
.dw-catalog>.dw-pane.full{position:relative;isolation:isolate;width:min(calc(1226*var(--u)),100%);max-height:100%;height:calc(100% - 12*var(--u));display:flex;flex-direction:column;gap:var(--s-8);padding:var(--s-16) var(--s-48) var(--s-20) var(--s-48);animation:dwin var(--open) both}
.dw-catalog>.dw-pane.none{width:min(calc(620*var(--u)),100%);height:auto;max-height:100%}
.dw-catalog>.dw-pane.none .top{padding-inline:var(--s-12)}
/* The vessel: lilac where the sky lies on it, the glass of the hour below, and gold where the light has sunk. */
.c-vessel{position:absolute;inset:0;width:100%;height:100%;z-index:-1;overflow:visible;pointer-events:none;filter:drop-shadow(0 0 calc(9*var(--u)) color-mix(in srgb,var(--hot) 80%,transparent)) drop-shadow(0 calc(12*var(--u)) calc(20*var(--u)) color-mix(in srgb,var(--deep) 46%,transparent))}
.c-vessel{--rose:#d98f96}.c-vessel .v0{stop-color:color-mix(in srgb,color-mix(in srgb,var(--b) 56%,var(--rose)) 52%,var(--lilac))}.c-vessel .v1{stop-color:color-mix(in srgb,color-mix(in srgb,var(--b) 50%,var(--rose)) 86%,var(--lilac))}.c-vessel .v2{stop-color:color-mix(in srgb,color-mix(in srgb,var(--b) 38%,var(--rose)) 78%,var(--c))}.c-vessel .v3{stop-color:color-mix(in srgb,var(--rose) 34%,var(--c))} /* own: the rose the light turns to inside thick glass */
.dw-night .c-vessel{--rose:var(--b)}.dw-night .c-vessel .v0{stop-color:color-mix(in srgb,var(--a) 88%,var(--lilac))}.dw-night .c-vessel .v1{stop-color:color-mix(in srgb,var(--a) 45%,var(--b))}
.c-vessel path{fill:none}.c-vessel .body{fill:revert-layer}
.c-vessel .soak{stroke:color-mix(in srgb,var(--lilac) 82%,var(--rim-b));stroke-width:calc(84*var(--u));stroke-opacity:.5;filter:blur(calc(13*var(--u)))}.c-vessel .soak.two{stroke:#fff;stroke-width:calc(16*var(--u));stroke-opacity:.5;filter:blur(calc(4*var(--u)))}
.dw-night .c-vessel .soak.two{stroke:var(--rim-b);stroke-opacity:.16}
.c-vessel .f0{stop-color:color-mix(in srgb,var(--lilac) 55%,#fff);stop-opacity:.6}.c-vessel .f1{stop-color:var(--hot);stop-opacity:.78}
.dw-night .c-vessel .f0{stop-opacity:.05}.dw-night .c-vessel .f1{stop-opacity:.2}
.c-vessel .thread{stroke-width:calc(3*var(--u));filter:drop-shadow(0 0 calc(3*var(--u)) var(--hot))}.c-vessel .thread.b{stroke-width:calc(2.2*var(--u))}.c-vessel .thread.c{stroke-width:calc(1.6*var(--u))}
.c-vessel .w0{stop-color:var(--lilac);stop-opacity:.5}.c-vessel .w1{stop-color:#fff}.c-vessel .w2{stop-color:color-mix(in srgb,var(--gold) 60%,#fff)}
.c-vessel .s1{stop-color:color-mix(in srgb,var(--hot) 80%,#fff);stop-opacity:.9}.c-vessel .s0{stop-color:var(--hot);stop-opacity:0}
.c-vessel .r0{stop-color:color-mix(in srgb,var(--lilac) 80%,var(--rim-b))}.c-vessel .r1{stop-color:color-mix(in srgb,var(--lilac) 45%,var(--gold))}.c-vessel .r2{stop-color:color-mix(in srgb,var(--gold) 80%,#fff)}
.c-vessel .glow{stroke-width:calc(15*var(--u));stroke-opacity:.34}.c-vessel .rim{stroke-width:calc(4.6*var(--u))}.c-vessel .line{stroke:#fffaf2;stroke-width:calc(1.8*var(--u));stroke-opacity:.95}
.c-vessel .li{fill:var(--lilac)}.c-vessel .ho{fill:color-mix(in srgb,var(--hot) 62%,#ff9a6a)}.c-vessel .wh{fill:#fff8f0}.c-vessel .aq{fill:#a9d8ff} /* own: what a bubble's skin does to light */
.dw-night .c-vessel .line{stroke-opacity:.75}.dw-night .c-vessel .streams{opacity:.4}.dw-night .c-vessel .ho{fill:var(--rim-b)}.dw-night .c-vessel :is(.glints,.sparks){opacity:.5}.dw-night .c-vessel .beads{opacity:.55}.dw-night .c-vessel .thread{opacity:.4}.dw-night .c-vessel .soak{stroke-opacity:.2}
.dw-strong .c-vessel :is(.light,.sparks,.beads,.glow,.streams){display:none}.dw-strong .c-vessel :is(.v0,.v1,.v2,.v3){stop-color:var(--b)}.dw-strong .c-vessel .rim{stroke:var(--rim-b)}

.dw-catalog .full .top{margin-top:var(--s-6)}.dw-catalog .top{display:flex;align-items:baseline;gap:var(--s-16);padding-inline:var(--s-6)}.dw-catalog .top .dw-dim{flex:1;min-width:0}.dw-catalog .full .top .dw-dim{font:var(--f-body);color:var(--ink)}.dw-catalog .full .top h2{font:var(--f-hero)}.dw-catalog .full .top :is(h2,.n){color:var(--ink)}
.dw-catalog .top .n{font:var(--f-head);white-space:nowrap;margin-left:auto}.dw-catalog .top .n .dw-num{vertical-align:baseline;overflow:visible;clip-path:inset(0)}
.dw-catalog .main{flex:1;min-height:0;display:flex;gap:var(--s-20)}
.dw-catalog .all{flex:1;min-width:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(max(84px,calc(125*var(--u))),1fr));gap:max(8px,calc(10*var(--u))) 0;justify-items:center;align-content:start;padding:var(--s-12) var(--s-8);margin:calc(-1*var(--s-4)) 0 0 calc(-1*var(--s-24))} /* own: two targets are never nearer than 8 px */

/* A slot is a round glass set into the vessel. Filled, it is lit from within; empty, it is only an edge that holds a little light. */
.dew .c-toy{display:grid;place-items:center;width:calc(var(--slot));height:calc(var(--slot));grid-template:minmax(0,1fr)/minmax(0,1fr);padding:calc(var(--slot)*.11);border-radius:50%;isolation:isolate;transition:transform var(--pop);
background:radial-gradient(ellipse 74% 42% at 50% 97%,color-mix(in srgb,var(--gold) 66%,#fff0),transparent),linear-gradient(170deg,#ffffff38,color-mix(in srgb,var(--rim-b) 13%,transparent) 46%,color-mix(in srgb,var(--c) 40%,transparent));
box-shadow:inset 0 0 0 max(1px,calc(1.3*var(--u))) color-mix(in srgb,var(--gold) 35%,#fff),inset 0 0 0 calc(4*var(--u)) color-mix(in srgb,var(--gold) 45%,#ffffff40),inset 0 calc(-6*var(--u)) calc(9*var(--u)) color-mix(in srgb,var(--hot) 60%,#fff),inset 0 calc(3*var(--u)) calc(9*var(--u)) #ffffff8c,0 0 0 max(1px,calc(1.2*var(--u))) color-mix(in srgb,var(--rim-b) 42%,transparent),0 0 calc(7*var(--u)) color-mix(in srgb,var(--gold) 60%,transparent),0 calc(2*var(--u)) calc(5*var(--u)) color-mix(in srgb,var(--deep) 20%,transparent)}
.dew .c-toy.has{background:radial-gradient(circle at 50% 46%,color-mix(in srgb,#fff 62%,transparent),color-mix(in srgb,#fff 34%,transparent) 48%,transparent 78%),radial-gradient(ellipse 80% 40% at 50% 99%,color-mix(in srgb,var(--gold) 90%,#fff),transparent),linear-gradient(170deg,#ffffff66,#ffffff1f 50%,color-mix(in srgb,var(--c) 40%,transparent))}
.dew .c-toy:before{content:"";position:absolute;inset:4.5%;border-radius:50%;border:calc(3*var(--u)) solid transparent;border-top-color:#ffffffc8;transform:rotate(-38deg);pointer-events:none;-webkit-mask:linear-gradient(#000,transparent 34%);mask:linear-gradient(#000,transparent 34%)}
.dew .c-toy:after{content:"";position:absolute;inset:7%;border-radius:50%;border:calc(2.2*var(--u)) solid transparent;border-bottom-color:#fff4d8d8;transform:rotate(-24deg);-webkit-mask:linear-gradient(transparent 78%,#000);mask:linear-gradient(transparent 78%,#000);pointer-events:none}
.dew .c-toy.has:after{display:none}
.dew .c-toy[data-lit]{transform:scale(1.06)}.dew .c-toy.down{transform:scale(1,.92)}
.dw-catalog .dw-ring .line{stroke:#19cde4;stroke-width:calc(9*var(--u))}.dw-catalog .dw-ring .halo{stroke:#2df0ff;stroke-opacity:.5;stroke-width:calc(15*var(--u))}.dw-catalog .dw-ring .edge{stroke:#5ff4ff;stroke-width:calc(5*var(--u))}.dw-catalog .dw-ring .core{stroke-width:calc(2*var(--u))}.dw-night.dw-catalog .dw-ring .line,.dw-strong .dw-ring .line{stroke:#0a8c9d}.dw-strong .dw-ring .line{stroke-width:calc(9*var(--u))} /* own: neon, a drawing */
/* Chosen: the whole glass glows. The ring runs along its edge. */
.dew .c-toy[data-lit]{box-shadow:inset 0 0 0 calc(1.6*var(--u)) #d8ffff,inset 0 0 calc(18*var(--u)) calc(4*var(--u)) #35dff0c0,0 0 0 calc(8*var(--u)) #22d3ea,0 0 calc(16*var(--u)) calc(12*var(--u)) #1fdcf0b0} /* own: bright water, as on every chosen thing */
.dw-strong .c-toy[data-lit]{box-shadow:inset 0 0 0 calc(3*var(--u)) var(--ink)}
.dw-night .c-toy{background:radial-gradient(ellipse 74% 42% at 50% 97%,color-mix(in srgb,var(--rim-b) 34%,transparent),transparent),linear-gradient(170deg,#ffffff24,#ffffff08 46%,color-mix(in srgb,var(--well) 40%,transparent));box-shadow:inset 0 0 0 max(1px,calc(1.3*var(--u))) color-mix(in srgb,var(--rim-b) 66%,transparent),inset 0 0 calc(10*var(--u)) color-mix(in srgb,var(--rim-b) 34%,transparent),0 calc(2*var(--u)) calc(5*var(--u)) color-mix(in srgb,var(--deep) 50%,transparent)}
.dew.dw-night .c-toy.has{background:radial-gradient(circle at 50% 46%,color-mix(in srgb,var(--focus-a) 78%,transparent),color-mix(in srgb,var(--rim-b) 34%,transparent) 52%,transparent 78%),linear-gradient(170deg,#ffffff24,#ffffff08)}
.dw-night .c-toy:before{opacity:.5}.dw-night .c-toy:after{opacity:.4}
.dw-strong .c-toy{box-shadow:inset 0 0 0 calc(2*var(--u)) var(--dim)}.dw-strong .c-toy:is(:before,:after){display:none}

.c-toy .toy,.c-page .toy{grid-area:1/1;max-width:100%;max-height:100%;object-fit:contain}
/* A toy is a glossy pack: a slanted light lies on it, cut to its own shape. */
.c-pack{grid-area:1/1;position:relative;display:grid;place-items:center;width:100%;height:100%;min-height:0;filter:saturate(1.14) contrast(1.05) drop-shadow(0 calc(3*var(--u)) calc(2.4*var(--u)) color-mix(in srgb,var(--deep) 42%,transparent));animation:dwin var(--pop) both}
.c-pack img{display:block;width:100%;height:100%;object-fit:contain;min-height:0;grid-area:1/1}
.c-pack .gloss{grid-area:1/1;width:100%;height:100%;-webkit-mask:var(--of) center/contain no-repeat;mask:var(--of) center/contain no-repeat;background:linear-gradient(112deg,transparent 33%,#ffffff6b 36%,#ffffff2e 47%,transparent 48.5%,transparent 53%,#ffffff38 54.5%,transparent 58%),linear-gradient(#ffffff3d,transparent 32%,transparent 72%,color-mix(in srgb,var(--c) 15%,transparent))}
i.toy{width:78%;aspect-ratio:1;background:linear-gradient(color-mix(in srgb,var(--ink) 40%,var(--b)),color-mix(in srgb,var(--ink) 48%,var(--b)));opacity:.82;-webkit-mask:var(--of) center/contain no-repeat;mask:var(--of) center/contain no-repeat}
.dw-strong i.toy{background:var(--dim);opacity:1}
/* How often: a bead of clear glass at the edge of the slot. */
.c-toy .times{--edge:color-mix(in srgb,var(--a) 82%,#fff);position:absolute;right:-1%;bottom:2%;font:var(--f-title);line-height:1;color:var(--ink);text-shadow:0 0 calc(3*var(--u)) var(--edge),0 0 calc(3*var(--u)) var(--edge),0 0 calc(4*var(--u)) var(--edge),0 0 calc(6*var(--u)) var(--edge),1px 1px 0 var(--edge),-1px -1px 0 var(--edge),1px -1px 0 var(--edge),-1px 1px 0 var(--edge)}
.c-toy[data-lit] .times{right:-9%;bottom:-6%}
.dw-night .c-toy .times{--edge:var(--deep)}

/* The page of one toy: a card of clearer glass with a small sun behind the pack. */
.c-page{color:color-mix(in srgb,var(--ink) 60%,#1a0630);position:relative;isolation:isolate;display:none;flex:none;width:calc(318*var(--u));margin:var(--s-4) calc(-1*var(--s-8)) var(--s-8) 0;overflow:clip;padding:var(--s-16) var(--s-20) var(--s-20);flex-direction:column;align-items:center;justify-content:flex-end;gap:var(--s-12);text-align:center;border-radius:calc(30*var(--u));background:radial-gradient(ellipse 90% 40% at 50% 100%,color-mix(in srgb,var(--gold) 55%,transparent),transparent),linear-gradient(color-mix(in srgb,var(--a) 88%,transparent),color-mix(in srgb,color-mix(in srgb,var(--b) 80%,#e8a99c) 80%,transparent));
box-shadow:inset 0 0 0 calc(1.6*var(--u)) #fff,inset 0 0 0 calc(4.5*var(--u)) color-mix(in srgb,var(--gold) 46%,transparent),inset 0 0 0 calc(5.6*var(--u)) #ffffffb0,inset 0 0 calc(18*var(--u)) #ffffffa0,0 0 0 calc(1.2*var(--u)) color-mix(in srgb,var(--rim-b) 55%,var(--gold)),0 calc(3*var(--u)) calc(12*var(--u)) color-mix(in srgb,var(--deep) 22%,transparent)}
.dw-night .c-page{color:var(--ink);background:linear-gradient(var(--a),var(--b));box-shadow:inset 0 0 0 calc(1.4*var(--u)) color-mix(in srgb,var(--rim-a) 70%,transparent),inset 0 0 calc(18*var(--u)) color-mix(in srgb,var(--rim-b) 36%,transparent),0 0 0 calc(1.4*var(--u)) var(--rim-b)}
.c-page .show{position:relative;display:grid;place-items:center;grid-template:minmax(0,1fr)/minmax(0,1fr);width:100%;flex:1;min-height:0;max-height:calc(330*var(--u));padding:var(--s-24) var(--s-12) var(--s-48)}
.c-sun{position:absolute;left:50%;top:44%;width:calc(330*var(--u));aspect-ratio:1;transform:translate(-50%,-50%);pointer-events:none;z-index:-1;background:radial-gradient(closest-side,#fff 24%,color-mix(in srgb,var(--sun) 70%,#fff) 46%,color-mix(in srgb,var(--sun) 46%,transparent) 66%,transparent)}
.c-sun:before{content:"";position:absolute;inset:-9%;background:conic-gradient(from 4deg,#ffffff70 0,#fff0 5deg 17deg,#ffffff58 19deg,#fff0 23deg 41deg,#ffffff80 44deg,#fff0 48deg 66deg,#ffffff50 70deg,#fff0 73deg 101deg,#ffffff70 104deg,#fff0 109deg 128deg,#ffffff48 131deg,#fff0 134deg 163deg,#ffffff6a 167deg,#fff0 171deg 199deg,#ffffff50 202deg,#fff0 206deg 221deg,#ffffff7a 226deg,#fff0 230deg 252deg,#ffffff58 255deg,#fff0 259deg 281deg,#ffffff78 285deg,#fff0 290deg 312deg,#ffffff50 316deg,#fff0 320deg 334deg,#ffffff60 338deg,#fff0 342deg 356deg,#ffffff70);-webkit-mask:radial-gradient(closest-side,#000 34%,transparent);mask:radial-gradient(closest-side,#000 34%,transparent)}
.dw-catalog{--sun:#ffd25e}.dw-night .c-sun{opacity:.5}.dw-strong .c-sun{display:none}
.c-star{position:absolute;width:calc(15*var(--u));aspect-ratio:1;background:#fff;clip-path:polygon(50% 0,57% 43%,100% 50%,57% 57%,50% 100%,43% 57%,0 50%,43% 43%)}
.c-page .c-pack{filter:saturate(1.16) contrast(1.05) drop-shadow(0 calc(9*var(--u)) calc(7*var(--u)) color-mix(in srgb,var(--deep) 38%,transparent))}
.c-page .c-pack>*{transform:scale(1.14)}
/* The pictures leave air around the toy. */
.c-toy .c-pack>*{transform:scale(1.16)}
/* The floor of the card is polished. */
.c-mirror{position:absolute;left:var(--s-12);right:var(--s-12);bottom:0;height:calc(52*var(--u));overflow:hidden;opacity:.3;-webkit-mask:linear-gradient(#000,transparent 82%);mask:linear-gradient(#000,transparent 82%);pointer-events:none}
.c-mirror img{position:absolute;left:0;bottom:calc(100% + 22*var(--u));width:100%;transform:scaleY(-1);transform-origin:50% 100%}
.c-page i.toy{height:74%;width:auto}
.c-page .show.fresh>.toy,.c-page .show.fresh>.c-pack{animation:dwin var(--pop) both}.show.hop>:is(.toy,.c-pack){animation:chop calc(var(--slow)*2.6) ease-out}@keyframes chop{0%{transform:scale(1.14,.82) translateY(6%)}45%{transform:scale(.94,1.08) translateY(-11%) rotate(-4deg)}100%{transform:none}}
.c-page h3{font:var(--f-head);font-size:calc(25*var(--t));text-wrap:balance}.c-home{display:flex;align-items:center;gap:var(--s-12);text-align:left;font:var(--f-title)}.c-home small{display:block;font:var(--f-body);color:var(--ink)}.c-home .dw-land{width:calc(52*var(--u));height:calc(52*var(--u))}.c-page>.dw-dim{font:var(--f-body);font-size:calc(17.5*var(--t));color:var(--ink)}

.dw-catalog .full .foot{margin-top:calc(-12*var(--u));position:relative;z-index:1}.dw-catalog .foot{display:flex;align-items:center;gap:var(--s-24)}.dw-catalog .full .foot .dw-button{font:var(--f-title);padding:var(--s-12) var(--s-32) calc(var(--s-12) + var(--sink)) var(--s-24);margin-left:calc(-1*var(--s-8))}.dw-catalog .foot .dw-icon circle{display:none}.dw-catalog .foot .dw-icon .l{stroke-width:2.8}
.dw-catalog .foot .now{flex:1;min-width:0;text-align:right}.foot .now{padding-right:var(--s-8)}.foot .now b{font:var(--f-label);display:block}
@media(min-width:1200px){.c-page{display:flex}.dw-catalog .foot .now{display:none}}
@media(max-height:520px){.c-vessel :is(.thread,.glints,.beads){display:none}/* words lie there */.dw-catalog{padding:var(--s-16) var(--s-24)}.dw-catalog>.dw-pane.full{padding:var(--s-16) var(--s-48) var(--s-16);gap:var(--s-6)}.dw-catalog .full .top h2{font:var(--f-head)}.dw-catalog .top .n{font:var(--f-title)}.dw-catalog .full .foot .dw-button{font:var(--f-label)}}`
