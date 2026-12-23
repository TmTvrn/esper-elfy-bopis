// Night lights of the freight dock: cool work light, warm path pools and the teal landing ring.

// ======================================================================================================
// NIGHT. Designed, not floodlit (guide section 12): cool work light on the working floors, warm pools on
// the paths between stations, a teal landing ring as the landmark, and colour accents on the cage and bays.
// ======================================================================================================
export function buildDockNightLights(e) {
  const {to, box, pool, K, H} = e
  let g = to('nightSite')
  const [PX, , PZ] = H
  // Landmark: the pad ring glows teal; beacons throw amber halos.
  pool(g, PX, 0, PZ, 10.5, '60,230,215')
  pool(g, PX, 0, PZ, 6.4, '255,200,110')
  for (let i = 0; i < 8; i++) {
    const t = (Math.PI * 2 * i) / 8 + Math.PI / 8
    pool(g, PX + 7.15 * Math.cos(t), 0.3, PZ + 7.15 * Math.sin(t), 2.2, i % 2 ? '255,184,69' : '60,230,215')
  }
  // Base: cool white under the masts on the apron; path: warm along the pallet road and quay.
  for (const [x, z] of [[-84.3, 63], [-84.3, 70], [-84.3, 78.5], [-97.5, 60.4], [-98.8, 70], [-91, 79.2], [-108, 79.3], [-104.5, 60]])
    pool(g, x, 0, z, 6.5, '225,240,255')
  for (let x = -82; x < -68; x += 4.5) pool(g, x, 0.0, 73.5, 2.0, '255,190,110')
  for (let x = -108; x < -90; x += 4.4) pool(g, x, 0, 82, 2.0, '255,190,110')
  // Accent: berth colours on the dock face, door lights, and crisp lit night bezels on berth & exterior door plates.
  for (const [z, rgb, col] of [
    [65, '255,61,133', K.mag],
    [87.3, '200,130,70', K.amber],
    [73.5, '47,196,178', K.teal],
    [80.5, '47,196,178', K.teal],
  ]) {
    pool(g, -72, 0, z, 3.6, rgb, 1.5, 1)
    for (const dz of [-1.83, 1.83]) box(-84.45, 4.25, z + dz, 0.12, 0.84, 0.05, col, 0, 0, 0, true)
    box(-84.515, 4.69, z, 0.04, 0.04, 3.72, K.cream, 0, 0, 0, true)
  }
  for (const zm of [73.5, 80.5]) {
    for (const dz of [-1.36, 1.36]) box(-71.31, 5.24, zm + dz, 0.1, 0.74, 0.05, K.cream, 0, 0, 0, true)
    box(-71.35, 5.635, zm, 0.04, 0.04, 2.78, K.cream, 0, 0, 0, true)
  }
  // Drive Up: warm pools under each canopy pair, lit bay-plate & post bezels, amber on the hold stalls.
  const dugCol = [K.teal, K.amber, K.coral, K.sky]
  for (let k = 0; k < 4; k++) {
    const y = 3.7 - (k % 2) * 0.35,
      sy = y - 0.54,
      c = dugCol[k]
    pool(g, -77.3, 0, k * 8 + 4, 5.6, ['47,196,178', '255,184,69', '255,117,131', '90,169,255'][k], 1.4, 1.4)
    for (const j of [0, 1]) {
      const zm = k * 8 + 2 + j * 4
      for (const dz of [-1.15, 1.15]) box(-82.8, sy, zm + dz, 0.12, 0.66, 0.05, c, 0, 0, 0, true)
      box(-82.86, sy + 0.35, zm, 0.04, 0.035, 2.34, K.cream, 0, 0, 0, true)
    }
  }
  for (let i = 0; i < 8; i++) {
    const zm = i * 4 + 2
    pool(g, -74, 1.2, zm, 1.3, '255,230,170')
    for (const dy of [-0.255, 0.255]) box(-74, 0.64 + dy, zm, 0.32, 0.035, 0.48, K.cream, 0, 0, 0, true)
  }
  for (let z = 10.2; z < 22; z += 3.5) pool(g, -91, 0, z, 2.0, '255,184,69')
  pool(g, -84.2, 0, 25, 5, '225,240,255')
  pool(g, -84.2, 0, 10, 5, '225,240,255')
  pool(g, -91.2, 0, 30.5, 2.5, '255,190,110')
  g = to('night0')
  // Dock interior: cool white at the pads and lane, lit night bezels on interior Door 3 & 4 plates, magenta on quarantine, lime on clean lanes.
  for (const zm of [73.5, 80.5]) {
    for (const dz of [-1.18, 1.18]) box(-64.92, 5.42, zm + dz, 0.1, 0.68, 0.05, K.cream, 0, 0, 0, true)
    box(-64.87, 5.785, zm, 0.04, 0.04, 2.42, K.cream, 0, 0, 0, true)
  }
  for (const [x, z] of [[-62, 74], [-62, 81], [-54, 65.8], [-47, 65.8], [-55.9, 74], [-49.9, 74]])
    pool(g, x, 0, z, 4.6, '225,240,255')
  pool(g, -62, 0, 67.5, 4.0, '255,61,133', 1.2, 1.1)
  for (const x of [-55.9, -52.9, -49.9, -46.9]) pool(g, x, 0, 72, 2.2, '166,224,91', 1, 2.6)
  for (const [x, z, r, c] of [
    [-61.7, 5, 5, '47,196,178'],
    [-61, 13.5, 5, '90,169,255'],
    [-61.5, 23, 4, '123,108,255'],
    [-56.5, 4.5, 2.6, '255,184,69'],
    [-56.5, 12.5, 2.6, '143,220,255'],
    [-56.5, 20.5, 2.6, '123,108,255'],
  ])
    pool(g, x, 0, z, r, c)
}
