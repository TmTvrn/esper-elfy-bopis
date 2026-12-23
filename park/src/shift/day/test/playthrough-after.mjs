// The count to the end and both ways into the room, then a day, Home, and every other mode after it.
import {fromMenu} from './playthrough-kit.mjs'
import {office} from './playthrough-office.mjs'

const what = player =>
  player.ev(() => {
    const c = window.study.renderer.info
    return {
      mode: study.work.shift?.mode,
      calls: c.render.calls,
      triangles: c.render.triangles,
      geometries: c.memory.geometries,
      hud: [...document.querySelectorAll('button')]
        .filter(b => b.offsetParent)
        .map(b => b.textContent.trim())
        .slice(0, 8),
    }
  })

async function mode(player, name, pod) {
  await player.menu()
  if (!(await player.press(pod))) return console.log('NO POD', pod, JSON.stringify(await player.buttons()))
  await player.wait(3)
  await player.wait(2)
  await player.shot('mode-' + name, 3)
  console.log('mode', name, JSON.stringify(await what(player)))
}

export default async function after(player) {
  await mode(player, 'practice', '^Practice')
  await mode(player, '4471', '^Order 4471')
  await mode(player, 'old-shift', '^The old shift')
  await fromMenu(player, 0, {pictures: false})
  await player.advance({seconds: 2000, test: "day.phaseId === 'office'"})
  await player.wait(1)
  await office(player, 'office')
  await player.shot('result', 4)
  await player.press('^Go home')
  await player.shot('home', 3)
  console.log('home', JSON.stringify(await what(player)))
  await player.press('^Practice')
  await player.wait(3)
  await player.shot('practice-after-day', 3)
  console.log('practice after day', JSON.stringify(await what(player)))
  await mode(player, 'old-shift-after', '^The old shift')
  await mode(player, '4471-after', '^Order 4471')
}
