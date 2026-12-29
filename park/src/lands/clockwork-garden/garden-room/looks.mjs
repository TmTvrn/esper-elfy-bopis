// Shared PBR material looks for Clockwork Garden (Scene 28).
// Warm golden-hour sunlit conservatory: burnished brass, antique walnut & plum lacquer, rose terrazzo, and luminous botanical enamels.

// Metals
export const BRASS = {a: '#dca046', b: '#4a2810', c: '#4c806a', rough: 0.24, wear: 0.35}
export const POLISHED_BRASS = {a: '#f0b858', b: '#5c3414', c: '#6e8c68', k: [0, 0, 1], rough: 0.16, wear: 0.2}
export const AGED_BRASS = {a: '#a87836', b: '#361e0c', c: '#3f6e5c', k: [0, 0.45, 0], rough: 0.34, wear: 0.45}
export const COPPER = {a: '#d87a4a', b: '#4e2214', c: '#488878', rough: 0.26, wear: 0.35}
export const STEEL = {a: '#b4c2c8', b: '#44505a', c: '#6a4228', rough: 0.28, wear: 0.3}

// Woods & lacquered architecture
export const TIMBER = {a: '#6e3f24', b: '#32180c', c: '#9a6844', k: [0.16], rough: 0.52, wear: 0.35}
export const WARM_OAK = {a: '#a86b3a', b: '#4c2812', c: '#cfa06a', k: [0.14], rough: 0.48, wear: 0.3}
export const PLUM_WOOD = {a: '#44203c', b: '#1e0c1c', c: '#6e3a5e', k: [0.18], rough: 0.42, wear: 0.3, coat: 0.35}
export const TEAL_WOOD = {a: '#1e5e5a', b: '#5a3a22', c: '#144446', k: [0.15], rough: 0.44, wear: 0.3, coat: 0.35}

// Floor & stone
export const ROSE_FLOOR = {a: '#b8685c', b: '#6e3834', c: '#e4b492', k: [0.35, 0.45], rough: 0.26, wear: 0.25, coat: 0.75, calm: 0.65, veil: 0.55}
export const CREAM_STONE = {a: '#e2d2b4', b: '#948066', c: '#f6ebd6', rough: 0.55, wear: 0.3}
export const PLINTH_STONE = {a: '#4a283e', b: '#22101e', c: '#744864', rough: 0.45, wear: 0.3}

// Enamels & ceramics
export const TEAL_ENAMEL = {a: '#1a8880', b: '#103438', c: '#0e5858', rough: 0.2, wear: 0.25, coat: 0.95}
export const JADE_TOP = {a: '#2a9c8e', b: '#14423e', c: '#54cbb8', rough: 0.18, wear: 0.2, coat: 0.95}
export const CORAL_ENAMEL = {a: '#e04e58', b: '#4a181e', c: '#a42838', rough: 0.22, wear: 0.25, coat: 0.95}
export const PLUM_ENAMEL = {a: '#5a224a', b: '#220c1e', c: '#38122e', rough: 0.22, wear: 0.25, coat: 0.9}
export const IVORY_ENAMEL = {a: '#f4e8ca', b: '#9c8664', c: '#dfd0ae', rough: 0.24, wear: 0.2, coat: 0.8}
export const INK_ENAMEL = {a: '#1a1426', b: '#0a0810', c: '#2c2240', rough: 0.22, wear: 0.15, coat: 0.85}
export const PORCELAIN = {a: '#e4d2b6', b: '#a48e74', c: '#fff6e8', rough: 0.28, wear: 0.15}

// Velvet & cloth
export const VELVET_TEAL = {a: '#144848', b: '#082224', c: '#3a8c84', k: [1]}
export const VELVET_PLUM = {a: '#5c2046', b: '#260a1e', c: '#a84e80', k: [1]}
export const MOSS_SOIL = {a: '#2a5a36', b: '#122818', c: '#64a246'}

// Botanical foliage & blooms
export const LEAF_EMERALD = {a: '#248c56', b: '#0e442c', c: '#78d86c'}
export const LEAF_CHARTREUSE = {a: '#78b836', b: '#28561e', c: '#d8f058'}
export const PETAL_CORAL = {a: '#e8506c', b: '#7c1830', c: '#ffaa88'}
export const PETAL_GOLD = {a: '#f0a834', b: '#8c4814', c: '#ffe888'}
export const PETAL_MAGENTA = {a: '#c83c94', b: '#581242', c: '#ff96d4'}

// Glass & crystals
export const CRYSTAL_GLASS = {a: '#d8f4ee', b: '#8ec4bc', c: '#ffffff', rough: 0.08, wear: 0}
export const AMBER_CRYSTAL = {a: '#ffaa38', b: '#8c4410', c: '#ffe898', k: [0.9, 1, 1], rough: 0.12, wear: 0}
export const EMERALD_CRYSTAL = {a: '#28d898', b: '#0c5c42', c: '#b8ffe0', k: [0.9, 1, 1], rough: 0.12, wear: 0}
export const SAPPHIRE_CRYSTAL = {a: '#3898ff', b: '#10387c', c: '#b8e4ff', k: [0.9, 1, 1], rough: 0.12, wear: 0}
export const RUBY_CRYSTAL = {a: '#ff4468', b: '#781028', c: '#ffb8c8', k: [0.9, 1, 1], rough: 0.12, wear: 0}
export const MAGENTA_CRYSTAL = {a: '#c868ff', b: '#521880', c: '#f0c8ff', k: [0.9, 1, 1], rough: 0.12, wear: 0}

// Emissive lamps & glows
export const LAMP_WARM = {a: '#ffbe58', c: '#ffebb8', k: [0.85]}
export const LAMP_SUN = {a: '#d89b44', c: '#ffe09c', k: [0.42]}
export const LAMP_SKYLIGHT = {a: '#c88e3e', c: '#ffd88e', k: [0.36]}
export const LAMP_AMBER = {a: '#ff9634', c: '#ffdc8c', k: [0.95]}
export const LAMP_MINT = {a: '#44d8b4', c: '#c4fff0', k: [0.75]}
export const LAMP_CORAL = {a: '#e8546c', c: '#ffc4ce', k: [0.72]}
export const LAMP_BLUE = {a: '#489ce8', c: '#c4e6ff', k: [0.72]}
