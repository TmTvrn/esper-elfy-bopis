// Mixing colors written as #rrggbb.
const part = (h, i) => parseInt(h.slice(i, i + 2), 16)
export const mixHex = (a, b, k) =>
  '#' +
  [1, 3, 5]
    .map(i =>
      Math.round(part(a, i) + (part(b, i) - part(a, i)) * k).toString(16).padStart(2, '0'),
    )
    .join('')
/** The same color livelier and never too dark or too light to tint glass with. */
export function lively(hex) {
  let [r, g, b] = [1, 3, 5].map(i => part(hex, i) / 255)
  const top = Math.max(r, g, b, 0.01),
    mid = (r + g + b) / 3,
    lift = Math.min(1.6, Math.max(0.75, 0.86 / top))
  ;[r, g, b] = [r, g, b].map(v => Math.min(1, Math.max(0.08, (mid + (v - mid) * 1.35) * lift)))
  return (
    '#' +
    [r, g, b]
      .map(v =>
        Math.round(v * 255).toString(16).padStart(2, '0'),
      )
      .join('')
  )
}
