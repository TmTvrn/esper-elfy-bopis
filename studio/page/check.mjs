// What can be measured about a model. `problems` stop publishing; `lines` are for reading.
import * as T from 'three'

const m2 = v => v.toFixed(2)
export function check(info, before, after) {
  const lines = [`before: ${before.triangles} triangles, ${before.size.toArray().map(m2).join(' x ')} m (wide, high, deep)`],
    problems = []
  if (!after) return {lines: [...lines, 'after:  nothing yet. Make model.mjs or model.glb.'], problems}
  lines.push(`after:  ${after.triangles} triangles of ${info.limit}, ${after.size.toArray().map(m2).join(' x ')} m`)
  if (after.triangles > info.limit) problems.push(`${after.triangles - info.limit} triangles over the limit of ${info.limit}`)
  const free = info.room ?? 0.05,
    name = ['wide', 'high', 'deep']
  after.size.toArray().forEach((v, i) => {
    const was = before.size.getComponent(i)
    if (v > was * (1 + free) + 0.02) problems.push(`${name[i]}: ${m2(v)} m, but it has to fit in ${m2(was * (1 + free) + 0.02)} m`)
    if (i === 1 && v < was * 0.85) problems.push(`only ${m2(v)} m high; the old one is ${m2(was)} m`)
  })
  if (Math.abs(after.box.min.y - before.box.min.y) > 0.03)
    problems.push(`its lowest point is at ${m2(after.box.min.y)} m; it should be at ${m2(before.box.min.y)} m`)
  const mid = b => b.getCenter(new T.Vector3()),
    off = mid(after.box).sub(mid(before.box))
  if (Math.hypot(off.x, off.z) > 0.12 * Math.max(before.size.x, before.size.z) + 0.02)
    lines.push(`note:   its middle is ${m2(Math.hypot(off.x, off.z))} m beside the old one's. Fine if you meant it.`)
  for (const j of info.parts || []) if (!after.parts[j]) problems.push(`part "${j}" is missing. The game moves it.`)

  // slivers, and corners that are not numbers
  let thin = 0,
    broken = 0
  const a = new T.Vector3(),
    b = new T.Vector3(),
    c = new T.Vector3()
  after.group.traverse(m => {
    const p = m.geometry?.attributes.position
    if (!p) return
    for (let i = 0; i < p.count; i += 3) {
      a.fromBufferAttribute(p, i)
      b.fromBufferAttribute(p, i + 1).sub(a)
      c.fromBufferAttribute(p, i + 2).sub(a)
      const area = b.cross(c).length() / 2
      if (Number.isNaN(area)) broken++
      else if (area < 1e-8) thin++
    }
  })
  if (broken) problems.push(`${broken} triangles have corners that are not numbers`)
  if (thin > after.triangles * 0.04) lines.push(`note:   ${thin} triangles have no area. They cost and show nothing.`)
  problems.push(...(after.warnings || []))
  return {lines, problems}
}
