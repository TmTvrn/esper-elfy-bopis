// Display 13: Model kit stacks. PLACEHOLDER until its builder lands.
import { POOLS } from "../lab/items.js"
export const title = "Model kit stacks"
export const note = "placeholder"
export function build(api) {
  api.box({ x: 0, y: 0, z: -0.5, w: 4, h: 0.9, d: 1.2, color: "#8f877a" })
  POOLS["13"].slice(0, 8).forEach((img, i) => api.pack({ img, x: -1.6 + i * 0.45, y: 0.9, z: 0, w: 0.36, d: 0.08 }))
  api.label({ text: "13 Model kit stacks", x: 0, y: 2.2, z: -0.4, w: 2.4, h: 0.22 })
}
