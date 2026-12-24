// The four floors as little models on plates of glass, stacked at the left of the map: the dormer of the Attic, the ring of galleries
// that is the Loop, the hall of the Station and the vaults of the Underway. Drawn once as SVG; colors of glass come from the hour.
const colors = {
    mfs: ['#a9b2dc', '#5a5f97'], // stone in the light and in the shade
    mfr: ['#6f86e0', '#3a3f92'], // roofs
    mfl: ['#c3b0ee', '#8570c0'], // fronts
    mfw: ['#fff2b0', '#ff9d2e'], // lit windows
    mfg: ['#ffe9a8', '#b06a24'], // brass
    mft: ['#c4fbff', '#1fb4d6'], // water
  },
  defs = Object.entries(colors)
    .map(
      ([id, [light, shade]]) =>
        `<linearGradient id="${id}" x1="0" y1="0" x2=".15" y2="1"><stop offset="0" stop-color="${light}"/><stop offset="1" stop-color="${shade}"/></linearGradient>`,
    )
    .join(''),
  plate =
    '<path class="under" d="M8 54L56 77Q60 79 64 77L112 54V50H8Z"/><path class="edge" d="M6.5 50L55 74.5Q60 77 65 74.5L113.5 50V53Q113 55 111 56L65 79.5Q60 82 55 79.5L9 56Q7 55 6.5 53Z"/><path class="top" d="M55 25.5Q60 23 65 25.5L111 47.5Q116 50 111 52.5L65 74.5Q60 77 55 74.5L9 52.5Q4 50 9 47.5Z"/><path class="wet" d="M56 28.5Q60 26.5 64 28.5L74 33C52 36 32 43 20 51L13 50Z"/>',
  MODEL = {
    2: `<path d="M28 60V44A32 33 0 0 1 92 44V60L88 62H32Z" fill="url(#mfr)"/><path d="M31 61V45A25 28 0 0 1 81 45V61Z" fill="url(#mfs)" stroke="#e4eaff" stroke-width="1.8"/><path d="M42 61V48A14 15 0 0 1 70 48V61Z" fill="#4a4a86"/><path d="M44.5 60V48A11.5 12.5 0 0 1 67.5 48V60Z" fill="url(#mfw)"/><path d="M56 36V60M44.5 49H67.5" stroke="#8a4a3a" stroke-width="2.2"/><path d="M26 60H88Q90 62 88 65H26Q24 62 26 60Z" fill="url(#mfs)" stroke="#e4eaff" stroke-width="1"/><path d="M36 38Q42 24 55 22" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2" stroke-linecap="round"/>`,
    1: `<g transform="rotate(-9 60 46)"><ellipse cx="60" cy="54" rx="34" ry="17" fill="#6a4030" fill-opacity=".45"/><path d="M26 41A34 18 0 0 1 94 41V48A34 18 0 0 1 26 48Z" fill="#8a5530"/><ellipse cx="60" cy="43" rx="23" ry="10" fill="url(#mft)"/><path d="M46 45Q53 49 61 47T74 44" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="1.6"/><path fill-rule="evenodd" d="M26 41A34 18 0 0 1 94 41A34 18 0 0 1 26 41ZM37 41A23 11 0 0 0 83 41A23 11 0 0 0 37 41Z" fill="url(#mfg)" stroke="#fff0bd" stroke-width="1.3"/><path d="M37 42A23 11 0 0 1 83 42V45A23 11 0 0 0 37 45Z" fill="#6f4228" fill-opacity=".75"/><path d="M31 41A29 14.5 0 0 1 89 41" fill="none" stroke="#7a4a30" stroke-width="4" stroke-dasharray="5 4"/><path d="M31 42A29 14.5 0 0 0 89 42" fill="none" stroke="#ffd566" stroke-width="3.4" stroke-dasharray="3 5"/><path d="M27 46A34 18 0 0 0 93 46" fill="none" stroke="#ffd98a" stroke-width="1.6"/></g>`,
    0: `<path d="M12 52L60 73L110 49L104 44L16 46Z" fill="#7a7fb0"/><path d="M12 52L60 73L110 49V53L60 78L12 56Z" fill="#5a5f97"/><path d="M58 70L104 47L92 41L38 60Z" fill="url(#mfw)" fill-opacity=".75"/><path d="M18 29L36 14Q38 12 42 12L70 12L96 32L92 34L40 38Z" fill="url(#mfr)"/><path d="M20 31L38 38V63L20 54Z" fill="#5560a8"/><path d="M38 40Q66 12 98 30V46L38 63Z" fill="url(#mfl)"/><path d="M34 40Q64 8 101 29L100 33Q66 14 37 44Z" fill="#dccffb"/><path d="M48 42L86 34V48L48 59Z" fill="url(#mfw)"/><path d="M57.5 40V56M67 38V54M76.5 36V51M48 49L86 40" stroke="#8a5a7a" stroke-width="1.7"/><path d="M24 40L33 44V54L24 49.5Z" fill="url(#mfw)" stroke="#8a5a7a"/><circle cx="68" cy="26" r="5.5" fill="url(#mfw)" stroke="#fff" stroke-width="1.5"/><path d="M89 36L95 35V46L89 48Z" fill="#4a4a86"/>`,
    B: `<path d="M20 58V40A24 27 0 0 1 61 20L86 30L88 50L58 68Z" fill="#4d5a92"/><path d="M50 21L80 27A22 24 0 0 1 98 50V55L74 66Z" fill="url(#mfr)"/><path d="M55 20L85 28M66 22L94 38M72 28L98 48" stroke="#a9b8f4" stroke-opacity=".7" stroke-width="2"/><path fill-rule="evenodd" d="M20 60V42A27 28 0 0 1 74 42V66L64 68V44A17 18 0 0 0 30 44V60Z" fill="url(#mfs)" stroke="#e4eaff" stroke-width="1.6"/><path d="M30 60V44A17 18 0 0 1 64 44V68L58 71Z" fill="#33366e"/><path d="M36 58V46A11 12 0 0 1 58 46V66L54 68Z" fill="url(#mfw)" fill-opacity=".85"/><path d="M36 57L58 66L46 73Q42 74 38 72L20 63Z" fill="#8a94c8"/><path d="M50 63L42 67.5M36 70L31 72" stroke="#ffd566" stroke-width="2.2" stroke-linecap="round"/><path d="M78 65V50A7.5 3.5 0 0 1 93 50V60A7.5 3.5 0 0 1 78 65Z" fill="url(#mft)" stroke="#eaffff" stroke-width="1.4"/><path d="M82 52V62" stroke="#fff" stroke-width="2" stroke-opacity=".9" stroke-linecap="round"/><path d="M24 40Q28 24 42 19" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2" stroke-linecap="round"/>`,
  }
/** The picture of a floor: '2', '1', '0' or 'B'. */
export const floorModel = l =>
  `<svg viewBox="0 0 120 84" aria-hidden="true"><defs>${defs}</defs>${plate}<g class="model">${MODEL[l]}</g></svg>`
