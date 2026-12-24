// The scale of the interface: how far apart, how large, how high, in what tone and on which layer. No screen writes such a number itself.
// Sizes count in pixels at 1280 x 720. docs/interface.md says which one to use when; `node tools/look.mjs` finds numbers that are not from here.

/** Space, as --s-2 to --s-64. Inside a thing 4 to 8, between things in a list 8, inside a pane 16 to 24, between groups 24, at the edge of a page 32 and more. */
export const SPACE = [2, 4, 6, 8, 12, 16, 20, 24, 32, 40, 48, 64]

// Dewmarks holds only the marks of gamepad buttons: pad-marks.mjs
const NAME = 'Dewmarks,Elfy Name,Fredoka,system-ui,sans-serif',
  TEXT = 'Dewmarks,Elfy Text,system-ui,sans-serif'
/** Type, as --f-note and so on: a whole font, for `font:var(--f-note)`. [size, line height, weight, face]. Eight sizes; neighbors differ clearly. */
export const TYPE = {
  note: [14, 1.35, 500, TEXT], // the quiet second line, help, a time stamp
  body: [16, 1.42, 500, TEXT], // sentences: what somebody says, what a setting does
  key: [13, 1, 600, NAME], // key caps, counts, chips
  small: [15, 1.2, 600, NAME], // tabs, replies, small buttons
  label: [17, 1.2, 600, NAME], // names, buttons, prompts, times in a list
  title: [21, 1.15, 600, NAME], // a land, a card, the big button
  head: [28, 1.1, 600, NAME], // the title of a page or a question, the clock
  hero: [38, 1.08, 600, NAME], // the title of a whole screen
  sign: [56, 1, 600, NAME], // a shelf's sign
  giant: [78, 1, 600, NAME], // the one number of a screen
}

/** Colors of news. soft: glass with a hint of it, for tags and rows. bold: for the one thing that matters now. ink and dim are the words on it. */
export const TONE = {
  sap: {
    soft: {a: '#fffaea', b: '#ffeec2', c: '#ffdc93', rimB: '#d17a10', deep: '#6b3500', ink: '#3d1e00', dim: '#6b4310'},
    bold: {a: '#fff3c9', b: '#ffcf5c', c: '#ff9d2a', rimB: '#e57d0c', deep: '#6b3500', ink: '#3d1e00', dim: '#5e3500'},
  },
  good: {
    soft: {a: '#f6fffa', b: '#d9f8e8', c: '#b2eed3', rimB: '#1c8f62', deep: '#00442b', ink: '#00341f', dim: '#1d5a43'},
    bold: {a: '#d8ffea', b: '#7fe6b8', c: '#3fcf97', rimB: '#0d7a50', deep: '#00442b', ink: '#00301d', dim: '#054a31'},
  },
  alarm: {
    soft: {a: '#fff6f3', b: '#ffe0d8', c: '#ffc5b9', rimB: '#c23a2b', deep: '#5e0f0a', ink: '#4a0b06', dim: '#7a271c'},
    bold: {a: '#ffe3da', b: '#ff9c8b', c: '#ff7464', rimB: '#c22f22', deep: '#5e0f0a', ink: '#3a0704', dim: '#55100a'},
  },
  frost: {
    soft: {a: '#ffffff', b: '#e6f3ff', c: '#c8e4ff', rimB: '#3a86c8', deep: '#0a2f57', ink: '#062f57', dim: '#2c5478'},
    bold: {a: '#f1f9ff', b: '#abd8ff', c: '#78c0ff', rimB: '#2673b8', deep: '#0a2f57', ink: '#052748', dim: '#14406b'},
  },
}

/** Layers, as --l-glance and so on, from the park upwards. */
export const LAYER = {glance: 20, thumbs: 25, cuff: 30, screen: 50, modal: 60, ring: 90}

/** Seconds of a fade, as --quick, --fade and --slow. Things that move use the springs instead (MOTION in tokens.mjs). */
export const FADE = {quick: 0.11, fade: 0.16, slow: 0.24}

/** All of it as CSS variables. u and t: what one pixel is for space and for words. */
export const scaleVars = (u = 'var(--u)', t = 'var(--t)') =>
  [
    ...SPACE.map(n => `--s-${n}:calc(${n}*${u})`),
    ...Object.entries(TYPE).map(([k, [size, line, weight, face]]) => `--f-${k}:${weight} calc(${size}*${t})/${line} ${face}`),
    ...Object.entries(LAYER).map(([k, n]) => `--l-${k}:${n}`),
    ...Object.entries(FADE).map(([k, s]) => `--${k}:${s}s`),
  ].join(';') + ';'
/** The glass of a tone, for any dressed element. */
export const toneVars = ({a, b, c, rimB, deep, ink, dim}) =>
  `--a:${a};--b:${b};--c:${c};--rim-a:#fff;--rim-b:${rimB};--deep:${deep};--ink:${ink};--dim:${dim};--body:1;--gleam:.92;color:${ink}`
