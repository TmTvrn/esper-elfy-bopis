// Loot wagon — curved-bed midway prize wagon with bent pull handle, leaf-spring
// axle seats, varied parcel shapes, a thick diamond kite, and an alien plush with a fan crest.

export default function build(b) {
  const RED = 0xd94b3d;
  const RED_DK = 0xa83228;
  const RED_LT = 0xec6a56;
  const RIM_CREAM = 0xe8e4dc;
  const TIRE = 0x4b515c;
  const STEEL = 0x9aa4b2;
  const STEEL_DK = 0x5c6472;
  const TEAL = 0x2a8884;
  const TEAL_LT = 0x4ec4b2;
  const MINT = 0x6ce0c6;
  const PURPLE = 0x6e4aa0;
  const LILAC = 0xb496dc;
  const YELLOW = 0xf2c844;
  const CREAM = 0xf5ecd6;
  const TAN = 0xd6ba8a;
  const PINK = 0xe87ea8;
  const PINK_DK = 0xc45684;
  const DARK = 0x1a1420;
  const WHITE = 0xfaf8f2;

  b.at(0, -0.03, 0, 0, () => {
    const WX = 0.22;
    const wheelR = 0.24;
    const axleY = wheelR;

    // ── 1. Four Spoked Wheels & Axles ──
    const buildWheel = (wx, wz) => {
      b.ring(wheelR - 0.032, 0.032, wx, axleY, wz, { n: 10, m: 4, c: TIRE });
      b.ring(wheelR - 0.064, 0.015, wx, axleY, wz, { n: 10, m: 4, c: STEEL });
      b.cyl(0.045, 0.068, wx, axleY, wz, { rx: Math.PI / 2, n: 6, c: YELLOW });
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI;
        b.box(0.018, (wheelR - 0.075) * 2, 0.014, wx, axleY, wz, { rz: a, c: i % 2 === 0 ? RED_LT : CREAM });
      }
    };

    for (const ax of [WX - 0.44, WX + 0.44]) {
      b.cyl(0.022, 0.84, ax, axleY, 0, { rx: Math.PI / 2, n: 6, c: STEEL_DK });
      for (const sz of [-1, 1]) {
        buildWheel(ax, sz * 0.41);
      }
    }

    // ── 2. Curved Leaf-Spring Seats & Bolsters between Axles and Bed ──
    for (const sz of [-1, 1]) {
      const spZ = sz * 0.28;
      b.bar([
        [WX - 0.46, axleY + 0.02, spZ],
        [WX - 0.22, axleY + 0.14, spZ],
        [WX, axleY + 0.17, spZ],
        [WX + 0.22, axleY + 0.14, spZ],
        [WX + 0.46, axleY + 0.02, spZ],
      ], 0.020, { n: 4, seg: 6, c: STEEL_DK });
      for (const ax of [WX - 0.44, WX + 0.44]) {
        b.box(0.055, 0.065, 0.055, ax, axleY + 0.035, spZ, { c: STEEL });
      }
      b.box(0.14, 0.07, 0.07, WX, axleY + 0.185, spZ, { c: RED_DK });
    }
    b.box(0.12, 0.05, 0.64, WX - 0.34, 0.42, 0, { c: STEEL_DK });
    b.box(0.12, 0.05, 0.64, WX + 0.34, 0.42, 0, { c: STEEL_DK });

    // ── 3. Curved Wagon Bed with Rolled Cream Rim ──
    const bedLen = 1.46;
    const bedD = 0.78;
    b.chamfer(bedLen - 0.12, 0.12, bedD - 0.10, WX, 0.49, 0, { r: 0.05, c: RED_DK });
    b.chamfer(bedLen, 0.24, bedD, WX, 0.63, 0, { r: 0.06, c: RED });
    for (const sz of [-1, 1]) {
      b.box(bedLen - 0.16, 0.035, 0.025, WX, 0.63, sz * (bedD * 0.5 + 0.005), { c: RED_LT });
    }
    const lipY = 0.765;
    b.chamfer(bedLen + 0.08, 0.055, bedD + 0.08, WX, lipY, 0, { r: 0.022, c: RIM_CREAM });
    b.box(bedLen - 0.08, 0.025, bedD - 0.08, WX, lipY + 0.022, 0, { c: RED_DK });

    // ── 4. Bent Pull Handle (-x end, solidly attached to bed underside & front bolster) ──
    b.box(0.16, 0.11, 0.22, WX - 0.54, 0.405, 0, { c: STEEL_DK });
    b.box(0.24, 0.05, 0.16, WX - 0.44, 0.42, 0, { c: STEEL_DK });
    b.bar([
      [WX - 0.54, 0.38, 0],
      [WX - 0.86, 0.38, 0],
      [WX - 1.06, 0.47, 0],
      [WX - 1.18, 0.70, 0],
      [WX - 1.28, 0.94, 0],
    ], 0.022, { n: 5, seg: 8, c: STEEL });
    b.cyl(0.028, 0.25, WX - 1.28, 0.95, 0, { rx: Math.PI / 2, n: 6, c: DARK });

    // ── 5. Varied Parcels & Gifts Packed in the Bed (y base = 0.79) ──
    const by = 0.79;

    // (A) Wide teal rectangular parcel on -x side
    b.box(0.46, 0.36, 0.48, WX - 0.40, by + 0.18, 0.02, { c: TEAL });
    b.box(0.475, 0.37, 0.075, WX - 0.40, by + 0.18, 0.02, { c: CREAM });
    b.box(0.075, 0.37, 0.495, WX - 0.40, by + 0.18, 0.02, { c: CREAM });

    // (B) Round coral-red hatbox parcel stacked on top of teal box
    b.cyl(0.18, 0.24, WX - 0.40, by + 0.48, 0.02, { n: 8, c: RED_LT });
    b.cyl(0.195, 0.055, WX - 0.40, by + 0.585, 0.02, { n: 8, c: RED });
    b.box(0.39, 0.25, 0.045, WX - 0.40, by + 0.485, 0.02, { c: CREAM });
    b.box(0.045, 0.25, 0.39, WX - 0.40, by + 0.485, 0.02, { c: CREAM });
    b.box(0.11, 0.045, 0.045, WX - 0.45, by + 0.635, 0.02, { rz: 0.35, c: YELLOW });
    b.box(0.11, 0.045, 0.045, WX - 0.35, by + 0.635, 0.02, { rz: -0.35, c: YELLOW });

    // (C) Tall purple parcel in middle
    b.box(0.40, 0.52, 0.46, WX + 0.06, by + 0.26, -0.02, { c: PURPLE });
    b.box(0.415, 0.53, 0.08, WX + 0.06, by + 0.26, -0.02, { c: LILAC });
    b.box(0.08, 0.53, 0.475, WX + 0.06, by + 0.26, -0.02, { c: LILAC });

    // (D) Cream square parcel tilted slightly on top of purple box
    b.at(WX + 0.05, by + 0.64, -0.04, 0.14, () => {
      b.box(0.30, 0.24, 0.30, 0, 0, 0, { c: CREAM });
      b.box(0.312, 0.25, 0.055, 0, 0, 0, { c: YELLOW });
      b.box(0.055, 0.25, 0.312, 0, 0, 0, { c: YELLOW });
    });

    // (E) Rolled poster / scroll tube leaning up behind purple parcel
    b.cyl(0.052, 0.96, WX - 0.06, by + 0.47, 0.24, { rz: -0.14, rx: 0.08, n: 6, c: TAN });
    b.cyl(0.056, 0.06, WX - 0.06, by + 0.47, 0.24, { rz: -0.14, rx: 0.08, n: 6, c: RED });

    // (F) Yellow chamfered gift box on +x end
    b.chamfer(0.34, 0.32, 0.36, WX + 0.46, by + 0.16, 0.04, { r: 0.03, c: YELLOW });
    b.box(0.355, 0.33, 0.06, WX + 0.46, by + 0.16, 0.04, { c: WHITE });
    b.box(0.06, 0.33, 0.375, WX + 0.46, by + 0.16, 0.04, { c: WHITE });

    // ── 6. Alien Plush with Pleated Fan Crest (perched on yellow parcel, +x end) ──
    const px = WX + 0.46;
    const py = by + 0.32;
    const pz = 0.04;

    // Plump pear-shaped body + belly patch + tucked feet + flipper arms + tail nub
    b.ball(0.165, px, py + 0.15, pz, { s: [0.95, 1.05, 0.92], detail: 1, c: PINK });
    b.ball(0.095, px, py + 0.14, pz - 0.09, { s: [0.95, 0.9, 0.55], detail: 0, c: CREAM });
    b.ball(0.055, px - 0.075, py + 0.04, pz - 0.09, { s: [0.9, 0.65, 1.3], detail: 0, c: PINK_DK });
    b.ball(0.055, px + 0.075, py + 0.04, pz - 0.09, { s: [0.9, 0.65, 1.3], detail: 0, c: PINK_DK });
    b.ball(0.055, px - 0.16, py + 0.18, pz - 0.02, { s: [1.3, 0.65, 0.75], rz: -0.45, detail: 0, c: PINK });
    b.ball(0.055, px + 0.16, py + 0.18, pz - 0.02, { s: [1.3, 0.65, 0.75], rz: 0.45, detail: 0, c: PINK });
    b.ball(0.05, px, py + 0.10, pz + 0.15, { s: [0.8, 0.8, 1.2], detail: 0, c: PINK_DK });

    // Wide almond alien head
    const hy = py + 0.39;
    b.ball(0.15, px, hy, pz, { s: [1.14, 0.92, 0.94], detail: 1, c: PINK });

    // Bold sculpted pleated fan crest arching across the crown (unmistakably alien)
    const fanPts = [
      [-0.15, 0.00],
      [-0.26, 0.13],
      [-0.16, 0.24],
      [-0.07, 0.20],
      [0.00, 0.29],
      [0.07, 0.20],
      [0.16, 0.24],
      [0.26, 0.13],
      [0.15, 0.00],
    ];
    b.slab(fanPts, 0.036, px, hy + 0.09, pz, { rx: -0.18, c: MINT });
    for (let r = -2; r <= 2; r++) {
      const ang = r * 0.44;
      const len = r === 0 ? 0.26 : Math.abs(r) === 1 ? 0.23 : 0.19;
      b.box(0.022, len, 0.048, px + Math.sin(ang) * (len * 0.55), hy + 0.08 + Math.cos(ang) * (len * 0.55), pz - 0.01, {
        rz: -ang, c: r % 2 === 0 ? YELLOW : TEAL,
      });
    }

    // Expressive alien face (facing -z): wide-set eyes, highlights, cheeks, forehead gem, smile
    for (const ex of [-0.072, 0.072]) {
      b.box(0.056, 0.068, 0.030, px + ex, hy + 0.005, pz - 0.130, { c: DARK });
      b.box(0.018, 0.018, 0.014, px + ex - 0.012, hy + 0.020, pz - 0.144, { c: WHITE });
      b.box(0.054, 0.034, 0.020, px + ex * 1.48, hy - 0.045, pz - 0.114, { c: RED_LT });
    }
    b.box(0.028, 0.028, 0.018, px, hy + 0.068, pz - 0.134, { rz: Math.PI / 4, c: YELLOW });
    b.box(0.044, 0.015, 0.015, px, hy - 0.048, pz - 0.138, { c: DARK });

    // ── 7. Thick Diamond Kite on Slender Pole with Tail Bows (-x side) ──
    const kx = WX - 0.56;
    const kz = -0.22;
    b.cyl(0.012, 1.80, kx, by + 0.90, kz, { n: 5, c: TAN });

    const ky = 2.22;
    const kitePts = [
      [0, 0.45],
      [0.26, 0.06],
      [0, -0.34],
      [-0.26, 0.06],
    ];
    b.slab(kitePts, 0.028, kx, ky, kz, { ry: 0.22, c: TEAL_LT });
    b.box(0.02, 0.75, 0.038, kx, ky + 0.05, kz, { ry: 0.22, c: CREAM });
    b.box(0.49, 0.02, 0.038, kx, ky + 0.06, kz, { ry: 0.22, c: CREAM });

    const bowCols = [RED, YELLOW, CREAM];
    bowCols.forEach((col, i) => {
      const bowY = 1.66 - i * 0.17;
      const bowX = kx + (i % 2 === 0 ? 0.025 : -0.025);
      b.slab([[0, 0.065], [0.055, 0], [0, -0.065], [-0.055, 0]], 0.02, bowX, bowY, kz, {
        ry: 0.35 + i * 0.2, c: col,
      });
    });
  });
}
