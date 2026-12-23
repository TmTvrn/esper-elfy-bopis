// The choices a player makes about how to play. Plain data with limits, kept on the device.

export const KEY = 'park.day.settings'
// first: the usual value. choices: one of a few. range: [least, most, step] makes a slider, and ends says what its two ends mean.
export const SETTINGS = {
  relaxed: {
    group: 'Your day',
    name: 'Relaxed day',
    note: 'Patient guests, a line on the floor, ping always ready, no write-ups.',
    first: false,
  },
  pace: {
    group: 'Your day',
    name: 'Clock speed',
    note: 'How fast the working day passes.',
    first: 1,
    range: [0.6, 1.2, 0.1],
    percent: true,
    ends: ['Slower', 'Faster'],
  },
  assist: {group: 'Your day', name: 'Steering help', note: 'The cart straightens itself out of walls and corners.', first: false},
  seated: {group: 'Your day', name: 'Seated view', note: 'Look from the height of a wheelchair.', first: false},
  motion: {
    group: 'Comfort',
    name: 'Camera motion',
    note: 'How much the picture sways, shakes and swings. None stills the glass too.',
    first: 'full',
    choices: [['full', 'Full'], ['calm', 'Calm'], ['none', 'None']],
  },
  fov: {
    group: 'Comfort',
    name: 'Field of view',
    note: 'How much of the park you see at once.',
    first: 68,
    range: [55, 95, 1],
    ends: ['Closer', 'Wider'],
    unit: '°',
  },
  vibration: {group: 'Comfort', name: 'Vibration', note: 'The gamepad feels what the cart feels.', first: true},
  look: {
    group: 'Controls',
    name: 'Mouse and drag speed',
    note: 'How far you turn for the same move.',
    first: 1,
    range: [0.3, 2.5, 0.05],
    percent: true,
    ends: ['Slower', 'Faster'],
  },
  stickLook: {
    group: 'Controls',
    name: 'Stick look speed',
    note: 'The same for the right stick.',
    first: 1,
    range: [0.4, 2, 0.05],
    percent: true,
    ends: ['Slower', 'Faster'],
  },
  invertY: {group: 'Controls', name: 'Invert up and down', note: 'Push forward to look down.', first: false},
  toggleRun: {
    group: 'Controls',
    name: 'Run and ride',
    note: 'Keep the key down, or press once to start and once to stop.',
    first: false,
    choices: [[false, 'Hold'], [true, 'Toggle']],
  },
  toggleDrift: {
    group: 'Controls',
    name: 'Drift',
    note: 'The same for drifting.',
    first: false,
    choices: [[false, 'Hold'], [true, 'Toggle']],
  },
  textSize: {
    group: 'Seeing',
    name: 'Text size',
    note: 'For everything written on glass.',
    first: 1,
    choices: [[1, 'Normal'], [1.2, 'Large'], [1.4, 'Largest']],
  },
  contrast: {group: 'Seeing', name: 'High contrast', note: 'Solid glass, darker words, thicker edges.', first: false},
  music: {group: 'Sound', name: 'Music', first: 0.6, range: [0, 1, 0.05], percent: true},
  effects: {group: 'Sound', name: 'Effects', first: 0.8, range: [0, 1, 0.05], percent: true},
  voices: {group: 'Sound', name: 'Voices', first: 0.8, range: [0, 1, 0.05], percent: true},
  muted: {group: 'Sound', name: 'Mute everything', note: 'Silence, until you switch it off.', first: false},
}

/** A value put inside its limits; anything that makes no sense becomes the first value. */
export function fit(id, value) {
  const s = SETTINGS[id]
  if (!s) return undefined
  if (s.choices) return s.choices.some(c => c[0] === value) ? value : s.first
  if (s.range) {
    const [low, high, step] = s.range
    if (typeof value !== 'number' || !Number.isFinite(value)) return s.first
    return +(Math.round(Math.min(high, Math.max(low, value)) / step) * step).toFixed(2)
  }
  return typeof value === 'boolean' ? value : s.first
}

/** All settings, from whatever was saved. keys: the player's own key for an action. */
export function readSettings(saved = {}) {
  const out = {}
  for (const id of Object.keys(SETTINGS)) out[id] = fit(id, saved?.[id])
  out.keys = Object.fromEntries(Object.entries(saved?.keys || {}).filter(([, code]) => typeof code === 'string'))
  return out
}
export function loadSettings(store = globalThis.localStorage) {
  try {
    return readSettings(JSON.parse(store.getItem(KEY)) || {})
  } catch {
    return readSettings()
  }
}
export function saveSettings(settings, store = globalThis.localStorage) {
  try {
    store.setItem(KEY, JSON.stringify(settings))
  } catch {
    // Storage is optional; the choices then last as long as the page.
  }
}
