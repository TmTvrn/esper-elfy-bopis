// Winding up three toys beside the table on Clockwork Row.
import {WindUp, WIND, WIND_STAMP} from '../wind-up.mjs'
import {record, keepResult} from '../bests.mjs'
import {buildWindupScene} from '../view/windup-scene.mjs'
import {SPOTS} from '../spots.mjs'
import {goTo} from '../visit.mjs'

export function createWindupActivity(env) {
  const {day, world, card, still, scene} = env
  const spot = SPOTS.find(s => s.id === 'windup')
  let game = null,
    stage = null,
    gauge = null,
    held = false,
    wait = 0,
    note = ''
  function begin() {
    card.end(null)
    goTo(day, {...spot, y: undefined})
    env.face(spot.yaw, -0.62)
    game = new WindUp(env.rng())
    held = false
    wait = 0
    note = ''
    if (!stage) {
      stage = buildWindupScene(world, spot, still)
      scene.add(stage.root)
      gauge = document.createElement('div')
      gauge.className = 'pl pl-card pl-wind'
      gauge.innerHTML =
        '<b></b><div class="pl-spring"><i></i><s style="left:25%"></s><s style="left:50%"></s><s style="left:75%"></s></div><button></button>'
      gauge.querySelector('button').addEventListener('pointerdown', e => {
        e.preventDefault()
        press()
      })
      document.body.append(gauge)
    }
    gauge.hidden = false
  }
  // One press starts winding, the next lets go.
  function press() {
    if (game?.state === 'ready') held = true
    else if (game?.state === 'winding') held = false
  }
  function hear(e) {
    if (e.kind === 'click') env.cue('wind', e.n)
    if (e.kind === 'strain') env.cue('strain')
    if (e.kind === 'go') env.cue('go')
    if (e.kind === 'sproing') {
      note = 'Sproing! Too tight.'
      env.cue('sproing')
    }
    if (e.kind === 'topple') note = 'Off the end it goes.'
    if (e.kind === 'stop') {
      const cm = Math.round(e.off * 100)
      note = cm <= 5 ? 'Right on the button!' : `${cm} cm off: +${e.points}`
      env.cue(cm <= 5 ? 'best' : 'stop')
    }
    if (e.kind === 'over') wait = 0.6
  }
  function finish() {
    const old = record(day, 'windup'),
      kept = keepResult(day, 'windup', game.score, {better: 'more', stamp: game.score >= WIND_STAMP})
    gauge.hidden = true
    env.cue(kept.isBest ? 'best' : 'finish')
    const lines = [
      kept.isBest ? (old.best == null ? 'Three toys wound' : 'New best!') : `Best ${kept.record.best}`,
      game.results.join('  ·  '),
    ]
    if (!kept.record.stamp) lines.push(`${WIND_STAMP} points earns a stamp`)
    env.result({title: 'Wind-up Walk', big: String(game.score), lines, seal: kept.newStamp ? 'Master Winder' : null, cheer: kept.isBest})
  }
  return {
    id: 'windup',
    menu: true,
    begin,
    again: begin,
    press,
    get game() {
      return game
    },
    fixed(dt) {
      if (!game || game.done) {
        if (wait > 0 && (wait -= dt) <= 0) finish()
        return
      }
      if (game.state === 'ready' && game.t < dt * 2) note = ''
      for (const e of game.step(dt, held)) hear(e)
      if (game.state !== 'winding' && game.state !== 'ready') held = false
    },
    frame(now) {
      if (!game) return
      stage.frame(game, now)
      const title = note || `${game.toy.name}: toy ${game.round + 1} of 3 · ${game.score} points`
      const b = gauge.querySelector('b')
      if (b.textContent !== title) b.textContent = title
      const spring = gauge.querySelector('.pl-spring'),
        button = gauge.querySelector('button'),
        word = `${game.state === 'winding' ? 'Let go' : 'Wind'} (${env.key('use')})`
      spring.firstChild.style.width = 100 * game.tension + '%'
      spring.classList.toggle('strain', game.tension >= 1 && game.state === 'winding')
      if (button.textContent !== word) button.textContent = word
      button.disabled = game.state !== 'ready' && game.state !== 'winding'
    },
    end() {
      stage?.dispose()
      gauge?.remove()
      stage = gauge = game = null
    },
  }
}
