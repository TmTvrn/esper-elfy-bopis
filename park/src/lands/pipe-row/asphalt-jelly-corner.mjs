// The Asphalt Jelly carry case and the five-pad gel course, Goo Sluice.
import {sin, cos, V} from '../../core/scene-context.mjs'
import * as T from 'three'
import {imgMat, PI} from './goo-plates.mjs'
import asphaltInsertUrl from '../../../assets/logos/asphalt-jelly-insert.png?inline'
import {randomAt} from '../../core/random.mjs'

export function buildAsphaltJellyCorner({group, env, M, sph, put, cube, G}) {
  // ======================================================================================================
  // Products #155 ASPHALT JELLY (keep the colourful product and logo; preserve the clear case lid, the asphalt-textured
  // base and the yellow clasp). #156 logo / #157 scene are references only (the logo is reused; the scene's people and
  // web furniture are not). Placed in the goo area: the open carry case on a low plinth in the 1 m pocket between the
  // S3/I and S3/E runs, and the five-pad gel "course" laid flat on the floor in front of those runs.
  // ======================================================================================================
  {
    group('goo0')
    const pads = [
      ['#9a3cff', -29.55, 27.3],
      ['#1fc8ff', -29.85, 28.4],
      ['#8cf01f', -29.55, 29.5],
      ['#ffa21a', -29.85, 30.6],
      ['#ff2d9c', -29.55, 31.7],
    ]
    const gel = new Map(
      pads.map(([c]) => [
        c,
        new T.MeshStandardMaterial({
          color: c,
          transparent: true,
          opacity: 0.86,
          roughness: 0.06,
          envMap: env,
          envMapIntensity: 0.8,
          depthWrite: false,
        }),
      ]),
    )
    pads.forEach(([c, x, z], i) => {
      const m = gel.get(c)
      M(sph, m, x, 0.028, z, 0.34, 0.03, 0.3)
      for (let k = 0; k < 5; k++) {
        const a = k * 1.2566 + i * 0.7 + 0.3,
          d = 0.27 + 0.05 * randomAt(i * 5 + k)
        M(sph, m, x + cos(a) * d, 0.026, z + sin(a) * d, 0.15 + 0.03 * randomAt(k + i), 0.026, 0.14 + 0.03 * randomAt(k * 3 + i))
      }
    })
    // violet pad: its south lip curls up into the light (peeling and rerouting)
    M(sph, gel.get('#9a3cff'), -29.55, 0.12, 26.86, 0.3, 0.025, 0.16, -0.95)
    // dashed yellow lane markers follow the S bend, seen through the gel
    for (let i = 0; i < 4; i++)
      for (let k = 0; k < 3; k++) {
        const [, x0, z0] = pads[i],
          [, x1, z1] = pads[i + 1],
          t = (k + 0.5) / 3 + 0.0
        put('box', x0 + (x1 - x0) * t, 0.06, z0 + (z1 - z0) * t, 0.06, 0.012, 0.2, '#ffd51a', 0, Math.atan2(x1 - x0, z1 - z0), 0)
      }
    // case: charcoal speckled base with five splat-shaped wells and a yellow clasp, on a low plinth
    const cx = -28.7,
      cz = 30.0
    put('box', cx, 0.27, cz, 0.5, 0.54, 1.0, 0x14202e)
    put('box', cx, 0.545, cz, 0.54, 0.02, 1.04, 0x426575)
    put('box', cx, 0.615, cz, 0.36, 0.12, 0.9, 0x3b3b44)
    for (let i = 0; i < 70; i++)
      put(
        'box',
        cx + (randomAt(i) - 0.5) * 0.34,
        0.677,
        cz + (randomAt(i + 99) - 0.5) * 0.88,
        0.014,
        0.008,
        0.014,
        i % 3 ? 0x5a5a62 : 0xb0743d,
      )
    for (let i = 0; i < 5; i++) {
      const z = cz - 0.36 + i * 0.18
      put('stone', cx, 0.676, z, 0.24, 0.022, 0.15, 0x121216)
      put('stone', cx + 0.02, 0.676, z + 0.04, 0.16, 0.022, 0.1, 0x121216)
      put('stone', cx - 0.02, 0.676, z - 0.045, 0.15, 0.022, 0.09, 0x121216)
    }
    put('box', cx - 0.18, 0.62, cz, 0.045, 0.09, 0.16, 0xffc61a) // yellow clasp (separate 3D geometry)
    put('box', cx - 0.2, 0.62, cz, 0.02, 0.05, 0.1, 0xe0a000)
    // N54 Asphalt Jelly printed insert card tucked directly behind the physical clear hinged lid
    {
      const backer = new T.MeshStandardMaterial({color: 0x1b1c22, roughness: 0.85})
      M(cube, backer, cx + 0.228, 0.805, cz, 0.012, 0.355, 0.9, 0, 0, -0.2)
      const ins = new T.Mesh(new T.PlaneGeometry(0.52, 0.34), imgMat(asphaltInsertUrl, T.DoubleSide))
      ins.position.copy(V(cx + 0.214, 0.805, cz))
      ins.rotation.order = 'ZYX'
      ins.rotation.set(0, -PI / 2, -0.2)
      G.add(ins)
    }
    // clear hinged lid, fully raised on the east edge (separate physical transparent pane & rims in front of the N54 insert)
    const lid = new T.MeshStandardMaterial({
      color: 0xdff3f8,
      transparent: true,
      opacity: 0.26,
      roughness: 0.05,
      envMap: env,
      envMapIntensity: 1.2,
      depthWrite: false,
      side: T.DoubleSide,
    })
    M(cube, lid, cx + 0.196, 0.8, cz, 0.018, 0.36, 0.92, 0, 0, -0.2)
    M(cube, lid, cx + 0.202, 0.99, cz, 0.04, 0.03, 0.94, 0, 0, -0.2) // top rim
    M(cube, lid, cx + 0.17, 0.62, cz, 0.05, 0.03, 0.94) // hinge rim
    put('box', cx + 0.232, 0.99, cz, 0.03, 0.032, 0.14, 0xffc61a, 0, 0, -0.2) // yellow clasp catch on the lid rim
    // logo header on the east wall: black asphalt-aggregate ASPHALT over five-colour gel JELLY
    const cv = document.createElement('canvas')
    cv.width = 512
    cv.height = 300
    const a = cv.getContext('2d')
    a.textAlign = 'center'
    a.textBaseline = 'middle'
    a.fillStyle = '#141418'
    a.fillRect(0, 0, 512, 300)
    a.font = 'bold 112px Impact, "Arial Black", sans-serif'
    a.lineJoin = 'round'
    a.lineWidth = 14
    a.strokeStyle = '#08080a'
    a.strokeText('ASPHALT', 256, 84, 490)
    a.fillStyle = '#3c3c42'
    a.fillText('ASPHALT', 256, 84, 490)
    a.fillStyle = '#ffc61a'
    for (const x of [92, 236, 436]) a.fillRect(x - 6, 28, 14, 110)
    a.font = 'bold 150px "Arial Rounded MT Bold", "Arial Black", sans-serif'
    'JELLY'.split('').forEach((ch, i) => {
      const c = ['#ff2d9c', '#ffa21a', '#8cf01f', '#1fc8ff', '#9a3cff'][i],
        x = 64 + i * 96
      a.lineWidth = 12
      a.strokeStyle = '#0a0a0c'
      a.strokeText(ch, x, 214)
      a.fillStyle = c
      a.fillText(ch, x, 214)
      a.fillStyle = 'rgba(255,255,255,.45)'
      a.fillRect(x - 30, 178, 36, 10)
    })
    const tex = new T.CanvasTexture(cv)
    tex.colorSpace = T.SRGBColorSpace
    tex.anisotropy = 4
    const lg = new T.Mesh(new T.PlaneGeometry(1.5, 0.88), new T.MeshBasicMaterial({map: tex}))
    lg.position.copy(V(-28.17, 2.7, 30.0))
    lg.rotation.y = -Math.PI / 2
    G.add(lg)
  }
}
