// The playfield of Moon Marbles, painted on a canvas in the cabinet's own colors.
import {numeral, addCss} from '../../wrist/kit.mjs'
import {FIELD, CUPS, LIPS} from '../moon-marbles.mjs'
import {createGlass, make} from './glass.mjs'

const S = 8 // canvas dots for one unit of the field
const CSS = `
.pl-marbles .pl-plate{flex-direction:row;align-items:stretch;gap:var(--s-24);padding:var(--s-24) var(--s-32) var(--s-24) var(--s-24)}
.pl-marbles canvas{display:block;height:min(calc(100dvh - 112*var(--u)),calc(620*var(--u)));width:auto;aspect-ratio:${FIELD.w}/${FIELD.h};border-radius:calc(24*var(--u));touch-action:none;box-shadow:0 0 0 2px var(--rim-b)}
.pl-marbles .side{width:calc(236*var(--u));display:flex;flex-direction:column;gap:var(--s-8);text-align:left;padding-top:var(--s-12)}
.pl-marbles .fact{color:var(--dim)}
.pl-marbles .big{justify-content:flex-start;color:var(--ink)}
.pl-marbles .left{display:flex;gap:var(--s-8);margin-top:var(--s-6)}
.pl-marbles .left i{width:calc(24*var(--u));height:calc(24*var(--u));border-radius:50%;background:radial-gradient(circle at 34% 28%,#fff 24%,var(--frost));box-shadow:0 0 0 1.5px var(--rim-b)}
.pl-marbles .left i.gone{background:var(--well);opacity:.6}
.pl-marbles .side p{margin-top:var(--s-8);text-wrap:pretty}
.pl-marbles .side .score{margin-block:auto}
.pl-marbles .side .score .fact{font:var(--f-body)}
.pl-marbles .side .dw-button{margin-top:var(--s-8)}
@media (max-height:500px){.pl-marbles .side{width:calc(212*var(--t));padding-top:0}.pl-marbles h2{font:var(--f-label)}.pl-marbles .fact:has(.left){display:flex;justify-content:space-between;align-items:center}.pl-marbles .left{margin:0}.pl-marbles .big .dw-num{font:var(--f-sign)}}
@media (max-aspect-ratio:4/5){.pl-marbles .pl-plate{flex-direction:column;padding:var(--s-24)}.pl-marbles canvas{height:auto;width:min(80vw,56dvh)}.pl-marbles .side{width:auto}}
`

/** on('press'): a marble is let go. best: the most points so far, if there are any. */
export function createMarblesScreen(on, {best} = {}) {
  const canvas = Object.assign(make('canvas'), {width: FIELD.w * S, height: FIELD.h * S}),
    score = numeral('0'),
    beads = Array.from({length: FIELD.marbles}, () => make('i')),
    left = make('div', 'left', beads),
    hint = make('p', 'dw-dim', 'Drop when the chute is where you want it. Light all three stars to double up.'),
    glass = createGlass({
      where: 'mid',
      field: canvas,
      // what it is and how it goes, then the score in the middle, then the marbles beside the button that lets them go
      inside: [
        make('div', '', [make('h2', '', 'Moon Marbles'), hint]),
        make('div', 'score', [
          make('div', 'fact', 'Score'),
          make('div', 'big', [score, make('span', 'unit', 'points')]),
          best != null && make('div', 'fact', `Best ${best} points`),
        ]),
        make('div', 'fact', ['Marbles', left]),
      ],
      word: 'Drop',
      key: 'E',
      press: () => on('press'),
    })
  addCss('pl-marbles-css', CSS)
  left.setAttribute('role', 'img')
  glass.root.classList.add('pl-marbles')
  const x = canvas.getContext('2d'),
    sparks = [],
    words = []
  canvas.addEventListener('pointerdown', e => {
    e.preventDefault()
    e.stopPropagation()
    on('press')
  })
  const back = x.createLinearGradient(0, 0, 0, canvas.height)
  back.addColorStop(0, '#16165a')
  back.addColorStop(1, '#5a1a72')
  const sky = Array.from({length: 46}, (_, i) => [(i * 83) % 100, (i * 47) % 130, 0.25 + (i % 4) * 0.12])
  const dot = (cx, cy, r, c) => {
    x.fillStyle = c
    x.beginPath()
    x.arc(cx * S, cy * S, r * S, 0, 7)
    x.fill()
  }
  const text = (t, cx, cy, size, c) => {
    x.fillStyle = c
    x.font = `600 ${size * S}px Fredoka,system-ui`
    x.textAlign = 'center'
    x.textBaseline = 'middle'
    x.fillText(t, cx * S, cy * S)
  }
  return {
    /** A burst where something happened on the field. */
    burst(cx, cy, color, n = 8, word) {
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 6.283
        sparks.push({x: cx, y: cy, vx: Math.cos(a) * 26, vy: Math.sin(a) * 26, age: 0, color})
      }
      if (word) words.push({x: cx, y: cy, word, age: 0, color})
    },
    draw(game, dt, keys, still) {
      x.fillStyle = back
      x.fillRect(0, 0, canvas.width, canvas.height)
      for (const [sx, sy, r] of sky) dot(sx, sy, r, 'rgba(255,248,232,.45)')
      // the moon the marbles fall past
      dot(82, 22, 11, 'rgba(255,236,170,.16)')
      dot(86, 19, 9, '#1c1a60')
      // cups
      CUPS.forEach((points, i) => {
        const a = LIPS[i],
          w = LIPS[i + 1] - a,
          lit = game.cup?.i === i && game.t - game.cup.at < 0.9
        x.fillStyle = lit ? '#ffd45a' : points >= 100 ? '#e0532f' : points >= 50 ? '#8a3bd0' : '#2b2f86'
        x.beginPath()
        x.roundRect((a + 0.6) * S, (FIELD.h - 12) * S, (w - 1.2) * S, 14 * S, 3 * S)
        x.fill()
        text(String(points), a + w / 2, FIELD.h - 6, points >= 100 ? 4.4 : 5.6, lit ? '#142039' : '#fff8e8')
      })
      for (const lip of LIPS.slice(1, -1)) dot(lip, FIELD.h - 12, 0.9, '#ffd45a')
      game.pegs.forEach((p, i) => {
        const star = game.stars.includes(i),
          on = game.lit.has(i),
          r = FIELD.peg * (1 + p.hit * 0.45)
        if (p.hit) dot(p.x, p.y, r + 2.2 * p.hit, `rgba(143,244,255,${0.35 * p.hit})`)
        if (!star) return dot(p.x, p.y, r, p.hit ? '#fff' : '#8ff4ff')
        x.fillStyle = on ? '#ffd45a' : '#7a6fb0'
        x.beginPath()
        for (let k = 0; k < 10; k++) {
          const a = (k * Math.PI) / 5,
            q = (k % 2 ? 1.4 : 3.4) * (1 + p.hit * 0.4)
          x.lineTo((p.x + Math.sin(a) * q) * S, (p.y - Math.cos(a) * q) * S)
        }
        x.fill()
      })
      const bx = game.ball ? game.ball.x : game.chute,
        by = game.ball ? game.ball.y : FIELD.chuteY + 3
      if (!game.done) {
        x.fillStyle = '#c98a1d'
        x.beginPath()
        for (const [dx, dy] of [[-7, -7], [7, -7], [4.2, 1.5], [-4.2, 1.5]])
          x.lineTo((game.chute + dx) * S, (FIELD.chuteY + dy) * S)
        x.fill()
      }
      if (game.ball || (!game.done && game.left)) {
        dot(bx, by, FIELD.marble, '#f4f7ff')
        dot(bx - 0.9, by - 0.9, 1, '#fff')
        dot(bx + 0.8, by + 0.9, 1.1, '#b9c6ee')
      }
      if (game.double) text('DOUBLE', 50, 29, 4, '#ff8fd0')
      for (const s of sparks) {
        s.age += dt
        if (!still) dot(s.x + s.vx * s.age, s.y + s.vy * s.age, Math.max(0, 0.9 - s.age * 1.8), s.color)
      }
      for (const w of words) {
        w.age += dt
        text(w.word, Math.max(12, Math.min(88, w.x)), w.y - (still ? 4 : w.age * 16), 5.5, w.color)
      }
      while (sparks[0]?.age > 0.5) sparks.shift()
      while (words[0]?.age > 0.9) words.shift()
      score.dw.set(game.score)
      if (left.dataset.n !== String(game.left)) {
        left.dataset.n = game.left
        left.setAttribute('aria-label', `${game.left} left`)
        beads.forEach((b, i) => b.classList.toggle('gone', i >= game.left))
      }
      hint.style.visibility = game.done ? 'hidden' : ''
      glass.button({word: 'Drop', key: keys.use, hidden: game.done})
    },
    remove: glass.remove,
  }
}
