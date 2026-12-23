// Repeatable random numbers from 0 to 1: the same input always gives the same number, so the park looks the same on every visit.
// Each formula has its own constants. Changing one, or swapping one for another, moves leaves, pebbles and scratches.
const {sin, floor} = Math
export const randomAt = i => {
  const v = sin(i * 127.1 + 311.7) * 43758.5453
  return v - floor(v)
}
export const randomAt2 = (i, j = 0) => {
  const v = sin(i * 127.1 + j * 311.7) * 43758.5453
  return v - floor(v)
}
export const randomAt2Offset = (i, j = 0) => {
  const v = sin(i * 127.1 + j * 311.7 + 74.7) * 43758.5453
  return v - floor(v)
}

// A generator that starts from a seed and gives the next number each time it is called (mulberry32).
export function seededRandom(seed) {
  let a = (seed * 2654435761) >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
/** Smooth noise from 0 to 1 over the plane, one bump per unit. */
export const valueNoise = (x, z) => {
  const i = floor(x),
    j = floor(z),
    u = x - i,
    v = z - j,
    s = u * u * (3 - 2 * u),
    t = v * v * (3 - 2 * v)
  return (randomAt2(i, j) * (1 - s) + randomAt2(i + 1, j) * s) * (1 - t) + (randomAt2(i, j + 1) * (1 - s) + randomAt2(i + 1, j + 1) * s) * t
}
