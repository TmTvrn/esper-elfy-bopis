// What lies behind a page: the hour itself, very quiet, with a horizon, and soap bubbles in which some of our toys float.
import {make} from './kit.mjs'
// Three small worlds from the front menu, far away: each fills its bubble. Drawn once as pictures; their colors are the park's own at dusk.
const wrap = (id, inside) => `<svg viewBox="0 0 200 200" aria-hidden="true"><defs>
<clipPath id="ps-${id}"><circle cx="100" cy="100" r="98"/></clipPath>
<linearGradient id="ps-${id}w" x2="0" y2="1"><stop stop-color="#a46ae0"/><stop offset=".5" stop-color="#7c46bd"/><stop offset="1" stop-color="#57308f"/></linearGradient>
<linearGradient id="ps-${id}s" x2="1"><stop stop-color="#2a1360" stop-opacity=".62"/><stop offset=".3" stop-color="#ffd0f0" stop-opacity=".2"/><stop offset=".62" stop-color="#2a1360" stop-opacity="0"/><stop offset="1" stop-color="#2a1360" stop-opacity=".66"/></linearGradient>
<linearGradient id="ps-${id}g" x2="0" y2="1"><stop stop-color="#e0a088"/><stop offset=".45" stop-color="#b56f68"/><stop offset="1" stop-color="#6f3b58"/></linearGradient>
<linearGradient id="ps-${id}p" x2="0" y2="1"><stop stop-color="#f3c3b4"/><stop offset="1" stop-color="#b98397"/></linearGradient></defs>
<g clip-path="url(#ps-${id})">${inside(n => `url(#ps-${id}${n})`)}</g></svg>`
const n1 = v => Math.round(v * 10) / 10
/** One round floor of the tower: its wall, the shade round it, its windows and the band on top. */
const floor = (u, x, y, r, h) => {
  const dip = r * 0.17,
    drum = `M${x - r} ${y}V${y + h}A${r} ${dip} 0 0 0 ${x + r} ${y + h}V${y}Z`
  let panes = ''
  for (let i = -3; i <= 3; i++) {
    const a = i * 0.43,
      px = x + Math.sin(a) * r * 0.985,
      py = y + h * 0.56 + Math.cos(a) * dip,
      w = Math.max(1.6, r * 0.088 * Math.cos(a))
    panes += `<rect x="${n1(px - w - 1.2)}" y="${n1(py - h * 0.36)}" width="${n1(w * 2 + 2.4)}" height="${n1(h * 0.68)}" rx="${n1(w + 1.2)}" fill="#7a4668"/><rect x="${n1(px - w)}" y="${n1(py - h * 0.32)}" width="${n1(w * 2)}" height="${n1(h * 0.6)}" rx="${n1(w)}" fill="${u('p')}"/>`
  }
  return `<path d="${drum}" fill="${u('w')}"/><path d="${drum}" fill="${u('s')}"/>${panes}<ellipse cx="${x}" cy="${y}" rx="${r + 2}" ry="${n1(dip + 1)}" fill="#8a57c8"/><ellipse cx="${x - r * 0.2}" cy="${y - 1}" rx="${n1(r * 0.6)}" ry="${n1(dip * 0.55)}" fill="#c59af0" opacity=".35"/><ellipse cx="${x}" cy="${y}" rx="${r + 1}" ry="${n1(dip)}" fill="none" stroke="${u('g')}" stroke-width="5"/><path d="M${x - r} ${y - 1}A${r + 1} ${n1(dip)} 0 0 0 ${x + r * 0.4} ${n1(y + dip * 0.9)}" fill="none" stroke="#ffd9c0" stroke-opacity=".6" stroke-width="1.2"/>`
}
const WORLDS = {
  tower: wrap('t', u => `<rect width="200" height="200" fill="#4b5aa4" opacity=".62"/><ellipse cx="90" cy="178" rx="118" ry="38" fill="#1f7f8e"/><ellipse cx="60" cy="158" rx="66" ry="12" fill="#3fb3ab" opacity=".5"/>
${floor(u, 106, 136, 72, 33)}${floor(u, 106, 101, 53, 28)}${floor(u, 106, 72, 36, 23)}<path d="M0 176C50 188 150 188 200 172V200H0Z" fill="#1b6f86" opacity=".85"/>
<g transform="translate(-2 -12)"><path d="M84 80a24 25 0 0 1 48 0Z" fill="#b8c8ff" fill-opacity=".28" stroke="#dfe6ff" stroke-opacity=".6" stroke-width="1.4"/><path d="M108 58l11 20H97Z" fill="#e890c8"/><path d="M108 58l3 20H97Z" fill="#ffc4e4"/></g><path d="M6 118C2 60 40 14 92 7 50 26 20 62 15 122Z" fill="#cfd8ff" opacity=".16"/><circle cx="33" cy="36" r="1.2" fill="#fff" opacity=".7"/><circle cx="58" cy="26" r=".9" fill="#ffe6d0" opacity=".8"/><circle cx="30" cy="78" r="1.1" fill="#ffd9c0" opacity=".8"/>`),
  gem: wrap('g', u => `<rect width="200" height="200" fill="#5a2aa8" opacity=".72"/><path d="M196 60C200 130 170 180 120 194 170 160 184 110 176 60Z" fill="#e8a0ff" opacity=".3"/><path d="M8 90C10 40 60 6 100 5 60 22 30 50 22 96Z" fill="#d9a8ff" opacity=".22"/><ellipse cx="100" cy="196" rx="108" ry="34" fill="#4a2394"/>
<path d="M22 66C40 30 160 60 166 92" fill="none" stroke="#c98c9c" stroke-width="4" stroke-linecap="round"/>
<path d="M92 8l34 50-34 62-32-62Z" fill="#d23c78"/><path d="M92 8l6 54-38-4Z" fill="#ff8fb0"/><path d="M92 8l34 50-28 4Z" fill="#ee5f8c"/><path d="M60 58l38 4-6 58Z" fill="#e24c82"/><path d="M126 58l-28 4-6 58Z" fill="#a92c6c"/>
<path d="M22 66C20 96 128 118 166 92" fill="none" stroke="#f0b7a6" stroke-width="5" stroke-linecap="round"/><path d="M30 74C48 96 124 108 158 94" fill="none" stroke="#ffe6d2" stroke-width="1.4" stroke-linecap="round"/>
<path d="M46 146C64 164 60 182 40 206H152C132 182 128 164 140 146Z" fill="#c9b2d8"/><path d="M108 156c-4 20 0 34 12 50h32C132 182 128 164 140 146Z" fill="#7d5cae" opacity=".55"/><path d="M36 134v9c0 16 114 16 114 0v-9Z" fill="#b79acb"/><ellipse cx="93" cy="134" rx="57" ry="12" fill="#e6d3e4"/><ellipse cx="88" cy="132" rx="40" ry="6" fill="#fff" opacity=".35"/>
<circle cx="36" cy="164" r="17" fill="#dccbe6"/><circle cx="31" cy="164" r="8.500" fill="#2b1748"/><circle cx="28" cy="160" r="2.800" fill="#fff"/>`),
  desk: wrap('d', () => `<rect width="200" height="200" fill="#5a62c4" opacity=".62"/><path d="M0 0H200V60C140 40 60 40 0 60Z" fill="#8f9cf0" opacity=".26"/><path d="M0 142C60 152 140 152 200 142V200H0Z" fill="#474aa6" opacity=".7"/>
${[[57, 62, 16, '#e8763c', '#ffb47c', '#9c3f3c'], [107, 63, 14.5, '#2f9fb0', '#86e0dc', '#1b5f86'], [38, 108, 11.5, '#e6a93a', '#ffdf8c', '#9a6232']].map(([x, y, r, c, hi, lo]) => `<circle cx="${x + 1.5}" cy="${y + 4}" r="${r + 1.5}" fill="#2c2a78" opacity=".55"/><circle cx="${x}" cy="${y}" r="${r}" fill="${lo}"/><circle cx="${x - 0.6}" cy="${y - 1.4}" r="${r - 1.6}" fill="${c}"/><path d="M${x - r * 0.62} ${y - r * 0.3}A${r * 0.72} ${r * 0.72} 0 0 1 ${x + r * 0.2} ${y - r * 0.72}" fill="none" stroke="${hi}" stroke-width="3" stroke-linecap="round"/><path d="M${x} ${y}l${n1(r * 0.42)} ${n1(-r * 0.46)}" stroke="#fff" stroke-opacity=".8" stroke-width="3" stroke-linecap="round"/>`).join('')}
<path d="M144 48l10 24" stroke="#36327e" stroke-width="5" stroke-linecap="round"/><circle cx="143" cy="43" r="9.500" fill="#d8437c"/><circle cx="140" cy="40" r="3.400" fill="#ffb3cd"/>
<circle cx="124" cy="110" r="3" fill="#aef0c0"/><circle cx="140" cy="110" r="3" fill="#aef0c0"/><circle cx="156" cy="110" r="3" fill="#7f8fd8"/>
<path d="M24 137c4 10 12 9 22 9h112c10 0 16 0 20-9-4 2-10 3-20 3H46c-10 0-18-1-22-3Z" fill="#2f2f86"/><path d="M30 149c5 3 10 3 18 3h108c8 0 13-1 17-4" fill="none" stroke="#a9b4ff" stroke-opacity=".6" stroke-width="2" stroke-linecap="round"/>`),
}
// left and top of the middle in parts of the window, size in the kit's pixels, and the world inside
const BUBBLES = [
  [18, 45.5, 396, 'tower'],
  [90.4, 35.6, 158, 'gem'],
  [91.3, 64, 134, 'desk'],
  [2.8, 75.5, 48],
  [6.4, 82.4, 40],
  [67.1, 95.3, 74],
  [0, 3, 64],
  [47, 73, 90],
  [62, 73, 80],
]
// The water under the horizon: a headland, and thin wisps of the last light, which grow longer and fainter toward the shore.
const WISPS = [
  [0, 9, 46, 1.6, 0.5], [30, 7, 60, 1.2, 0.36], [62, 10, 40, 1.8, 0.5], [8, 15, 40, 1.4, 0.4], [52, 16, 52, 1.5, 0.34], [0, 21, 30, 1.8, 0.34],
  [24, 24, 54, 1.4, 0.26], [70, 22, 34, 2, 0.4], [10, 30, 60, 2, 0.17], [58, 32, 46, 2.4, 0.2], [0, 38, 44, 2.4, 0.1], [40, 41, 60, 2.6, 0.09],
].map(([x, y, w, thin, a], i, all, h = thin * 2.2) => `<path d="M${x} ${y}C${x + w * 0.3} ${n1(y - h)} ${n1(x + w * 0.6)} ${n1(y + h * 0.6)} ${x + w} ${n1(y - h * 0.3)}C${n1(x + w * 0.7)} ${n1(y + h * 1.3)} ${n1(x + w * 0.3)} ${n1(y + h * 0.5)} ${x} ${y}Z" opacity="${n1(a * 100 * 0.42) / 100}"/>`).join('')
const SHORE = `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="land" d="M0 5C4 3.500 9 2 14 3.200 20 4 26 5 32 5.500V8H0ZM100 6.500C95 5.500 90 3 84 1.500 80 0.800 76 2.500 70 5.500V8H100Z"/><rect class="sea" y="5.500" width="100" height="95"/><g class="wisps">${WISPS}</g></svg>`
// Veils of cloud, lit from below: each has a soft upper side and fades downward.
const VEILS = `<svg class="veils" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="ps-veil" x2="0" y2="1"><stop class="v" stop-opacity="0"/><stop class="v" offset=".12" stop-opacity=".5"/><stop class="v" offset="1" stop-opacity="0"/></linearGradient></defs><path d="M58 30C72 27 86 23 100 13V30C88 33 72 33 58 30Z" opacity=".5"/><path d="M0 15C12 18 26 19 40 15 30 24 14 27 0 26Z" opacity=".55"/><path d="M70 47C82 45 92 41 100 34V52C90 54 80 51 70 47Z" opacity=".7"/><path d="M0 34C8 38 14 39 22 38 14 46 6 47 0 46Z" opacity=".6"/><path d="M40 8C60 7 78 5 92 0H100V6C80 13 56 13 40 8Z" opacity=".3"/></svg>`
export const pageSky = () =>
  make('div', 'page-sky', [
    make('i', 'shore', {html: SHORE}),
    make('i', '', {html: VEILS}),
    ...BUBBLES.map(([x, y, size, world]) => {
      const b = make('span', `soap ${world ? 'big' : ''}`)
      b.style.cssText = `left:${x}%;top:${y}%;--d:${size}`
      if (world) b.innerHTML = WORLDS[world]
      return b
    }),
  ])
export const skyCss = `
.page-sky{--sky:color-mix(in srgb,var(--deep) 20%,#2f2058);--glow:color-mix(in srgb,var(--rim-b) 52%,#a05fc0);position:fixed;inset:0;z-index:-1;overflow:hidden;pointer-events:none;background:
radial-gradient(30% 14% at 99% 58%,color-mix(in srgb,var(--rim-b) 42%,transparent),transparent),radial-gradient(26% 16% at 0% 60%,color-mix(in srgb,var(--rim-b) 30%,transparent),transparent),
radial-gradient(46% 6% at 6% 27%,color-mix(in srgb,var(--glow) 26%,transparent),transparent),
radial-gradient(50% 7% at 100% 47%,color-mix(in srgb,var(--glow) 26%,transparent),transparent),
linear-gradient(var(--sky) 10%,color-mix(in srgb,var(--sky) 72%,var(--glow)) 44%,color-mix(in srgb,var(--sky) 48%,var(--glow)) 69.5%,var(--sky) 69.6%)} /* own: an evening, all of it mixed from the hour */
.dw-night .page-sky{--sky:color-mix(in srgb,var(--deep) 62%,#2b1c55)} /* own: as above */
.page-sky .shore{position:absolute;inset:68% 0 0}.page-sky>i>svg{position:absolute;inset:0;width:100%;height:100%}.veils{fill:url(#ps-veil)}.veils .v{stop-color:var(--glow)}.shore .land{fill:color-mix(in srgb,var(--sky) 74%,var(--glow))}.shore .sea{fill:color-mix(in srgb,var(--sky) 60%,var(--glow));mask:linear-gradient(#000,#0000 34%)}.shore .wisps{fill:color-mix(in srgb,var(--rim-b) 46%,var(--glow))}
.soap{position:absolute;width:calc(var(--d)*var(--u));height:calc(var(--d)*var(--u));translate:-50% -50%;border-radius:50%;display:grid;place-items:center;opacity:.62;
background:radial-gradient(circle at 50% 50%,transparent 60%,color-mix(in srgb,var(--rim-b) 24%,#c9b2ff30) 69%,#ffffffa0 70.4%,transparent 71%);
box-shadow:inset 0 0 calc(var(--d)*.1*var(--u)) #cdbcff50,inset calc(var(--d)*-.03*var(--u)) calc(var(--d)*-.05*var(--u)) calc(var(--d)*.12*var(--u)) color-mix(in srgb,var(--rim-b) 40%,transparent)} /* own: a bubble is a drawing */
.soap:before,.soap:after{content:"";position:absolute;border-radius:50%}
.soap:before{left:14%;top:9%;width:34%;height:15%;rotate:-38deg;background:radial-gradient(closest-side,#ffffff80,#fff0)}
.soap:after{right:12%;bottom:13%;width:26%;height:9%;rotate:-42deg;background:radial-gradient(closest-side,#ffffff80,#fff0)}
.soap.big{opacity:.92;background:radial-gradient(circle at 34% 24%,#b9a4ff3a,transparent 52%),radial-gradient(circle at 50% 112%,color-mix(in srgb,var(--rim-b) 60%,transparent),transparent 58%),radial-gradient(circle,#5b3fa040 60%,color-mix(in srgb,var(--rim-b) 24%,#c9b2ff40) 69%,#ffffffa8 70.3%,transparent 71%);animation:soap 11s ease-in-out infinite alternate} /* own: a bubble is a drawing, and it hardly moves */
.soap.big:nth-of-type(2){animation-duration:8s}.soap.big:nth-of-type(3){animation-duration:14s} /* own: as above */
.soap svg{position:absolute;inset:2%;width:96%;height:96%;opacity:.86}.soap.big:before,.soap.big:after{z-index:1}
.dw-night .soap svg{opacity:.6}
@keyframes soap{to{transform:translateY(calc(-9*var(--u)))}}
.dw-strong .soap{display:none}
@media(max-height:520px),(max-width:900px){.soap.big{display:none}}`
