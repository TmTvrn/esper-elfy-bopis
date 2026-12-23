// The choices a player makes about how to play. Plain data with limits, kept on the device.

export const KEY = 'park.day.settings'
// [first value, ...choices]. A pair of numbers in `range` makes a slider instead.
export const SETTINGS = {
  relaxed: {
    group: 'Your day',
    name: 'Relaxed day',
    note: 'Patient guests, a line on the floor, ping always ready, no write-ups.',
    first: false,
  },
  pace: {group: 'Your day', name: 'Clock speed', note: 'How fast the working day passes.', first: 1, range: [0.6, 1.2, 0.1], percent: true},
  assist: {group: 'Your day', name: 'Steering help', note: 'The cart straightens itself out of walls and corners.', first: false},
  seated: {group: 'Your day', name: 'Seated view', note: 'Look from the height of a wheelchair.', first: false},
  motion: {group: 'Comfort', name: 'Camera motion', first: 'full', choices: [['full', 'Full'], ['calm', 'Calm'], ['none', 'None']]},
  fov: {group: 'Comfort', name: 'Field of view', first: 68, range: [55, 95, 1]},
  vibration: {group: 'Comfort', name: 'Vibration', first: true},
  look: {group: 'Controls', name: 'Mouse and drag speed', first: 1, range: [0.3, 2.5, 0.05], percent: true},
  stickLook: {group: 'Controls', name: 'Stick look speed', first: 1, range: [0.4, 2, 0.05], percent: true},
  invertY: {group: 'Controls', name: 'Invert up and down', first: false},
  toggleRun: {group: 'Controls', name: 'Run and ride', first: false, choices: [[false, 'Hold'], [true, 'Toggle']]},
  toggleDrift: {group: 'Controls', name: 'Drift', first: false, choices: [[false, 'Hold'], [true, 'Toggle']]},
  textSize: {group: 'Seeing', name: 'Text size', first: 1, choices: [[1, 'Normal'], [1.2, 'Large'], [1.4, 'Largest']]},
  contrast: {group: 'Seeing', name: 'High contrast', first: false},
  shapes: {group: 'Seeing', name: 'Tote shapes', note: 'Each tote has a shape as well as a color.', first: false},
  music: {group: 'Sound', name: 'Music', first: 0.6, range: [0, 1, 0.05], percent: true},
  effects: {group: 'Sound', name: 'Effects', first: 0.8, range: [0, 1, 0.05], percent: true},
  voices: {group: 'Sound', name: 'Voices', first: 0.8, range: [0, 1, 0.05], percent: true},
  muted: {group: 'Sound', name: 'Mute everything', first: false},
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
