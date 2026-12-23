// Draw only what can be seen. Built from the scene at load, with no lists of objects, so it follows whatever is built.
// Each frame the big opaque faces in front of the camera are painted into a small depth picture on the CPU; a thing whose
// whole box lies behind them, outside the view, or under a couple of pixels wide is left out of that one render and put
// back straight after. Walls, floors, shut doors, other storeys and the outdoors all fall out of the same test, and any
// opening stays open. Very large meshes are also drawn piece by
// piece, small meshes whose materials match are drawn as one (plain colour moved into the vertices), and kit balls and
// rods far off use coarser shapes. All of that lasts only for the length of a render: the scene's own meshes are never
// edited or removed, so ray tests and checks see it as authored.
// Left alone: anything under userData.moving, anything seen to move when the clock runs, skinned or morphed meshes,
// meshes that turn off frustum culling or draw through their own hook, and per-instance shader data (walkers).
import * as T from 'three'
import {depthPicture} from './culling/depth-picture.mjs'
import {shown, movers, ordinary, M, BOX} from './culling/what-moves.mjs'
import {versions} from './culling/pools.mjs'
import {build} from './culling/build-index.mjs'

let W = 256,
  H = 144 // the depth picture
// metres: things are grouped by where they stand
// square metres: smaller faces hide too little to be worth painting
// square metres: walls, floors and lids this big are painted before anything smaller
let BUDGET = 9000,
  SMALLEST = 12 // most faces painted in one frame; smallest worth painting, in texels twice over
// Seen from well outside, walls are a few texels each and most were never painted, so what stood behind them was drawn.
// Out there the depth picture is finer and takes many more, smaller faces. FAR is metres from the middle of the park.
const FAR = 100,
  WIDE_VIEW = {W: 512, H: 288, budget: 60000, smallest: 2}
let HIDE = 1.5,
  SHOW = 1.9 // pixels across on a 720-line screen, with a margin so nothing flickers
const GLINT = 0.6 // the same for lamps and other unlit colour, which read further off

// triangles: cut meshes above the first into pieces, join those below the second
// instanced batches up to this many copies are pooled across groups

// ---------------------------------------------------------------- per frame
export function quick(scene, view = {}) {
  let index = null,
    stamp = 0
  let depth = depthPicture(W, H),
    outer = null,
    away = false
  const usual = {}
  const stand = far => {
    if (far === away) return
    away = far
    last.fill(0)
    if (far) {
      Object.assign(usual, {W, H, budget: BUDGET, smallest: SMALLEST, depth})
      ;({W, H, budget: BUDGET, smallest: SMALLEST} = WIDE_VIEW)
      depth = outer ??= depthPicture(W, H)
    } else ({W, H, budget: BUDGET, smallest: SMALLEST, depth} = usual)
  }
  const planes = new Float64Array(24),
    E = new Float64Array(16),
    frustum = new T.Frustum(),
    vp = new T.Matrix4(),
    eye = new T.Vector3()
  const holder = new T.Group(),
    reshaped = [],
    chosen = []
  holder.name = 'quick'
  holder.userData.quick = true
  const hidden = [],
    swapped = [],
    seenShown = new Map(),
    stats = {ms: 0, painted: 0, things: 0},
    last = new Float64Array(16)
  const poly = new Float64Array(64),
    clipped = new Float64Array(64)
  let near = 0.05,
    focal = 1

  const isShown = o => {
    const p = o.parent
    let v = seenShown.get(p)
    if (v === undefined) seenShown.set(p, (v = !p || shown(p)))
    return v && o.visible
  }
  function outside(box) {
    for (let i = 0; i < 24; i += 4) {
      const a = planes[i],
        b = planes[i + 1],
        c = planes[i + 2]
      if (a * (a > 0 ? box[3] : box[0]) + b * (b > 0 ? box[4] : box[1]) + c * (c > 0 ? box[5] : box[2]) + planes[i + 3] < 0) return true
    }
    return false
  }
  function behind(box) {
    let x0 = 1e9,
      y0 = 1e9,
      x1 = -1e9,
      y1 = -1e9,
      q = 0
    for (let i = 0; i < 8; i++) {
      const x = box[i & 1 ? 3 : 0],
        y = box[i & 2 ? 4 : 1],
        z = box[i & 4 ? 5 : 2]
      const w = E[3] * x + E[7] * y + E[11] * z + E[15]
      if (w <= near) return false
      const iw = 1 / w,
        u = ((E[0] * x + E[4] * y + E[8] * z + E[12]) * iw * 0.5 + 0.5) * W,
        v = (0.5 - (E[1] * x + E[5] * y + E[9] * z + E[13]) * iw * 0.5) * H
      if (u < x0) x0 = u
      if (u > x1) x1 = u
      if (v < y0) y0 = v
      if (v > y1) y1 = v
      if (iw > q) q = iw
    }
    return depth.covered(x0, y0, x1, y1, q * 1.004)
  }
  // clip to the near plane, project and paint one occluder face
  function paint(v, k) {
    let n = 0
    for (let i = 0; i < 3; i++) {
      const x = v[k + 3 * i],
        y = v[k + 3 * i + 1],
        z = v[k + 3 * i + 2]
      poly[n++] = E[0] * x + E[4] * y + E[8] * z + E[12]
      poly[n++] = E[1] * x + E[5] * y + E[9] * z + E[13]
      poly[n++] = E[3] * x + E[7] * y + E[11] * z + E[15]
    }
    const w0 = poly[2],
      w1 = poly[5],
      w2 = poly[8]
    if (w0 < near && w1 < near && w2 < near) return
    let p = poly,
      len = 3
    if (w0 < near || w1 < near || w2 < near) {
      let m = 0
      for (let i = 0; i < 3; i++) {
        const a = 3 * i,
          b = 3 * ((i + 1) % 3),
          wa = poly[a + 2],
          wb = poly[b + 2]
        if (wa >= near) {
          clipped[m++] = poly[a]
          clipped[m++] = poly[a + 1]
          clipped[m++] = wa
        }
        if (wa >= near !== wb >= near) {
          const t = (near - wa) / (wb - wa)
          clipped[m++] = poly[a] + (poly[b] - poly[a]) * t
          clipped[m++] = poly[a + 1] + (poly[b + 1] - poly[a + 1]) * t
          clipped[m++] = near
        }
      }
      p = clipped
      len = m / 3
    }
    for (let i = 0; i < len; i++) {
      const q = 1 / p[3 * i + 2]
      p[3 * i] = (p[3 * i] * q * 0.5 + 0.5) * W
      p[3 * i + 1] = (0.5 - p[3 * i + 1] * q * 0.5) * H
      p[3 * i + 2] = q
    }
    for (let i = 2; i < len; i++) {
      const ax = p[0],
        ay = p[1],
        bx = p[3 * i - 3],
        by = p[3 * i - 2],
        cx = p[3 * i],
        cy = p[3 * i + 1]
      const area = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay)
      if (Math.abs(area) < SMALLEST) continue
      if (Math.max(ax, bx, cx) < 0 || Math.min(ax, bx, cx) > W || Math.max(ay, by, cy) < 0 || Math.min(ay, by, cy) > H) continue
      depth.tri(ax, ay, p[2], bx, by, p[3 * i - 1], cx, cy, p[3 * i + 2])
    }
  }
  const RING = 96,
    rings = Array.from({length: RING}, () => [])
  function occlusion() {
    depth.clear()
    stats.groups = 0
    stats.tried = 0
    let left = BUDGET
    // The big faces first: a room full of faceted rock used to spend the whole budget before the wall behind it was painted.
    for (const wide of [true, false]) {
      for (const r of rings) r.length = 0
      for (const w of index.occluders) {
        if (w.wide !== wide || !isShown(w.o) || outside(w.box)) continue
        const b = w.box,
          dx = Math.max(b[0] - eye.x, 0, eye.x - b[3]),
          dy = Math.max(b[1] - eye.y, 0, eye.y - b[4]),
          dz = Math.max(b[2] - eye.z, 0, eye.z - b[5])
        // rings a metre apart near by, wider further out: near to far without sorting
        rings[Math.min(RING - 1, (Math.sqrt(8 * Math.sqrt(dx * dx + dy * dy + dz * dz)) * 2.4) | 0)].push(w)
      }
      let folds = 1
      for (const ring of rings)
        for (const w of ring) {
          if (left <= 0) break
          if (behind(w.box)) continue
          stats.groups++
          const v = w.v
          for (let k = 0; k < v.length; k += 10) {
            // world-space facing: three keeps counter-clockwise as the front
            const side = v[k + 9]
            if (side) {
              const ux = v[k + 3] - v[k],
                uy = v[k + 4] - v[k + 1],
                uz = v[k + 5] - v[k + 2],
                vx = v[k + 6] - v[k],
                vy = v[k + 7] - v[k + 1],
                vz = v[k + 8] - v[k + 2]
              if (
                side *
                  ((uy * vz - uz * vy) * (eye.x - v[k]) +
                    (uz * vx - ux * vz) * (eye.y - v[k + 1]) +
                    (ux * vy - uy * vx) * (eye.z - v[k + 2])) <=
                0
              )
                continue
            }
            paint(v, k)
            left--
            stats.tried++
          }
          // fold what is painted so far into the coarse levels now and then, so far walls behind near ones are skipped
          if (left < BUDGET * (1 - folds * 0.2) && folds < 5) {
            depth.seal()
            folds++
          }
        }
      depth.seal()
    }
    stats.painted = depth.painted
  }
  // mark the members of one group that are in view and large enough to see
  function mark(p) {
    const rec = p.rec
    if (rec.seen !== stamp) {
      rec.seen = stamp
      rec.shown = isShown(rec.o)
    }
    if (!rec.shown) return
    const b = p.box
    // wholly inside the view, the members need no test of their own
    let part = false
    for (let i = 0; i < 24; i += 4) {
      const a = planes[i],
        c = planes[i + 1],
        d = planes[i + 2],
        e = planes[i + 3]
      if (a * (a > 0 ? b[3] : b[0]) + c * (c > 0 ? b[4] : b[1]) + d * (d > 0 ? b[5] : b[2]) + e < 0) return
      if (!part && a * (a > 0 ? b[0] : b[3]) + c * (c > 0 ? b[1] : b[4]) + d * (d > 0 ? b[2] : b[5]) + e < 0) part = true
    }
    const unit = rec.glint ? GLINT / HIDE : 1
    const nx = Math.max(b[0] - eye.x, 0, eye.x - b[3]),
      ny = Math.max(b[1] - eye.y, 0, eye.y - b[4]),
      nz = Math.max(b[2] - eye.z, 0, eye.z - b[5]),
      dn2 = nx * nx + ny * ny + nz * nz,
      lim = HIDE * unit
    if (4 * p.r * p.r * focal * focal < lim * lim * dn2) return
    const sunk = b[4] > -0.05 && b[1] < -0.05 // straddles the floor: ask copy by copy
    if (index.under(eye, b[0], b[1], b[2], b[3], b[4], b[5])) return
    // a handful of light copies costs less to draw than to test again
    if ((!rec.inst || p.ids.length * rec.tris > 600) && behind(b)) return
    const at = rec.at,
      test = part && p.ids.length > 1
    for (const i of p.ids) {
      const k = 6 * i,
        x = at[k],
        y = at[k + 1],
        z = at[k + 2],
        u = at[k + 3],
        v = at[k + 4],
        w = at[k + 5]
      if (test) {
        let out = false
        for (let q = 0; q < 24; q += 4)
          if (
            planes[q] * x +
              planes[q + 1] * y +
              planes[q + 2] * z +
              planes[q + 3] +
              Math.abs(planes[q]) * u +
              Math.abs(planes[q + 1]) * v +
              Math.abs(planes[q + 2]) * w <
            0
          ) {
            out = true
            break
          }
        if (out) continue
      }
      if ((sunk || test) && index.under(eye, x - u, y - v, z - w, x + u, y + v, z + w)) {
        rec.on[i] = 0
        continue
      }
      const r2 = u * u + v * v + w * w,
        dx = x - eye.x,
        dy = y - eye.y,
        dz = z - eye.z,
        d2 = dx * dx + dy * dy + dz * dz,
        px = (rec.on[i] ? HIDE : SHOW) * unit
      if (4 * r2 * focal * focal < px * px * d2) {
        rec.on[i] = 0
        continue
      }
      rec.on[i] = 1
      rec.mark[i] = stamp
      if (rec.detail) {
        const s = Math.max(u, v, w),
          px2 = (s * s * focal * focal) / Math.max(d2, 1e-6)
        if (rec.pxAt !== stamp) {
          rec.pxAt = stamp
          rec.px2 = px2
        } else if (px2 > rec.px2) rec.px2 = px2
        let l = 0
        while (l < rec.detail.length && px2 > rec.detail[l][0] ** 2) l++
        rec.level[i] = l
      }
    }
  }
  // moved or given a new shape since the index was made: stop culling it, and stop hiding things behind it
  function watch() {
    let lost = null
    for (const rec of index.recs) {
      if (rec.dead) continue
      const o = rec.o,
        a = o.matrixWorld.elements,
        b = rec.home
      if (
        a[12] === b[12] &&
        a[13] === b[13] &&
        a[14] === b[14] &&
        a[0] === b[0] &&
        a[2] === b[2] &&
        o.geometry === rec.shape &&
        versions(o.geometry) === rec.edits
      )
        continue
      rec.dead = true
      ;(lost ??= new Set()).add(o)
      index.loose.push(o)
    }
    if (lost) {
      index.occluders = index.occluders.filter(w => !lost.has(w.o))
      last.fill(0)
    }
  }
  // the copies of one pool that can be seen now, written into its own buffers
  function fill(q) {
    chosen.length = 0
    for (const r of q.recs) {
      const o = r.o
      if (r.dead || !o.visible || o.instanceMatrix !== r.matrix || o.count !== r.count || !current(r)) continue
      for (let i = 0; i < r.count; i++)
        if (r.mark[i] === stamp) {
          chosen.push(r)
          break
        }
    }
    if (chosen.length < 2) return
    const split = q.parts.length > 1
    for (let level = 0; level < q.parts.length; level++) {
      const part = q.parts[level],
        mesh = part.mesh
      let n = 0,
        hash = 0
      for (let k = 0; k < chosen.length; k++) {
        const r = chosen[k]
        for (let i = 0; i < r.count; i++)
          if (r.mark[i] === stamp && (!split || r.level[i] === level)) {
            n++
            hash = Math.imul(hash ^ (r.slot * 65536 + i + 1), 16777619)
          }
        hash ^= r.version
      }
      if (!n) continue
      const sign = n + ':' + hash
      if (sign !== part.sign) {
        part.sign = sign
        const out = mesh.instanceMatrix.array,
          col = mesh.instanceColor?.array
        let j = 0
        for (const r of chosen) {
          const src = r.baked,
            c = r.color?.array,
            gone = r.matrix.array
          for (let i = 0; i < r.count; i++)
            if (r.mark[i] === stamp && (!split || r.level[i] === level)) {
              // a copy that play has folded away stays folded
              const folded = gone[16 * i] === 0 && gone[16 * i + 1] === 0 && gone[16 * i + 2] === 0
              for (let k = 0; k < 16; k++) out[16 * j + k] = folded ? 0 : src[16 * i + k]
              if (col) {
                col[3 * j] = c[3 * i]
                col[3 * j + 1] = c[3 * i + 1]
                col[3 * j + 2] = c[3 * i + 2]
              }
              j++
            }
        }
        mesh.instanceMatrix.clearUpdateRanges()
        mesh.instanceMatrix.addUpdateRange(0, 16 * n)
        mesh.instanceMatrix.needsUpdate = true
        if (col) {
          mesh.instanceColor.clearUpdateRanges()
          mesh.instanceColor.addUpdateRange(0, 3 * n)
          mesh.instanceColor.needsUpdate = true
        }
      }
      mesh.count = n
      holder.add(mesh)
    }
    for (const r of chosen) {
      r.o.visible = false
      hidden.push(r.o)
    }
  }
  // Has something rewritten the instances? Play folds goods away and says so (userData.rev): the places are unchanged,
  // so culling goes on. Anything else is left whole.
  function current(r) {
    if (r.matrix.version === r.version) return true
    if (r.o.userData.rev === undefined) return false
    r.version = r.matrix.version
    r.n = -1
    return true
  }
  // A moving thing's box as it stands now: its shape, or all its copies, carried by its place.
  const reach = new WeakMap(),
    shaped = new WeakMap()
  function astray(o) {
    const g = o.geometry,
      v = g.attributes.position.version
    if (!g.boundingBox || v !== (shaped.get(g) ?? 0)) {
      g.computeBoundingBox()
      shaped.set(g, v)
    }
    let local = g.boundingBox
    if (o.isInstancedMesh) {
      let r = reach.get(o)
      if (!r) reach.set(o, (r = {box: new T.Box3(), v: -1, n: -1, g: null}))
      if (r.v !== o.instanceMatrix.version || r.n !== o.count || r.g !== g) {
        r.v = o.instanceMatrix.version
        r.n = o.count
        r.g = g
        r.box.makeEmpty()
        for (let i = 0; i < o.count; i++) {
          o.getMatrixAt(i, M)
          r.box.union(BOX.copy(g.boundingBox).applyMatrix4(M))
        }
      }
      local = r.box
    }
    if (local.isEmpty()) return false
    const m = o.material,
      custom = Array.isArray(m) ? m.some(q => !ordinary(q, g) || q.isShaderMaterial) : !ordinary(m, g) || m.isShaderMaterial
    BOX.copy(local).applyMatrix4(o.matrixWorld).expandByScalar(custom ? 0.6 : 0.05)
    const {min: a, max: b} = BOX,
      q = SPAN
    const dx = Math.max(a.x - eye.x, 0, eye.x - b.x),
      dy = Math.max(a.y - eye.y, 0, eye.y - b.y),
      dz = Math.max(a.z - eye.z, 0, eye.z - b.z)
    const wide = (b.x - a.x) ** 2 + (b.y - a.y) ** 2 + (b.z - a.z) ** 2,
      px = HIDE * ([].concat(m).some(q => q.isMeshBasicMaterial) ? GLINT / HIDE : 1)
    if (wide * focal * focal < px * px * (dx * dx + dy * dy + dz * dz)) return true
    q[0] = a.x
    q[1] = a.y
    q[2] = a.z
    q[3] = b.x
    q[4] = b.y
    q[5] = b.z
    return outside(q) || index.under(eye, a.x, a.y, a.z, b.x, b.y, b.z) || behind(q)
  }
  const SPAN = [0, 0, 0, 0, 0, 0]
  function apply() {
    for (const o of index.loose)
      if (o.visible && isShown(o) && astray(o)) {
        o.visible = false
        hidden.push(o)
      }
    for (const q of index.pools) fill(q)
    for (const j of index.joins) {
      chosen.length = 0
      for (const p of j.list) {
        const r = p.rec
        if (!r.dead && r.o.visible && r.mark[0] === stamp) chosen.push(p)
      }
      if (chosen.length < 2) continue
      for (const p of chosen) {
        p.rec.o.visible = false
        hidden.push(p.rec.o)
      }
      j.pick(chosen)
      holder.add(j.mesh)
    }
    if (holder.children.length) {
      scene.add(holder)
      holder.updateMatrixWorld(true)
    }
    for (const rec of index.recs) {
      const o = rec.o
      if (!o.visible || rec.dead) continue
      if (!rec.inst) {
        if (rec.mark[0] !== stamp) {
          o.visible = false
          hidden.push(o)
        } else if (rec.cut && o.geometry === rec.cut.own) {
          chosen.length = 0
          for (const p of rec.cut.list) if (!outside(p.box) && !index.under(eye, ...p.box) && !behind(p.box)) chosen.push(p)
          if (!chosen.length) {
            o.visible = false
            hidden.push(o)
          } else if (chosen.length < rec.cut.list.length) {
            rec.cut.pick(chosen)
            o.geometry = rec.cut.geometry
            reshaped.push(rec)
          }
        }
        continue
      }
      // something rewrote its instances after the index was made: leave it whole
      if (o.instanceMatrix !== rec.matrix || o.count !== rec.count || !current(rec)) continue
      const {mark: seen, ids, count} = rec
      let n = 0,
        changed = false
      for (let i = 0; i < count; i++)
        if (seen[i] === stamp) {
          if (ids[n] !== i || n >= rec.n) {
            ids[n] = i
            changed = true
          }
          n++
        }
      if (!n) {
        o.visible = false
        hidden.push(o)
        rec.n = Math.max(rec.n, 0)
        continue
      }
      if (rec.detail && o.geometry === rec.geometry) {
        const c = rec.detail.find(([px]) => rec.px2 <= px * px)
        if (c) {
          o.geometry = c[1]
          reshaped.push(rec)
        }
      }
      if (n === count) {
        if (changed) rec.n = -1
        continue
      } // the list moved on: the copy must be rewritten next time
      if (n !== rec.n) changed = true
      if (changed) {
        const src = rec.matrix.array,
          dst = rec.m.array,
          col = rec.color?.array,
          out = rec.c?.array
        for (let j = 0; j < n; j++) {
          const i = ids[j],
            a = 16 * i,
            b = 16 * j
          for (let k = 0; k < 16; k++) dst[b + k] = src[a + k]
          if (col) {
            out[3 * j] = col[3 * i]
            out[3 * j + 1] = col[3 * i + 1]
            out[3 * j + 2] = col[3 * i + 2]
          }
        }
        rec.m.clearUpdateRanges()
        rec.m.addUpdateRange(0, 16 * n)
        rec.m.needsUpdate = true
        if (col) {
          rec.c.clearUpdateRanges()
          rec.c.addUpdateRange(0, 3 * n)
          rec.c.needsUpdate = true
        }
        rec.n = n
      }
      o.instanceMatrix = rec.m
      if (rec.c) o.instanceColor = rec.c
      o.count = n
      swapped.push(rec)
    }
  }
  function restore() {
    for (const o of hidden) o.visible = true
    for (const rec of swapped) {
      const o = rec.o
      o.instanceMatrix = rec.matrix
      if (rec.color) o.instanceColor = rec.color
      o.count = rec.count
    }
    for (const rec of reshaped) rec.o.geometry = rec.cut ? rec.cut.own : rec.geometry
    scene.remove(holder)
    holder.clear()
    hidden.length = swapped.length = reshaped.length = 0
  }
  function cull(camera, height) {
    camera.updateMatrixWorld()
    vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    for (let i = 0; i < 16; i++) E[i] = vp.elements[i]
    frustum.setFromProjectionMatrix(vp)
    frustum.planes.forEach((p, i) => {
      planes[4 * i] = p.normal.x
      planes[4 * i + 1] = p.normal.y
      planes[4 * i + 2] = p.normal.z
      planes[4 * i + 3] = p.constant
    })
    eye.setFromMatrixPosition(camera.matrixWorld)
    near = camera.near
    focal = 0.5 * 720 * camera.projectionMatrix.elements[5]
    stand(eye.distanceTo(index.middle) > (away ? FAR - 5 : FAR))
    seenShown.clear()
    watch()
    // standing still: the last answer holds as long as nothing was switched on or off
    let same = true
    for (let i = 0; i < 16; i++)
      if (last[i] !== E[i]) {
        last[i] = E[i]
        same = false
      }
    const key = index.switches.map(o => (o.visible ? 1 : 0)).join('')
    if (same && key === index.key) {
      stats.paint = stats.mark = 0
      return
    }
    index.key = key
    stamp++
    let t = performance.now()
    occlusion()
    let u = performance.now()
    stats.paint = u - t
    t = u
    for (const b of index.blocks) {
      if (outside(b.box) || behind(b.box)) continue
      for (const c of b.cells) {
        if (outside(c.box) || behind(c.box)) continue
        for (const p of c.parts) mark(p)
      }
    }
    for (const p of index.big) mark(p)
    stats.mark = performance.now() - t
  }
  function prepare() {
    const t = performance.now()
    const moved = movers(scene, {cam: view.cam, deck: '0', night: false, cut: false})
    stats.split = {movers: Math.round(performance.now() - t)}
    index = build(scene, moved, stats.split)
    // the groups that views switch on and off
    const switches = new Set()
    for (const r of index.recs) for (let o = r.o.parent; o && o !== scene; o = o.parent) switches.add(o)
    index.switches = [...switches]
    last.fill(0)
    stats.build = performance.now() - t
    const bytes = g => Object.values(g.attributes).reduce((n, a) => n + a.array.byteLength, g.index?.array.byteLength || 0)
    stats.joinedMB = index.joins.reduce((n, j) => n + bytes(j.mesh.geometry), 0) / 1048576
    stats.cutMB = index.recs.reduce((n, r) => n + (r.cut ? (r.cut.geometry.index.array.byteLength * 4) / 3 : 0), 0) / 1048576
    stats.things = index.recs.reduce((n, r) => n + r.count, 0)
    stats.occluders = index.occluders.reduce((n, w) => n + w.v.length / 10, 0)
  }
  function draw(camera, render, height = 720) {
    // cutaway plans look down from outside with the lids off; the same test holds, so nothing special is needed
    if (!camera.isPerspectiveCamera || draw.off) return render()
    if (!index) prepare()
    scene.updateMatrixWorld()
    const t = performance.now()
    try {
      cull(camera, height)
      const u = performance.now()
      apply()
      stats.apply = performance.now() - u
      stats.ms = performance.now() - t
      // the places were worked out above; every pass of the render would do it again
      scene.matrixWorldAutoUpdate = false
      return render()
    } finally {
      scene.matrixWorldAutoUpdate = true
      restore()
    }
  }
  draw.stats = stats
  draw.look = () => index // for measuring
  // pixels across below which things are left out; 0 for the usual
  draw.small = px => {
    HIDE = px || 1.5
    SHOW = px ? px * 1.15 : 1.9
    last.fill(0)
  }
  draw.off = false
  draw.picture = () => ({w: W, h: H, d: depth.levels[0].d})
  // the culling alone, without a render: for timing
  draw.probe = camera => {
    if (!index) prepare()
    scene.updateMatrixWorld()
    const t = performance.now()
    try {
      cull(camera)
      apply()
    } finally {
      restore()
    }
    stats.ms = performance.now() - t
    return stats
  }
  draw.tune = o => {
    stand(false)
    if (o.ground === false && index) {
      index.under = () => false
      last.fill(0)
    }
    W = o.W ?? W
    H = o.H ?? H
    BUDGET = o.budget ?? BUDGET
    SMALLEST = o.smallest ?? SMALLEST
    depth = depthPicture(W, H)
    outer = null
    last.fill(0)
  }
  draw.reset = () => {
    index = null
  }
  return draw
}
