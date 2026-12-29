// Trading-pin cart — teal wheeled cart with under-counter drawer, double-sided
// velvet display board, hinged folding shutters, raised shaped pins (star, moon,
// drop, wheel, eye), and a sagging thick striped awning with underside.

export default function build(b) {
  const TEAL = 0x1e7476;
  const TEAL_DK = 0x145256;
  const TEAL_LT = 0x349a9c;
  const PURPLE = 0x6a4496;
  const PURPLE_DK = 0x351e54;
  const VELVET = 0x2a1844;
  const CORAL = 0xe85a3c;
  const CORAL_DK = 0xb84028;
  const CREAM = 0xf8e8c0;
  const CREAM_WARM = 0xe4d2a4;
  const GOLD = 0xf2c444;
  const CYAN = 0x5cd6e8;
  const MINT = 0x5ed69c;
  const LILAC = 0xb88ce8;
  const PINK = 0xf07aa8;
  const STEEL = 0x9aa4b2;
  const STEEL_DK = 0x525a66;
  const TIRE = 0x464c56;
  const WOOD = 0x9e6838;
  const DARK = 0x161020;
  const WHITE = 0xfcfaf4;

  b.at(0, -0.04, 0, 0, () => {
    const wheelR = 0.34;

    // ── 1. Two Large Spoked Wheels (+x end) & Two Turned Support Legs (-x end) ──
    const buildWheel = (wx, wz) => {
      b.ring(wheelR - 0.036, 0.036, wx, wheelR, wz, { n: 10, m: 4, c: TIRE });
      b.ring(wheelR - 0.072, 0.018, wx, wheelR, wz, { n: 10, m: 4, c: STEEL });
      b.cyl(0.052, 0.072, wx, wheelR, wz, { rx: Math.PI / 2, n: 6, c: CORAL });
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI;
        b.box(0.020, (wheelR - 0.08) * 2, 0.016, wx, wheelR, wz, { rz: a, c: i % 2 === 0 ? CREAM : GOLD });
      }
    };
    b.cyl(0.024, 0.96, 0.48, wheelR, 0, { rx: Math.PI / 2, n: 6, c: STEEL_DK });
    buildWheel(0.48, -0.49);
    buildWheel(0.48, 0.49);

    for (const sz of [-1, 1]) {
      b.lathe([
        [0.055, 0.00], [0.055, 0.06], [0.042, 0.14], [0.052, 0.24], [0.046, 0.34],
      ], -0.60, 0, sz * 0.36, { n: 6, c: STEEL_DK });
    }

    // ── 2. Teal Cart Body, Under-Counter Drawers, Front Stars & Purple Counter ──
    b.box(1.52, 0.06, 0.88, 0, 0.35, 0, { c: CREAM });
    b.box(1.48, 0.50, 0.84, 0, 0.63, 0, { c: TEAL });
    b.box(1.50, 0.04, 0.86, 0, 0.40, 0, { c: TEAL_DK });

    // Under-counter pull-out drawer on -z front side (slightly ajar with brass pull)
    b.box(0.68, 0.14, 0.09, -0.18, 0.80, -0.44, { c: WOOD });
    b.box(0.62, 0.10, 0.02, -0.18, 0.80, -0.485, { c: TEAL_LT });
    b.box(0.14, 0.025, 0.035, -0.18, 0.80, -0.505, { c: GOLD });

    // Under-counter drawer on +z back side too
    b.box(0.68, 0.14, 0.06, 0.18, 0.80, 0.43, { c: WOOD });
    b.box(0.62, 0.10, 0.02, 0.18, 0.80, 0.46, { c: TEAL_LT });
    b.box(0.14, 0.025, 0.03, 0.18, 0.80, 0.478, { c: GOLD });

    // Three raised stars along the lower front apron (-z)
    const starPtsSmall = [];
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const r = i % 2 === 0 ? 0.09 : 0.038;
      starPtsSmall.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    [[-0.50, WHITE], [-0.14, CORAL], [0.22, WHITE]].forEach(([sx, col]) => {
      b.slab(starPtsSmall, 0.022, sx, 0.56, -0.425, { c: col });
    });

    // Beveled purple counter top
    b.chamfer(1.74, 0.085, 1.04, 0, 0.925, 0, { r: 0.02, c: PURPLE });

    // Countertop props: cream trade card on -x, purple pincushion on +x
    b.box(0.32, 0.018, 0.22, -0.54, 0.975, -0.34, { ry: 0.08, c: CREAM });
    b.box(0.24, 0.008, 0.03, -0.54, 0.986, -0.37, { ry: 0.08, c: CORAL });
    b.ball(0.10, 0.58, 1.03, -0.33, { s: [1.1, 0.82, 1.1], detail: 0, c: LILAC });
    b.box(0.014, 0.09, 0.014, 0.56, 1.11, -0.34, { rz: 0.25, c: GOLD });
    b.box(0.014, 0.09, 0.014, 0.62, 1.10, -0.31, { rz: -0.32, c: CORAL });

    // ── 3. Double-Sided Velvet Display Boards + Hinged Folding Shutters ──
    const boardW = 1.24;
    const boardH = 0.96;
    const boardY = 1.46;

    for (const sz of [-1, 1]) {
      const lean = sz * 0.08;
      b.at(0, boardY, sz * 0.14, 0, () => {
        b.box(boardW + 0.08, boardH + 0.08, 0.045, 0, 0, 0, { rx: lean, c: PURPLE_DK });
        b.box(boardW, boardH, 0.025, 0, 0, sz * 0.022, { rx: lean, c: VELVET });
        b.box(boardW + 0.06, 0.04, 0.055, 0, boardH * 0.5 + 0.02, 0, { rx: lean, c: GOLD });
      });
      for (const bx of [-0.42, 0.42]) {
        b.ball(0.045, bx, 1.99, sz * 0.13, { detail: 0, c: GOLD, glow: true });
      }
    }

    // Folding shutters hinged on the left (-x) and right (+x) edges, flared open
    const shutterW = 0.24;
    const shutterH = 0.90;
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const hingeX = sx * (boardW * 0.5 + 0.04);
        const hingeZ = sz * 0.15;
        const openAngle = sx * sz * -0.62;
        b.at(hingeX, boardY, hingeZ, openAngle, () => {
          b.box(shutterW, shutterH, 0.032, sx * (shutterW * 0.5), 0, 0, { c: WOOD });
          b.box(shutterW - 0.06, shutterH - 0.10, 0.038, sx * (shutterW * 0.5), 0, 0, { c: TEAL });
          b.box(shutterW - 0.07, 0.035, 0.046, sx * (shutterW * 0.5), 0.14, 0, { c: TEAL_LT });
          b.box(shutterW - 0.07, 0.035, 0.046, sx * (shutterW * 0.5), -0.14, 0, { c: TEAL_LT });
          b.box(0.04, 0.08, 0.045, 0, 0, 0, { c: GOLD });
        });
      }
    }

    // ── 4. Raised Shaped Trading Pins on Both Boards: star, moon, drop, wheel, eye ──
    const starPts = [];
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const r = i % 2 === 0 ? 0.078 : 0.035;
      starPts.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    const moonPts = [
      [0.040, 0.070], [-0.030, 0.052], [-0.062, 0.00], [-0.030, -0.052],
      [0.040, -0.070], [-0.008, 0.00],
    ];
    const dropPts = [
      [0, 0.078], [0.052, -0.010], [0.036, -0.060], [0, -0.074], [-0.036, -0.060], [-0.052, -0.010],
    ];
    const eyePts = [
      [-0.082, 0], [-0.036, 0.048], [0.036, 0.048], [0.082, 0], [0.036, -0.048], [-0.036, -0.048],
    ];

    const drawPin = (kind, x, y, z, col, zSign) => {
      const pz = z + zSign * 0.018;
      if (kind === 'star') {
        b.slab(starPts, 0.026, x, y, pz, { c: col });
      } else if (kind === 'moon') {
        b.slab(moonPts, 0.026, x, y, pz, { c: col });
      } else if (kind === 'drop') {
        b.slab(dropPts, 0.026, x, y, pz, { c: col });
      } else if (kind === 'wheel') {
        b.ring(0.056, 0.014, x, y, pz, { n: 6, m: 3, c: col });
        b.box(0.105, 0.016, 0.018, x, y, pz, { c: WHITE });
        b.box(0.016, 0.105, 0.018, x, y, pz, { c: WHITE });
      } else if (kind === 'eye') {
        b.slab(eyePts, 0.024, x, y, pz, { c: WHITE });
        b.box(0.048, 0.048, 0.030, x, y, pz + zSign * 0.004, { c: col });
        b.box(0.024, 0.024, 0.034, x, y, pz + zSign * 0.008, { c: DARK });
      }
    };

    // 3 rows x 4 columns = 12 bold raised pins per side showcasing all 5 shapes
    const pinRows = [
      [['star', GOLD], ['moon', CREAM], ['drop', CYAN], ['wheel', CORAL]],
      [['eye', MINT], ['star', PINK], ['wheel', GOLD], ['moon', LILAC]],
      [['drop', GOLD], ['eye', CORAL], ['star', CREAM], ['wheel', CYAN]],
    ];
    for (const sz of [-1, 1]) {
      pinRows.forEach((row, r) => {
        const py = 1.72 - r * 0.25;
        const pz = sz * (0.175 + (1.46 - py) * 0.08);
        row.forEach(([kind, col], c) => {
          const px = -0.42 + c * 0.28;
          drawPin(kind, px, py, pz, col, sz);
        });
      });
    }

    // ── 5. Side Support Posts & Sagging Striped Awning with Thickness & Underside ──
    const postX = 0.80;
    for (const sx of [-1, 1]) {
      b.cyl(0.028, 1.74, sx * postX, 1.80, 0, { n: 6, c: STEEL });
      b.ball(0.042, sx * postX, 2.68, 0, { detail: 0, c: GOLD });
    }

    const roofHalfW = 1.04;
    const eaveZ = 0.74;
    const eaveY = 2.22;
    const ridgeY = 2.68;
    const thick = 0.036;

    const roofPt = (x, s, sideZ) => {
      const spanT = Math.min(1, Math.abs(x) / postX);
      const sagX = 0.065 * (1 - spanT * spanT);
      const sagSlope = 0.040 * Math.sin(s * Math.PI);
      const y = ridgeY + (eaveY - ridgeY) * s - sagX * (0.4 + 0.6 * s) - sagSlope;
      const z = sideZ * eaveZ * s;
      return [x, y, z];
    };

    const stripeCount = 8;
    const stripeW = (roofHalfW * 2) / stripeCount;
    const sSteps = 3;

    for (let i = 0; i < stripeCount; i++) {
      const x0 = -roofHalfW + i * stripeW;
      const x1 = x0 + stripeW;
      const isCoral = i % 2 === 0;
      const topCol = isCoral ? CORAL : CREAM;
      const underCol = isCoral ? CORAL_DK : CREAM_WARM;

      for (const sideZ of [-1, 1]) {
        for (let j = 0; j < sSteps; j++) {
          const s0 = j / sSteps;
          const s1 = (j + 1) / sSteps;
          const p00 = roofPt(x0, s0, sideZ);
          const p10 = roofPt(x1, s0, sideZ);
          const p11 = roofPt(x1, s1, sideZ);
          const p01 = roofPt(x0, s1, sideZ);

          const u00 = [p00[0], p00[1] - thick, p00[2]];
          const u10 = [p10[0], p10[1] - thick, p10[2]];
          const u11 = [p11[0], p11[1] - thick, p11[2]];
          const u01 = [p01[0], p01[1] - thick, p01[2]];

          if (sideZ === -1) {
            b.tri(p00, p01, p11, { c: topCol });
            b.tri(p00, p11, p10, { c: topCol });
            b.tri(u00, u11, u01, { c: underCol });
            b.tri(u00, u10, u11, { c: underCol });
          } else {
            b.tri(p00, p11, p01, { c: topCol });
            b.tri(p00, p10, p11, { c: topCol });
            b.tri(u00, u01, u11, { c: underCol });
            b.tri(u00, u11, u10, { c: underCol });
          }

          if (i === 0) {
            if (sideZ === -1) {
              b.tri(p00, u00, u01, { c: topCol });
              b.tri(p00, u01, p01, { c: topCol });
            } else {
              b.tri(p00, u01, u00, { c: topCol });
              b.tri(p00, p01, u01, { c: topCol });
            }
          }
          if (i === stripeCount - 1) {
            if (sideZ === -1) {
              b.tri(p10, u11, u10, { c: topCol });
              b.tri(p10, p11, u11, { c: topCol });
            } else {
              b.tri(p10, u10, u11, { c: topCol });
              b.tri(p10, u11, p11, { c: topCol });
            }
          }
        }

        const xc = (x0 + x1) * 0.5;
        const eaveP = roofPt(xc, 1, sideZ);
        const valH = 0.21;
        const hw = stripeW * 0.49;
        b.slab([[-hw, 0], [hw, 0], [0, -valH]], 0.028, xc, eaveP[1] - 0.012, eaveP[2] - sideZ * 0.014, { c: topCol });
      }
    }

    b.box(roofHalfW * 1.9, 0.04, 0.04, 0, ridgeY - 0.05, 0, { c: STEEL });
  });
}
