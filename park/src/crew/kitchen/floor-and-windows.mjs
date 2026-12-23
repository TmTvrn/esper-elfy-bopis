// Terrazzo floor with inlay and leaf shadows, and the tall sunlit windows with the park rail and train.
import {sin, cos} from '../../core/scene-context.mjs'
import {addScaled, mixPoints} from '../../core/points.mjs'

export function buildKitchenFloor({quad, tri, box, teal, gold, paintInto, shade, plum, room}) {
  // ======================================================================================
  // 2. HONEY TERRAZZO FLOOR, TEAL/BRASS INLAY GUIDES, SUNBEAMS & LEAF SHADOWS
  // ======================================================================================
  const floor = 0.026
  for (let i = 0; i < 13; i++) {
    const x = -52.36 + i * 0.9,
      tone = ['#ffd994', '#ffe3b0', '#fff1cf', '#f6cba0'][i % 4]
    quad([x, floor, 0.19], [x + 0.9, floor, 0.19], [x + 0.9, floor, 5.89], [x, floor, 5.89], '#d29284', '#ffc986', tone, '#eab9a0')
  }
  // Subtle restrained terrazzo flecks across the central cream walkway.
  for (let i = 0; i < 44; i++) {
    const fx = -52.0 + ((i * 2.37) % 10.2),
      fz = 2.48 + ((i * 1.61) % 1.08),
      fr = 0.025 + 0.025 * (i % 3)
    const fc = ['#e69b74', '#c47f78', '#f2b578', '#89b8a8'][i % 4]
    tri([fx - fr, floor + 0.001, fz], [fx + fr, floor + 0.001, fz - 0.018], [fx, floor + 0.001, fz + fr * 1.2], fc)
  }
  // Slim teal & brass edge inlay strips guiding the eye down the central walkway.
  for (const z of [2.37, 3.63]) {
    box(-47.48, 0.027, z, 9.71, 0.003, 0.032, teal, true)
    box(-47.48, 0.027, z + 0.028, 9.71, 0.003, 0.011, gold, true)
  }
  // Warm golden sun pools + cool dappled violet foliage shadows across the floor.
  paintInto(shade)
  for (let i = 0; i < 6; i++) {
    const x = -52.36 + i * 1.8
    // Warm apricot sunlit floor bands between window mullions.
    quad(
      [x + 0.34, 0.029, 0.22],
      [x + 1.48, 0.029, 0.22],
      [x + 3.18, 0.029, 5.72],
      [x + 2.12, 0.029, 5.72],
      '#ffe096',
      '#fff2b8',
      '#ffd68a',
      '#ffca7a',
      0.14,
    )
    // Cool violet mullion & trellis shadow bars.
    quad([x, 0.03, 0.2], [x + 0.31, 0.03, 0.2], [x + 2.08, 0.03, 5.77], [x + 1.55, 0.03, 5.77], plum, plum, plum, plum, 0.19)
    // Dappled leaf shadows dancing across the central aisle.
    for (let j = 0; j < 10; j++) {
      const h = 0.031,
        z = 0.52 + j * 0.53,
        xx = x + 0.27 * z + 0.34 * sin(i * 7 + j),
        a = 0.19 * sin(j * 4)
      quad(
        [Math.max(-52.4, xx - 0.41), h, z + a],
        [xx + 0.03, h, z - 0.14],
        [xx + 0.5, h, z - a],
        [xx + 0.22, h, z + 0.16],
        plum,
        plum,
        plum,
        plum,
        0.14,
      )
    }
  }
  // Slanting pale-apricot sunbeams pouring down from the upper-left windows.
  for (const sx of [-50.1, -47.2, -44.4]) {
    quad(
      [sx, 4.45, 0.18],
      [sx + 0.92, 4.45, 0.18],
      [sx + 1.85, 0.65, 3.25],
      [sx + 0.65, 0.65, 2.75],
      '#fff2b2',
      '#ffe69b',
      '#ffca7e',
      '#ffba70',
      0.085,
    )
  }
  paintInto(room)
}

export function buildKitchenWindows({
  quad,
  box,
  tri,
  rod,
  line,
  silk,
  gem,
  sea,
  aqua,
  cream,
  blade,
  teal,
  jade,
  lime,
  berry,
  coral,
  brass,
  gold,
  ember,
  bark,
}) {
  // ======================================================================================
  // 3. TALL SUNLIT LEFT WINDOW MULLIONS, LAVENDER SPIRES, CURVING PARK RAIL & TRAIN
  // ======================================================================================
  for (let i = 0; i < 7; i++) {
    const x = -52.29 + i * 1.53
    // Luminous cerulean-to-aquamarine sky grading down to pale apricot-rose mist.
    quad([x, 0.1, 0.022], [x + 1.53, 0.1, 0.022], [x + 1.53, 4.69, 0.022], [x, 4.69, 0.022], '#fce2e8', '#fff6c8', '#7fdcff', '#5cc2f8')
    // Slim dark plum-bronze mullions with sunlit warm-gold inner bevels + upper transom bar.
    box(x, 2.44, 0.126, 0.064, 4.74, 0.072, '#4d3145', true)
    box(x + 0.028, 2.44, 0.166, 0.014, 4.73, 0.014, '#ffc982', true)
    box(x + 0.765, 3.82, 0.126, 1.53, 0.046, 0.056, '#4d3145', true)
    box(x + 0.765, 3.8, 0.156, 1.53, 0.012, 0.012, '#ffc982', true)
    // Layered spiky faceted lavender/violet alien rock spires outside the window.
    for (let j = 0; j < 2; j++) {
      const xx = x + 0.24 + j * 0.74,
        h = 1.65 + 1.62 * (0.5 + 0.5 * sin(i * 4.3 + j * 7.9))
      const tip = [xx - 0.18, h, 0.046],
        l = [Math.max(-52.37, xx - 0.68), 0.31, 0.042],
        r = [xx + 0.66, 0.31, 0.042],
        m = [xx + 0.04, h * 0.64, 0.078]
      tri(l, tip, m, '#7c52a1', '#e4c6ff', '#9a8fe8')
      tri(m, tip, r, '#e38ec2', '#fff8f2', '#8b62a0')
      tri(l, r, m, '#6e4a96', '#7653a4', '#a870c4')
      // Secondary sunlit lavender crag shoulder.
      const sTip = [xx + 0.36, h * 0.72, 0.05],
        sM = [xx + 0.26, h * 0.44, 0.068]
      tri(m, sTip, sM, '#c892df', '#fff0ea', '#9468b4')
      tri(sM, sTip, r, '#9666b3', '#e7b4da', '#6f4d91')
    }
    // Graceful elevated curving park rail with sunlit golden deck, mint collars & plum piers.
    const arc = u => [u, 1.78 + 0.46 * cos((u + 48) * 0.65), 0.108]
    const a = arc(x),
      b = arc(x + 1.53)
    rod(a, b, 0.056, '#643278', '#ffbf7a', 0.056, 5)
    line([addScaled(a, [0, 0.095, 0]), addScaled(b, [0, 0.095, 0])], 0.018, silk)
    gem(...mixPoints(a, b, 0.5), 0.066, 0.064, 0.044, sea, aqua, cream, 5)
    rod(a, [x + 0.11, 0.26, 0.108], 0.042, '#6f4480')
    // Sunlit tropical garden leaves & pink-coral star-blossoms outside the lower sill.
    for (let j = 0; j < 4; j++) {
      const s = j % 2 ? 1 : -1
      if (i === 0 && s < 0) continue
      blade(
        [x, 0.27, 0.174],
        [x + s * (0.44 + 0.18 * j), 0.92 + 0.28 * j, 0.184],
        [0.17, 0.17 * -s, 0.01],
        [0.08, 0.41, 0],
        teal,
        j % 2 ? jade : '#8fd944',
        lime,
      )
    }
    for (let f = 0; f < 2; f++) {
      const fx = x + 0.36 + f * 0.78,
        fy = 0.58 + 0.22 * f
      gem(fx, fy, 0.155, 0.058, 0.058, 0.038, berry, '#ff8ab4', cream, 5)
      gem(fx + 0.07, fy + 0.06, 0.155, 0.038, 0.038, 0.028, coral, '#ffad84', silk, 5)
    }
  }
  // Miniature sunlit jewel-colored express train gliding along the curving park rail outside!
  {
    const tr = u => [u, 1.94 + 0.46 * cos((u + 48) * 0.65), 0.104]
    for (let c = 0; c < 2; c++) {
      const u0 = -45.32 + c * 0.54,
        u1 = u0 + 0.47
      const p0 = tr(u0),
        p1 = tr(u1)
      // Cream-and-amber articulated car body with bright turquoise passenger windows.
      quad(
        [p0[0], p0[1] - 0.05, 0.095],
        [p1[0], p1[1] - 0.05, 0.095],
        [p1[0], p1[1] + 0.18, 0.095],
        [p0[0], p0[1] + 0.18, 0.095],
        brass,
        gold,
        cream,
        silk,
      )
      quad(
        [p0[0], p0[1] + 0.18, 0.095],
        [p1[0], p1[1] + 0.18, 0.095],
        [p1[0] - 0.04, p1[1] + 0.26, 0.095],
        [p0[0] + 0.04, p0[1] + 0.26, 0.095],
        c ? ember : sea,
        c ? gold : aqua,
        cream,
        silk,
      )
      for (let w = 0; w < 3; w++) {
        const wx = u0 + 0.08 + w * 0.13,
          wy = tr(wx)[1] + 0.07
        quad(
          [wx, wy - 0.045, 0.106],
          [wx + 0.09, wy - 0.045, 0.106],
          [wx + 0.09, wy + 0.055, 0.106],
          [wx, wy + 0.055, 0.106],
          teal,
          sea,
          aqua,
          cream,
        )
      }
    }
    // Glowing golden nose lamp on the leading express car.
    gem(-45.34, tr(-45.34)[1] + 0.06, 0.106, 0.042, 0.042, 0.03, brass, gold, cream, 5)
  }
  // Rich wooden window sill with sunlit copper reveal.
  box(-46.92, 0.3, 0.12, 10.75, 0.13, 0.12, bark)
  box(-46.92, 0.37, 0.165, 10.75, 0.024, 0.032, brass, true)
}
