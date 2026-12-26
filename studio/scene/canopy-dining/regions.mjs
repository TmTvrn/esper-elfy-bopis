// Which part of the picture each piece is responsible for, and what it takes away from the old room as soon as it is `ready`. Words: little-lagoon/regions.mjs.
export const GUESTS = {only: /fig_|people2|guest_/, not: /host /}
export const REGIONS = {
  floor: {crop: [[0.2, 0.6, 0.8, 1]], replaces: [{only: /Dining .*(floor|medallion|penumbra)/}, {box: [-1, -0.3, -4, 34, 0.05, 3.7], only: /pave_market/}]},
  canopy: {crop: [[0, 0, 1, 0.45]], replaces: [{only: /flowering canopy/}, {box: [-1, 3.3, -3.9, 34, 5, 3.85], only: /^:(lid1|shell1|details1)/}]},
  blossom: {crop: [[0.33, 0, 0.78, 0.32]], replaces: []},
  bells: {crop: [[0.2, 0.05, 0.7, 0.45]], replaces: []},
  tables: {crop: [[0, 0.4, 1, 1]], replaces: [{only: /Dining .*(terrace|chairs)/}]},
  wall: {crop: [[0.68, 0.1, 1, 0.75]], replaces: [{box: [-1, 0.05, 3.3, 34, 3.2, 3.75], only: /Loop · west/}, {box: [-1, 0.05, 3.3, 34, 4.6, 4.2], only: /^:?(Facade|shell1)|Facade>box|Loop · south/}]},
  sign: {crop: [[0.58, 0.28, 0.74, 0.46]], replaces: [{box: [5.2, 1.7, 2.2, 5.9, 2.4, 2.9], only: /fit1/}]},
  cast: {crop: [[0.16, 0.4, 0.74, 0.7]], replaces: [{only: /Dining .*families/}]},
  meals: {crop: [[0, 0.55, 0.2, 0.8], [0.72, 0.6, 1, 0.9]], replaces: []},
  wheel: {crop: [[0, 0.1, 0.4, 0.75]], replaces: []},
  corner: {crop: [[0.85, 0.1, 1, 0.65]], replaces: []},
}
