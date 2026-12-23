// A smell you can only be told about: a nose-high post by the spring with a little flap, in the Tide Court's letters.
import {define} from '../core/prop-kit.mjs'
import {board} from '../style/signage.mjs'
import {voice} from '../style/land-letters.mjs'

const POST = [3.2, 13.2]
define('smell_post', b => {
  b.cyl(0.13, 0.05, 0, 0.025, 0, {c: '#2c2348', n: 10})
  b.cyl(0.035, 1.0, 0, 0.52, 0, {c: '#f0bd55', n: 6})
  b.box(0.66, 0.36, 0.05, 0, 1.17, 0, {c: '#1f6a6f', bevel: 0.015})
  // the flap, lifted, and the cup the smell is supposed to come from
  b.box(0.3, 0.025, 0.16, 0, 1.45, -0.09, {c: '#f7e3b8', rx: -0.6})
  b.box(0.3, 0.02, 0.02, 0, 1.37, -0.03, {c: '#2c2348'})
  b.cyl(0.075, 0.07, 0, 1.375, 0, {c: '#8fd0e4', n: 8})
  b.ball(0.028, 0, 1.5, -0.165, {c: '#f0bd55', detail: 0})
})

export function buildSmellPosts() {
  board({
    key: 'smell|spring',
    level: '0',
    x: POST[0],
    y: 0,
    z: POST[1],
    ang: 0,
    p: {x: 0, y: 1.17, w: 0.62, h: 0.32, z: -0.03},
    bg: '#fff0cf',
    px: 480,
    draw: (g, W, H, letters) => {
      const v = voice('tide', 'Smells like rain on warm stone'),
        say = t => (v ? v.say(t) : t)
      for (const [t, y, k] of [['Smells like:', 0.2, 0.2], ['rain on', 0.52, 0.27], ['warm stone', 0.81, 0.27]])
        letters(g, say(t), W / 2, H * y, H * k, W * 0.92, '#123a55', '#fff0cf', '#fff0cf', 'center', v)
    },
  })
}
