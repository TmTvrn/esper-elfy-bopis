// Shared color and PBR material presets for Ink Arcade.
export const PAL = {
  lacquer: '#1e1936',
  lacquerHi: '#342958',
  lacquerDeep: '#110d20',
  timber: '#3c2b3e',
  timberDark: '#1d1424',
  timberWarm: '#6e4d38',
  washi: '#f5e7ca',
  washiShade: '#c8ab7c',
  washiGlow: '#fff4dc',
  brass: '#e6a64c',
  brassDark: '#5b3314',
  brassBright: '#ffd784',
  vermilion: '#d9352b',
  vermilionDark: '#6e141c',
  vermilionGlow: '#ff6a42',
  indigo: '#263480',
  indigoDark: '#10153a',
  indigoGlow: '#5b7cff',
  teal: '#1f8f8c',
  tealDark: '#0e4c52',
  tealGlow: '#4de3d8',
  gold: '#f0b634',
  goldDark: '#8c540c',
  plum: '#4c2c68',
  rose: '#c87292',
  ink: '#0d0b18',
  ivory: '#faf4e6',
}

export const M = {
  // Hand-rubbed dark indigo lacquer with subtle aged gold flecks
  lacquer: {a: PAL.lacquer, b: PAL.lacquerDeep, c: PAL.lacquerHi, k: [0.38, 0, 0, 0], rough: 0.24, wear: 0.35},
  // Rich dark structural wood
  timber: {a: '#483446', b: '#1b1322', c: '#6e5258', k: [0.18, 0, 0, 0], rough: 0.58, wear: 0.35},
  // Warm carved bamboo / cedar woodblocks
  bamboo: {a: '#c99756', b: '#6f4620', c: '#e8c488', k: [0, 0, 0, 0], rough: 0.48, wear: 0.3},
  // Deep teal painted wood for booths & counter cubbies
  tealWood: {a: '#1e6e72', b: '#8f6b46', c: '#11444c', k: [0.14, 0, 0, 0], rough: 0.44, wear: 0.38},
  // Vermilion lacquered wood / enamel
  vermilion: {a: PAL.vermilion, b: PAL.vermilionDark, c: '#a41c24', k: [0.25, 0, 0, 0], rough: 0.2, wear: 0.3},
  // Indigo enamel
  indigoEnamel: {a: PAL.indigo, b: PAL.indigoDark, c: '#1b235a', k: [0.3, 0, 0, 0], rough: 0.22, wear: 0.3},
  // Polished & aged brass
  brass: {a: PAL.brass, b: PAL.brassDark, c: '#4c8e7c', k: [0, 0.32, 0.25, 0], rough: 0.24, wear: 0.4},
  brassBright: {a: '#f5be62', b: '#6a3b16', c: '#fff0b8', k: [0, 0.15, 0.65, 0], rough: 0.18, wear: 0.2},
  // Dark forged iron / steel for press axles & hardware
  iron: {a: '#586070', b: '#1e222e', c: '#5a3a26', rough: 0.4, wear: 0.35},
  // Warm cream washi paper
  washi: {a: PAL.washi, b: PAL.washiShade, c: PAL.washiGlow, rough: 0.84, wear: 0.25},
  washiWarm: {a: '#ead0a2', b: '#a88454', c: '#f9ebd0', rough: 0.86, wear: 0.3},
  // Backlit shoji / origami lantern paper
  washiLit: {a: '#ffe8be', b: '#c48f4e', c: '#fff8e4', k: [180, 0, 0.55, 0.4], rough: 0.88, wear: 0.15},
  // Honed dark indigo-slate floor resin
  floor: {a: '#20243a', b: '#0e101e', c: '#485a7c', k: [0.35, 0.45, 0, 0], rough: 0.28, wear: 0.35},
  // Warm plaster / gallery recess wall
  wallPlaster: {a: '#dfd0b6', b: '#8e7a62', c: '#f2e6cf', rough: 0.78, wear: 0.3},
  // Dark plum gallery backing
  wallPlum: {a: '#38224c', b: '#180e28', c: '#5c3a78', rough: 0.72, wear: 0.3},
  // Glazed ink ceramics
  tealCeramic: {a: PAL.teal, b: PAL.tealDark, c: '#d8f4ea', k: [0.6, 0, 0, 0], rough: 0.14, wear: 0.2},
  // Living calligraphic ink silk for the Brush Spirits
  inkSilk: {a: '#090716', b: '#4058e8', c: '#ff9632', k: [0.85, 1.1, 0.3, 0], rough: 0.06, wear: 0},
  // Porcelain mask for Brush Spirit
  mask: {a: '#fbf5e8', b: '#b8a898', c: '#ffffff', k: [0.15, 0.1, 0, 0], rough: 0.16, wear: 0.1},
  // Glowing ink crystals / vats
  vatIndigo: {a: '#3e5eff', b: '#141c68', c: '#96b4ff', k: [0.75, 1, 0, 0], rough: 0.1, wear: 0.1},
  vatVermilion: {a: '#f0422e', b: '#5c0e14', c: '#ff9e68', k: [0.75, 1, 0, 0], rough: 0.1, wear: 0.1},
  vatGold: {a: '#f4b428', b: '#6e3a08', c: '#fff0a4', k: [0.8, 1, 0, 0], rough: 0.1, wear: 0.1},
  // Clear glass for ink vats & display case
  glass: {a: '#e2eef8', b: '#7898b0', c: '#ffffff', k: [0.14, 0, 0, 0], rough: 0.05, wear: 0.15},
  // Warm amber lantern / lamp bulb
  lampWarm: {a: '#ffa842', b: '#c46218', c: '#fff0c0', k: [1.55, 0, 0, 0]},
  lampGold: {a: '#ffbe48', b: '#b86812', c: '#fff6cc', k: [1.7, 0, 0, 0]},
  lampVermilion: {a: '#ff5232', b: '#9a1814', c: '#ffd0a0', k: [1.5, 0, 0, 0]},
  lampCyan: {a: '#44d8e8', b: '#146a7c', c: '#d0fcff', k: [1.45, 0, 0, 0]},
}
