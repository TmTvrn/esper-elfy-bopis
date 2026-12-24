// The look of the clock-in card: a sheet of water on its edge, with light at the bottom of it.
import {bubbles, caustics, sheet} from '../wrist/thick-glass.mjs'

/** What lies in the sheet, under the words: brighter water around the button, and the light it throws. */
export function water(w, h, u, id) {
  const y = h - Math.min(118 * u, h * 0.2),
    wave = `M0 ${y + 6 * u}C${w * 0.14} ${y - 8 * u} ${w * 0.26} ${y + 14 * u} ${w * 0.45} ${y + 4 * u}S${w * 0.78} ${y - 8 * u} ${w} ${y + 5 * u}`
  return `<defs><linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="s0"/><stop offset=".6" class="s1"/><stop offset="1" class="s1"/></linearGradient></defs>
<path class="sea" style="fill:url(#${id}s)" d="${wave}V${h}H0Z"/><path class="swell" d="${wave}"/><path class="swell thin" d="${wave}" transform="translate(${-14 * u} ${4 * u})"/>`
}
/** What lies on its walls: streams that weave through them, a splash that stayed, warm light from the lamps, bubbles. */
export function shine(w, h, u, id, outline) {
  // the lamps of the hall catch four places of the rim
  const lamps = [
      [24 * u, 14 * u, 74],
      [w - 3 * u, h * 0.8, 60],
      [30 * u, h - 16 * u, 60],
      [w - 34 * u, h - 10 * u, 74],
    ],
    stream = (turn, inset) => {
      const i = inset * u
      return `<path class="stream" stroke="url(#${id}f${turn > 2 ? 1 : 0})" transform="translate(${i} ${i})" d="${sheet(w - 2 * i, h - 2 * i, u, turn)}"/>`
    },
    x0 = w * 0.4,
    x1 = w * 0.74
  return `<defs>${lamps.map(([x, y, r], i) => `<radialGradient id="${id}o${i}" gradientUnits="userSpaceOnUse" cx="${x}" cy="${y}" r="${r * u}"><stop offset="0" class="l0"/><stop offset=".4" class="l1"/><stop offset="1" class="l2"/></radialGradient>`).join('')}${[
    [0.2, 1],
    [1, 0.1],
  ]
    .map(
      ([x1, x2], i) =>
        `<linearGradient id="${id}f${i}" x1="${x1}" y1="0" x2="${x2}" y2="1">${[1, 0.25, 0.9, 0.12, 0.75, 0.2, 1].map((o, j) => `<stop offset="${(j / 6).toFixed(2)}" stop-color="#fff" stop-opacity="${o}"/>`).join('')}</linearGradient>`,
    )
    .join('')}</defs>
${stream(0.1, 6)}${stream(2.6, 8)}<g clip-path="url(#${id}c)">${caustics(w, h - 38 * u, 34 * u, u, id)}</g>
<path class="splash" d="M${x0} ${3 * u}C${w * 0.52} ${-1 * u} ${w * 0.64} ${-8 * u} ${x1 - 4 * u} ${-15 * u}A${3.2 * u} ${3.2 * u} 0 0 1 ${x1} ${-9 * u}C${w * 0.66} ${-1 * u} ${w * 0.55} ${3 * u} ${w * 0.5} ${4 * u}Z"/><path class="glint thin" d="M${w * 0.55} ${-2 * u}L${x1 - 5 * u} ${-12.5 * u}"/>
${lamps.map((_, i) => `${[8, 13, 19, 26].map(wide => `<path class="lamp wide" style="--wide:${wide}" d="${outline}" stroke="url(#${id}o${i})"/>`).join('')}<path class="lamp" d="${outline}" stroke="url(#${id}o${i})"/>`).join('')}
${bubbles([
  [w - 33 * u, 61 * u, 8 * u],
  [w - 45 * u, 36 * u, 3.4 * u],
  [w - 52 * u, 46 * u, 2 * u],
  [w - 27 * u, h * 0.565, 9 * u],
  [22 * u, h * 0.115, 3.4 * u],
  [27 * u, h * 0.845, 4 * u],
  [17 * u, h * 0.875, 6.5 * u],
  [w - 16 * u, h * 0.83, 4 * u],
  [w - 19 * u, h * 0.868, 6.5 * u],
])}`
}

export const CSS = `
.cl-roster{position:absolute;right:max(var(--s-16),2.7vw);inset-block:var(--s-16);margin-block:auto;height:fit-content;max-height:calc(100dvh - 2*var(--s-16));width:min(max(440px,calc(250*var(--u) + 250*var(--t))),52vw);display:flex;flex-direction:column;padding:var(--s-32) var(--s-24) calc(30*var(--u)) /* own: the light at the bottom shows under the button */;animation:dwin var(--open) both}
.cl-roster .cl-page{min-height:0;display:grid;gap:var(--s-12);margin:0 calc(-1*var(--s-8));padding:var(--s-6) var(--s-8)}
.cl-roster .dw-actions{flex-direction:column;margin:var(--s-16) var(--s-8) 0}
.dew .cl-roster h2{font-size:calc(18*var(--u) + 16.5*var(--t));margin-left:var(--s-16)} /* own: as wide as the two columns under it */
.cl-people{display:grid;grid-template-columns:1fr 1fr;gap:var(--s-6) var(--s-8);margin:var(--s-12) 0 0 var(--s-12)}
.cl-who{display:flex;gap:var(--s-8);align-items:center;position:relative;min-width:0}
.dew .cl-face{flex:none;width:calc(52*var(--u));height:calc(52*var(--u));margin:var(--s-2);--ring:calc(2*var(--u))}
.cl-who b{display:block;font:var(--f-title);line-height:1.1}.dew .cl-who small{display:block;font:var(--f-body);line-height:1.2;color:color-mix(in srgb,var(--ink) 50%,var(--dim))}
.cl-who.out .cl-face{filter:grayscale(1);opacity:.6}.cl-who.out b{color:var(--dim)}
.cl-who .dw-badge{position:absolute;left:calc(3*var(--u));top:calc(17*var(--u));rotate:-9deg;padding:var(--s-2) var(--s-12)}
.cl-brief{padding:var(--s-8) var(--s-24) calc(var(--s-8) + var(--sink));margin:0 var(--s-6)}
.dew .cl-brief p{text-wrap:pretty;font:var(--f-body);font-size:calc(18*var(--t));line-height:1.28} /* own: her two lines, the one thing to read here */
.cl-carts{display:grid;grid-template-columns:1fr 1fr;gap:var(--s-8);margin-top:var(--s-6)}
.dew .cl-pick{font:var(--f-title);font-size:calc(23*var(--t)) /* own: with it */;margin-left:var(--s-12)}
.cl-cart{display:flex;align-items:center;gap:var(--s-6);padding:var(--s-4) var(--s-8) calc(var(--s-4) + var(--sink)) var(--s-12);min-height:max(var(--touch),calc(63*var(--u)));transition:transform var(--press)}.cl-cart:active{transform:scale(.98,.95)}
.dew .cl-cart>div{flex:1;min-width:0}.cl-cart b,.cl-cart small{display:block}.cl-cart b{font:var(--f-label);font-size:calc(18.5*var(--t));line-height:1.15} /* own: the choice of this screen */
.dew .cl-cart small{line-height:1.2;color:color-mix(in srgb,var(--ink) 50%,var(--dim))}
.cl-mark{flex:none;width:calc(62*var(--u));height:calc(52*var(--u));overflow:visible}
/* The drop hangs on the chosen cart only. */
.cl-cart .dw-drop{position:absolute;left:calc(9*var(--u));bottom:calc(8*var(--u));font-size:calc(17*var(--u));transform:scale(0);transition:transform var(--jelly)}.cl-cart[aria-checked=true] .dw-drop{transform:none} /* own: a mark on the drawing */

/* The sheet itself is deeper than what lies on it. */
.cl-roster.tg{--wall-w:10;--thread:1.6}
.cl-roster>.tg-skin{filter:drop-shadow(0 0 calc(3*var(--u)) color-mix(in srgb,var(--rim-b) 60%,#8ff4ff)) drop-shadow(0 0 calc(5*var(--u)) color-mix(in srgb,var(--rim-b) 80%,transparent)) drop-shadow(calc(4*var(--u)) calc(14*var(--u)) calc(16*var(--u)) color-mix(in srgb,var(--deep) 45%,transparent));--tg-body:.96}
.cl-roster>.tg-skin .a{stop-color:var(--b)}.cl-roster>.tg-skin .b{stop-color:color-mix(in srgb,var(--c) 62%,var(--b))}.cl-roster>.tg-skin .c{stop-color:color-mix(in srgb,var(--rim-b) 12%,var(--c))}
.cl-roster>.tg-skin{--thick:color-mix(in srgb,var(--rim-b) 74%,var(--c))}.cl-roster>.tg-skin .thread{stroke-opacity:.6}.cl-roster>.tg-skin .soak{stroke:var(--rim-b);stroke-opacity:.06;stroke-width:calc(2*(var(--wall-w) + 2.2*var(--deep-w))*var(--u))}.cl-roster>.tg-skin .edge{stroke-width:calc(3*var(--u))}.cl-roster>.tg-skin .w0{stop-color:color-mix(in srgb,var(--thick) 72%,var(--lit))}
.cl-roster .s0{stop-color:color-mix(in srgb,var(--c) 40%,#35cdee);stop-opacity:.62}.cl-roster .s1{stop-color:color-mix(in srgb,var(--c) 22%,#12aedb);stop-opacity:.9}
.dw-night .cl-roster>.tg-skin .b{stop-color:color-mix(in srgb,var(--c) 24%,var(--b))}.dw-night .cl-roster>.tg-skin .c{stop-color:color-mix(in srgb,var(--c) 55%,var(--b))}
.dw-night .cl-roster .s0{stop-color:#155f8e}.dw-night .cl-roster .s1{stop-color:#0b3d6b}
.cl-roster .swell{stroke:var(--lit);stroke-opacity:.85;stroke-width:calc(2*var(--u));fill:none}.cl-roster .swell.thin{stroke-opacity:.4;stroke-width:calc(1*var(--u))}
.cl-roster .splash{fill:color-mix(in srgb,var(--rim-b) 55%,#fff);fill-opacity:.85;stroke:var(--lit);stroke-width:calc(1.2*var(--u))}.cl-roster .glint{stroke:var(--lit);stroke-width:calc(1.8*var(--u));stroke-linecap:round}
.cl-roster .stream{stroke-width:calc(2.2*var(--u))}.dw-night .cl-roster .stream{stroke-opacity:.4}
.cl-roster .lamp{stroke-width:calc(3*var(--u))}.cl-roster .lamp.wide{stroke-width:calc(var(--wide)*var(--u));stroke-opacity:.13}.cl-roster .l0{stop-color:#fff6ea}.cl-roster .l1{stop-color:#ffb48a;stop-opacity:.85}.cl-roster .l2{stop-color:#ff8f6a;stop-opacity:0} /* own: lamplight */

/* The one amber thing: a gold frame, a dark groove, and light through honey. */
.dew .cl-roster .dw-button.action{min-height:calc(max(48px,64*var(--u)));font:var(--f-head);font-size:calc(17*var(--u) + 16*var(--t));--wall-w:5;--thread:2.2;--lit:#fff3c4;--on:#c98318;gap:var(--s-12)} /* own: the word fills the button */
.cl-roster .action>.tg-skin .a{stop-color:#ffdf7c}.cl-roster .action>.tg-skin .b{stop-color:#ffbd2a}.cl-roster .action>.tg-skin .c{stop-color:#ff9f06} /* own: honey */
.cl-roster .action>.tg-skin{--thick:#a87020;filter:drop-shadow(0 0 calc(5*var(--u)) #fff3c4) drop-shadow(calc(1*var(--u)) calc(4*var(--u)) calc(4*var(--u)) color-mix(in srgb,var(--deep) 40%,transparent))} /* own: gold */
.cl-roster .action>.tg-skin .edge{stroke:#ffe9a6;stroke-width:calc(4.4*var(--u))}.dew .cl-roster .action .dw-key{font:var(--f-label);padding:.42em .7em .46em;background:#fff1cd} /* own: gold */
@media(pointer:coarse){.cl-roster .dw-key{display:none}}
@media(max-height:520px){.cl-roster{width:min(calc(676px + 60px*(var(--size) - 1)),84vw);padding:var(--s-20) var(--s-32) var(--s-24)}.cl-roster .cl-page{gap:var(--s-8)}.cl-roster .dw-actions{margin-top:var(--s-8)}.dew .cl-roster .dw-button.action{min-height:46px;padding-block:var(--s-6)}
.dew .cl-roster h2{font:var(--f-title);margin-left:var(--s-8)}.cl-people{grid-template-columns:repeat(3,auto);justify-content:space-between;margin:var(--s-8) 0 0;gap:var(--s-8) var(--s-12)}.dew .cl-face{width:38px;height:38px}.cl-who b{font:var(--f-label)}.dew .cl-who small{font:var(--f-note)}.cl-who .dw-badge{top:8px;left:-6px}
.cl-brief{padding-block:var(--s-8)}.dew .cl-brief p{text-wrap:pretty;font:var(--f-body)}.dew .cl-pick{display:none}.cl-carts{grid-template-columns:repeat(4,1fr);margin:0}.cl-cart{padding-inline:var(--s-12);gap:var(--s-6)}.cl-mark{width:34px;height:30px}.cl-cart b{font:var(--f-small)}.dew .cl-roster .dw-button.action{font:var(--f-title)}}
@media(max-width:700px){.cl-roster{inset:auto var(--s-8) var(--s-8);width:auto;max-height:66dvh}.cl-people{grid-template-columns:1fr 1fr}.cl-carts{grid-template-columns:1fr 1fr}}
`
