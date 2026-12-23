// The marble run of the Clock Garden: the timber and plum gallery panels and the brass track with its glass marbles.
export function buildGalleryPanels(kit) {
  const {box, brassLip, TOP, TIM, PLUM, Y} = kit
  function panel(kind, a, b, c0, c1) {
    // kind 'x' (west/east face, a..b along z) or 'z' (north face, a..b along x)
    const len = b - a,
      mid = (a + b) / 2,
      h0 = c0,
      hh = c1 - c0
    if (kind === 'W') box(-35.45, Y(h0 + hh / 2), mid, 0.08, hh, len, PLUM)
    if (kind === 'N') box(mid, Y(h0 + hh / 2), 51.78, len, hh, 0.08, PLUM)
    if (kind === 'E') box(-26.26, Y(h0 + hh / 2), mid, 0.08, hh, len, PLUM)
  }
  panel('W', 43.05, 51.78, 0.05, TOP)
  panel('N', -35.41, -31.25, 0.05, TOP)
  panel('E', 42.0, 51.78, 2.15, TOP)
  // timber wainscot, brass cap rails and vertical ribs
  box(-35.41, Y(0.5), 47.42, 0.04, 0.9, 8.7, TIM)
  brassLip.rail(-35.395, 0.97, 47.42, 0.06, 0.05, 8.7)
  box(-33.33, Y(0.5), 51.76, 4.16, 0.9, 0.04, TIM)
  brassLip.rail(-33.33, 0.97, 51.74, 4.16, 0.05, 0.06)
  for (const z of [43.1, 44.6, 46.1, 47.6, 49.1, 50.6, 51.75]) box(-35.395, Y(2.66), z, 0.04, 3.4, 0.1, TIM)
  for (const x of [-35.38, -34.0, -32.6, -31.28]) box(x, Y(2.66), 51.745, 0.1, 3.4, 0.04, TIM)
  brassLip.rail(-35.39, TOP, 47.42, 0.08, 0.07, 8.75)
  brassLip.rail(-33.33, TOP, 51.77, 4.2, 0.07, 0.1)
  brassLip.rail(-26.255, TOP, 46.9, 0.09, 0.07, 9.84)
  brassLip.rail(-26.255, 2.15, 46.9, 0.1, 0.09, 9.84)
  for (const z of [42.05, 44.0, 46.0, 48.0, 50.0, 51.7]) box(-26.28, Y(3.25), z, 0.05, 2.1, 0.1, TIM)
  // floor-to-ceiling timber posts behind the east gallery panel and at its ends
  for (const z of [42.0, 49.35, 51.72]) box(-26.1, Y(2.35), z, 0.14, 4.7, 0.14, TIM)
  brassLip.rail(-26.1, 4.55, 46.9, 0.14, 0.1, 9.86)

  // ====================================================================================================================
}

export function buildMarbleTrack(kit) {
  const {box, brassLip, rod, orb, CX, CZ, WX, NZ, run, BR, TIM, Y, hot, ivory} = kit
  // The co-op track visits both automata. Return chute rises above it,
  // curls out over the aisle and feeds Phial's trumpet on the next cycle.
  run(
    [[CX - 0.317, 2.442, CZ], [-34.31, 2.52, 41.41], [-34.9, 2.67, 42.37], [WX, 2.62, 43.3], [WX, 2.26, 44.35]],
    {hang: true, spacing: 1.39},
  )
  run([[WX, 2.21, 44.84], [WX, 2.392, 45.39], [WX, 2.58, 46.22], [WX, 2.236, 46.79]])
  run([
    [WX, 2.2, 47.18],
    [-35.11, 2.89, 48.5],
    [-35.17, 3.18, 49.43],
    [-35.16, 3.67, 50.6],
    [-34.75, 3.76, 51.49],
    [-34.15, 3.83, 51.5],
    [-32.55, 4.13, 51.5],
    [-31.4, 4.2, 51.5],
  ])
  run([[-31.4, 4.2, NZ], [-30.2, 4.17, NZ], [-29.0, 4.08, NZ], [-27.8, 3.94, NZ], [-26.65, 3.74, 51.45]])
  for (const [x, h] of [[-30.25, 4.17], [-29, 4.08], [-27.75, 3.94]]) {
    rod([x, h - 0.05, NZ - 0.2], [x, h - 0.05, NZ + 0.2], 0.025, BR)
    for (const s of [-1, 1]) rod([x, h - 0.05, NZ + s * 0.19], [x, 4.602, NZ + s * 0.19], 0.016, hot)
    rod([x, 4.602, NZ - 0.201], [x, 4.602, NZ + 0.201], 0.029, BR)
  }
  box(-29.0, Y(4.592), NZ, 4.8, 0.044, 0.14, TIM)
  brassLip.rail(-29.0, 4.596, NZ, 4.8, 0.02, 0.2)
  orb([-29, 4.26, NZ], 0.141, '#e1a4ff', ivory)
  run(
    [
      [-33.55, 2.39, 40.963],
      [-32.93, 2.822, 41.95],
      [-31.84, 3.373, 43.55],
      [-30.89, 3.49, 45.56],
      [-30.45, 3.64, 47.46],
      [-31.45, 3.76, 48.86],
      [-33.15, 3.83, 49.94],
      [-34.52, 3.74, 51.45],
    ],
    {
      bank: 0.32,
      spacing: 1.68,
      hang: true,
      balls: [
        [0.134, '#1767ff', '#7afeff'],
        [0.251, '#13be6b', ivory],
        [0.368, '#8934ff', '#ffb422'],
        [0.485, '#ff4931', '#fff176'],
        [0.651, '#6b4bff', '#9dfcf0'],
        [0.8, '#18ccc8', ivory],
        [0.927, '#ff8a1d', '#fff2a8'],
      ],
    },
  )
  // Maintenance: two ceiling service hatches over the S bend, each with brass hinges, a pull ring and a folded drop ladder.
}
