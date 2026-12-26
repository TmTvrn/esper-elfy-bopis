// Star of the Grin Theatre: her purse's material, the lantern cane and the podium.
import {T, PI, TAU, turned, tube, ball, ring, block} from '../../../../style/pbr/kit.mjs'

/**
 * Create a procedural 100%-code MeshStandardMaterial for her black-and-white checkered purse.
 */
export function makeCheckeredPurseMaterial() {
  const mat = new T.MeshStandardMaterial({
    color: '#ffffff',
    roughness: 0.72,
    metalness: 0.05,
  })
  mat.onBeforeCompile = shader => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vPurseP;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPurseP = position;')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vPurseP;')
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        vec2 u = vPurseP.xy * 11.5;
        vec2 rot = vec2(u.x + u.y, u.x - u.y);
        float chk = mod(floor(rot.x) + floor(rot.y), 2.0);
        vec3 darkSq = vec3(0.025, 0.018, 0.020);
        vec3 lightSq = vec3(0.86, 0.72, 0.52);
        diffuseColor.rgb = mix(darkSq, lightSq, chk);
        `,
      )
  }
  return mat
}

/**
 * Build the theatrical gold lantern cane.
 */
export function buildLanternCane({
  foot = [1.32, 1.05, -10.3],
  lampCenter = [1.37, 2.59, -10.3],
} = {}) {
  const gold = []
  const [fx, fy, fz] = foot
  const [lx, ly, lz] = lampCenter

  const ballY = ly - 0.34
  gold.push(tube([[fx, fy, fz], [lx, ballY, lz]], 0.032, {n: 8, steps: 8}))

  for (const frac of [0.02, 0.35, 0.72, 0.94]) {
    const ry = fy + (ballY - fy) * frac
    const rx = fx + (lx - fx) * frac
    const r = ring(0.042, 0.014, {n: 10, m: 5})
    r.rotateX(PI / 2)
    r.translate(rx, ry, lz)
    gold.push(r)
  }

  const underBall = ball(0.072, 1)
  underBall.translate(lx, ballY + 0.04, lz)
  gold.push(underBall)

  const cup = turned([
    [0.045, 0],
    [0.095, 0.04],
    [0.14, 0.09],
    [0.12, 0.11],
  ], 12)
  cup.translate(lx, ballY + 0.08, lz)
  gold.push(cup)

  const ribRx = 0.245
  const ribRy = 0.285
  for (let k = 0; k < 8; k++) {
    const th = (k / 8) * TAU
    const c = Math.cos(th)
    const s = Math.sin(th)
    const pts = []
    for (let i = 0; i <= 8; i++) {
      const a = -PI * 0.44 + (i / 8) * PI * 0.88
      const rr = Math.cos(a) * ribRx
      const ry = Math.sin(a) * ribRy
      pts.push([lx + c * rr, ly + ry, lz + s * rr])
    }
    gold.push(tube(pts, 0.017, {n: 5, steps: 10}))
  }

  const eq = ring(ribRx, 0.018, {n: 16, m: 6})
  eq.rotateX(PI / 2)
  eq.translate(lx, ly, lz)
  gold.push(eq)

  const finial = turned([
    [0.13, 0],
    [0.11, 0.03],
    [0.075, 0.07],
    [0.085, 0.11],
    [0.045, 0.15],
    [0.0, 0.18],
  ], 10)
  finial.translate(lx, ly + ribRy - 0.02, lz)
  gold.push(finial)

  const lampCore = ball(1, 2)
  lampCore.scale(ribRx * 0.86, ribRy * 0.88, ribRx * 0.86)
  lampCore.translate(lx, ly, lz)

  return {gold, lampCore}
}

/**
 * Build the round wooden podium (x from -1.08 to 1.79 -> center x = 0.355, R = 1.435, top y = 1.05, h = 0.35).
 */
export function buildPodium({center = [0.355, 0.70, -10.4], radius = 1.435, height = 0.35} = {}) {
  const [cx, cy, cz] = center
  const wood = []
  const gold = []

  const drum = turned([
    [radius * 1.02, 0],
    [radius * 1.02, 0.05],
    [radius * 0.98, 0.06],
    [radius * 0.98, height - 0.06],
    [radius * 1.01, height - 0.05],
    [radius * 1.01, height - 0.01],
    [radius * 0.99, height],
    [0, height],
  ], 28)
  drum.translate(cx, cy, cz)
  wood.push(drum)

  const topHoop = ring(radius * 1.01, 0.024, {n: 28, m: 6})
  topHoop.rotateX(PI / 2)
  topHoop.translate(cx, cy + height - 0.03, cz)
  gold.push(topHoop)

  const botHoop = ring(radius * 1.02, 0.020, {n: 28, m: 6})
  botHoop.rotateX(PI / 2)
  botHoop.translate(cx, cy + 0.03, cz)
  gold.push(botHoop)

  for (let k = 0; k < 12; k++) {
    const th = (k / 12) * TAU
    const bx = cx + Math.cos(th) * (radius * 0.99)
    const bz = cz + Math.sin(th) * (radius * 0.99)
    const strip = block(0.036, height - 0.10, 0.028, 0.005)
    strip.rotateY(-th + PI / 2)
    strip.translate(bx, cy + height * 0.5, bz)
    gold.push(strip)
  }

  return {wood, gold}
}
