// The overhead menu boards over the Dripburger counter, the menu photograph and the Jelly Milk ad.
import * as T from 'three'
import {V, ctx} from '../../core/scene-context.mjs'
import {allergenRow} from '../../merchandise/allergen-friends.mjs'
import menuPhoto from '../../../assets/logos/dripburger-menu.png?inline'

export function buildMenuGantry(kit) {
  const {
    box,
    beam,
    S,
    rod,
    F,
    decal,
    wink,
    dripmark,
    pip,
    burger,
    PLUM,
    SOUR,
    DISH,
    Y,
    INK,
    INK2,
    LIME,
    PINK,
    CYAN,
    CREAM,
    VIOLET,
    BLUE,
    YEL,
    JPINK,
    JLILAC,
    RUBY,
    FLAN,
    JAM,
    ANG,
  } = kit
  {
    for (const z of [6, 8.14, 10.08]) {
      rod(-18.1, z, 2.74, 4.79, 0.044, PLUM)
      S('post', -18.1, 4.39, z, 0.078, 0.045, 0.078, '#d4a259') // brass gantry collar
      S('post', -18.1, 4.76, z, 0.092, 0.04, 0.092, INK2) // ceiling mount escutcheon
    }
    const g = F('e', -17.93, 0, 0)
    g.q('box', 8, 3.52, -0.15, 4.62, 1.79, 0.08, INK2) // stepped rear chassis shadow rim
    g.q('box', 8, 3.52, -0.06, 4.54, 1.71, 0.2, PLUM)
    // Bottom chrome/brass soffit fascia rail & recessed warm under-menu cove glow strip
    g.q('box', 8, 2.635, 0.01, 4.58, 0.055, 0.28, '#4c2159')
    g.q('box', 8, 2.635, 0.155, 4.58, 0.022, 0.018, '#d9b56c')
    g.q('box', 8, 2.604, 0.03, 4.38, 0.018, 0.08, '#ffe699', true)
    // Side bevel pilasters framing the gantry edges
    for (const u of [5.71, 10.29]) {
      g.q('box', u, 3.5, 0.01, 0.055, 1.74, 0.24, INK2)
      g.q('box', u, 3.5, 0.135, 0.022, 1.72, 0.018, '#85539c')
    }
    for (let i = 0; i < 30; i++)
      for (let j = 0; j < 2; j++) g.q('box', 5.825 + i * 0.15, 3.85 + j * 0.135, 0.053, 0.15, 0.135, 0.022, (i + j) % 2 ? SOUR : VIOLET)
    g.disc(6.405, 4.23, 0.062, 0.518, 0.032, '#5a2666') // outer medallion shadow ring
    g.disc(6.405, 4.23, 0.082, 0.484, 0.054, INK2)
    wink('e', -17.93, 4.24, 6.405, 1.017, 0.125)
    dripmark('e', -17.93, 4.235, 8.54, 0.93, 0.126)
    const panels = [
      [5.77, 7.12, 'SIDES', ['TWIST FRIES', 'LOADED TWISTS'], [3, 4], SOUR, PLUM],
      [7.15, 9.09, 'BURGERS', ['HOUSE STACK', 'CRUNCH DOUBLE'], [6, 7], '#ff1967', CREAM],
      [9.12, 10.23, 'DROPS', ['CLOUD FIZZ', 'BLUE POP'], [2, 2], CYAN, PLUM],
    ]
    for (const [z0, z1, title, items, prices, color, ink] of panels) {
      const center = (z0 + z1) / 2,
        width = z1 - z0,
        cw = width - 0.094,
        hero = title === 'BURGERS'
      g.q('box', center, 3.21, 0.06, width, 1.086, 0.14, '#502151')
      g.q('box', center, 3.21, 0.14, width - 0.04, 1.032, 0.036, INK2)
      // Recessed 4-sided bezel frame strictly outside the canvas face (zero overlap with menu copy)
      g.q('box', center, 3.722, 0.165, width - 0.014, 0.042, 0.032, '#4a1d54')
      g.q('box', center, 3.744, 0.172, width - 0.02, 0.012, 0.012, '#9a68ad')
      g.q('box', center, 2.698, 0.165, width - 0.014, 0.042, 0.032, '#2d0f36')
      g.q('box', center, 2.72, 0.174, cw + 0.004, 0.01, 0.01, '#d8b467')
      for (const s of [-1, 1]) g.q('box', center + s * (cw / 2 + 0.02), 3.21, 0.165, 0.036, 1.045, 0.032, '#3d1646')
      // One texture per board, including the tab, divider and aligned prices.
      const canvas = document.createElement('canvas')
      const W = (canvas.width = Math.round(384 * cw)),
        H = (canvas.height = 368)
      const a = canvas.getContext('2d'),
        left = hero ? 212 : 19
      a.fillStyle = PLUM
      a.fillRect(0, 0, W, H)
      a.fillStyle = color
      a.fillRect(0, 0, W, 111)
      a.textAlign = 'center'
      a.fillStyle = ink
      a.font = '900 68px sans-serif'
      a.fillText(title, W / 2, 80, W - 60)
      a.fillStyle = '#a96a96'
      a.fillRect(left, 228, W - 50 - left, 4)
      if (hero) a.fillRect(187, 138, 5, 188)
      a.fillStyle = CREAM
      a.font = 'bold 51px sans-serif'
      // under every dish the small characters of what is in it (style/signage)
      items.forEach((label, i) => {
        a.textAlign = 'left'
        a.fillText(label, left, 178 + 103 * i, W - left - 84)
        a.textAlign = 'right'
        a.fillText(prices[i], W - 18, 190 + 103 * i)
        allergenRow(a, DISH[label], left + 4, 205 + 103 * i, 17)
      })
      a.fillStyle = SOUR
      a.fillRect(0, H - 13, W, 13)
      const map = new T.CanvasTexture(canvas)
      map.colorSpace = T.SRGBColorSpace
      map.anisotropy = 4
      const panel = new T.Mesh(new T.PlaneGeometry(cw, 0.965), new T.MeshBasicMaterial({map}))
      panel.position.copy(V(...g.W(center, 3.21, 0.16)))
      panel.rotation.y = ANG.e
      ctx.groups.burger1.add(panel)
    }
    burger(-17.698, 2.914, 7.445, 0.181)
  }
  // N4: the DRIPBURGER menu photograph. A poster panel on the east face of the hood flue (x -19.45, z 7.4..8.6, h 2.76..3.84): the one stretch of the kitchen
  // line that is clear of the hood lip from the dining edge and the queue lane (the back wall above the hood is hidden by the hood below and the gantry
  // above) and sits at the dining-edge sightline's own z (8.5). Nothing existing moves. The photo is the hero image only: it carries no lettering, so the live
  // headings and prices stay on the gantry boards and nothing is printed twice. 1.04 x 0.78 m is its natural 4:3. The checker foot (the splash page's
  // floor motif) sits outside the photo, and a pink paper shadow plate and a lit lime top edge frame it so it holds at night.
  {
    const a = F('e', -19.45, 0, 8.0)
    a.q('box', 0, 3.3, 0.015, 1.2, 1.08, 0.03, PINK) // paper shadow plate, the width of the flue
    a.q('box', 0, 3.29, 0.04, 1.14, 1.02, 0.02, INK)
    a.q('box', 0, 3.34, 0.055, 1.1, 0.84, 0.01, CREAM) // mat
    for (let i = 0; i < 10; i++) a.q('box', -0.495 + i * 0.11, 2.85, 0.06, 0.11, 0.1, 0.01, i % 2 ? LIME : VIOLET) // checker foot, outside the photo
    a.q('box', 0, 3.79, 0.06, 1.14, 0.025, 0.02, LIME, true) // lit top edge
    decal(menuPhoto, 512, 384, 'e', -19.45, 3.34, 8.0, 0.78, 0.07, 'dripburger-menu-photo')
  }
  // JELLY MILK ad: alien girl, glossy lettering, ruby gummy, flan with red jam, pudding cup (replaces the web ad, no site elements)
  {
    const a = F('e', -20.145, 0, 2.2) // on the wall; the kitchen door is south of it
    a.q('box', 0, 2.3, -0.03, 1.72, 2.32, 0.04, INK2) // stepped outer shadow backing
    a.q('box', 0, 2.3, 0, 1.6, 2.2, 0.04, '#4a1d6b')
    a.q('box', 0, 3.44, 0.015, 1.66, 0.1, 0.07, JPINK) // pink top cornice cap
    a.q('seed', -0.15, 3.1, 0.02, 0.75, 0.55, 0.03, JPINK)
    a.q('seed', 0.5, 1.85, 0.02, 0.5, 0.4, 0.03, YEL) // colour blobs behind
    a.q('half', -0.05, 2.0, 0.05, 1.0, 0.75, 0.04, CREAM) // arch window
    a.q('box', -0.05, 2.0, 0.05, 1.0, 0.01, 0.04, CREAM)
    pip('e', -20.1, 2.35, 2.15, 0.34, 'portrait')
    a.q('flute', 0.25, 1.9, 0.12, 0.1, 0.3, 0.1, '#ffc2dc')
    a.q('post', 0.25, 2.07, 0.12, 0.11, 0.04, 0.11, JLILAC) // cup in hand
    beam([-20.1, Y + 2.05, 2.45], [-20.1, Y + 2.3, 2.5], 0.012, PINK)
    a.q('seed', 0, 3.35, 0.04, 0.7, 0.2, 0.05, JPINK)
    a.text('JELLY MILK', 0, 3.35, 0.11, 1.05, 0.24, JPINK, CREAM) // glossy lettering
    a.text('SOFT SIDE OF JOY', 0, 3.05, 0.075, 1.2, 0.2, '#4a1d6b', YEL)
    a.q('box', -0.55, 1.65, 0.1, 0.26, 0.26, 0.2, RUBY, false, 0.4, 0.7, 0.3) // ruby gummy
    a.q('post', 0.62, 1.65, 0.1, 0.14, 0.12, 0.14, FLAN)
    a.q('seed', 0.62, 1.72, 0.12, 0.09, 0.05, 0.09, JAM, true) // flan with red jam
  }
  // =========================================================================================================
  // 4. SOURCE GARDEN: the roof of the solid kitchen block, visible from the Loop and the dining side
  // =========================================================================================================
}
