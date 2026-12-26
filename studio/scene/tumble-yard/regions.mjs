// Which part of the picture each piece of Tumble Yard owns.
export const GUESTS = {only: /fig_|people0|guest_/}
export const REGIONS = {
  architecture: {crop: [[0, 0, 1, 1]], replaces: [{only: /Tumble|Grove|yard|floor|wall|ceiling/i}]},
  tower: {crop: [[0.30, 0.35, 0.74, 0.94]], replaces: []},
  mendmoss: {crop: [[0.68, 0.34, 0.98, 0.84]], replaces: []},
  playzone: {crop: [[0, 0.20, 0.38, 0.80], [0.60, 0.42, 0.78, 0.68]], replaces: []},
  props: {crop: [[0.42, 0.04, 0.62, 0.38], [0, 0.68, 0.34, 1]], replaces: [{only: /fig_|people0|guest_/}]},
}
