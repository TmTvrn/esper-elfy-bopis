// Friday to the spree: the day at speed with a picture per phase, the office, the result, the carts, the count and the room.
import {fromMenu} from './playthrough-kit.mjs'
import {office} from './playthrough-office.mjs'

export default async function friday(player) {
  await fromMenu(player, 4, {pictures: false})
  for (let i = 0; i < 30; i++) {
    const got = await player.advance({kinds: ['phase'], seconds: 100})
    if (got.why === 'phase') {
      console.log('phase', got.phase, got.clock)
      if (got.phase !== 'office') {
        await player.advance({seconds: 3})
        await player.shot('fri-' + got.phase)
      } else break
    }
    if (got.why === 'stopped' || got.why === 'done') break
  }
  await player.wait(1)
  await office(player, 'fri-office')
  await player.shot('fri-result', 6)
  console.log('buttons', JSON.stringify(await player.buttons()))
  console.log('summary', JSON.stringify(await player.ev(() => study.work.shift?.summary())).slice(0, 700))
  if (!(await player.press('^To the carts'))) return
  await player.wait(1)
  await spree(player)
}

export async function spree(player) {
  await player.hold()
  await player.ev(async () => {
    const {createSpreeBot} = await import('/src/shift/spree/bot.mjs'),
      s = study.work.shift,
      bot = createSpreeBot(s, 'ace')
    window.__p.drive = dt => bot.input(dt)
  })
  console.log(
    'spree',
    JSON.stringify(
      await player.ev(() => ({
        mode: study.work.shift.mode,
        state: study.work.shift.state,
        secs: study.work.shift.left,
        earned: study.work.shift.earned,
      })),
    ),
  )
  await player.shot('spree-ready', 1)
  await player.advance({seconds: 12})
  await player.shot('spree-go', 1)
  await player.advance({seconds: 40, kinds: ['grab']})
  await player.advance({seconds: 25})
  await player.shot('spree-loaded', 1)
  console.log('bank', JSON.stringify(await player.advance({seconds: 80, test: "day.state === 'horn' || day.left < 20"})))
  await player.shot('spree-late', 1)
  await player.advance({seconds: 80, test: "day.state === 'horn'"})
  await player.shot('spree-horn', 0.6)
  await player.advance({seconds: 30})
  await player.ev(() => (window.__p.drive = null))
  await player.shot('count', 3)
  await player.shot('count-later', 8)
  for (let i = 0; i < 6 && !(await player.buttons()).some(t => /Your room/.test(t)); i++) {
    await player.press('^Skip')
    await player.wait(1.5)
  }
  await player.shot('count-done', 2)
  console.log('count buttons', JSON.stringify(await player.buttons()))
  if (await player.press('^Your room')) {
    await player.shot('room', 4)
    console.log('room buttons', JSON.stringify(await player.buttons()))
    await player.press('^Leave')
    await player.shot('count-again', 2)
    console.log('after the room', JSON.stringify(await player.buttons()))
  }
  await player.press('^Done')
  await player.wait(2)
  await player.shot('after-done', 2)
  await player.menu()
  await player.press('^My room')
  await player.shot('my-room', 5)
  console.log('my room buttons', JSON.stringify(await player.buttons()))
  await player.press('^Leave')
  await player.shot('menu-after-room', 3)
}
