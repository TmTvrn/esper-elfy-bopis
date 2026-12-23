// Wheeled equipment caddy of the floor scrubbers (charcoal, yellow stripe, hose, brush and handle)
// and the taped bay it parks in.
import {N} from './floor-care-kit.mjs'

export function createScrubberCaddy({frame, svMark, svPlate, tape, pad, floorPlane, textPlate}) {
  // =======================================================================================================
  // 2. GRITVOW PLATE UNIT (Studio #89 / Vehicles #34): the wheeled SV equipment caddy. Keeps from the image: charcoal housing, the
  //    angular yellow stripe, the maker's plate, black corrugated hose, yellow brush, wheels and handle. Refined S and V on the side.
  //    1.0 x 0.55 x 0.95 m, nose forward (+x), handle at the back.
  // =======================================================================================================
  function plateUnit(x, z, a, y0, {brush = true} = {}) {
    const f = frame(x, z, a, y0)
    for (const s of [-1, 1]) {
      f.wz(-0.36, 0.1, s * 0.25, 0.1, 0.07, N.tyre)
      f.wz(-0.36, 0.1, s * 0.285, 0.05, 0.05, N.chrome) // rear wheels, chrome hubs
      f.wz(0.34, 0.06, s * 0.2, 0.06, 0.07, N.tyre)
      f.cy(0.34, 0.122, s * 0.2, 0.022, 0.055, N.steelL) // castor stem
    }
    f.b(0, 0.19, 0, 0.96, 0.1, 0.52, N.steelD) // chassis
    f.b(-0.02, 0.52, 0, 0.84, 0.56, 0.5, N.char) // housing
    f.k('half', -0.02, 0.8, 0, 0.84, 0.2, 0.5, N.charL) // rounded lid
    f.b(0.4, 0.5, 0, 0.1, 0.4, 0.46, N.charL) // nose
    f.k('seed', 0.46, 0.44, 0, 0.04, 0.035, 0.07, '#ffb23a', true) // amber running lamp
    for (const s of [-1, 1]) {
      f.k('box', -0.02, 0.66, s * 0.252, 0.78, 0.03, 0.014, N.yellow, false, -0.22) // angular yellow stripe, upper stroke
      f.b(0.12, 0.42, s * 0.252, 0.6, 0.03, 0.014, N.yellow) // and the lower run
      f.plane(svMark(), -0.08, 0.62, s * 0.262, 0.34, 0.17, s) // refined S and V
      f.plane(svPlate(), -0.02, 0.3, s * 0.262, 0.3, 0.117, s) // maker's plate
    }
    // push handle with a yellow grip, controls pod
    f.m([-0.4, 0.62, -0.2], [-0.62, 0.98, -0.2], 0.026, N.steelD)
    f.m([-0.4, 0.62, 0.2], [-0.62, 0.98, 0.2], 0.026, N.steelD)
    f.wz(-0.62, 0.98, 0, 0.026, 0.5, N.yellow)
    f.b(-0.54, 0.855, 0, 0.12, 0.07, 0.41, N.steelD)
    f.k('seed', -0.54, 0.9, 0, 0.03, 0.02, 0.03, '#6df0a0', true)
    // black corrugated hose looped on a hook at the rear flank
    f.tube([[-0.38, 0.86, 0.2], [-0.56, 0.9, 0.27], [-0.62, 0.66, 0.28], [-0.58, 0.42, 0.26], [-0.4, 0.36, 0.22]], 0.036, N.tyre)
    // brush deck: a yellow disc brush standing on edge at the front, a second spare on a hook, squeegee blade at the back
    if (brush) {
      f.wz(0.56, 0.2, 0, 0.17, 0.05, N.tyre)
      f.wz(0.56, 0.2, 0.0, 0.19, 0.04, N.yellow)
      f.wz(0.56, 0.2, 0.045, 0.06, 0.04, N.steelL)
    }
    f.wz(-0.5, 0.34, -0.24, 0.14, 0.03, N.yellow)
    f.wz(-0.5, 0.34, -0.255, 0.036, 0.04, N.steelL)
    f.b(-0.47, 0.34, -0.205, 0.11, 0.04, 0.05, N.steelD)
    f.b(-0.54, 0.2, 0, 0.15, 0.025, 0.06, N.steelD)
    f.b(-0.62, 0.2, 0.0, 0.08, 0.04, 0.5, N.steelL)
  }
  // taped bay for wheeled equipment: yellow outline, wheel-stop bar on the wall side, floor label
  function equipBay(x, z, w, d, top, label, {yaw = 0, stop = 'n'} = {}) {
    tape(x, z, w, d, top, N.yellow, 0.07)
    pad(stop === 'n' ? [x + 0.1, z + d - 0.14, w - 0.2, 0.06] : [x + 0.1, z + 0.08, w - 0.2, 0.12], top, 0.07, N.yellow)
    floorPlane(
      textPlate(label, '#221d3a', N.yellow, w * 0.43, 0.09, {font: 0.7}),
      x + w / 2,
      top + 0.012,
      z + (stop === 'n' ? 0.12 : d - 0.12),
      w * 0.43,
      0.09,
      yaw,
    )
  }
  // dock: east of the SweepVolt bay on the north wall, kept to the wall-side 0.9 m so the inbound aisle end stays clear
  return {plateUnit, equipBay}
}
