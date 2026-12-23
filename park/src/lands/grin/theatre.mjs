// The Grin Theatre's hall: stage, curtain, seats and lamps, drawn from the hall's own corner.
import * as THREE from 'three'
import {placeCast} from '../../people/sculpted-cast.mjs'
import m02VelvetBaseUrl from '../../../assets/materials/grin-theatre/m02-devoura-velvet-base-512.webp?inline'
import m02VelvetNormUrl from '../../../assets/materials/grin-theatre/m02-devoura-velvet-normal-gl-512.png?inline'
import m02BraidBaseUrl from '../../../assets/materials/grin-theatre/m02-devoura-braid-base-256x64.webp?inline'
import m02BraidNormUrl from '../../../assets/materials/grin-theatre/m02-devoura-braid-normal-gl-256x64.png?inline'
import {loadTex,pi,vec,gold,gilt,bone,ink,cherry,red,garnet,iron,exitGreen,amber,fang,workshop} from '../../props/hall-workshop.mjs'

export function buildTheatre(group) {
  const {add, bulb, box, rod, curve, ring, finish} = workshop(group)
  const centre = 1.45, drop = .34
  const sides = [-1, 1]
  const silk = 0xffc850, jade = 0x70f7c6
  const velvetDark = 0x160712, velvetDeep = 0x280a1c, velvetPlum = 0x3b0a22
  const crimsonBright = 0xba1f43, crimsonMid = 0x991637, garnetDeep = 0x5c0e27
  const goldWarm = 0xd69648, goldShade = 0x875021, steel = 0x2b3648, ivory = 0xe9d0a2

  // One indexed skin for the velvet, carved mask, collar and enamel.
  const positions=[], colours=[], indices=[]
  // Isolated buffers for M02 draped velvet wings (+1 draw) and woven brass braid trim (+1 draw).
  const velvetPos=[], velvetCol=[], velvetUv=[], velvetIdx=[]
  const braidPos=[], braidUv=[], braidIdx=[]
  function sculpt(cols,rows,sample){
    const start=positions.length/3
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      const [p,c]=sample(i/cols,j/rows)
      positions.push(...p)
      colours.push(c.r,c.g,c.b)
      if(i&&j){
        const n=start+j*(cols+1)+i
        indices.push(n-cols-2,n-cols-1,n,n,n-1,n-cols-2)
      }
    }
  }

  // Recess, swept stitch and 32 house seats.
  for (const s of sides) {
    curve(gold, [[1.45*s,.028,.1],[3.15*s,.028,1.4],[3.15*s,.028,3.0],[1.45*s,.028,4.3],[1.45*s,.028,7],[1.55*s,.028,9.5],[3*s,.028,11],[6*s,.028,12],[(s<0?8:6.9)*s,.028,14.4]], .028)
    // Three back rows stand on steps of 15 cm (drawn in park/loop-grin.mjs). No chair where a wheelchair stands.
    for (const z of [4.5, 6, 7.5, 9]) for (let i = 0; i < 4; i++) {
      if (z === 9 && s > 0 && i < 3 || z === 4.5 && s < 0 && !i) continue
      const x = (1.9 + .8*i)*s, up = (9 - z)/10
      box(ink, [x,.22+up,z], .55,.43,.58)
      box(garnet, [x,.47+up,z], .73,.17,.7)
      box(velvetDeep, [x,.39+up,z-.02], .74,.035,.71)
      bulb(gold, [x,.7+up,z-.3], .39,.39,.13)
      bulb(cherry, [x,.7+up,z-.31], .355,.355,.14)
      box(goldWarm, [x,.77+up,z-.444], .074,.074,.024,pi/4)
      bulb(gilt, [x,.77+up,z-.456], .034)
      box(gold, [x+.35*s,.6+up,z], .07,.1,.78)
      box(goldWarm, [x+.35*s,.6+up,z-.395], .084,.114,.03)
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
      const beam=(k,y)=>point((.23+(5.94-y)*.48)*k/12,y,17.24+(k%2)*.03)
      panel([0x5a241f,0x4e1d20,0x421820,0x37121e][Math.floor(i/3)],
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

    // Cut the veil from the curved gum to the hand and scalloped outer seam.
    // Gather the top three folds into the fingers. The lower folds fall
    // progressively straighter, then break into narrow pleats at the hem.
    const seam=[
      // angle on gum, outer x/y, sag at centre
      [0,5.43,6.61,.76],[.32,5.49,6.47,1.02],[.56,5.66,5.47,.74],
      [.73,6.12,4.62,.56],[.88,5.98,3.86,.53],[1.02,6.46,3.21,.43],
      [1.17,6.31,2.57,.37],[1.32,6.71,1.90,.29],[1.46,6.58,1.22,.21],
      [pi/2,6.73,.83,.08]
    ]
    function cloth(u,v){
      const k=Math.min(8,Math.floor(v*9)), f=v*9-k
      const [a,x,y,sag]=seam[k].map((n,i)=>n+(seam[k+1][i]-n)*f)
      const bow=Math.sin(pi*u), gather=Math.min(1,1.3-u+v*3)
      const ridge=Math.cos(10*pi*v+.7*bow)
      const fluting=Math.cos(12*pi*u+4*v)*v**3
      const z=15.86-gather*(.24*ridge+.11*fluting+.075*bow)-.36*u*(1-v)**12
      return [point((1-u)*5.08*Math.sin(a)+u*x,
        (1-u)*(.62+5.19*Math.cos(a))+u*y-sag*bow,z),ridge,fluting]
    }
    {
      const cols = 20, rows = 60
      const start = velvetPos.length / 3
      const grid = Array.from({length: rows + 1}, (_, j) =>
        Array.from({length: cols + 1}, (_, i) => cloth(i / cols, j / rows))
      )
      // Cumulative physical arc lengths: +U along fold rows from jaw to outer seam (1.0 m repeat),
      // +V down cloth from wrist/top to hem (1.0 m repeat).
      const uDist = Array.from({length: rows + 1}, () => new Float32Array(cols + 1))
      const vDist = Array.from({length: rows + 1}, () => new Float32Array(cols + 1))
      for (let j = 0; j <= rows; j++) {
        for (let i = 0; i <= cols; i++) {
          const p = grid[j][i][0]
          if (i > 0) {
            const q = grid[j][i - 1][0]
            uDist[j][i] = uDist[j][i - 1] + Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])
          }
          if (j > 0) {
            const q = grid[j - 1][i][0]
            vDist[j][i] = vDist[j - 1][i] + Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])
          }
        }
      }
      for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) {
        const [p, ridge, fluting] = grid[j][i]
        const u = i / cols
        const light = Math.max(0, Math.min(1, .41 + .41 * ridge + .17 * fluting + .14 * Math.cos(6 * pi * u)))
        // Neutral-to-warm fold shading multiplier so black-cherry damask albedo is not double-darkened.
        const shade = .24 + 1.20 * light ** 1.5
        velvetPos.push(...p)
        velvetCol.push(shade * (.98 + .02 * light), shade * (.90 + .08 * light), shade * (.93 + .05 * light))
        velvetUv.push(uDist[j][i], vDist[j][i])
        if (i && j) {
          const n = start + j * (cols + 1) + i
          velvetIdx.push(n - cols - 2, n - cols - 1, n, n, n - 1, n - cols - 2)
        }
      }
      // Woven antique-brass bullion braid strips hugging the velvet inside the top and bottom rolled borders.
      const addBraidStrip = (jA, jB, tTop, tBot, dz) => {
        const bStart = braidPos.length / 3
        let arc = 0, prevMid = null
        for (let i = 0; i <= cols; i++) {
          const a = grid[jA][i][0], b = grid[jB][i][0]
          const pTop = [a[0] + (b[0] - a[0]) * tTop, a[1] + (b[1] - a[1]) * tTop, a[2] + (b[2] - a[2]) * tTop + dz]
          const pBot = [a[0] + (b[0] - a[0]) * tBot, a[1] + (b[1] - a[1]) * tBot, a[2] + (b[2] - a[2]) * tBot + dz]
          const mid = [(pTop[0] + pBot[0]) * .5, (pTop[1] + pBot[1]) * .5, (pTop[2] + pBot[2]) * .5]
          if (prevMid) arc += Math.hypot(mid[0] - prevMid[0], mid[1] - prevMid[1], mid[2] - prevMid[2])
          prevMid = mid
          const uRep = arc / 0.25
          braidPos.push(...pTop, ...pBot)
          braidUv.push(uRep, 1, uRep, 0)
          if (i > 0) {
            const n = bStart + i * 2
            braidIdx.push(n - 2, n, n + 1, n + 1, n - 1, n - 2)
          }
        }
      }
      addBraidStrip(0, 1, .35, .95, -.018)
      addBraidStrip(rows - 2, rows - 1, .35, .98, -.018)
    }
    const border=(v,dz)=>Array.from({length:21},(_,i)=>{
      const [x,y,z]=cloth(i/20,v)[0]
      return [x,y,z+dz]
    })
    curve(gold,border(0,-.035),.036)
    curve(gilt,border(0,-.07),.012)
    // Quilted sleeves over the upper arm pivots.
    bulb(velvetDark,point(1.34,6.44,15.45),.4,.3,.3)
    for(let i=0;i<8;i++){
      const a=i*pi/4
      bulb(i%2?velvetPlum:garnetDeep,point(1.36,6.44+.2*Math.cos(a),15.45+.2*Math.sin(a)),.34,.11,.11,-s*.16)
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
      const knuckle=point(x+.12,6.59+i*.027,15.16)
      curve(0x3c2234,[point(x,6.69,15.34),knuckle,point(x+.14,6.38+i*.045,15.39)],.052)
      bulb(gold,knuckle,.057)
    }
    // Hidden jaw-arch linkage strut behind the shoulder collar.
    rod(iron, point(.85,5.92,15.92), point(2.15,5.24,15.88), .055)
    bulb(gold, point(2.15,5.24,15.86), .09)
    // A rolled binding follows the actual edge of the velvet.
    curve(gold,border(1,-.02),.065)
    curve(gilt,border(1,-.079),.016)
    for(let i=0;i<20;i++){
      const [x,y,z]=cloth((i+.5)/20,1)[0]
      rod(i%2?goldWarm:gold,[x,y,z],[x+s*.024,.61,z-.025],.026,.046,5)
    }
    // Six side eyes nested in recessed velvet shadow pockets with carved gold eyelids and amber iris rings.
    for (const [x,y] of [[3.92,5.03],[4.96,3.71],[5.65,2.26]]) {
      // The cloth rolls into each eyelid. Bury the outer rim in the
      // wing and pull the corners upward into a shallow cat-eye crease.
      sculpt(32,6,(u,v)=>{
        const a=u*2*pi, side=Math.cos(a), rise=Math.sin(a)
        const ridge=Math.sin(pi*v)
        const p=point(x+(.71+.32*v)*side,
          y+(.33+.31*v)*rise*(1-.51*Math.abs(side))+.11*side**2,
          15.39+.49*v*v-.14*ridge)
        return [p,new THREE.Color(0x31091d).lerp(new THREE.Color(0xb7173d),ridge**2*(.58+.24*rise))]
      })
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
    for(let i=0;i<7;i++){
      // Leave an opening at the centre for Mab's crown and pin spot.
      const t=.185+.209*i, dx=Math.sin(t), dy=Math.cos(t)
      const length=[1.36,1.5,1.58,1.48,1.45,1.28,1.08][i]
      const width=[.41,.46,.48,.46,.45,.42,.37][i]
      const tooth=(u,v,z)=>point(5.08*dx+u*dy-v*dx,.62+5.19*dy-u*dx-v*dy,z)
      bulb(velvetDark,tooth(0,-.025,15.42),width+.13,.31,.37,-s*t)
      bulb(garnet,tooth(0,-.065,15.35),width+.084,.276,.361,-s*t)
      // Broad faceted fang: tan shoulders under a brass clasp, cream point, one raised keel.
      const a0=tooth(-.82*width,0,15.12), d0=tooth(.82*width,0,15.12)
      const b0=tooth(-width,.47*length,15.08), c0=tooth(width,.47*length,15.08)
      const r0=tooth(0,0,14.86), r1=tooth(0,.43*length,14.8), tip=tooth(0,length,14.98)
      quad(s>0?fang.face:fang.side,a0,b0,r1,r0)
      quad(s>0?fang.side:fang.face,r0,r1,c0,d0)
      quad(s>0?fang.tip:fang.tipShade,b0,tip,r1)
      quad(s>0?fang.tipShade:fang.tip,r1,tip,c0)
      for(const [e,f] of [[a0,b0],[b0,tip],[tip,c0],[c0,d0]])
        quad(fang.back,e,f,[f[0],f[1],15.5],[e[0],e[1],15.5])
      const rim=Array.from({length:9},(_,j)=>{
        const a=j*pi/8
        return tooth(.99*width*Math.cos(a),.054+.071*Math.sin(a),15.0-.26*Math.sin(a))
      })
      curve(goldWarm,rim,.041)
      bulb(gilt,gum(t+.103,15.18),.064)
    }
    // Fan the ruff out from the chin with two alternating ranks of flutes.
    sculpt(48,5,(u,v)=>{
      const a=u*2.03, fold=Math.cos(u*24*pi)
      const r=.39+v*(.71+.069*fold)
      return [point(1.09*r*Math.sin(a),6.53-drop-.86*r*Math.cos(a),
        14.55+.41*v-.19*v*fold),new THREE.Color(0x9a5a22).lerp(new THREE.Color(0xfff0a0),.5+.42*fold+.14*v)]
    })
    // Long heart-shaped face, swept temple horns and a gilded central ridge.
    // The mask sits downstage of the swag so its silhouette stays intact.
    const face=[
      [5.97,.018,14.44,.03],[6.13,.29,14.46,.22],[6.46,.57,14.53,.38],
      [6.95,.72,14.64,.47],[7.22,.59,14.68,.4],[7.44,.39,14.71,.29],[7.58,.01,14.72,.02]
    ]
    sculpt(16,face.length-1,(u,v)=>{
      const [y,w,z,d]=face[Math.round(v*(face.length-1))]
      const a=u*pi
      return [point(w*Math.sin(a),y-drop,z-d*Math.cos(a)),
        new THREE.Color(0x42091f).lerp(new THREE.Color(0xcf2345),Math.max(0,.67*Math.cos(a)+.26*Math.cos(7*a)))]
    })
    const horn=[[.32,6.95,.51,14.56],[.59,7.09,.44,14.58],[.84,7.24,.32,14.59],
      [1.09,7.31,.25,14.61],[1.34,7.32,.19,14.64],[1.56,7.24,.13,14.65],[1.71,7.11,.063,14.64],[1.74,6.94,.005,14.59]]
    sculpt(12,horn.length-1,(u,v)=>{
      const [x,y,r,z]=horn[Math.round(v*(horn.length-1))]
      const a=u*2*pi
      return [point(x,y-drop+r*Math.cos(a),z+r*Math.sin(a)),
        new THREE.Color(garnetDeep).lerp(new THREE.Color(0xe52949),.45+.34*Math.cos(5*a)+.15*Math.cos(a))]
    })
    curve(goldWarm,horn.map(([x,y,r,z])=>point(x,y-drop+r,z-.05)),.04)
    curve(gold,horn.map(([x,y,r,z])=>point(x,y-drop-r*.21,z-r)),.018)
    curve(goldWarm,[point(0,5.98-drop,14.38),point(.33,6.22-drop,14.36),point(.61,6.59-drop,14.39),point(.76,6.93-drop,14.29),point(1.06,7.14-drop,14.41)],.023)
    bulb(gilt,point(1.74,6.93-drop,14.59),.065)
    // Two upswept crown petals each side: flat crimson facets edged in brass.
    for(const [base,tipP,low,c] of [[[.42,7.0],[1.25,7.72],[.82,6.72],0xc92246],[[.62,6.55],[1.6,6.7],[.66,6.2],0x8d1432]]){
      const P=([x,y],z)=>point(x,y-drop,z)
      panel(c,P(base,14.42),P(tipP,14.5),P(low,14.38))
      curve(goldWarm,[P(base,14.4),P(tipP,14.48),P(low,14.36)],.03)
    }
  }
  curve(gold,[[centre,5.98-drop,14.36],[centre,6.44-drop,14.12],[centre,6.89-drop,14.14],[centre,7.53-drop,14.56]],.032)
  box(gilt,[centre,6.19-drop,14.14],.106,.106,.08,pi/4)
  for(const s of [-1,0,1]){
    const x=centre+s*.347,y=(s?6.59:7.079)-drop,a=-s*.49,h=s?.238:.33
    for(const [z,c,w,k] of [
      [14.205,velvetDark,.218,1.2],[14.152,goldWarm,.189,1.08],
      [14.121,ink,.151,.92],[14.092,0xff7817,.122,.81],
      [14.063,gilt,.081,.71],[14.026,ink,.026,.59]
    ]) bulb(c,[x,y,z],w,h*k,.051,a)
    bulb(bone,[x-.034,y+.054,13.984],.022)
  }
  const skin=new THREE.BufferGeometry()
  skin.setAttribute('position',new THREE.Float32BufferAttribute(positions,3))
  skin.setAttribute('color',new THREE.Float32BufferAttribute(colours,3))
  skin.setIndex(indices)
  skin.computeVertexNormals()
  const devoura=new THREE.Mesh(skin,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}))
  devoura.name='Devoura • velvet, enamel and mask'
  group.add(devoura)

  const velvetGeo = new THREE.BufferGeometry()
  velvetGeo.setAttribute('position', new THREE.Float32BufferAttribute(velvetPos, 3))
  velvetGeo.setAttribute('color', new THREE.Float32BufferAttribute(velvetCol, 3))
  velvetGeo.setAttribute('uv', new THREE.Float32BufferAttribute(velvetUv, 2))
  velvetGeo.setIndex(velvetIdx)
  velvetGeo.computeVertexNormals()
  const velvetWings = new THREE.Mesh(velvetGeo, new THREE.MeshStandardMaterial({
    map: loadTex(m02VelvetBaseUrl, {srgb: true, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping}),
    normalMap: loadTex(m02VelvetNormUrl, {srgb: false, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping}),
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughness: 0.90,
    metalness: 0.0,
    vertexColors: true,
    side: THREE.DoubleSide
  }))
  velvetWings.name = 'Devoura • velvet damask wings'
  group.add(velvetWings)

  const braidGeo = new THREE.BufferGeometry()
  braidGeo.setAttribute('position', new THREE.Float32BufferAttribute(braidPos, 3))
  braidGeo.setAttribute('uv', new THREE.Float32BufferAttribute(braidUv, 2))
  braidGeo.setIndex(braidIdx)
  braidGeo.computeVertexNormals()
  const brassBraid = new THREE.Mesh(braidGeo, new THREE.MeshStandardMaterial({
    map: loadTex(m02BraidBaseUrl, {srgb: true, wrapS: THREE.RepeatWrapping, wrapT: THREE.ClampToEdgeWrapping}),
    normalMap: loadTex(m02BraidNormUrl, {srgb: false, wrapS: THREE.RepeatWrapping, wrapT: THREE.ClampToEdgeWrapping}),
    normalScale: new THREE.Vector2(0.65, 0.65),
    roughness: 0.48,
    metalness: 0.28,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1
  }))
  brassBraid.name = 'Devoura • woven brass braid'
  group.add(brassBraid)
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
      new THREE.MeshBasicMaterial({map: beamTex, opacity: .4, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide})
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
      const m = new THREE.Mesh(g, addMat(coneTex)); m.material.opacity = .3; group.add(m)
    }
    cone(16.0, .2, 1.45)
    cone(16.3, .35, 1.85)
    // Wash over the back drape, brightest behind Mab's head, plus a wider low pool on the boards.
    spot(centre, 1.9, 17.3, 5.4, 3.6, wash)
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
