// Which part of the picture each piece is responsible for, and what it takes away from the old room as soon as it is `ready`. Words: little-lagoon/regions.mjs.
// Guests of the park who happened to stand here when the room was frozen. They walk on in the game.
export const GUESTS = {only: /fig_|people/, not: /host /}
export const REGIONS = {
  shell: {crop: [[0.2, 0.84, 0.75, 1], [0, 0, 0.35, 0.2]], focus: [-9, -0.1, -9.2, 6, 0.3, -2], from: [[0, 0.3], [0.6, 0.5], [-0.6, 0.5], [0, 1.4]], replaces: [{box: [-13, -0.4, -21, 11, 0.06, 1]}, {box: [-13, 7.6, -21, 11, 10, 1]}]},
  curtains: {crop: [[0.36, 0, 1, 0.75]], focus: [-6.5, 0.6, -13, 8, 8, -8], replaces: [{box: [-5.6, 0.6, -21, 11, 9, -10.4]}, {box: [6.2, 0.06, -10.4, 11, 7.6, -7.6]}]},
  rails: {crop: [[0, 0, 0.5, 0.31], [0.63, 0, 1, 0.3]], replaces: [{box: [-13, 5.6, -10.4, -1.9, 7.6, -7.6]}, {box: [2.8, 5.6, -10.4, 11, 7.6, -7.6]}]},
  arch: {crop: [[0.26, 0.22, 0.94, 0.78]], replaces: [{box: [-4.7, 0.95, -10.4, 5.4, 6.4, -9.55]}]},
  eyes: {crop: [[0.22, 0.25, 0.4, 0.69], [0.75, 0.25, 1, 0.69]], replaces: [{box: [-5.8, 1.6, -10.4, -4, 5.6, -9.4]}, {box: [4.7, 1.6, -10.4, 7, 5.6, -9.4]}]},
  crown: {crop: [[0.45, 0.04, 0.7, 0.32]], replaces: [{box: [-1.9, 5, -10.4, 2.8, 7.6, -8.4]}]},
  star: {crop: [[0.48, 0.36, 0.68, 0.78]], replaces: [{box: [-1.3, 0.72, -12.2, 2, 5, -9.7]}]},
  puppet: {crop: [[0.67, 0.47, 0.8, 0.68]], replaces: [{box: [2, 0.7, -12.4, 4.4, 4.2, -10.3]}]},
  stage: {crop: [[0.21, 0.72, 1, 0.9]], replaces: [{box: [-6, 0.06, -14, 9, 0.75, -8.8]}, {box: [-6, 0.06, -10, 9, 1.3, -8.3]}]},
  mask: {crop: [[0, 0.15, 0.27, 0.81]], replaces: [{box: [-13, 0.06, -10.6, -4.9, 6.9, -8.6]}]},
  wings: {crop: [[0.01, 0.36, 0.25, 0.79]], replaces: [{box: [-13, 0.06, -21, -5.4, 6.9, -10.6]}]},
  seats: {crop: [[0, 0.68, 0.4, 1], [0.66, 0.48, 1, 1]], focus: [-4, 0, -4.6, 2, 2, -1.6], replaces: [{box: [-13, 0.06, -8.6, 11, 5, 1]}]},
  house: {crop: [[0, 0, 1, 1]], from: [[0, 0.6], [0.7, 0.5], [-0.7, 0.5], [3.14, 0.4]], focus: [-10.5, 0, -9, 8.5, 7.5, 4.8], replaces: [{box: [-11, -0.2, -13.2, 9, 8, 4.9]}]}, // the hall behind the camera, not in the picture
}
