// Barrow of glass fruit — bent wooden handles, staved teal tub with iron/brass hoop,
// spoked front wheel, and six faceted pastel glass fruits.

export default function build(b) {
  const TEAL = 0x1e8484;
  const TEAL_DK = 0x146266;
  const TEAL_LT = 0x2ea09e;
  const WOOD = 0x9c6438;
  const WOOD_LT = 0xc8984c;
  const HOOP = 0x3b2c4e;
  const BRASS = 0xd8a83c;
  const LEG_PLUM = 0x3a2452;
  const WHEEL_DK = 0x2c203c;
  const STEM = 0x3a6e38;

  // Six jewel-tone glass fruit colors (clear faceted icosahedra)
  const F_MINT = 0x38d868;
  const F_YELLOW = 0xffc818;
  const F_PINK = 0xf44888;
  const F_LILAC = 0x9858f0;
  const F_CYAN = 0x28c8e8;
  const F_PEACH = 0xf87828;

  // ── 1. Spoked Wheel (+z end, touches y = 0) ──
  const wR = 0.22;
  const wZ = 0.48;
  b.ring(wR - 0.032, 0.032, 0, wR, wZ, { ry: Math.PI / 2, n: 10, m: 4, c: WHEEL_DK });
  b.cyl(0.044, 0.11, 0, wR, wZ, { rz: Math.PI / 2, n: 6, c: BRASS });
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI;
    b.box(0.018, (wR - 0.04) * 2, 0.022, 0, wR, wZ, { rx: a, c: WOOD_LT });
  }
  for (const sx of [-1, 1]) {
    b.box(0.032, 0.24, 0.045, sx * 0.075, 0.31, wZ - 0.06, { rx: -0.45, c: LEG_PLUM });
  }

  // ── 2. Support Legs & Cross-Brace (-z end, touch y = 0) ──
  for (const sx of [-1, 1]) {
    b.box(0.042, 0.42, 0.042, sx * 0.23, 0.205, -0.34, { rx: 0.14, rz: sx * 0.06, c: LEG_PLUM });
  }
  b.box(0.46, 0.036, 0.036, 0, 0.18, -0.34, { c: LEG_PLUM });

  // ── 3. Staved Tub with Hoop & Wooden Top Bed ──
  const tubZ = 0.02;
  const tubLen = 0.84;
  b.box(0.46, 0.06, tubLen - 0.04, 0, 0.39, tubZ, { c: TEAL_DK });
  b.box(0.56, 0.07, tubLen + 0.02, 0, 0.65, tubZ, { c: WOOD });

  for (const sx of [-1, 1]) {
    b.box(0.045, 0.095, tubLen, sx * 0.245, 0.445, tubZ, { rz: sx * -0.28, c: TEAL_DK });
    b.box(0.045, 0.105, tubLen, sx * 0.275, 0.525, tubZ, { rz: sx * -0.10, c: TEAL });
    b.box(0.045, 0.095, tubLen, sx * 0.285, 0.600, tubZ, { rz: sx * 0.06, c: TEAL_LT });
  }
  for (const sz of [-1, 1]) {
    b.box(0.54, 0.24, 0.045, 0, 0.52, tubZ + sz * (tubLen * 0.5 - 0.01), { c: TEAL });
  }
  b.box(0.61, 0.048, tubLen + 0.04, 0, 0.525, tubZ, { c: HOOP });
  b.box(0.62, 0.018, tubLen + 0.05, 0, 0.525, tubZ, { c: BRASS });

  // ── 4. Bent Wooden Handles extending toward -z ──
  for (const sx of [-1, 1]) {
    b.bar([
      [sx * 0.24, 0.47, 0.22],
      [sx * 0.25, 0.52, -0.34],
      [sx * 0.27, 0.56, -0.58],
      [sx * 0.28, 0.63, -0.74],
    ], 0.026, { n: 5, seg: 6, c: WOOD_LT });
  }

  // ── 5. Six Faceted Glass Fruits nestled on the wooden tray ──
  const fruits = [
    [-0.14, 0.745, -0.24, 0.108, [1.0, 0.92, 1.0], F_MINT],
    [0.13, 0.755, -0.20, 0.112, [0.95, 1.05, 0.95], F_YELLOW],
    [-0.15, 0.755, 0.04, 0.114, [1.05, 0.95, 1.0], F_LILAC],
    [0.14, 0.745, 0.08, 0.106, [1.0, 0.92, 1.05], F_CYAN],
    [-0.11, 0.745, 0.28, 0.108, [0.98, 1.0, 0.98], F_PEACH],
    [0.14, 0.755, 0.27, 0.112, [1.0, 0.94, 1.0], F_PINK],
  ];
  for (const [fx, fy, fz, r, s, col] of fruits) {
    b.ball(r, fx, fy, fz, { s, detail: 0, c: col, glass: true });
    b.box(0.020, 0.028, 0.020, fx, fy + r * s[1] + 0.004, fz, { rz: 0.28, c: STEM });
  }
}
