// Pop Ops Cloud Stack working sample (product 306) in the High Orchard, level 2: one frame mid-release.
import {ctx, cos, sin} from '../../core/scene-context.mjs'
import {roundedRectPath} from '../../core/canvas.mjs'
import {F2, FONT, BLACK, star} from '../../props/wall-display-kit.mjs'
import {tau} from '../../core/math.mjs'

const PI = Math.PI

function poStarTop(a, W, H) {
  a.clearRect(0, 0, W, H)
  a.fillStyle = '#8a1010'
  a.beginPath()
  a.arc(W / 2, H / 2, W * 0.48, 0, tau)
  a.fill()
  a.fillStyle = '#e03030'
  a.beginPath()
  a.arc(W / 2, H / 2, W * 0.42, 0, tau)
  a.fill()
  a.fillStyle = '#ffd23a'
  star(a, W / 2, H / 2, W * 0.3, W * 0.12, 5)
  a.fill()
}

function poPlacard(a, W, H) {
  a.fillStyle = '#16224a'
  roundedRectPath(a, 0, 0, W, H, H * 0.12)
  a.fill()
  a.strokeStyle = '#e03030'
  a.lineWidth = H * 0.05
  a.stroke()
  a.fillStyle = '#efe4cc'
  a.textAlign = 'center'
  a.textBaseline = 'middle'
  a.font = `900 ${H * 0.28}px ${BLACK}`
  a.fillText('WORKING SAMPLE', W / 2, H * 0.3, W * 0.9)
  a.font = `700 ${H * 0.17}px ${FONT}`
  a.fillStyle = '#ffd23a'
  a.fillText('1 CRANK THE STACK DOWN   2 PRESS THE STAR', W / 2, H * 0.6, W * 0.94)
  a.fillStyle = '#8f98ab'
  a.fillText('STAND CLEAR, IT POPS UP', W / 2, H * 0.83, W * 0.9)
}

export function buildCloudStack(kit) {
  const {box} = ctx
  const {disp, lvl} = kit
  const CLOUD = {x: 32.85, z: 41.2, face: 'S'}
  lvl('toys32')
  {
    const d = disp(CLOUD.x, CLOUD.z, CLOUD.face, F2)
    const CH = '#43434d',
      RED = '#e02a2a',
      DRED = '#a31717'
    d.b(0, 0.4, 0, 0.9, 0.7, 0.78, '#16224a')
    d.b(0, 0.4, 0.78, 0.96, 0.76, 0.04, '#8f98ab')
    d.b(0, 0.04, 0.04, 0.9, 0.04, 0.7, '#e03030') // sample table
    d.pl('poplate', 768, 200, poPlacard, 0, 0.775, 0.38, 0.84, 0.22)
    // base: octagonal steel plinth, star button on the face, crank on the side
    d.p(0, 0.4, 0.82, 0.3, 0.1, CH)
    d.p(0, 0.4, 0.92, 0.26, 0.05, '#2a2a30')
    for (let i = 0; i < 8; i++) {
      const an = (i * tau) / 8 + PI / 8
      d.s('box', 0.285 * sin(an), 0.4 + 0.285 * cos(an), 0.86, 0.12, 0.1, 0.08, '#5a5a66', false, [0, -an, 0])
    }
    d.p(0, 0.67, 0.82, 0.085, 0.165, '#a31717')
    d.p(0, 0.67, 0.975, 0.07, 0.025, RED)
    d.fl('postar', 128, 128, poStarTop, 0, 0.67, 1.002, 0.14, 0.14)
    d.p(0.28, 0.4, 0.9, 0.03, 0.14, '#2a2a30')
    d.bm(0.3, 0.4, 1.0, 0.43, 0.4, 0.9, 0.014, '#c8ced6')
    d.s('seed', 0.44, 0.4, 0.9, 0.035, 0.035, 0.035, '#e03030') // crank arm and knob, mid turn
    // the stack: nine red rings on an inner bellows core, half extended
    d.p(0, 0.4, 0.97, 0.115, 0.49, '#7a1010')
    for (let i = 0; i < 9; i++) {
      const y = 0.99 + i * 0.052
      d.p(0, 0.4, y, 0.17, 0.035, i % 2 ? DRED : RED)
    }
    d.p(0, 0.4, 1.46, 0.19, 0.05, '#2a2a30')
    // three glowing rings travelling up the column
    for (const y of [1.18, 1.36, 1.58]) {
      d.s('band', 0, 0.4, y, 0.27, 0.27, 0.27, '#ffb02a', true, [PI / 2, 0, 0])
    }
    // frozen burst: dark rock puffs and ember sparks flung up and out, no mushroom cap
    const rock = ['#34343c', '#46464f', '#2a2a30']
    for (let i = 0; i < 16; i++) {
      const an = i * 2.399,
        r = 0.1 + (0.5 * ((i * 37) % 10)) / 10,
        h = 1.62 + (0.62 * ((i * 53) % 10)) / 10 + 0.35 * (1 - r / 0.6)
      d.s(
        'stone',
        r * sin(an),
        0.4 + r * cos(an),
        h,
        0.05 + (0.04 * ((i * 7) % 4)) / 4,
        0.045 + (0.03 * ((i * 5) % 4)) / 4,
        0.05,
        rock[i % 3],
        false,
        [i, i * 0.7, 0],
      )
    }
    for (let i = 0; i < 14; i++) {
      const an = i * 2.1 + 0.4,
        r = 0.15 + (0.6 * ((i * 29) % 10)) / 10,
        h = 1.55 + (0.8 * ((i * 41) % 10)) / 10
      d.s('seed', r * sin(an), 0.4 + r * cos(an), h, 0.02, 0.02, 0.02, i % 3 ? '#ff9a2a' : '#ffd23a', true)
    }
    for (let i = 0; i < 6; i++) {
      const an = (i * PI) / 3
      d.bm(0.12 * sin(an), 0.4 + 0.12 * cos(an), 1.5, 0.5 * sin(an), 0.4 + 0.5 * cos(an), 1.82, 0.006, '#ffb02a', true)
    } // speed streaks
    d.bm(0, 0.4, 1.5, 0, 0.4, 2.05, 0.008, '#ffb02a', true)
  }
}
