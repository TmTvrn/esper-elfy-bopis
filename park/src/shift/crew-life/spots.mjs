// Where everybody is in the day: each has a few places they work at, on the station level, in park meters.
// [x, north, way they look (0 north), what they do there, seconds]
const E = Math.PI / 2,
  W = -Math.PI / 2,
  N = 0,
  S = Math.PI

export const BEATS = {
  ottaline: [[-58.2, 14.4, W, 'work', 14], [-52.5, 27, E, 'idle', 9], [-57.6, 8.6, W, 'point', 6]],
  pim: [[-50.6, 33, E, 'idle', 8], [-55.5, 24.5, W, 'work', 7], [-49, 19, S, 'idle', 5]],
  pell: [[-50.5, 14.5, W, 'work', 12], [-50.5, 21.5, W, 'work', 10], [-53, 9, N, 'idle', 5]],
  gutter: [[-52, 30, W, 'sweep', 5], [-55, 20, S, 'sweep', 5], [-49, 24, E, 'sweep', 5], [-51, 36.5, N, 'sweep', 4]],
  desk: [[-59.2, 17.6, E, 'idle', 40], [-59.2, 10, E, 'idle', 30]],
  brightly: [[-52.8, 36.8, S, 'idle', 12], [-56, 27, E, 'point', 8], [-47.5, 24, W, 'idle', 9]],
}

/** Where they gather in the morning: an arc round the roster board's side of the hall. */
export const MORNING = {
  ottaline: [-50.9, 31.4, S + 0.35],
  pim: [-52.2, 30.6, S + 0.75],
  pell: [-53.3, 31.6, S + 0.9],
  gutter: [-47.2, 31.9, S - 0.8],
  desk: [-54.4, 29.8, E + 0.25],
  brightly: [-49.2, 33, S],
}
