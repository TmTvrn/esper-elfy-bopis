// The four floors as little models on plates of glass, stacked at the left of the map: the dormer of the Attic, the ring of galleries
// that is the Loop, the hall of the Station and the moving stairs of the Underway. Drawn once as SVG; colors of glass come from the hour.
const colors = {
    mfs: ['#b9c6e2', '#56648f'], // stone in the light and in the shade
    mfd: ['#6b7aa6', '#343c6b'], // stone in the dark
    mfr: ['#5f86dc', '#26357f'], // roofs
    mfl: ['#d3bdf4', '#7f68ba'], // fronts
    mfw: ['#fff6b8', '#ff9a24'], // lit windows
    mfg: ['#ffe3a0', '#9a5a22'], // brass
    mfk: ['#a8683a', '#54301f'], // brass in the shade
    mft: ['#d2fdff', '#22bfe0'], // water
  },
  defs =
    Object.entries(colors)
      .map(
        ([id, [light, shade]]) =>
          `<linearGradient id="${id}" x1="0" y1="0" x2=".2" y2="1"><stop offset="0" stop-color="${light}"/><stop offset="1" stop-color="${shade}"/></linearGradient>`,
      )
      .join('') +
    '<radialGradient id="mfh"><stop offset="0" stop-color="#ffc766" stop-opacity=".95"/><stop offset="1" stop-color="#ffb04a" stop-opacity="0"/></radialGradient>' +
    '<linearGradient id="mfp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#c8f6ff" stop-opacity=".5"/></linearGradient>',
  TOP = 'M55 25.5Q60 23 65 25.5L113 47.5Q118 50 113 52.5L65 74.5Q60 77 55 74.5L7 52.5Q2 50 7 47.5Z',
  plate = `<path class="under" d="M8 56L56 80Q60 82 64 80L112 56V51H8Z"/><path class="edge" d="M4 50L55 74.500Q60 77 65 74.500L116 50V52.500Q115.500 54.500 113 56L65 78.500Q60 81 55 78.500L7 56Q4.500 54.500 4 52.500Z"/><path class="top" d="${TOP}"/><path d="${TOP}" fill="url(#mfp)"/><path d="M57 29.500Q60 28 63 29.500L107 50L63 70.500Q60 72 57 70.500L13 50Z" fill="none" stroke="#fff" stroke-opacity=".4"/><path class="wet" d="M10 52.500L56 73.500Q60 75.500 64 73.500L76 68Q62 71 54 68.500Z"/>`,
  shade = (x, y, rx, ry) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#123a72" fill-opacity=".34"/>`,
  glow = (x, y, rx, ry) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#mfh)"/>`
/** The Loop's little windows, around the outer wall of its ring. */
const arches = Array.from({length: 11}, (_, i) => {
  const a = Math.PI * (0.06 + (i / 10) * 0.88),
    x = 60 + 29.5 * Math.cos(a),
    y = 48.5 + 12.6 * Math.sin(a)
  return `<path d="M${(x - 1.7).toFixed(1)} ${(y + 3).toFixed(1)}v-3.600q1.700-2.600 3.400 0v3.600z"/>`
}).join('')
const MODEL = {
  2: `${shade(64, 57, 34, 10)}<path d="M40 55V41A24 25 0 0 1 88 41V54L84 58H44Z" fill="url(#mfd)"/><path d="M32 57V43A23.500 25 0 0 1 79 43V57Z" fill="url(#mfs)"/><path d="M33.500 56V43A22 23.500 0 0 1 69 25" fill="none" stroke="#f2f7ff" stroke-width="1.700" stroke-linecap="round"/><path d="M79 43A23 25 0 0 0 66 21Q82 22 88 41V54L79 57Z" fill="#2a3266" fill-opacity=".5"/><path d="M42 57V45.500A13.500 14.500 0 0 1 69 45.500V57Z" fill="#38406e"/><path d="M44.500 57V46A11 12 0 0 1 66.500 46V57Z" fill="url(#mfw)"/><path d="M55.500 34.500V57M44.500 47H66.500" stroke="#9a5326" stroke-width="1.900"/><path d="M27 56H84L88 54L89 58.500L84 61.500H29Q26 61 27 56Z" fill="url(#mfs)"/><path d="M28 57H84" stroke="#f2f7ff" stroke-width="1.100" stroke-opacity=".9"/><path d="M36 34H42M34 43H40M74 36H77M73 46H78" stroke="#46507f" stroke-opacity=".6"/>${glow(56, 65, 17, 5)}`,
  1: `${shade(63, 58, 34, 11)}<g transform="rotate(-14 60 46)"><path d="M26 42A34 16.500 0 0 0 94 42V49.500A34 16.500 0 0 1 26 49.500Z" fill="url(#mfk)"/><g fill="#ffd36a">${arches}</g><path fill-rule="evenodd" d="M26 41.500A34 16.500 0 0 1 94 41.500A34 16.500 0 0 1 26 41.500ZM35.500 41.500A24.500 10.800 0 0 0 84.500 41.500A24.500 10.800 0 0 0 35.500 41.500Z" fill="url(#mfg)"/><path d="M35.500 41.500A24.500 10.800 0 0 1 84.500 41.500V46.500A24.500 10.800 0 0 0 35.500 46.500Z" fill="#5a331f"/><path d="M39 40.500A24.500 10.800 0 0 1 81 40.500" fill="none" stroke="#ffcf6a" stroke-width="1.700" stroke-dasharray="1.800 3.600"/><path d="M26.600 40A34 16.500 0 0 1 70 26" fill="none" stroke="#fff6d2" stroke-width="1.700" stroke-linecap="round"/><path d="M36 43A24.500 10.800 0 0 0 84 43" fill="none" stroke="#fff0bd" stroke-width="1.100"/><path d="M31 42A29.500 13.700 0 0 0 89 42" fill="none" stroke="#8a4c22" stroke-width="1.300" stroke-dasharray="4 3.500"/></g>${glow(74, 60, 20, 5)}`,
  0: `<path d="M8 55L60 78L114 52V49Q108 42 98 42L20 44Q8 46 8 52Z" fill="#6a5a78"/><path d="M8 52L60 75L114 49Q108 41 98 41L20 43Q8 45 8 52Z" fill="#a08cb0"/><path d="M12 52L60 73L110 49" fill="none" stroke="#ffe0a4" stroke-width="1.300" stroke-opacity=".9"/><path d="M42 66L104 45L92 41L38 58Z" fill="url(#mfw)" fill-opacity=".9"/><path d="M19 32L36 38V60L19 53Z" fill="url(#mfd)"/><path d="M22.500 39L31.500 42.500V52.500L22.500 49Z" fill="url(#mfw)" stroke="#8a4c33" stroke-width=".9"/><path d="M36 40Q66 6 99 28V45L36 60.500Z" fill="url(#mfl)"/><path d="M15 32L38 11Q41 9 45 9L69 9Q86 12 101 27L99 31Q68 7 36 43L16 35Z" fill="url(#mfr)"/><path d="M19 31L40 13M26 33L48 11M32 36Q46 18 62 11" stroke="#9fc0ff" stroke-opacity=".55" stroke-width="1.100" fill="none"/><path d="M35 43Q66 8 101 29.500" fill="none" stroke="#fff" stroke-width="2.300"/><path d="M35 46Q66 12 100 32" fill="none" stroke="#5a4390" stroke-opacity=".6" stroke-width="1.300"/><path d="M44 57.500V44L56 40V54.500ZM58.500 54V39.500L73 35.500V50.500ZM75.500 49.800V35L87 33V47Z" fill="url(#mfw)" stroke="#8a4c33"/><path d="M50 56V42M65.700 52.300V37.500M81 48.500V34M44 49.500L56 46M58.500 45.500L73 41.500M75.500 41L87 38.500" stroke="#a8622c" stroke-width=".9"/><path d="M90 47V34L96 33.500V45.500Z" fill="#4c4383"/><circle cx="68" cy="25.500" r="5.400" fill="url(#mfg)" stroke="#fff" stroke-width="1.300"/><circle cx="68" cy="25.500" r="2.400" fill="#fffbe0"/><path d="M36 60.500L99 45" stroke="#53407f" stroke-width="1.300"/>${glow(70, 57, 28, 7)}`,
  B: `${shade(62, 60, 36, 11)}<path d="M30 40Q30 34 38 33L64 28L72 40L70 52L40 62L30 56Z" fill="#134b7c" fill-opacity=".55"/><path d="M34 40L62 33V49L34 57Z" fill="url(#mft)"/><path d="M34 40L62 33M34 57L62 49" stroke="#f0ffff" stroke-width="1.600"/><path d="M40 39.500V54M48 37.500V52M56 35.500V50" stroke="#fff" stroke-opacity=".75" stroke-width="1.200"/><path d="M27 39Q27 35 31 35L34 38V58L30 60Q27 59 27 56Z" fill="url(#mfs)"/><path d="M58 60V42Q59 24 78 21L98 20Q101 21 100 24L84 27Q70 30 69 44V62L63 64Z" fill="url(#mfs)"/><path d="M69 62V45Q70 31 84 28L100 25V30L86 33Q76 35 75 46V60Z" fill="url(#mfd)"/><path d="M61 60V43Q62 28 79 24L97 22" fill="none" stroke="#c98a4a" stroke-width="2.600" stroke-dasharray="1.700 1.700"/><path d="M58.500 58V42Q59.500 24.500 78 21.500L98 20.500" fill="none" stroke="#f4f9ff" stroke-width="1.300"/><path d="M90 31V47L96 45V29.500Z" fill="url(#mfd)"/><path d="M58 60L63 64L75 60V56L63 60Z" fill="#2f376a" fill-opacity=".6"/>${glow(48, 62, 16, 4)}`,
}
/** The picture of a floor: '2', '1', '0' or 'B'. */
export const floorModel = l =>
  `<svg viewBox="0 0 120 84" aria-hidden="true"><defs>${defs}</defs>${plate}<g class="model"${l === '0' ? '' : ' transform="translate(60 50) scale(.84) translate(-60 -48)"'}>${MODEL[l]}</g></svg>`
