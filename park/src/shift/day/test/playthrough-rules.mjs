// Three things rules asked to have seen in the page: Wednesday's "Which bag?", a dented box, and the things left at the
// bench at closing.
import {fromMenu, put} from './playthrough-kit.mjs'

export default async function rulesMoments(player) {
  await fromMenu(player, 2, {pictures: false})
  // the bot would answer the question at once: stand still as soon as it is asked
  await player.ev(() => {
    const p = window.__p,
      day = study.work.shift
    p.drive = () => (day.choice?.title === 'Which bag?' ? {x: 0, z: 0, yaw: day.me.yaw, pitch: day.me.pitch} : null)
  })
  const asked = await player.advance({seconds: 300, test: "day.choice?.title === 'Which bag?'"})
  console.log('which bag', JSON.stringify(asked), await player.state())
  await player.shot('which-bag', 2)
  // a box that has taken a knock, on the cuff and at the window
  console.log(
    'dented',
    JSON.stringify(
      await player.ev(() => {
        const day = study.work.shift
        window.__p.drive = null
        const o = day.orders.find(o => o.bag?.length)
        if (!o) return 'nothing packed or carried'
        o.bag[0].dented = true
        return {no: o.no, key: o.bag[0].key, state: o.state}
      }),
    ),
  )
  await player.key('Tab')
  await player.shot('dented-cuff', 2)
  await player.key('Tab')
  const handed = await player.advance({seconds: 120, kinds: ['handed']})
  await player.advance({seconds: 1})
  console.log('handed', JSON.stringify(handed))
  await player.shot('dented-handed')
  // to closing, then the leftovers: E at the bench, E at the shelf
  console.log('closing', JSON.stringify(await player.advance({seconds: 900, test: "day.phaseId === 'closing'"})))
  await player.advance({seconds: 4})
  await player.shot('closing-message')
  const bench = await player.ev(() => {
    const day = study.work.shift
    if (!day.leftovers?.length) return null
    const b = day.world.of('bench')[0]
    window.__p.drive = () => ({x: 0, z: 0, yaw: day.me.yaw, pitch: day.me.pitch})
    return {l: String(b.l), x: b.stand[0], z: b.stand[1], yaw: 0}
  })
  console.log('bench', JSON.stringify(bench))
  if (!bench) return
  await put(player, bench)
  await player.advance({seconds: 0.5})
  await player.shot('leftover-at-bench')
  await player.key('KeyE')
  await player.advance({seconds: 0.5})
  await player.shot('leftover-in-hand')
  const shelf = await player.ev(() => {
    const day = study.work.shift,
      a = day.hand?.p?.a
    if (!a) return null
    const yaw = Math.atan2(a.x - a.stand[0], a.z - a.stand[1])
    return {
      l: a.l,
      x: a.stand[0],
      z: a.stand[1],
      yaw,
      pitch: Math.atan2(a.y - day.options.eye, Math.hypot(a.x - a.stand[0], a.z - a.stand[1])),
    }
  })
  if (!shelf) return console.log('E took nothing', await player.state())
  await put(player, shelf)
  await player.advance({seconds: 0.5})
  await player.shot('leftover-at-shelf')
  await player.key('KeyE')
  await player.advance({seconds: 0.5})
  await player.shot('leftover-put-back')
}
