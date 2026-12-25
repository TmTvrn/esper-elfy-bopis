// The few color sets of this piece. Every set is one mesh for each material, so they are shared.
export const WARM = {a: '#c47c44', b: '#6e3c24', c: '#eab474', rough: 0.6, wear: 0.45}
export const RIB = {a: '#d68e50', b: '#7e4628', c: '#ffd292', rough: 0.55, wear: 0.45}
export const DARK = {a: '#1e164c', b: '#0c0826', c: '#5446a8', coat: 0.3, rough: 0.3, k: [0]}
export const BRASS = {a: '#c9782e', smooth: 40}
export const WOOD = {a: '#b9a898', b: '#6f6468', c: '#c9c0b4', along: 'z'}
// the same options as the Plip's skin, so toys, tins and lids share its meshes
export const toy = a => ({a, smooth: 40, wear: 0, scale: 0.45})
export const PALE = toy('#fdf3dc')
export const INK = {...toy('#0d0918'), rough: 0.55, coat: 0}
export const PINK = toy('#d8487a')
export const crate = a => ({a, b: '#c09468', c: a, k: [0], wear: 0.25, along: 'z'})
