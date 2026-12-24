// How the catalog looks: one large vessel of glass whose edge has caught the light of the hour, round slots, and a page with the toy in its own sun.
// Everything is painted once. Nothing here moves by itself.
import {svg} from './skin.mjs'
import {smooth} from './shapes.mjs'

/** The outline of the vessel: a round box whose sides are never quite straight. in: how far inside its edge. */
function outline(w, h, inside = 0) {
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
      for (let i = 0; i < 6; i++) {
        const a = a0 + (i / 6) * (Math.PI / 2)
        P.push([cx + Math.cos(a) * (r - inside), cy + Math.sin(a) * (r - inside)])
      }
    },
    hump = k => Math.sin(Math.PI * k),
    {sin, PI} = Math
  corner(r, r, PI)
  side(r, 0, w - r, 0, 16, k => hump(k) * (3 * sin(k * 9 + 0.6) - 1))
  corner(w - r, r, -PI / 2)
  side(w, r, w, h - r, 12, k => hump(k) * (6 * sin(k * 7.5 + 1.2) - 4))
  corner(w - r, h - r, 0)
  side(w - r, h, r, h, 16, k => hump(k) * (3.4 * sin(k * 10 + 2) + 1))
  corner(r, h - r, PI / 2)
  side(0, h - r, 0, r, 12, k => hump(k) * (6 * sin(k * 7 + 0.4) - 4))
  return smooth(P)
}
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
<radialGradient id="${id}s"><stop offset="0" stop-color="#fff"/><stop offset=".3" class="s1"/><stop offset="1" class="s0"/></radialGradient>
<radialGradient id="${id}o" cx=".5" cy=".5"><stop offset=".55" stop-color="#fff" stop-opacity=".06"/><stop offset=".9" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity=".85"/></radialGradient>
<clipPath id="${id}c"><path class="edge"/></clipPath></defs>
<path class="edge body" fill="url(#${id}b)"/><g class="light" clip-path="url(#${id}c)"><path class="edge soak"/><path class="edge soak two"/><path class="sheet" fill="url(#${id}f)"/><path class="sheet b" fill="url(#${id}f)"/>
<path class="thread" stroke="url(#${id}w)"/><path class="thread b" stroke="url(#${id}w)"/><path class="thread c" stroke="url(#${id}w)"/><g class="glints" fill="url(#${id}s)"></g></g>
<path class="inner"/><path class="edge glow" stroke="url(#${id}r)"/><path class="edge rim" stroke="url(#${id}r)"/><path class="edge line"/><g class="sparks" fill="url(#${id}s)"></g><g class="beads"></g>`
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
    q('inner').setAttribute('d', outline(w, h, 9 * u))
    const [a, b, c] = [wave(w, h - 36 * u, 17 * u, 1.75, 2.2), wave(w, h - 27 * u, 14 * u, 2.1, 0.2), wave(w, h - 17 * u, 7 * u, 2.6, 4)]
    ;[...s.querySelectorAll('.thread')].forEach((p, i) => p.setAttribute('d', [a, b, c][i]))
    ;[...s.querySelectorAll('.sheet')].forEach((p, i) => p.setAttribute('d', [a, b][i] + `L${w} ${h}L0 ${h}Z`))
    q('glints').innerHTML = [[0.13, 9, 70, 12, 0.9], [0.235, 12, 100, 19, 1], [0.33, 30, 40, 6, 0.6], [0.47, 13, 130, 20, 1], [0.585, 33, 60, 7, 0.75], [0.69, 11, 105, 18, 1], [0.83, 20, 80, 11, 0.8], [0.93, 40, 50, 8, 0.6]].map(([x, y, rx, ry, o]) => dot(x * w, h - y * u, rx * u, ry * u, o)).join('')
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
.dw-catalog{--lilac:#cbb2ff;--gold:color-mix(in srgb,var(--c) 45%,#ffe29a);--hot:color-mix(in srgb,var(--gold) 50%,#ffb038);--slot:max(76px,108*var(--u));display:grid;place-items:center;grid-template-rows:minmax(0,1fr);padding:var(--s-32) var(--s-24)}
.dw-catalog.dw-night{--gold:color-mix(in srgb,var(--rim-b) 60%,#ffe29a)}
.dw-catalog>.dw-pane.full{position:relative;isolation:isolate;width:min(calc(1226*var(--u)),100%);max-height:100%;height:100%;display:flex;flex-direction:column;gap:var(--s-8);padding:var(--s-20) var(--s-48) var(--s-20) var(--s-48);animation:dwin var(--open) both}
.dw-catalog>.dw-pane.none{width:min(calc(620*var(--u)),100%);height:auto;max-height:100%}
.dw-catalog>.dw-pane.none .top{padding-inline:var(--s-12)}
/* The vessel: lilac where the sky lies on it, the glass of the hour below, and gold where the light has sunk. */
.c-vessel{position:absolute;inset:0;width:100%;height:100%;z-index:-1;overflow:visible;pointer-events:none;filter:drop-shadow(0 0 calc(8*var(--u)) color-mix(in srgb,var(--gold) 55%,transparent)) drop-shadow(0 calc(12*var(--u)) calc(20*var(--u)) color-mix(in srgb,var(--deep) 46%,transparent))}
.c-vessel .v0{stop-color:color-mix(in srgb,var(--a) 62%,var(--lilac))}.c-vessel .v1{stop-color:color-mix(in srgb,var(--b) 82%,var(--lilac))}.c-vessel .v2{stop-color:color-mix(in srgb,var(--b) 74%,var(--c))}.c-vessel .v3{stop-color:color-mix(in srgb,var(--b) 40%,var(--c))}
.dw-night .c-vessel .v0{stop-color:color-mix(in srgb,var(--a) 88%,var(--lilac))}.dw-night .c-vessel .v1{stop-color:color-mix(in srgb,var(--a) 45%,var(--b))}
.c-vessel path{fill:none}.c-vessel .body{fill:revert-layer}
.c-vessel .soak{stroke:color-mix(in srgb,var(--lilac) 82%,var(--rim-b));stroke-width:calc(84*var(--u));stroke-opacity:.42;filter:blur(calc(13*var(--u)))}.c-vessel .soak.two{stroke:#fff;stroke-width:calc(22*var(--u));stroke-opacity:.6;filter:blur(calc(4*var(--u)))}
.dw-night .c-vessel .soak.two{stroke:var(--rim-b);stroke-opacity:.16}
.c-vessel .f0{stop-color:color-mix(in srgb,var(--lilac) 55%,#fff);stop-opacity:.6}.c-vessel .f1{stop-color:var(--hot);stop-opacity:.6}
.dw-night .c-vessel .f0{stop-opacity:.05}.dw-night .c-vessel .f1{stop-opacity:.2}
.c-vessel .thread{stroke-width:calc(3*var(--u))}.c-vessel .thread.b{stroke-width:calc(2.2*var(--u))}.c-vessel .thread.c{stroke-width:calc(1.6*var(--u))}
.c-vessel .w0{stop-color:var(--lilac);stop-opacity:.5}.c-vessel .w1{stop-color:#fff}.c-vessel .w2{stop-color:color-mix(in srgb,var(--gold) 60%,#fff)}
.c-vessel .s1{stop-color:color-mix(in srgb,var(--hot) 80%,#fff);stop-opacity:.9}.c-vessel .s0{stop-color:var(--hot);stop-opacity:0}
.c-vessel .r0{stop-color:color-mix(in srgb,var(--lilac) 80%,var(--rim-b))}.c-vessel .r1{stop-color:color-mix(in srgb,var(--rim-b) 70%,var(--gold))}.c-vessel .r2{stop-color:color-mix(in srgb,var(--gold) 80%,#fff)}
.c-vessel .glow{stroke-width:calc(10*var(--u));stroke-opacity:.5}.c-vessel .rim{stroke-width:calc(6*var(--u))}.c-vessel .line{stroke:#fff;stroke-width:calc(2.2*var(--u));stroke-opacity:.95}
.c-vessel .inner{stroke:#fff;stroke-width:calc(1.4*var(--u));stroke-opacity:.6}
.dw-night .c-vessel .line{stroke-opacity:.75}.dw-night .c-vessel .inner{stroke-opacity:.22}.dw-night .c-vessel :is(.glints,.sparks){opacity:.5}.dw-night .c-vessel .beads{opacity:.55}.dw-night .c-vessel .thread{opacity:.4}.dw-night .c-vessel .soak{stroke-opacity:.2}
.dw-strong .c-vessel :is(.light,.sparks,.beads,.glow,.inner){display:none}.dw-strong .c-vessel :is(.v0,.v1,.v2,.v3){stop-color:var(--b)}.dw-strong .c-vessel .rim{stroke:var(--rim-b)}

.dw-catalog .top{display:flex;align-items:baseline;gap:var(--s-16);padding-inline:var(--s-6)}.dw-catalog .top .dw-dim{flex:1;min-width:0}.dw-catalog .full .top .dw-dim{font:var(--f-body);color:var(--ink)}.dw-catalog .full .top h2{font:var(--f-hero)}
.dw-catalog .top .n{font:var(--f-head);white-space:nowrap;margin-left:auto}.dw-catalog .top .n .dw-num{vertical-align:baseline;overflow:visible;clip-path:inset(0)}
.dw-catalog .main{flex:1;min-height:0;display:flex;gap:var(--s-20)}
.dw-catalog .all{flex:1;min-width:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(max(84px,calc(122*var(--u))),1fr));gap:max(8px,var(--s-12)) 0;justify-items:center;align-content:start;padding:var(--s-12) var(--s-16);margin:calc(-1*var(--s-4)) 0 0 calc(-1*var(--s-24))} /* own: two targets are never nearer than 8 px */

/* A slot is a round glass set into the vessel. Filled, it is lit from within; empty, it is only an edge that holds a little light. */
.dew .c-toy{display:grid;place-items:center;width:calc(var(--slot));height:calc(var(--slot));grid-template:minmax(0,1fr)/minmax(0,1fr);padding:calc(var(--slot)*.11);border-radius:50%;isolation:isolate;transition:transform var(--pop);
background:radial-gradient(ellipse 74% 42% at 50% 97%,color-mix(in srgb,var(--gold) 66%,#fff0),transparent),linear-gradient(170deg,#ffffff42,color-mix(in srgb,var(--rim-b) 13%,transparent) 46%,color-mix(in srgb,var(--c) 40%,transparent));
box-shadow:inset 0 0 0 max(1px,calc(1.3*var(--u))) color-mix(in srgb,var(--gold) 35%,#fff),inset 0 0 0 calc(4*var(--u)) color-mix(in srgb,var(--gold) 45%,#ffffff40),inset 0 calc(-4*var(--u)) calc(11*var(--u)) color-mix(in srgb,var(--hot) 55%,#fff),inset 0 calc(3*var(--u)) calc(9*var(--u)) #ffffff8c,0 0 0 max(1px,calc(1.2*var(--u))) color-mix(in srgb,var(--rim-b) 42%,transparent),0 0 calc(7*var(--u)) color-mix(in srgb,var(--gold) 60%,transparent),0 calc(2*var(--u)) calc(5*var(--u)) color-mix(in srgb,var(--deep) 20%,transparent)}
.dew .c-toy.has{background:radial-gradient(circle at 50% 46%,color-mix(in srgb,#fff 88%,var(--gold)),color-mix(in srgb,#fff 46%,transparent) 48%,transparent 76%),radial-gradient(ellipse 80% 46% at 50% 97%,color-mix(in srgb,var(--gold) 90%,#fff),transparent),linear-gradient(170deg,#ffffff66,#ffffff1f 50%,color-mix(in srgb,var(--c) 40%,transparent))}
.dew .c-toy:before{content:"";position:absolute;inset:4.5%;border-radius:50%;border:calc(3.4*var(--u)) solid transparent;border-top-color:#ffffffe6;transform:rotate(-38deg);pointer-events:none;-webkit-mask:linear-gradient(#000,transparent 34%);mask:linear-gradient(#000,transparent 34%)}
.dew .c-toy:after{content:"";position:absolute;right:14%;bottom:14%;width:26%;height:26%;border-radius:50%;border:calc(2*var(--u)) solid transparent;border-right-color:#ffffffb0;transform:rotate(45deg);pointer-events:none}
.dew .c-toy.has:after{display:none}
.dew .c-toy[data-lit]{transform:scale(1.06)}.dew .c-toy.down{transform:scale(1,.92)}
/* Chosen: the whole glass glows. The ring runs along its edge. */
.dew .c-toy[data-lit]{box-shadow:inset 0 0 0 calc(3*var(--u)) #fff,inset 0 0 calc(16*var(--u)) calc(3*var(--u)) color-mix(in srgb,var(--focus) 80%,transparent),0 0 calc(20*var(--u)) calc(5*var(--u)) color-mix(in srgb,var(--focus) 62%,transparent)}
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
.c-toy .times{position:absolute;right:-2%;bottom:1%;min-width:calc(max(24px,32*var(--u)));padding:var(--s-4) var(--s-6);border-radius:1.2em;text-align:center;font:var(--f-small);line-height:1.1;color:var(--ink);background:linear-gradient(#fff,color-mix(in srgb,var(--a) 70%,var(--gold)));box-shadow:0 0 0 max(1px,calc(1.2*var(--u))) color-mix(in srgb,var(--rim-b) 72%,#fff),inset 0 calc(-2*var(--u)) calc(3*var(--u)) color-mix(in srgb,var(--gold) 70%,transparent),0 calc(2*var(--u)) calc(4*var(--u)) color-mix(in srgb,var(--deep) 34%,transparent)}
.c-toy[data-lit] .times{right:-9%;bottom:-6%}
.dw-night .c-toy .times{background:linear-gradient(var(--a),var(--b));box-shadow:0 0 0 max(1px,calc(1.2*var(--u))) var(--rim-b),0 calc(2*var(--u)) calc(4*var(--u)) var(--deep)}

/* The page of one toy: a card of clearer glass with a small sun behind the pack. */
.c-page{position:relative;isolation:isolate;display:none;flex:none;width:calc(318*var(--u));margin:var(--s-4) calc(-1*var(--s-8)) var(--s-8) 0;overflow:clip;padding:var(--s-16) var(--s-20) var(--s-20);flex-direction:column;align-items:center;justify-content:flex-end;gap:var(--s-12);text-align:center;border-radius:calc(30*var(--u));background:radial-gradient(ellipse 90% 40% at 50% 100%,color-mix(in srgb,var(--gold) 55%,transparent),transparent),linear-gradient(color-mix(in srgb,var(--a) 88%,transparent),color-mix(in srgb,var(--b) 78%,transparent));
box-shadow:inset 0 0 0 calc(1.6*var(--u)) #fff,inset 0 0 0 calc(4.5*var(--u)) color-mix(in srgb,var(--gold) 46%,transparent),inset 0 0 0 calc(5.6*var(--u)) #ffffffb0,inset 0 0 calc(18*var(--u)) #ffffffa0,0 0 0 calc(1.2*var(--u)) color-mix(in srgb,var(--rim-b) 55%,var(--gold)),0 calc(3*var(--u)) calc(12*var(--u)) color-mix(in srgb,var(--deep) 22%,transparent)}
.dw-night .c-page{background:linear-gradient(var(--a),var(--b));box-shadow:inset 0 0 0 calc(1.4*var(--u)) color-mix(in srgb,var(--rim-a) 70%,transparent),inset 0 0 calc(18*var(--u)) color-mix(in srgb,var(--rim-b) 36%,transparent),0 0 0 calc(1.4*var(--u)) var(--rim-b)}
.c-page .show{position:relative;display:grid;place-items:center;grid-template:minmax(0,1fr)/minmax(0,1fr);width:100%;flex:1;min-height:0;max-height:calc(330*var(--u));padding:var(--s-24) var(--s-12) var(--s-48)}
.c-sun{position:absolute;left:50%;top:44%;width:calc(330*var(--u));aspect-ratio:1;transform:translate(-50%,-50%);pointer-events:none;z-index:-1;background:radial-gradient(closest-side,#fff,color-mix(in srgb,var(--sun) 74%,#fff) 40%,color-mix(in srgb,var(--sun) 40%,transparent) 62%,transparent)}
.c-sun:before{content:"";position:absolute;inset:-9%;background:repeating-conic-gradient(from 4deg,#ffffffd0 0 3deg,transparent 7deg 11deg,#ffffff8c 13deg 14.5deg,transparent 19deg 24deg);-webkit-mask:radial-gradient(closest-side,#000 34%,transparent);mask:radial-gradient(closest-side,#000 34%,transparent)}
.dw-catalog{--sun:#ffdf86}.dw-night .c-sun{opacity:.5}.dw-strong .c-sun{display:none}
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
.c-page h3{font:var(--f-head);text-wrap:balance}.c-home{display:flex;align-items:center;gap:var(--s-12);text-align:left;font:var(--f-title)}.c-home small{display:block;font:var(--f-body);color:var(--ink)}.c-home .dw-land{width:calc(52*var(--u));height:calc(52*var(--u))}.c-page>.dw-dim{font:var(--f-body)}

.dw-catalog .foot{display:flex;align-items:center;gap:var(--s-24)}.dw-catalog .full .foot .dw-button{font:var(--f-title);padding-inline:var(--s-20) var(--s-24);margin-left:calc(-1*var(--s-8))}.dw-catalog .foot .dw-icon circle{display:none}.dw-catalog .foot .dw-icon .l{stroke-width:2.8}
.dw-catalog .foot .now{flex:1;min-width:0;text-align:right}.foot .now{padding-right:var(--s-8)}.foot .now b{font:var(--f-label);display:block}
@media(min-width:1200px){.c-page{display:flex}.dw-catalog .foot .now{display:none}}
@media(max-height:520px){.c-vessel :is(.thread,.glints,.beads){display:none}/* words lie there */.dw-catalog{padding:var(--s-16) var(--s-24)}.dw-catalog>.dw-pane.full{padding:var(--s-16) var(--s-48) var(--s-16);gap:var(--s-6)}.dw-catalog .full .top h2{font:var(--f-head)}.dw-catalog .top .n{font:var(--f-title)}.dw-catalog .full .foot .dw-button{font:var(--f-label)}}`
