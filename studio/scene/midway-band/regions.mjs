// Which part of the picture each piece is responsible for, and what it takes away from the old room as soon as it is `ready`. Words: little-lagoon/regions.mjs.
export const GUESTS = {only: /fig_|people|guest_/, not: /host /}
const BAND = /Quintet|clockwork|artMidway|midway wheel|chasing bulbs|key ring|tied velvet wings/i
export const REGIONS = {
  shell: {crop: [[0, 0.4, 1, 1]], focus: [-3.6, 0, -6.4, 4.3, 5, -2.2], replaces: [{box: [-3.5, -0.1, -6.4, 4.25, 4.7, -2.3]}, {box: [-6, -0.1, -7, 9.6, 5.6, 5], only: BAND}]},
  marquee: {crop: [[0.17, 0.22, 0.73, 0.45]]},
  curtains: {crop: [[0.17, 0.3, 0.35, 0.8], [0.6, 0.3, 0.76, 0.8]]},
  maestro: {crop: [[0.4, 0.34, 0.68, 0.9]]},
  rail: {crop: [[0, 0.8, 1, 1]], focus: [-1.6, 0.4, -3, 1.5, 1, -2.4]},
  fountain: {crop: [[0.03, 0.42, 0.26, 0.87]]},
  wheel: {crop: [[0.25, 0, 0.92, 0.25]], from: [[0, -0.5], [0.6, -0.3], [-0.6, 0.3], [0, -1.4]]},
  players: {crop: [[0.22, 0.45, 0.44, 0.82], [0.54, 0.45, 0.74, 0.82]], focus: [-2.6, 0.4, -5.6, 2.8, 2.6, -4]},
  pad: {crop: [[0.31, 0.55, 0.45, 0.84]]},
  drums: {crop: [[0.54, 0.6, 0.71, 0.82]]},
  horn: {crop: [[0.67, 0.47, 0.88, 0.84]]},
  house: {crop: [[0, 0.1, 0.2, 0.85], [0.7, 0.3, 1, 0.8]], focus: [-5.1, 0, -6.3, 9.1, 5, -2.6], replaces: [{box: [-5.2, -0.1, -6.35, -3.4, 4.2, -5.6], only: /:midway1>|:shell1>/, not: /plain-text/}, {box: [4.22, 0, -6.34, 9.12, 4.9, -5.9], only: /walls_midway/}]},
  lamps: {crop: [[0, 0, 0.25, 0.45], [0.7, 0, 1, 0.45]]},
}
