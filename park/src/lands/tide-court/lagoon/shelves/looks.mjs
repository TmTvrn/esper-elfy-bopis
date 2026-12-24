// The colors of the shelves piece. Each entry is one mesh for each material, so the two files share them.
export const LOOK = {
  wallA: {a: '#8adccf', c: '#74c8c4', b: '#c9b48c', along: 'y', k: [0], wear: 0.25, rough: 0.6},
  wallB: {a: '#7ed0c9', c: '#69bcc0', b: '#c9b48c', along: 'y', k: [0], wear: 0.25, rough: 0.6},
  post: {a: '#9bd2c6', c: '#83bfb8', along: 'y', k: [0], wear: 0.45},
  dark: {a: '#4d8aa6', c: '#3f7591', along: 'y', k: [0], wear: 0.4},
  wood: {a: '#d9c29a', b: '#8d6c4a', wear: 0.45},
  woodDark: {a: '#b9a07c', b: '#70543a', wear: 0.45},
  woodPale: {a: '#f0c88e', b: '#a27a50', wear: 0.5},
  brass: {a: '#ffd474', b: '#a86a24', wear: 0.15, rough: 0.22},
  rope: {a: '#f2c675', b: '#96682f', c: '#ffe6ae'},
  field: {a: '#24749c', b: '#123f62', c: '#8fd0dc', k: [0.4], rough: 0.45, coat: 0.3, wear: 0.15}, // the sign, the island's eyes and the blue pot
  pale: {a: '#fdf3dc', smooth: 40, wear: 0, scale: 0.45}, // the same as the Plip's eyes
}
