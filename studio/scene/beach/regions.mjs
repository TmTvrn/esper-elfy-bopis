// Which part of the picture each piece is responsible for, and what it takes away from the old room as soon as it is `ready`.
export const GUESTS = {only: /fig_|people|guest_/}
export const REGIONS = {
  terrain: {crop: [[0, 0.45, 1, 1]], replaces: [{only: /beach|shore|lake|Site/i}]},
  beachprops: {crop: [[0, 0.2, 1, 1]], replaces: []},
  cast: {crop: [[0.25, 0.42, 0.8, 0.85]], replaces: []},
  skyline: {crop: [[0, 0, 1, 0.65]], replaces: []},
}
