import {tau} from './math.mjs'
export const times = (n, make) => Array.from({length: n}, (_, i) => make(i))
// n even steps around a circle: make(angle,i)
export const aroundCircle = (n, make) => Array.from({length: n}, (_, i) => make((i * tau) / n, i))
// every item with the one after it, the last with the first
export const eachPairAround = (list, use) => list.forEach((a, i) => use(a, list[(i + 1) % list.length], i))
