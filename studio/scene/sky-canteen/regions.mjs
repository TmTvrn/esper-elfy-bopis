// Region definitions for Sky Canteen & Melt House studio comparison sheets.
export const GUESTS = {only: /fig_|people2|guest_/, not: /host /}
export const REGIONS = {
  shell: {crop: [[0, 0, 1, 1]], replaces: []},
  dripburger: {crop: [[0.35, 0.35, 0.9, 0.85]], replaces: []},
  melthouse: {crop: [[0.08, 0.38, 0.55, 0.88]], replaces: []},
  gantry: {crop: [[0.12, 0.08, 0.92, 0.48]], replaces: []},
  queue: {crop: [[0.1, 0.45, 0.95, 1]], replaces: []},
}
