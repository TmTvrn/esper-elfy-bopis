// A mean player, in the real page: quits and restarts in the middle, abuses the cart, and then asks the other modes
// whether the day left anything behind.
import {fromMenu, put, drive} from './playthrough-kit.mjs'

const snapshot = player =>
  player.ev(() => {
    let objects = 0
    study.world.traverse(() => objects++)
    const {geometries, textures} = study.renderer.info.memory
    return {
      top: study.world.children.length,
      objects,
      geometries,
      textures,
      page: document.body.children.length,
      styles: document.querySelectorAll('style').length,
      listeners: Object.values(window.__p.listeners()).reduce((a, b) => a + b, 0),
      kinds: window.__p.listeners(),
    }
  })

/** The three older kinds of play, started from their pods, walked a little, and left. */
async function others(player, label) {
  for (const [pod, mode] of [['^Order 4471', '4471'], ['^Practice', 'practice'], ['^The old shift', 'shift']]) {
    await player.menu()
    await player.press(pod)
    await player.wait(2.5)
    await player.hold()
    console.log(
      mode,
      JSON.stringify(
        await player.ev(() => {
          const w = study.work
          if (!w.shift) return 'did not start'
          w.run(() => false, 3)
          w.draw()
          return {mode: w.shift.mode, on: w.on, parts: !!w.parts, t: +w.shift.t.toFixed(1)}
        }),
      ),
    )
    await player.shot(label + '-' + mode)
    await player.ev(() => study.work.close())
  }
}

export default async function mean(player) {
  await others(player, 'before')
  await player.menu()
  const before = await snapshot(player)
  console.log('before any day', JSON.stringify(before))

  await fromMenu(player, 0, {pictures: false})
  await player.advance({kinds: ['offer'], seconds: 30})
  // grab everything that is offered, then give it all back
  console.log(
    'grab',
    JSON.stringify(
      await player.ev(() => {
        const w = study.work,
          day = w.shift,
          took = []
        for (let i = 0; i < 90 && took.length < 4; i++) {
          w.run(() => true, 2)
          for (const o of day.offers.slice()) {
            day.act('offer', o.no)
            took.push(o.no)
          }
        }
        w.draw()
        return {took, totes: day.cart.totes.filter(Boolean).length, smile: day.smile}
      }),
    ),
  )
  await player.shot('four-orders')
  await player.key('Tab')
  await player.shot('four-orders-cuff', 2)
  await player.key('Tab')
  console.log(
    'refuse',
    JSON.stringify(
      await player.ev(() => {
        const day = study.work.shift
        for (const o of day.cart.totes.filter(Boolean)) day.act('refuse', o.no)
        for (const o of day.offers.slice()) day.act('refuse', o.no)
        study.work.run(() => true, 1)
        return {totes: day.cart.totes.filter(Boolean).length, offers: day.offers.length, smile: day.smile}
      }),
    ),
  )
  await player.shot('refused-all')
  // start the day again from the pause card
  await player.key('Escape')
  await player.press('^Start the day again')
  await player.wait(1)
  await player.hold()
  await player.advance({seconds: 2})
  await player.shot('restarted', 3)
  console.log(
    'restarted',
    JSON.stringify(await player.ev(() => ({phase: study.work.shift?.phaseId, t: study.work.shift?.t, on: study.work.on}))),
  )
  await player.press('^Clock in')
  await player.advance({seconds: 8})
  // the cart left in the car lane, then in a lift
  console.log(
    'car lane',
    JSON.stringify(
      await player.ev(() => {
        const day = study.work.shift,
          bay = day.world.of('bay')[0],
          at = bay.car || bay.stand
        Object.assign(day.me, {l: String(bay.l), x: at[0], z: at[1]})
        Object.assign(day.cart, {l: String(bay.l), x: at[0], z: at[1], held: true})
        day.driver.reset(day.me, day.riding)
        day.act('cart')
        return {cart: day.cart.held, bay: bay.tag, at}
      }),
    ),
  )
  const car = await player.advance({kinds: ['arrived'], seconds: 150})
  await player.advance({seconds: 4})
  console.log('car came', JSON.stringify(car))
  await player.ev(() => {
    const day = study.work.shift,
      {cart} = day,
      w = study.work
    Object.assign(day.me, {l: cart.l, x: cart.x, z: cart.z - 4, y: day.world.levels[cart.l]})
    day.driver.reset(day.me, day.riding)
    w.look(0, -0.15)
    w.draw()
  })
  await player.shot('cart-in-lane')
  console.log(
    'lift',
    JSON.stringify(
      await player.ev(() => {
        const day = study.work.shift,
          lift = day.world.of('lift')[0]
        if (!lift) return {none: Object.keys(day.world)}
        const l = String(Object.keys(lift.stops)[0]),
          s = lift.stops[l]
        Object.assign(day.me, {l, x: s[0], z: s[1], y: day.world.levels[l]})
        day.driver.reset(day.me, day.riding)
        Object.assign(day.cart, {l, x: s[0], z: s[1], held: true})
        day.act('use')
        const ride = !!day.ride
        day.act('cart') // let go of it on the way
        study.work.run(() => true, 8)
        study.work.draw()
        return {ride, after: {l: day.me.l, cart: day.cart.l, held: day.cart.held}}
      }),
    ),
  )
  await player.shot('lift')
  // a crash, then the cuff and the pause on top of it
  const who = await player.ev(() => {
    const day = study.work.shift
    Object.assign(day.me, {l: '0', y: day.world.levels['0']})
    Object.assign(day.cart, {l: '0', x: day.me.x, z: day.me.z, held: false})
    day.act('cart')
    for (const [x, z] of [[0, 0], [0, 30], [30, 0], [-30, 0], [0, -20], [20, 20]]) {
      const b = (day.bodies?.('0', x, z, 20) || []).find(b => !b.down)
      if (b) return {x: b.x, z: b.z, id: b.id}
    }
  })
  if (who) {
    await put(player, {l: '0', x: who.x, z: who.z - 9, yaw: 0})
    await player.advance({seconds: 0.5})
    console.log('crash', JSON.stringify(await drive(player, {z: 1, run: true, yaw: 0}, 3, ['hit'])))
    await player.key('Tab')
    await player.shot('cuff-in-crash', 1)
    await player.key('Tab')
    await player.advance({seconds: 6})
    await player.key('Escape')
    await player.shot('pause-in-trouble')
    await player.press('^Leave')
    await player.shot('left-in-trouble', 3)
  } else console.log('nobody to hit')

  await player.menu()
  const one = await snapshot(player)
  console.log('after one day, left in the middle', JSON.stringify(one))
  await fromMenu(player, 4, {pictures: false})
  await player.advance({seconds: 40})
  await player.shot('friday-again')
  await player.ev(() => study.work.close())
  await player.menu()
  const two = await snapshot(player)
  console.log('after a second day', JSON.stringify(two))
  await others(player, 'after')
  await player.menu()
  console.log('after the other modes', JSON.stringify(await snapshot(player)))
  await player.shot('menu-after')
  console.log('stats', JSON.stringify(await player.stats()))
}
