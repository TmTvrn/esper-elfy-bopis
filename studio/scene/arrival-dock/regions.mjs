// Which part of the picture each piece is responsible for, and what it takes away from the old room as soon as it is `ready`.
export const GUESTS = {only: /peopleSite|fig_|guest_/}
export const REGIONS = {
  quay: {crop: [[0, 0.45, 0.55, 1]], replaces: [{only: /Site/}]},
  canopy: {crop: [[0, 0, 0.72, 0.55]], replaces: []},
  boat: {crop: [[0.38, 0.35, 0.96, 0.85]], replaces: []},
  cast: {crop: [[0.14, 0.44, 0.84, 0.82]], replaces: [{only: /peopleSite/}]},
  water: {crop: [[0.32, 0.52, 1, 1]], replaces: []},
  props: {crop: [[0, 0.48, 0.48, 1]], replaces: []},
  backdrop: {crop: [[0, 0, 1, 0.65]], replaces: []},
}
