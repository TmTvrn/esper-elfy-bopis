// A player for a whole day in the real page. It starts from the front menu, plays with day/bot.mjs's inputs on the day
// the page runs, takes a picture at every important moment, and counts errors and what each part costs.
//   node tools/play-day.mjs [outDir] [--day 0..4] [--seed n] [--size 1280x720] [--skill ordinary] [--script file.mjs]
// --script runs your own visit instead: export default async (player) => {...}, with the same player.
import {execFileSync, execSync} from 'node:child_process'
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs'
import {join, resolve} from 'node:path'
import {fileURLToPath, pathToFileURL} from 'node:url'

const DEFAULTS = {day: 0, seed: 1, size: '1280x720', skill: 'ordinary'}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [first, ...rest] = process.argv.slice(2),
    args = first?.startsWith('--') || !first ? [first, ...rest].filter(Boolean) : rest,
    out = resolve(first && !first.startsWith('--') ? first : '/tmp/play-day'),
    opt = name => (args.includes('--' + name) ? args[args.indexOf('--' + name) + 1] : DEFAULTS[name])
  mkdirSync(out, {recursive: true})
  const env = {...process.env, PLAY: JSON.stringify({out, day: +opt('day'), skill: opt('skill'), script: opt('script')})}
  const here = fileURLToPath(new URL('.', import.meta.url))
  const run = () =>
    execFileSync(
      process.execPath,
      [join(here, 'day-shot.mjs'), join(out, 'end.jpg'), '--file', fileURLToPath(import.meta.url), '--size', opt('size'), '--seed', opt('seed')],
      {stdio: 'inherit', env},
    )
  // A park takes gigabytes, and on a full machine the system kills the page. That gets one more try.
  try {
    run()
  } catch {
    console.log('the visit broke off; once more')
    run()
  }
}
/** Memory the machine still has and the largest page on it, in MB. */
const memory = () => {
  try {
    const free = +/MemAvailable:\s+(\d+)/.exec(readFileSync('/proc/meminfo', 'utf8'))[1],
      pages = execSync('ps -eo rss,args | grep -- --type=renderer | grep -v grep || true').toString().split('\n').map(l => parseInt(l) || 0)
    return `free ${Math.round(free / 1024)} largest page ${Math.round(Math.max(...pages) / 1024)}`
  } catch {
    return ''
  }
}

// ---- in the page ----
// Everything the page needs, installed once. It never changes what the game does, except that the bot presses the keys.
async function install(skill) {
  const w = study.work,
    {DayBot} = await import('/src/shift/day/bot.mjs')
  const p = (window.__p = {skill, log: [], cost: {}, seen: {}, drive: null, bot: null, day: null})
  const add = (name, ms) => {
    const c = (p.cost[name] ??= {n: 0, ms: 0, max: 0, slow: 0})
    c.n++
    c.ms += ms
    c.max = Math.max(c.max, ms)
    if (ms > 30) c.slow++
  }
  const timed = (owner, key, name) => {
    const f = owner[key]
    if (!f || f.timed) return
    owner[key] = function (...a) {
      const t = performance.now()
      try {
        return f.apply(this, a)
      } finally {
        add(name, performance.now() - t)
      }
    }
    owner[key].timed = true
  }
  /** Takes hold of the day that is running now; call it after a day has started. */
  p.hold = () => {
    const day = w.shift
    if (!day || day === p.day) return !!day
    p.day = day
    p.bot = day.act ? new DayBot(day, p.skill) : null
    const step = day.step.bind(day)
    day.step = (dt, input) => {
      const t = performance.now(),
        mine = p.drive ? p.drive(dt, input) : p.bot?.input(dt)
      step(dt, mine || input)
      if (mine) w.look(day.me.yaw, day.me.pitch)
      add('rules.step', performance.now() - t)
    }
    if (day.tell) {
      const tell = day.tell.bind(day)
      day.tell = (kind, data = {}) => {
        p.log.push({kind, t: day.t, data})
        return tell(kind, data)
      }
    }
    for (const part of w.parts?.list || []) for (const k of ['fixed', 'frame', 'event']) timed(part, k, part.name + '.' + k)
    return true
  }
  // listeners alive, to see that a day leaves none behind
  const live = new Map()
  const key = (target, type, fn, o) => [type, typeof o === 'boolean' ? o : !!o?.capture].join()
  const proto = EventTarget.prototype,
    on = proto.addEventListener,
    off = proto.removeEventListener
  proto.addEventListener = function (type, fn, o) {
    if (this === window || this === document || this === w.canvas || this instanceof HTMLCanvasElement) {
      const set = live.get(this) || live.set(this, new Map()).get(this),
        k = key(this, type, fn, o)
      ;(set.get(k) || set.set(k, new Set()).get(k)).add(fn)
    }
    return on.call(this, type, fn, o)
  }
  proto.removeEventListener = function (type, fn, o) {
    live.get(this)?.get(key(this, type, fn, o))?.delete(fn)
    return off.call(this, type, fn, o)
  }
  p.listeners = () => {
    const out = {}
    for (const set of live.values()) for (const [k, s] of set) if (s.size) out[k] = (out[k] || 0) + s.size
    return out
  }
  return true
}

/** Steps the game without drawing until one of `kinds` is told (from now), test says so, a screen stops the clock, or time runs out. */
function advance({kinds = [], test, seconds = 30}) {
  const p = window.__p,
    w = study.work
  p.hold()
  const day = p.day,
    from = p.log.length,
    t0 = day.t
  const check = test && new Function('day', 'p', 'w', 'return (' + test + ')')
  let why = 'time'
  for (let i = 0; i < seconds * 60; i++) {
    if (day.done) return {why: 'done', t: day.t}
    if (!w.on) return {why: 'stopped', t: day.t, ran: day.t - t0}
    w.run(() => true, 1 / 60)
    if (day.closed && !p.wasClosed) p.wasClosed = day.n
    const hit = p.log.slice(from).find(e => kinds.includes(e.kind))
    if (hit) {
      why = hit.kind
      break
    }
    if (check && check(day, p, w)) {
      why = 'test'
      break
    }
  }
  w.draw()
  return {why, t: +day.t.toFixed(1), clock: day.clock?.(), phase: day.phaseId}
}

/** The visit's handle: everything a script needs. */
export async function playerFor(page, {out, skill = 'ordinary'}) {
  const errors = []
  page.on('console', m => {
    if (m.type() === 'error' || /stopped in|part stopped/.test(m.text())) errors.push(m.text().slice(0, 600))
  })
  page.on('pageerror', e => errors.push(String(e.stack || e.message).slice(0, 600)))
  const size = page.viewportSize(),
    shots = []
  const ev = (fn, arg) => page.evaluate(fn, arg)
  await ev(install, skill)
  const player = {
    page,
    out,
    errors,
    shots,
    size,
    ev,
    wait: s => page.waitForTimeout(s * 1000),
    /** A picture after the screen has had a moment to move. */
    async shot(name, settle = 1.6) {
      await page.waitForTimeout(settle * 1000)
      const path = join(out, String(shots.length).padStart(2, '0') + '-' + name + '.jpg')
      await page.screenshot({path, type: 'jpeg', quality: 80, timeout: 120e3})
      shots.push(path)
      console.log('shot', path, memory(), await page.evaluate(() => 'heap ' + Math.round(performance.memory?.usedJSHeapSize / 1e6)))
      return path
    },
    advance: o => ev(advance, o),
    hold: () => ev(() => window.__p.hold()),
    key: async (code, ms = 80) => {
      await page.keyboard.down(code)
      await page.waitForTimeout(ms)
      await page.keyboard.up(code)
    },
    /** The words on the buttons anybody could press now. */
    buttons: () =>
      ev(() =>
        [...document.querySelectorAll('button')]
          .filter(b => {
            const r = b.getBoundingClientRect()
            return r.width > 4 && r.height > 4 && getComputedStyle(b).visibility !== 'hidden' && !b.closest('[inert],header,#tour')
          })
          .map(b => (b.getAttribute('aria-label') || b.textContent).replace(/\s+/g, ' ').trim()),
      ),
    /** Presses the button whose words match, the newest screen's first. */
    async press(words) {
      const ok = await ev(source => {
        const re = new RegExp(source, 'i'),
          b = [...document.querySelectorAll('button')].reverse().find(b => {
            const r = b.getBoundingClientRect()
            return r.width > 4 && !b.disabled && !b.closest('[inert]') && re.test((b.getAttribute('aria-label') || b.textContent).trim())
          })
        b?.click()
        return !!b
      }, words)
      if (!ok) console.log('no button', words)
      await page.waitForTimeout(400)
      return ok
    },
    /** Out to the front menu, the way a visitor gets there. */
    async menu() {
      await ev(() => {
        study.work.close()
        study.work.open()
      })
      await page.waitForTimeout(2500)
    },
    /** Script heap, what the renderer holds and the size of the page, in one line under `label`. */
    async mem(label) {
      const m = await ev(() => {
        const {geometries, textures} = study.renderer.info.memory
        return {heapMB: Math.round(performance.memory.usedJSHeapSize / 1e6), geometries, textures}
      })
      console.log('MEMORY', label, JSON.stringify(m), memory())
    },
    report(extra = {}) {
      writeFileSync(join(out, 'report.json'), JSON.stringify({errors, shots, ...extra}, null, 1))
    },
    stats: () =>
      ev(() => {
        const p = window.__p,
          w = study.work
        const d = w.parts ? w.draw() : null
        return {
          cost: Object.fromEntries(
            Object.entries(p.cost).map(([k, c]) => [k, {n: c.n, avg: +(c.ms / c.n).toFixed(3), max: +c.max.toFixed(1), slow: c.slow}]),
          ),
          draw: d,
          heap: performance.memory && Math.round(performance.memory.usedJSHeapSize / 1e6),
          listeners: p.listeners(),
        }
      }),
  }
  return player
}

export default async function visit(page) {
  const options = JSON.parse(process.env.PLAY || '{}'),
    player = await playerFor(page, {out: '/tmp/play-day', ...options})
  const script = options.script ? (await import(pathToFileURL(resolve(options.script)))).default : (await import('../src/shift/day/test/playthrough-day.mjs')).default
  try {
    await script(player, options)
  } finally {
    player.report()
    console.log(player.errors.length ? 'ERRORS\n' + [...new Set(player.errors)].join('\n') : 'no console errors')
  }
  return ''
}
