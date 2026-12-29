// Which part of the picture each piece of Opal Atelier owns, and what it replaces from the old room.
export const GUESTS = {only: /fig_|people2|guest_/}
export const REGIONS = {
  architecture: {crop: [[0, 0, 1, 1]], replaces: [{only: /Opal Atelier|Glass Grove|jewelry2|sound2|lid2|shell2|details2|wall|arch|floor|ceiling/i}]},
  counter: {crop: [[0, 0.55, 1, 1]], replaces: []},
  niches: {crop: [[0.15, 0.22, 0.88, 0.58]], replaces: []},
  tree: {crop: [[0, 0.02, 0.30, 0.56]], replaces: []},
  displays: {crop: [[0, 0.44, 0.88, 0.78]], replaces: []},
  signs: {crop: [[0.20, 0.02, 0.96, 0.32]], replaces: []},
  guests: {crop: [[0.16, 0.36, 0.32, 0.76], [0.74, 0.04, 1, 1]], replaces: [{only: /fig_|people2|guest_/}]},
}
