// The ceiling of the Star Post. Rough blocks so far: brief.md says what they become.
import {Set3, block, slab, PI} from '../../../style/pbr/kit.mjs'
import {TIMBER, NIGHT, GOLD, GREEN} from './looks.mjs'
export const ready = true
export function build() {
  const s = new Set3('ceiling')
  s.add('enamel', block(28.35, 0.06, 12.2, 0.004), {at: [8.27, 4.585, 3.8], ...NIGHT, wear: 0.1})
  for (let i = 0; i < 10; i++) s.add('wood', block(0.17, 0.2, 12.1, 0.02), {at: [-5.5 + 3 * i, 4.46, 3.8], ...TIMBER, along: 'z'}) // main beams
  for (let i = 0; i < 9; i++) for (const e of [-1, 1]) s.add('wood', block(0.09, 0.13, 9.2, 0.015), {at: [-4 + 3 * i + e * 0.17, 4.49, 3.93], ...TIMBER, along: 'z'}) // pairs between them
  for (const z of [-0.6, 8.46]) s.add('wood', block(28.3, 0.17, 0.2, 0.02), {at: [8.27, 4.44, z], ...TIMBER, along: 'x'})
  for (const z of [1.15, 4.15, 7.15]) s.add('enamel', block(28.3, 0.07, 0.12, 0.01), {at: [8.27, 4.52, z], ...GREEN})
  const star = Array.from({length: 16}, (_, i) => {
    const r = i % 2 ? 0.11 : i % 4 ? 0.26 : 0.48
    return [r * Math.sin((i * PI) / 8), r * Math.cos((i * PI) / 8)]
  })
  for (let i = 0; i < 9; i++) for (const z of [-0.35, 2.65, 5.65, 8.65]) s.add('brass', slab(star, 0.04, 0.01), {at: [-4.9 + 3 * i, 4.55, z], turn: [PI / 2, 0, 0], ...GOLD})
  return {group: s.finish()}
}
