// Which part of the picture each piece is responsible for, and what it takes away from the old place as soon as it is `ready`. Words: little-lagoon/regions.mjs.
// the park's own guests on the square, and everything behind the walls that only adds weight to the drawing
export const GUESTS = {only: /fig_|people|guest_|:trains|Canopy Dining|starpost0|jewelry2|wands2|curio2|sound2|burger1/, not: /host /}
const WALK = [-9.9, -0.3, -21, 5.9, 0.35, 8]
export const REGIONS = {
  floor: {crop: [[0.1, 0.62, 1, 1]], replaces: [{box: WALK, only: /L00|Split seed arch|channel|water|pave|:Site>box|ribbon|banks and paving/}]},
  viaduct: {crop: [[0, 0.33, 1, 0.78]], replaces: [{only: /Front piers|Night Circuit/}, {box: [-40, 2, -15, 40, 5.62, -13], only: /Westbound/}, {box: [-20, 3.0, -15.4, 20, 6.2, -12.6], only: /Split seed arch/}]},
  sign: {crop: [[0.31, 0.06, 0.71, 0.37]], replaces: [{only: /emboss/}, {box: [-14, 8, -36.5, 11, 24, -33], only: /Westbound/}]},
  lotus: {crop: [[0.33, 0.4, 0.68, 0.72]], replaces: [{box: [-11.5, 0.02, -40, 7.5, 7, -17.4], only: /Split seed arch/}]},
  garden: {crop: [[0, 0.55, 0.4, 1], [0.88, 0.5, 1, 1]], replaces: [{box: [-16.5, -0.3, -19, -9.6, 5.4, 6], only: /Split seed arch|bench_out|bin1|artParking|Meadow|meadowgrass|dapple/}, {box: [-10, -0.3, -15.5, 6, 5, 6], only: /Split seed arch|dapple|planter_out/}, {box: [5.6, -0.3, -16, 14.4, 5, 6], only: /Split seed arch|meadowgrass|drift|lamp_out|Meadow|dapple/}, {box: [-10, 3, -16, -4, 5, -12], only: /artParking/}]},
  facade: {crop: [[0, 0, 0.36, 0.36], [0.66, 0, 1, 0.36]], replaces: [{box: [-44, 5.3, -36.6, 40, 20.05, -31.5], only: /Westbound|land crests|Facade>box/}, {box: [-44, 17, -36, 40, 24, -31], only: /Cliff walk|:Site|propsout/, not: /mountain|steps/i}]},
  stalls: {crop: [[0.14, 0.45, 0.34, 0.72], [0.65, 0.45, 0.82, 0.72]], replaces: [{box: [-15.5, 0.02, -19.6, -7.6, 4.6, -15.9], only: /Split seed arch|signs_|Gate · rind|:Site>/}, {box: [3.6, 0.02, -19.6, 11.6, 4.6, -15.9], only: /Split seed arch|signs_|Gate · rind|:Site>/}]},
  figures: {crop: [[0.24, 0.6, 0.41, 0.85], [0.66, 0.56, 0.95, 0.95]], replaces: [{only: /Under the express/}]},
  coaches: {crop: [[0.68, 0.12, 1, 0.37]], replaces: []},
}
