// Display 04: Soft vinyl bag and header stand. PLACEHOLDER until its builder lands.
import { POOLS } from "../lab/items.js"
export const title = "Soft vinyl bag and header stand"
export const note = "placeholder"
export function build(api) {
  api.box({ x: 0, y: 0, z: -0.5, w: 4, h: 0.9, d: 1.2, color: "#8f877a" })
  POOLS["04"].slice(0, 8).forEach((img, i) => api.pack({ img, x: -1.6 + i * 0.45, y: 0.9, z: 0, w: 0.36, d: 0.08 }))
  api.label({ text: "04 Soft vinyl bag and header stand", x: 0, y: 2.2, z: -0.4, w: 2.4, h: 0.22 })
}
