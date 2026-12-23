// The break's own screens without the park: node tools/day-shot.mjs out.jpg --lab play --do "lab.marbles()"
// lab.marbles() · lab.windup(tension 0..1)
import {makeRng} from '../../../../game/src/core/rng.js'
import {MoonMarbles} from './moon-marbles.mjs'
import {createMarblesScreen} from './view/marbles-screen.mjs'
import {createEndCard} from './view/end-card.mjs'
import {createWindupGauge} from './view/windup-gauge.mjs'
import {addPlayStyle} from './view/play-style.mjs'

document.body.style.background = 'linear-gradient(#2a1f4d,#120c22)'
let shown = null
const clean = () => shown?.remove()
window.lab = {
  ready: document.fonts.ready,
  marbles() {
    clean()
    addPlayStyle()
    const game = new MoonMarbles(makeRng(3)),
      screen = (shown = createMarblesScreen(() => {}, {best: 320}))
    game.drop()
    for (let i = 0; i < 50; i++) game.step(1 / 60)
    screen.draw(game, 1 / 60, {use: 'E'}, false)
  },
  end() {
    clean()
    const card = createEndCard(() => {})
    card.set({
      title: 'Radbug Meadow',
      big: '41.8',
      unit: 's',
      lines: ['New best!', '3 barrels sent flying, 0.5 s each'],
      seal: 'Meadow Cup',
      again: 'E',
      done: 'F',
    })
    shown = card
  },
  windup(tension = 0.62) {
    clean()
    addPlayStyle()
    const gauge = (shown = createWindupGauge(() => {}))
    gauge.set({title: 'Tick-Top: toy 1 of 3 · 0 points', tension, winding: true, can: true, key: 'E'})
  },
}
