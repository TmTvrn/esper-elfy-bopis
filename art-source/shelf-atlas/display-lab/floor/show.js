// A pocket version of the scalloped Wander Stage. The singer's bellows
// grow out of its pedestal and lift the three-eyed crest on each breath.
import {
  BoxGeometry, CatmullRomCurve3, CylinderGeometry, ExtrudeGeometry, Group,
  InstancedMesh, MeshBasicMaterial, MeshPhongMaterial, Object3D, Shape,
  SphereGeometry, TorusGeometry, TubeGeometry, Vector3, Color,
} from 'three'
import { bake, part, strut } from './wonder.js'

const tau = 2 * Math.PI, { sin, cos } = Math
const ink = 0x191533, violet = 0x53438d, plum = 0x742e7d, azure = 0x194970
const brass = 0xe68030, gold = 0xffc236, peach = 0xff9343, lemon = 0xffdd50
const coral = 0xfb4554, red = 0xa5244c, rose = 0xff7299, ice = 0x8dfae0
const teal = 0x0dbab7, cream = 0xfff4ce, white = 0xffffff
const box = new BoxGeometry(), coin = new CylinderGeometry(1, 1, 1, 16)
const lens = new SphereGeometry(1, 14, 9)
const bead = new SphereGeometry(1, 8, 5)
const globe = new SphereGeometry(1, 6, 4)

function enamel(shape, depth, round = 0.024) {
  return new ExtrudeGeometry(shape, { depth, curveSegments: 6, bevelSegments: 2,
    bevelSize: round, bevelThickness: round }).translate(0, 0, -depth / 2)
}

function curve(points, r, segments = 18) {
  const path = new CatmullRomCurve3(points.map(([x,y,z]) => new Vector3(x,y,z)))
  return new TubeGeometry(path, segments, r, 6, false)
}

function shell(g) {
  const rim = [[-2.73,0.43],[-2.59,1.06],[-2.745,1.9],[-2.35,2.5],[-2.28,3.42],
    [-1.25,3.57],[-0.23,4.26],[0.54,3.85],[1.53,3.94],[1.98,3.25],
    [2.55,2.98],[2.48,2.32],[2.74,1.69],[2.57,1.2],[2.74,0.43]]
  const path = new CatmullRomCurve3(rim.map(([x,y]) => new Vector3(x,y,0)))
  const shape = new Shape(path.getPoints(76))
  shape.closePath()
  part(g, enamel(shape, 0.39, 0.06), ink, 0, 0, -1.1)
  for (const [thickness, tint, z, scale] of [
    [0.22, red, -0.97, 1], [0.19, coral, -0.78, 1],
    [0.092, peach, -0.623, 1.02], [0.064, cream, -0.62, 0.97],
    [0.039, gold, -0.81, 0.917],
  ]) part(g, new TubeGeometry(path, 84, thickness, 7, false), tint, 0, 0, z, scale, 0.5 + scale / 2, 1)
  // A stepped stage with a bowed keyboard along its front edge.
  const platform = new Shape()
  platform.moveTo(-2.87,-0.55)
  platform.bezierCurveTo(-2.6,-1.61,2.6,-1.61,2.87,-0.55)
  platform.lineTo(2.87,1.27)
  platform.lineTo(-2.87,1.27)
  platform.closePath()
  for (const [y,h,w,tint] of [[0.085,0.115,1.034,plum],[0.19,0.06,1.026,brass],
    [0.355,0.24,1,ink],[0.512,0.072,1.02,gold],[0.577,0.039,1.006,cream]]) {
    part(g,enamel(platform,h,0.022),tint,0,y,0,w,w,1).rotation.x=-Math.PI/2
  }
  for (let i = -11; i <= 11; i++) {
    const x = i * 0.229, z = 1.354 - 0.0405*x*x - 0.0038*x**4
    const key = part(g,box,cream,x,0.347,z,0.207,0.204,0.119)
    key.rotation.y = 0.096*x + 0.016*x**3
    if (![2,6].includes((i+14)%7) && i < 11) {
      part(g,box,ink,x+0.11,0.395,z+0.038-0.11*key.rotation.y,0.11,0.147,0.095).rotation.y = key.rotation.y
    }
  }
  for (let i = 0; i < 31; i++) {
    const a = i * 2.39, r = 0.46 + 0.4 * (i % 5) / 4
    const x = cos(a) * r * 2.58, y = 2.27 + sin(a) * r * 1.62
    part(g, globe, i%3 ? cream : gold, x, y, -0.858, 0.017 + (i%5)*0.005)
    if (i%3 === 0) for (let j = 0; j < 2; j++) {
      part(g, bead, gold, x,y,-0.836, 0.017, j ? 0.072 : 0.115, 0.017).rotation.z = j*Math.PI/2
    }
  }
  return path
}

function marquee(path) {
  const lamps = new InstancedMesh(bead, new MeshBasicMaterial(), 39)
  const o = new Object3D()
  for (let i=0; i<lamps.count; i++) {
    const p = path.getPointAt((i+0.6)/(lamps.count+0.2))
    o.position.set(p.x*1.02,p.y*1.01,-0.522)
    o.scale.setScalar(0.057)
    o.updateMatrix()
    lamps.setMatrixAt(i, o.matrix)
  }
  const amber = new Color(0xffba52), butter = new Color(0xfff8cc), glow = new Color()
  return { lamps, chase(t, beat, energy) {
    for (let i=0; i<lamps.count; i++) {
      const moving = 0.5 + 0.5 * cos(i * 0.8 - beat * Math.PI)
      const rest = 0.38 + 0.19 * sin(1.33 * t + i)
      lamps.setColorAt(i, glow.copy(amber).lerp(butter, rest + (moving - rest) * energy))
    }
    lamps.instanceColor.needsUpdate = true
  }}
}

// Long, bent upper ray and fluted side rays. Two small vent holes in
// each side lobe turn the crest itself into an instrument.
function crest() {
  const s = new Shape()
  s.moveTo(-0.5,0.46)
  s.bezierCurveTo(-0.19,0.59,-0.31,1.07,0.3,1.075)
  s.bezierCurveTo(0.6,1.075,0.33,0.73,0.55,0.58)
  s.bezierCurveTo(0.71,0.48,1.02,0.76,1.093,0.526)
  s.bezierCurveTo(1.16,0.29,0.777,0.148,0.752,-0.04)
  s.bezierCurveTo(0.724,-0.25,1.06,-0.29,1.04,-0.483)
  s.bezierCurveTo(1.01,-0.735,0.579,-0.451,0.409,-0.558)
  s.bezierCurveTo(0.17,-0.698,0.197,-0.872,-0.033,-0.91)
  s.bezierCurveTo(-0.25,-0.948,-0.139,-0.61,-0.437,-0.539)
  s.bezierCurveTo(-0.67,-0.485,-1.147,-0.899,-1.093,-0.502)
  s.bezierCurveTo(-1.066,-0.312,-0.75,-0.23,-0.772,-0.049)
  s.bezierCurveTo(-0.806,0.17,-1.29,0.25,-1.09,0.494)
  s.bezierCurveTo(-0.98,0.629,-0.705,0.38,-0.5,0.46)
  const g = new Group()
  part(g,enamel(s,0.285,0.093),peach,0,0,-0.125)
  part(g,enamel(s,0.176,0.07),gold,0,0,0.084)
  part(g,enamel(s,0.035,0.035),lemon,0,0,0.205,0.97,0.96,1)
  for (const sign of [-1,1]) {
    for (let j=0; j<2; j++) {
      part(g,bead,brass,sign*(0.785+0.082*j),0.299+0.064*j,0.25,0.032,0.069,0.026).rotation.z = sign * 0.37
    }
    part(g,bead,rose,sign*0.513,-0.207,0.251,0.116,0.067,0.043).rotation.z = sign*0.19
    part(g,bead,cream,sign*0.531,-0.195,0.29,0.04,0.016,0.014)
    part(g,bead,brass,0.346*sign,0.352,0.264,0.119,0.035,0.023).rotation.z = -sign*0.2
  }
  // The asymmetric crest wears a stack of tuning beads and a floating halo.
  part(g,new TorusGeometry(0.263,0.054,6,24),teal,0.199,0.871,0.257,1,0.54,1).rotation.z=0.44
  part(g,bead,ice,0.442,0.99,0.291,0.071)
  for (let k=0; k<3;k++) part(g,bead,k === 1 ? cream : teal, -0.329-k*0.11,0.532+k*0.038,0.21,0.084+0.012*k)
  return g
}

function eye(g,x,y,z,r) {
  part(g,lens,ink,x,y,z,r,r*1.28,r*0.71)
  part(g,bead,violet,x,y-r*0.42,z+r*0.518,r*0.786,r*0.72,r*0.198)
  part(g,bead,ice,x,y-r*0.714,z+r*0.58,r*0.56,r*0.338,r*0.13)
  part(g,bead,ink,x,y+r*0.066,z+r*0.58,r*0.673,r*0.78,r*0.204)
  part(g,bead,white,x-r*0.303,y+r*0.45,z+r*0.776,r*0.285)
  part(g,globe,cream,x+r*0.389,y-r*0.177,z+r*0.795,r*0.117)
}

function singer(root, material) {
  const collar = new Group()
  for (let i = 0; i < 6; i++) {
    const r = 0.535 - i*0.043
    part(collar,new CylinderGeometry(r+0.039,r-0.115,0.178,16),i%2 ? teal : azure,0,0.085+i*0.128,0)
    part(collar,coin,i%2 ? ice : violet,0,0.176+i*0.128,0,r+0.044,0.056,r+0.044)
  }
  const bellows = bake(collar,material)
  bellows.position.set(0,0.629,0.165)
  const star = bake(crest(),material)
  const scarf = new Group()
  for (let i=0; i<11; i++) {
    const a=i*tau/11
    part(scarf,lens, i%2 ? plum : coral,0.522*cos(a),-0.748+0.042*sin(a),0.32*sin(a),0.21,0.163,0.248).rotation.z=0.286*cos(a)
  }
  for (const s of [-1,1]) {
    part(scarf,bead,s>0 ? rose : coral,0.255*s,-0.772,0.449,0.248,0.133,0.129).rotation.z=s*0.219
  }
  part(scarf,lens,gold,0,-0.78,0.491,0.156,0.157,0.143)
  part(scarf,bead,ice,0,-0.78,0.574,0.109)
  star.add(bake(scarf,material))
  const iris = new Group()
  for (const s of [-1,1]) eye(iris,0.313*s,0,0.277,0.166)
  eye(iris,0.018,0.187,0.274,0.098)
  const eyes = bake(iris,material)
  eyes.position.y=0.037
  const lips = new Group()
  part(lips,lens,ink,0,0,0.269,0.178,0.159,0.059)
  part(lips,bead,coral,0.016,-0.066,0.312,0.116,0.086,0.019)
  part(lips,bead,white,-0.047,0.088,0.311,0.083,0.042,0.019)
  const mouth = bake(lips,material)
  mouth.position.y=-0.248
  star.add(eyes,mouth)
  root.add(star,bellows)
  return (t,beat,e,pulse) => {
    const inhale=0.028*sin(t*2.34), lift=e*(0.156*pulse-0.059*cos(beat*Math.PI))
    const lean=0.053*sin(t*1.45)+e*0.139*sin(beat*Math.PI/2)
    star.position.set(lean*-0.615,2.247+inhale+lift,0.165)
    star.rotation.set(0.041*sin(t*1.5)-0.104*e*pulse,0.16*sin(t*0.79)+e*0.142*sin(beat*Math.PI/4),lean)
    bellows.scale.y=(star.position.y-0.629-0.721)/0.856
    bellows.rotation.z=0.54*lean
    const blink = Math.max(0,cos(t*2.15+1.3))**132
    eyes.scale.y=1-0.94*blink
    mouth.scale.y=0.32+e*(0.235+0.592*pulse)
    mouth.scale.x=1-0.24*e*pulse
  }
}

export function addShow(scene,{x,y,z,ry}) {
  const root = new Group()
  root.position.set(x,y,z)
  root.rotation.y = ry
  root.name = 'BOPIS • The Wander Stage'
  const material = new MeshPhongMaterial({ vertexColors:true, specular:0x554461, shininess:31 })
  const set = new Group()
  const lights = marquee(shell(set))
  root.add(bake(set,material),lights.lamps)
  const sing = singer(root,material)
  const organ = reeds(root,material)
  const drum = drums(root,material)
  const melody = tune(root)
  scene.add(root)
  function update(seconds,performingSeconds = -1) {
    const t = Math.max(0,performingSeconds)
    const beat = t*2
    const e = Math.max(0,Math.min(1,t*6,(8-t)*3))
    const pulse = (0.5+0.5*cos(beat*tau))**2
    sing(seconds,beat,e,pulse)
    organ(seconds,beat,e,pulse)
    drum(seconds,beat,e,pulse)
    melody(beat,e)
    lights.chase(seconds,beat,e)
  }
  update(0)
  return update
}

function reeds(root, material) {
  const pipes = new Group()
  part(pipes,coin,teal,0,0,0,0.095,0.84,0.095)
  part(pipes,new CylinderGeometry(0.135,0.091,0.17,12),brass,0,0.446,0)
  part(pipes,coin,gold,0,0.53,0,0.141,0.049,0.141)
  part(pipes,coin,ink,0,0.553,0,0.104,0.014,0.104)
  part(pipes,bead,azure,0,0.261,0.096,0.051,0.107,0.019)
  const organ = bake(pipes,material)
  const reeds = new InstancedMesh(organ.geometry, material, 5)
  const base = new Group()
  part(base,coin,azure,0,0.76,0,0.512,0.262,0.39)
  part(base,coin,gold,0,0.889,0,0.561,0.066,0.43)
  part(base,lens,teal,0,1.11,0,0.579,0.259,0.45)
  for(let j=-3;j<=3;j++) {
    const x=j*0.135
    part(base,box,cream,x,1.071,0.463-0.4*x*x,0.11,0.224,0.073).rotation.y=x*0.86
  }
  part(base,coin,azure,0,1.283,0,0.5,0.114,0.378)
  const chair = bake(base,material)
  chair.position.set(-1.731,0,0.055)
  chair.rotation.y=0.226
  const head = new Group()
  part(head,lens,ice,0,0,0,0.472,0.388,0.336)
  part(head,new TorusGeometry(0.297,0.045,6,24),gold,0,0.036,0.233,1,1.02,1)
  eye(head,0,0.03,0.249,0.198)
  for (const s of [-1,1]) part(head,bead,teal,0.435*s,0.059,0,0.105,0.157,0.18)
  const solo = bake(head,material)
  chair.add(solo,reeds)
  root.add(chair)
  const tube = new Object3D()
  return (t,beat,e,pulse) => {
    solo.position.set(0,1.51+0.019*cos(t*2.3)+0.068*e*pulse,0.08)
    solo.rotation.set(0.02,0.206*sin(t*1.87),e*0.131*sin(beat*Math.PI)+0.042*cos(t))
    for(let k=-2;k<=2;k++) {
      const wave=(0.5+0.5*cos(beat*Math.PI-k*1.36))**2
      tube.position.set(0.239*k,1.838-0.142*Math.abs(k)+e*0.296*wave,-0.167)
      tube.rotation.z=-0.094*k
      tube.updateMatrix()
      reeds.setMatrixAt(k+2,tube.matrix)
    }
    reeds.instanceMatrix.needsUpdate=true
  }
}

function drums(root,material) {
  const g=new Group()
  part(g,coin,plum,0,0.757,0,0.546,0.253,0.411)
  part(g,lens,rose,0,1.234,-0.012,0.494,0.536,0.38)
  for(const s of [-1,1]) {
    const x=0.293*s
    part(g,new CylinderGeometry(0.283,0.213,0.39,14),s<0 ? coral : teal,x,0.965,0.485)
    part(g,coin,brass,x,0.79,0.485,0.224,0.065,0.224)
    part(g,coin,gold,x,1.153,0.485,0.291,0.065,0.291)
    part(g,coin,cream,x,1.187,0.485,0.255,0.023,0.255)
    part(g,bead,violet,0.416*s,1.418,0.065,0.145)
  }
  const kit=bake(g,material)
  kit.position.set(1.713,0,0.055)
  kit.rotation.y=-0.232
  root.add(kit)
  const h=new Group()
  part(h,lens,plum,0,0,0,0.49,0.332,0.354)
  part(h,lens,rose,0,0.137,-0.047,0.542,0.22,0.359)
  for(const s of [-1,1])eye(h,0.161*s,0.006,0.298,0.102)
  for(let i=0;i<3;i++) {
    part(h,bead,i===1?gold:rose,0.193*(i-1),0.326,-0.096,0.091,0.225+0.041*i,0.093).rotation.z=0.31*(1-i)
  }
  const drummer=bake(h,material)
  kit.add(drummer)
  const mallets=[]
  for (const s of [-1,1]) {
    const a=new Group()
    strut(a,[0,0,0],[-s*0.11,0,0.519],0.043,brass)
    part(a,lens,gold,-s*0.11,0,0.524,0.114)
    const stick=bake(a,material)
    stick.position.set(0.416*s,1.418,0.065)
    mallets.push(stick)
    kit.add(stick)
  }
  return (t,beat,e,pulse) => {
    drummer.position.set(0,1.727+0.018*sin(t*1.8)-0.096*e*pulse,-0.017)
    drummer.rotation.set(e*pulse*0.163,0.13*sin(t*1.43),0.168*e*sin(Math.PI*beat)+0.045*sin(t*1.8))
    for (let i=0;i<2;i++) {
      const hit=(0.5+0.5*cos((beat-i)*Math.PI))**5
      mallets[i].rotation.x=-0.397+0.041*cos(2*t+i)+e*(0.795*hit-0.201)
    }
  }
}

function tune(root) {
  const g=new Group()
  part(g,lens,cream,0,0,0,0.113,0.081,0.048).rotation.z=0.28
  part(g,box,cream,0.084,0.132,0,0.039,0.295,0.049)
  part(g,bead,cream,0.144,0.242,0,0.093,0.043,0.042).rotation.z=-0.459
  const mat = new MeshBasicMaterial({vertexColors:true})
  const notes=new InstancedMesh(bake(g,mat).geometry,mat,6)
  const note=new Object3D()
  for(let i=0;i<6;i++) notes.setColorAt(i,new Color([ice,rose,gold][i%3]))
  notes.frustumCulled=false
  root.add(notes)
  return (beat,energy) => {
    notes.visible=energy>0.01
    if (!notes.visible) return
    for(let i=0;i<6;i++) {
      const k = (beat/3+i/6)%1, side=i%2 ? 1 : -1
      note.position.set((1.291+k*0.831)*side,2.4+0.828*k+0.124*sin(i),0.154)
      note.scale.setScalar(energy*1.07*sin(k*Math.PI))
      note.rotation.z=0.342*sin(beat*1.5+i)
      note.updateMatrix()
      notes.setMatrixAt(i,note.matrix)
    }
    notes.instanceMatrix.needsUpdate=true
  }
}
