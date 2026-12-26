// Moon Hoops stall — double-sided midway game booth with sagging striped awning,
// carved corner posts, three moon faces with real open mouths & rims, varied toy prizes,
// and worn-front wooden counters.

export default function build(b) {
  const PINK = 0xe84a8a;
  const PINK_LT = 0xf279aa;
  const PINK_DK = 0xb83068;
  const CREAM = 0xfff0c8;
  const CREAM_WARM = 0xf0ddb0;
  const PLUM = 0x3b1846;
  const PLUM_MID = 0x542264;
  const PLUM_DK = 0x220c2a;
  const WOOD = 0xb8763e;
  const WOOD_WORN = 0xd49a62;
  const WOOD_DK = 0x7c4a22;
  const POST_PINK = 0xd888aa;
  const POST_GOLD = 0xe8b848;
  const CYAN = 0x6cd8f0;
  const YELLOW = 0xf7d858;
  const MINT = 0x62d49a;
  const ORANGE = 0xf28444;
  const LILAC = 0xb484e8;
  const DARK_HOLE = 0x100816;
  const WHITE = 0xfaf4e8;

  const W = 5.44;
  const HALF_W = W / 2; // 2.72
  const POST_Z = 1.16;

  // ── 1. Four carved corner posts (turned lathe with plinth, collars, beaded shaft, capital) ──
  const postProfile = [
    [0.095, 0.00], [0.095, 0.11], [0.056, 0.22],
    [0.054, 0.96], [0.072, 1.02], [0.050, 1.08],
    [0.048, 1.76], [0.068, 1.82], [0.048, 1.88],
    [0.052, 2.40], [0.084, 2.52], [0.0, 2.58],
  ];
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const px = sx * HALF_W;
      const pz = sz * POST_Z;
      b.lathe(postProfile, px, 0, pz, { n: 8, c: POST_PINK });
      b.cyl(0.074, 0.045, px, 1.02, pz, { n: 8, c: POST_GOLD });
      b.cyl(0.086, 0.045, px, 2.49, pz, { n: 8, c: POST_GOLD });
    }
  }

  // ── 2. Front (-z) and Back (+z) Counters with worn fronts ──
  const buildCounter = (zSign) => {
    const cz = zSign * 0.96;
    const faceZ = zSign * 1.18;

    // Dark recessed kickplate at floor
    b.box(W - 0.14, 0.08, 0.46, 0, 0.04, cz - zSign * 0.02, { c: PLUM_DK });
    // Main counter carcass
    b.box(W - 0.12, 0.80, 0.44, 0, 0.48, cz, { c: PINK_DK });

    // Vertical striped front apron slats (alternating pink, cream, plum) with depth relief
    const slatCount = 15;
    const slatW = (W - 0.18) / slatCount;
    const stripeColors = [PINK, CREAM, PLUM];
    for (let i = 0; i < slatCount; i++) {
      const x = -(W - 0.18) / 2 + (i + 0.5) * slatW;
      const col = stripeColors[i % 3];
      const depth = i % 3 === 1 ? 0.032 : 0.022;
      b.box(slatW - 0.016, 0.72, depth, x, 0.48, faceZ + zSign * (depth * 0.5), { c: col });
    }

    // Horizontal trim rails above & below apron
    b.box(W - 0.10, 0.05, 0.06, 0, 0.10, faceZ + zSign * 0.02, { c: PLUM });
    b.box(W - 0.10, 0.05, 0.06, 0, 0.86, faceZ + zSign * 0.02, { c: WOOD_DK });

    // Beveled wooden counter top with worn front rub-strips
    b.chamfer(W + 0.06, 0.085, 0.60, 0, 0.925, cz + zSign * 0.06, { r: 0.02, c: WOOD });
    b.box(1.55, 0.016, 0.14, -1.45, 0.965, faceZ + zSign * 0.04, { c: WOOD_WORN });
    b.box(1.85, 0.016, 0.15, 0.15, 0.965, faceZ + zSign * 0.04, { c: WOOD_WORN });
    b.box(1.25, 0.016, 0.13, 1.75, 0.965, faceZ + zSign * 0.04, { c: WOOD_WORN });
    b.box(W - 0.04, 0.024, 0.024, 0, 0.905, faceZ + zSign * 0.13, { c: WOOD_DK });
  };
  buildCounter(-1);
  buildCounter(1);

  // ── 3. Central Starry Divider Wall ──
  b.box(W - 0.14, 1.74, 0.09, 0, 1.76, 0, { c: PLUM });
  b.box(W - 0.06, 0.09, 0.13, 0, 2.62, 0, { c: PLUM_DK });
  b.box(W - 0.06, 0.09, 0.13, 0, 0.92, 0, { c: PLUM_DK });
  const stars = [
    [-2.2, 2.34], [-1.0, 2.30], [0.55, 2.38], [1.9, 2.40],
    [-2.35, 1.32], [-0.82, 1.24], [0.82, 1.26], [2.30, 1.34],
  ];
  for (const [sx, sy] of stars) {
    for (const sz of [-0.052, 0.052]) {
      b.box(0.045, 0.045, 0.012, sx, sy, sz, { rz: Math.PI / 4, c: CREAM });
    }
  }

  // ── 4. Three Moon Faces on +z side with REAL open mouths and raised rims ──
  const buildMoonFace = (cx, faceCol, cheekCol) => {
    const cy = 1.58;
    const zBase = 0.048;
    const outerR = 0.44;
    const mouthY = cy - 0.11;
    const mouthR = 0.15;
    const segs = 12;

    // Outer thick rim ring
    b.ring(outerR, 0.040, cx, cy, zBase + 0.036, { n: 12, m: 5, c: CREAM });
    // Dark recessed mouth pocket behind the hole
    b.cyl(mouthR + 0.02, 0.055, cx, mouthY, zBase + 0.01, { rx: Math.PI / 2, n: 10, c: DARK_HOLE });

    // Face plate as an annulus connecting mouth opening to outer rim — genuine open hole!
    const zFront = zBase + 0.048;
    const zBack = zBase + 0.008;
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2;
      const a1 = ((i + 1) / segs) * Math.PI * 2;

      const ox0 = cx + Math.cos(a0) * (outerR - 0.01);
      const oy0 = cy + Math.sin(a0) * (outerR - 0.01);
      const ox1 = cx + Math.cos(a1) * (outerR - 0.01);
      const oy1 = cy + Math.sin(a1) * (outerR - 0.01);

      const ix0 = cx + Math.cos(a0) * mouthR;
      const iy0 = mouthY + Math.sin(a0) * mouthR;
      const ix1 = cx + Math.cos(a1) * mouthR;
      const iy1 = mouthY + Math.sin(a1) * mouthR;

      b.tri([ix0, iy0, zFront], [ox1, oy1, zFront], [ox0, oy0, zFront], { c: faceCol });
      b.tri([ix0, iy0, zFront], [ix1, iy1, zFront], [ox1, oy1, zFront], { c: faceCol });

      b.tri([ix0, iy0, zBack], [ix1, iy1, zFront], [ix0, iy0, zFront], { c: PLUM_DK });
      b.tri([ix0, iy0, zBack], [ix1, iy1, zBack], [ix1, iy1, zFront], { c: PLUM_DK });
    }

    // Raised lip rim around the open mouth
    b.ring(mouthR + 0.01, 0.022, cx, mouthY, zFront + 0.008, { n: 12, m: 4, c: PINK_DK });

    // Expressive eyes + white highlight + rosy cheeks + tiny nose button
    for (const ex of [-0.145, 0.145]) {
      b.cyl(0.042, 0.026, cx + ex, cy + 0.15, zFront + 0.012, { rx: Math.PI / 2, n: 6, c: DARK_HOLE });
      b.box(0.022, 0.022, 0.014, cx + ex - 0.012, cy + 0.165, zFront + 0.026, { c: WHITE });
      b.cyl(0.052, 0.018, cx + ex * 1.65, cy + 0.02, zFront + 0.008, { rx: Math.PI / 2, n: 6, c: cheekCol });
    }
    b.box(0.042, 0.032, 0.026, cx, cy + 0.075, zFront + 0.015, { c: CREAM });
  };

  buildMoonFace(-1.55, PINK_LT, PINK);
  buildMoonFace(0.0, CYAN, PINK_LT);
  buildMoonFace(1.55, YELLOW, ORANGE);

  // Bowl of colorful toss balls on +z counter (left side in back view = +x)
  b.lathe([
    [0.0, 0.0], [0.13, 0.0], [0.22, 0.08], [0.25, 0.19], [0.22, 0.21], [0.19, 0.17], [0.12, 0.04], [0.0, 0.04],
  ], 2.05, 0.968, 1.02, { n: 8, c: PLUM_MID });
  const ballCols = [YELLOW, PINK, CYAN, MINT, ORANGE];
  const ballOffsets = [
    [-0.08, 0.15, -0.04], [0.07, 0.16, -0.05], [0.0, 0.15, 0.07],
    [-0.04, 0.23, 0.02], [0.05, 0.24, 0.02],
  ];
  ballOffsets.forEach(([bx, by, bz], idx) => {
    b.ball(0.062, 2.05 + bx, 0.968 + by, 1.02 + bz, { detail: 0, c: ballCols[idx % ballCols.length] });
  });

  // ── 5. Prize Risers & Varied Small Toy Prizes on -z side ──
  b.box(4.65, 0.16, 0.44, 0, 1.04, -0.26, { c: PLUM_DK });
  b.box(4.45, 0.16, 0.24, 0, 1.20, -0.16, { c: PLUM_MID });

  const alienPlush = (x, y, z, bodyCol, crestCol) => {
    b.ball(0.09, x, y + 0.085, z, { s: [1.0, 1.15, 0.85], detail: 0, c: bodyCol });
    b.ball(0.076, x, y + 0.22, z, { s: [1.1, 0.95, 0.9], detail: 0, c: bodyCol });
    b.slab([[-0.075, 0], [0.075, 0], [0.09, 0.095], [0, 0.125], [-0.09, 0.095]], 0.025, x, y + 0.28, z, { c: crestCol });
    b.box(0.024, 0.024, 0.016, x - 0.028, y + 0.23, z - 0.065, { c: DARK_HOLE });
    b.box(0.024, 0.024, 0.016, x + 0.028, y + 0.23, z - 0.065, { c: DARK_HOLE });
  };

  const miniRocket = (x, y, z, hullCol, finCol) => {
    b.lathe([[0.068, 0], [0.078, 0.12], [0.066, 0.26], [0.030, 0.36], [0, 0.42]], x, y, z, { n: 6, c: hullCol });
    for (let f = 0; f < 3; f++) {
      const a = (f / 3) * Math.PI * 2;
      b.box(0.022, 0.12, 0.075, x + Math.sin(a) * 0.072, y + 0.06, z + Math.cos(a) * 0.072, { ry: a, c: finCol });
    }
    b.box(0.048, 0.048, 0.016, x, y + 0.22, z - 0.066, { c: CYAN });
  };

  const starCushion = (x, y, z, col) => {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const r = i % 2 === 0 ? 0.16 : 0.075;
      pts.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    b.slab(pts, 0.075, x, y + 0.15, z, { c: col });
    b.box(0.022, 0.022, 0.014, x - 0.03, y + 0.17, z - 0.04, { c: DARK_HOLE });
    b.box(0.022, 0.022, 0.014, x + 0.03, y + 0.17, z - 0.04, { c: DARK_HOLE });
  };

  const toyBot = (x, y, z, col, trimCol) => {
    b.box(0.14, 0.15, 0.11, x, y + 0.115, z, { c: col });
    b.box(0.11, 0.095, 0.095, x, y + 0.24, z, { c: col });
    b.box(0.08, 0.034, 0.016, x, y + 0.245, z - 0.05, { c: trimCol });
    b.box(0.02, 0.065, 0.02, x, y + 0.31, z, { c: trimCol });
    b.box(0.038, 0.038, 0.038, x, y + 0.355, z, { c: PINK });
    b.box(0.038, 0.06, 0.05, x - 0.038, y + 0.03, z, { c: PLUM_DK });
    b.box(0.038, 0.06, 0.05, x + 0.038, y + 0.03, z, { c: PLUM_DK });
  };

  const spinTop = (x, y, z, col, bandCol) => {
    b.lathe([[0.015, 0], [0.10, 0.13], [0.10, 0.16], [0.034, 0.22], [0.016, 0.30], [0, 0.31]], x, y, z, { n: 6, c: col });
    b.cyl(0.103, 0.028, x, y + 0.145, z, { n: 6, c: bandCol });
  };

  // Top tier (y = 1.28, z = -0.17) — 5 varied toys
  alienPlush(-1.72, 1.28, -0.17, MINT, YELLOW);
  miniRocket(-0.86, 1.28, -0.17, CREAM, PINK);
  starCushion(0.0, 1.28, -0.17, YELLOW);
  toyBot(0.86, 1.28, -0.17, CYAN, YELLOW);
  alienPlush(1.72, 1.28, -0.17, LILAC, MINT);

  // Lower tier (y = 1.12, z = -0.37) — 5 varied toys
  spinTop(-1.40, 1.12, -0.37, ORANGE, CREAM);
  toyBot(-0.70, 1.12, -0.37, PINK_LT, CYAN);
  miniRocket(0.0, 1.12, -0.37, YELLOW, ORANGE);
  spinTop(0.70, 1.12, -0.37, CYAN, YELLOW);
  starCushion(1.40, 1.12, -0.37, PINK_LT);

  // Stack of colorful toss hoops on -z counter right end
  const hoopCols = [YELLOW, PINK, CYAN, MINT];
  hoopCols.forEach((col, i) => {
    b.ring(0.115, 0.016, 2.05 + (i % 2) * 0.01, 0.985 + i * 0.028, -1.02, {
      n: 8, m: 4, rx: Math.PI / 2, c: col,
    });
  });

  // ── 6. Striped Gable Awning with Catenary Sag, Thickness, and Underside ──
  const roofHalfW = 2.90;
  const eaveZ = 1.48;
  const eaveY = 2.50;
  const ridgeY = 3.55;
  const thick = 0.048;

  const roofPt = (x, s, sideZ) => {
    const spanT = Math.min(1, Math.abs(x) / HALF_W);
    const sagX = 0.09 * (1 - spanT * spanT);
    const sagSlope = 0.055 * Math.sin(s * Math.PI);
    const y = ridgeY + (eaveY - ridgeY) * s - sagX * (0.45 + 0.55 * s) - sagSlope;
    const z = sideZ * eaveZ * s;
    return [x, y, z];
  };

  const stripeCount = 12;
  const stripeW = (roofHalfW * 2) / stripeCount;
  const sSteps = 3;

  for (let i = 0; i < stripeCount; i++) {
    const x0 = -roofHalfW + i * stripeW;
    const x1 = x0 + stripeW;
    const isPink = i % 2 === 0;
    const topCol = isPink ? PINK : CREAM;
    const underCol = isPink ? PINK_DK : CREAM_WARM;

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

      // Thick scalloped valance tab hanging from each stripe's eave
      const xc = (x0 + x1) * 0.5;
      const eaveP = roofPt(xc, 1, sideZ);
      const valH = 0.25;
      const hw = stripeW * 0.49;
      const valPts = [
        [-hw, 0],
        [hw, 0],
        [hw * 0.82, -valH * 0.72],
        [0, -valH],
        [-hw * 0.82, -valH * 0.72],
      ];
      b.slab(valPts, 0.036, xc, eaveP[1] - 0.015, eaveP[2] - sideZ * 0.018, { c: topCol });
    }
  }

  // Structural rafters & eaves beams
  for (const sz of [-1, 1]) {
    b.box(W, 0.07, 0.07, 0, 2.50, sz * POST_Z, { c: POST_PINK });
  }
  const rafterLen = Math.hypot(POST_Z, ridgeY - 0.08 - 2.50);
  const rafterAngle = Math.atan2(ridgeY - 0.08 - 2.50, POST_Z);
  for (const sx of [-1, 1]) {
    const gx = sx * HALF_W;
    b.box(0.065, 0.065, POST_Z * 2, gx, 2.50, 0, { c: POST_PINK });
    b.box(0.065, 0.065, rafterLen, gx, (2.50 + ridgeY - 0.08) * 0.5, -POST_Z * 0.5, { rx: -rafterAngle, c: POST_PINK });
    b.box(0.065, 0.065, rafterLen, gx, (2.50 + ridgeY - 0.08) * 0.5, POST_Z * 0.5, { rx: rafterAngle, c: POST_PINK });
    const starPts = [];
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2 - Math.PI / 2;
      const r = k % 2 === 0 ? 0.21 : 0.095;
      starPts.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    b.slab(starPts, 0.05, gx + sx * 0.09, ridgeY + 0.14, 0, { ry: Math.PI / 2, c: PINK_LT });
    b.slab(starPts.map(([px, py]) => [px * 0.68, py * 0.68]), 0.04, gx + sx * 0.06, 2.92, 0, { ry: Math.PI / 2, c: YELLOW });
  }
  b.box(roofHalfW * 2, 0.065, 0.065, 0, ridgeY - 0.04, 0, { c: POST_GOLD });

  // ── 7. Hanging Colorful Lantern Garlands under Front & Back Eaves ──
  const lanternCols = [YELLOW, CYAN, PINK_LT, MINT, ORANGE, LILAC];
  for (const sz of [-1, 1]) {
    const lanternCount = 6;
    for (let i = 0; i < lanternCount; i++) {
      const t = (i + 0.5) / lanternCount;
      const lx = -2.30 + t * 4.60;
      const sag = 0.08 * Math.sin(t * Math.PI);
      const ly = 2.26 - sag;
      const lz = sz * 1.32;
      b.box(0.014, 0.15, 0.014, lx, ly + 0.11, lz, { c: PLUM_DK });
      b.ball(0.075, lx, ly, lz, { s: [1.0, 1.15, 1.0], detail: 0, c: lanternCols[i % lanternCols.length], glow: true });
      b.box(0.052, 0.022, 0.052, lx, ly + 0.082, lz, { c: POST_GOLD });
    }
  }
}
