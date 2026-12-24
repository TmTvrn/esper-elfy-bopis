// Which part of the picture each piece is responsible for, and what it takes away from the old room as soon as it is `ready`.
//   crop      parts of the picture, [left, top, right, bottom] from 0 to 1. The first is the main one.
//   focus     a box to look at in the four small views, when the whole piece would be too small, and `from`: where from, turn and height
//   of        a part of a piece that has its own owner, with its own sheet
//   replaces  boxes [x0, y0, z0, x1, y1, z1] in the room's frame. `only` and `not` choose by the name of the old thing.
const LIVING = /host |people|fig_|jelly/
// Guests of the park who happened to stand here when the room was frozen. They walk on in the game.
export const GUESTS = {only: /fig_|people/, not: /host /}
export const REGIONS = {
  floor: {focus: [-2, -0.1, -3.4, 2.4, 0.3, 0], from: [[0, 0.5], [0.5, 0.35], [-0.6, 0.35], [0, 1.4]], crop: [[0, 0.66, 0.88, 1]], replaces: [{box: [-7, -0.3, -18, 9, 0.06, 0.6]}, {box: [2.2, -0.3, -2.4, 9, 5.2, 0.6]}]},
  ceiling: {focus: [-1.4, 2.4, -5.2, 1.8, 4, -2.2], from: [[0, -0.3], [0.7, -0.5], [-0.7, -0.5], [0, -1.3]], crop: [[0.27, 0, 0.77, 0.32]], replaces: [{box: [-1.9, 2.2, -6.5, 2.35, 5.2, 0.6]}, {box: [-5.6, 2.9, -12, 3.2, 5.2, -6.5]}, {only: /ripplePanel|lagoonShaft|lagoonLightPool/}]},
  crystals: {
    focus: [-4, 1.6, -4.4, -1.6, 3.6, -2.2], from: [[0, 0], [0.7, -0.3], [-0.5, -0.4], [0, -1.2]],
    crop: [[0, 0, 0.36, 0.36], [0.66, 0, 0.95, 0.36]],
    replaces: [{box: [-7, 0.06, -4.2, -3.55, 5.2, 0.6], not: LIVING}, {box: [-7, 1.95, -6.5, -1.9, 5.2, 0.6]}, {box: [2.35, 2.1, -6.5, 9, 5.2, -2.4]}, {box: [3.1, 0.06, -4.6, 9, 5.2, -2.4], only: /lagoon0/}, {only: /cut agate arch/}],
  },
  submarine: {crop: [[0, 0.38, 0.34, 0.86]], replaces: [{box: [-4.1, 0.06, -4.3, -1.1, 1.95, -2.4], not: LIVING}]},
  table: {crop: [[0.3, 0.46, 0.72, 0.8]], replaces: [{box: [-1.6, 0.06, -5.25, 1.66, 2.2, -2.6], not: LIVING}]},
  sniffle: {crop: [[0.02, 0.22, 0.33, 0.62]], replaces: [{box: [-5.8, 0.06, -12, -2.6, 4.8, -4.2], not: /people|fig_/}]},
  shelves: {crop: [[0.31, 0.24, 0.65, 0.56]], replaces: [{box: [-2.6, 0.06, -18, 3.2, 4, -6.6], not: /people|fig_/}, {box: [-2.6, 0.06, -6.6, 1.6, 4, -5.25], not: LIVING}]},
  washroom: {crop: [[0.63, 0.24, 0.94, 0.76]], replaces: [{box: [1.6, 0.06, -6.6, 3.2, 3, -3.2], not: LIVING}, {box: [4.4, 0.06, -12, 9, 3.2, -4.7], not: LIVING}, {box: [3.4, 2.3, -7.6, 4.4, 3.1, -6], only: /water0/}]},
  crew: {crop: [[0.29, 0.38, 0.65, 0.76]], replaces: [{box: [-2.4, 0.06, -6.6, 1.6, 2.2, -3], only: LIVING}]},
  // jobs inside a piece
  post: {of: 'floor', crop: [[0.86, 0, 1, 1]], focus: [1.6, 0, -2, 2.9, 2.6, 0], from: [[-1.2, 0.1], [-0.5, 0.3], [-1.9, 0.2], [0.1, 0.1]]},
  cushions: {of: 'submarine', crop: [[0.03, 0.38, 0.31, 0.73]], focus: [-3.4, 0.4, -3.9, -1.4, 1.95, -2.7]},
  door: {of: 'sniffle', crop: [[0.17, 0.22, 0.33, 0.62]], focus: [-4.6, 0, -8.6, -2.9, 3.4, -6.6]},
  left: {of: 'sniffle', crop: [[0, 0.3, 0.2, 0.68]], focus: [-4.8, 0.1, -6.6, -3.6, 2.7, -4.2]},
  boats: {of: 'table', crop: [[0.37, 0.44, 0.66, 0.79]], focus: [-1, 0, -4.1, 1.7, 1.5, -2.9]},
}
