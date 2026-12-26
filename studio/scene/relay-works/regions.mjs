// Which part of the picture each piece is responsible for, and what it takes away from the old room as soon as it is `ready`.
export const GUESTS = {only: /fig_|people|guest_/}
export const REGIONS = {
  shell: {crop: [[0, 0, 1, 1]], replaces: [{only: /Relay Works|shell0/i}]},
  robot: {crop: [[0.2, 0, 0.9, 0.48]], replaces: []},
  shelf: {crop: [[0.3, 0.36, 1, 1]], replaces: []},
  workshop: {crop: [[0, 0.2, 0.38, 1]], replaces: []},
}
