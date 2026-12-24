// The folder a day is filed in: buff card with a tab, the sheets inside it, a paper clip and his rubber stamp. All drawn here.
import {svg} from '../../wrist/skin.mjs'
import {unit} from '../../wrist/thick-glass.mjs'

const n = v => v.toFixed(1)
/** The front of the folder with its tab, as one outline. */
function front(w, h, tab, y, u) {
  const r = 12 * u,
    s = 15 * u // how far the end of the tab slopes
  return `M0 ${n(y + r)}V${n(r)}Q0 0 ${n(r)} 0H${n(tab - r)}Q${n(tab)} 0 ${n(tab + r * 0.5)} ${n(r * 0.7)}L${n(tab + s)} ${n(y - r * 0.4)}Q${n(tab + s + r * 0.35)} ${n(y)} ${n(tab + s + r)} ${n(y)}H${n(w - r)}Q${n(w)} ${n(y)} ${n(w)} ${n(y + r)}V${n(h - r)}Q${n(w)} ${n(h)} ${n(w - r)} ${n(h)}H${n(r)}Q0 ${n(h)} 0 ${n(h - r)}Z`
}
let made = 0
/** Draws the folder behind `el`; `tab` is the title on it. */
export function folder(el, tab) {
  const id = 'fo' + ++made,
    s = svg('svg', {class: 'cl-folder', 'aria-hidden': 'true'}),
    clip = svg('svg', {class: 'cl-clip', viewBox: '0 0 34 78', 'aria-hidden': 'true'})
  // The clip holds the card from both sides: its short loop lies in front, the long one goes behind the edge.
  const wire = 'M10 28V60A7.500 7.500 0 0 0 25 60V16A10 10 0 0 0 5 16V62A12.500 12.500 0 0 0 30 62V24'
  clip.innerHTML = `<defs><linearGradient id="${id}m" x1="0" x2="1" y1="0" y2=".3"><stop offset="0" stop-color="#6f7690"/><stop offset=".3" stop-color="#f4f7ff"/><stop offset=".55" stop-color="#8a91aa"/><stop offset=".8" stop-color="#dfe5f5"/><stop offset="1" stop-color="#5a6079"/></linearGradient></defs>
<g fill="none" stroke-linecap="round"><path d="${wire}" transform="translate(3 4)" stroke="#5a2d10" stroke-opacity=".2" stroke-width="4.600"/><path d="${wire}" stroke="#474c66" stroke-width="4.800"/><path d="${wire}" stroke="url(#${id}m)" stroke-width="3.300"/><path d="${wire}" transform="translate(-.6 -.7)" stroke="#fff" stroke-opacity=".75" stroke-width=".9"/></g>`
  el.prepend(s)
  el.append(clip)
  const draw = () => {
    const w = el.offsetWidth,
      h = el.offsetHeight,
      u = unit()
    if (!w) return
    const y = tab.offsetHeight,
      f = front(w, h, tab.offsetWidth, y, u),
      R = 12 * u
    s.setAttribute('viewBox', `0 0 ${w} ${h}`)
    const sheet = (x0, x1, up, turn, fill) =>
      `<path transform="rotate(${turn} ${x1} ${y})" fill="${fill}" stroke="#b7a2ae" stroke-width="${0.8 * u}" d="M${x0} ${y + 40 * u}V${y - up * u}H${x1 - 3 * u}Q${x1} ${y - up * u} ${x1} ${y - (up - 3) * u}V${y + 40 * u}Z"/><path transform="rotate(${turn} ${x1} ${y})" stroke="#fff" stroke-width="${1.4 * u}" d="M${x0} ${y - (up - 1.2) * u}H${x1 - 4 * u}"/>`
    s.innerHTML = `<defs><linearGradient id="${id}a" x1="0" y1="0" x2=".25" y2="1"><stop offset="0" stop-color="#ffe3a6"/><stop offset=".5" stop-color="#ffd890"/><stop offset="1" stop-color="#f2bd6b"/></linearGradient>
<linearGradient id="${id}e" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6d8"/><stop offset=".3" stop-color="#ffe9b8"/><stop offset="1" stop-color="#ffe2a4"/></linearGradient>
<radialGradient id="${id}g" cx=".36" cy=".42" r=".75"><stop offset="0" stop-color="#fff3c8" stop-opacity=".75"/><stop offset=".6" stop-color="#ffe3a4" stop-opacity="0"/><stop offset="1" stop-color="#c9772f" stop-opacity=".3"/></radialGradient>
<filter id="${id}n" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency="${0.16 / u} ${0.3 / u}" numOctaves="4" seed="7"/><feColorMatrix values="0 0 0 0 .52  0 0 0 0 .27  0 0 0 0 .08  0 0 0 1.500 -.62"/></filter><clipPath id="${id}c"><path d="${f}"/></clipPath></defs>
<path transform="translate(${-5 * u} ${7 * u})" fill="#d3943f" stroke="#8f5a22" stroke-width="${1 * u}" d="M0 ${R}Q0 ${R * 0.5} ${R} ${R * 0.5}H${tab.offsetWidth * 0.9}V${h - 12 * u}H0Z"/>
${sheet(w * 0.35, w - 31 * u, 23, -0.5, '#e9dfe6')}${sheet(w * 0.35, w - 17 * u, 11, 0.2, '#f6eff2')}
<path transform="translate(0 ${3 * u})" fill="#a8652a" d="${f}"/><path fill="url(#${id}a)" d="${f}"/>
<g clip-path="url(#${id}c)"><rect width="${w}" height="${h}" fill="url(#${id}g)"/><rect width="${w}" height="${h}" filter="url(#${id}n)" opacity=".09"/>
<path fill="none" stroke="#b87832" stroke-opacity=".3" stroke-width="${9 * u}" d="${f}"/><path fill="none" stroke="#a8652a" stroke-opacity=".42" stroke-width="${1.2 * u}" d="M0 ${y + 10 * u}Q0 ${y} ${10 * u} ${y}H${tab.offsetWidth + 24 * u}"/><path fill="none" stroke="#fff3cf" stroke-width="${1.8 * u}" d="M${1.6 * u} ${y + 11 * u}Q${1.6 * u} ${y + 1.8 * u} ${11 * u} ${y + 1.8 * u}H${tab.offsetWidth + 24 * u}"/>
<path fill="#ffe9b9" fill-opacity=".8" d="M0 ${h - 30 * u}Q${7 * u} ${h - 14 * u} ${26 * u} ${h}H0Z"/><path fill="#e0a452" fill-opacity=".5" d="M${w} ${h - 26 * u}Q${w - 10 * u} ${h - 12 * u} ${w - 29 * u} ${h}H${w}Z"/>
<g fill="none" stroke="#a8652a" stroke-opacity=".62" stroke-width="${0.9 * u}" stroke-linecap="round"><path d="M0 ${h - 30 * u}Q${7 * u} ${h - 14 * u} ${26 * u} ${h}M${2 * u} ${h - 21 * u}Q${7 * u} ${h - 10 * u} ${15 * u} ${h - 2 * u}M${w} ${h - 26 * u}Q${w - 10 * u} ${h - 12 * u} ${w - 29 * u} ${h}M${w - 1 * u} ${h - 15 * u}Q${w - 7 * u} ${h - 9 * u} ${w - 15 * u} ${h - 5 * u}M${w - 24 * u} ${h - 10 * u}L${w - 13 * u} ${h - 16 * u}"/></g>
<g fill="none" stroke="#fff6d8" stroke-opacity=".8" stroke-width="${0.9 * u}" stroke-linecap="round"><path d="M${1.5 * u} ${h - 29 * u}Q${8.5 * u} ${h - 15 * u} ${27 * u} ${h - 1.5 * u}M${w} ${h - 28 * u}Q${w - 11 * u} ${h - 13.5 * u} ${w - 31 * u} ${h - 0.5 * u}"/></g></g>
<path fill="none" stroke="url(#${id}e)" stroke-width="${2.2 * u}" d="${f}"/><path fill="none" stroke="#a8652a" stroke-opacity=".5" stroke-width="${0.6 * u}" d="${f}"/>`
  }
  if (typeof ResizeObserver !== 'undefined') for (const e of [el, tab]) new ResizeObserver(draw).observe(e)
  document.fonts?.ready.then(draw)
  return el
}

/** His own stamp: the grin that goes round the park, or is it the park that goes round the grin. */
export const STAMP = `<svg class="cl-grin" viewBox="0 0 150 116" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
<path stroke-width="2.600" stroke-dasharray="46 5 22 4 60 7 9 4" d="M16 50C2 72 12 98 46 102 92 107 142 82 141 48 140 24 118 12 90 14"/><path stroke-width="1.400" stroke-dasharray="18 6 40 5" d="M22 54C11 72 20 92 48 96 88 100 134 79 134 50"/>
<path stroke-width="2.200" d="M90 14C76 15 66 21 60 32"/><g transform="rotate(-13 76 60)">
<path fill="currentColor" stroke-width="2" d="M44 50C46 34 58 26 77 26S107 34 109 50Z"/><ellipse fill="currentColor" stroke-width="2" cx="77" cy="53" rx="50" ry="8"/>
<path stroke="#ffdc9a" stroke-width="2.200" d="M34 54C50 60 104 60 120 54"/><circle cx="65" cy="40" r="7.200" fill="#ffdc9a" stroke="none"/><circle cx="88" cy="40" r="7.200" fill="#ffdc9a" stroke="none"/><circle cx="67" cy="41" r="2.600" fill="currentColor" stroke="none"/><circle cx="90" cy="41" r="2.600" fill="currentColor" stroke="none"/><path stroke="#ffdc9a" stroke-width="2" d="M57 31Q64 27 71 30M83 30Q90 27 97 31"/>
<path stroke-width="3.600" d="M40 62C44 82 58 90 77 90S110 82 114 62C96 67 58 67 40 62Z"/><path stroke-width="2.200" d="M53 66 56 84M65 67 67 89M77 67V90M89 67 87 89M101 66 98 84M44 74C60 80 94 80 110 74"/></g>
<path fill="currentColor" stroke-width="1" d="M122 6 125 14 133 17 125 20 122 28 119 20 111 17 119 14ZM28 28 30 34 36 36 30 38 28 44 26 38 20 36 26 34Z"/><path stroke-width="2.600" d="M108 24h.1M120 92h.1M8 60h.1M58 108h.1"/></g></svg>`
