// One whole day in the real page, menu to result, with a picture of each moment the first time it happens.
import {fromMenu, put, drive} from './playthrough-kit.mjs'

const MOMENTS = [
  'offer',
  'flash',
  'taken',
  'hand',
  'picked',
  'scanned',
  'empty',
  'packing',
  'packed',
  'staged',
  'nearby',
  'arrived',
  'bag',
  'handed',
  'refuse',
  'swapped',
  'runner',
  'hit',
  'incident',
  'dropped',
  'soft',
  'message',
  'phase',
  'lost',
  'gift',
]
// Seconds of game to let pass before the picture, so that what the moment shows has arrived on screen.
const AFTER = {offer: 1, flash: 1, handed: 1.2, arrived: 3, incident: 5, phase: 3, hit: 0.5, packing: 0.4}

export default async function wholeDay(player, options) {
  const {day = 0, stunts = true} = options
  await fromMenu(player, day)
  await player.shot('started')
  const seen = new Set(),
    timeline = []
  let did = !stunts,
    office = 0,
    still = {at: '', since: 0, told: 0}
  const began = Date.now(),
    late = () => Date.now() - began > (options.minutes ?? 8) * 60e3
  for (let i = 0; i < 400; i++) {
    const kinds = MOMENTS.filter(k => !seen.has(k))
    // does the bot get anywhere?
    const now = JSON.parse((await player.state()) || '{}'),
      at = JSON.stringify(now.at?.slice(0, 3))
    if (at !== still.at) still = {at, since: i, told: still.told}
    else if (i - still.since > 4 && now.goal && still.told < 3) {
      still.told++
      still.since = i
      console.log('STOOD STILL', JSON.stringify(now))
      await player.shot('stood-still')
    }
    const got = await player.advance({kinds, seconds: 45, test: did ? null : "day.phaseId === 'morning' && day.t > 14"})
    if (got.why === 'done') break
    if (got.why === 'stopped') {
      const buttons = await player.buttons()
      console.log('stopped', got.clock, JSON.stringify(buttons))
      if (office < 9) await player.shot('screen-' + office, 3)
      office++
      // office and other cards: the answer that goes on
      const words = ['^Carry on', '^Next', '^Fine', '^Hand back', '^Come back', '^Clock in', '^I ', 'sign', '^Got it', '^OK']
      let pressed = false
      for (const w of words) if (buttons.some(b => new RegExp(w, 'i').test(b)) && (pressed = await player.press(w))) break
      if (!pressed && buttons.length) await player.press('^' + buttons[0].slice(0, 12).replace(/[.*+?^${}()|[\]\\]/g, '.'))
      if (!buttons.length || office > 14) break
      continue
    }
    if (got.why === 'test') {
      did = true
      await stuntsNow(player).catch(e => console.log('STUNT SCRIPT FAILED', e.message.slice(0, 300)))
      continue
    }
    if (got.why !== 'time') {
      seen.add(got.why)
      timeline.push([got.why, got.clock, got.phase])
      if (got.why === 'phase') seen.delete('phase')
      await player.advance({seconds: AFTER[got.why] || 0.2})
      const name = got.why === 'phase' ? 'phase-' + got.phase : got.why
      if (!seen.has('pic-' + name) && (!late() || got.why === 'phase' || got.why === 'incident')) await player.shot(name)
      seen.add('pic-' + name)
      if (got.why === 'incident') {
        await player.advance({seconds: 7})
        await player.shot('incident-later')
      }
    }
  }
  console.log('timeline', JSON.stringify(timeline))
  console.log(
    'smile',
    JSON.stringify(
      await player.ev(() => window.__p.log.filter(e => e.kind === 'smile').map(e => [Math.round(e.t), +e.data.by.toFixed(1), e.data.why])),
    ),
  )
  await player.shot('result', 6)
  console.log('buttons', JSON.stringify(await player.buttons()))
  console.log('summary', JSON.stringify(await player.ev(() => study.work.shift?.summary())))
  console.log('stats', JSON.stringify(await player.stats()))
  await player.mem('end of the day')
  // tomorrow, from the result's own button
  await player.press('^Clock in tomorrow|^On to the next')
  await player.wait(1)
  await player.hold()
  await player.advance({seconds: 2})
  await player.press('^Clock in')
  await player.advance({seconds: 40})
  await player.mem('second day, 40 s in')
  await player.shot('second-day')
}

/** What a player does that the bot never does: the cuff, the ping, the pause, a drift, a crash. */
export async function stuntsNow(player) {
  await player.key('Tab')
  await player.shot('cuff', 2)
  await player.key('KeyQ')
  await player.shot('cuff-next')
  await player.key('Tab')
  await player.key('KeyQ')
  await player.advance({seconds: 1})
  await player.shot('ping')
  await player.key('Escape')
  await player.shot('pause')
  console.log('pause buttons', JSON.stringify(await player.buttons()))
  await player.press('^Carry on')
  const was = await player.ev(() => {
    const {me, cart} = study.work.shift
    return {me: {l: me.l, x: me.x, z: me.z, yaw: me.yaw}, held: cart.held}
  })
  // ride the longest line of this floor, drifting
  const line = await player.ev(() => {
    const day = study.work.shift,
      l = day.world.lines.filter(q => String(q.l) === '0').sort((a, b) => b.length - a.length)[0]
    if (!day.cart.held) {
      Object.assign(day.cart, {l: '0', x: day.me.x, z: day.me.z})
      day.act('cart')
    }
    return l && {a: l.path[4], b: l.path[14], id: l.id}
  })
  if (line) {
    const yaw = Math.atan2(line.b[0] - line.a[0], line.b[1] - line.a[1])
    await put(player, {l: '0', x: line.a[0], z: line.a[1], yaw})
    console.log('ride', JSON.stringify(await drive(player, {z: 1, run: true}, 1.6)))
    await player.shot('riding', 0.5)
    console.log('drift', JSON.stringify(await drive(player, {z: 1, x: 0.8, run: true, drift: true}, 0.8)))
    await player.shot('drift', 0.3)
  }
  // into a person
  const who = await player.ev(() => {
    const day = study.work.shift,
      near = []
    for (const [x, z] of [[0, 0], [0, 30], [30, 0], [-30, 0], [0, -20], [20, 20]])
      near.push(...(day.bodies?.('0', x, z, 20) || []))
    const b = near.find(b => !b.down)
    return b && {x: b.x, z: b.z, id: b.id, n: near.length}
  })
  console.log('person', JSON.stringify(who))
  if (who) {
    await put(player, {l: '0', x: who.x, z: who.z - 9, yaw: 0})
    // the camera has to have looked there once, so that the people around are walking
    await player.advance({seconds: 0.5})
    const b = await player.ev(id => {
      const day = study.work.shift
      return (day.bodies?.('0', day.me.x, day.me.z, 30) || []).find(b => b.id === id)
    }, who.id)
    const to = b || who,
      r = await drive(player, {z: 1, run: true, yaw: Math.atan2(to.x - who.x, to.z - (who.z - 9))}, 3, ['hit'])
    console.log('crash', JSON.stringify(r))
    await player.advance({seconds: 0.4})
    await player.shot('crash-person', 0.2)
    await player.advance({seconds: 5})
    await player.shot('crash-crowd')
  }
  const shelf = await player.ev(() => {
    const day = study.work.shift
    const s = day.world.breakables.filter(b => b.what === 'shelf' && String(b.l) === '0' && !b.down && b.tips)
    for (const b of s) {
      const c = Math.cos(b.turn || 0),
        n = Math.sin(b.turn || 0)
      for (const [dx, dz] of [[n, c], [-n, -c]]) {
        const from = [b.x + dx * 6, b.z + dz * 6]
        const free = [1.2, 2.5, 4, 6].every(k => day.world.nav['0'].stand(b.x + dx * k, b.z + dz * k, 0.3))
        if (free) return {x: from[0], z: from[1], yaw: Math.atan2(-dx, -dz), id: b.id, of: s.length}
      }
    }
    return {none: s.length, list: day.world.breakables.length}
  })
  console.log('shelf', JSON.stringify(shelf))
  if (shelf?.id != null) {
    await put(player, {l: '0', ...shelf})
    await player.advance({seconds: 0.3})
    console.log('into shelf', JSON.stringify(await drive(player, {z: 1, run: true, yaw: shelf.yaw}, 3, ['hit'])))
    await player.advance({seconds: 0.7})
    await player.shot('shelf-falling', 0.2)
    await player.advance({seconds: 3})
    await player.shot('shelf-fallen')
  }
  await put(player, was.me)
}
