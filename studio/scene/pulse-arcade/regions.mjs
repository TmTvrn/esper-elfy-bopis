// Which part of the picture each piece is responsible for, and what it takes away from the old room as soon as it is `ready`.
export const GUESTS = {only: /fig_|people|guest_/, not: /host /}
export const REGIONS = {
  shell: {
    crop: [[0, 0, 1, 1]],
    replaces: [
      {box: [-18, -0.3, -16, 4, 0.14, 6], only: /pave_midway|midway|floor|slab/i},
      {box: [-18, 2.2, -16, 4, 7.5, 6], only: /lid_midway|Midway marquees|signs_solid|signs_glow|signs_lit/i},
      {box: [-16, 0, -14, 3, 5, 5], only: /bench_midway|tree_midway|planter_midway|spill_/i},
    ],
  },
  arch: {crop: [[0.65, 0, 0.96, 0.96]], replaces: []},
  cabinets: {crop: [[0.42, 0.34, 0.72, 0.88]], replaces: [{only: /Pulse Arcade/i}]},
  signage: {crop: [[0.42, 0.04, 0.92, 0.42]], replaces: []},
  stall: {
    crop: [[0, 0, 0.32, 1]],
    replaces: [{box: [-8.5, -0.2, 0.4, 0.5, 4.6, 5.2], not: /fig_|people|guest_/}],
  },
  props: {crop: [[0.20, 0.22, 0.52, 0.92]], replaces: []},
  cast: {crop: [[0.36, 0.44, 0.85, 0.82]], replaces: []},
}
