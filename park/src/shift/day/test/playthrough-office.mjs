// The talk after closing, answered card by card, with a picture of each.
export async function office(player, name = 'office', most = 14) {
  const words = ['^Carry on', '^Next', '^Fine', '^Hand back', '^Come back', '^Clock in again', '^Say', 'sign']
  for (let i = 0; i < most; i++) {
    const open = await player.ev(() => !!document.querySelector('.cl-wall'))
    if (!open) return i
    await player.shot(name + '-' + i, 2)
    const buttons = await player.buttons()
    let pressed = false
    for (const w of words) if (buttons.some(b => new RegExp(w, 'i').test(b)) && (pressed = await player.press(w))) break
    // the incident form: any excuse will do
    if (!pressed && buttons.length)
      await player.ev(() => document.querySelector('.cl-excuse, .cl-office button, .cl-story button')?.click())
    await player.wait(0.6)
  }
  return most
}
