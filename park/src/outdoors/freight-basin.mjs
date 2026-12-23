// The Freight Basin: a working harbour tucked under the ridge (x -150..-114, z 80..112) where the Tanglefin lands on water.
// From the freight road: stone and timber quay, planted banks and the breakwater ridge, with coral and amber lamps, buoys and a
// lighthouse as the one accent. Coordinates are plan metres: x east, height, north.
import {ctx} from '../core/scene-context.mjs'
import {X1, Z1, QY, CORAL, MINT, AMB, CREAM, put, tube, startBasin, openBatches, closeBatches} from './freight-basin-kit.mjs'
import {water} from './freight-basin-water.mjs'
import {bank} from './freight-basin-banks.mjs'
import {buoy, skiff} from './freight-basin-boats.mjs'
import {breakwater} from './freight-basin-breakwater.mjs'
import {office} from './freight-basin-office.mjs'
import {rope} from './freight-basin-fittings.mjs'
import {quay} from './freight-basin-quay.mjs'
import {boarding, freight} from './freight-basin-cargo.mjs'
import {life} from './freight-basin-life.mjs'
import {night} from './freight-basin-night.mjs'

function props() {
  for (const [x, z, c] of [[-148, 84.15, CORAL], [-147.8, 108.6, MINT], [-116, 106.6, CORAL], [-116.2, 85.4, MINT]])
    buoy(x, z, c)
  // channel gates: port and starboard pairs, then a far pair beyond the arch
  for (const [x1, x2, z] of [[-123.5, -118.5, 117], [-123.7, -117.6, 131]]) {
    buoy(x1, z, CORAL)
    buoy(x2, z, MINT)
  }
  // pod skiffs: one off the slipway, two moored cleanly alongside the west and east pontoon boarding edges
  skiff(-147, 86.4, 0.35, MINT)
  skiff(-142.65, 84.4, 1.48, CORAL)
  tube([[-141.1, 0.21, 84.4], [-141.8, 0.08, 85.3], [-142.48, 0.12, 86.29]], 0.025, CREAM, false, true)
  skiff(-119.2, 83.6, 1.5, '#9a8bd0')
  tube([[-120.9, 0.21, 84.4], [-120.0, 0.09, 84.95], [-119.07, 0.12, 85.5]], 0.025, CREAM, false, true)
  // a few story props: net floats stacked beside the office, a coil of line and a cart of empty totes
  for (let i = 0; i < 6; i++)
    put('round', X1 + 0.5 + (i % 3) * 0.75, QY + 0.38 + (i > 2) * 0.6, Z1 - 1.9 + (i % 2) * 0.1, 0.4, 0.38, 0.4, [CORAL, MINT, AMB][i % 3])
  rope(X1 + 0.8, Z1 - 5.2, 0.5)
}

export function buildFreightBasin() {
  startBasin()
  ctx.group('Basin')
  openBatches()
  water()
  quay()
  boarding()
  freight()
  bank()
  breakwater()
  office()
  props()
  life()
  closeBatches()
  night()
}
