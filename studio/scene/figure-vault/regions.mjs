// Which part of the picture each piece is responsible for, and what it takes away from the old room as soon as it is `ready`. Words: little-lagoon/regions.mjs.
// Guests of the park who happened to stand here when the room was frozen. They walk on in the game.
export const GUESTS = {only: /fig_|people|guest_/, not: /host /}
const VAULT = /Figure Vault|skin 03-06|Vault crown/
export const REGIONS = {
  shell: {crop: [[0, 0.62, 1, 1], [0.2, 0.33, 0.8, 0.64]], focus: [-4, 0, -7.7, 7, 4.6, 0.4], from: [[0, 0.35], [0.4, 0.5], [-0.4, 0.5], [0, 1.4]], replaces: [{box: [-4, 0.05, -7.66, 7, 0.1, 0.36], only: /pave_collect|floor shadows|floor caustics|seven moulds/}, {box: [-2.8, 2.2, -7.4, 5.8, 4.6, -7.1], only: VAULT}]},
  ceiling: {crop: [[0, 0, 0.45, 0.42], [0.62, 0, 1, 0.42]], focus: [-4, 4.2, -7.4, 7, 4.8, 0.2], from: [[0, -0.5], [0.6, -0.6], [-0.6, -0.6], [0, -1.4]], replaces: [{box: [-4.1, 4.5, -7.8, 7.1, 4.82, 0.4], only: /details1>box|seven moulds/}]},
  west: {crop: [[0, 0.14, 0.25, 0.84]], focus: [-4, 0, -7.4, -3.4, 4.6, -3.2], from: [[1.57, 0.05], [1.1, 0.15], [2.0, 0.15], [1.57, 0.9]], replaces: []},
  east: {crop: [[0.76, 0.3, 1, 0.84]], focus: [6.3, 0, -7.6, 7, 4.6, -3], from: [[-1.57, 0.05], [-1.1, 0.15], [-2.0, 0.15], [-1.57, 0.9]], replaces: []},
  crown: {crop: [[0.28, 0.2, 0.76, 0.47]], from: [[0, -0.25], [0.8, -0.35], [-0.8, -0.35], [0, -1.2]], replaces: [{box: [-4.1, 3.85, -7.05, 7.1, 4.72, -2.9], only: /Figure Vault/}, {only: /Vault crown/}, {box: [-3.5, 0.05, -7.6, 6, 4.6, -1], only: /spotlights/}]},
  sign: {crop: [[0.36, 0.02, 0.78, 0.3]], from: [[0, -0.1], [0.6, -0.2], [-0.6, -0.2], [0, -0.7]], replaces: [{box: [-0.9, 3.85, -3.3, 3.2, 4.65, -2.3], only: VAULT}]},
  case: {crop: [[0.18, 0.6, 0.94, 0.98], [0.53, 0.5, 0.64, 0.66]], focus: [-1.7, 0.1, -4.2, 4.7, 2.6, -3.1], replaces: [{box: [-1.8, 0, -3.42, 4.8, 1.85, -3.05], only: /fit1>|seven moulds/}, {box: [-1.8, 0.1, -4.2, 4.8, 2.5, -3.05], only: VAULT}, {box: [-1.8, 1.4, -4.2, 4.8, 1.9, -3.05], only: /fit1>box/}, {box: [1.1, 1.55, -3.8, 1.9, 2.3, -3.5], only: /fit1>(post|box)/}, {box: [1.4, 0.2, -3.8, 1.6, 1.9, -3.4], only: /fit1>box/}, {box: [-1.8, 0, -4.2, -1.465, 1.9, -3.05], only: /fit1>box/}, {box: [4.465, 0, -4.2, 4.8, 1.9, -3.05], only: /fit1>box/}]},
  gallery: {crop: [[0.22, 0.38, 0.78, 0.66]], focus: [-2.8, 2.1, -7.2, 5.8, 3.9, -6.2], replaces: [{box: [-3.9, 1.9, -7.6, 6.9, 4.6, -4.4], only: /Figure Vault|skin 03-06/}, {box: [-2.8, 2.13, -7.4, 5.8, 3.4, -6.5], only: /fit1>/}]},
  hero: {crop: [[0.45, 0.36, 0.6, 0.62]], replaces: []},
  trio: {crop: [[0.23, 0.39, 0.47, 0.6]], replaces: []},
  troupe: {crop: [[0.55, 0.42, 0.78, 0.61]], replaces: []},
  shelves: {crop: [[0.9, 0.5, 1, 0.9]], focus: [-2.8, 0, -7.4, 6.5, 2.6, -0.1], from: [[0, 0.1], [1.57, 0.15], [3.14, 0.15], [0, 0.9]], replaces: [{box: [-2.8, 0, -7.4, 5.8, 3.4, -6.5], only: /fit1>/}, {box: [-1.8, 0, -4.2, 4.8, 1.9, -3.446], only: /fit1>(box|post|shelf light)/}, {box: [5.75, 0, -3.2, 6.45, 2.7, -0.1], only: /fit1>|Green/}]},
  editions: {crop: [[0.2, 0.67, 0.55, 0.92], [0.55, 0.67, 0.92, 0.92]], focus: [-1.5, 0.3, -3.5, 1.5, 1.6, -3.1], from: [[0, 0.05], [0.5, 0.15], [-0.5, 0.15], [0, 0.6]], replaces: []},
}
