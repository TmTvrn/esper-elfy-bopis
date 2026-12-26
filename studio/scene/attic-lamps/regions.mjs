// Which part of the Attic Great Lamps & Shop Portals room each piece owns.
export const GUESTS = {only: /fig_|people2|guest_/}
export const REGIONS = {
  architecture: {crop: [[0, 0, 1, 1]], replaces: [{only: /opal front|orchard front|great lamps|attic|floor|roof/i}]},
  portals: {crop: [[0.08, 0.15, 0.92, 0.85]], replaces: []},
  lamps: {crop: [[0.10, 0.02, 0.90, 0.56]], replaces: []},
  livedin: {crop: [[0.05, 0.55, 0.95, 1.0]], replaces: []},
}
