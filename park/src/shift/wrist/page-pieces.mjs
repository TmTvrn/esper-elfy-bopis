// The switch of a page, drawn as a glass bead in a long pool. It takes the place of the drawing inside a kit toggle; what the toggle does stays the same.
let made = 0
export function glossy(toggle) {
  const pool = toggle.querySelector('.pool'),
    id = 'pg' + ++made
  if (!pool) return toggle
  pool.innerHTML = `<svg viewBox="0 0 64 32" width="100%" height="100%" overflow="visible" aria-hidden="true"><defs>
<linearGradient id="${id}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="s1"/><stop offset=".55" class="s2"/><stop offset="1" class="s3"/></linearGradient>
<radialGradient id="${id}b" cx=".4" cy=".3" r=".78"><stop offset="0" stop-color="#dff7ff"/><stop offset=".4" stop-color="#a3dcf2"/><stop offset=".76" stop-color="#62b4d8"/><stop offset="1" stop-color="#2f7fa6"/></radialGradient>
<radialGradient id="${id}c" cx=".62" cy=".86" r=".5"><stop offset="0" stop-color="#e9ffff" stop-opacity=".95"/><stop offset="1" stop-color="#e9ffff" stop-opacity="0"/></radialGradient></defs>
<rect class="bed" x="1.500" y="1.500" width="61" height="29" rx="14.500"/><rect class="fill" x="1.500" y="1.500" width="61" height="29" rx="14.500" fill="url(#${id}a)"/>
<path class="dusk" d="M4 14A12 12 0 0 1 16 4H48A12 12 0 0 1 60 14"/><path class="lip" d="M16 27.500H48A11.500 11.500 0 0 0 59 19"/>
<g class="bead"><ellipse class="under" cx="17" cy="18.500" rx="13" ry="12"/><circle class="ball" cx="16.200" cy="16" r="12.200" style="fill:url(#${id}b)"/><circle cx="16.200" cy="16" r="11" fill="url(#${id}c)"/>
<path class="glint" d="M8.200 14.500A8.300 8.300 0 0 1 15 7.600"/><circle class="dot" cx="20.800" cy="10.600" r="1.100"/><circle class="dot" cx="11.800" cy="20.400" r=".8"/><circle class="dot" cx="19.800" cy="21" r="1.300"/>
<path class="tick" d="M11 16.500l3.800 3.800 7-8"/></g></svg>`
  return toggle
}
export const piecesCss = `
.dw-page .dw-toggle .pool{width:calc(66*var(--u));height:calc(33*var(--u))} /* own: the switch is a drawing */
.dw-page .dw-toggle .bed{fill:color-mix(in srgb,var(--well) 55%,transparent);stroke:var(--steel);stroke-width:2.1}
.dw-page .dw-toggle .fill{opacity:0;transition:opacity var(--slow);stroke:#00705a;stroke-width:2.4}.dw-page .dw-toggle[aria-checked=true] .fill{opacity:1} /* own: the green of a switch that is on */
.dw-page .dw-toggle .s1{stop-color:#1fae8b}.dw-page .dw-toggle .s2{stop-color:#46dfae}.dw-page .dw-toggle .s3{stop-color:#b4ffdc}
.dw-page .dw-toggle[aria-checked=true] .bed{fill:var(--good);stroke:#00705a} /* own: the green of a switch that is on */
.dw-page .dw-toggle .dusk{fill:none;stroke:var(--deep);stroke-opacity:.26;stroke-width:3.4;stroke-linecap:round}.dw-page .dw-toggle .lip{fill:none;stroke:#fff;stroke-opacity:.8;stroke-width:1.7;stroke-linecap:round}
.dw-page .dw-toggle .ball{stroke:var(--steel);stroke-width:1.3}.dw-page .dw-toggle .under{fill:var(--deep);fill-opacity:.24}
.dw-page .dw-toggle .glint{fill:none;stroke:#fff;stroke-width:2.6;stroke-linecap:round}.dw-page .dw-toggle .dot{fill:#fff;fill-opacity:.9}
.dw-page .dw-toggle .tick{stroke:#064f43;stroke-width:3}.dw-page .dw-toggle[aria-checked=true] .bead{transform:translateX(31.500px)} /* own: as above */
.dw-strong.dw-page .dw-toggle :is(.dusk,.lip,.under,.dot){display:none}`
