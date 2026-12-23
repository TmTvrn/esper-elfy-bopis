// The jewelry counter on the east wall of the Opal Atelier (A1, level 2), facing west: Glass Grove light tree, Virelight brooch
// and the Calyx Crystal Cradle (product sheets #111, #146). Counter x 39.1-40.0, z 28.9-33.4; 2.1 m of aisle to the charm row.
import {ctx} from '../../core/scene-context.mjs'
import {turnedFrame} from '../../props/turned-frame.mjs'
import {buildShowcase} from './atelier-showcase.mjs'
import {buildTideformTable} from './atelier-tideform.mjs'
import {buildCalyxCourt} from './atelier-calyx-court.mjs'
import {buildScentRow} from './atelier-scent-row.mjs'
import {GOLD, GOLD2, PLUM, PLUM2, CREAM, OAK, OAK2} from './atelier-palette.mjs'
const PI = Math.PI

export function buildJewelryCounter() {
  const {put, sign, group, beam} = ctx
  group('jewelry2')
  const FY = 12.08,
    WALL = 40,
    CZ = 31.15,
    L = 4.5 // counter centre z and length; origin plan x at the wall
  const frame = turnedFrame(put)
  const f = frame(WALL, FY, CZ, PI)
  const BAY = [-1.5, 0, 1.5] // bay centres along u (Glass Grove, Virelight, Crystal Cradle), bays 1.5 m wide
  const DECK = 0.86 // case floor
  // Sculpted tapered stanchion in a face frame: stepped brass foot, tapered fluted shaft, flared capital, optional finial bead.
  function stanchion(fr, u, h0, h1, v, r, col, cap = false) {
    const foot = 0.022,
      neck = 0.026,
      shaft = Math.max(0.02, h1 - h0 - foot - neck)
    fr.part('post', u, h0 + foot / 2, v, r * 1.35, foot, r * 1.35, GOLD2)
    fr.part('flute', u, h0 + foot + shaft / 2, v, r, shaft, r, col)
    fr.part('flute', u, h1 - neck / 2, v, r * 1.05, neck, r * 1.05, GOLD2, PI)
    if (cap) fr.part('seed', u, h1 + 0.009, v, r * 0.9, r * 0.9, r * 0.9, col)
  }

  // ---- Counter, back panel and sign -----------------------------------------------------------------------------
  f.part('box', 0, 1.3, 0.05, L + 0.2, 2.6, 0.1, PLUM2) // back panel on the wall
  f.part('box', 0, 2.62, 0.07, L + 0.2, 0.05, 0.06, GOLD)
  f.part('box', 0, 2.28, 0.1, L - 0.1, 0.5, 0.03, '#1a0c2a') // dark header plate
  f.part('box', 0, 2.28, 0.12, L - 0.2, 0.02, 0.02, GOLD, 0, 0, true)
  sign('Jewelry', ...f.at(0, 2.3, 0.13), 2.8, 0.42, '#1a0c2a', f.ry, '#ffd98a')
  // recessed gold-beveled gallery backings per bay so jewelry silhouettes pop off the plum wall
  for (const u of BAY) {
    f.part('box', u, 1.46, 0.103, 1.34, 1.12, 0.012, GOLD2)
    f.part('box', u, 1.46, 0.107, 1.28, 1.06, 0.012, '#1f1035')
  }
  f.part('box', 0, 0.425, 0.45, L, 0.85, 0.9, PLUM) // counter body
  f.part('box', 0, 0.12, 0.905, L - 0.1, 0.05, 0.01, '#ffcf6a', 0, 0, true) // lit gold trim at the toe
  f.part('box', 0, 0.855, 0.45, L + 0.04, 0.04, 0.94, GOLD) // gold top rim
  f.part('box', 0, DECK + 0.005, 0.45, L - 0.06, 0.01, 0.84, CREAM) // cream felt deck
  // glass case frames: sculpted tapered gold stanchions at the bay joints and clean cross rails (front rail omitted for cart-height sightlines)
  for (let i = 0; i <= 3; i++) {
    const u = -L / 2 + 0.03 + (i * (L - 0.06)) / 3
    for (const v of [0.06, 0.86]) stanchion(f, u, DECK, 1.25, v, 0.017, GOLD, v > 0.5)
    f.part('box', u, 1.25, 0.46, 0.024, 0.024, 0.8, GOLD) // cross rails aligned to bay joints so displays stay unobstructed
  }
  f.part('box', 0, 1.25, 0.06, L, 0.028, 0.028, GOLD) // back top rail only, so the front stays open at cart height
  // bay name plates on the counter front with brass backing bevels
  for (const [u, name, bg, fg] of [
    [BAY[0], 'Glass Grove', '#efe3c8', '#7a5a1c'],
    [BAY[1], 'Virelight', '#0b2f33', '#ffd98a'],
    [BAY[2], 'Calyx Prisms', '#2a1540', '#ffd98a'],
  ]) {
    f.part('box', u, 0.5, 0.904, 1.15, 0.28, 0.012, GOLD2)
    f.part('box', u, 0.5, 0.907, 1.12, 0.25, 0.01, GOLD)
    sign(name, ...f.at(u, 0.5, 0.913), 1.1, 0.24, bg, f.ry, fg)
  }

  // ---- Bay A: Glass Grove light tree (#111) ------------------------------------------------------------------------
  // Gold stem, gold branches and crystal leaves that glow (lit). The tree stands on the case top, as in the image, with the
  // wooden parts tray angled inside the case below. About 1.0 m tall, 1.8x the real light tree so it reads at cart height.
  {
    const u0 = BAY[0],
      H0 = 1.27
    for (const v of [0.28, 0.64]) f.part('box', u0, 1.245, v, 1.46, 0.02, 0.02, GOLD2) // twin bearer rails spanning Bay A joints under the pad
    f.part('box', u0, H0 - 0.014, 0.46, 0.72, 0.016, 0.72, GOLD2) // brass bevel under the pad
    f.part('box', u0, H0 - 0.01, 0.46, 0.7, 0.03, 0.7, CREAM) // pad closing the case top under the tree
    f.part('box', u0, H0 + 0.008, 0.46, 0.6, 0.012, 0.6, PLUM2) // dark velvet inlay so the gold foot pops cleanly
    // angled parts tray inside the case: oak tray with contrasting navy-velvet liner, physical standoffs, loose leaf crystals, tweezers and socket
    const tu = u0 - 0.02,
      tv = 0.48
    f.part('box', tu, DECK + 0.025, tv + 0.06, 0.66, 0.05, 0.32, PLUM2) // low velvet cradle base
    f.part('box', tu, DECK + 0.006, tv + 0.06, 0.68, 0.012, 0.34, GOLD2) // brass base trim
    for (const du of [-0.24, 0.24]) stanchion(f, tu + du, DECK, DECK + 0.22, tv - 0.15, 0.016, GOLD2) // twin tapered brass riser props behind the angled tray
    const tr = f.plane(tu, DECK + 0.155, tv, -1.08),
      tp = tr.p
    tp('box', 0, 0, 0, 0.74, 0.48, 0.034, OAK) // oak tray body
    for (const sb of [-1, 1]) tp('box', 0, sb * 0.225, 0.022, 0.74, 0.03, 0.02, OAK2) // top/bottom oak bevel rims
    for (const sa of [-1, 1]) tp('box', sa * 0.355, 0, 0.022, 0.03, 0.42, 0.02, OAK2) // left/right oak bevel rims
    tp('box', 0, 0, 0.017, 0.68, 0.42, 0.008, '#dfd0ae') // champagne inner bevel
    tp('box', 0, 0, 0.021, 0.65, 0.39, 0.012, '#1b1738') // contrasting dark navy-velvet liner
  }

  // ---- Bay B: Virelight brooch with its glow (#146) --------------------------------------------------------------
  // Round brooch: gold knurled rim, black lacquer face, a broken circuit of teal beads around a lit moonstone, and 24 fine gold
  // circuit spokes ending in beads. A gold triangle sits at the foot of the rim and a small gold loop at the side. It rests on dark
  // teal velvet in a beveled gold tray on a grounded brass easel tilted toward the shopper, lifted on a brass standoff over a lit teal pool.
  {
    const u0 = BAY[1]
    // grounded easel base and twin tapered brass support struts under the tilted tray
    f.part('box', u0, DECK + 0.008, 0.55, 0.8, 0.014, 0.36, GOLD2)
    f.part('box', u0, DECK + 0.022, 0.55, 0.76, 0.032, 0.32, '#082c2e')
    for (const du of [-0.26, 0.26]) stanchion(f, u0 + du, DECK, DECK + 0.29, 0.31, 0.017, GOLD2)
    f.part('box', u0, DECK + 0.15, 0.31, 0.52, 0.018, 0.018, GOLD) // horizontal brass stretcher bar
    const pl = f.plane(u0, DECK + 0.215, 0.49, -0.94),
      p = pl.p
    p('box', 0, 0, 0, 0.84, 0.64, 0.032, GOLD) // gold tray base
    for (const sb of [-1, 1]) p('box', 0, sb * 0.305, 0.022, 0.84, 0.03, 0.022, GOLD2) // raised beveled gold gallery lip
    for (const sa of [-1, 1]) p('box', sa * 0.405, 0, 0.022, 0.03, 0.58, 0.022, GOLD2)
    p('box', 0, 0, 0.018, 0.78, 0.58, 0.012, '#d8c89e') // contrasting champagne inner bevel
    p('box', 0, 0, 0.024, 0.74, 0.54, 0.018, '#083c3e') // deep teal velvet cushion
    p('flute', 0, 0, 0.049, 0.11, 0.026, 0.11, GOLD2, 0, false, PI / 2) // tapered brass physical standoff lifting brooch off the velvet
  }

  // ---- Bay C: Calyx Crystal Cradle with the Dawn, Tide and Dusk Prisms ------------------------------------------------
  // After the cradle display (studies/astra/production/store/cradle.webp): a plum plinth with gold trim, cream cartons with a
  // hinged enamel lid and matching diadem: Dawn amber, Tide teal, Dusk violet.
  {
    const u0 = BAY[2],
      CRY = ['Dawn', 'Tide', 'Dusk']
    f.part('box', u0, DECK + 0.04, 0.46, 1.4, 0.07, 0.74, PLUM2)
    f.part('box', u0, DECK + 0.078, 0.46, 1.42, 0.015, 0.76, GOLD)
    f.part('box', u0, DECK + 0.088, 0.61, 1.34, 0.008, 0.32, '#261440') // velvet front deck runner
    f.part('box', u0, DECK + 0.162, 0.27, 1.34, 0.155, 0.34, PLUM) // elevated velvet step so the back row reads clearly over the front
    f.part('box', u0, DECK + 0.162, 0.442, 1.34, 0.15, 0.01, '#1d1033') // deep velvet front fascia on step
    f.part('box', u0, DECK + 0.243, 0.27, 1.36, 0.014, 0.36, GOLD) // gold lip on step
    CRY.forEach((name, i) => {
      const u = u0 - 0.46 + i * 0.46
      f.part('box', u, 1.206, 0.408, 0.35, 0.368, 0.252, CREAM)
      f.part('box', u, 1.323, 0.631, 0.406, 0.352, 0.042, PLUM2, 0, -0.144)
      f.part('box', u, DECK + 0.045, 0.829, 0.37, 0.092, 0.01, GOLD2) // brass backing bevel behind plinth sign
      sign(name, ...f.at(u, DECK + 0.045, 0.836), 0.34, 0.07, '#2a1540', f.ry, '#ffd98a')
    })
  }

  buildShowcase({f, FY, WALL, CZ, BAY, DECK})

  buildTideformTable(FY)
  buildCalyxCourt(FY, frame)
  buildScentRow(FY)
}
