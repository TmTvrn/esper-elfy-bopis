// Night lights of the working crew rooms: one coloured pool per room, hidden by day.
import * as T from 'three'
import {V} from '../core/scene-context.mjs'

export function buildRoomNightLights({group}) {
  // =====================================================================================================
  // NIGHT: a different mood, not a dimmer (guide §12). One coloured pool per zone, hidden by day.
  // =====================================================================================================
  {
    const lamp = (g, c, i, d, x, y, z) => {
      const p = new T.PointLight(c, i, d, 2)
      p.position.copy(V(x, y, z))
      g.add(p)
    }
    let g = group('nightcrewfit0')
    lamp(g, '#ffb070', 38, 16, -66.2, 3.8, 35.5)
    lamp(g, '#ffc247', 34, 15, -61, 3.9, 49.5)
    lamp(g, '#ffe9a0', 20, 10, -68, 3.2, 20)
    lamp(g, '#d8ecff', 26, 11, -51.6, 3.0, 39.4)
    lamp(g, '#ff9a80', 28, 10, -43.4, 3.2, 6.2)
    g = group('nightcrewfit1')
    lamp(g, '#ffe3bc', 44, 22, -60, 9.6, 25.5)
    lamp(g, '#a8fff0', 26, 13, -46, 9.0, 25)
    lamp(g, '#ffb8e8', 40, 18, -49, 9.8, 41)
    lamp(g, '#8ff4ff', 24, 11, -55.7, 9.3, 34)
    lamp(g, '#ffb8e8', 22, 12, -49, 9.6, 53)
    lamp(g, '#ffcf7a', 32, 14, -41.8, 9.2, 33.5)
    g = group('nightcrewfitB')
    lamp(g, '#a8fff0', 28, 14, -66.5, -1.6, 36)
    lamp(g, '#fff0a8', 34, 16, -53.5, -1.5, 36)
  }
}
