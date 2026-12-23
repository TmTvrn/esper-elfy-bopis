// Colors and point helpers of the front walk.
import {addScaled} from '../../core/points.mjs'

export const pi = Math.PI,
  gold = '#ed9236',
  honey = '#ffcb54',
  light = '#fff392',
  bronze = '#994632',
  ink = '#291b42',
  deep = '#182d54',
  teal = '#147982',
  mint = '#4ff7da',
  pearl = '#fffadd'
export const unit = v => {
  const r = Math.hypot(...v) || 1
  return v.map(x => x / r)
}
export const diff = (a, b) => addScaled(a, b, -1)
export const mid = (a, b, u = 0.5) => addScaled(a, diff(b, a), u)
export const up = [0, 1, 0],
  seams = [-1, 1]
