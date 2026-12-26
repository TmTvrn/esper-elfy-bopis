// Which part of the picture each piece is responsible for. Words: little-lagoon/regions.mjs. What it takes away from the old room stands beside the
// pieces, in park/src/lands/star-post/checkouts/clear.mjs, because the park needs the same list.
import {CLEARS} from '/src/lands/star-post/checkouts/clear.mjs'
// Guests who really stand here stay in the picture. Nobody is hidden.
export const GUESTS = {only: /(?!)/}
const from = {
  low: [[Math.PI + 0.3, 0.2], [Math.PI - 0.6, 0.35], [-Math.PI / 2, 0.25], [0.2, 0.3]], // from the camera's side, the camera looks toward +z
  under: [[Math.PI, -0.5], [Math.PI + 0.7, -0.3], [-Math.PI / 2, -0.35], [0, -0.4]],
}
const R = {
  floor: {crop: [[0, 0.62, 1, 1]], focus: [-1.2, -0.05, -0.2, 4.6, 0.3, 4.2], from: [[Math.PI, 0.6], [Math.PI, 1.45], [2.4, 0.4], [0, 0.5]]},
  walls: {crop: [[0.62, 0.2, 1, 0.72]], focus: [-3.4, 0, 8.9, 5.6, 4.6, 10.1], from: [[Math.PI, 0.05], [2.5, 0.1], [3.9, 0.1], [0, 0.05]]},
  ceiling: {crop: [[0.7, 0, 1, 0.3], [0, 0, 0.2, 0.3]], focus: [-5.5, 4.1, -2, 9, 4.6, 9.9], from: from.under},
  rings: {crop: [[0.13, 0, 0.9, 0.27]], from: from.under},
  sun: {crop: [[0.34, 0, 0.76, 0.23]], from: from.under},
  drum: {crop: [[0, 0.14, 0.3, 0.46]], from: [[Math.PI + 0.9, -0.2], [Math.PI, -0.3], [-Math.PI / 2, 0], [0.5, -0.2]]},
  kiosk: {crop: [[0.13, 0.42, 0.28, 0.66]], from: [[-1.9, 0.15], [-2.6, 0.3], [0, 0.2], [1.2, 0.2]]},
  hanging: {crop: [[0, 0.1, 0.4, 0.42], [0.38, 0.16, 0.7, 0.35]], focus: [-1, 2.2, 0.6, 7.4, 4, 5], from: [[-2.3, 0], [Math.PI, 0], [0.6, 0], [-Math.PI / 2, 0]]},
  desks: {crop: [[0.8, 0.56, 1, 0.84], [0.4, 0.55, 0.77, 0.77]], focus: [-1, 0, 4, 2.5, 1.2, 7.3], from: from.low},
  signs: {crop: [[0.8, 0.17, 1, 0.4], [0.32, 0.27, 0.68, 0.46]], focus: [-1.3, 2.1, 4.5, 5.2, 3.2, 5], from: [[Math.PI, 0], [Math.PI - 0.6, 0.1], [Math.PI + 0.8, 0.1], [0, 0]]},
  clerks: {crop: [[0.83, 0.36, 1, 0.6], [0.35, 0.4, 0.66, 0.6]], focus: [-1.1, 1.1, 3.9, 5, 2.2, 5], from: [[Math.PI, 0.05], [Math.PI - 0.6, 0.1], [Math.PI + 0.6, 0.1], [0, 0.1]]},
  stories: {crop: [[0.8, 0.48, 1, 0.62], [0.72, 0.38, 0.81, 0.57], [0.56, 0.47, 0.76, 0.61]], focus: [-1, 1, 4, 2.5, 2, 7.3], from: from.low},
}
export const REGIONS = Object.fromEntries(Object.entries(R).map(([k, r]) => [k, {...r, replaces: CLEARS[k]}]))
