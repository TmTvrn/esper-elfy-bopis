// What each piece takes away from the old Star Post, in the room's own frame. The workbench reads it through regions.mjs, the park through CLEAR in
// index.mjs. A thing goes when its middle is in the box. `only` and `not` choose by its name.
/** Whatever these names say stays in any case: guests, bins, benches, signs of the way, finds to discover, repairs, goods of the shelves. */
export const STAYS = /guest_|streets:props0>(?!signs_paint:19)|streets:doors|streets:moves|landCrew|Green ·|mascot0|Way out|landOut|Facade|try post/
const old = (box, only) => ({box, only, not: STAYS})
const POST = /starpost0|fit0/
export const CLEARS = {
  floor: [old([-5.9, -0.02, -2.3, 17.6, 0.07, 9.4], /starpost0|signs_paint:19|medal_star|shell0/)],
  walls: [{box: [-5.9, -0.1, 2.8, -4.8, 3.5, 4], only: /clock_tide/}, {box: [16.4, -0.1, 8, 17.6, 3.5, 8.85], only: /clock_star/}, old([-5.95, -0.1, -2.36, -5.4, 4.7, 10], /walls_star/), old([-5.95, -0.1, 9.45, 10.32, 4.7, 10.3], /Road front · windows/), old([14.34, -0.1, 9.45, 22.6, 4.7, 10.3], /Road front · windows/)],
  ceiling: [old([-5.9, 4.3, -2.3, 22.5, 4.61, 10.1], /starpost0>box/)],
  rings: [old([-0.95, 3.6, 0.6, 6.75, 4.6, 5.4], /starpost0/), old([-0.5, 3.15, 0.6, 5.6, 3.65, 5.7], /starpost0>Post office . enamel/)] /* the second box: the paper rocket and the lowest bits of the old tracks */,
  sun: [old([1.7, 3.1, 1.7, 4.2, 4.12, 4.2], /starpost0/), old([0.4, 3.05, 3.3, 2.8, 4.1, 5.1], /starpost0/), old([-0.6, 3.3, 2.6, 0.4, 3.95, 3.9], /starpost0/), old([2.8, 3.1, 4, 5, 4.05, 5.6], /starpost0/)],
  drum: [old([7.3, 2.45, -0.1, 12.5, 4.65, 5.2], /starpost0/)],
  kiosk: [old([11, 0.02, 2.6, 13.6, 3.5, 5.3], /self pay/), old([8.9, 0.02, 4.2, 9.9, 2.1, 5], /self pay/), ...[[8.8, 0, 0.4, 12.3, 1.3, 1.2], [15.3, 0, 1.8, 15.9, 1.3, 6.8]].map(box => ({box, only: /queue_star/}))] /* the plain queue posts: kiosk.mjs sets brass ones in the same spots */,
  hanging: [
    old([-5.5, 2.2, -1.3, 7.3, 4.6, 9.2], /burger1/),
    {box: [-1.2, 3.1, -1, 19.6, 4.65, 0.1], only: /pendant_star/}, // the park's plain bells between the leaf lamps
    old([6, 1.4, -2.3, 20.3, 4.65, 9.2], /pneumatic tubes/),
    old([12.5, 3.2, -2.3, 20.3, 4.65, 4.2], /starpost0/), // collars of the tubes to the right
    old([9.4, 3.2, -2.3, 12.6, 4.65, -0.1], /starpost0/),
    old([8.3, 1.4, 5.2, 10.1, 4.65, 7.1], /starpost0/), // the tubes to the window
    old([6.05, 3.55, 2.6, 7.4, 4.62, 4.1], /starpost0/),
  ],
  desks: [
    // from 6 to 1. The customer at desk 6 stays where she is: she reaches a little over its edge.
    ...[-5.25, -2.85, -0.45, 1.95, 4.35].map(x => old([x - 0.55, -0.1, 4.1, x + 0.55, 1.16, 7.3], POST)),
    old([6.37, -0.1, 4.1, 7.3, 1.16, 7.3], POST),
    old([6.2, -0.1, 5.05, 6.5, 1.16, 7.3], POST),
    old([6.2, -0.1, 4.1, 6.5, 0.4, 5.1], POST),
    old([6.34, 0.4, 4.85, 6.5, 1.05, 5.1], POST), // a price board of the old desk beside her
    old([6.385, 0.4, 4.1, 6.5, 1.16, 5.1], /fit0>box|starpost0>box|surround/),
  ],
  signs: [...[-5.25, -2.85, -0.45, 1.95, 4.35, 6.75].map(x => old([x - 0.85, 2.1, 4.45, x + 0.85, 3.12, 5], POST)), old([6.3, 2.5, 7.3, 9.3, 4.35, 7.7], /starpost0/), old([12.4, 2.6, 7.5, 12.8, 3.4, 10.6], /starpost0/), old([11.2, 3.1, 9, 14, 4, 9.35], /starpost0/)],
  clerks: [
    ...[-2.85, -0.45, 1.95, 4.35].map(x => old([x - 0.62, 1.16, 3.6, x + 0.62, 2.12, 5], POST)),
    old([6.47, 1.16, 4.1, 7.6, 2.42, 5.75], POST),
    old([6.2, 1.16, 4.7, 6.5, 2.12, 5.55], POST),
  ],
  stories: [...[-5.25, -2.85, -0.45, 1.95, 4.35, 6.75].map(x => old([x - 0.5, 1.12, x > 6 ? 5.55 : 5, x + 0.5, 2.2, 7.3], POST)), old([-5.75, 1.16, 4.1, -4.7, 2.12, 5], POST)],
}
