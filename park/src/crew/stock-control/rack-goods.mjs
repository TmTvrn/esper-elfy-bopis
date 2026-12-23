// The stock racks hold the real goods: every open case in Stock control and on the dock's clean racks is filled with one
// product from the shelves upstairs, so a crew member can find by eye what a guest has ordered.
import {ctx} from '../../core/scene-context.mjs'
import {sin, cos} from '../../core/prop-kit.mjs'
import {shelfPacks} from '../../merchandise/shelf-fill.mjs'
import {REAL} from '../../props/back-of-house.mjs'
import catalogue from '../../../data/shelf-fill.json'
const GOODS = [
  'foamline',
  'plushtosh-mint',
  'arc-forge',
  'geode-corona',
  'tide-racer',
  'riftwick-box',
  'rooms-on-a-reel',
  'nibbin-letter-board',
  'mutation-station',
  'tide-spray',
  'glass-grove-grove',
  'fuzzy-lime',
  'junk-ops-rock-drop',
  'sector-13-puzzle-vault',
  'renewal-portal',
  'minnow-gold',
  'gunkworks-kit',
  'rift-drums',
  'calyx-tide',
  'mobile-mechanic',
  'peppermoon-tide',
  'drop-wall',
  'snugbug-nook',
  'geode-mosswink',
  'tide-triple',
  'vibrance-balance-tree',
  'bloblight-lamp-pair',
  'foamline-grape',
  'sludge-wink',
  'calyx-dawn',
  'matts-latch-hideout',
  'tide-stencil',
  'bramblepop',
  'riftwick-frost',
  'echo-pulse',
  'pond-drip_harpist',
  'crown-chimes',
  'hanson-field-cart',
  'mondomold',
  'foamline-surf',
  'geode-nightnub',
  'plushtosh-pillow-wrap',
  'tide-racer-violet',
  'noahs-ark-terrace',
  'precision-finish-craft-paints',
  'junk-ops-cloud-stack',
  'calyx-moss',
  'fern-spiral-grove',
  'relax-ripple',
  'baby-muscles-grip-rattle',
  'yard-solutions-turning-tree',
  'geode-peachfuss',
  'spartan-pod-guard',
]

/** Fill the open cases of every rack_full prop on this level. */
export function buildStockRackGoods({level = '0', y = 0}) {
  const out = []
  let k = 0
  for (const [name, l, x, z, ang = 0, dy = 0, s = 1] of ctx.P.props) {
    if (l !== level || !REAL[name]) continue
    const deep = Array.isArray(s) ? s[2] : s
    for (const [u, h, row] of REAL[name]) {
      const product = GOODS[k++ % GOODS.length],
        p = catalogue.products[product]
      if (!p) {
        console.warn('No product', product)
        continue
      }
      const w = p.w / 1000,
        t = p.h / 1000,
        d = Math.min(p.d / 1000, 0.8 * deep),
        n = Math.max(1, Math.floor(1.0 / (w + 0.012))),
        room = row ? 0.9 : 0.92,
        up = Math.max(1, Math.min(3, Math.floor(room / t)))
      // a case that has been picked from: the top row is never full
      for (let r = 0; r < up; r++)
        for (let i = 0; i < n; i++) {
          if (r === up - 1 && r && (i + k) % 3 === 0) continue
          const a = u + (i - (n - 1) / 2) * Math.min(w + 0.02, 1.0 / n),
            v = -0.4 * deep + d / 2
          out.push({
            level,
            x: x + a * cos(ang) - v * sin(ang),
            z: z + a * sin(ang) + v * cos(ang),
            y: y + dy + h + r * t,
            ang,
            w,
            h: t,
            d,
            product,
            run: 'reserve',
            facing: k * 10 + i,
            row: r,
          })
        }
    }
  }
  shelfPacks(out)
}
