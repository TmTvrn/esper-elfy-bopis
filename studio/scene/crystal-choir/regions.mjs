// Which part of the picture each piece is responsible for, and what it takes away from the old room as soon as it is `ready`. Words: little-lagoon/regions.mjs.
export const GUESTS = {only: /fig_|people|guest_/, not: /host /}
export const REGIONS = {
  shell: {crop: [[0, 0.7, 1, 1], [0, 0, 0.35, 0.6]], focus: [-4.9, 0, -11.4, 4.4, 4, 2], replaces: [{box: [-4.95, -0.2, -11.5, 4.5, 0.05, 4.5], only: /choir floor|trail2 · still/}, {box: [-5.05, 0.02, -11.5, -4.55, 5.75, -2.05], only: /walls_cloud|toys42>Gyreway/}]},
  crown: {crop: [[0, 0, 1, 0.45]], from: [[0, -0.5], [0.6, -0.5], [-0.6, -0.5], [0, -1.4]], replaces: [{box: [-5, 3.2, -9.9, 4, 6.2, 3], only: /details2|lid2>box/}, {box: [-4.84, 2.3, -8.6, -1.9, 6, -3], only: /stepped gate|choir light|trail2/}]},
  gate: {crop: [[0.16, 0.44, 0.38, 0.87]], replaces: [{box: [-4.6, -0.1, -8.4, -1.9, 3, -4.7], only: /toys42/, not: /visitor/}]},
  wares: {crop: [[0, 0.36, 0.21, 0.85]], replaces: [{box: [-4.95, 0.02, -6.4, -3.6, 3.6, -2.5], only: /toys42|walls_cloud/, not: /visitor/}]},
  racks: {crop: [[0.7, 0.3, 1, 1]], replaces: [{box: [3.4, -0.05, -7.65, 4.6, 4.3, 0.75], only: /fit2>|details2>(box|post|spire|stone)|trail2/, not: /goods|cards/}, {box: [-0.85, -0.05, -7.45, 0.35, 1.62, -4.05], only: /fit2>|details2>(box|post)/, not: /goods|cards/}]},
  keeper: {crop: [[0.4, 0.44, 0.58, 0.96]], replaces: [{box: [-0.85, 0.05, -7.45, 0.35, 3.2, -3.6], only: /chime keeper|toys42|fit2>(spire|post|box|shelf light)|details2>(post|box)/, not: /goods/}]},
  alcove: {crop: [[0.35, 0.33, 0.48, 0.74]], replaces: [{box: [-4.6, 0.05, -11.95, -0.6, 5.75, -10.3], only: /toys42|people2>Gyreway|walls_cloud/}]},
  window: {crop: [[0.48, 0.33, 0.66, 0.75]], replaces: [{box: [-0.62, 0.02, -12, 4.13, 5.75, -9.7], only: /toys42|walls_cloud/}]},
  columns: {crop: [[0.64, 0.25, 0.78, 0.8]], replaces: [{box: [4.03, 0.02, -10.65, 4.5, 5.6, -7.55], only: /walls_cloud/}, {box: [3.2, 0.02, -9.8, 4.2, 2.6, -8.5], only: /case_tide/},
  {box: [-4.6, -0.02, -10.9, -3.6, 2.4, -9.5], only: /case_cloud/}]},
  crystals: {crop: [[0, 0.75, 0.15, 1]], replaces: []},
}
