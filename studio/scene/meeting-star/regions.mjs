export const GUESTS = {only: /fig_|people2|guest_/, not: /host /}
export const REGIONS = {
  plaza: {crop: [[0, 0, 1, 1]], replaces: [{box: [-10, -0.4, -10, 10, 7, 10], only: /Care court · meeting star/i}]},
  ollo: {crop: [[0.2, 0.2, 0.8, 0.9]], replaces: [{box: [-10, -0.4, -10, 10, 7, 10], only: /MEET HERE/i}]},
  alcoves: {crop: [[0, 0.1, 1, 0.85]], replaces: [{box: [-10, -0.4, -10, 10, 7, 10], only: /Care court · fronts|FIRST AID|CALM ROOM/i}]},
}
