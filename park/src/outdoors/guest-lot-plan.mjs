// Which stall holds which of the eight VEYR cars, and in what colors. Bay markings and cars share the colors.
import {WAYS} from './guest-car-models.mjs'

// [stall, model, colorway]
export const PLAN = [
  ['G04', 11, 'night'],
  ['G07', 10, 'night'],
  ['G10', 11, 'violet'],
  ['G13', 10, 'moss'],
  ['G19', 10, 'berry'],
  ['G22', 11, 'tide'],
  ['G25', 10, 'sun'],
  ['G28', 11, 'frost'],
]
export const BAY = Object.fromEntries(PLAN.map(([k, , way]) => [k, WAYS[way]]))
