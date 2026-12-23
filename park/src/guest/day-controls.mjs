// The Time panel: the hour of the day, a day that runs by itself, the closing show and the Turn of the Tide.
import {byId} from './html.mjs'

export function createDayControls({park, views, choose, closeMore}) {
  // Time of day, once the sky can be set: the Night button becomes Time.
  const times = byId('times'),
    sky = byId('night'),
    flip = sky.onclick
  let running = 0
  const marked = name => {
    for (const o of times.querySelectorAll('[data-hour]')) o.setAttribute('aria-pressed', String(o.dataset.hour === name))
  }
  function timesOpen(open = times.hidden) {
    if (open) closeMore()
    times.hidden = !open
    sky.setAttribute('aria-expanded', String(open))
  }
  const CLOSING = 22 // the night's last guests get fireworks
  function tickDay() {
    if (park.finaleOn?.()) return // the clock waits for the show to finish
    const was = park.hour(),
      now = was + 24 / 960 // a day in eight minutes
    park.hour(now % 24)
    if (was < CLOSING && now >= CLOSING) park.finale?.()
  }
  function run(on) {
    clearInterval(running)
    running = 0
    byId('dayrun').setAttribute('aria-pressed', String(on))
    if (on) {
      marked()
      running = setInterval(tickDay, 500)
    }
  }
  // Asked for by hand: stand where the whole sky shows, at night.
  function closingShow() {
    run(false)
    timesOpen(false)
    park.work?.stroll?.(false)
    if (views.Ridge) choose('Ridge')
    park.hour?.('night')
    marked('night')
    park.finale?.()
  }
  // The park opens, and resets, at golden hour: its best first picture.
  const golden = () => {
    if (park.hour) {
      run(false)
      park.hour('golden')
      marked('golden')
    }
  }
  function skyName() {
    const set = !!park.hour,
      word = set ? 'Time' : sky.classList.contains('active') ? 'Day' : 'Night',
      span = sky.querySelector('span')
    if (span.textContent !== word) span.textContent = word
    if (set && !sky.hasAttribute('aria-expanded')) {
      sky.removeAttribute('aria-pressed')
      sky.setAttribute('aria-controls', 'times')
      sky.setAttribute('aria-expanded', 'false')
    }
  }
  sky.onclick = e => (park.hour ? timesOpen() : flip.call(sky, e))
  times.addEventListener('click', e => {
    const b = e.target.closest('button')
    if (!b) return
    if (b.id === 'dayrun') return run(!running)
    if (b.id === 'closing') return closingShow()
    if (b.id === 'turntide') {
      timesOpen(false)
      return park.turn?.()
    }
    run(false)
    park.hour(b.dataset.hour)
    marked(b.dataset.hour)
  })
  byId('view').addEventListener('pointerdown', () => timesOpen(false))
  return {times, button: sky, timesOpen, marked, run, golden, nameButton: skyName}
}
