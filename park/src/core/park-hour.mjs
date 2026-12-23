// The hour of the day in the park, for those who only read it. guest/view-lighting.mjs sets it.
let hour
/** 0 to 24, or undefined before the page has set one. */
export const parkHour = () => hour
export const setParkHour = h => {
  hour = h
}
