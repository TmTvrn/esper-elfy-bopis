// Piece regions for Paper Lane (Scene 30).
export const GUESTS = {only: /fig_|people2|guest_/, not: /host /}
export const REGIONS = {
  shell: {crop: [[0, 0, 1, 1]], replaces: [{only: /paper lane|pave_paper|lid2|shell2/i}]},
  gables: {crop: [[0, 0, 1, 0.55]], replaces: [{only: /paper lane|house/i}]},
  awnings: {crop: [[0, 0.12, 1, 0.62]], replaces: [{only: /paper lane|lantern/i}]},
  storefronts: {crop: [[0, 0.32, 1, 0.92]], replaces: [{only: /paper lane|stall|display/i}]},
  props: {crop: [[0.15, 0.2, 0.95, 1]], replaces: [{only: /paper lane|archways|roller/i}]},
}
