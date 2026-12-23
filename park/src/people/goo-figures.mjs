// Bubblepox, the Goo Crew display figure.
export function bubblepox(f) {
  const {B, R, S, L, C, K} = f
  const yel = '#ffd93a'
  for (const x of [-0.1, 0.1]) for (const z of [-1, 1]) R(x, 0.05, z * 0.13, 0.045, 0.05, 0.045, yel)
  R(0, 0.3, 0, 0.24, 0.22, 0.24, yel)
  for (let i = 0; i < 14; i++) {
    const a = i * 2.4,
      b = i * 0.9
    S(-0.1 * Math.cos(a) - 0.12, 0.3 + 0.18 * Math.sin(b), 0.22 * Math.sin(a) * 0.9, 0.016, '#e0307c')
  }
  for (const z of [-1, 1]) {
    R(-0.17, 0.25, z * 0.13, 0.09, 0.08, 0.08, '#ff7aa8')
    S(-0.2, 0.34, z * 0.08, 0.032, '#aef0d0')
    B(-0.225, 0.355, z * 0.08, 0.01, 0.012, 0.07, '#c06a8a')
  } // cheeks, sleepy eyes
  B(-0.22, 0.22, 0, 0.012, 0.012, 0.09, '#7a2a44')
  R(-0.225, 0.19, 0.02, 0.01, 0.018, 0.02, '#ff7aa8') // smirk and tongue
  for (const [x, y, z] of [
    [-0.04, 0.43, 0.12],
    [-0.03, 0.43, -0.12],
    [0.1, 0.4, 0.16],
    [0.1, 0.4, -0.16],
    [0.16, 0.28, 0.1],
    [0.16, 0.28, -0.1],
  ]) {
    R(x, y, z, 0.05, 0.05, 0.05, '#ff8fb0')
    S(x - 0.01, y, z, 0.038, '#37d6c8', true)
  } // turquoise blisters in pink rings
  K('dome', 0.0, 0.46, 0, 0.14, 0.17, 0.14, '#9fe8c0')
  S(0.0, 0.54, 0.0, 0.05, '#d6fff0', true) // the popping dome
  for (const z of [-1, 1]) {
    L([0.0, 0.32, z * 0.44], [0.0, 0.3, z * 0.27], 0.03, '#ff8a1f')
    B(0.0, 0.3, z * 0.26, 0.1, 0.16, 0.04, '#ff8a1f')
    B(0.0, 0.34, z * 0.4, 0.12, 0.12, 0.12, '#7a5a46')
  }
  for (const [x, y, z] of [[-0.2, 0.64, 0.14], [-0.1, 0.74, -0.12], [0.1, 0.68, 0.1]])
    S(x, y, z, 0.03, '#8fe9ff', true)
}
