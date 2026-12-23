export const {PI} = Math,
  tau = 2 * PI
export const clamp = (v, low = 0, high = 1) => Math.min(high, Math.max(low, v))
// 0 below a, 1 above b, a soft S in between
export const smoothstep = (a, b, x) => {
  x = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return x * x * (3 - 2 * x)
}
export const ease01 = x => {
  x = Math.min(1, Math.max(0, x))
  return x * x * (3 - 2 * x)
}
