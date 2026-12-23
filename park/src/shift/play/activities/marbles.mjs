// One round at the Moon Marbles cabinet.
import {MoonMarbles, MARBLE_STAMP, CUPS, LIPS, FIELD} from '../moon-marbles.mjs'
import {record, keepResult} from '../bests.mjs'
import {createMarblesScreen} from '../view/marbles-screen.mjs'

export function createMarblesActivity(env) {
  const {day, card, still} = env
  let game = null,
    screen = null,
    wait = 0,
    last = 0
  function begin() {
    card.end(null)
    game = new MoonMarbles(env.rng())
    screen ??= createMarblesScreen(press, {best: record(day, 'marbles').best})
    wait = 0
    env.cue('coin')
  }
  function press() {
    if (game?.drop()) env.cue('drop')
  }
  function hear(e) {
    const b = game.ball
    if (e.kind === 'peg') env.cue('peg', e.hard)
    if (e.kind === 'wall') env.cue('wall')
    if (e.kind === 'star') {
      env.cue('star', e.n)
      screen.burst(b.x, b.y, '#ffd45a', 10)
    }
    if (e.kind === 'allStars') screen.burst(50, 60, '#ff8fd0', 22, 'DOUBLE!')
    if (e.kind === 'cup') {
      env.cue('cup', CUPS[e.i])
      screen.burst((LIPS[e.i] + LIPS[e.i + 1]) / 2, FIELD.h - 14, '#ffd45a', e.points >= 100 ? 20 : 8, '+' + e.points)
    }
    if (e.kind === 'over') wait = 1.2
  }
  return {
    id: 'marbles',
    menu: true,
    begin,
    again: begin,
    press,
    get game() {
      return game
    },
    fixed(dt) {
      if (!screen) return
      for (const e of game.step(dt)) hear(e)
      if (wait > 0 && (wait -= dt) <= 0) finish()
    },
    frame(now) {
      screen?.draw(game, Math.min(0.05, (now - last) / 1000), {use: env.key('use')}, still)
      last = now
    },
    end() {
      screen?.remove()
      screen = game = null
    },
  }
  function finish() {
    const old = record(day, 'marbles'),
      kept = keepResult(day, 'marbles', game.score, {better: 'more', stamp: game.score >= MARBLE_STAMP})
    screen.remove()
    screen = null
    env.cue(kept.isBest ? 'best' : 'finish')
    const lines = [kept.isBest ? (old.best == null ? 'On the board' : 'New best!') : `Best ${kept.record.best} points`]
    if (!kept.record.stamp) lines.push(`${MARBLE_STAMP} points earns a stamp`)
    env.result({title: 'Moon Marbles', big: String(game.score), unit: 'points', lines, seal: kept.newStamp ? 'Marble Keeper' : null, cheer: kept.isBest})
  }
}
