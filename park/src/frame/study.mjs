// window.study: the handle by which the console, the captures and some of the page's own parts reach the running park.
// Other files add to it: map and passport (guest/page.mjs) and touch (guest/touch.mjs).
import {setPower, tickPower, powerAt, regionAt, powerKeys, power} from '../render/power.mjs'
import {worn} from '../render/worn-floor.mjs'
import {finale, finaleOn} from '../motion/closing-fireworks.mjs'
import {turn, turnOn} from '../motion/turn-of-the-tide.mjs'
import {march, marchOn} from '../motion/lantern-march.mjs'
import {eyeTest} from './sightlines.mjs'

export function openStudy({
  world,
  cam,
  renderer,
  ctx,
  views,
  lens,
  filled,
  ready,
  opened,
  work,
  film,
  fast,
  picture,
  clock,
  view,
  lighting,
  choose,
  saved,
}) {
  const {tune, visible, draw, changed, reset} = picture,
    {options} = lighting
  window.study = {
    world,
    cam,
    renderer,
    ctx,
    views,
    lens,
    tune,
    visible,
    filled,
    ready,
    opened,
    work,
    film,
    fast,
    worn,
    choose,
    reset,
    finale,
    finaleOn,
    turn,
    turnOn,
    march,
    marchOn,
    get leaned() {
      return saved()
    }, // what memory.mjs gave back
    culled: visible.stats,
    cull(on) {
      visible.off = !on
    },
    probe: () => visible.probe(cam),
    eyeTest: mode => eyeTest(world, mode),
    hour: h => {
      if (h != null) lighting.setHour(h)
      return lighting.hour
    },
    power: {
      set: setPower,
      at: powerAt,
      region: regionAt,
      keys: powerKeys,
      tick: tickPower,
      torch(v) {
        power.uTorch.value = v
        changed()
      },
      work(cart, scan) {
        power.uWork.value.set(cart, scan)
        changed()
      },
    },
    draw: changed, // asks for a frame. Pictures that arrive call it in bursts, so one frame serves them all.
    now: draw, // draws at once
    at(t) {
      clock.step(t)
      changed()
    },
    mood(plain) {
      options.plain = plain
      lighting.show()
      draw()
    },
    settings(night, gray, atCart) {
      Object.assign(options, {night, gray})
      view.atCart = atCart
      choose(view.selected)
      lighting.light()
      draw()
    },
  }
}
