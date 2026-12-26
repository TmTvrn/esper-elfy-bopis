export const GUESTS = {only: /fig_|people2|guest_/, not: /host /}
export const REGIONS = {
  terrace: {crop: [[0, 0.55, 1, 1], [0, 0, 0.4, 0.6]], replaces: []},
  portal: {
    crop: [[0.25, 0, 1, 0.7]],
    replaces: [{box: [1, -0.2, 3, 16, 10, 8.5], only: /Sky Gate · (travel pictures|piers and beam|glass fans|wheel|lantern boats|bell)/}],
  },
  shops: {crop: [[0.1, 0.4, 1, 0.9]], replaces: []},
  guests: {crop: [[0, 0.55, 0.35, 1], [0.65, 0.5, 1, 1]], replaces: []},
}
