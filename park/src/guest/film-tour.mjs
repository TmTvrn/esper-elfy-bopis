// The tour: the park as a film of about three minutes, shot live from dawn to the fireworks. Every shot is one slow camera move
// between two safe places with the land's name under it, and the next one dissolves in. Nothing is recorded: the crowd, the
// water, the hour and the shows are the real ones, so the film changes whenever the park does.
//
//   study.film.play(i)   from shot i (0 by default)     .stop()  leaves the visitor standing where the camera is
//   study.film.next(d)   one shot on, or back with -1   .pause() holds and goes on
//   study.film.at(s)     poses second s for a picture or a recording     .secs  the whole length     .shots
// Space pauses, the arrow keys step, Esc stops. Reduced motion gets the same shots standing still.
import * as T from 'three'
import {hours} from '../motion/turn-of-the-tide.mjs'
import {LANDS} from '../core/lands.mjs'

// land for the colour, title, line, level, camera from, to, looks from, to, lens, seconds, {hour, act}
const SHOTS = [
  [
    'tide',
    'Wonder Wheel',
    'A toy park inside a mountain, beside a lake.',
    'all',
    [34, 33, -150],
    [15, 25, -120],
    [0, 11, 0],
    [0, 14, 8],
    46,
    8,
    {hour: 6.7},
  ],
  [
    'tide',
    'The lake',
    'The ferry, the balloon and the Great Wheel share the water.',
    'all',
    [9.4, 3, -92.6],
    [5, 2.7, -82],
    [4, 5, -50],
    [0, 7, -20],
    58,
    5.5,
  ],
  [
    'tide',
    'The gate',
    'The way in runs through a crystal geode.',
    'all',
    [1.7, 1.75, -26],
    [0.7, 1.62, -16.4],
    [0, 3.1, -9],
    [-0.2, 2.9, -5],
    66,
    6.5,
    {hour: 9},
  ],
  [
    'tide',
    'Under the Keel',
    'A boat hangs over the doors. Its stream leads to the spring.',
    '0',
    [0, 1.62, 1.4],
    [0, 1.62, 9.4],
    [0, 2.6, 28],
    [0, 5, 28],
    66,
    6.5,
  ],
  [
    'tide',
    'The spring',
    'The Tidekeeper lifts a boat through all three floors.',
    '0',
    [-3, 1.62, 11.4],
    [-4.4, 1.62, 12.8],
    [0, 2.6, 28],
    [0.4, 8.6, 28],
    76,
    6,
  ],
  [
    'star',
    'Star Post',
    'Six lanes, a sorting drum and glass tubes for the parcels.',
    '0',
    [-13.4, 2.5, 11],
    [-16.4, 2.5, 9.6],
    [-30, 2, 4],
    [-30, 2, 3.4],
    64,
    5,
  ],
  [
    'pipe',
    'Pipe Row',
    'All the goo goes round the wheel and leaves as clean water.',
    '0',
    [-18.2, 2.4, 18.6],
    [-19, 2.4, 19.8],
    [-23.6, 2, 24.2],
    [-23.4, 2, 24.4],
    74,
    5,
  ],
  [
    'dig',
    'The Diggings',
    'They dug for one bone and found a whole sleeping machine.',
    '0',
    [6, 1.9, 57.6],
    [4.8, 1.9, 59],
    [0.6, 2.3, 67],
    [0.4, 2.3, 67],
    74,
    5,
  ],
  [
    'yard',
    'The Switchyard',
    'The yard engine waits on its table.',
    '0',
    [7.4, 2.6, 60.4],
    [9.2, 2.5, 61.6],
    [14, 1.4, 67.6],
    [14.6, 1.4, 68],
    70,
    5,
  ],
  [
    'yard',
    'Crawler Canyon',
    'Rock arches frame the ride-ons and the way to the ridge.',
    '0',
    [15, 1.62, 72.3],
    [18.6, 1.62, 72.2],
    [38, 3.2, 72],
    [38, 3, 72],
    72,
    4.5,
  ],
  [
    'yard',
    'Ink Arcade',
    'Paper runs off the drums and over the room.',
    '0',
    [14.4, 1.62, 57.6],
    [15.6, 1.62, 58.4],
    [20, 3, 62.6],
    [20.6, 2.8, 63],
    74,
    4.5,
  ],
  [
    'tide',
    'Tumble Yard',
    'Big soft shapes and a ball run.',
    '0',
    [30.9, 1.85, 26],
    [30.1, 1.8, 27],
    [31.4, 1.85, 33],
    [31.5, 1.8, 33],
    76,
    4.5,
  ],
  [
    'market',
    'Canopy Market',
    'Striped awnings over the growing stands.',
    '1',
    [-9, 7.62, 16],
    [-11.6, 7.62, 16.6],
    [-24, 7.8, 18],
    [-25, 7.8, 18],
    70,
    5,
    {hour: 12.5},
  ],
  [
    'clock',
    'Clockwork Garden',
    'Turn a crank and a small town runs.',
    '1',
    [-17.5, 7.62, 39.5],
    [-19.2, 7.62, 38],
    [-27, 7.4, 30],
    [-27.6, 7.4, 29.4],
    70,
    5,
  ],
  [
    'collect',
    'Collectors’ Quarter',
    'The Sky Train stops here. One collectible has outgrown its box.',
    '1',
    [-8.7, 7.9, 86.6],
    [-6.4, 7.9, 85.4],
    [-3.4, 9.2, 80],
    [-2.2, 8.6, 79.6],
    70,
    5,
  ],
  [
    'collect',
    'The Hall of Friends',
    'Thirty-five portraits and one mirror.',
    '1',
    [-4.2, 7.62, 77],
    [-4.6, 7.62, 75.4],
    [-6.7, 7.75, 72.4],
    [-3.5, 7.7, 70],
    70,
    5.5,
  ],
  [
    'market',
    'Drip Burger',
    'Order, watch the grill, find a table by the rail.',
    '1',
    [-9, 7.9, 3.7],
    [-10.8, 7.9, 4.2],
    [-19, 7.3, 6.5],
    [-19.4, 7.4, 6.6],
    72,
    4.5,
  ],
  [
    'midway',
    'The Midway',
    'Toy boats swing out over an enamel star.',
    '1',
    [18.6, 7.62, 23.8],
    [20.2, 7.62, 22.6],
    [28, 7.8, 16],
    [28.6, 7.9, 17],
    70,
    5,
  ],
  [
    'midway',
    'The Long Hello',
    'Five friends hold on to each other through all three floors.',
    '1',
    [34.9, 7.62, 11.2],
    [35.8, 7.62, 12.2],
    [38.8, 6.7, 12.45],
    [38.8, 9.2, 12.45],
    80,
    5.5,
  ],
  [
    'midway',
    'The Grin',
    'Somebody waits inside the smile.',
    'G',
    [-30, 3.12, 62.9],
    [-29.9, 3.12, 65],
    [-29.6, 3.4, 76],
    [-29.6, 3.5, 76],
    70,
    4.5,
  ],
  [
    'paper',
    'Paper Lane',
    'Folded roofs, wet ink and a long red street.',
    '2',
    [20.5, 13.7, 10.2],
    [17.8, 13.7, 9.9],
    [0, 13.4, 5],
    [-1, 13.4, 5],
    72,
    5,
    {hour: 15},
  ],
  [
    'cloud',
    'Cloud Garden',
    'The quiet one. Sit down as long as you like.',
    '2',
    [-10.5, 14.4, 16.4],
    [-13.2, 14.4, 15.9],
    [-32, 13.8, 13],
    [-32, 13.8, 12.6],
    72,
    5,
  ],
  [
    'orchard',
    'Orchard Trail',
    'Under glass, near the top of the mountain.',
    '2',
    [20, 13.7, 16],
    [21.8, 13.7, 18],
    [32, 14.6, 29],
    [32.4, 14.6, 29.6],
    74,
    5,
  ],
  [
    'orchard',
    'The summit',
    'A seed lantern sits on the highest rock.',
    'all',
    [18, 45, 82],
    [23, 47, 80],
    [37, 50, 102],
    [37, 50, 102],
    48,
    5,
    {hour: 17.7},
  ],
  [
    'crew',
    'Behind the wall',
    'Every pickup order starts here.',
    '0',
    [-44, 1.7, 27.8],
    [-46.6, 1.7, 28.1],
    [-62, 1.7, 30],
    [-62, 1.7, 30],
    74,
    4.5,
  ],
  [
    'crew',
    'Stock control',
    'Most of an order starts here. Every box has a place.',
    '0',
    [-54.9, 1.8, 40.4],
    [-54.8, 1.8, 42.6],
    [-54.4, 1.7, 56],
    [-54.4, 1.7, 56],
    74,
    4.5,
  ],
  [
    'under',
    'Under the floor',
    'Tugs carry stock to every land, out of sight.',
    'B',
    [-33, -2.9, 10.5],
    [-28.4, -2.9, 10.5],
    [30, -3.2, 10.5],
    [30, -3.2, 10.5],
    64,
    5,
  ],
  [
    'crew',
    'The dock',
    'Trucks on one side, air freight on the other.',
    'all',
    [-96, 8, 54],
    [-91.5, 6.6, 56.4],
    [-72, 1.5, 73],
    [-72, 1.8, 73],
    62,
    4.5,
    {hour: 17.9},
  ],
  ['crew', 'Drive up', 'An order goes out to the car.', 'all', [-86, 2.2, -3], [-84.6, 2.1, 0], [-79, 1.4, 20], [-79, 1.4, 20], 70, 4.5],
  [
    'clock',
    'The Lantern March',
    'Once round the ring, every second hour.',
    '1',
    [15.5, 7.65, 45.5],
    [14.4, 7.65, 45.2],
    [9, 7.1, 39.5],
    [8, 7.1, 40.4],
    60,
    6.5,
    {hour: 19.3, act: p => p.march(62)},
  ],
  [
    'tide',
    'The Turn of the Tide',
    'On the hour the spring rises and its light runs through every land.',
    '0',
    [-1.4, 1.7, 10.3],
    [-2.6, 1.9, 11.7],
    [0, 4.4, 28],
    [0, 5.6, 28],
    80,
    9,
    {
      hour: 22,
      act: p => {
        p.march(false)
        p.turn(1.4)
      },
    },
  ],
  [
    'tide',
    'The way home',
    'The gate shows its other face.',
    'all',
    [0.6, 1.62, -1],
    [0.4, 1.62, -4.4],
    [-0.4, 2.7, -14],
    [-0.3, 2.8, -14],
    70,
    5.5,
    {
      act: p => {
        p.turn(false)
        p.finale()
      },
    },
  ],
  ['tide', 'Closing time', 'See you at the Sixth Berth.', 'all', [13, 16, -84], [10, 24, -108], [5, 27, 0], [4, 34, 0], 60, 14],
]
const ends = []
SHOTS.reduce((s, q, i) => (ends[i] = s + q[9]), 0)
const LENGTH = ends.at(-1)
const CSS = `#film{position:fixed;inset:0;z-index:8;pointer-events:none;color:var(--pg-ink)}#film[hidden]{display:none}
#film>canvas{position:absolute;inset:0;width:100%;height:100%;opacity:0}#film>canvas.out{transition:opacity 1s linear} /* own: one picture melts into the next */
#film .shade{position:absolute;inset:45% 0 0;background:linear-gradient(transparent,var(--pg-shade))}
#film .card{position:absolute;left:clamp(16px,4.5vw,72px);right:16px;bottom:clamp(88px,13vh,124px);max-width:720px;opacity:0;transform:translateY(8px);transition:opacity .6s,transform .8s} /* own: titles come and go with the camera */
#film .card.on{opacity:1;transform:none}
#film .card small{font:var(--pg-label);color:var(--pg-ink);text-shadow:0 1px 6px var(--pg-line)}#film .card small:before{content:"";display:inline-block;width:11px;height:11px;margin-right:var(--pg-8);border-radius:var(--pg-bead);background:var(--pop);box-shadow:0 0 0 1.5px var(--pg-line)}
#film .card b{display:block;font:var(--pg-sign);margin:var(--pg-4) 0 var(--pg-12);text-shadow:0 2px 18px var(--pg-line);text-wrap:balance}
#film .card i{display:none}
#film .card p{margin:0;max-width:52ch;font:500 19px/1.4 var(--pg-text);text-shadow:0 1px 8px var(--pg-line),0 0 2px var(--pg-line)} /* own: read from the sofa, over a moving picture */
#film .line{position:absolute;left:clamp(16px,4.5vw,72px);right:clamp(16px,4.5vw,72px);bottom:24px;display:flex;align-items:center;gap:var(--pg-12)}
#film .bits{flex:1;display:flex;gap:var(--pg-4);padding:var(--pg-4) var(--pg-6);border-radius:9px 7px 10px 7px;background:var(--pg-shade)}#film .bits i{flex:1;height:6px;border-radius:3px;background:var(--pg-a)}#film .bits i.done{background:var(--pg-gleam)}#film .bits i.now{background:linear-gradient(90deg,var(--pg-aqua) var(--k,0%),var(--pg-a) var(--k,0%))}
#film button{pointer-events:auto;min-height:44px;min-width:48px}
body.film #touch,body.film #hint{display:none}
@media(max-width:700px),(max-height:520px){#film .card b{font:var(--pg-hero)}#film .card p{font:var(--pg-body)}}
@media(max-width:700px){#film .bits{display:none}#film .line{justify-content:flex-end}}`

/** pose(level,position,target,lens) moves the camera, draw() paints it, hour(h) sets the time of day, home() goes back to the
 *  opening view, left(name,line) names the place where somebody stopped. ready() is false while a shift owns the camera.
 *  props: {turn, march, finale, motion}. */
export function film({canvas, pose, draw, hour, home, ready, left, props}) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  const style = document.createElement('style')
  style.textContent = CSS
  document.head.append(style)
  const root = document.createElement('div')
  root.id = 'film'
  root.hidden = true
  root.innerHTML =
    '<canvas></canvas><div class="shade"></div><div class="card" aria-live="polite"><small></small><b></b><i></i><p></p></div><div class="line"><button type="button" aria-label="Previous place">‹</button><button type="button" aria-label="Pause the tour">Pause</button><button type="button" aria-label="Next place">›</button><div class="bits"></div><button type="button">Stop here</button></div>'
  document.body.append(root)
  const still = root.firstChild,
    card = root.querySelector('.card'),
    [small, title, , line] = card.children,
    bits = root.querySelector('.bits'),
    [back, hold, on1, end] = root.querySelectorAll('button')
  bits.append(...SHOTS.map(() => document.createElement('i')))
  let on = false,
    paused = false,
    i = -1,
    s = 0,
    last = 0,
    fresh = false,
    clean = false
  const a = new T.Vector3(),
    b = new T.Vector3(),
    mix = (o, p, q, k) => o.set(p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, -(p[2] + (q[2] - p[2]) * k))
  function place(u) {
    const [, , , l, p, q, c, d, lens, secs] = SHOTS[i],
      k = calm ? 0.5 : u,
      slow = i === SHOTS.length - 1 ? 1 - (1 - k) ** 2 : k
    pose(l, mix(a, p, q, slow), mix(b, c, d, slow), lens)
    card.classList.toggle('on', u * secs > 0.7 && (secs - u * secs > 0.55 || i === SHOTS.length - 1))
    const bit = bits.children[i]
    bit.style.setProperty('--k', (u * 100).toFixed(1) + '%')
  }
  function enter(k) {
    i = k
    s = 0
    fresh = true
    const [land, name, words, , , , , , , , o = {}] = SHOTS[k],
      L = LANDS[land]
    // the hour of the last shot that set one, so stepping back is right too
    let h
    for (let j = k; j >= 0 && h === undefined; j--) h = SHOTS[j][10]?.hour
    hour(h)
    o.act?.(props)
    root.style.setProperty('--pop', L.metal[0])
    small.textContent = SHOTS[k][3] !== 'all' && name !== L.name && land !== 'under' ? L.name : ''
    title.textContent = name
    line.textContent = words
    for (const [j, e] of [...bits.children].entries()) {
      e.className = j < k ? 'done' : j === k ? 'now' : ''
    }
    card.classList.remove('on')
  }
  // The last frame stays on a sheet over the picture and fades while the next shot begins underneath.
  function dissolve() {
    if (still.width !== canvas.width || still.height !== canvas.height) {
      still.width = canvas.width
      still.height = canvas.height
    }
    draw()
    still.getContext('2d').drawImage(canvas, 0, 0)
    still.className = ''
    still.style.opacity = 1
  }
  const lift = () =>
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        still.className = 'out'
        still.style.opacity = 0
      }),
    )
  const go = k => {
    if (k < 0) k = 0
    if (k >= SHOTS.length) return finish()
    dissolve()
    enter(k)
  }
  // After the last shot the opening view comes up under the sheet, with the fireworks still going.
  function finish() {
    dissolve()
    const sheet = still.cloneNode()
    sheet.getContext('2d').drawImage(still, 0, 0)
    sheet.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:7;pointer-events:none;transition:opacity 1.2s linear' // own: a slow melt
    document.body.append(sheet)
    stop()
    home()
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        sheet.style.opacity = 0
        setTimeout(() => sheet.remove(), calm ? 0 : 1300)
      }),
    )
  }
  function play(k = 0) {
    if (!ready()) return false
    clean = document.body.classList.contains('clean')
    document.body.classList.add('clean', 'film')
    on = hours.hold = true
    paused = false
    hold.textContent = 'Pause'
    root.hidden = false
    if (!calm) props.motion(true)
    dissolve()
    enter(k)
    end.focus({preventScroll: true})
    return true
  }
  function stop() {
    if (!on) return
    on = hours.hold = false
    root.hidden = true
    still.style.opacity = 0
    left(SHOTS[i][1], SHOTS[i][2])
    if (SHOTS[i][10]?.act) {
      props.turn(false)
      props.march(false)
    }
    document.body.classList.remove('film')
    document.body.classList.toggle('clean', clean)
  }
  const pause = () => {
    paused = !paused
    hold.textContent = paused ? 'Go on' : 'Pause'
    hold.setAttribute('aria-label', paused ? 'Go on with the tour' : 'Pause the tour')
  }
  back.onclick = () => go(i - 1)
  on1.onclick = () => go(i + 1)
  hold.onclick = pause
  end.onclick = stop
  addEventListener(
    'keydown',
    e => {
      if (!on) return
      const k = {Escape: stop, ArrowRight: () => go(i + 1), ArrowLeft: () => go(i - 1), Space: pause}[e.code]
      if (e.code === 'Space' && e.target.tagName === 'BUTTON' && e.target !== hold) return // a focused button keeps its own key
      if (k) {
        k()
        e.preventDefault()
      }
      if (k || /^(Key|Digit)/.test(e.code)) e.stopImmediatePropagation()
    },
    true,
  )
  return {
    play,
    stop,
    pause,
    shots: SHOTS,
    secs: LENGTH,
    next: (d = 1) => go(i + d),
    get on() {
      return on
    },
    get shot() {
      return i
    },
    /** Called by the viewer before every frame. The clock of a shot starts once its first frame has been seen. */
    step(t) {
      const dt = Math.min(0.1, (t - last) / 1000)
      last = t
      if (!on) return
      if (fresh) {
        fresh = false
        place(0)
        lift()
        return
      }
      if (!paused) s += dt
      if (s >= SHOTS[i][9]) return go(i + 1)
      place(s / SHOTS[i][9])
    },
    /** One exact second of the film, with its dissolve, for recordings: the caller draws. */
    at(sec) {
      const k = Math.min(SHOTS.length - 1, ends.findIndex(e => sec < e) < 0 ? SHOTS.length - 1 : ends.findIndex(e => sec < e)),
        from = ends[k] - SHOTS[k][9]
      root.hidden = false
      hours.hold = true
      document.body.classList.add('clean', 'film')
      for (const e of root.querySelectorAll('.line')) e.style.display = 'none'
      if (k !== i) {
        if (i >= 0) dissolve()
        enter(k)
      }
      s = sec - from
      still.className = ''
      still.style.opacity = i && s < 0.9 ? 1 - s / 0.9 : 0
      card.style.transition = 'none'
      place(Math.min(1, s / SHOTS[k][9]))
      const o = Math.min(1, Math.max(0, (s - 0.6) / 0.5), i === SHOTS.length - 1 ? 1 : Math.max(0, (SHOTS[k][9] - s - 0.15) / 0.5))
      card.style.opacity = o
      return k
    },
  }
}
