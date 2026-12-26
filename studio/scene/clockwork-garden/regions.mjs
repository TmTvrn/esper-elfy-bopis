// Regions for Clockwork Garden (Scene 28).
export const GUESTS = {only: /fig_|people2|guest_/, not: /host /}
export const REGIONS = {
  shell: {crop: [[0, 0, 1, 1]], replaces: [{only: /Clock Garden · (roseTerrazzo|brassLips)/}]},
  pendulum: {crop: [[0, 0.05, 0.45, 0.95]], replaces: [{only: /big-tick|pendulum/i}]},
  stations: {crop: [[0.15, 0.15, 0.65, 0.95]], replaces: [{only: /Clock Garden · (stations|bloom)/i}]},
  marble: {crop: [[0.05, 0.05, 0.95, 0.75]], replaces: [{only: /marble/i}]},
  movement: {crop: [[0.55, 0.05, 0.98, 0.85]], replaces: [{only: /glass movement/i}]},
  counters: {crop: [[0.25, 0.35, 0.95, 1]], replaces: [{only: /Clock Garden · counter/i}]},
  cast: {crop: [[0.3, 0.3, 0.75, 0.9]], replaces: []},
}
