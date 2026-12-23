// Riding a timed line, from the dock to the result: the board run and the Radbug course.
import {TimedRun, ghostAt} from '../timed-run.mjs'
import {record, keepResult} from '../bests.mjs'
import {seconds} from '../view/play-card.mjs'
import {goTo, mount} from '../visit.mjs'

/** course: the gates; vehicle: what you ride; ground, surface: what the floor does while you are on it. */
export function createTimedActivity(env, {course, vehicle, stampAt, seal, ground, surface, scene, extra, assist}) {
  const {day, world, card} = env
  const run = new TimedRun(course)
  let old = null,
    kept = null

  function begin() {
    old = record(day, course.id)
    kept = null
    card.end(null)
    goTo(day, {...course.start, y: undefined})
    env.face(course.start.yaw)
    mount(day, vehicle)
    world.groundAt = ground && ((l, x, z) => ground(l, x, z))
    world.surfaceAt = surface
    run.start(day.me)
    extra?.reset?.()
    card.blink()
  }
  /** How far ahead or behind the best run is at this gate: seconds, or null without one. */
  function delta() {
    if (!old?.ghost || !run.next) return null
    const g = run.gate(run.next - 1),
      at = env.gatePlace(g)
    let best = null,
      near = 9
    for (let t = Math.max(0, run.time - 12); t < run.time + 12; t += 0.2) {
      const p = ghostAt(old.ghost, t)
      if (!p) continue
      const d = Math.hypot(p.x - at.x, p.z - at.z, p.y - at.y)
      if (d < near) [near, best] = [d, t]
    }
    return best == null ? null : run.t - best
  }
  let gap = null
  function hear(e) {
    if (e.kind === 'light') env.cue('light', e.n)
    if (e.kind === 'go') {
      card.flash('Go!')
      env.cue('go')
    }
    if (e.kind === 'gate') {
      gap = delta()
      env.cue('gate', e.i)
    }
    if (e.kind === 'missed') card.say(`Missed ${e.n === 1 ? 'a gate' : e.n + ' gates'}: +${3 * e.n} s`, 2)
    if (e.kind === 'lap') {
      extra?.lap?.()
      card.flash(`Lap ${e.lap}`)
      env.cue('lap')
    }
    if (e.kind === 'grind' && e.on) env.cue('grind')
    if (e.kind === 'idle') env.stop('Run put away. The dock is where you left it.')
    if (e.kind === 'finish') {
      const time = Math.round(e.time * 100) / 100,
        stamp = time <= stampAt
      kept = keepResult(day, course.id, time, {stamp, ghost: run.trail})
      env.cue(kept.isBest ? 'best' : 'finish')
      const lines = [kept.isBest ? (old.best == null ? 'First time round' : 'New best!') : `Best ${seconds(kept.record.best)}`]
      if (extra?.tally) lines.push(extra.tally(run))
      else if (run.penalty) lines.push(`${run.penalty} s for missed gates`)
      if (run.ground > 0.2) lines.push(`${run.bonus.toFixed(1)} s back off the rails`)
      if (!stamp && !kept.record.stamp) lines.push(`Under ${seconds(stampAt)} earns a stamp`)
      env.result({title: course.name, big: time.toFixed(1), unit: 's', lines, seal: kept.newStamp ? seal : null, cheer: kept.isBest})
    }
  }
  return {
    id: course.id,
    run,
    get trail() {
      return old?.ghost
    },
    begin,
    again: begin,
    fixed(dt) {
      if (run.state === 'riding' && assist?.(world, day.me, run.next)) env.face(day.me.yaw, day.me.pitch)
      for (const e of run.step(day.me, dt)) hear(e)
      extra?.step?.(dt, run)
    },
    frame(now) {
      card.lights(run.state === 'count' ? 4 - Math.ceil((run.left / 2.2) * 3) : 0)
      card.run(
        run.state === 'riding' || run.state === 'count'
          ? {time: run.time, delta: gap, gate: run.next, gates: run.total, lap: run.lap, laps: run.laps}
          : null,
      )
      scene?.frame(run, old?.ghost, now)
    },
    end() {
      mount(day, 'foot')
      world.groundAt = world.surfaceAt = undefined
      run.reset()
      extra?.end?.()
      gap = null
      card.lights(0)
      card.run(null)
    },
  }
}
