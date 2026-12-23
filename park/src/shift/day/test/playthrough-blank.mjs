// My room from a fresh menu, and back: nothing of the shift behind it may show, and the menu must return.
export default async function room(player) {
  await player.menu()
  await player.press('^My room')
  await player.shot('room', 4)
  await player.press('^Leave')
  await player.shot('menu-again', 4)
  console.log('buttons', JSON.stringify(await player.buttons()))
}
