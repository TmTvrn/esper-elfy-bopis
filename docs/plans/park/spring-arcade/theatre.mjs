import * as THREE from 'three'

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
    for (const i of g.index.array) b.index.push(offset + i)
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
  return {bulb, box, rod, curve, ring, finish}
}

export function theatre(group) {
  const {bulb, box, rod, curve, ring, finish} = workshop(group)
  const centre = 1.45
  const sides = [-1, 1]
  const cheek = 0xffbfa0, silk = 0xffc850, jade = 0x70f7c6

  // Recess, swept stitch and 32 house seats.
  for (const s of sides) {
    curve(gold, [[1.45*s,.028,.1],[3.15*s,.028,1.4],[3.15*s,.028,3.0],[1.45*s,.028,4.3],[1.45*s,.028,7],[1.55*s,.028,9.5],[3*s,.028,11],[6*s,.028,12],[(s<0?8:5.9)*s,.028,14.4]], .028)
    for (const z of [4.5, 6, 7.5, 9]) for (let i = 0; i < 4; i++) {
      const x = (1.9 + .8*i)*s
      box(ink, [x,.22,z], .55,.43,.58)
      box(garnet, [x,.47,z], .73,.17,.7)
      bulb(gold, [x,.7,z-.3], .38,.38,.13)
      bulb(cherry, [x,.7,z-.31], .36,.36,.14)
      bulb(gilt, [x,.77,z-.448], .036)
      box(gold, [x+.35*s,.6,z], .07,.1,.78)
    }
  }

  // House dressing. Draped bays recede along both walls, and swags darken the ceiling
  // so the lit mouth is the brightest, most detailed plane in the room (guide §2, §12).
  for (const s of sides) for (const z of [1.4, 3.9, 6.4, 8.9, 11.4]) {
    if (s > 0 && z > 7) continue
    rod(gold, [9.72*s,2.3,z], [9.72*s,7.25,z], .1, .075)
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
  // Fringed valance on both sides of the forked mask, the top edge of the reveal frame.
  for (const s of sides) {
    for (let i = 0; i < 4; i++) {
      const x0 = 2.4 + i*1.9
      curve(i%2 ? garnet : cherry, [[x0*s,7.45,14.1],[(x0+.95)*s,6.75,14.05],[(x0+1.9)*s,7.45,14.1]], .3)
      curve(gold, [[x0*s,7.15,13.8],[(x0+.95)*s,6.42,13.76],[(x0+1.9)*s,7.15,13.8]], .045)
      for (let k = 1; k < 5; k++) bulb(gold, [(x0+k*.38)*s,6.62-.18*Math.sin(k*pi/5),13.74], .045, .12, .045)
    }
    // Rigging pulleys above the wings, the overhead hint of a working stage.
    ring(iron, [(8.6)*s,6.6,15.9], .55, .09)
    bulb(gold, [(8.6)*s,6.6,15.9], .14)
    rod(iron, [(8.6)*s,6.05,15.9], [(8.6)*s,1.2,15.9], .022)
    bulb(iron, [(8.6)*s,1.15,15.9], .16, .3, .16)
  }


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
  // Guests turn south out of the house, pass the baffle in a 2.1 m lock and leave east.
  // The baffle sits east of flow's 1:13 stage ramp (plan x -23.7...-22.4, z 66.6...74.4).
  box(ink, [7.68,3.8,10.87], .16, 7.6, 5.74)
  box(ink, [8.8,3.8,13.82], 2.24, 7.6, .16)
  box(ink, [8.8,5.3,8.0], 2.22, 4.6, .16)
  for (let i = 0; i < 14; i++) bulb(i%2 ? cherry : 0x380f23, [7.6,3.95,8.25+i*.4], .08, 3.2, .22)
  for (let i = 0; i < 5; i++) bulb(i%2 ? cherry : 0x380f23, [8.0+i*.4,5.3,7.88], .2, 2.2, .14)
  rod(gold, [7.56,.8,8.0], [7.56,.8,13.75], .035)
  rod(gold, [7.56,7.2,8.0], [7.56,7.2,13.75], .05)
  rod(gold, [7.76,3.0,7.86], [9.86,3.0,7.86], .06)
  box(exitGreen, [8.8,3.12,7.84], 1.4, .08, .03)
  curve(gold, [[4.9,.028,6.2],[7.9,.028,6.3],[8.75,.028,7.4],[8.75,.028,11]], .022)

  // The stage is a segment of a large oval. Hide the crossover behind its back drape.
  box(ink, [0,.3,16.7], 19.8,.6,2.5)
  box(ink, [0,3.95,17.9], 15,6.7,.12)
  for (let i = 0; i < 4; i++) {
    const h = .6 - i*.15
    box(gold, [-8.45,h/2,18.1+i*.31], 1.65,h,.31)
  }
  for (let i = -15; i <= 15; i++) {
    bulb(i%2 ? cherry : 0x380f23, [centre+i*.4,3.98,17.65], .34,3.5,.24)
  }
  bulb(cherry, [centre,.28,16.52], 6.75,.28,1.85)
  const rim = i => [centre + 6.7*Math.sin(i), 16.52 - 1.79*Math.cos(i)]
  const lip = a => [rim(a)[0], .58, rim(a)[1]]
  for (let i = -12; i < 12; i++) {
    const a = i*pi/24, b = (i+1)*pi/24
    const [x,z] = rim(a), [u,v] = rim(b)
    rod(garnet,[x,.3,z+.27],[u,.3,v+.27],.3)
    rod(gold,lip(a),lip(b),.065)
    rod(gold,[x,.07,z],[u,.07,v],.05)
    bulb(gilt, [x,.32,z-.02], .075,.135,.055)
  }
  // Six wind-up jaws across the footlights.
  for (let i = -2.5; i < 3; i++) {
    const [x,z] = rim(i*.28)
    rod(gold,[x,.54,z],[x,.74,z],.2,.09)
    for (const d of sides) {
      bulb(red,[x,.89+d*.115,z], .33,.095,.2, d*.17)
      for(let k=-2;k<=2;k++) box(bone,[x+k*.107,.89+d*(.052+k*.017),z-.19], .094,.075,.063)
    }
    ring(gold,[x+.37,.8,z],.082,.026)
  }
  // Madame Devoura. Progressively smaller hanging folds carry the slit eyes.
  for (const s of sides) {
    const point = (x,y,z=15.65) => [centre+s*x,y,z]
    rod(ink,point(.92,6.18),point(3.17,6.05),.24,.14)
    rod(ink,point(3.17,6.05),point(5.32,6.68),.14,.085)
    bulb(gold,point(3.17,6.05),.17)
    bulb(ink,point(5.32,6.68),.27,.14,.18)
    for (let i = 0; i < 4; i++) rod(ink,point(5.16+i*.11,6.68),point(5.45+i*.13,6.29+i*.067),.066,.03)
    bulb(red,point(1.14,6.07),.58,.51,.51)
    for (let i=0; i<10; i++) {
      const edge = 5.99-i*.48
      curve(i%2 ? garnet : cherry, [point(.6,5.96,16),point(2,5.5-i*.07,16),point(4.5,5.55-i*.39,16),point(5.43+i*.146,edge-.26,16)], .54)
    }
    for (let i=0; i<3; i++) {
      const x = [3.67,4.97,5.6][i], y = [5.02,3.79,2.34][i]
      curve(red,[point(1.3+i,5.64-i*.72,15.59),point(x,y-.5,15.47),point(5.46+i*.65,6.34-i*1.8,15.62)],.135)
      bulb(ink,point(x,y,15.4),.74,.41,.13)
      bulb(0xff7817,point(x,y,15.27),.47,.28,.105)
      bulb(gilt,point(x,y,15.2),.26,.26,.08)
      bulb(ink,point(x,y,15.1),.065,.29,.047)
      bulb(bone,point(x-.14,y+.12,15.08),.049)
      for (const d of sides) curve(gold,[point(x-.76,y,15.26),point(x,y+d*.36,15.23),point(x+.76,y+.1,15.26)], .044)
    }
    const seam = [point(.2,5.97),point(2.38,5.08),point(4.26,3.02),point(5.03,.77)]
    curve(garnet, seam,.36)
    curve(gold, seam.map(([x,y,z])=>[x,y,z-.35]),.064)
    for(let i=0; i<7; i++) {
      const t=(i+.65)*.21, x=4.96*Math.sin(t), y=.71+5.16*Math.cos(t)
      const dx=.43*Math.sin(t), dy=(i===1 || i===5 ? 1.07 : .77)*Math.cos(t)+.12
      const a=point(x,y,15.51), b=point(x-dx*.44,y-dy*.6,15.49)
      // Fangs at 1.5x the first study so the hem reads as a mouth from the back row.
      const k=i ? 1.5 : 1.2, c=point(x-dx*.66,y-dy*.9,15.49)
      rod(0xffcc97,a,c,.46,.31)
      rod(bone,c,point(x-dx*k,y-dy*k,15.48),.32,.03)
      bulb(gilt,point(x,y+.2,15.22),.082)
    }
    // A high forked mask over a pleated fan collar.
    for(let i=0;i<6;i++) {
      const t=i*.51
      rod(gold,point(0,6.1,15.47),point(Math.sin(t)*1.15,6.1+Math.cos(t)*.81,15.47),.06,.17)
    }
    curve(garnet,[point(.29,6.25,15.2),point(.71,7,15.2),point(1.35,7.27,15.2),point(1.7,7.04,15.2)],.17)
    bulb(ink,point(.26,6.59,15.07),.32,.59,.28,-s*.43)
    bulb(gilt,point(.29,6.62,14.81),.066,.18,.075,s*.42)
  }
  bulb(gold,[centre,6.88,14.86],.17,.45,.15)
  bulb(gilt,[centre,6.92,14.72],.083,.23,.07)


  // Mab Milktooth. All points on her split porcelain face share a cocked head axis.
  // Lifted 0.3 m on a taller spindle so her shoes clear the heads of the row in front.
  const lift = .3, doll = (x,y,z=15.95) => [centre+x,y+(y>.6?lift:0),z]
  rod(gold,doll(0,.57),doll(0,.8),1.43,1.27,32)
  rod(silk,doll(0,.8),doll(0,.87),1.25,1.25,32)
  // Pale follow-spot pool keeps her red shoes readable after dark and in grey.
  rod(0xfffbd9,doll(0,.87),doll(0,.885),.92,.92,32)
  const face = (x,y,d=0) => doll(.39+.92*x+.39*y,3.41-.39*x+.92*y,15.8-d)
  for (const s of sides) {
    const hip=doll(.15*s,1.93), knee=doll(.18*s-.18,1.52), foot=doll(.27*s-.29,1.07)
    rod(cheek,hip,knee,.092)
    rod(cheek,knee,foot,.081)
    bulb(bone,knee,.106)
    bulb(red,foot,.19,.16,.31)
    bulb(gold,doll(.27*s-.29,1.15,15.73),.069)
    bulb(cheek,face(s*.35,0),.41,.72,.51,-.41)
    bulb(0xe15a55,face(s*.42,-.016,.46),.193,.19,.09)
    bulb(jade,face(s*.42,0,.5),.155,.155,.073)
    bulb(ink,face(s*.42,0,.58),.043)
    bulb(bone,face(s*.44,.05,.62),.036)
    bulb(silk,face(s*.7,.5),.28,.106,.15,-.38+s*.56)
    rod(silk,face(s*.61,.5),face(s*1.12,.04),.105,.01)
    bulb(bone,face(s*.61,.49,.1),.109)
    for(let i=-4;i<=4;i++) box(bone,face(s*.054,i*.126,.285),.093,.103,.097,-.41)
  }
  bulb(ink,face(0,0,.14),.127,.66,.148,-.41)
  for (let i=-1;i<=1;i++) rod(gilt,face(.15*i,.59),face(.27*i,.96-.1*Math.abs(i)),.153,.01)
  rod(silk,doll(0,1.86),doll(.04,2.35),.5,.2)
  rod(red,doll(.04,2.3),doll(.1,2.68),.2,.28)
  for(let i=-4;i<=4;i++) rod(i%2 ? gilt : gold,doll(.04,2.32),doll(.11*i,1.89,15.51+i*i*.02),.036,.074)
  ring(gold,doll(-1.19,3.41,15.68),.44,.053,.46)
  for(let i=0;i<8;i++) {
    const t=i*pi/4
    bulb(bone,doll(-1.19+.44*Math.cos(t),3.41+.21*Math.sin(t),15.68),.043,.11,.058)
  }
  for(const s of sides) {
    const elbow=doll(.59*s,2.39), hand=doll(1.18*s,s<0?2.97:2.21,15.68)
    rod(cheek,doll(.19*s,2.56),elbow,.106,.071)
    rod(cheek,elbow,hand,.069,.052)
    bulb(cheek,hand,.12)
    for(let i=0;i<4;i++) rod(cheek,hand,doll(1.4*s-.054*i,hand[1]+.07*i,15.68),.037,.026)
  }

  // Split guardian, and the smaller face peeking out at the right wing.
  ring(ink,[-6.89,2.91,15.52],2.56,.33)
  ring(gold,[-6.89,2.91,15.29],2.52,.066)
  for (const s of sides) {
    const x=-6.89+s*.58
    bulb(s>0?garnet:0x67556c,[x,5.68,15.34],.74,1.07,.69,-s*.43)
    bulb(ink,[x,5.55,14.75],.46,.18,.12,s*.4)
    bulb(s>0?0xff7817:jade,[x,5.58,14.6],.13,.08,.1)
    rod(s>0?red:ink,[x,6.2,15.34],[x+s*1.11,7.43,15.55],.47,.01)
    bulb(ink,[x+s,4.45,15.48],.62,.34,.5)
    for(let i=0;i<4;i++) {
      const a=x+s*(.76+i*.23)
      curve(0x594661,[[a,4.45,15.47],[a+s*.1,4.48-i*.15,14.95],[a+s*.17,4.06-i*.22,14.89]],.074)
    }
  }
  curve(0x536234,[doll(5.14,.61,16.8),doll(4.27,1.3,16.8),doll(3.55,2.44,16.65),doll(2.58,2.86,16.34)],.19)
  bulb(0x9b9050,doll(2.44,2.75,16.35),.41,.48,.34,-.52)
  for (const s of sides) {
    bulb(gilt,doll(2.44+s*.17,2.76,16),.075)
    curve(0x9b9050,[doll(3.7,2.26,16.4),doll(3.52+s*.41,2.03,16.14),doll(3.41+s*.56,1.79,16.1)],.075)
    for(let i=0;i<3;i++) rod(gold,doll(3.41+s*.56,1.79,16.1),doll(3.31+s*(.39+i*.18),1.48-.06*i,16),.05,.01)
  }
  box(ink,doll(2.44,2.75,16),.057,.77,.08,-.52)
  for (let i=-3;i<=3;i++) bulb(bone,doll(2.44+.054*i,2.75+.089*i,15.94),.035)
  // Brass palm, centred in a 1.2 m bay.
  rod(cherry,[-4.2,0,12.6],[-4.2,.85,12.6],.55,.35)
  rod(gold,[-4.2,.8,12.6],[-4.2,.9,12.6],.4)
  bulb(gilt,[-4.2,1.08,12.6],.18,.2,.1)
  for(let i=-2;i<=2;i++) rod(gilt,[-4.2,1.09,12.6],[-4.2+i*.14,1.5-i*i*.058,12.55],.055,.036)
  finish()
}

export function sluice(group) {
  const {bulb, box, rod, curve, ring, finish} = workshop(group)
  const sides = [-1, 1]
  const moss = 0x428e32, slime = 0x77dc2e, copper = 0x8d4436, steel = 0x426575
  const slate = 0x303444, shadow = 0x0e1620, hide = 0x405263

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
  for(let i=0;i<5;i++) for(const s of sides) {
    const z=3+i*3.3
    rod(0xe2903c,[s*.61,.067,z],[0,.067,z+.45],.063,.065,6)
  }

  // Pipe ribs tighten from 4.64 m pitch to 1.35 m. Their ends turn into the side mains.
  const ribs = [2.53,7.17,9.9,12.65,14.75,16.25,17.6]
  ribs.forEach((z,i) => {
    const r=.365-.018*i, y=9.17-i*.72
    const rib = [[-5.83,3.95,z],[-3.28,4.04,z],[-2.38,4.67,z],[-2.06,Math.max(y-1.67,4.85),z],
      [-1.5,y-.52,z],[0,y,z],[1.5,y-.52,z],[2.06,Math.max(y-1.67,4.85),z],[2.38,4.67,z],[3.28,4.04,z],[5.83,3.95,z]]
    curve(i%2?copper:steel,rib,r)
    for (const s of sides) {
      rod(iron,[3.87*s,4.04,z],[4.08*s,4.03,z],r+.076)
      rod(rust,[2.35*s,4.68,z],[2.25*s,4.85,z],r+.066)
      rod(iron,[1.38*s,y-.45,z],[1.16*s,y-.31,z],r+.075)
      rod(copper,[1.27*s,y-.39,z],[1.21*s,y-.35,z],r+.09)
    }
    rod(shadow,[0,y,z],[0,y-.62,z],.052)
    rod(iron,[0,y-.55,z],[0,y-.72,z],.14,.4-i*.023)
    bulb(gilt,[0,y-.711,z],.3-i*.02,.09,.29-i*.02)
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
    rod(iron,[-2.21,.54,z],[-2.46,1.53,z],.105)
    rod(iron,[-2.46,1.53,z],[-5.84,1.53,z],.097)
    bulb(gold,[-2.37,1.52,z],.055)
    if (i===8) continue
    bulb(copper,[-2.24,.34,z+.9],.129,.26,.44)
    bulb(gilt,[-2.17,.34,z+.9],.067,.151,.321)
    for (const dz of [.82,.98]) box(iron,[-2.127,.34,z+dz],.047,.37,.033)
    rod(copper,[-2.73,.47,z+.22],[-2.15,.47,z+.22],.43)
    rod(iron,[-2.19,.47,z+.22],[-2.115,.47,z+.22],.31)
  }

  // A cut pipe and a sealed high return across the aisle. Three falling beads freeze the cue.
  function flange(x,y,z,r) {
    ring(iron,[x,y,z],r,.139)
    ring(rust,[x,y,z-.075],r,.098)
    bulb(shadow,[x,y,z],r,.99*r,.05)
    for(let i=0;i<10;i++) bulb(gold,[x+r*Math.cos(i*pi/5),y+r*Math.sin(i*pi/5),z-.17],.049)
  }
  curve(rust,[[-2.1,8,10],[.8,7,10],[2.16,6.26,9.2],[2.18,6.18,8]],.67)
  flange(2.18,6.18,7.99,.67)
  for(let i=0;i<3;i++) {
    const x=1.84+i*.32, z=7.58-i*.17
    curve(i===1?acid:slime,[[x,5.9,7.97],[x,5.63,z],[x,5.28,z-.04],[x,4.45-i*.13,z-.04]],.115)
    bulb(acid,[x,4.47-i*.13,z-.04],.126,.21,.126)
  }
  rod(iron,[2.18,3.85,7.42],[2.18,4,7.42],.42,.83)
  rod(slime,[2.18,4,7.42],[2.18,4.05,7.42],.78)
  curve(rust,[[2.18,3.9,7.42],[1.91,3.76,8.91],[-1.31,3.76,9.42],[-3.34,3.76,9.42],[-3.64,2.62,9.42]],.21)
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
    const knuckle=H(x,4.72+.05*Math.abs(i-1.5),3.92), mid=H(x+spread,4.45,3.18), tip=H(x+spread*1.4,3.88,2.86)
    rod(hide,H(x*.6+.08,4.85,4.6),knuckle,.31,.27)
    bulb(slate,knuckle,.31)
    rod(slate,knuckle,mid,.27,.23)
    bulb(slate,mid,.24)
    rod(slate,mid,tip,.22,.15)
    rod(0xe3c756,tip,[tip[0],3.5,tip[2]+.2],.15,.01)
    curve(i%2?slime:moss,[H(x,4.98,3.98),H(x+spread,4.7,3.2),H(x+spread*1.3,4.1,2.88)],.07)
    if(i===1 || i===2) {
      bulb(slime,[tip[0]+.05,3.64,tip[2]-.04],.08,.13,.08)
      bulb(acid,[tip[0]+.02,4.15,tip[2]-.12],.06,.12,.06)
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
  const arch=[]
  for(let i=0;i<=12;i++){const a=i*pi/12; arch.push([-2.65*Math.cos(a),Math.max(.05,4.95*Math.sin(a)),18.05])}
  curve(iron,arch,.3)
  curve(rust,arch.map(([x,y,z])=>[x*.93,y*.95,z-.2]),.12)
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
