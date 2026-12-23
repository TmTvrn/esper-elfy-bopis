// Window cartons of a toy lift truck on a floor shipper beside the Skyway wall run.
import {ctx} from '../../core/scene-context.mjs'
import {N, PI} from './floor-care/kit.mjs'

export function buildCartonShipper({canvasMat, use, frame}) {
  // =======================================================================================================
  // 3. STACK SHIFT window carton (Vehicles #32, packaging idea only): charcoal carton with yellow keylines, a header with the name,
  //    a clear window onto a yellow toy lift truck and a red-strapped crate, three amber dots for the three shelf heights.
  //    Own toy forklift, no copy of the dock forklift. 0.36 x 0.46 x 0.22 m, the same carton size as the S8 run's boxed stock.
  // =======================================================================================================
  const stackHeader = () =>
    canvasMat('ssh', 384, 88, (a, cw, ch) => {
      a.fillStyle = '#1c1d23'
      a.fillRect(0, 0, cw, ch)
      a.fillStyle = '#f2c52b'
      for (let i = 0; i < 10; i++) {
        a.save()
        a.translate(i * 40 - 10, 0)
        a.transform(1, 0, -0.9, 1, 0, 0)
        a.fillRect(0, 0, 16, 10)
        a.fillRect(0, ch - 10, 16, 10)
        a.restore()
      }
      a.fillStyle = '#f2c52b'
      a.font = '900 30px sans-serif'
      a.textAlign = 'center'
      a.textBaseline = 'middle'
      a.fillText('BOLT CREW', cw / 2, 30)
      a.fillStyle = '#d3d8e0'
      a.font = '900 34px sans-serif'
      a.fillText('STACK SHIFT', cw / 2, 64)
    })
  function stackCarton(f, lx, y, lz) {
    // front face at local +x
    const x0 = lx
    // Hollow front so the wheels and cargo read through the window from an angle.
    f.b(x0 - 0.055, y + 0.23, lz, 0.11, 0.46, 0.36, N.char)
    for (const side of [-1, 1]) f.b(x0 + 0.055, y + 0.19, lz + side * 0.155, 0.11, 0.28, 0.05, N.char)
    f.b(x0 + 0.055, y + 0.03, lz, 0.11, 0.06, 0.36, N.char)
    f.b(x0 + 0.055, y + 0.39, lz, 0.11, 0.14, 0.36, N.char)
    f.b(x0 + 0.112, y + 0.4, lz, 0.004, 0.12, 0.35, '#1c1d23')
    f.plane(stackHeader(), x0 + 0.116, y + 0.395, lz, 0.33, 0.075, 0)
    // twin dark uprights with yellow keylines framing the window
    for (const s of [-1, 1]) {
      f.b(x0 + 0.112, y + 0.19, lz + s * 0.152, 0.006, 0.26, 0.034, N.steelD)
      f.b(x0 + 0.115, y + 0.19, lz + s * 0.128, 0.004, 0.26, 0.008, N.yellow)
    }
    f.b(x0 + 0.112, y + 0.325, lz, 0.004, 0.012, 0.3, N.yellow)
    f.b(x0 + 0.112, y + 0.045, lz, 0.004, 0.012, 0.3, N.yellow)
    // window onto the toy: cardboard backdrop, yellow lift truck, strapped crate
    f.b(x0 + 0.003, y + 0.19, lz, 0.006, 0.26, 0.26, '#b98c58')
    f.b(x0 + 0.06, y + 0.103, lz - 0.045, 0.06, 0.024, 0.12, N.yellow)
    f.b(x0 + 0.06, y + 0.135, lz - 0.065, 0.05, 0.04, 0.07, N.yellow)
    f.b(x0 + 0.06, y + 0.18, lz + 0.012, 0.04, 0.16, 0.014, N.steelD)
    for (const z of [-0.084, -0.008]) f.wx(x0 + 0.06, y + 0.082, lz + z, 0.022, 0.08, N.tyre)
    f.b(x0 + 0.06, y + 0.177, lz + 0.055, 0.05, 0.014, 0.08, N.steelD)
    f.b(x0 + 0.06, y + 0.215, lz + 0.06, 0.055, 0.062, 0.06, '#a8763c')
    for (const dz of [-0.018, 0.018]) f.b(x0 + 0.06, y + 0.215, lz + 0.06 + dz, 0.058, 0.064, 0.008, N.red)
    for (const k of [0, 1, 2]) f.k('seed', x0 + 0.112, y + 0.1 + k * 0.05, lz + 0.125, 0.009, 0.009, 0.006, N.amber, true)
  }
  // floor shipper beside the Playsets / Build & Rescue wall run (S8/W, x 34.55, z 42.9 to 49.1, fronts face west), at its south end
  {
    const g0 = ctx.D.levels['0']
    use('shell0')
    const f = frame(33.95, 42.1, PI, g0) // local +x points west into the room: front of the shipper
    f.b(0, 0.07, 0, 0.78, 0.12, 1.22, N.wood)
    for (const z of [-0.5, 0, 0.5]) f.b(0, 0.01, z, 0.78, 0.03, 0.14, N.woodD)
    f.b(-0.13, 0.82, 0, 0.44, 1.38, 1.14, N.steelD) // the carton mass behind the faces
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) stackCarton(f, 0.2, 0.13 + r * 0.46, (c - 1) * 0.37)
    // header board over the stack: hazard-edged card with a toy lift truck standing on top, lit amber lamp
    f.b(0.18, 2.02, 0, 0.06, 0.46, 1.22, N.char)
    f.b(0.215, 2.02, 0, 0.01, 0.4, 1.16, N.yellow)
    f.plane(stackHeader(), 0.225, 2.02, 0, 1.1, 0.26, 0)
    f.b(0, 1.55, 0, 0.68, 0.08, 1.2, N.char)
    for (const side of [-1, 1]) f.b(0.18, 1.69, side * 0.5, 0.055, 0.2, 0.055, N.steelD)
    f.b(0.04, 2.235, 0, 0.5, 0.03, 1.22, N.char)
    // the display truck on top: a toy-scale lift truck with a red-strapped crate on raised forks
    f.b(0.0, 2.34, 0.3, 0.34, 0.08, 0.26, N.yellow)
    f.b(-0.05, 2.43, 0.3, 0.2, 0.1, 0.2, N.yellow)
    f.b(0.1, 2.43, 0.3, 0.1, 0.1, 0.2, N.steelD)
    f.b(0.19, 2.45, 0.3, 0.03, 0.3, 0.2, N.steelD)
    for (const s of [-1, 1]) {
      f.wz(0.1, 2.31, 0.3 + s * 0.12, 0.06, 0.04, N.tyre)
      f.wz(-0.1, 2.31, 0.3 + s * 0.12, 0.06, 0.04, N.tyre)
    }
    f.b(0.28, 2.465, 0.3, 0.17, 0.03, 0.2, N.steelD)
    f.b(0.315, 2.55, 0.3, 0.14, 0.14, 0.18, '#a8763c')
    f.b(0.315, 2.55, 0.3, 0.145, 0.142, 0.03, N.red)
    for (const k of [0, 1, 2]) f.k('seed', 0.22, 2.21, -0.35 + k * 0.09, 0.02, 0.02, 0.012, N.amber, true)
  }
}
