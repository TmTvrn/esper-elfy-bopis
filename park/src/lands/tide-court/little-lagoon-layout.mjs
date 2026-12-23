// Colors, table footprint and working heights of the Little Lagoon play table (x, height, north in plan metres).
import {ctx} from '../../core/scene-context.mjs'

export const PI = Math.PI
export const F = ctx.D.levels['0'] + 0.08
// ---- palette ---------------------------------------------------------------------------------------------------------
export const PEARL = '#f2f8ee',
  JADE = '#1f7f74',
  JADE2 = '#2a9d8c',
  WATER = '#3fd4b4',
  SHALLOW = '#93edd2',
  CORAL = '#ff7f8f',
  PINK = '#ff9dbb',
  PEACH = '#ffbf8a',
  AMBER = '#ffc766',
  INDIGO = '#2b3aa0',
  GOLD = '#ffc83d',
  TEAL = '#2fc7cf',
  MINT = '#8cf0e0',
  PLUM = '#3b2a5a'
// ---- table geometry ----------------------------------------------------------------------------------------------------
export const X0 = -31.75,
  X1 = -28.8,
  CX = (X0 + X1) / 2,
  W = X1 - X0
export const SZ0 = 43.5,
  SZ1 = 44.15
export const LZ0 = 44.15,
  LZ1 = 45.1
export const HI = F + 0.85,
  LO = F + 0.6
export const WHI = F + 0.83,
  WLO = F + 0.575
export const IX = -29.95,
  IZ = 44.64
