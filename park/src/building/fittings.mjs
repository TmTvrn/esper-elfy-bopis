// Fit-out is intentionally abstract. Never sample research images or infer art clearance.
import {buildWashstand, buildGuestCareRoom} from '../props/washroom-fixtures.mjs'
import {twoPlayer, gameNight, tumbleYard} from '../props/play-table-demos.mjs'
import {stockShelves} from '../merchandise/shelf-fill.mjs'
import {ctx} from '../core/scene-context.mjs'
import {ink, ivory, brass, seats} from './fittings/shared.mjs'
import {bubbleVilla} from './fittings/bubble-villa.mjs'
import {checkout} from './fittings/checkouts.mjs'
import {scenic} from './fittings/overhead.mjs'
import {shelve} from './fittings/shelf-runs.mjs'
import {C} from '../core/planting.mjs'
import {default as D} from '../../data/modelled-rooms.json'

export function buildFittings() {
  const {box, pad, put, beam, sign, group} = ctx
  let runs = 0,
    count = 0
  for (const item of D.items) {
    const {k, b, l, h, tag, p} = item
    let [x, z, w, d0] = b
    const [a, e, f] = D.palette[p] || D.palette.CREW
    if (k === 'stall' && p === 'CARE' && l !== '0' && z === 42.25) {
      w = x < -18.9 ? 1.27 : w
      x = x < -18.9 ? -24.95 + Math.round((x + 25.7) / 1.38) * 1.3 : x < -17 ? -18.45 : -16.22
    } // plan_loop.py moves the Reed baths row the same way
    const d = k === 'stall' && l === '0' && x === 26.8 && z === 8.2 ? 2.28 : d0 // the Pond's first cabin is 12 cm shorter, so the way in is wide enough
    const y = D.levels[l] + item.y + 0.08,
      u = x + w / 2,
      v = z + d / 2
    if (!item.room || ctx.P.retired?.includes(D.items.indexOf(item))) continue // street pieces come from the new plan
    ctx.own = item.room || null
    group('fit' + l)
    if (k === 'run') {
      runs++
      count += shelve(item, y)
    }
    if (k === 'stairs' && h) {
      for (let i = 1; i <= 10; i++) {
        const bounds = tag === 'Side' ? [x + (w * (10 - i)) / 10, z, w / 10, d] : [x, z + (d * (i - 1)) / 10, w, d / 10]
        pad(bounds, y, (h * i) / 10, i % 2 ? e : f)
      }
    }
    if (k === 'table' && p !== 'DIN') {
      // canopyDining owns the guest hall furniture and seats
      pad(b, y + h - 0.065, 0.065, p === 'PLAY' ? '#168894' : f)
      put('post', u, y + h / 2, v, 0.14, h, 0.14, e)
      if (p === 'PLAY') {
        box(u, y + h + 0.12, v, 0.04, 0.25, d, ivory)
        box(u, y + h + 0.03, v, w, 0.025, 0.04, ivory)
      } else {
        for (const s of [-1, 1])
          for (const side of [-1, 1]) {
            const cx = u + (side * w) / 4,
              cz = v + s * (d / 2 + 0.34)
            seats.push({x: cx, y: y + 1.16, z: cz, s, area: p})
            // Separate upholstered seats, 10 cm daylight at the table edge.
            box(cx, y + 0.425, cz, 0.51, 0.09, 0.48, e)
            box(cx, y + 0.71, cz + s * 0.22, 0.51, 0.49, 0.08, a)
            box(cx, y + 0.96, cz + s * 0.22, 0.51, 0.035, 0.08, f)
            for (const dx of [-0.18, 0.18]) for (const dz of [-0.17, 0.17]) box(cx + dx, y + 0.19, cz + dz, 0.045, 0.38, 0.045, ink)
          }
        put('spire', u, y + 0.99, v, 0.115, 0.42, 0.115, ivory, 0, 0, 0, true)
        put('flute', u, y + 3.47, v, 0.41, 0.48, 0.41, e)
        put('seed', u, y + 3.26, v, 0.27, 0.18, 0.27, f, 0, 0, 0, true)
      }
    }
    if (k === 'bench') {
      for (let i = 0; i < 4; i++) box(x + 0.3 + i * 0.6, y + 0.43, v, 0.58, 0.3, d, e)
      box(u, y + 0.69, z + d - 0.07, w, 0.67, 0.14, f)
    }
    if (k === 'counter' || k === 'help') {
      pad(b, y + h, 0.065, f)
      box(u, y + h + 0.45, v, 0.52, 0.46, 0.13, ink)
      for (const side of [-1, 1]) {
        box(u, y + h + 0.46, v + side * 0.075, 0.46, 0.31, 0.02, '#64e9e7', 0, 0, 0, true)
        for (let j = 0; j < 3; j++) box(u, y + h + 0.55 - j * 0.077, v + side * 0.089, 0.32 - j * 0.057, 0.038, 0.009, ink)
      }
      if (k === 'counter') checkout(b, y, h, tag, e, f)
      else {
        pad(b, y, h, e)
        box(u, y + h + 0.153, v, 0.17, 0.22, 0.123, ink)
        // Two supports tie each help sign to the back of the counter.
        const span = Math.min(2.4, w - 0.04)
        for (const side of [-1, 1])
          beam([u + side * span * 0.435, y + h, v + 0.26], [u + side * span * 0.435, y + 2.5, v + 0.26], 0.041, ink)
        box(u, y + 2.45, v + 0.26, span, 0.55, 0.09, ink)
        for (const side of [-1, 1]) sign(tag, u, y + 2.45, v + 0.26 + side * 0.055, span, 0.54, ink, side > 0 ? Math.PI : 0, f)
        if (tag === 'Pickup') {
          // Ready parcel and scan window, kept within the counter edge.
          box(u + 1.34, y + h + 0.305, v, 0.814, 0.48, 0.56, '#de9a62')
          box(u + 1.34, y + h + 0.305, v, 0.121, 0.493, 0.57, '#583c6d')
          box(u + 1.56, y + h + 0.31, v - 0.286, 0.179, 0.151, 0.015, ivory)
          box(u - 1.28, y + h + 0.102, v, 0.657, 0.072, 0.505, ink)
          box(u - 1.28, y + h + 0.142, v, 0.525, 0.014, 0.377, '#45e2dc', 0, 0, 0, true)
          for (const side of [-1, 1]) sign(side < 0 ? 'Scan' : 'Collect', u + 1.3 * side, y + 0.78, z - 0.014, 1.28, 0.36, ink, 0, ivory)
        }
      }
    }
    if (k === 'stall' || k === 'change') {
      pad([x, z, w, 0.07], y, h, e)
      for (let i of [x, x + w - 0.06]) pad([i, z, 0.06, d], y, h, e)
      const open = k === 'change' && l === '0' && ctx.P.streets
      if (open) {
        pad([x + 0.06, z + d - 0.08, 1.42, 0.08], y + 0.12, h - 0.19, a)
        pad([x + 2.52, z + d - 0.08, w - 2.58, 0.08], y + 0.12, h - 0.19, a)
        pad([x + 1.48, z + d - 0.08, 1.04, 0.08], y + 2.3, h - 2.37, a)
      } else pad([x + 0.06, z + d - 0.08, w - 0.12, 0.08], y + 0.12, h - 0.19, a)
      if (!open) {
        // The door front faces north. Inset pull, latch and trim stay on the leaf.
        box(u, y + 0.45, z + d - 0.022, w - 0.14, 0.57, 0.032, '#287875')
        box(u, y + 0.74, z + d - 0.02, w - 0.14, 0.034, 0.04, brass)
        box(x + w - 0.23, y + 1.08, z + d - 0.011, 0.084, 0.31, 0.044, ink)
        box(x + w - 0.23, y + 1.08, z + d + 0.016, 0.043, 0.22, 0.022, brass)
      }
      if (k === 'change') {
        if (!open) sign('Family change', u, y + 1.58, z + d - 0.003, 1.53, 0.32, '#54305e', Math.PI)
        box(x + w - 0.51, y + 0.7, z + 1.35, 0.84, 0.22, 1.98, ivory)
        for (const dz of [0.43, 2.29]) box(x + w - 0.51, y + 0.84, z + dz, 0.83, 0.17, 0.135, '#db92ad')
      } else {
        for (let i = -1; i <= 1; i++)
          put('stone', u + i * 0.105, y + 1.5, z + d - 0.01, 0.105, 0.21, 0.02, i === 0 ? ivory : '#f579aa', 0, 0, -i * 0.6, true)
      }
      put('round', u, y + 0.36, z + 0.6, 0.38, 0.28, 0.5, ivory)
    }
    if (k === 'basins') buildWashstand(b, y, l)
    if (k === 'locker') {
      // the bank of sixty stands in two halves, one by the court and one by the Rail door
      if (tag === '60') for (const i of [0, 1]) pad([x + (i * w) / 2, z, w / 2, d], y, h, ink)
      else pad(b, y, h, ink)
      let rows = tag === '60' ? 5 : tag === '12' ? 2 : 2,
        n = tag === '60' ? 12 : tag === '12' ? 6 : Math.max(1, Math.round(Math.max(w, d) / 0.52))
      for (let i = 0; i < n; i++)
        for (let j = 0; j < rows; j++) {
          const c = [a, e, f][(i + j) % 3],
            o = (i + 0.5) / n
          if (w > d) box(x + w * o, y + ((j + 0.5) * h) / rows, z + d, w / n - 0.026, h / rows - 0.032, 0.03, c)
          else box(x + w, y + ((j + 0.5) * h) / rows, z + d * o, 0.03, h / rows - 0.032, d / n - 0.025, c)
          if (p === 'HELP') {
            const latchX = x + w * o + (w / n) * 0.34,
              latchY = y + ((j + 0.5) * h) / rows
            box(latchX, latchY, z + d + 0.023, 0.061, 0.115, 0.022, ink)
            box(latchX, latchY + 0.026, z + d + 0.038, 0.032, 0.028, 0.012, j % 2 ? ivory : '#68ece3', 0, 0, 0, true)
          }
        }
      if (p === 'HELP' && !ctx.P.streets)
        sign(
          tag === '60' ? 'Guest lockers  ·  01–60' : 'Parcel hold  ·  01–12',
          u,
          y + h + 0.31,
          z + d - 0.05,
          Math.min(3.3, w),
          0.38,
          ink,
          Math.PI,
          ivory,
        )
    }
    if (k === 'pod') {
      pad(b, y, h, ink)
      pad([x + 0.11, z + 0.04, w - 0.22, d - 0.08], y + 0.2, h - 0.45, e)
      put('round', u, y + 1.36, z + d, 0.98, 0.88, 0.09, '#283760')
      put('band', u, y + 1.36, z + d, 0.98, 0.88, 0.09, '#88ccdd', 0, 0, 0, true)
    }
    if (k === 'suite' && tag !== 'Showers') buildGuestCareRoom(b, y, h, tag)
    // dock.mjs supplies the intake worktops. The previous blocks engulfed the cartons.
    if (k === 'prep' && l === '0' && ['Reject', 'Unpack', 'Inspection'].includes(tag)) continue
    if (k === 'prep' || k === 'compactor') {
      pad(b, y, h, e)
      pad(b, y + h - 0.25, 0.14, f)
      if (l === 'B' && ['Washers', 'Dryers'].includes(tag)) {
        // The opposed fronts in crewfit face the narrow drained aisle.
        const washer = tag === 'Washers'
        sign(tag, u, y + h + 0.21, washer ? z - 0.035 : z + d + 0.035, 2.25, 0.34, ink, washer ? 0 : Math.PI, ivory)
        continue
      }
      sign(tag || 'Recovery', u, y + h - 0.48, z - 0.035, Math.min(w, 3.4), 0.67)
      if (k === 'prep')
        for (let j = 0; j < Math.floor(w / 1.4); j++) box(x + 0.7 + 1.4 * j, y + h + 0.14, v, 1.15, 0.24, d * 0.8, j % 2 ? a : f)
    }
    if (k === 'bulk') {
      for (let i = 0; i < 3; i++) {
        pad(b, y + 0.87 * i, 0.08, e)
        for (let j = 0; j < 5; j++) box(u, y + 0.434 + 0.87 * i, z + j + 0.5, 0.95, 0.69, 0.94, j % 2 ? a : f)
      }
    }
    if (k === 'cage') {
      for (let i of [x + 0.14, x + w - 0.14]) for (let j of [z + 0.14, z + d - 0.14]) beam([i, y, j], [i, y + h, j], 0.14, f)
      pad(b, y + h - 0.15, 0.14, e)
      // Keep this frame over the four marked freight lanes in dock.mjs.
    }
    if (k === 'play') tumbleYard(u, y, v)
    if (k === 'machine' && p === 'G1') twoPlayer(u, y, v)
    else if (k === 'machine' && p === 'GX') gameNight(u, y, v)
    else if (k === 'machine') {
      pad(b, y, 0.45, e)
      for (let i = 0; i < 4; i++) {
        const t = x + (w * (i + 0.5)) / 4
        box(t, y + h * 0.5, v, w * 0.23, h, d * 0.63, i % 2 ? e : f)
        box(t, y + h * 0.69, v - d * 0.32, w * 0.19, 0.52, 0.09, ink)
        box(t, y + h * 0.69, v - d * 0.32 - 0.05, w * 0.162, 0.396, 0.04, i % 2 ? C[5] : C[7], 0, 0, 0, true)
      }
    }
    if (k === 'villa') bubbleVilla(u, y, v)
  }
  ctx.own = null
  if (runs !== 75 || count !== 1106) throw Error('Stock manifest mismatch')
  ctx.merchandise = {runs, count}
  scenic()
  stockShelves()
}
