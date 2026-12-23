// The growing garden on the roof of the kitchen block.
import {cos, sin} from '../../core/scene-context.mjs'
import {randomAt} from '../../core/random.mjs'
import {plant} from '../../core/planting.mjs'
import {tau} from '../../core/math.mjs'

export function buildSourceGarden(kit) {
  const {box, tube, beam, B, S, rod, F, wink, dripmark, Y, INK, INK2, LIME, PINK, CYAN, CREAM, VIOLET, LEAF, TEAL} = kit
  {
    const top = 1.97
    // framing: four stepped gables rising to the west so the garden reads above the hood from the dining side
    const towers = []
    ;[-33.2, -29.6, -26.0].forEach((x, i) => [3.6, 8.2].forEach((z, j) => towers.push([x, z, 3.4 + (i + 1) * 0.35])))
    towers.forEach(([x, z, H], k) => {
      B(x - 0.12, x + 0.12, top, H, z - 0.12, z + 0.12, '#d7f7a8', true) // lit grow column
      for (let s = 0; s < 4; s++) {
        const hh = top + 0.55 + (s * (H - top - 0.7)) / 3
        S('post', x, hh, z, 0.62, 0.05, 0.62, TEAL)
        S('post', x, hh + 0.04, z, 0.55, 0.03, 0.55, '#5a3b2f')
        for (let q = 0; q < 5; q++) {
          const t = (q * tau) / 5 + s + k
          S(
            'stone',
            x + cos(t) * 0.38,
            hh + 0.18,
            z + sin(t) * 0.38,
            0.2,
            0.18 + 0.06 * randomAt(k + s + q),
            0.2,
            [LEAF, '#a6ec6a', '#47a67c'][(q + s) % 3],
          )
        }
      }
      S('seed', x, H + 0.12, z, 0.15, 0.15, 0.15, PINK, true)
    })
    // canopy frame tying the towers, with a lit lime strip
    for (const z of [3.6, 8.2]) beam([-33.2, Y + 3.8, z], [-26.0, Y + 3.15, z], 0.045, '#3b2a5e')
    for (const x of [-33.2, -29.6, -26.0])
      beam([x, Y + 3.8 - (x + 33.2) * 0.09, 3.6], [x, Y + 3.8 - (x + 33.2) * 0.09, 8.2], 0.045, '#3b2a5e')
    // front planter beds along the north edge (facing the Loop) and a low bed on the east edge
    B(-35, -23, top, top + 0.5, 10.2, 10.9, '#5a3b2f')
    B(-35, -23, top + 0.5, top + 0.55, 10.2, 10.9, TEAL)
    for (let i = 0; i < 9; i++) plant(-34.4 + i * 1.3, top + 0.5, 10.55, 0.55 + 0.12 * randomAt(i), i % 3)
    B(-23.3, -22.5, top, top + 0.45, 1.4, 10.0, '#5a3b2f')
    for (let i = 0; i < 7; i++) plant(-22.9, top + 0.45, 1.8 + i * 1.2, 0.4 + 0.1 * randomAt(i + 4), (i + 1) % 3)
    // the ingredient chute: lit green glass tube from the east tower into the kitchen hood, with rising bubbles
    tube(
      [[-26.0, Y + 3.0, 8.2], [-24.0, Y + 3.5, 8.0], [-22.0, Y + 3.4, 8.0], [-20.7, Y + 3.0, 8.0], [-19.9, Y + 2.9, 8.0]],
      0.07,
      '#aef27a',
      true,
      true,
    )
    for (const [x, h] of [[-23.4, 3.5], [-21.3, 3.3], [-20.4, 3.1]])
      S('seed', x, h, 8.0, 0.13, 0.13, 0.13, '#e8ffc8', true)
    // north face signage: street marquee over the block, reads from the Loop in both directions
    const n = F('n', -28.6, 0, 11.12)
    for (const x of [-34.3, -22.9]) rod(x, 11.12, top, 4.75, 0.04, INK2)
    n.q('box', 0, 3.35, 0, 11.7, 1.25, 0.1, INK)
    n.q('box', -0.15, 3.32, -0.06, 10.9, 0.95, 0.04, PINK, false, 0.0)
    n.q('box', 0, 3.36, 0.07, 11.0, 1.05, 0.04, '#38206a')
    // wordmark: offset shadow plates, crown, sticker
    // C1: the DRIPBURGER wordmark art at natural aspect (0.96 m tall x 3.13 m) on the ink plate, lime/violet checker flanks either side as on the gantry
    n.q('box', 0.35, 3.4, 0.1, 6.0, 0.9, 0.05, LIME, false, 0.012)
    n.q('box', 0, 3.37, 0.14, 5.9, 0.84, 0.04, INK)
    for (const [u0, u1] of [[-2.9, -1.85], [1.85, 2.9]])
      for (let i = 0; i < 6; i++)
        for (let j = 0; j < 4; j++) {
          n.q(
            'box',
            u0 + ((i + 0.5) * (u1 - u0)) / 6,
            3.34 + (j - 1.5) * 0.17,
            0.165,
            (u1 - u0) / 6,
            0.17,
            0.02,
            (i + j) % 2 ? LIME : VIOLET,
          )
        }
    dripmark('n', -28.6, 3.34, 11.12, 0.96, 0.19)
    for (const [u, c] of [[-2.2, PINK], [-0.7, LIME], [0.8, PINK], [2.3, LIME]])
      n.q('box', u, 3.98, 0.16, 0.5, 0.28, 0.03, c, false, 0.15) // crown of paper tabs
    n.q('box', -3.85, 3.35, 0.14, 1.75, 0.42, 0.04, PINK, false, 0.05)
    n.text('FIRE ROASTED', -3.85, 3.35, 0.17, 1.65, 0.37, PINK, INK) // Dripburger palette (ink, lime, pink): cyan sat too close to Pantry Row's teal
    n.q('box', 3.85, 3.3, 0.14, 1.75, 0.42, 0.04, CREAM, false, -0.04)
    n.text('STACKED HIGH', 3.85, 3.3, 0.17, 1.65, 0.37, CREAM, INK)
    // alien sticker at the left end and a big burger relief at the right end
    wink('n', -28.6 - 5.4, 3.4, 11.3, 0.95, 0.0)
    wink('n', -28.6 + 5.4, 3.4, 11.3, 0.95, 0.0)
    // green fascia strip on the block face with colour tiles below (no slogan copy: the ethos stays visual, the grow towers above say it)
    const nf = F('n', -28.6, 0, 11.03)
    nf.q('box', 0, 0.95, 0, 6.8, 0.14, 0.04, '#2f6b4f')
    for (let i = 0; i < 8; i++)
      nf.q('box', -3.0 + i * 0.86, 0.5, 0.02, 0.5, 0.28, 0.03, i % 2 ? LIME : CYAN, false, randomAt(i) * 0.2 - 0.1)
  }
  // =========================================================================================================
  // 5. QUEUE, ORDER AND PICKUP, SANDWICH BOARDS, THE FLOATING STACK
}
