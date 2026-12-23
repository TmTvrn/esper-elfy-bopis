// Service access panels along the crew routes, the taped bays with wheeled scrubber caddies, the dock
// floor-care bay with its two crew, and the Skyway carton shipper and guest locker trim.
// Local frames: x forward, z to the left of forward, y up; a is the plan angle (0 = east, pi/2 = north).
import * as T from 'three'
import {V, ctx} from '../../core/scene-context.mjs'
import {createFloorCareKit} from './floor-care-kit.mjs'
import {buildAccessPanels} from './access-panels.mjs'
import {createScrubberCaddy} from './scrubber-caddy.mjs'
import {createFloorCarePaint} from './floor-care-paint.mjs'
import {buildFloorScrubber} from './floor-scrubber.mjs'
import {buildFloorCareWall} from './floor-care-wall.mjs'
import {buildFloorCareCrew} from './floor-care-crew.mjs'
import {buildFloorCareBench} from './floor-care-bench.mjs'
import {buildCartonShipper} from './carton-shipper.mjs'
import {buildDayLockerTrim} from './day-locker-trim.mjs'
import {Y0B} from './floor-care-kit.mjs'

export function buildAccessPanelsAndFloorCare() {
  const {put, box, pad, beam, tube, group} = ctx
  const {use, current, canvasMat, textPlate, rhBadge, svMark, svPlate, wf, frame, tape, floorPlane} = createFloorCareKit({
    group,
    put,
    beam,
    tube,
    pad,
  })
  const {placed} = buildAccessPanels({wf, rhBadge, use})
  const {plateUnit, equipBay} = createScrubberCaddy({frame, svMark, svPlate, tape, pad, floorPlane, textPlate})
  use('shell0')
  {
    const top = 0.14
    equipBay(-59.2, 82.95, 3.1, 0.95, top, 'Wheeled equipment', {stop: 'n'})
    // The working SV faces east. Keep the factory caddy next to it and both
    const {
      ink,
      obsidian,
      navy,
      violet,
      rubber,
      graph,
      steel,
      silver,
      copper,
      brass,
      gold,
      marigold,
      lemon,
      milk,
      pink,
      coral,
      crimson,
      crimsonL,
      plum,
      lilac,
      mint,
      aqua,
      teal,
      ice,
      royal,
      sky,
      S,
      tau,
      hard,
      people,
      soft,
      paintOn,
      tint,
      face,
      quad,
      bridge,
      spin,
      disk,
      orb,
      block,
      bar,
      line,
      pool,
      glint,
      badge,
      svFloorPlate,
      unit,
    } = createFloorCarePaint({canvasMat, frame, top})
    buildFloorScrubber({
      block,
      ink,
      navy,
      gold,
      lemon,
      teal,
      aqua,
      obsidian,
      floorPlane,
      svFloorPlate,
      top,
      pool,
      violet,
      bridge,
      steel,
      graph,
      S,
      face,
      badge,
      marigold,
      mint,
      unit,
      svPlate,
      line,
      bar,
      disk,
      rubber,
      tau,
      quad,
      silver,
      brass,
      orb,
      crimson,
      coral,
      ice,
      plum,
      lilac,
      glint,
      spin,
      crimsonL,
      tint,
      copper,
      milk,
      pink,
    })
    buildFloorCareWall({
      block,
      navy,
      violet,
      obsidian,
      copper,
      S,
      disk,
      brass,
      face,
      lemon,
      bar,
      steel,
      spin,
      orb,
      gold,
      milk,
      line,
      teal,
      mint,
      plum,
      lilac,
      ice,
      glint,
      tau,
      silver,
      coral,
      graph,
      royal,
      sky,
      aqua,
      crimson,
      pink,
    })

    buildFloorCareCrew({
      orb,
      obsidian,
      aqua,
      silver,
      ice,
      ink,
      navy,
      milk,
      paintOn,
      people,
      face,
      S,
      block,
      brass,
      bar,
      steel,
      disk,
      gold,
      lemon,
      spin,
      teal,
      plum,
      lilac,
      violet,
      mint,
      glint,
      crimson,
      crimsonL,
      line,
      hard,
    })
    buildFloorCareBench({
      S,
      face,
      marigold,
      gold,
      lemon,
      navy,
      teal,
      ink,
      orb,
      ice,
      milk,
      bar,
      block,
      violet,
      aqua,
      lilac,
      pink,
      mint,
      brass,
      paintOn,
      people,
      copper,
      spin,
      silver,
      royal,
      tau,
      obsidian,
      glint,
      sky,
      hard,
      pool,
      disk,
      graph,
      steel,
      quad,
    })
    for (const b of [hard, soft, people]) {
      const geo = new T.BufferGeometry(),
        fade = b === soft
      geo.setAttribute('position', new T.Float32BufferAttribute(b.p, 3))
      geo.setAttribute('color', new T.Float32BufferAttribute(b.c, fade ? 4 : 3))
      const m = new T.Mesh(
        geo,
        new T.MeshBasicMaterial({vertexColors: true, side: T.DoubleSide, transparent: fade, depthWrite: !fade, forceSinglePass: true}),
      )
      m.position.copy(V(-58.4, top, 83.4))
      m.name = fade ? 'SweepVolt • reflections' : b === people ? 'SweepVolt • crew' : 'SweepVolt • SV-42 wash bay'
      if (b === people) group('peopleSweep0').add(m)
      else current().add(m)
    }
    use('shell0')
    plateUnit(-56.82, 83.43, 0, top, {brush: false})
  }
  // Underway: west pocket bay on the same north wall, west of the first pilaster (x -48), clear of the bay-1 machine
  use('shellB')
  {
    const top = Y0B + 0.04
    equipBay(-52.3, 62.55, 3.6, 1.0, top, 'Wheeled equipment', {stop: 'n'})
    plateUnit(-51.2, 63.05, 0, top)
    plateUnit(-49.7, 63.05, 0, top, {brush: false})
  }

  buildCartonShipper({canvasMat, use, frame})
  buildDayLockerTrim({use})
  return placed
}
