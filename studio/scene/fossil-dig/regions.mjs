// Which part of the picture each piece is responsible for, and what it takes away from the old room as soon as it is `ready`. Words: little-lagoon/regions.mjs.
// Guests of the park who happened to stand here, the great arch the camera stands under, and the painted sun shafts of the old room.
export const GUESTS = {only: /fig_(?!the_forgotten)|guest_|crew_host|people|Light shafts|light on the arch/, not: /host /}
const OLD = /fit:details0|^:details0|fit:props0>skin 02-01/,
  SHELVES = /^:fit0>(box|post|stone|shelf)/
export const REGIONS = {
  shell: {crop: [[0.25, 0.34, 0.86, 0.6], [0, 0.78, 0.25, 1], [0.7, 0.78, 1, 1]], focus: [-8.4, -0.1, -10.1, 5.6, 5.4, -4], from: [[0, 0.3], [0.6, 0.5], [-0.6, 0.5], [0, 1.4]], replaces: [{box: [-8.45, -0.05, -10.1, 5.7, 0.06, 3.1], only: OLD}, {box: [-8.5, 2.4, -10.1, 5.7, 5.5, -9], only: OLD}, {box: [-7.8, 4.7, -5.5, 2.3, 5.4, -5.1], only: OLD}, {box: [-7.8, 4.7, -5.5, 2.3, 5.4, -5.1], only: /^:props0>box/}]},
  canopy: {crop: [[0, 0, 1, 0.42]], focus: [-9.6, 4.6, -10, 5.6, 5.6, 1], from: [[0, -0.3], [0.7, -0.5], [-0.7, -0.5], [0, -1.3]], replaces: [{only: /folded canopy/}, {box: [-8.5, 5.2, -10.1, 5.7, 5.6, 3.1], only: /^:lid0>box/}, {box: [-10.4, 3.6, -10.1, -8.3, 5.7, -0.4], only: /lid_base|pendant_dig/}]},
  westwall: {crop: [[0, 0.2, 0.31, 0.84]], from: [[0.8, 0.1], [1.57, 0.1], [2.4, 0.2], [1.57, 0.5]], replaces: [{box: [-10, -0.05, -9.95, -8.3, 5, -0.3], only: OLD}]},
  eastrock: {crop: [[0.78, 0.18, 1, 0.92]], from: [[-0.8, 0.1], [-1.57, 0.1], [-2.4, 0.2], [-1.57, 0.5]], replaces: [{box: [3.4, -0.7, -9.95, 6, 4.8, -2.9], only: OLD}, {box: [3.4, -0.3, -6.5, 5.3, 1.6, -3.35], only: /^:(props0|cave0)>(stone|box)/}]},
  skeleton: {crop: [[0.04, 0, 0.8, 0.42]], replaces: [{box: [-7.7, 3, -5.6, 1.15, 5.45, -0.5], only: OLD}]},
  skull: {crop: [[0.62, 0, 1, 0.27]], focus: [0.2, 3.2, -3.9, 3.5, 5.2, -1.8], from: [[0, 0.05], [0.7, 0], [-0.7, 0], [Math.PI, 0.1]], replaces: [{box: [0.3, 3, -3.4, 3.8, 5.45, -0.9], only: OLD}, {box: [1.1, 3, -4.6, 3.8, 5.45, -0.9], only: OLD}]},
  forgotten: {crop: [[0.73, 0.5, 0.99, 0.95]], from: [[0, 0.15], [-0.9, 0.3], [-1.57, 0.1], [Math.PI, 0.3]], replaces: [{only: /fig_the_forgotten/}]},
  table: {crop: [[0.16, 0.69, 0.74, 1]], replaces: [{box: [-3.8, -0.1, -4.4, 1.2, 1.5, -2.6], only: OLD}, {box: [-3.8, 1.38, -4.4, -2.45, 1.72, -2.6], only: OLD}, {box: [-3.7, -0.1, -4.2, 0.9, 2.8, -2.7], only: SHELVES}]},
  tray: {crop: [[0.27, 0.48, 0.67, 0.72]], replaces: [{box: [-2.6, 1.42, -4.4, 1, 2.7, -2.6], only: OLD}, {box: [-2.35, 1.45, -4.2, 1, 2.6, -2.7], only: /^:props0>(box|post|stone)/}]},
  tools: {crop: [[0.21, 0.44, 0.33, 0.72], [0.6, 0.52, 0.74, 0.83]], replaces: [{box: [-3.7, 1.4, -4.2, -2.35, 2.6, -2.7], only: /^:(props0|details0|fit0)>(box|post|stone)/}, {box: [0.2, 0.9, -3.4, 1, 2.4, -2.6], only: /details0|props0>(box|post|stone)/}]},
  counter: {crop: [[0.29, 0.44, 0.38, 0.68], [0.68, 0.44, 0.8, 0.82]], replaces: [{box: [-5.9, -0.05, -10, 5.4, 3.4, -8.65], only: OLD}, {box: [-5.7, -0.1, -10, 5.2, 3.3, -8.9], only: SHELVES}]},
  usher: {crop: [[0.11, 0.6, 0.22, 0.85]], replaces: [{only: /host usher/}]},
}
