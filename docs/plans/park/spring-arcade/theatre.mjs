import * as THREE from 'three'
import {placeCast} from './park-cast.mjs'

// Local metres. The south wall is z=0. The viewer maps plan north into world space.
const pi = Math.PI
const vec = p => new THREE.Vector3(...p)
const gold = 0xb0743d, gilt = 0xffbc53, bone = 0xffe9b8, ink = 0x1c1020
const cherry = 0x541635, red = 0xb32144, garnet = 0x801331
const teal = 0x18404a, rust = 0xbd5738, acid = 0xc1f734, iron = 0x112234
const exitGreen = 0xc2f7bf, amber = 0xffb845
const lamps = new Set([bone, gilt, acid, 0xff7817, 0xfffbd9, exitGreen, amber])

// Batch the static study by lighting treatment. Bake individual primitive transforms
// into vertex positions so the dozens of tiny enamel stitches need no extra draws.
function workshop(group) {
  const batches = [{}, {}]
  for (const b of batches) Object.assign(b, {pos: [], normals: [], rgb: [], index: []})
  function add(g, c, p, rotation = 0) {
    if (rotation instanceof THREE.Quaternion) g.applyQuaternion(rotation)
    else if (rotation) g.rotateZ(rotation)
    if (p) g.translate(...p)
    const b = batches[+lamps.has(c)], offset = b.pos.length / 3
    const colour = new THREE.Color(c)
    b.pos.push(...g.attributes.position.array)
    b.normals.push(...g.attributes.normal.array)
    for (let i = 0; i < g.attributes.position.count; i++) b.rgb.push(colour.r, colour.g, colour.b)
    if (g.index) for (const i of g.index.array) b.index.push(offset + i)
    else for(let i=0;i<g.attributes.position.count;i++) b.index.push(offset+i)
  }
  function finish() {
    batches.forEach(({pos, normals, rgb, index}, i) => {
      const g = new THREE.BufferGeometry()
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
      g.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
      g.setAttribute('color', new THREE.Float32BufferAttribute(rgb, 3))
      g.setIndex(index)
      const Material = i ? THREE.MeshBasicMaterial : THREE.MeshLambertMaterial
      group.add(new THREE.Mesh(g, new Material({vertexColors: true, side: THREE.DoubleSide})))
    })
  }
  function bulb(c, p, x, y = x, z = x, a) {
    add(new THREE.SphereGeometry(1, 12, 8).scale(x, y, z), c, p, a)
  }
  function box(c, p, x, y, z, a) {
    add(new THREE.BoxGeometry(x, y, z), c, p, a)
  }
  function rod(c, p, q, r, tip = r, sides = 12) {
    const a = vec(p), b = vec(q), d = b.clone().sub(a)
    const rot = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())
    add(new THREE.CylinderGeometry(tip, r, a.distanceTo(b), sides), c, a.lerp(b, .5).toArray(), rot)
  }
  function curve(c, path, r) {
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path.map(vec)), path.length * 3, r, 8), c)
  }
  function ring(c, p, r, t, yScale = 1) {
    add(new THREE.TorusGeometry(r, t, 6, 32).scale(1, yScale, 1), c, p)
  }
  return {add, bulb, box, rod, curve, ring, finish}
}

export function theatre(group) {
  const {add, bulb, box, rod, curve, ring, finish} = workshop(group)
  const centre = 1.45
  const sides = [-1, 1]
  const silk = 0xffc850, jade = 0x70f7c6
  const velvetDark = 0x160712, velvetDeep = 0x280a1c, velvetPlum = 0x3b0a22
  const crimsonBright = 0xba1f43, crimsonMid = 0x991637, garnetDeep = 0x5c0e27
  const goldWarm = 0xd69648, goldShade = 0x875021, steel = 0x2b3648, ivory = 0xe9d0a2

  // Recess, swept stitch and 32 house seats.
  for (const s of sides) {
    curve(gold, [[1.45*s,.028,.1],[3.15*s,.028,1.4],[3.15*s,.028,3.0],[1.45*s,.028,4.3],[1.45*s,.028,7],[1.55*s,.028,9.5],[3*s,.028,11],[6*s,.028,12],[(s<0?8:6.9)*s,.028,14.4]], .028)
    for (const z of [4.5, 6, 7.5, 9]) for (let i = 0; i < 4; i++) {
      const x = (1.9 + .8*i)*s
      box(ink, [x,.22,z], .55,.43,.58)
      box(garnet, [x,.47,z], .73,.17,.7)
      box(velvetDeep, [x,.39,z-.02], .74,.035,.71)
      bulb(gold, [x,.7,z-.3], .39,.39,.13)
      bulb(cherry, [x,.7,z-.31], .355,.355,.14)
      box(goldWarm, [x,.77,z-.444], .074,.074,.024,pi/4)
      bulb(gilt, [x,.77,z-.456], .034)
      box(gold, [x+.35*s,.6,z], .07,.1,.78)
      box(goldWarm, [x+.35*s,.6,z-.395], .084,.114,.03)
    }
  }

  // House dressing. Draped bays recede along both walls, and swags darken the ceiling
  // so the lit mouth is the brightest, most detailed plane in the room (guide §2, §12).
  for (const s of sides) for (const z of [1.4, 3.9, 6.4, 8.9, 11.4]) {
    if (s > 0 && z > 7) continue
    rod(gold, [9.72*s,2.3,z], [9.72*s,7.25,z], .1, .075)
    rod(iron, [9.72*s,4.1,z], [9.6*s,4.1,z], .04)
    bulb(gold, [9.6*s,3.92,z], .09, .05, .09)
    bulb(gilt, [9.6*s,4.1,z], .11, .16, .11)
    bulb(gold, [9.62*s,2.3,z], .16, .1, .16)
    if (z < 11) {
      curve(cherry, [[9.6*s,7.3,z],[9.55*s,6.55,z+1.25],[9.6*s,7.3,z+2.5]], .26)
      curve(gold, [[9.45*s,7.0,z+.15],[9.4*s,6.3,z+1.25],[9.45*s,7.0,z+2.35]], .035)
    }
  }
  // A dark tent of radial swags over the house, kept north of z 12.3 out of the sight cone.
  bulb(gold, [0,7.42,6.5], .55, .18, .55)
  bulb(gilt, [0,7.3,6.5], .2, .1, .2)
  for (let i = 0; i < 12; i++) {
    const a = i*pi/6, ex = Math.max(-9.5, Math.min(9.5, 13*Math.sin(a))), ez = Math.max(.6, Math.min(12.2, 6.5 + 13*Math.cos(a)))
    curve(i%2 ? garnet : cherry, [[0,7.38,6.5],[ex*.5,6.75,6.5+(ez-6.5)*.5],[ex,7.4,ez]], .3)
  }
  // Overhead stage fly-batten spanning the rigging gallery above Devoura's mask crown.
  rod(iron, [-9.3,7.34,15.88], [9.3,7.34,15.88], .06)
  for (let x = -7.2; x <= 7.25; x += 2.4) rod(gold, [x-.08,7.34,15.88], [x+.08,7.34,15.88], .082)
  // Helper for low-poly faceted panels sharing the house's two colour batches.
  function quad(c, a, b, d, e) {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(
      e ? [...a,...b,...d,...a,...d,...e] : [...a,...b,...d], 3))
    g.computeVertexNormals()
    add(g, c)
  }
  // Fringed scalloped valance on both sides of the forked mask, anchored to twin iron proscenium rails.
  for (const s of sides) {
    rod(iron, [2.25*s,7.42,14.22], [9.85*s,7.42,14.22], .055)
    rod(iron, [2.25*s,7.18,14.22], [9.85*s,7.18,14.22], .034)
    for (let i = 0; i < 4; i++) {
      const x0 = 2.4 + i*1.9
      // Faceted zig-zag velvet valance relief: deep plum shadow trough + warm crimson crest ribs.
      const xA = x0*s, xM = (x0+.95)*s, xB = (x0+1.9)*s
      const xL = (x0+.48)*s, xR = (x0+1.42)*s
      quad(velvetPlum, [xA,7.48,14.18], [xL,7.48,14.12], [xL,6.92,13.94], [xA,7.32,14.08])
      quad(i%2 ? crimsonMid : garnet, [xL,7.48,14.12], [xM,7.48,14.02], [xM,6.62,13.84], [xL,6.92,13.94])
      quad(garnetDeep, [xM,7.48,14.02], [xR,7.48,14.12], [xR,6.92,13.94], [xM,6.62,13.84])
      quad(velvetDeep, [xR,7.48,14.12], [xB,7.48,14.18], [xB,7.32,14.08], [xR,6.92,13.94])
      // Shadowed underside bevel tucking into the braided gold valance hem.
      quad(velvetDark, [xA,7.32,14.08], [xM,6.62,13.84], [xM,6.50,13.94], [xA,7.20,14.16])
      quad(velvetDark, [xM,6.62,13.84], [xB,7.32,14.08], [xB,7.20,14.16], [xM,6.50,13.94])
      // Braided antique-gold valance border + fine gilt top thread + hanging tassel drops.
      curve(gold, [[xA,7.26,13.98],[xL,6.86,13.86],[xM,6.56,13.78],[xR,6.86,13.86],[xB,7.26,13.98]], .056)
      curve(gilt, [[xA,7.29,13.92],[xM,6.60,13.72],[xB,7.29,13.92]], .018)
      for (let k = 1; k < 5; k++) {
        const tx = (x0 + k*.38)*s
        const ty = 7.20 - .62*Math.sin(k*pi/5)
        const tz = 13.92 - .16*Math.sin(k*pi/5)
        box(goldWarm, [tx, ty - .02, tz], .062, .054, .062, pi/4)
        rod(gold, [tx, ty - .04, tz], [tx, ty - .24, tz], .022, .048, 6)
        rod(goldWarm, [tx, ty - .24, tz], [tx, ty - .30, tz], .048, .01, 6)
      }
    }
    // Forged valance hanger brackets and C-clamps at each swag peak.
    for (let i = 0; i <= 4; i++) {
      const xb = (2.4 + i*1.9)*s
      rod(iron, [xb,7.16,14.22], [xb,7.46,14.22], .04)
      rod(gold, [xb,7.36,14.22], [xb,7.34,13.96], .038)
      bulb(gold, [xb,7.34,13.92], .072)
      bulb(gilt, [xb,7.34,13.85], .032)
    }
    // Proscenium canister spotlight clamped below the valance rail (stays below the bypass grazing line).
    const sx = centre + s*3.75, sy = 6.68, sz = 14.32
    rod(iron, [sx,7.18,14.22], [sx,sy+.14,sz], .032)
    box(gold, [sx,7.18,14.22], .11, .11, .11)
    const sDir = vec([centre - sx, 2.7 - sy, 15.95 - sz]).normalize()
    const sBack = vec([sx, sy, sz]).addScaledVector(sDir, -.22).toArray()
    const sFront = vec([sx, sy, sz]).addScaledVector(sDir, .20).toArray()
    const sRim = vec([sx, sy, sz]).addScaledVector(sDir, .23).toArray()
    rod(steel, sBack, sFront, .125, .14)
    rod(gold, sFront, sRim, .148, .155)
    bulb(amber, sRim, .095)
    // Spoked rigging pulleys and counterweight arbors above the wings.
    const wx = 8.6*s
    ring(iron, [wx,6.6,15.9], .55, .09)
    for (let k = 0; k < 6; k++) {
      const a = k*pi/3
      rod(steel, [wx,6.6,15.9], [wx + .52*Math.cos(a), 6.6 + .52*Math.sin(a), 15.9], .026)
    }
    rod(iron, [wx,6.6,15.9], [wx,7.4,15.9], .055)
    bulb(gold, [wx,6.6,15.9], .14)
    rod(iron, [wx,6.05,15.9], [wx,1.2,15.9], .024)
    for (const dz of [-.14, .14]) rod(steel, [wx,7.2,15.9+dz], [wx,.6,15.9+dz], .014)
    for (let k = 0; k < 4; k++) box(k%2 ? iron : steel, [wx, 1.15 + k*.18, 15.9], .34, .13, .28)
    box(gold, [wx, 1.88, 15.9], .36, .06, .3)
    bulb(iron, [wx,1.02,15.9], .16, .2, .16)
  }
  // Secondary spoked fly-sheave wheel in the stage-right wing (clear of the left Split Guardian).
  ring(iron, [7.35,6.92,15.82], .42, .07)
  for (let k = 0; k < 6; k++) {
    const a = k*pi/3
    rod(steel, [7.35,6.92,15.82], [7.35 + .39*Math.cos(a), 6.92 + .39*Math.sin(a), 15.82], .02)
  }
  rod(iron, [7.35,6.92,15.82], [7.35,7.42,15.86], .045)
  bulb(gold, [7.35,6.92,15.82], .11)
  rod(iron, [7.35,7.32,15.82], [8.6,7.12,15.9], .02)
  rod(iron, [7.35,6.52,15.82], [8.6,6.12,15.9], .018)


  // Reveal flat 2.2 m inside the south aperture. With the admission curtain open, the bright
  // bypass sees a closed velvet lip, not the stage (opt-in). Guests round it on 2.1 m lanes
  // following the split stitch, then the mouth opens in one view (guide §2 squeeze and reveal).
  box(ink, [0,1.5,2.22], 5.4, 3.0, .14)
  for (let i = 0; i < 14; i++) bulb(i%2 ? cherry : 0x380f23, [-2.6+i*.4,1.45,2.1], .2, 1.42, .14)
  rod(gold, [-2.72,3.02,2.08], [2.72,3.02,2.08], .06)
  rod(gold, [-2.72,.08,2.08], [2.72,.08,2.08], .04)
  curve(red, [[-2.5,2.55,2.0],[0,2.05,1.96],[2.5,2.55,2.0]], .2)
  curve(red, [[-2.5,2.55,2.0],[0,2.9,1.96],[2.5,2.55,2.0]], .14)
  for (let i = -5; i <= 5; i++) box(bone, [i*.4,2.32+.0026*i*i*4,1.86], .2,.22,.06)

  // East exit lock. The side door at z 9.7-12.3 stays open for discharge, but a full-height
  // lined baffle and north return mean no straight line from the bypass reaches the stage.
  // Guests turn south out of the house, walk 2.7 m wide past the baffle and leave east.
  box(ink, [7.1,3.8,10.87], .16, 7.6, 5.74)
  box(ink, [8.5,3.8,13.82], 2.84, 7.6, .16)
  box(ink, [8.53,5.3,8.0], 2.78, 4.6, .16)
  for (let i = 0; i < 14; i++) bulb(i%2 ? cherry : 0x380f23, [6.98,3.6,8.25+i*.4], .2, 3.5, .22)
  for (let i = 0; i < 7; i++) bulb(i%2 ? cherry : 0x380f23, [7.5+i*.4,5.3,7.88], .2, 2.2, .14)
  rod(gold, [6.92,.1,8.0], [6.92,.1,13.75], .04)
  rod(gold, [6.92,7.2,8.0], [6.92,7.2,13.75], .05)
  rod(gold, [7.2,3.0,7.86], [9.86,3.0,7.86], .06)
  box(exitGreen, [8.53,3.12,7.84], 1.6, .08, .03)
  curve(gold, [[4.9,.028,7.1],[7.6,.028,7.25],[8.55,.028,8.3],[8.55,.028,11]], .022)
  // The stage is a segment of a large oval. Hide the crossover behind its back drape.
  box(ink, [0,.3,16.7], 19.8,.6,2.5)
  box(ink, [0,3.95,17.9], 15,6.7,.12)
  for (let i = 0; i < 4; i++) {
    const h = .6 - i*.15
    box(gold, [-8.45,h/2,18.1+i*.31], 1.65,h,.31)
  }
  // Back drape with a deepened central velvet cavity so Mab's pale head and crown pop cleanly.
  rod(iron, [centre-6.4,7.28,17.55], [centre+6.4,7.28,17.55], .055)
  for (let i = -15; i <= 15; i++) {
    const d = Math.abs(i)
    const c = d <= 6 ? (i%2 ? velvetDeep : velvetDark)
      : d <= 10 ? (i%2 ? 0x380f23 : velvetDeep)
      : (i%2 ? cherry : 0x380f23)
    bulb(c, [centre+i*.4,3.98,17.65], .34,3.5,.24)
    if (i%2 === 0) bulb(gold, [centre+i*.4,7.26,17.44], .048)
  }
  bulb(cherry, [centre,.28,16.52], 6.75,.28,1.85)
  const rim = i => [centre + 6.7*Math.sin(i), 16.52 - 1.79*Math.cos(i)]
  const lip = a => [rim(a)[0], .58, rim(a)[1]]
  for (let i = -12; i < 12; i++) {
    const a = i*pi/24, b = (i+1)*pi/24
    const [x,z] = rim(a), [u,v] = rim(b)
    rod(garnet,[x,.3,z+.27],[u,.3,v+.27],.3)
    rod(velvetDark,[x,.515,z-.025],[u,.515,v-.025],.045)
    rod(ink,[x,.028,z-.02],[u,.028,v-.02],.046)
    rod(gold,lip(a),lip(b),.068)
    rod(goldWarm,[x,.538,z-.018],[u,.538,v-.018],.032)
    rod(goldShade,[x,.13,z-.008],[u,.13,v-.008],.03)
    rod(gold,[x,.07,z],[u,.07,v],.052)
    // Paired segments form a scalloped brass arcade alternating with glowing oval apron foot-bulbs.
    const trim = (t,y,off=.055) => [rim(t)[0],y,rim(t)[1]-off]
    if (i%2===0) {
      const step=pi/24
      curve(gold,[trim(a,.08),trim(a+step*.43,.39),trim(b,.49),
        trim(b+step*.57,.39),trim(b+step,.08)],.034)
      box(goldWarm, trim(b, .51, .062), .08, .08, .06, pi/4)
      box(gilt,trim(a,.34),.21,.21,.075,pi/4)
      box(red,[x,.34,z-.11],.155,.155,.06,pi/4)
    } else {
      const mid = (a + b) * .5
      const [mx, mz] = rim(mid)
      bulb(ink, [mx, .30, mz - .052], .098, .155, .042)
      bulb(gold, [mx, .30, mz - .064], .084, .138, .04)
      bulb(amber, [mx, .30, mz - .078], .058, .106, .034)
      bulb(gilt, [mx, .31, mz - .094], .032, .066, .022)
    }
  }
  // Six wind-up jaws across the footlights, mounted in brass-and-iron footlight housings.
  for (let i = -2.5; i < 3; i++) {
    const [x,z] = rim(i*.28)
    rod(velvetDark,[x,.54,z],[x,.556,z],.29,.28,12)
    rod(iron,[x,.54,z],[x,.59,z],.245,.235)
    for (let b = 0; b < 4; b++) box(gold, [x + .2*Math.cos(b*pi/2+.4), .59, z + .2*Math.sin(b*pi/2+.4)], .042, .036, .042)
    rod(gold,[x,.58,z],[x,.74,z],.2,.09)
    // Footlight reflector scoop and warm filament bar aimed upstage toward Mab.
    box(iron, [x,.64,z+.18], .52, .15, .14)
    box(gold, [x,.72,z+.16], .50, .04, .12)
    box(goldWarm, [x,.742,z+.12], .48, .018, .04)
    box(amber, [x,.68,z+.245], .40, .06, .04)
    bulb(amber, [x,.89,z+.02], .14, .055, .08)
    for (const d of sides) {
      bulb(red,[x,.89+d*.115,z], .33,.095,.2, d*.17)
      for(let k=-2;k<=2;k++) box(bone,[x+k*.107,.89+d*(.052+k*.017),z-.19], .094,.075,.063)
    }
    // Articulated jaw hinge clevis and attached wind-up key shaft.
    box(iron, [x-.27,.89,z], .09, .14, .12)
    box(gold, [x-.29,.89,z-.05], .064, .064, .064, pi/4)
    bulb(iron, [x+.26,.8,z], .062)
    rod(gold, [x+.22,.8,z], [x+.295,.8,z], .024, .024, 6)
    ring(gold,[x+.37,.8,z],.082,.026)
    ring(gilt,[x+.37,.8,z-.012],.082,.011)
    if (i < 2.4) {
      const [nx, nz] = rim((i+1)*.28)
      rod(iron, [x,.6,z+.24], [nx,.6,nz+.24], .026, .026, 6)
    }
  }
  // Reuse the shared low-poly faceted quad/triangle helper for pleats, teeth, and mask planes.
  const panel = quad

  // Velvet backing between the lighting rail and the top of the mouth.
  // The pleats follow the off-centre mask rather than the house centre.
  for(let i=-22;i<22;i++){
    const hem=k=>[centre+k*.36,6.18+.19*Math.cos(k*.92),15.38+.175*(k%2)]
    const top=k=>[centre+k*.36,7.49,15.46+.13*(k%2)]
    panel(i%2?0x6b1130:0x2b0819,hem(i),top(i),top(i+1),hem(i+1))
  }
  for(const s of sides){
    // Faceted central valance swags framing the mask crown, matching the side scalloped valance.
    panel(velvetPlum,[0,7.49,15.05],[1.21*s,7.49,14.95],[1.21*s,6.78,14.88],[0,7.32,14.96])
    panel(garnetDeep,[1.21*s,7.49,14.95],[2.42*s,7.49,15.05],[2.42*s,7.32,14.96],[1.21*s,6.78,14.88])
    panel(velvetDark,[0,7.32,14.96],[1.21*s,6.78,14.88],[1.21*s,6.68,14.98],[0,7.22,15.04])
    panel(velvetDark,[1.21*s,6.78,14.88],[2.42*s,7.32,14.96],[2.42*s,7.22,15.04],[1.21*s,6.68,14.98])
    curve(garnet,[[0,7.47,14.99],[1.21*s,6.93,15.03],[2.42*s,7.47,14.99]],.22)
    curve(gold,[[0,7.24,14.85],[1.21*s,6.68,14.86],[2.42*s,7.24,14.85]],.044)
    curve(gilt,[[0,7.26,14.81],[1.21*s,6.70,14.82],[2.42*s,7.26,14.81]],.016)
    for (let k = 1; k < 4; k++) {
      const tx = (k * .6) * s, ty = 7.20 - .52 * Math.sin(k * pi / 4)
      rod(gold, [tx, ty, 14.84], [tx, ty - .20, 14.84], .018, .04, 6)
      rod(goldWarm, [tx, ty - .20, 14.84], [tx, ty - .25, 14.84], .04, .008, 6)
    }
  }
  // Amber pool on the boards, subtle timber plank seams across the stage deck, and angled backcloth beam.
  for(const [c,w,d,y] of [[0x9a512d,3.18,1.44,.604],[0xe28b39,2.24,1.26,.613]]) {
    add(new THREE.CylinderGeometry(1,1,.014,32).scale(w,1,d),c,[centre,y,16.31])
  }
  for (let p = 0; p < 8; p++) {
    const pz = 15.05 + p * .31
    const uOuter = (pz - 16.52) / 1.72
    if (Math.abs(uOuter) < .96) {
      const span = 6.25 * Math.sqrt(1 - uOuter * uOuter)
      box(velvetDeep, [centre, .603, pz], span * 2, .006, .022)
    }
    const uPool = (pz - 16.31) / 1.24
    if (Math.abs(uPool) < .95) {
      const pSpan = 2.18 * Math.sqrt(1 - uPool * uPool)
      box(0x823e21, [centre, .621, pz], pSpan * 2, .004, .018)
    }
  }
  for (const s of sides) {
    const point = (x,y,z=15.65) => [centre+s*x,y,z]
    for (let i=0;i<12;i++) {
      const beam=(k,y)=>point((.23+(5.94-y)*.48)*k/12,y,17.22+(k%2)*.12)
      panel([0x874125,0x753126,0x692628,0x582025][Math.floor(i/3)],
        beam(i,.6),beam(i+1,.6),beam(i+1,5.94),beam(i,5.94))
    }
    // A pair of fly wheels and faceted worklight lanterns behind the hands.
    const fly=(x,y)=>point(x,y,16.65)
    ring(gold,fly(4.74,6.58),.62,.09)
    ring(gilt,point(4.74,6.58,16.57),.57,.026)
    for(let k=0;k<6;k++){
      const a=k*pi/3
      rod(gold,fly(4.74,6.58),fly(4.74+.59*Math.sin(a),6.58+.59*Math.cos(a)),.06,.047,6)
    }
    bulb(gold,fly(4.74,6.58),.21)
    bulb(gilt,point(4.74,6.58,16.45),.073)
    rod(gold,fly(5.36,6.58),fly(5.36,2),.029, .029, 6)
    rod(gold,fly(4.64,5.95),fly(.55,7),.033, .033, 6)
    rod(gold,fly(4.49,7.17),fly(3.56,7.56),.03, .03, 6)
    rod(gold,fly(2.94,7.59),fly(2.94,6.98),.026, .026, 6)
    ring(gold,point(2.94,7.08,16.65),.075,.018)
    rod(gold,fly(2.94,7.04),fly(2.94,6.8),.07,.28,6)
    rod(amber,fly(2.94,6.8),fly(2.94,6.47),.236,.114,6)
    rod(gold,fly(2.94,6.47),fly(2.94,6.33),.11,.016,6)
    for (let m = 0; m < 6; m++) {
      const a = m * pi / 3
      rod(goldShade,
        point(2.94 + .245*Math.cos(a), 6.80, 16.65 + .245*Math.sin(a)),
        point(2.94 + .122*Math.cos(a), 6.47, 16.65 + .122*Math.sin(a)), .014, .012, 4)
    }
    bulb(0xfffbd9,point(2.94,6.68,16.51),.098,.13,.068)

    // Each band fans out from the arch into scallops under the raised wrist.
    // Rows run from the toothed edge through two creases to the outer selvage,
    // with stepped Z pleat ridges and color-graduated crimson/plum/garnet shading.
    const rows=[
      [[0,6.25],[2,5.75],[4,5.84],[5.43,6.65]],
      [[0,5.88],[2,5.48],[4.2,5.55],[5.43,6.65]],
      [[1.68,5.46],[3,5.17],[4.59,5.26],[5.43,6.65]],
      [[2.66,5.05],[3.88,4.69],[5,4.81],[5.43,6.65]],
      [[3.13,4.71],[4.16,4.29],[5.44,4.42],[5.43,6.65]],
      [[3.36,4.47],[4.33,4.08],[5.78,4.24],[5.43,6.65]],
      [[3.64,4.12],[4.66,3.77],[5.92,3.91],[6.26,4.36]],
      [[3.93,3.68],[4.99,3.26],[6.22,3.42],[6.04,4.17]],
      [[4.16,3.29],[5.19,2.93],[6.41,3.12],[6.22,3.42]],
      [[4.34,2.94],[5.27,2.64],[6.22,2.86],[6.41,3.12]],
      [[4.52,2.55],[5.52,2.21],[6.57,2.39],[6.22,2.86]],
      [[4.76,2.03],[5.58,1.74],[6.42,1.81],[6.57,2.39]],
      [[4.89,1.62],[5.71,1.36],[6.75,1.44],[6.42,1.81]],
      [[5,1.18],[5.79,1],[6.59,.99],[6.75,1.44]],
      [[5.07,.6],[5.98,.6],[6.78,.6],[6.59,.99]]
    ]
    const velvetCols=[
      [0x911434,crimsonBright,0x851230],[0x5a0e26,0x73122e,0x520b23],
      [0x3d091d,0x520d26,0x38081b],[0x7e112d,0x991636,0x6e0f29],
      [0x991638,crimsonBright,0x8c1332],[0x550d25,0x6e102a,0x4c0b22],
      [0x3a081b,0x4e0c23,0x36081a],[0x8a1331,0xa8183a,0x7c112d],
      [0x540c23,0x6c1027,0x490a20],[0x3c091c,0x510d23,0x36081a],
      [0x630f27,0x7a142f,0x580d23],[0x921434,0xad183b,0x831230],
      [0x4c0b21,0x620f26,0x450a1f],[0x7c122e,0x951535,0x6d0f29]
    ]
    const pleatZ=[-.04,-.26,.08,.16]
    const fold=(i,j)=>{
      const [x,y]=rows[i][j]
      return point(x,y,15.86+[0,.11,-.10,.09][j]+pleatZ[i%4])
    }
    for(let i=0;i<rows.length-1;i++)for(let j=0;j<3;j++){
      panel(velvetCols[i][j],fold(i,j),fold(i,j+1),fold(i+1,j+1),fold(i+1,j))
    }
    // Pinched radial wrist-gather pleats radiating cleanly from each raised gloved hand.
    const gather = [[4.25,5.96,15.72],[4.64,5.48,15.58],[5.06,5.08,15.72],[5.52,4.88,15.58],[5.92,4.96,15.72]]
    const pinch = point(5.43, 6.62, 15.54)
    for (let g = 0; g < gather.length - 1; g++) {
      panel(g % 2 ? velvetPlum : crimsonMid, pinch, point(...gather[g]), point(...gather[g + 1]))
    }
    const joint=point(2.76,6.19,15.37), wrist=point(5.42,6.69,15.39)
    const shoulder=point(.8,6.64,15.35)
    rod(ink,shoulder,joint,.189,.136,7)
    rod(ink,joint,wrist,.148,.084,7)
    // Fit collars and turnbuckles along the lifted arm and its two hoists.
    const along=(a,b,t)=>vec(a).lerp(vec(b),t).toArray()
    rod(iron,along(shoulder,joint,.20),along(shoulder,joint,.31),.24,.21)
    rod(steel,point(1.28,6.31,15.39),point(2.72,6.04,15.39),.045)
    rod(gold,point(1.98,6.18,15.39),point(2.2,6.14,15.39),.062)
    for(const t of [.32,.72]){
      rod(gold,along(shoulder,joint,t-.02),along(shoulder,joint,t+.02),.23-.07*t)
      rod(gold,along(joint,wrist,t-.018),along(joint,wrist,t+.018),.175-.06*t)
    }
    rod(gold,along(joint,wrist,.86),along(joint,wrist,.91),.117)
    for(const [anchor,x] of [[joint,3.22],[wrist,5.4]]){
      const batten=point(x,7.34,15.88)
      rod(iron,anchor,batten,.018)
      rod(gold,along(anchor,batten,.46),along(anchor,batten,.66),.04)
    }
    bulb(iron,point(2.76,6.19,15.45),.237,.227,.14)
    bulb(gold,joint,.21)
    bulb(gilt,point(2.76,6.19,15.17),.072)
    bulb(ink,wrist,.28,.151,.16)
    for(let i=0;i<4;i++){
      const x=5.28+i*.108
      curve(ink,[point(x,6.69,15.34),point(x+.22,6.56+i*.05,15.18),point(x+.24,6.36+i*.047,15.14)],.051)
    }
    // Hidden jaw-arch linkage strut behind the shoulder collar.
    rod(iron, point(.85,5.92,15.92), point(2.15,5.24,15.88), .055)
    bulb(gold, point(2.15,5.24,15.86), .09)
    // Braided gold bullion hem trim and tapered tassels grounding Devoura's outer skirt onto the stage.
    curve(gold, [point(5.08,.76,15.58), point(5.82,.70,15.72), point(6.58,.76,15.88)], .058)
    curve(gilt, [point(5.08,.79,15.52), point(5.82,.73,15.66), point(6.58,.79,15.82)], .018)
    for (let k = 0; k < 7; k++) {
      const tx = 5.18 + k * .225, tz = 15.60 + k * .044
      rod(gold, point(tx, .73, tz), point(tx, .62, tz), .02, .042, 6)
      rod(goldWarm, point(tx, .62, tz), point(tx, .58, tz), .042, .008, 6)
    }
    // Six side eyes nested in recessed velvet shadow pockets with carved gold eyelids and amber iris rings.
    for (const [x,y] of [[3.92,5.03],[4.96,3.71],[5.65,2.26]]) {
      bulb(velvetDark,point(x,y,15.46),.84,.49,.12)
      bulb(ink,point(x,y,15.39),.74,.41,.13)
      bulb(0xff7817,point(x,y,15.27),.49,.295,.105)
      bulb(amber,point(x,y,15.23),.37,.275,.09)
      bulb(gilt,point(x,y,15.19),.24,.255,.075)
      bulb(ink,point(x,y,15.1),.062,.29,.047)
      bulb(bone,point(x-.14,y+.12,15.07),.052)
      for (const d of sides) {
        curve(gold,[point(x-.72,y,15.26),point(x,y+d*.35,15.22),point(x+.72,y+.06,15.26)],.048)
        curve(goldWarm,[point(x-.66,y,15.20),point(x,y+d*.31,15.17),point(x+.66,y+.05,15.20)],.018)
        box(gilt,point(x+d*.72,y+.03,15.21),.09,.09,.06,pi/4)
      }
    }
    // Deep velvet gum-fold arch, segmented brass jaw-strip, and high-luster bevelled enamel teeth.
    const gum=(t,z)=>point(5.08*Math.sin(t),.62+5.19*Math.cos(t),z)
    const arch=Array.from({length:15},(_,i)=>gum(i*pi/28,15.68))
    curve(velvetDark,arch.map(([x,y,z])=>[x,y,z+.26]),.48)
    curve(velvetDeep,arch.map(([x,y,z])=>[x,y,z+.10]),.39)
    curve(garnet,arch,.32)
    curve(gold,arch.map(([x,y,z])=>[x,y,z-.31]),.086)
    curve(goldWarm,arch.map(([x,y,z])=>[x,y,z-.365]),.028)
    for(let i=0; i<7; i++) {
      const t=(i+.5)*pi/14, x=5.08*Math.sin(t), y=.62+5.19*Math.cos(t)
      const length=[1.04,1.35,1.29,1.23,1.07,.9,.71][i]
      const tooth=(u,v,z)=>point(x+u*Math.cos(t)-v*.72*Math.sin(t),y-u*Math.sin(t)-v*(Math.cos(t)+.15),z)
      // Broad cut faces, recessed warm-bisque sides and a bright luminous enamel cutting edge.
      const slice=(u,v,z)=>[tooth(-u,v,z+.22),tooth(0,v,z+.3),tooth(u,v,z+.22),
        tooth(u,v,z-.2),tooth(0,v,z-.31),tooth(-u,v,z-.2)]
      const root=slice(.42,-.045,15.39), bevel=slice(.315,length*.56,15.35)
      for(let k=0;k<6;k++){
        const n=(k+1)%6
        panel([0xa86f55,0xb67a5c,0xd69b75,0xf7cfa4,0xffdfb5,0xc48665][k],root[k],root[n],bevel[n],bevel[k])
        panel(k===3||k===4?bone:k===2||k===5?ivory:0xd9ba92,bevel[k],bevel[n],tooth(.03,length,15.18))
      }
      bulb(velvetDark,tooth(0,-.11,15.56),.40,.28,.20,-s*t)
      bulb(garnet,tooth(0,-.08,15.50),.34,.23,.20,-s*t)
      box(gold,tooth(0,-.065,15.35),.88,.14,.64,-s*t)
      box(goldWarm,tooth(0,-.065,15.03),.84,.065,.04,-s*t)
      box(gilt,gum((i+1)*pi/14,15.20),.085,.085,.07,pi/4)
    }
    // Knife-pleated golden ruff backed by a dark-velvet shadow collar, then the sculpted three-eyed mask.
    for (let i = 0; i < 6; i++) {
      const a0 = i * .33, a1 = (i + 1) * .33
      panel(velvetDark, point(0, 6.54, 15.54),
        point(1.22 * Math.sin(a0), 6.58 - .90 * Math.cos(a0), 15.55),
        point(1.22 * Math.sin(a1), 6.58 - .90 * Math.cos(a1), 15.55))
    }
    for(let i=0;i<11;i++){
      const corner=k=>point(1.16*Math.sin(k*.182),6.6-.84*Math.cos(k*.182),k%2?15.09:15.48)
      if(i%2) box(gilt,corner(i),.062,.062,.05,pi/4)
      panel(i%2?0xffcf5c:i%4===0?0xc68230:0x9b5d22,point(0,6.53,15.04),corner(i),corner(i+1))
    }
    // Sculpted gold neck clasp medallion sits once on the centreline below.
    const chin=point(0,6.28,14.92), bridge=point(0,7.12,14.66), peak=point(0,7.74,14.84)
    const horn=[[0,7.70],[.24,7.45],[.34,7.16],[.65,7.44],[1.05,7.50],[1.39,7.31],[1.49,7.00]]
    const lower=[[0,7.12],[.15,6.78],[.43,6.58],[.75,6.96],[.93,7.19],[1.20,7.24],[1.49,7.00]]
    const crest=k=>point(...horn[k],14.84), edge=k=>point(...lower[k],15.02), back=k=>point(...horn[k],15.16)
    for(let i=0;i<6;i++){
      panel(i<2?crimsonBright:i<4?crimsonMid:garnetDeep,crest(i),crest(i+1),edge(i+1),edge(i))
      panel(velvetPlum,crest(i),back(i),back(i+1),crest(i+1))
    }
    // Forehead peak bevel & sculpted cheek/jaw planes for crisp mask depth.
    panel(crimsonBright,bridge,crest(0),crest(1),edge(1))
    panel(0x7c102e,chin,bridge,crest(2),edge(2))
    panel(crimsonBright,chin,edge(2),edge(3),crest(2))
    panel(velvetPlum,chin,edge(2),point(.43,6.58,15.16),point(0,6.28,15.16))
    // Antique-gold crown piping tracing the temple horns and central jester peak.
    curve(gold,[peak,crest(1),crest(2),crest(3),crest(4),crest(5),crest(6)],.038)
    curve(goldWarm,[chin,edge(2),edge(3)],.028)
  }
  box(gold, [centre, 6.45, 14.98], .22, .16, .12, pi/4)
  box(gilt, [centre, 6.45, 14.91], .11, .11, .06, pi/4)
  box(gilt, [centre, 7.77, 14.81], .09, .12, .07, pi/4)
  // Three sculpted crown eyes with recessed orbital pockets, almond gold bezels, and warm amber iris rings.
  for(const s of [-1,0,1]){
    const x=centre+s*.306,y=s?6.94:7.34,a=-s*.48,h=s?.248:.342
    for(const [z,c,w,k] of [
      [14.77,velvetDark,.215,1.12],
      [14.71,gold,.192,1.03],
      [14.66,gilt,.166,.95],
      [14.62,ink,.148,.88],
      [14.58,0xff7817,.126,.80],
      [14.55,amber,.102,.73],
      [14.525,gilt,.074,.65],
      [14.50,ink,.031,.60]
    ]) bulb(c,[x,y,z],w,h*k,.056,a)
    bulb(bone,[x-.04,y+.06,14.48],.028,.028,.02)
  }
  // Concealed overhead pin-spot canister tucked inside the upper mouth apex, aimed down at Mab's turntable.
  rod(iron, [centre,6.08,16.12], [centre,5.94,16.06], .045)
  rod(steel, [centre,5.96,16.06], [centre,5.74,16.04], .14, .16)
  rod(gold, [centre,5.75,16.04], [centre,5.70,16.04], .165, .17)
  bulb(0xfffbd9, [centre,5.70,16.04], .11, .04, .11)


  // Leave the spindle and spot on stage. Cabinet 13 supplies the performer.
  rod(iron,[centre,.56,15.95],[centre,.64,15.95],1.48,1.45,32)
  rod(goldShade,[centre,.64,15.95],[centre,.685,15.95],1.455,1.425,24)
  rod(gold,[centre,.64,15.95],[centre,1.1,15.95],1.43,1.27,32)
  rod(goldWarm,[centre,.86,15.95],[centre,.90,15.95],1.375,1.355,24)
  for (let i = 0; i < 12; i++) {
    const a = i*pi/6
    rod(steel, [centre + 1.40*Math.cos(a), .64, 15.95 + 1.40*Math.sin(a)], [centre + 1.26*Math.cos(a), 1.09, 15.95 + 1.26*Math.sin(a)], .028, .028, 6)
    box(gilt, [centre + 1.27*Math.cos(a), 1.125, 15.95 + 1.27*Math.sin(a)], .058, .058, .058, pi/4)
  }
  rod(silk,[centre,1.1,15.95],[centre,1.17,15.95],1.25,1.25,32)
  rod(gilt,[centre,1.155,15.95],[centre,1.175,15.95],1.272,1.258,24)
  rod(0xfffbd9,[centre,1.17,15.95],[centre,1.185,15.95],.92,.92,32)

  // Split guardian, and the smaller face peeking out at the right wing.
  ring(ink,[-6.89,2.91,15.52],2.56,.33)
  ring(gold,[-6.89,2.91,15.29],2.52,.068)
  ring(goldWarm,[-6.89,2.91,15.38],2.25,.046)
  for (const a of [0, pi, -pi*.28, -pi*.72, -pi*.5]) {
    const bx = -6.89 + 2.52 * Math.cos(a), by = 2.91 + 2.52 * Math.sin(a)
    box(gold, [bx, by, 15.24], .24, .18, .12, a)
    box(gilt, [bx, by, 15.17], .075, .075, .04, a + pi/4)
  }
  rod(gold, [-6.89, 4.78, 14.94], [-6.89, 6.42, 14.94], .032, .024, 6)
  for (const s of sides) {
    const x=-6.89+s*.58
    bulb(s>0?garnet:0x67556c,[x,5.68,15.34],.74,1.07,.69,-s*.43)
    bulb(s>0?crimsonMid:0x7d6b84,[x+s*.14,5.88,15.14],.42,.56,.38,-s*.43)
    bulb(ink,[x,5.55,14.75],.46,.18,.12,s*.4)
    bulb(s>0?0xff7817:jade,[x,5.58,14.6],.13,.08,.1)
    curve(goldWarm,[[x-s*.38,5.76,14.78],[x,5.88,14.70],[x+s*.36,5.66,14.78]],.026)
    rod(s>0?red:ink,[x,6.2,15.34],[x+s*1.11,7.43,15.55],.47,.01)
    rod(s>0?crimsonBright:0x594661,[x+s*.12,6.22,15.16],[x+s*1.04,7.32,15.38],.22,.01,6)
    bulb(ink,[x+s,4.45,15.48],.62,.34,.5)
    for(let i=0;i<4;i++) {
      const a=x+s*(.76+i*.23)
      curve(0x594661,[[a,4.45,15.47],[a+s*.1,4.48-i*.15,14.95],[a+s*.17,4.06-i*.22,14.89]],.074)
    }
  }
  // A shallow toy rack on the far wall keeps the wing stairs clear.
  box(0x30233e,[-8.23,1.78,21.67],3.05,3.54,.2)
  for(let i=0;i<4;i++){
    const y=.45+i*.79
    box(0x785068,[-8.23,y,21.5],3.08,.108,.47)
    for(let j=0;j<6;j++){
      const x=-9.47+j*.5,c=[gold,0xcc7861,0x6999a2][(i+j)%3]
      rod(c,[x,y+.06,21.43],[x,y+.33,21.43],.148,.099,7)
      bulb(c,[x,y+.41,21.43],.142)
      rod(gold,[x,y+.52,21.43],[x,y+.63,21.43],.047,.015,6)
    }
  }
  rod(ink,[-8.13,5.5,18.9],[-8.13,4,18.9],.027)
  rod(gold,[-8.13,4,18.9],[-8.13,3.7,18.9],.094,.244,8)
  bulb(bone,[-8.13,3.68,18.9],.19,.07,.19)
  const doll = (x,y,z) => [centre+x,y+.3,z]
  curve(0x536234,[doll(5.14,.61,16.8),doll(4.27,1.3,16.8),doll(3.55,2.44,16.65),doll(2.58,2.86,16.34)],.19)
  bulb(0x9b9050,doll(2.44,2.75,16.35),.41,.48,.34,-.52)
  bulb(0xb4a85d,doll(2.38,2.94,16.26),.27,.21,.22,-.52)
  for (const s of sides) {
    bulb(ink,doll(2.44+s*.17,2.76,16.05),.105)
    bulb(gilt,doll(2.44+s*.17,2.76,16),.075)
    curve(0x9b9050,[doll(3.7,2.26,16.4),doll(3.52+s*.41,2.03,16.14),doll(3.41+s*.56,1.79,16.1)],.075)
    rod(gold,doll(3.43+s*.54,1.84,16.11),doll(3.40+s*.57,1.77,16.10),.088,.085,6)
    for(let i=0;i<3;i++) rod(gold,doll(3.41+s*.56,1.79,16.1),doll(3.31+s*(.39+i*.18),1.48-.06*i,16),.05,.01,6)
  }
  box(ink,doll(2.44,2.75,16),.057,.77,.08,-.52)
  for (let i=-3;i<=3;i++) box(bone,doll(2.44+.054*i,2.75+.089*i,15.94),.05,.05,.045)
  // PASS 3 (Grin): hanging brass lanterns, toothed fly gears, jester bell horns and a crest fan.
  // Everything sits north of the z 13.8 valance line, so the bypass sees none of it.
  for (const s of sides) {
    // Faceted hanging lantern on a double chain from the side valance rail.
    const lx = centre + s*3.22, lz = 14.6
    rod(iron, [lx-.07,7.3,14.4], [lx-.03,6.72,lz], .016, .016, 5)
    rod(iron, [lx+.07,7.3,14.4], [lx+.03,6.72,lz], .016, .016, 5)
    rod(gold, [lx,6.72,lz], [lx,6.55,lz], .045, .06, 6)
    rod(goldWarm, [lx,6.55,lz], [lx,6.34,lz], .06, .27, 6)
    rod(gilt, [lx,6.34,lz], [lx,5.62,lz], .27, .2, 6)
    bulb(0xfffbd9, [lx,5.98,lz], .13, .3, .13)
    for (let k = 0; k < 6; k++) {
      const a = k*pi/3 + pi/6
      rod(gold, [lx+.275*Math.cos(a),6.34,lz+.275*Math.sin(a)], [lx+.205*Math.cos(a),5.62,lz+.205*Math.sin(a)], .024, .024, 4)
    }
    rod(gold, [lx,5.62,lz], [lx,5.5,lz], .23, .12, 6)
    bulb(gilt, [lx,5.4,lz], .06, .1, .06)
    // Brass fly gear bolted on the valance rail, in front of the velvet so it reads from the house:
    // toothed ring, spokes and hub, with a small meshing pinion.
    const gx = centre + s*5.55, gy = 6.9, gz = 13.7
    for (let k = 0; k < 20; k++) {
      const a = k*pi/10
      box(gilt, [gx + .6*Math.cos(a), gy + .6*Math.sin(a), gz], .12, .1, .07, a)
    }
    ring(amber, [gx,gy,gz], .52, .05)
    ring(gold, [gx,gy,gz-.05], .52, .02)
    for (let k = 0; k < 6; k++) {
      const a = k*pi/3 + .26
      rod(amber, [gx,gy,gz-.02], [gx + .5*Math.cos(a), gy + .5*Math.sin(a), gz-.02], .035, .03, 5)
    }
    bulb(gilt, [gx,gy,gz-.04], .13, .13, .06)
    bulb(goldWarm, [gx,gy,gz-.09], .05)
    const px = gx - s*.95, py = 7.05
    ring(amber, [px,py,gz], .24, .045)
    for (let k = 0; k < 9; k++) {
      const a = k*2*pi/9
      box(gilt, [px + .29*Math.cos(a), py + .29*Math.sin(a), gz], .09, .07, .06, a)
    }
    bulb(gilt, [px,py,gz-.04], .08, .08, .05)
    // Jester horn tips arcing out from the crest, each ending in a gilt bell.
    const hx = centre + s*1.5, tipx = centre + s*2.5
    curve(crimsonMid, [[hx,7.0,14.86],[centre+s*1.9,7.28,14.9],[tipx,7.22,14.96]], .075)
    curve(gold, [[hx,7.04,14.82],[centre+s*1.9,7.32,14.86],[tipx,7.26,14.92]], .02)
    bulb(gilt, [tipx+s*.05,7.14,14.96], .07)
    bulb(gold, [tipx+s*.05,7.14,14.9], .035)
  }
  // Outer ruff: a second ring of warm gold petals behind the teeth tips widens the collar into the
  // golden jester ruff of the reference.
  for (let k = 0; k < 14; k++) {
    const a0 = (k-7)*.2, a1 = (k-6)*.2, am = (k-6.5)*.2
    const rim2 = (a, r) => [centre + r*Math.sin(a)*1.2, 6.54 - r*Math.cos(a)*.78, 15.62]
    const c = k%2 ? 0xffcf5c : 0xc68230
    panel(c, rim2(a0, .9), rim2(a1, .9), rim2(am, 1.55))
    panel(k%2 ? 0xc68230 : 0xe0a03e, rim2(a0, .9), rim2(a1, .9), rim2(am, 1.3))
  }
  // Brass palm activator pedestal, centred in its 1.2 m bay.
  rod(velvetDark,[-4.2,0,12.6],[-4.2,.016,12.6],.69,.66,20)
  rod(gold,[-4.2,0,12.6],[-4.2,.09,12.6],.58,.55)
  rod(cherry,[-4.2,.09,12.6],[-4.2,.85,12.6],.53,.35)
  rod(goldWarm,[-4.2,.45,12.6],[-4.2,.49,12.6],.475,.455,18)
  rod(gold,[-4.2,.8,12.6],[-4.2,.9,12.6],.41,.38)
  rod(gilt,[-4.2,.885,12.6],[-4.2,.905,12.6],.395,.385,18)
  rod(iron,[-4.2,.9,12.6],[-4.2,.95,12.6],.24,.20)
  rod(amber,[-4.2,.925,12.6],[-4.2,.955,12.6],.225,.225,24)
  bulb(gilt,[-4.2,1.08,12.6],.18,.2,.1)
  for(let i=-2;i<=2;i++) rod(gilt,[-4.2,1.09,12.6],[-4.2+i*.14,1.5-i*i*.058,12.55],.055,.036,6)
  // Enamel tooth crest on the south face of the activator drum.
  bulb(gold, [-4.2,.46,12.14], .17, .22, .05)
  bulb(bone, [-4.2,.50,12.09], .10, .10, .035)
  for (const s of sides) rod(bone, [-4.2+s*.04, .47, 12.09], [-4.2+s*.055, .34, 12.09], .042, .016, 6)
  finish()

  // Soft additive downlight shaft, turntable stage pool, and painted contact shadows grounding
  // Mab's pedestal and feet onto the boards while her pale head pops against the deep upper cavity.
  if (typeof document !== 'undefined') {
    const beamCv = document.createElement('canvas')
    beamCv.width = 128; beamCv.height = 256
    const bctx = beamCv.getContext('2d')
    const vGrad = bctx.createLinearGradient(0, 0, 0, 256)
    vGrad.addColorStop(0.0, 'rgba(255, 212, 130, 0.0)')
    vGrad.addColorStop(0.10, 'rgba(255, 212, 130, 0.14)')
    vGrad.addColorStop(0.45, 'rgba(255, 194, 102, 0.20)')
    vGrad.addColorStop(0.76, 'rgba(255, 186, 92, 0.36)')
    vGrad.addColorStop(0.94, 'rgba(255, 180, 84, 0.28)')
    vGrad.addColorStop(1.0, 'rgba(255, 180, 84, 0.0)')
    bctx.fillStyle = vGrad
    bctx.fillRect(0, 0, 128, 256)
    // Soft horizontal bell falloff widening smoothly from the upper pin-spot to the turntable.
    bctx.globalCompositeOperation = 'destination-in'
    for (let y = 0; y < 256; y++) {
      const t = y / 255, half = 16 + 44 * t
      const hGrad = bctx.createLinearGradient(64 - half, 0, 64 + half, 0)
      hGrad.addColorStop(0, 'rgba(255,255,255,0)')
      hGrad.addColorStop(0.35, 'rgba(255,255,255,0.85)')
      hGrad.addColorStop(0.5, 'rgba(255,255,255,1)')
      hGrad.addColorStop(0.65, 'rgba(255,255,255,0.85)')
      hGrad.addColorStop(1, 'rgba(255,255,255,0)')
      bctx.fillStyle = hGrad
      bctx.fillRect(0, y, 128, 1)
    }
    const beamTex = new THREE.CanvasTexture(beamCv)
    beamTex.colorSpace = THREE.SRGBColorSpace
    const beamMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(4.2, 4.65),
      new THREE.MeshBasicMaterial({map: beamTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide})
    )
    beamMesh.position.set(centre, 3.45, 16.58)
    group.add(beamMesh)

    const shadowCv = document.createElement('canvas')
    shadowCv.width = 128; shadowCv.height = 128
    const sctx = shadowCv.getContext('2d')
    const sGrad = sctx.createRadialGradient(64, 64, 24, 64, 64, 64)
    sGrad.addColorStop(0, 'rgba(18, 5, 16, 0.64)')
    sGrad.addColorStop(0.62, 'rgba(20, 6, 18, 0.42)')
    sGrad.addColorStop(0.84, 'rgba(22, 6, 18, 0.16)')
    sGrad.addColorStop(1, 'rgba(22, 6, 18, 0)')
    sctx.fillStyle = sGrad
    sctx.fillRect(0, 0, 128, 128)
    const shadowTex = new THREE.CanvasTexture(shadowCv)
    shadowTex.colorSpace = THREE.SRGBColorSpace
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      polygonOffset: true, polygonOffsetFactor: -3
    })
    const pedShadow = new THREE.Mesh(new THREE.CircleGeometry(1.94, 28), shadowMat)
    pedShadow.rotation.x = -pi / 2
    pedShadow.scale.set(1.02, 0.69, 1)
    pedShadow.position.set(centre, 0.625, 16.16)
    group.add(pedShadow)

    const footShadow = new THREE.Mesh(
      new THREE.CircleGeometry(0.56, 20),
      new THREE.MeshBasicMaterial({
        map: shadowTex, transparent: true, opacity: 0.44, depthWrite: false, side: THREE.DoubleSide,
        polygonOffset: true, polygonOffsetFactor: -3
      })
    )
    footShadow.rotation.x = -pi / 2
    footShadow.position.set(centre, 1.187, 15.95)
    group.add(footShadow)

    const poolCv = document.createElement('canvas')
    poolCv.width = 128; poolCv.height = 128
    const pctx = poolCv.getContext('2d')
    const pGrad = pctx.createRadialGradient(64, 64, 10, 64, 64, 64)
    pGrad.addColorStop(0, 'rgba(255, 206, 118, 0.26)')
    pGrad.addColorStop(0.55, 'rgba(255, 178, 86, 0.14)')
    pGrad.addColorStop(1, 'rgba(255, 160, 70, 0)')
    pctx.fillStyle = pGrad
    pctx.fillRect(0, 0, 128, 128)
    const poolTex = new THREE.CanvasTexture(poolCv)
    poolTex.colorSpace = THREE.SRGBColorSpace
    const poolMesh = new THREE.Mesh(
      new THREE.CircleGeometry(2.1, 24),
      new THREE.MeshBasicMaterial({map: poolTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2})
    )
    poolMesh.rotation.x = -pi / 2
    poolMesh.scale.set(1.05, 0.68, 1)
    poolMesh.position.set(centre, 0.628, 16.18)
    group.add(poolMesh)

    // PASS 3: warm stage light. A hot trapezoid cone from the pin-spot to Mab's turntable, a lit
    // wash on the back drape, a brighter stage pool and soft halos on lanterns, footlights and eyes.
    const glow = (stops, w, h) => {
      const cv = document.createElement('canvas'); cv.width = 64; cv.height = 64
      const c = cv.getContext('2d'), g = c.createRadialGradient(32, 32, 0, 32, 32, 32)
      for (const [o, col] of stops) g.addColorStop(o, col)
      c.fillStyle = g; c.fillRect(0, 0, 64, 64)
      const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace
      return t
    }
    const addMat = map => new THREE.MeshBasicMaterial({map, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide})
    const halo = glow([[0,'rgba(255,214,120,.85)'],[.35,'rgba(255,170,70,.42)'],[1,'rgba(255,140,50,0)']])
    const wash = glow([[0,'rgba(255,190,100,.5)'],[.5,'rgba(255,140,70,.22)'],[1,'rgba(255,110,50,0)']])
    // Halo quads share one texture each, so merge them into a single draw per texture.
    const quads = new Map()
    const spot = (x, y, z, w, h, map = halo) => {
      if (!quads.has(map)) quads.set(map, [])
      quads.get(map).push([x, y, z, w, h])
    }
    // Cone: apex at the pin-spot, base across the turntable. Horizontal soft edges, bright core.
    const coneCv = document.createElement('canvas'); coneCv.width = 64; coneCv.height = 128
    const cctx = coneCv.getContext('2d')
    const cg = cctx.createLinearGradient(0, 0, 64, 0)
    cg.addColorStop(0, 'rgba(255,196,110,0)'); cg.addColorStop(.3, 'rgba(255,196,110,.5)')
    cg.addColorStop(.5, 'rgba(255,226,150,.95)'); cg.addColorStop(.7, 'rgba(255,196,110,.5)'); cg.addColorStop(1, 'rgba(255,196,110,0)')
    cctx.fillStyle = cg; cctx.fillRect(0, 0, 64, 128)
    cctx.globalCompositeOperation = 'destination-in'
    const vg = cctx.createLinearGradient(0, 0, 0, 128)
    vg.addColorStop(0, 'rgba(0,0,0,.55)'); vg.addColorStop(.5, 'rgba(0,0,0,.4)'); vg.addColorStop(1, 'rgba(0,0,0,.7)')
    cctx.fillStyle = vg; cctx.fillRect(0, 0, 64, 128)
    const coneTex = new THREE.CanvasTexture(coneCv); coneTex.colorSpace = THREE.SRGBColorSpace
    const cone = (zc, top, bot) => {
      const g = new THREE.BufferGeometry()
      g.setAttribute('position', new THREE.Float32BufferAttribute([
        centre-top,5.66,zc, centre+top,5.66,zc, centre+bot,1.25,zc, centre-bot,1.25,zc], 3))
      g.setAttribute('uv', new THREE.Float32BufferAttribute([0,1, 1,1, 1,0, 0,0], 2))
      g.setIndex([0,1,2, 0,2,3])
      const m = new THREE.Mesh(g, addMat(coneTex)); group.add(m)
    }
    cone(16.0, .2, 1.45)
    cone(16.3, .35, 1.85)
    // Wash over the back drape, brightest behind Mab's head, plus a wider low pool on the boards.
    spot(centre, 3.1, 17.3, 8.6, 6.2, wash)
    spot(centre, 1.0, 15.2, 6.4, 1.1, wash)
    // Lantern halos, footlight halos and the pin-spot lens.
    for (const sd of sides) {
      spot(centre + sd*3.22, 5.98, 14.45, 1.5, 1.5)
      for (const [x, y] of [[3.92,5.03],[4.96,3.71],[5.65,2.26]]) spot(centre + sd*x, y, 15.1, 1.9, 1.1, wash)
    }
    for (let i = -2.5; i < 3; i++) {
      const [x, z] = rim(i*.28)
      spot(x, .86, z - .22, .85, .5)
    }
    spot(centre, 5.68, 15.85, .9, .5)
    for (const [map, list] of quads) {
      const pos = [], uv = [], idx = []
      list.forEach(([x, y, z, w, h], i) => {
        pos.push(x-w/2,y-h/2,z, x+w/2,y-h/2,z, x+w/2,y+h/2,z, x-w/2,y+h/2,z)
        uv.push(0,0, 1,0, 1,1, 0,1)
        idx.push(i*4,i*4+1,i*4+2, i*4,i*4+2,i*4+3)
      })
      const g = new THREE.BufferGeometry()
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
      g.setIndex(idx)
      group.add(new THREE.Mesh(g, addMat(map)))
    }
  }

  // The one-metre R3 GLB faces +Z. Cancel the hall's north-axis reflection.
  placeCast(group,'mab_milktooth',vec([centre,1.185,15.95]),[3,3.5,1.2],0,true)
}

export function sluice(group) {
  const {add, bulb, box, rod, curve, ring, finish} = workshop(group)
  const sides = [-1, 1]
  const moss = 0x428e32, slime = 0x77dc2e, copper = 0x8d4436, steel = 0x426575
  const slate = 0x303444, shadow = 0x0e1620, hide = 0x405263

  const berry=0xab2659, algae=0x197943, lime=0x8de623
  // Flat facets catch cool light on Gloxnor's crust. Reuse the opaque workshop batch.
  const rock=(c,p,w,h,d,angle=0)=>add(new THREE.IcosahedronGeometry(1,0)
    .scale(w,h,d),c,p,angle)
  // Taper a thick root into a hanging strand with a luminous meniscus.
  function drip(x,y,z,length,r) {
    const end=y-length+r*.65
    rod(lime,[x,y,z],[x,y-length*.32,z],r,r*.34,7)
    rod(slime,[x,y-length*.32,z],[x,end,z],r*.34,r*.18,6)
    rod(acid,[x,end+r*.65,z],[x,end,z],r*.2,r*.48,7)
    rod(acid,[x,end,z],[x,end-r*.56,z],r*.48,.004,7)
  }

  // The 6 m slot sits above the walk. The shoulders are low enough for the Loop plate.
  for (const s of sides) {
    box(iron,[s*4.5,5.26,10],3,.24,16)
    box(iron,[s*2.91,7.91,10],.16,5.68,16)
    for (let i=0;i<3;i++) {
      const x=(3.45+.98*i)*s
      rod(i===1?copper:teal,[x,4.68,2],[x,4.68,18],.39)
      for (const z of [2.5,6.1,10.1,13.5,16.6]) rod(iron,[x,4.68,z],[x,4.68,z+.14],.455)
    }
    rod(copper,[s*2.55,7.5,2],[s*2.55,7.5,18],.22)
    // Amber aisle guides and the dry side of the grating are true size throughout.
    box(rust,[s*2.018,.017,10],.115,.034,16)
    box(iron,[s*1.84,.018,10],.19,.035,16)
    for(let i=0;i<20;i++) box(gilt,[s*1.84,.04,2.45+i*.79],.103,.02,.39)
    for(let z=s<0?8:3;z<18;z+=2.5) {
      rod(iron,[s*3.86,4.69,z],[s*3.86,3.53,z],.054)
      rod(copper,[s*3.86,3.64,z],[s*3.86,3.53,z],.15,.42)
      bulb(gilt,[s*3.86,3.53,z],.34,.1,.34)
    }
  }
  box(teal,[0,10.68,10],5.9,.21,16)
  box(iron,[0,.012,10],3.55,.024,16)
  for(let i=0;i<96;i++) box(teal,[0,.029,2.08+i/6],3.5,.011,.092)
  for(let i=-7;i<=7;i++) box(teal,[i*.24,.035,10],.042,.009,16)

  // Pipe ribs tighten from 4.64 m pitch to 1.35 m. Their ends turn into the side mains.
  const ribs = [2.53,7.17,9.9,12.65,14.75,16.25,17.6]
  ribs.forEach((z,i) => {
    const r=.365-.018*i, y=9.17-i*.72
    const rib = [[-5.83,3.95,z],[-3.28,4.04,z],[-2.38,4.67,z],[-2.06,Math.max(y-1.67,4.85),z],
      [-1.5,y-.52,z],[0,y,z],[1.5,y-.52,z],[2.06,Math.max(y-1.67,4.85),z],[2.38,4.67,z],[3.28,4.04,z],[5.83,3.95,z]]
    curve(i%3===1?berry:steel,rib,r)
    for (const s of sides) {
      rod(iron,[3.87*s,4.04,z],[4.08*s,4.03,z],r+.076)
      rod(rust,[2.35*s,4.68,z],[2.25*s,4.85,z],r+.066)
      rod(iron,[1.38*s,y-.45,z],[1.16*s,y-.31,z],r+.075)
      rod(copper,[1.27*s,y-.39,z],[1.21*s,y-.35,z],r+.09)
    }
    // Riveted sleeve and a sagging sheet of green on the far tunnel arches.
    if(i>=2) {
      for(const side of sides) {
        rod(berry,[side*2.75,4.3,z],[side*2.58,4.49,z],r+.061)
        bulb(gold,[side*2.62,4.37,z-r-.04],.06)
      }
      const h=Math.max(4.26,y-.83)
      curve(moss,[[-1.92,h-.43,z],[ -1.33,h-.59,z],[ -.85,h-.48,z],[-.36,h+.33,z]],.068)
      drip(-1.08,h-.51,z,.21+.08*(6-i),.105)
    }
    rod(shadow,[0,y,z],[0,y-.62,z],.052)
    rod(iron,[0,y-.55,z],[0,y-.72,z],.14,.4-i*.023)
    bulb(gilt,[0,y-.711,z],.3-i*.02,.09,.29-i*.02)
    for(const side of sides) {
      const x=side*(.22-i*.012)
      rod(iron,[x,y-.68,z],[x*.78,y-.83,z],.018)
      rod(iron,[x*.78,y-.83,z],[0,y-.85,z],.018)
    }
    if(i>=2 && i<=5) {
      const side=i%2?1:-1
      curve(algae,[[side*2.14,y-1.33,z],[side*1.35,y-1.21,z-.14],[side*.58,y-.35,z]],.085)
      drip(side*1.36,y-1.19,z-.14,.37+.14*(5-i),.114)
      drip(side*1.04,y-.96,z-.13,.28,.068)
    }
  })

  // West tank. A faceted green core is enclosed by slanted hoops, low guide lamps and valves.
  box(iron,[-3.97,.32,10],3.74,.64,16)
  box(moss,[-4,.87,10],3.53,.82,15.84)
  box(slime,[-4,1.22,10],3.49,.23,15.79)
  for(let i=0;i<64;i++) {
    const z=2.28+i*.244, r=.085+.13*Math.sin(i*5.21)**2
    bulb(i%4?slime:acid,[-2.68-.32*Math.sin(i*1.87),1.25,z],r,r*1.67,r)
    bulb(i%5?slime:acid,[-2.24,.9+.13*Math.sin(i*4.37),z],.07,r,r)
  }
  for (const [x,y,r,c] of [[-2.23,.61,.115,copper],[-2.47,1.48,.11,iron],[-2.51,1.6,.057,rust]]) {
    rod(c,[x,y,2],[x,y,18],r)
  }
  for(let i=0;i<=8;i++) {
    const z=2.25+1.94*i
    rod(rust,[-2.21,.54,z],[-2.46,1.53,z],.105)
    rod(iron,[-2.46,1.53,z],[-5.84,1.53,z],.097)
    for(let j=0;j<3;j++) rod(gold,[-2.21-.1*j,.68+.35*j,z],[-2.106-.1*j,.68+.35*j,z],.046,.043,6)
    if (i===8) continue
    // Green foam curls behind the rim. Cage lamps face out of the tank skin.
    curve(slime,[[-2.195,.78,z],[-2.19,1.12,z+.55],[-2.2,.91,z+1.42],[-2.19,1.03,z+1.94]],.046)
    for(let j=0;j<3;j++) {
      const t=z+.56+j*.51
      rod(gold,[-2.17,.61,t],[-2.093,.61,t],.046,.041,6)
      box(j===1?berry:rust,[-2.093,.33,t],.02,.42,.39)
    }
    bulb(copper,[-2.24,.34,z+.9],.129,.26,.44)
    bulb(gilt,[-2.09,.34,z+.9],.042,.151,.321)
    for (const dz of [.82,.98]) box(iron,[-2.055,.34,z+dz],.047,.37,.033)
    rod(copper,[-2.73,.47,z+.22],[-2.15,.47,z+.22],.43)
    rod(iron,[-2.19,.47,z+.22],[-2.115,.47,z+.22],.31)
  }

  // A cut pipe and a sealed high return across the aisle. The spill drains into the west tank.
  function flange(x,y,z,r) {
    ring(iron,[x,y,z],r,.139)
    ring(rust,[x,y,z-.075],r,.098)
    bulb(shadow,[x,y,z],r,.99*r,.05)
    for(let i=0;i<10;i++) bulb(gold,[x+r*Math.cos(i*pi/5),y+r*Math.sin(i*pi/5),z-.17],.049)
  }
  // The mouth clears the silhouette of the hand from the entrance. A raised
  // funnel keeps all runoff above the carts and away from the black-water trough.
  curve(berry,[[-2.1,8,10],[.8,7,10],[2.16,6.26,9.2],[2.54,5.12,7.4],[2.54,5.12,5.8]],.61)
  for(const z of [6.15,6.94]) rod(iron,[2.54,5.12,z],[2.54,5.12,z+.12],.695)
  flange(2.54,5.12,5.79,.62)
  ring(copper,[2.54,5.12,5.68],.47,.045)
  for(let i=-2;i<=2;i++) {
    const x=2.54+i*.133, edge=Math.abs(i)
    const fall=[[x,4.96,5.71],[x,4.9,5.15],[x,4.66,4.76],[x-i*.044,4.21,4.56],[x-i*.066,3.78,4.56]]
    curve([algae,lime,slime,acid,moss][i+2],fall,.117)
    if(edge===1) curve(acid,fall.map(([a,b,c])=>[a-.045,b+.01,c-.11]),.023)
  }
  // A short splash guard and ribbed underside read from below the catch basin.
  for(const s of sides) {
    rod(gold,[2.54,3.52,4.78],[2.54+s*.56,3.73,4.78],.04)
    rod(gold,[2.54,3.52,4.78],[2.54,3.73,4.78+s*.56],.04)
  }
  rod(iron,[2.54,3.57,4.78],[2.54,3.76,4.78],.29,.64)
  rod(rust,[2.54,3.73,4.78],[2.54,3.8,4.78],.67)
  rod(slime,[2.54,3.8,4.78],[2.54,3.84,4.78],.6)
  for(let i=0;i<7;i++){
    const x=2.54+.34*Math.cos(i*1.9), z=4.78+.31*Math.sin(i*1.9)
    bulb(i%2?acid:lime,[x,3.86,z],.073,.095,.073)
  }
  curve(copper,[[2.54,3.65,4.78],[2.3,3.79,7.8],[1.91,3.76,8.91],[-1.31,3.76,9.42],[-3.34,3.76,9.42],[-3.64,2.62,9.42]],.18)
  rod(slime,[-3.64,2.66,9.42],[-3.64,1.29,9.42],.164)
  for(let i=0;i<3;i++) {
    const z=11.5+i*2.4
    rod(rust,[-5.74,3.13,z],[-3.47,3.13,z],.52)
    rod(iron,[-3.66,3.13,z],[-3.43,3.13,z],.58)
    curve(slime,[[-3.52,3.13,z],[-3,2.79,z],[-2.88,1.22,z]],.187)
    rod(acid,[-3.37,2.85,z-.15],[-3.28,1.29,z-.15],.052)
  }


  // Gloxnor braces on the brim and reaches forward. The hooked tips stay above the dry lane.
  bulb(slate,[-4.04,2.58,8.52],1.78,1.77,1.6)
  bulb(hide,[-4.43,3.12,7.86],1.36,1.32,1.3)
  bulb(slate,[-3.47,3.51,7.68],1.23,1.26,1.32)
  bulb(shadow,[-3.34,3.17,6.52],.84,.54,.31)
  bulb(hide,[-3.34,2.97,6.61],.78,.38,.34)
  for (const s of sides) {
    const x=-3.36+.46*s
    bulb(shadow,[x,3.81,6.64],.456,.315,.28,s*.43)
    bulb(0xff7817,[x,3.8,6.39],.197,.129,.105,s*.43)
    bulb(gilt,[x,3.8,6.3],.079)
    bulb(hide,[x,4.1,6.65],.61,.22,.42,s*.49)
    for(let i=0;i<5;i++) {
      const t=(i+.5)*.135
      rod(0xe3c756,[-3.32+t*s,3.45+.33*t*t,6.35],[-3.32+t*s,3.13+.41*t*t,6.2],.088,.027)
      rod(0xb9b448,[-3.32+t*s,3.04+.25*t*t,6.27],[-3.32+t*s,3.21+.31*t*t,6.18],.075,.02)
    }
  }
  bulb(slate,[-3.32,3.61,6.48],.28,.22,.32)
  for(const s of sides) bulb(iron,[-3.32+s*.107,3.56,6.18],.068,.08,.04)
  for(let i=0;i<3;i++) {
    const x=-3.74+.35*i
    curve(slime,[[x,2.85,6.41],[x+.09,2.6,6.28],[x+.07,2.22-i*.29,6.28]],.058)
    bulb(acid,[x+.07,2.17-i*.29,6.28],.078,.145,.067)
  }
  // Broken basalt brow, cheek ridges and a channel through the crown.
  for(const s of sides) {
    rock(hide,[-3.34+s*.52,4.12,6.4],.64,.32,.41,s*.49)
    rock(slate,[-3.34+s*.86,3.35,6.53],.39,.51,.38,-s*.32)
    rock(steel,[-3.34+s*.75,3.54,6.32],.27,.11,.22,s*.65)
    rock(hide,[-3.34+s*.29,2.91,6.33],.48,.27,.26,s*.22)
    for(let i=0;i<3;i++) {
      rock(i%2?hide:steel,[-3.37+s*(.14+.29*i),4.46-i*.06,6.86],.34,.43,.45,s*.3)
    }
  }
  curve(slime,[[-3.13,4.77,7.86],[-3.36,4.7,6.94],[-3.26,4.42,6.34],[-3.32,3.98,6.28]],.074)
  drip(-3.32,4.04,6.27,.31,.064)
  curve(lime,[[-2.51,4.24,6.61],[-2.48,3.81,6.33],[-2.56,3.42,6.21]],.12)
  drip(-2.56,3.45,6.21,.97,.121)
  drip(-3.06,2.9,6.12,.75,.095)
  curve(berry,[[-5.72,2.03,5.9],[-5.07,2.09,5.26],[-4.14,2.61,5.85],[-4.12,2.8,6.72]],.15)
  // Planes on the braced forearm break up the smooth cylinders at cart height.
  for(let i=0;i<4;i++){
    rock(i%2?slate:hide,[-3.22-.22*i,2.12+i*.26,5.49+i*.33],.51,.46,.55,-.4)
  }
  curve(algae,[[-4.22,3.51,6.8],[-3.84,2.99,6.05],[-3.6,2.59,5.5],[-3.64,2.28,4.96]],.14)
  drip(-3.64,2.36,4.96,.88,.1)
  // The hand nearest the rail carries the runoff into the tank.
  rod(slate,[-4.29,3.46,7.48],[-3.48,1.83,5.32],.93,.52)
  bulb(hide,[-3.43,1.9,5.47],.72,.48,.58)
  for(let i=0;i<4;i++) {
    const x=-3.91+i*.313
    curve(slate,[[x,1.95,5.48],[x+.15,1.98,4.87],[x+.25,1.43,4.61]],.141)
    curve(i%2?slime:moss,[[x,2.04,5.6],[x+.1,2.12,4.82],[x+.34,1.39,4.53]],.059)
  }
  // The reaching arm arcs up over the brim and the hand comes down towards the guest.
  // A 1.4x palm, splayed knuckles and curled fingers hang 4-6 m ahead of the reveal camera,
  // in the top third of its frame. Claw tips stop at 3.5 m, above the 3.4 m dry-lane limit.
  const H = (x,y,z) => [x,y-.1,z+1.45]
  rod(hide,[-3.07,4.16,8.76],H(-1.35,5.45,8.05),.95,.74)
  bulb(slate,H(-1.35,5.45,8.05),.82,.8,.82)
  rod(hide,H(-1.35,5.45,8.05),H(.05,5.0,5.25),.7,.55)
  bulb(slime,H(-.62,5.62,6.6),.09,.24,.09)
  bulb(slate,H(.2,4.85,4.75),1.12,.6,.92,-.12)
  bulb(hide,H(.2,5.2,4.9),.85,.35,.7)
  for(let i=0;i<4;i++) {
    const x=-.72+.62*i, spread=(i-1.5)*.16
    const knuckle=H(x,4.72+.05*Math.abs(i-1.5),3.92), mid=H(x+spread,4.54,3.55+.13*i), tip=H(x+spread*1.4,4.05+.12*(i%2),3.18+.13*i)
    rod(hide,H(x*.6+.08,4.85,4.6),knuckle,.31,.27)
    bulb(slate,knuckle,.31)
    rod(slate,knuckle,mid,.27,.23)
    bulb(slate,mid,.24)
    rod(slate,mid,tip,.25,.205,7)
    rock(hide,mid,.31,.29,.32,spread)
    rock(slate,tip,.246,.236,.26,spread)
    const [tx,ty,tz]=tip
    rock(steel,[tx,ty+.07,tz-.18],.165,.17,.087)
    curve(i%2?slime:algae,[H(x,4.98,3.98),[mid[0]-.13,mid[1]+.15,mid[2]],[tx-.16,ty+.15,tz-.07],[tx-.13,ty-.09,tz-.18]],.069)
    curve(lime,[[tx-.13,ty-.09,tz-.18],[tx,ty-.18,tz-.145],[tx+.14,ty-.1,tz-.14]],.05)
    drip(tx,ty-.16,tz-.145,ty-3.62-i*.032,.096)
    if(i<3){
      const next=tx+.844
      curve(algae,[[tx+.12,ty+.03,tz],[tx+.42,3.92+.07*i,tz+.04],[next-.13,4.07,tz+.12]],.055)
    }
  }
  // Thumb hooks low on the wet side so the hand reads as gripping, not floating.
  rod(hide,H(-.6,4.7,4.9),H(-1.35,4.2,4.15),.3,.24)
  rod(slate,H(-1.35,4.2,4.15),H(-1.55,3.85,3.7),.24,.15)
  rod(0xe3c756,H(-1.55,3.85,3.7),[-1.62,3.52,5.27],.14,.01)
  for(let i=0;i<4;i++) {
    const x=-4.55+.37*i, y=4.29+.09*Math.sin(2*i)
    curve(i%2?slime:moss,[[x,y,7.84],[x-.13,y-.17,6.94],[x+.07,3.42,6.35],[x+.18,2.36+i*.21,6.19]],.093)
  }

  // Receding falls over the wet bank. Spacing tightens like the ribs so the run feels longer.
  for (const [i,z] of [9.9,11.9,13.6,15.0,16.15,17.1].entries()) {
    const r=.13-.012*i
    rod(acid,[-2.95,4.3,z],[-2.95,1.32,z],r)
    bulb(slime,[-2.95,1.3,z],r*3.2,.07,r*3.2)
    rod(rust,[-3.2,4.42,z],[-2.85,4.42,z],r+.12)
  }
  ribs.forEach((z,i) => {
    curve(slime,[[-2.45,4.62,z],[-2.55,4.0,z+.05],[-2.6,3.1+.1*i,z+.08]],.06)
    bulb(acid,[-2.6,3.05+.1*i,z+.08],.08,.15,.08)
  })

  // The last 6 m. A bulkhead closes the vault end, so no upper-floor sign breaks the story.
  // A riveted pipe mouth then squeezes the guest to 5.1 m before the quieter outfall room,
  // where the leak runs right along the ceiling and the floor chevrons turn to the exit.
  box(teal,[0,8.05,18.12],6.0,5.5,.2)
  ring(rust,[0,8.0,18.0],1.7,.24)
  bulb(shadow,[0,8.0,18.02],1.6,1.6,.06)
  for(let i=0;i<12;i++) bulb(gold,[1.7*Math.cos(i*pi/6),8+1.7*Math.sin(i*pi/6),17.86],.07)
  // Straight jambs keep the barrel clear of the four-metre cart envelope.
  const arch=[[-2.65,.05,18.05],[-2.65,2.5,18.05]]
  for(let i=0;i<=8;i++){
    const a=i*pi/8
    arch.push([-2.65*Math.cos(a),3.55+1.4*Math.sin(a),18.05])
  }
  arch.push([2.65,2.5,18.05],[2.65,.05,18.05])
  curve(iron,arch,.3)
  curve(rust,arch.map(([x,y,z])=>[x*.93,y*.95,z-.2]),.12)
  // Casting bay. A return line carries glowing green resin from the pipe
  // bank to the outfall arch. All this trim joins the two workshop batches.
  // The fittings stay east of the dry lane or above the grating headroom.
  {
    const hub=[2.65,2.68,17.61]
    rod(iron,[2.65,2.68,18.06],hub,.31,.44,12)
    rod(gold,hub,[2.65,2.68,17.54],.447,.423,14)
    rod(ink,[2.65,2.68,17.54],[2.65,2.68,17.51],.401,.397,14)
    rod(bone,[2.65,2.68,17.51],[2.65,2.68,17.496],.338,.338,16)
    for(let j=0;j<13;j++){
      const a=pi*(1.2-j*1.4/12),p=r=>[2.65+r*Math.cos(a),2.68+r*Math.sin(a),17.48]
      rod(j>=10?red:teal,p(j%3?.249:.193),p(.307),.022,.018,4)
    }
    rod(red,[2.65,2.68,17.466],[2.836,2.798,17.466],.039,.014,5)
    rock(ink,[2.65,2.68,17.46],.079,.079,.045)
    for(const h of [.26,.83,1.4,2.04,3.19]){
      rod(slate,[2.65,h,18.05],[2.65,h+.13,18.05],.35,.35,10)
      rod(h<1?gilt:acid,[2.65,h+.048,18.05],[2.65,h+.076,18.05],.363,.363,10)
    }
    curve(algae,[[2.66,3.43,17.96],[2.82,3.82,17.68],[3.73,3.94,17.5],[5.07,3.85,17.28],[5.38,4.64,17.22]],.141)
    curve(acid,[[2.69,3.44,17.828],[2.85,3.755,17.55],[3.73,3.865,17.38],[5.02,3.78,17.171]],.027)
    for(const [x,y,z,l] of [[2.88,3.76,17.68,.42],[3.48,3.85,17.53,.19],[4.58,3.82,17.36,.38],[4.81,3.8,17.33,.62]]){
      rock(lime,[x,y,z],.2,.12,.132)
      drip(x,y,z,l,.134)
    }
    for(let i=0;i<9;i++){
      const z=13.5+.82*i
      box(steel,[5.84,3.05,z],.15,.14,.772)
      box(i%3===0?acid:amber,[5.745,3.04,z],.047,.046,.6)
      box(copper,[5.79,2.93,z-.39],.24,.18,.15)
      rock(gold,[5.652,2.925,z-.39],.041,.049,.047)
    }
    for(let j=0;j<3;j++){
      const z=14.95+j*.79
      rod(copper,[3.48,4.61,z],[3.48,3.46,z],.05,.055,6)
      rod(iron,[3.48,3.64,z],[3.48,3.412,z],.126,.29,8)
      rod(gilt,[3.48,3.411,z],[3.48,3.381,z],.255,.235,8)
      rock(bone,[3.48,3.377,z],.169,.063,.169)
    }
  }
  for(let i=1;i<12;i++) bulb(gold,[arch[i][0]*.97,arch[i][1]*.97,17.78],.075)
  // Copper main carries the leak over the outfall room and bends towards the lagoon door.
  curve(copper,[[-2.2,4.7,18.4],[.2,4.75,19.2],[2.6,4.7,20.6],[3.4,4.75,21.6]],.42)
  flange(3.4,4.75,21.68,.42)
  for(let i=0;i<3;i++) bulb(gilt,[-1.2+i*1.7,4.12,18.9+i*.8],.28,.08,.28)
  // Chevrons bend from the dry centreline towards the lagoon door.
  for(let i=0;i<4;i++){
    const t=i/3, x=.3+t*3.0, z=18.7+t*2.5, a=.25+t*.7, dx=Math.sin(a), dz=Math.cos(a)
    for(const s of sides) rod(0xe2903c,[x-dx*.45+s*dz*.61,.067,z-dz*.45-s*dx*.61],[x,.067,z],.063,.065,6)
  }
  // Dressing on the blank north screen: valve wheel, gauge and one slow drip into a drain.
  ring(iron,[-2.6,2.4,21.72],1.05,.09)
  for(let i=0;i<6;i++) rod(iron,[-2.6,2.4,21.72],[-2.6+1.0*Math.cos(i*pi/3),2.4+1.0*Math.sin(i*pi/3),21.72],.05)
  bulb(rust,[-2.6,2.4,21.68],.2,.2,.12)
  bulb(iron,[-.8,3.4,21.76],.42,.42,.1)
  bulb(bone,[-.8,3.4,21.69],.34,.34,.05)
  rod(acid,[-.8,3.4,21.64],[-.6,3.62,21.64],.025)
  rod(rust,[-4.4,3.8,21.6],[-4.4,3.8,21.1],.12)
  bulb(acid,[-4.4,3.45,21.1],.08,.16,.08)
  box(iron,[-4.4,.03,21.1],.9,.03,.9)
  // Pipe-collar frame around the exit, the foreground edge of the next reveal.
  for(const x of [.82,5.95]) rod(steel,[x,0,21.75],[x,4.3,21.75],.16)
  rod(steel,[.82,4.3,21.75],[5.95,4.3,21.75],.19)
  bulb(amber,[3.38,4.05,21.7],.32,.1,.24)
  finish()
}
