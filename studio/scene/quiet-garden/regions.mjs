export const GUESTS = {only: /fig_|people2|guest_/, not: /host /}
export const REGIONS = {
  cove: {crop: [[0, 0, 1, 1]], replaces: [{box: [-10, -0.5, -7, 13, 6, 9], only: /quiet garden|stream/i}]},
  runway: {crop: [[0.2, 0.2, 0.85, 0.9]], replaces: [{box: [-10, -0.5, -7, 13, 6, 9], only: /dress runway|runway belt|runway dress/i}]},
  pods: {crop: [[0, 0.25, 1, 0.85]], replaces: []},
  atelier: {crop: [[0, 0.35, 1, 0.95]], replaces: []},
}
