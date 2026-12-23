// The sounds of the device, by name. sound/ makes them; until it is there, or with the sound off, nothing is heard.
// tick {at} · open · close · launch · back · confirm · deny · toggle {on} · stamp · coin {at}
let play = null
/** How the device speaks from now on: a function (name, options), or null. */
export function giveVoice(f) {
  play = f
}
export function voice(name, options) {
  try {
    play?.(name, options)
  } catch {
    play = null
  }
}
