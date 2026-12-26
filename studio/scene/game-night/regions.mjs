// Which part of the picture each piece is responsible for, and what it takes away from the old room as soon as it is `ready`.
export const GUESTS = {only: /fig_|people|guest_/}
export const REGIONS = {
  floor: {crop: [[0, 0.72, 1, 1]], replaces: [{only: /Game Night|shell0/}]},
  arch: {crop: [[0, 0, 1, 0.92]], replaces: [{only: /Game Night · door/}]},
  room: {crop: [[0, 0, 1, 0.8]], replaces: [{only: /Game Night · puzzle wall/}]},
  tables: {crop: [[0.32, 0.25, 0.72, 0.85]], replaces: [{only: /Game Night · table|north_hexstool/}]},
  cast: {crop: [[0.35, 0.25, 1, 1]], replaces: []},
}
