// Repeatable random numbers from 0 to 1: the same input always gives the same number, so the park looks the same on every visit.
// Each formula has its own constants. Changing one, or swapping one for another, moves leaves, pebbles and scratches.
const {sin,floor}=Math
export const randomAt=i=>{const v=sin(i*127.1+311.7)*43758.5453;return v-floor(v)}
export const randomAt2=(i,j=0)=>{const v=sin(i*127.1+j*311.7)*43758.5453;return v-floor(v)}
export const randomAt2Offset=(i,j=0)=>{const v=sin(i*127.1+j*311.7+74.7)*43758.5453;return v-floor(v)}
