// The four carts of the morning, small enough for a button: one box on wheels, and what makes each of them somebody.
const INK = '#1c1738'
const box = ({
  front,
  side,
  inside,
  rim,
  extra = '',
  on = '',
  behind = '',
}) => `<svg class="cl-mark" viewBox="0 0 124 104" aria-hidden="true"><g stroke="${INK}" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round">
<ellipse cx="72" cy="91" rx="48" ry="8" fill="#0b3c58" fill-opacity=".2" stroke="none"/>${behind}
<g fill="#4b4a63"><circle cx="93" cy="74" r="6"/></g>
<path fill="${inside}" d="M26 35 50 45 115 32 82 20Z"/><path fill="#000" fill-opacity=".22" stroke="none" d="M30 35 82 22 107 31 82 28Z"/>${on}
<path fill="${side}" d="M26 35 50 45 53 86 31 71Z"/><path fill="${front}" d="M50 45 115 32 110 71 53 86Z"/>
<path fill="#fff" fill-opacity=".28" stroke="none" d="M53 53 111 41 110.500 47 54 60Z"/><path fill="#1c1738" fill-opacity=".16" stroke="none" d="M53 78 111 63 110 70 53.500 84Z"/>
<path fill="none" stroke="${INK}" stroke-width="8.600" d="M26 35 50 45 115 32"/><path fill="none" stroke="${rim}" stroke-width="4" d="M26 35 50 45 115 32"/><path fill="none" stroke="${INK}" stroke-width="5.600" d="M26 35 82 20 115 32"/><path fill="none" stroke="${rim}" stroke-width="2.200" d="M26 35 82 20 115 32"/>
<path fill="none" stroke-width="5.600" d="M31 50 44 57"/><path fill="none" stroke="#ff9a2e" stroke-width="2.800" d="M31 50 44 57"/>
${[
  [33, 77],
  [56, 92],
  [107, 77],
]
  .map(
    ([x, y]) =>
      `<circle cx="${x}" cy="${y}" r="7.400" fill="#4b4a63"/><circle cx="${x}" cy="${y}" r="2.400" fill="#e8f3ff" stroke="none"/>`,
  )
  .join('')}
<g transform="matrix(.95 -.21 .02 1 82 61)">${extra}</g></g></svg>`
const star = (x, y, r, k = 0.46) =>
  'M' +
  Array.from({length: 10}, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5,
      q = i % 2 ? r * k : r
    return `${(x + Math.cos(a) * q).toFixed(1)} ${(y + Math.sin(a) * q).toFixed(1)}`
  }).join('L') +
  'Z'
const spark = (x, y, r) =>
  `M${x} ${y - r}Q${x + r * 0.14} ${y - r * 0.14} ${x + r * 0.7} ${y}Q${x + r * 0.14} ${y + r * 0.14} ${x} ${y + r}Q${x - r * 0.14} ${y + r * 0.14} ${x - r * 0.7} ${y}Q${x - r * 0.14} ${y - r * 0.14} ${x} ${y - r}Z`

/** In the order of CARTS in lines-clockin.mjs. */
export const CART_MARKS = [
  // Old Reliable: patched once, and it squeaks
  box({
    front: '#8a4fd0',
    side: '#6a37ab',
    inside: '#ffc93c',
    rim: '#b98cf0',
    extra:
      '<path fill="#ffc93c" stroke-width="2.200" d="M-12 -7 3 -12 13 -6 14 5 4 11 -10 9 -15 1Z"/><path fill="none" stroke="#a86a00" stroke-width="2" d="M-8 -3-6 -3M9 -4 11 -4M-7 5-5 5M7 6 9 6"/>',
    behind:
      '<g fill="#ffc93c" stroke-width="2.200"><path d="M17 5 23 3 25 18 20 19Z"/><path d="M3 20 8 16 18 26 14 30Z"/><path d="M0 40 1 34 15 37 14 42Z"/></g>',
  }),
  // The Lemon
  box({
    front: '#ffc62b',
    side: '#e59a10',
    inside: '#ffe27a',
    rim: '#ffe9a0',
    extra: `<circle r="13.500" fill="#fff6cf" stroke="#b56d00" stroke-width="2.200"/><circle r="10" fill="#ffd84a" stroke="none"/><path stroke="#fff6cf" stroke-width="2.200" d="${[
      0, 1, 2, 3,
    ]
      .map(i => {
        const a = (i * Math.PI) / 4
        return `M${(10 * Math.cos(a)).toFixed(1)} ${(10 * Math.sin(a)).toFixed(1)}L${(-10 * Math.cos(a)).toFixed(1)} ${(-10 * Math.sin(a)).toFixed(1)}`
      })
      .join('')}"/>`,
    on: '<path fill="none" d="M84 30Q84 22 82 17"/><path fill="#37b45c" stroke-width="2.400" d="M82 17C72 19 62 14 60 6 70 2 80 7 82 17ZM82 17C83 7 93 1 105 5 102 14 92 19 82 17Z"/>',
  }),
  // Sticker Wagon
  box({
    front: '#ff62ad',
    side: '#8d4bcf',
    inside: '#7a3dbb',
    rim: '#e6c3ff',
    extra: `<path fill="#fff" stroke="#fff" stroke-width="5" d="${star(3, -1, 11, 0.55)}"/><path fill="#ffc93c" stroke-width="1.800" d="${star(3, -1, 11, 0.55)}"/><circle cx="-15" cy="6" r="6" fill="#5fe3d0" stroke="#fff" stroke-width="2"/><path fill="#ff5a6e" stroke="#fff" stroke-width="1.800" d="M20 9C13 4 14 -2 18 -1 20 -1 20 1 20 1 20 1 21 -1 23 -1 27 -1 27 4 20 9Z"/>`,
    behind:
      '<path fill="none" stroke-width="7" d="M88 24 84 8 106 5 114 26"/><path fill="none" stroke="#c7d3e6" stroke-width="2.600" d="M88 24 84 8 106 5 114 26"/>',
  }),
  // New One
  box({
    front: '#1fb5b8',
    side: '#0f8390',
    inside: '#8ff0ea',
    rim: '#c5fbf5',
    extra: `<path fill="#fffbe2" stroke="none" d="${spark(5, -2, 14)}"/><path fill="#fff" stroke="none" d="${spark(-13, 5, 9)}"/><path fill="#fff" stroke="none" d="${spark(20, 8, 6)}"/>`,
    behind:
      '<path fill="none" stroke-width="7" d="M86 22 84 11 98 9 104 26"/><path fill="none" stroke="#e8f3ff" stroke-width="2.600" d="M86 22 84 11 98 9 104 26"/>',
  }),
]
