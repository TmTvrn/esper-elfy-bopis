// Which part of the picture each piece is responsible for, and what it takes away from the old room as soon as it is `ready`. Words: little-lagoon/regions.mjs.
export const GUESTS = {only: /fig_|people|guest_/, not: /host /}
export const REGIONS = {
  shell: {crop: [[0, 0, 1, 1]], replaces: [{box: [-8.7, 0.0, -17, -8.1, 6, 0.6], only: /trail2|Facade|cloud2>stone|quilts/, not: /goods/}, {box: [-8.7, 2.1, -9.2, -7.9, 6, 0.6], only: /cloud2/}, {box: [4.95, 0.02, -12.05, 6.1, 6, 0.1], only: /walls_cloud|cloud2|trail2/}, {box: [-8.5, -0.2, -18.2, 5.0, 0.055, 0.5], only: /trail2|structure/}]},
  canopy: {crop: [[0, 0, 1, 0.42]], from: [[0, -0.6], [0.6, -0.5], [-0.6, -0.5]], replaces: [{box: [-8.6, 2.05, -12.5, 5.3, 6.1, 0.9], only: /artCloud|cloud2|drifting|sleepy sprout|details2/, not: /goods|BABY/}, {box: [-8.6, 2.4, -18.3, 5.0, 6.1, -12.5], only: /artCloud|cloud2|drifting|details2|lid|shell2|pendant/}]},
  lanterns: {crop: [[0.15, 0, 0.85, 0.5]], replaces: []},
  pit: {crop: [[0.3, 0.6, 0.72, 0.96]], replaces: [{box: [-2.2, 0.0, -7.7, 3.4, 0.95, -2.2], only: /cloud2/}, {box: [-2.6, 0, -8, 4.1, 0.13, -1.2], only: /cloud2|trail2/}]},
  throne: {crop: [[0.39, 0.38, 0.62, 0.7]], replaces: [{box: [-1.4, 0.2, -7.6, 2.5, 2.7, -4.9], only: /cloud2/}]},
  racks: {crop: [[0.62, 0.25, 1, 0.75]], replaces: [{box: [4.15, 0.0, -5.4, 5.0, 2.4, -2.9], only: /fit2|cloud2|trail2/}, {box: [-5.9, 0.0, -9.6, 2.65, 2.05, -8.2], only: /fit2|cloud2/, not: /cards/}]},
  stand: {crop: [[0, 0.3, 0.16, 0.76]], replaces: [{box: [-7.5, 0.05, -8.0, -4.9, 2.4, -5.2], only: /cloud2|artCloud|FUZZY|sign/i, not: /goods/}]},
  corners: {crop: [[0, 0.5, 1, 1]], replaces: [{box: [-4.4, 0, -4.4, -1.1, 0.4, -2.2], only: /cloud2|shell2>box|trail2/}, {box: [2.4, 0, -3.2, 3.9, 0.47, -1.6], only: /plinth|cloud2/}, {box: [2.4, 0, -10.2, 3.9, 0.47, -8.7], only: /plinth/}, {box: [-7.3, 0.02, -2.4, -4.5, 0.41, -0.9], only: /cloud2>box/}, {box: [-8.7, 0.3, -10.2, -7.7, 3, -7.35], only: /cloud2/}]},
  fort: {crop: [[0.1, 0.3, 0.6, 0.6]], replaces: [{box: [-8.6, 0.0, -20, -0.2, 2.3, -10.3], only: /cloud2/}, {box: [-1, 0.0, -14.4, 2.45, 2.2, -10.2], only: /cloud2>(seed|round|post|dome|spire)|quilts/}, {box: [-7.2, 0.0, -9.8, -5.52, 2.6, -8.2], only: /cloud2/}, {box: [2.45, 0.47, -9.9, 3.9, 2.3, -8.0], only: /cloud2|artCloud/}, {box: [-0.6, 0, -13.6, 4.4, 0.12, -9.6], only: /cloud2|trail2/}, {box: [-8.9, 0, -18.5, -7.9, 6, -16.6], only: /walls_cloud|cloud2|trail2|quilts/}]},
  back: {crop: [[0.1, 0.25, 0.68, 0.6]], replaces: [{box: [-8.6, 0.0, -18.4, 4.9, 6, -17.2], only: /fit2|cloud2|walls_cloud|quilts|shell2>box/}, {box: [4.8, 0.02, -18.1, 5.9, 6, -11.95], only: /walls_cloud|trail2|cloud2|quilts/}, {box: [2.4, 0.02, -17.2, 5.2, 2.6, -12.05], only: /cloud2>(seed|round)/}]},
}
