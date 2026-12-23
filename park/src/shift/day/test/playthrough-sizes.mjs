// The first minute at another screen size: menu, week, roster, the offer, the cuff, pause and the room.
import {fromMenu} from './playthrough-kit.mjs'

export default async function sizes(player) {
  await fromMenu(player, 0, {pictures: true})
  await player.advance({seconds: 25})
  await player.shot('working', 2)
  await player.page.keyboard.press('Tab')
  await player.advance({seconds: 1})
  await player.shot('cuff', 2)
  await player.page.keyboard.press('Tab')
  await player.page.keyboard.press('Escape')
  await player.shot('pause', 2)
  await player.menu()
  await player.press('^My room')
  await player.shot('room', 4)
}
