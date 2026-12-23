// The park's name as a drawing: rounded brass strokes with a blue gem at each side.
const W = 'M0 0 9 40 18 12 27 40 36 0',
  glyph = {
    W: [W, 36],
    O: ['M14 0a14 20 0 1 0 .1 0Z', 28],
    N: ['M0 40V0L24 40V0', 24],
    D: ['M0 0H8C32 0 32 40 8 40H0Z', 26],
    E: ['M22 0H0V40H22M0 19H17', 22],
    R: ['M0 40V0H11C28 0 28 21 11 21H0M11 21L24 40', 24],
    H: ['M0 0V40M24 0V40M0 20H24', 24],
    L: ['M0 0V40H21', 21],
  }

function lettering(word) {
  let x = 0
  const paths = [...word]
    .map(c => {
      const [d, w] = glyph[c]
      const p = `<path transform="translate(${x} 0)" d="${d}"/>`
      x += w + 11
      return p
    })
    .join('')
  return {paths, w: x - 11}
}

export function wordmark() {
  const a = lettering('WONDER'),
    b = lettering('WHEEL'),
    W2 = Math.max(a.w, b.w) + 52
  const line = (l, y) =>
    `<g transform="translate(${(W2 - l.w) / 2} ${y})"><g stroke="#8d5a2b" stroke-width="11">${l.paths}</g><g stroke="#e2ac4f" stroke-width="7.5">${l.paths}</g><g stroke="#fff4da" stroke-width="3.6">${l.paths}</g></g>`
  const gem = (x, y) => `<path d="M${x} ${y - 9}l8 9-8 9-8-9Z" fill="#39d8e6" stroke="#e2ac4f" stroke-width="2"/>`
  return `<svg class="mark" viewBox="0 0 ${W2} 126" role="img" aria-label="Wonder Wheel" fill="none" stroke-linecap="round" stroke-linejoin="round">${line(a, 13)}${line(b, 73)}${gem(14, 93)}${gem(W2 - 14, 93)}</svg>`
}
