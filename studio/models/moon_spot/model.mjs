// Moon photo spot — circular stage with recessed base lamps, sculpted beveled
// crescent moon with a clean inner seat curve and sleeping profile face, tufted
// velvet cushion, and a star arch with thick 3D stars.

export default function build(b) {
  const TEAL = 0x167874;
  const TEAL_DK = 0x0e5454;
  const GOLD = 0xf4c448;
  const GOLD_LT = 0xfce078;
  const GOLD_DK = 0xd49628;
  const GOLD_WARM = 0xe4ab36;
  const PURPLE = 0x6e4498;
  const PURPLE_DK = 0x4a2a6e;
  const LILAC = 0x9c78c8;
  const ARCH_SILV = 0xa8b4c4;
  const CYAN_STAR = 0x7ce8d8;
  const YELLOW_STAR = 0xffe680;
  const CREAM_GLOW = 0xfff4c4;
  const CHEEK = 0xf08c68;
  const DARK = 0x241634;
  const BRASS = 0xb88a38;

  // ── 1. Circular Stage Platform with Recessed Base Uplamps ──
  // Lower plinth rim + main teal deck + raised gold trim ring
  b.cyl(1.50, 0.08, 0, 0.04, 0, { n: 22, c: TEAL_DK });
  b.cyl(1.44, 0.10, 0, 0.11, 0, { n: 22, c: TEAL });
  b.ring(1.42, 0.032, 0, 0.162, 0, { n: 22, m: 5, rx: Math.PI / 2, c: GOLD });

  // Six recessed floor uplamps set around the stage perimeter (front & sides)
  const lampAngles = [-2.55, -2.05, -1.57, -1.09, -0.59, 0.65, 1.57, 2.49];
  for (const a of lampAngles) {
    const lx = Math.cos(a) * 1.24;
    const lz = Math.sin(a) * 1.24;
    b.cyl(0.085, 0.036, lx, 0.172, lz, { n: 8, c: PURPLE_DK });
    b.ball(0.062, lx, 0.185, lz, { s: [1, 0.55, 1], detail: 0, c: CREAM_GLOW, glow: true });
  }

  // ── 2. Crescent Moon Support Cradle on Stage ──
  b.chamfer(0.76, 0.24, 0.44, 0.10, 0.26, -0.02, { r: 0.04, c: PURPLE_DK });
  b.box(0.84, 0.05, 0.48, 0.10, 0.18, -0.02, { c: GOLD_DK });

  // ── 3. Sculpted Crescent Moon with Clean Inner Seat Curve & Sleeping Profile Face ──
  // Build a smooth, closed 2D crescent polygon:
  // Outer arc sweeps from bottom-left tip (-122 deg) counterclockwise through bottom, right, to top (+96 deg).
  // Inner curve sweeps back from top tip down through a sculpted sleeping profile (forehead, nose, lips, chin)
  // into one clean smooth inner cradle curve for the seat, meeting the bottom-left tip.
  const cx = 0.06;
  const cy = 1.48;
  const R = 1.12;
  const crescentPts = [];

  // Outer smooth arc (18 segments) sweeping from graceful bottom-left horn to top horn
  const aStart = -2.38; // ~ -136 deg (sweeping bottom-left horn tip)
  const aEnd = 1.82;    // ~ +104 deg (sweeping top horn tip)
  const outerSteps = 18;
  for (let i = 0; i <= outerSteps; i++) {
    const t = i / outerSteps;
    const a = aStart + (aEnd - aStart) * t;
    crescentPts.push([cx + Math.cos(a) * R, cy + Math.sin(a) * R]);
  }

  // Inner curve from top horn tip back to bottom-left horn tip:
  // Upper section sculpts a sleeping face in profile (forehead -> brow -> nose -> lips -> chin),
  // lower section sweeps cleanly into one smooth inner cradle curve for the padded seat.
  const innerProfile = [
    [-0.08, 2.40],  // under top horn
    [0.20, 2.18],   // forehead
    [0.34, 1.98],   // brow bridge
    [0.21, 1.82],   // gentle upturned sleeping nose tip
    [0.34, 1.72],   // under nose
    [0.30, 1.63],   // soft upper lip
    [0.35, 1.56],   // gentle smile dip
    [0.30, 1.45],   // soft chin
    [0.35, 1.24],   // lower inner back curve
    [0.22, 0.96],   // seat back transition
    [-0.04, 0.77],  // clean inner seat curve (right)
    [-0.36, 0.72],  // clean inner seat curve (center)
    [-0.68, 0.77],  // clean inner seat curve (left, rising smoothly into bottom horn)
  ];
  for (const pt of innerProfile) {
    crescentPts.push(pt);
  }

  // Main golden body slab (thick & solid)
  b.slab(crescentPts, 0.34, 0, 0, -0.02, { c: GOLD_WARM });

  // Slightly inset front & back beveled highlight layers for plush sculpted volume
  const insetCrescent = crescentPts.map(([px, py]) => {
    const mx = 0.25;
    const my = 1.35;
    return [px + (mx - px) * 0.10, py + (my - py) * 0.08];
  });
  b.slab(insetCrescent, 0.42, 0, 0, -0.02, { c: GOLD });

  // Sleeping face details on the front (-z) side of the moon
  const fz = -0.235;
  b.bar([
    [0.50, 1.92, fz],
    [0.61, 1.86, fz],
    [0.73, 1.88, fz],
    [0.81, 1.94, fz],
  ], 0.020, { n: 5, seg: 6, c: DARK });
  b.box(0.065, 0.018, 0.022, 0.83, 1.89, fz, { rz: -0.45, c: DARK });
  b.box(0.060, 0.018, 0.022, 0.76, 1.83, fz, { rz: -0.85, c: DARK });
  b.bar([
    [0.42, 1.63, fz],
    [0.51, 1.59, fz],
    [0.60, 1.63, fz],
  ], 0.017, { n: 5, seg: 5, c: DARK });
  b.ball(0.088, 0.67, 1.72, fz + 0.015, { s: [1.15, 0.75, 0.35], detail: 0, c: CHEEK });

  // Designed back (+z) of the crescent: raised relief craters
  const bz = 0.195;
  b.cyl(0.16, 0.03, 0.74, 1.68, bz, { rx: Math.PI / 2, n: 10, c: GOLD_DK });
  b.cyl(0.11, 0.03, 0.56, 1.18, bz, { rx: Math.PI / 2, n: 8, c: GOLD_DK });
  b.cyl(0.09, 0.03, 0.48, 2.08, bz, { rx: Math.PI / 2, n: 8, c: GOLD_DK });

  // ── 4. Padded Tufted Velvet Seat Cushion Nestled in the Inner Crescent Curve ──
  const seatX = -0.26;
  const seatY = 0.79;
  const seatZ = -0.02;
  b.chamfer(0.84, 0.16, 0.46, seatX, seatY, seatZ, { r: 0.055, c: PURPLE });
  b.cyl(0.085, 0.42, seatX + 0.38, seatY + 0.07, seatZ, { rx: Math.PI / 2, n: 8, c: LILAC });
  b.box(0.85, 0.024, 0.47, seatX, seatY, seatZ, { c: GOLD });
  b.ball(0.028, seatX - 0.16, seatY + 0.082, seatZ, { s: [1, 0.6, 1], detail: 0, c: GOLD_LT });
  b.ball(0.028, seatX + 0.14, seatY + 0.082, seatZ, { s: [1, 0.6, 1], detail: 0, c: GOLD_LT });

  // ── 5. Star Arch with Thick 3D Stars ──
  const archZ = 0.10;
  for (const sx of [-1, 1]) {
    b.chamfer(0.20, 0.24, 0.22, sx * 1.44, 0.24, archZ, { r: 0.025, c: PURPLE });
    b.box(0.22, 0.045, 0.24, sx * 1.44, 0.36, archZ, { c: GOLD });
  }

  const archPts = [];
  const archSteps = 14;
  for (let i = 0; i <= archSteps; i++) {
    const t = i / archSteps;
    const a = Math.PI - t * Math.PI;
    const ax = Math.cos(a) * 1.44;
    const ay = 1.50 + Math.sin(a) * 1.44;
    archPts.push([ax, ay, archZ]);
  }
  for (const sx of [-1, 1]) {
    b.cyl(0.042, 1.18, sx * 1.44, 0.93, archZ, { n: 8, c: ARCH_SILV });
  }
  b.bar(archPts, 0.042, { n: 6, seg: 14, c: ARCH_SILV });

  // Seven thick 3D stars evenly spaced along the arch
  const makeStarPts = (rOut, rIn) => {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const r = i % 2 === 0 ? rOut : rIn;
      pts.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    return pts;
  };
  const bigStar = makeStarPts(0.28, 0.125);
  const medStar = makeStarPts(0.165, 0.075);

  const starAngles = [
    [0.12, medStar, CYAN_STAR, 0.065],
    [0.24, medStar, YELLOW_STAR, 0.065],
    [0.37, medStar, CYAN_STAR, 0.065],
    [0.50, bigStar, YELLOW_STAR, 0.085],
    [0.63, medStar, CYAN_STAR, 0.065],
    [0.76, medStar, YELLOW_STAR, 0.065],
    [0.88, medStar, CYAN_STAR, 0.065],
  ];
  for (const [t, pts, col, depth] of starAngles) {
    const a = Math.PI - t * Math.PI;
    const sx = Math.cos(a) * 1.44;
    const sy = 1.50 + Math.sin(a) * 1.44;
    b.slab(pts, depth, sx, sy, archZ - 0.02, { c: col, glow: true });
    // Small brass collar mount connecting star cleanly to arch
    b.cyl(0.045, 0.055, sx, sy, archZ + 0.02, { rx: Math.PI / 2, n: 6, c: BRASS });
  }
}
