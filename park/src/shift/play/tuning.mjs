// Every number of a break, in one place. Seconds, meters, meters a second.
export const BREAK = {length: 90, buzz: 20, lateCost: 1} // lateCost: Smile Score lost for every 5 s late
export const RUN = {
  missed: 3, // seconds added for each gate passed by
  idle: 20, // a run nobody is riding is put away
  ghostStep: 0.2, // seconds between the ghost's footprints
  count: 2.2, // the three lights before the start
}
export const RAIL = {half: 0.42, height: 0.07, speed: 2.5, worth: 0.4} // worth: seconds off for each second ground
export const BOARD_STAMP = 45 // beat this many seconds on the board run for its stamp
export const RADBUG = {stamp: 45, barrel: 0.5} // barrel: seconds added for each one sent flying
