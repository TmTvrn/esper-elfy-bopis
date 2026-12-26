// Taking turns with a browser on one machine, first come, first served. The whole park needs up to 7 GB while it is built,
// more with the finished rooms in it, so a second one starts only when that much is free; a lab needs next to nothing.
import {mkdirSync, readFileSync, readdirSync, rmSync, statSync, utimesSync, writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
const KINDS = {park: {most: 2, needs: 10000}, lab: {most: 2, needs: 900}},
  STALE = 40e3, // a turn whose holder has not been heard of for this long is over
  LONGEST = 12 * 60e3 // a visit that takes longer hangs, or wants too much at once
const freeMB = () => {
  try {
    return +/MemAvailable:\s+(\d+)/.exec(readFileSync('/proc/meminfo', 'utf8'))[1] / 1024
  } catch {
    return Infinity // not Linux: trust the counting
  }
}
/** Waits for a turn and returns the function that ends it. */
export async function takeTurn(kind) {
  const {most, needs} = KINDS[kind],
    dir = join(tmpdir(), 'browser-turns-' + kind),
    line = join(dir, 'line'),
    now = join(dir, 'now'),
    // TURN_FIRST=1 goes to the head of the line: for a fault that holds everybody up
    me = `${String(process.env.TURN_FIRST ? 1 : Date.now()).padStart(15, '0')}-${process.pid}`
  mkdirSync(line, {recursive: true})
  mkdirSync(now, {recursive: true})
  const live = d =>
    readdirSync(d)
      .filter(f => {
        const at = statSync(join(d, f), {throwIfNoEntry: false})?.mtimeMs
        if (at && Date.now() - at < STALE) return true
        rmSync(join(d, f), {force: true})
      })
      .sort()
  let place = join(line, me)
  writeFileSync(place, '')
  const beat = setInterval(() => {
    try {
      utimesSync(place, new Date(), new Date())
    } catch {
      writeFileSync(place, '') // cleared away as stale while the machine stood still: we are still here
    }
  }, 5000)
  for (;;) {
    const running = live(now),
      youngest = Math.max(0, ...running.map(f => +f.split('-')[0]))
    // The last one to start is still growing for a while, so its share is not in the free memory yet.
    const room = !running.length || (freeMB() > needs && Date.now() - youngest > 25e3) || kind === 'lab'
    if (live(line)[0] === me && running.length < most && room) {
      const at = join(now, `${String(Date.now()).padStart(15, '0')}-${process.pid}`)
      writeFileSync(at, '')
      rmSync(place, {force: true})
      place = at
      break
    }
    await new Promise(done => setTimeout(done, 500))
  }
  const limit = setTimeout(() => {
    console.error('This visit took more than 12 minutes and is stopped. Split it, and give every wait a limit.')
    process.kill(process.pid, 'SIGTERM')
  }, LONGEST)
  const end = () => {
    clearTimeout(limit)
    clearInterval(beat)
    rmSync(place, {force: true})
  }
  for (const signal of ['SIGINT', 'SIGTERM'])
    process.once(signal, () => {
      end()
      setTimeout(() => process.exit(1), 1500) // the browser needs a moment to close
    })
  return end
}
