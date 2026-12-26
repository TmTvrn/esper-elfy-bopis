export const GUESTS = {only: /fig_|people2|guest_/, not: /host /}
export const REGIONS = {
  lane: {crop: [[0, 0, 1, 1]], replaces: [{box: [-12, -0.4, -12, 12, 7, 12], only: /Guest court|Guest approach/i}]},
  scouts: {crop: [[0.05, 0.25, 0.95, 0.95]], replaces: [{box: [-12, -0.4, -12, 12, 7, 12], only: /VEYR|commuter pods/i}]},
  chargers: {crop: [[0, 0.35, 1, 0.95]], replaces: []},
}
