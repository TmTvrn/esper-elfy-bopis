// The marks on a gamepad's buttons, drawn by us and kept as letters of a tiny font. A prompt stays plain text, so every key cap,
// sentence and canvas shows them without knowing about them; where the font cannot load, the computer's own sign stands in.
const EM = 1000,
  ROUND = 16, // points in a full circle
  MID = 360, // the middle of a capital letter
  SPOT = 235, // from the middle of the pad's four buttons to each of them
  LARGE = 1.24, // signs stand a little taller than letters
  WIDE = 1130 // what one sign takes of the line

/** A soft outline around a few points: every corner is a piece of a circle. The points go clockwise as seen on the page. */
function soft(points, r, inside = false) {
  const n = points.length,
    out = []
  points.forEach(([x, y], i) => {
    const [px, py] = points[(i + n - 1) % n],
      [qx, qy] = points[(i + 1) % n],
      // the outward side of an edge is on its left when y points up and the points go clockwise
      from = n > 1 ? Math.atan2(y - py, x - px) + Math.PI / 2 : 2 * Math.PI,
      to = n > 1 ? Math.atan2(qy - y, qx - x) + Math.PI / 2 : 0
    let turn = from - to
    while (n > 1 && turn < 0) turn += 2 * Math.PI
    const steps = Math.max(1, Math.round((ROUND * turn) / (2 * Math.PI)))
    for (let k = 0; k <= steps - (n > 1 ? 0 : 1); k++) {
      const a = from - (turn * k) / steps
      out.push([Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r)])
    }
  })
  return inside ? out.reverse() : out
}
const line = (points, width, r) => [soft(points, r), soft(points, r - width, true)]
/** Four buttons as they lie under the thumb, the one that is meant large and full. */
const four = at => [[0, SPOT], [SPOT, 0], [0, -SPOT], [-SPOT, 0]].map(([x, y], i) => soft([[500 + x, MID + y]], i === at ? 195 : 92))
/** The cross under the left thumb, with one arm grown. */
const cross = at => {
  const [x, y] = [[0, 1], [1, 0], [0, -1], [-1, 0]][at]
  return [
    soft([[250, MID], [750, MID]], 62),
    soft([[500, MID + 250], [500, MID - 250]], 62),
    soft([[500 + x * 250, MID + y * 250], [500 + x * 330, MID + y * 330]], 150),
  ]
}
const MARKS = {
  '✕': [soft([[270, MID + 230], [730, MID - 230]], 62), soft([[270, MID - 230], [730, MID + 230]], 62)],
  '○': line([[500, MID]], 120, 345),
  '□': line([[270, MID + 230], [730, MID + 230], [730, MID - 230], [270, MID - 230]], 118, 124),
  '△': line([[500, MID + 270], [785, MID - 220], [215, MID - 220]], 118, 124),
  '◓': four(0),
  '◑': four(1),
  '◒': four(2),
  '◐': four(3),
  '⇡': cross(0),
  '⇢': cross(1),
  '⇣': cross(2),
  '⇠': cross(3),
}

/** The font file, written table by table: outlines of straight pieces are enough at the size of a key cap. */
export function marksFont() {
  const glyphs = [
      [],
      ...Object.values(MARKS).map(g => g.map(c => c.map(([x, y]) => [Math.round(WIDE / 2 + (x - 500) * LARGE), Math.round(MID + (y - MID) * LARGE)]))),
    ],
    codes = Object.keys(MARKS).map(c => c.codePointAt(0))
  const bytes = list => new Uint8Array(list.flatMap(([size, v]) => Array.from({length: size}, (_, i) => (v >> (8 * (size - 1 - i))) & 255)))
  const u2 = (...v) => v.map(x => [2, x & 65535]),
    u4 = (...v) => v.map(x => [4, x | 0])
  const drawn = glyphs.map(contours => {
    const P = contours.flat()
    if (!P.length) return new Uint8Array(0)
    const xs = P.map(p => p[0]),
      ys = P.map(p => p[1]),
      step = v => v.map((x, i) => x - (i ? v[i - 1] : 0))
    let end = -1
    const b = bytes([
        ...u2(contours.length, Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)),
        ...contours.flatMap(c => u2((end += c.length))),
        ...u2(0),
        ...P.map(() => [1, 1]), // every point lies on the outline
        ...u2(...step(xs), ...step(ys)),
      ]),
      padded = new Uint8Array((b.length + 3) & ~3)
    padded.set(b)
    return padded
  })
  const at = [0]
  for (const g of drawn) at.push(at.at(-1) + g.length)
  const all = glyphs.flat(2),
    most = Math.max(...glyphs.map(g => g.flat().length)),
    [xs, ys] = [0, 1].map(i => all.map(p => p[i])),
    box = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]
  // one piece of the character map for each sign, in rising order, and the closing piece
  const order = codes.map((c, i) => [c, i + 1]).sort((a, b) => a[0] - b[0]),
    pieces = order.length + 1,
    fits = 2 ** Math.floor(Math.log2(pieces)),
    map = [
      ...u2(4, 16 + pieces * 8, 0, pieces * 2, fits * 2, Math.log2(fits), (pieces - fits) * 2),
      ...u2(...order.map(o => o[0]), 65535, 0, ...order.map(o => o[0]), 65535),
      ...u2(...order.map(([c, g]) => g - c), 1, ...Array(pieces).fill(0)),
    ]
  const words = [[1, 'Dewmarks'], [2, 'Regular'], [3, 'Dewmarks'], [4, 'Dewmarks'], [6, 'Dewmarks']],
    text = words.map(w => w[1]).join('')
  let seat = 0
  const TABLES = {
    'OS/2': bytes([
      ...u2(3, EM, 600, 5, 0, 650, 700, 0, 140, 650, 700, 0, 480, 50, 250, 0),
      ...Array(10).fill([1, 0]),
      ...u4(0, 0, 0, 0),
      ...[...'BOPS'].map(c => [1, c.charCodeAt(0)]),
      ...u2(64, order[0][0], order.at(-1)[0], 800, -200, 90, 950, 250),
      ...u4(1, 0),
      ...u2(500, 700, 0, 32, 1),
    ]),
    cmap: bytes([...u2(0, 1, 3, 1), ...u4(12), ...map]),
    glyf: new Uint8Array(drawn.flatMap(g => [...g])),
    head: bytes([...u4(0x10000, 0x10000, 0, 0x5f0f3cf5), ...u2(3, EM), ...u4(0, 0, 0, 0), ...u2(...box, 0, 8, 2, 1, 0)]),
    hhea: bytes([...u4(0x10000), ...u2(950, -250, 0, WIDE, 0, 0, WIDE, 1, 0, 0, 0, 0, 0, 0, 0, glyphs.length)]),
    hmtx: bytes(glyphs.flatMap(g => u2(WIDE, g.length ? Math.min(...g.flat().map(p => p[0])) : 0))),
    loca: bytes(u4(...at)),
    maxp: bytes([...u4(0x10000), ...u2(glyphs.length, most, Math.max(...glyphs.map(g => g.length)), 0, 0, 1, ...Array(8).fill(0))]),
    name: bytes([
      ...u2(0, words.length, 6 + 12 * words.length),
      ...words.flatMap(([id, w]) => {
        const r = u2(3, 1, 1033, id, w.length * 2, seat)
        seat += w.length * 2
        return r
      }),
      ...[...text].map(c => [2, c.charCodeAt(0)]),
    ]),
    post: bytes([...u4(0x30000, 0), ...u2(-100, 50), ...u4(0, 0, 0, 0, 0)]),
  }
  const names = Object.keys(TABLES),
    n = names.length,
    big = 2 ** Math.floor(Math.log2(n)),
    sum = b => {
      let s = 0
      for (let i = 0; i < b.length; i += 4) s = (s + ((b[i] << 24) | (b[i + 1] << 16) | (b[i + 2] << 8) | b[i + 3])) >>> 0
      return s
    },
    lead = [...u4(0x10000), ...u2(n, big * 16, Math.log2(big), (n - big) * 16)]
  let place = 12 + 16 * n
  const seats = names.map(k => {
    const from = place
    lead.push(...[...k].map(c => [1, c.charCodeAt(0)]), ...u4(sum(TABLES[k]), from, TABLES[k].length))
    place += (TABLES[k].length + 3) & ~3
    return from
  })
  const file = new Uint8Array(place)
  file.set(bytes(lead))
  names.forEach((k, i) => file.set(TABLES[k], seats[i]))
  return file
}
if (typeof FontFace !== 'undefined')
  new FontFace('Dewmarks', marksFont(), {unicodeRange: Object.keys(MARKS).map(c => 'U+' + c.codePointAt(0).toString(16)).join()})
    .load()
    .then(f => document.fonts.add(f))
    .catch(() => {}) // the computer's own signs then
