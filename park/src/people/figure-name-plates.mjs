// Name plates on the stands of the figures in the Sluice and the Lagoon, read back from where the plan put them.
import {name_plate} from './figure-stands.mjs'
import {ctx} from '../core/scene-context.mjs'
const NAMES = {
  geyser: 'Geyser',
  wrack: 'Wrack',
  plasmo: 'Plasmo',
  big_gloop: 'Big Gloop',
  isolde_coldfire: 'Isolde Coldfire',
  tidebauble: 'Tidebauble',
  countess_driftbell: 'Countess Driftbell',
  drainspout: 'Drainspout',
  brine: 'Brine',
  ollo: 'Ollo',
}

export function buildFigureNamePlates() {
  for (const [kind, level, x, z, ang] of ctx.P.props) {
    const m = /^fig_(.+?)(?:_(tide|pipe|star))?$/.exec(kind)
    if (level !== '0' || !m || !NAMES[m[1]]) continue
    name_plate(NAMES[m[1]], m[1] === 'big_gloop' ? 'podium' : 'plinth', m[2] || 'star', '0', x, 0.08, z, ang)
  }
}
