// Which part of the picture each piece is responsible for, and what it takes away from the old room as soon as it is `ready`.
export const GUESTS = {only: /fig_|people|guest_/}
export const REGIONS = {
  cave: {crop: [[0, 0, 1, 1]], replaces: [{only: /Bolt Crew|Workshop|shell0/i}]},
  bench: {crop: [[0, 0.3, 0.56, 1]], replaces: []},
  foundry: {crop: [[0.48, 0, 1, 0.78]], replaces: []},
  kids: {crop: [[0.72, 0.52, 1, 1]], replaces: []},
}
