// Colors and point helpers of the Grin stair front.
import {addScaled} from '../../core/points.mjs'

export const plum = '#381335',
  dark = '#211632',
  velvet = '#640827',
  berry = '#940d3b',
  rose = '#cd1644',
  hot = '#ff5160'
export const navy = '#14354c',
  sea = '#086677',
  jade = '#16b9b4',
  mint = '#92ffdd',
  iris = '#9760cb',
  lilac = '#b99de0'
export const copper = '#8d371f',
  brass = '#ee8a29',
  gold = '#ffbf47',
  lemon = '#fff290',
  ivory = '#fff4cb',
  silk = '#ffd2aa'
export const cream = '#fae0bc',
  stone = '#dfc2a2'
export const both = [-1, 1],
  pi = Math.PI
export const mix = (p, q, t) => addScaled(p, addScaled(q, p, -1), t)
export const unit = p => p.map(v => v / (Math.hypot(...p) || 1))
export const offset = (p, z) => [p[0], p[1], p[2] + z]
