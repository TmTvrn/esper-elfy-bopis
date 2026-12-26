// Which part of the picture each piece is responsible for, and what it takes away from the old room as soon as it is `ready`.
export const GUESTS = {only: /fig_|people|guest_/}
export const REGIONS = {
  shell: {crop: [[0, 0, 1, 1]], replaces: [{only: /Listening|Sound|Pulse|Echo|Rift|shell1/i}]},
  fountain: {crop: [[0, 0.05, 0.58, 1]], replaces: []},
  singers: {crop: [[0.18, 0.68, 0.44, 0.86]], replaces: []},
  stations: {crop: [[0.48, 0.18, 0.82, 0.68]], replaces: []},
  rift: {crop: [[0.72, 0.22, 1, 1]], replaces: []},
}
