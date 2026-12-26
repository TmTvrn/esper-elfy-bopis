// Which part of the picture each piece is responsible for, and what it takes away from the old room as soon as it is `ready`. Words: little-lagoon/regions.mjs.
// Guests of the park who happened to stand here when the room was frozen. They walk on in the game. The four figures on their stands stay.
export const GUESTS = {only: /fig_|people|Light shafts/, not: /host |fig_(geyser|wrack|plasmo|big_gloop)/}
// What stays wherever a box reaches it: figures, stands, products, shelves, logos, park signs and things a guest can use.
export const KEEP = /people|fig_|plinth_|podium_|map_|bin|safety|signs_|perch|fit0|packs|logo|details0|Mondomold|Mothgoo|Quantum|spout_|jelly_|Goo Sluice · end wall|streets|structure|artToys|toys30|curio0|lagoon0/
const OLD = /sluice0|goo0|moves0|water|glow/ // the old hall, its goo and what drips
const box = (b, not = KEEP) => ({box: b, only: OLD, not})
export const REGIONS = {
  cave: {crop: [[0, 0, 0.62, 0.3], [0.6, 0, 1, 0.5]], focus: [-7.6, 0, -16, 4.3, 5.4, -4], from: [[0, 0.1], [0.5, 0.2], [-0.5, 0.2], [0, 1.2]], replaces: [{box: [-7.7, 5.0, -16.6, 4.4, 10.9, 0.5], only: /sluice0/}]},
  floor: {crop: [[0.15, 0.68, 0.68, 1]], focus: [-3.8, -0.05, -7, 0.6, 0.3, -2], from: [[0, 0.5], [0.5, 0.35], [-0.6, 0.35], [0, 1.4]], replaces: [box([-3.76, -0.05, -16.5, 0.66, 0.12, 0]), {box: [-3.76, -0.05, -16.4, 0.3, 0.1, 0], only: /Mondomold/}]},
  tank: {crop: [[0, 0.34, 0.5, 0.82]], focus: [-5.6, 0, -7, -3.5, 3, -1], from: [[0.9, 0.15], [1.5, 0.2], [0.5, 0.3], [1.57, 1]], replaces: [box([-7.6, 0, -10.0, -3.6, 1.76, 0]), box([-7.6, 0, -16.6, -3.6, 1.76, -12.3]), box([-7.6, 0, -12.3, -3.6, 1.2, -10.0]), {box: [-7.6, 1.2, -12.3, -3.6, 1.76, -10.0], only: /sluice0|water/}, box([-7.6, 1.76, -3.2, -3.4, 3.1, 0])]},
  monster: {crop: [[0.07, 0.12, 0.34, 0.6]], focus: [-7.2, 1.6, -7, -3.6, 6, -3.6], from: [[0.47, 0], [1.2, 0.1], [-0.3, 0.1], [0.47, 0.8]], replaces: [box([-7.6, 1.76, -7.5, -3.66, 5.9, -2.2]), {only: /goo jaw|Goo Sluice · lump/}, {box: [-7.6, 1.76, -9.9, -4.9, 4.6, -7.4], only: /artGoo:goo0|goo0>(stone|round|seed)/, not: KEEP}]},
  hand: {crop: [[0.26, 0, 0.62, 0.36]], focus: [-4.4, 3.3, -6.2, 0.3, 5.9, -3.8], from: [[0, 0], [0.7, -0.2], [-0.7, 0.1], [0, -0.8]], replaces: [box([-4.3, 3.0, -7.9, 0.45, 5.95, -2.5])]},
  falls: {crop: [[0.34, 0.38, 0.5, 0.65]], focus: [-5.6, 1.2, -16.3, -3.8, 5, -7.4], from: [[0.9, 0.1], [1.5, 0.1], [0.3, 0.2], [1.57, 0.8]], replaces: [box([-7.6, 1.76, -10.1, -3.6, 5, -7.4]), box([-7.6, 1.76, -16.6, -3.6, 5, -12.3]), {box: [-7.6, 1.76, -12.3, -3.6, 5, -10.1], only: /sluice0|water/}]},
  pipes: {crop: [[0.36, 0.17, 0.72, 0.66], [0.6, 0.15, 1, 0.3]], focus: [-4.6, 0, -16.6, 4.2, 5.4, -5], from: [[0, 0.05], [0.5, 0.1], [-0.5, 0.1], [0, 1]], replaces: [{box: [-7.7, 1.76, -16.6, 4.4, 10.9, 0.5], only: /sluice0/}, box([0.4, 3.0, -16.6, 4.2, 10, -4.2]), box([-3.6, 3.0, -16.6, 0.6, 10, -7.9]), {box: [-4.7, 0, -16.9, 1.4, 5.2, -15.9], only: /sluice0/}]},
  lamps: {crop: [[0.6, 0, 0.96, 0.43]], focus: [0, 3, -5, 2.8, 5.2, -2.2], from: [[0, -0.1], [0.7, -0.4], [-0.7, -0.4], [0, -1.2]], replaces: [box([0.1, 2.75, -5.0, 3.2, 6.6, -0.4]), box([1.2, 3.0, -16.4, 3.3, 4.7, -0.4]), {box: [-0.1, 2.6, -14.5, 3.3, 5.6, -0.5], only: /Nightsilk/}]},
  nightsilk: {crop: [[0.6, 0.47, 0.88, 1]], focus: [0.5, 0, -7, 2.3, 2.8, -3], from: [[-0.4, 0.2], [0.6, 0.3], [-1.3, 0.2], [2.6, 0.3]], replaces: [{box: [0.45, -0.05, -14.3, 2.5, 4.6, -0.5], only: /Nightsilk/}, box([0.45, 0.02, -13.7, 2.3, 2.9, -0.7])]},
  cabinet: {crop: [[0.88, 0.33, 1, 0.92]], focus: [3.2, 0, -5.9, 4.3, 3.3, -2.5], from: [[-1.57, 0.05], [-1, 0.2], [-2.1, 0.2], [-1.57, 0.7]], replaces: [{box: [2.9, -0.05, -5.95, 4.3, 3.75, -2.4], only: /Nightsilk/}, box([3.1, -0.05, -5.9, 4.3, 3.75, -2.45])]},
  cups: {crop: [[0.16, 0.54, 0.3, 0.98]], focus: [-3.8, 0, -4.1, -2.5, 2.2, -2.7], from: [[0.75, 0.1], [0, 0.1], [1.6, 0.2], [3.6, 0.2]], replaces: [{only: /fig_geyser/}, {box: [-3.8, 0, -4.2, -2.4, 0.62, -2.7], only: /plinth_/}]},
  stories: {crop: [[0, 0.8, 0.17, 1], [0.77, 0.6, 0.97, 0.98], [0.76, 0.33, 0.9, 0.5]], focus: [1.2, 0.3, -5, 2.4, 2.1, -3], from: [[0, 0.15], [0.7, 0.3], [-0.7, 0.3], [2.6, 0.3]], replaces: []},
}
