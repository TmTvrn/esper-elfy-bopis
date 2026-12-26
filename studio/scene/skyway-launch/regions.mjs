// Which part of the picture each piece is responsible for, and what it takes away from the old room once ready.
export const GUESTS = {only: /fig_|people0|guest_/, not: /starter|host/i}
export const REGIONS = {
  floor: {crop: [[0, 0.72, 1, 1]], replaces: [{box: [-13, -0.4, -20, 9, 0.2, 3], only: /pave_yard|slab0>floor|Floors · wear/}]},
  shell: {crop: [[0, 0, 1, 0.55]], replaces: [{box: [-14, 2.8, -22, 10, 8.0, 3], only: /lid0|lid_base|Switchyard · deck underside|artSkyway|:details0>|:shell0>|:lid0>|artToys3|landLoop/}, {box: [-14, -0.4, -22, 10, 7.5, 3], only: /Skyway · lap mural|North · wall linings|walls_yard|pendant_yard|landNorth:signs0|Signs · printed backs|signs_/}]},
  gates: {crop: [[0.10, 0.40, 0.56, 0.94]], replaces: [{box: [-12, -0.3, -20, 8, 7.2, 3], only: /artSkyway:props0|try_skyway|try skyway|podium_yard|map_yard|bench_yard|bin_yard|water_yard|safety_yard|stamp_yard|stamparm_yard|fig_big_.*_yard|signs_|:props0>/}]},
  track: {crop: [[0, 0.12, 1, 0.65]], replaces: []},
  dragon: {crop: [[0.22, 0.10, 0.48, 0.42]], replaces: []},
  skiff: {crop: [[0.62, 0.05, 0.92, 0.42]], replaces: [{box: [-7, -0.2, -18, 7, 7.0, 2.5], only: /artVehicles|artLogos|try_skiff|try skiff|Skiff Works/}]},
  rings: {crop: [[0.43, 0.18, 0.67, 0.40]], replaces: []},
  cast: {crop: [[0, 0.46, 0.22, 0.92]], replaces: [{only: /artSkyway:people0|bin1_yard/}]},
  shelves: {crop: [[0.56, 0.40, 1, 0.85]], replaces: [{box: [-3, -0.2, -16, 8, 5.5, 2.0], only: /fit0/}]},
  pit: {crop: [[0.68, 0.48, 1, 1]], replaces: []},
}
