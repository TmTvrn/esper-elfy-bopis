// The waste bay: stream bins, cardboard baler, bales, tray racks and the roll-off skip.

// ======================================================================================================
// WASTE BAY. SWV holds the compactor (a plan fixture); Berth 2 in front of it carries the stream bins,
// the cardboard baler, bales on pallets, dirty-tray racks and the roll-off skip, all under the apron canopy.
// ======================================================================================================
export function buildWasteBay(e) {
  const {put, box, sign, K, TOP, slab, frame, hazard, bollard, crew, rollCage, to} = e
  to('Site')
  const zb = 87.3
  slab([-83.8, 84.95, 13.2, 0.22], TOP.B2, K.ink)
  slab([-83.8, 85.05, 13.2, 0.04], TOP.B3, '#3a7f8c', 0.02)
  // Roll-off skip on the waste berth: ribbed, hazard top edge, lit amber hooks and a bale load showing.
  {
    const f = frame(-78.6, zb, 0)
    f.B(0, 0.95, 0, 4.6, 1.5, 2.3, K.brown)
    for (let i = -2; i <= 2; i++) f.B(i * 0.9, 0.95, 0, 0.1, 1.55, 2.4, K.brownD)
    f.B(0, 0.18, 0, 4.8, 0.2, 2.4, K.ink)
    f.B(0, 1.72, 1.18, 4.6, 0.08, 0.06, K.amber)
    f.B(0, 1.72, -1.18, 4.6, 0.08, 0.06, K.amber)
    for (let i = 0; i < 3; i++) f.B(-1.2 + i * 1.2, 1.72, 0, 0.9, 0.4, 0.9, i % 2 ? '#c18a54' : '#d9a468')
    f.K('seed', 2.35, 0.9, 0, 0.2, 0.2, 0.2, K.amber, true)
    f.B(-2.35, 1.45, 0, 0.1, 0.2, 0.4, K.steelD)
    for (const x of [-1.8, 1.8]) f.K('post', x, 0.1, 1.3, 0.13, 0.15, 0.13, K.ink, false, 0, Math.PI / 2)
  }
  hazard(-84, 84.95, 0.6, 4.7, TOP.B3, K.amber, K.ink, 1)
  // Dirty trays go home on racks, not in the skip.
  for (let i = 0; i < 3; i++) rollCage(-73.6 + i * 1.0, 89.2, 0, {cls: [K.frostD, K.frost, K.frostD][i], n: 3})
  bollard(-71.2, 85.1)
  bollard(-71.2, 90)
  crew(-74.4, 86.2, 0, K.brown, {skin: 2, tool: 2})
}
