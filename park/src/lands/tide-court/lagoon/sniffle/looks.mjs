// The few color sets of this piece. Every set is one mesh for each material, so they are shared.
export const WARM = {a: '#c47c44', b: '#6e3c24', c: '#eab474', rough: 0.6, wear: 0.45}
export const RIB = {a: '#d68e50', b: '#7e4628', c: '#ffd292', rough: 0.55, wear: 0.45}
export const DARK = {a: '#4a3a92', b: '#221a58', c: '#9a86d8', coat: 0.3, rough: 0.3, k: [0]}
export const BRASS = {a: '#f0a050', smooth: 40}
export const WOOD = {a: '#b9a898', b: '#6f6468', c: '#c9c0b4', along: 'z'}
export const CREAM = {a: '#fdf7e8', smooth: 60} // the Plips' eyes, tins and the mat ring share it
export const PINK = {a: '#d8487a', smooth: 40}
export const crate = a => ({a, b: '#c09468', c: a, k: [0.095], wear: 0.25, along: 'z'})
