// One color as ten: 1 the breath of it, 6 the color itself, 10 its deepest shade. Lights turn toward the sun, darks toward the night.
// Painters do this by hand: a red apple is orange where the light falls and plum in its shade, never pink and never black.
// docs/interface.md says which step does which job. The idea of ten steps with ten jobs comes from Ant Design's palettes; the way there is ours.

const SUN = 100, // the hue of yellow light, in degrees of OKLCH
  NIGHT = 280, // the hue of blue shade
  TURN = 24, // the most a color turns on its way to either end
  PALE = 0.975, // how light step 1 is
  DARK = 0.23, // how dark step 10 is
  NEAR = [0.12, 0.22, 0.34, 0.5, 0.7, 0.9], // at night: how much of the color steps 1 to 6 lay over the ground
  FAR = [0.3, 0.55, 0.78, 0.94] // and how far steps 7 to 10 go from there to the lightest

const wide = v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4),
  tight = v => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055),
  mix = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t)

/** '#rrggbb' as OKLab [lightness, green to red, blue to yellow]: equal steps in it look equal. */
export function toLab(hex) {
  const [r, g, b] = [1, 3, 5].map(i => wide(parseInt(hex.slice(i, i + 2), 16) / 255)),
    l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b),
    m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b),
    s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ].map((v, i) => (i && Math.abs(v) < 1e-6 ? 0 : v))
}
const light = ([L, a, b]) => {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3,
    m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3,
    s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ]
}
/** Back to '#rrggbb'. A color no screen can show loses strength until one can; its hue and lightness stay. */
export function toHex([L, a, b]) {
  let k = 1
  const fits = () => light([L, a * k, b * k]).every(v => v > -0.0005 && v < 1.0005)
  while (k > 0 && !fits()) k -= 0.02
  k = Math.max(0, k)
  return (
    '#' +
    light([L, a * k, b * k])
      .map(v => Math.round(Math.min(1, Math.max(0, tight(Math.min(1, Math.max(0, v))))) * 255).toString(16).padStart(2, '0'))
      .join('')
  )
}
export const hueOf = hex => {
  const [, a, b] = toLab(hex)
  return ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360
}
/** Degrees from one hue to another by the shorter way, -180 to 180. */
export const turnTo = (from, to) => ((to - from + 540) % 360) - 180

/** Ten colors, from the palest to the deepest. ten[5] is the color itself. */
export function tenSteps(color) {
  const [L, a, b] = toLab(color),
    strength = Math.hypot(a, b),
    hue = hueOf(color),
    at = (lightness, power, toward, k) => {
      const way = turnTo(hue, toward),
        h = ((hue + Math.sign(way) * Math.min(Math.abs(way) * 0.5, TURN) * k) * Math.PI) / 180
      return toHex([lightness, strength * power * Math.cos(h), strength * power * Math.sin(h)])
    },
    top = Math.max(L, PALE),
    foot = Math.min(L, DARK)
  return [
    ...[5, 4, 3, 2, 1].map(i => at(L + (top - L) * (i / 5) ** 0.85, 1 - 0.88 * (i / 5) ** 1.3, SUN, i / 5)),
    toHex([L, a, b]),
    ...[1, 2, 3, 4].map(i => at(L + (foot - L) * (i / 4), 1 - 0.45 * (i / 4) ** 2, NIGHT, i / 4)),
  ]
}

/** The same ten jobs in the dark: 1 hardly leaves the ground it lies on, 6 is the color a little calmer, 10 is for words. */
export function tenAtNight(color, ground = '#1b265c') {
  const from = toLab(ground),
    self = toLab(color),
    six = mix(from, self, NEAR[5]),
    pale = toLab(tenSteps(color)[1])
  return [...NEAR.map(k => toHex(mix(from, self, k))), ...FAR.map(k => toHex(mix(six, pale, k)))]
}

/**
 * A color with light on it or in its own shade, as bright or dark as `like` is, t (0 to 1) of the way there.
 * For everything built and painted: mixing with white makes chalk and mixing with black makes mud.
 */
export function towardLight(color, like, t) {
  const [L, a, b] = toLab(color),
    lit = toLab(like)[0] >= L,
    way = turnTo(hueOf(color), lit ? SUN : NIGHT),
    turn = ((hueOf(color) + Math.sign(way) * Math.min(Math.abs(way) * 0.5, TURN) * t) * Math.PI) / 180,
    strength = Math.hypot(a, b) * (lit ? 1 - 0.88 * t ** 1.3 : 1 - 0.45 * t ** 2)
  return toHex([toLab(like)[0], strength * Math.cos(turn), strength * Math.sin(turn)])
}
