// Regions and replacement rules for Ink Arcade.
export const GUESTS = {only: /fig_|people2|guest_/}
export const REGIONS = {
  shell: {crop: [[0, 0, 1, 1]], replaces: [{only: /Ink Arcade · (timber|paper mountain)/}, {box: [0.2, -0.2, -8.8, 9.0, 8.4, 2.0], only: /shell0|lid0/}]},
  booths: {crop: [[0.45, 0.1, 1, 0.95]], replaces: [{only: /Ink Arcade · (press|upper drum|lower drum|gear|pinion|ink wall|drawing table)|doodlevolt|stencil/i}]},
  counter: {crop: [[0.2, 0.45, 0.78, 0.95]], replaces: [{only: /Ink Arcade · (counter|paper imp)|print-counter/i}]},
  gallery: {crop: [[0, 0, 1, 0.75]], replaces: [{only: /Ink Arcade · ribbon/}]},
  spirits: {crop: [[0.25, 0.12, 0.85, 0.68]], replaces: [{only: /Ink Arcade · brush spirit/}]},
}
