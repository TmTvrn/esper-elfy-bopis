// The office after closing, drawn: a violet wall under three lamps, the park in the window, a desk with a reading light.
// The creature of the Smile Score sits behind the desk and tells you how it went. Everything counts in a picture of 1672 x 941.
import {svg} from './skin.mjs'

const n = v => +v.toFixed(1)
const wheel = (x, y, r) => {
  const spokes = Array.from({length: 12}, (_, i) => {
      const a = (i / 12) * Math.PI * 2
      return `M${x} ${y}L${n(x + Math.cos(a) * r)} ${n(y + Math.sin(a) * r)}`
    }).join(''),
    lamps = Array.from({length: 24}, (_, i) => {
      const a = (i / 24) * Math.PI * 2
      return `<circle cx="${n(x + Math.cos(a) * r)}" cy="${n(y + Math.sin(a) * r)}" r="3.200"/>`
    }).join('')
  return `<path d="M${x} ${y}L${x - 34} ${y + r + 24}M${x} ${y}L${x + 34} ${y + r + 24}" stroke="#b9558a" stroke-width="5"/><circle cx="${x}" cy="${y}" r="${r + 7}" fill="#ff9d5a" fill-opacity=".14"/><g fill="none" stroke="#ffa877" stroke-width="2"><path d="${spokes}"/><circle cx="${x}" cy="${y}" r="${r}" stroke-width="4"/><circle cx="${x}" cy="${y}" r="${r * 0.62}"/></g><g fill="#fff0b8">${lamps}</g><circle cx="${x}" cy="${y}" r="7" fill="#fff3c4"/>`
}
const string = (x0, y0, x1, y1) => `<path d="M${x0} ${y0}L${x1} ${y1}" stroke="#ffcf8f" stroke-width="4" stroke-linecap="round" stroke-dasharray=".1 14"/>`
const frame = (x, y, w, h, inside) =>
  `<rect x="${x + 6}" y="${y + 16}" width="${w}" height="${h}" rx="16" fill="#160a33" fill-opacity=".45"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="15" fill="url(#rsGold)" stroke="#6e3a14" stroke-width="2"/><rect x="${x + 5}" y="${y + 5}" width="${w - 10}" height="${h - 10}" rx="11" fill="none" stroke="#fff0b4" stroke-width="2.500" stroke-opacity=".85"/><rect x="${x + 17}" y="${y + 17}" width="${w - 34}" height="${h - 34}" rx="5" fill="#5a2c10"/><svg x="${x + 20}" y="${y + 20}" width="${w - 40}" height="${h - 40}">${inside}</svg><path d="M${x + w * 0.2} ${y + 3}H${x + w * 0.5}" stroke="#fffbe0" stroke-width="3" stroke-linecap="round"/>`
const town = Array.from({length: 46}, (_, i) => `<circle cx="${(i * 73) % 352}" cy="${226 + ((i * 29) % 42)}" r="${1.6 + (i % 3)}" fill="${['#ffc873', '#7ad9ff', '#ff8fc0', '#fff0c0'][i % 4]}" fill-opacity="${0.55 + (i % 4) * 0.14}"/>`).join('')

const DEFS = `<defs>
<linearGradient id="rsWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#321f5b"/><stop offset=".32" stop-color="#4b3180"/><stop offset=".62" stop-color="#432a74"/><stop offset="1" stop-color="#33205c"/></linearGradient>
<radialGradient id="rsLamp"><stop offset="0" stop-color="#ffd0e4" stop-opacity=".78"/><stop offset=".3" stop-color="#d991dc" stop-opacity=".36"/><stop offset="1" stop-color="#a565d8" stop-opacity="0"/></radialGradient>
<linearGradient id="rsGold" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#ffdc86"/><stop offset=".3" stop-color="#c97c24"/><stop offset=".55" stop-color="#f7b949"/><stop offset="1" stop-color="#98531a"/></linearGradient>
<linearGradient id="rsRail" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd88c"/><stop offset=".45" stop-color="#d58a45"/><stop offset="1" stop-color="#6b3557"/></linearGradient>
<linearGradient id="rsNight" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a1450"/><stop offset=".55" stop-color="#5a2a92"/><stop offset=".78" stop-color="#b8489c"/><stop offset="1" stop-color="#2a1550"/></linearGradient>
<linearGradient id="rsTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cf7a45"/><stop offset=".7" stop-color="#a24a2b"/><stop offset="1" stop-color="#7d3122"/></linearGradient>
<linearGradient id="rsLip" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8955a"/><stop offset=".4" stop-color="#9a4329"/><stop offset="1" stop-color="#5c2220"/></linearGradient>
<linearGradient id="rsWood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6d2b22"/><stop offset=".3" stop-color="#8c3f28"/><stop offset="1" stop-color="#54201f"/></linearGradient>
<linearGradient id="rsPanel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a5552c"/><stop offset=".5" stop-color="#7c3724"/><stop offset="1" stop-color="#652a20"/></linearGradient>
<linearGradient id="rsShade" x1="0" y1="0" x2=".9" y2="1"><stop offset="0" stop-color="#7be08f"/><stop offset=".45" stop-color="#1f9a63"/><stop offset="1" stop-color="#0d5a4a"/></linearGradient>
<radialGradient id="rsGlow"><stop offset="0" stop-color="#fff3b4" stop-opacity=".95"/><stop offset=".3" stop-color="#ffc964" stop-opacity=".5"/><stop offset="1" stop-color="#ff9f4a" stop-opacity="0"/></radialGradient>
<linearGradient id="rsChair" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#22a08e"/><stop offset=".6" stop-color="#0f6b6c"/><stop offset="1" stop-color="#0a4854"/></linearGradient>
<linearGradient id="rsFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5d3a6b"/><stop offset="1" stop-color="#3a2350"/></linearGradient>
<radialGradient id="rsDim" cx=".3" cy=".42" r=".75"><stop offset=".35" stop-color="#1a0a3a" stop-opacity="0"/><stop offset="1" stop-color="#1a0a3a" stop-opacity=".62"/></radialGradient>
<linearGradient id="rsCone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffc8e8" stop-opacity=".2"/><stop offset="1" stop-color="#ffc8e8" stop-opacity="0"/></linearGradient>
<linearGradient id="rsShine" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffb45e" stop-opacity="0"/><stop offset=".3" stop-color="#ffb45e" stop-opacity=".42"/><stop offset=".62" stop-color="#ffb45e" stop-opacity=".1"/><stop offset="1" stop-color="#1c0818" stop-opacity=".4"/></linearGradient>
</defs>`
const glow = (x, y, rx, ry, o = 1) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#rsGlow)" opacity="${o}"/>`

const BACK = `<rect x="-900" y="-400" width="3500" height="1500" fill="url(#rsWall)"/>
<g>${[345, 760, 1310].map(x => `<ellipse cx="${x}" cy="-10" rx="270" ry="210" fill="url(#rsLamp)"/><path d="M${x - 40} -20H${x + 40}L${x + 230} 520H${x - 230}Z" fill="url(#rsCone)"/>`).join('')}</g>
<rect x="-900" y="552" width="3500" height="240" fill="#3b2468"/>
${[-260, 60, 380, 700, 1020, 1340, 1660].map(x => `<rect x="${x + 6}" y="586" width="262" height="166" rx="8" fill="#432a76" stroke="#24123f" stroke-width="3"/><path d="M${x + 14} 745V594H${x + 260}" fill="none" stroke="#7a58b4" stroke-width="2.500" stroke-opacity=".8"/>`).join('')}
<rect x="-900" y="537" width="3500" height="15" fill="url(#rsRail)"/><path d="M-900 540H2600" stroke="#ffeeb4" stroke-width="2" stroke-opacity=".8"/>
${glow(250, 542, 170, 14)}${glow(1660, 542, 190, 14)}
<rect x="-900" y="785" width="3500" height="500" fill="url(#rsFloor)"/><path d="M-900 787H2600" stroke="#24123f" stroke-width="5"/>
<g stroke="#2c1840" stroke-width="3">${[-300, -100, 120, 330, 960, 1120, 1300, 1480, 1660, 1840].map(x => `<path d="M${x} 787L${n(x + (x - 836) * 0.5)} 941"/>`).join('')}</g>
<ellipse cx="420" cy="1040" rx="770" ry="214" fill="#e0a83c"/><ellipse cx="420" cy="1046" rx="738" ry="202" fill="#14727c"/><ellipse cx="420" cy="1050" rx="690" ry="186" fill="none" stroke="#2b9a9c" stroke-width="4" stroke-dasharray="2 9"/>
${frame(28, 120, 392, 304, `<rect width="352" height="264" fill="url(#rsNight)"/><circle cx="292" cy="50" r="34" fill="#ffe9a8" fill-opacity=".22"/><circle cx="292" cy="50" r="23" fill="#fff0bd"/><circle cx="284" cy="44" r="5" fill="#e9cf92"/>
${string(74, 0, 10, 150)}${string(168, 0, 92, 178)}${string(256, 0, 178, 160)}${string(352, 20, 290, 160)}
<path d="M0 216L62 158 118 204 180 164 262 220 352 190V264H0Z" fill="#241050"/>${wheel(196, 168, 54)}<path d="M0 226Q90 212 180 228T352 222V264H0Z" fill="#1a0c3e"/>${town}`)}
${frame(588, 96, 246, 190, `<rect width="206" height="150" fill="#fbeee0"/><path d="M14 22H192M14 47H192M14 72H192M14 97H192M14 122H192" stroke="#b9b2d6" stroke-width="2"/><path d="M14 92Q34 74 56 84T100 80T146 90T182 78" fill="none" stroke="#e8337a" stroke-width="6" stroke-linecap="round"/><path d="M178 66L198 77L180 90Z" fill="#e8337a"/>`)}
<path d="M296 640V380Q296 306 372 300H508Q584 306 584 380V640Z" fill="#160a33" fill-opacity=".4" transform="translate(10 12)"/><path d="M296 640V380Q296 306 372 300H508Q584 306 584 380V640Z" fill="url(#rsChair)" stroke="#07343f" stroke-width="3"/><path d="M306 520V384Q306 316 376 310H500" fill="none" stroke="#7fe8d2" stroke-width="4" stroke-linecap="round" stroke-opacity=".75"/>`

const DESK = `${glow(250, 470, 260, 190, 0.75)}
<path d="M60 676H804L818 960H46Z" fill="url(#rsWood)"/><g fill="none" stroke="#3d1418" stroke-opacity=".3" stroke-width="2">${[84, 100, 384, 402, 428, 446, 760, 782].map((x, i) => `<path d="M${x} 700Q${x + (i % 2 ? 7 : -6)} 820 ${x + 2} 941"/>`).join('')}</g><path d="M60 676H804L818 960H46Z" fill="url(#rsShine)"/>
<path d="M60 676H804V712Q440 736 60 712Z" fill="#2c0f18" fill-opacity=".5"/>
${[[120, 250], [476, 250]].map(([x, w]) => `<rect x="${x}" y="728" width="${w}" height="186" rx="16" fill="url(#rsPanel)" stroke="#4a1a1a" stroke-width="3"/><rect x="${x + 7}" y="735" width="${w - 14}" height="172" rx="11" fill="none" stroke="#e59a4c" stroke-width="2.500" stroke-opacity=".8"/>${glow(x + w / 2, 733, 96, 9)}`).join('')}
<path d="M58 598H806Q836 600 840 634L842 656H22L26 634Q32 600 58 598Z" fill="url(#rsTop)"/>
<g stroke="#7d3423" stroke-opacity=".35" stroke-width="2" fill="none"><path d="M70 616Q300 608 520 618T820 614M50 634Q240 628 460 636T830 632"/></g>
<rect x="18" y="652" width="828" height="38" rx="17" fill="url(#rsLip)" stroke="#451715" stroke-width="2"/><path d="M36 659H828" stroke="#ffd08c" stroke-width="3" stroke-linecap="round" stroke-opacity=".8"/>
${glow(230, 612, 190, 22)}${glow(150, 659, 90, 9)}${glow(610, 660, 120, 9, 0.9)}
<g><path d="M172 616Q142 560 146 496Q152 424 206 402Q226 394 238 406" fill="none" stroke="#5e3110" stroke-width="17" stroke-linecap="round"/><path d="M172 616Q142 560 146 496Q152 424 206 402Q226 394 238 406" fill="none" stroke="url(#rsGold)" stroke-width="13" stroke-linecap="round"/><path d="M160 584Q142 540 145 494Q152 436 198 408" fill="none" stroke="#fff3bd" stroke-width="3" stroke-linecap="round" stroke-opacity=".9"/>
<ellipse cx="180" cy="622" rx="46" ry="12" fill="#5e3110"/><ellipse cx="180" cy="616" rx="44" ry="12" fill="url(#rsGold)"/><ellipse cx="172" cy="612" rx="22" ry="5" fill="#fff3bd" fill-opacity=".7"/>
<path d="M172 500Q168 424 236 402Q306 396 326 456Q256 500 172 500Z" fill="url(#rsShade)" stroke="#0a4038" stroke-width="3"/><path d="M186 470Q194 428 238 412" fill="none" stroke="#e8ffe0" stroke-width="7" stroke-linecap="round" stroke-opacity=".8"/>
<path d="M172 500Q256 500 326 456Q330 474 262 498Q196 516 172 500Z" fill="#fff2b0"/>${glow(248, 494, 86, 44)}</g>
<g stroke="#a99bc4" stroke-width="1.500"><path d="M214 632l10-13 150-3 14 14-6 9-164 4Z" fill="#d9cfe8"/><path d="M216 616l12-14 148-2 12 15-6 8-162 4Z" fill="#efe8f6"/><path d="M212 599l22-17 146 3 4 15-10 7-160 3Z" fill="#fffaf4"/></g>
<g><path d="M640 640l8-34q2-8 10-8h112q8 0 10 8l8 34q0 8-8 8H648q-8 0-8-8Z" fill="#d95aa6" stroke="#7a2466" stroke-width="3"/><path d="M654 604H772" stroke="#ffc2e4" stroke-width="4" stroke-linecap="round"/><ellipse cx="714" cy="602" rx="42" ry="12" fill="url(#rsGold)" stroke="#6e3a14" stroke-width="2"/><path d="M678 596Q680 572 714 572T750 596Q714 612 678 596Z" fill="#ef4d4a" stroke="#8a1c2a" stroke-width="2.500"/><path d="M692 584Q700 577 714 577" fill="none" stroke="#ffd2c4" stroke-width="5" stroke-linecap="round"/></g>
<g><path d="M556 640V606Q556 596 568 596H596Q608 596 608 606V640Q608 648 596 648H568Q556 648 556 640Z" fill="#128a84" stroke="#07424a" stroke-width="3"/><path d="M608 608q18-2 18 14t-18 14" fill="none" stroke="#128a84" stroke-width="8"/><path d="M565 604V636" stroke="#8ff0e0" stroke-width="4" stroke-linecap="round" stroke-opacity=".8"/><ellipse cx="582" cy="598" rx="24" ry="5" fill="#4a2010"/></g>`

// A brass plate where a name would stand. The one behind the desk has a face instead.
const PLATE = `<g transform="translate(444 640)"><path d="M-88 26L-74-14Q-71-22-62-22H62Q71-22 74-14L88 26Q90 34 80 34H-80Q-90 34-88 26Z" fill="url(#rsGold)" stroke="#5e3110" stroke-width="3"/><path d="M-72 22L-61-9Q-60-12-56-12H56Q60-12 61-9L72 22Z" fill="none" stroke="#fff0b4" stroke-width="2.500" stroke-opacity=".8"/><g fill="none" stroke="#5a2c10" stroke-width="5" stroke-linecap="round"><path d="M-20 6Q0 24 20 6"/><path d="M-10-3v1M10-3v1"/></g></g>`

/** The picture, with the creature in its place. */
export function resultScene(creature) {
  const s = svg('svg', {class: 'office', viewBox: '0 0 1672 941', preserveAspectRatio: 'xMinYMid slice', 'aria-hidden': 'true'})
  s.innerHTML = `${DEFS}<g>${BACK}</g><g class="who"></g><g>${DESK}${PLATE}${glow(400, 622, 60, 6)}</g><rect x="-900" y="-400" width="3500" height="1500" fill="url(#rsDim)"/>`
  for (const [k, v] of Object.entries({x: 246, y: 262, width: 388, height: 388})) creature.setAttribute(k, v)
  s.querySelector('.who').append(creature)
  return s
}
/** A mark in red ink: the same creature, pleased or not. */
export const stamp = pleased => {
  const mouth = pleased ? 'M41 68Q60 88 80 64Q60 74 41 68Z' : 'M43 78Q60 62 79 75'
  return `<svg class="stamp" viewBox="0 0 120 116" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path stroke-width="3" d="M14 78A50 50 0 0 1 28 22M38 14A50 50 0 0 1 96 24M103 34A50 50 0 0 1 106 74M100 84A50 50 0 0 1 24 92"/><path stroke-width="4.500" d="M60 34C82 33 93 46 92 62C91 82 78 90 60 90C41 90 29 81 29 62C29 46 40 34 60 34ZM60 34Q60 24 69 19"/><path stroke-width="4" fill="${pleased ? 'currentColor' : 'none'}" d="${mouth}"/><path stroke-width="3" d="M106 6v12M100 12h12M10 96v10M5 101h10"/></g><g fill="currentColor"><circle cx="71" cy="18" r="5"/><circle cx="48" cy="55" r="6"/><circle cx="72" cy="54" r="4.800"/></g></svg>`
}
export const CLIP = `<svg class="clip" viewBox="0 0 44 92" aria-hidden="true"><g fill="none" stroke-linecap="round"><path d="M31 26L22 66a8 8 0 0 1-16-4L18 15a11 11 0 0 1 22 5L28 72a15 15 0 0 1-7 9" stroke="#3a2a4a" stroke-opacity=".35" stroke-width="5" transform="translate(3 4)"/><path id="rc" d="M31 26L22 66a8 8 0 0 1-16-4L18 15a11 11 0 0 1 22 5L28 72a15 15 0 0 1-7 9" stroke="#565066" stroke-width="5.500"/><path d="M31 26L22 66a8 8 0 0 1-16-4L18 15a11 11 0 0 1 22 5L28 72a15 15 0 0 1-7 9" stroke="#b9b7c9" stroke-width="3.200"/><path d="M30 26L21 65M17 17L7 60M39 21L28 70" stroke="#fff" stroke-width="1.300"/></g></svg>`

let paper = ''
/** Fibers for the folder, scattered once. */
export function fibers() {
  if (paper) return paper
  const c = document.createElement('canvas'),
    g = c.getContext('2d')
  c.width = c.height = 220
  let seed = 7
  const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  for (let i = 0; i < 1500; i++) {
    const x = r() * 220,
      y = r() * 220,
      a = r() * 6.3,
      l = 1 + r() * 5
    g.strokeStyle = r() > 0.5 ? `rgba(255,250,220,${0.1 + r() * 0.22})` : `rgba(140,84,20,${0.03 + r() * 0.1})`
    g.lineWidth = 0.5 + r() * 0.7
    g.beginPath()
    g.moveTo(x, y)
    g.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + r(), y + Math.sin(a) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l)
    g.stroke()
  }
  return (paper = `url(${c.toDataURL()})`)
}
