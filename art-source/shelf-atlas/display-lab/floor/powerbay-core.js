// The two differently coloured halves share one toothed disc. A
// quarter turn joins the S seam to the two amber guides under the visor.
import {CircleGeometry,Color,Group,Mesh,Shape} from 'three'
import {ridePrint} from './rideprints.js'
import {beam,box,disc,hoop,merge,panel,rivet,rounded,step,
  honey,steel,ink,iron} from './gearbench-parts.js'

const {cos,sin,PI}=Math
const pewter=0x545661,silver=0xcdd6d9,tin=0x8f949d,grey=0x37373c
const black=0x141419,amber=0xff9319,warm=0xffd467,off=new Color(0x341800),on=new Color(0xffa318)
const radius=88
function dial(){
  const knob=new Group(),seam=new Group(),path=[]
  for(let j=0;j<=28;j++){
    const t=j/28
    path.push([22*sin(2*PI*t)*sin(PI*t),-radius+2*radius*t])
  }
  for(const s of [-1,1]){
    const c=s===1?silver:pewter
    const half=new Shape()
    half.moveTo(0,-radius)
    for(const [x,y] of path.slice(1))half.lineTo(x,y)
    for(let j=1;j<32;j++){
      const a=j*PI/32
      half.lineTo(s*radius*sin(a),radius*cos(a))
    }
    half.closePath()
    panel(knob,c,half,0,36,2)
    for(let j=0;j<9;j++){
      const a=s*(j+.5)*PI/9
      box(knob,c,91*sin(a),91*cos(a),0,15,19,33).rotation.z=-a
      box(knob,s>0?0xf7f3dd:tin,94*sin(a),94*cos(a),17,3,12,1).rotation.z=-a
      box(knob,s>0?tin:grey,100*sin(a),100*cos(a),0,12,3,29).rotation.z=-a
    }
  }
  for(let j=1;j<path.length;j++){
    const [a,b]=path[j-1],[x,y]=path[j]
    beam(knob,black,a,b,x,y,18,14,2)
    beam(seam,amber,a,b,x,y,19,9,2.2)
    beam(seam,warm,a,b,x,y,20.3,3,1)
  }
  panel(knob,honey,[[-12,-76],[12,-76],[0,-97]],20,6,1)
  // The inlay turns with the gear. The amber S seam still stands proud
  // of the film, crossing the real pivot between the two hooks.
  const film=new CircleGeometry(79,40)
  disc(knob,black,0,0,18.9,16,1.6)
  hoop(knob,tin,0,0,19,16.6,1.5)
  const rotor=merge('Split dial',knob,92),thread=merge('S seam',seam)
  const print=new Mesh(film,ridePrint('fuzion-phase',film))
  print.name='fuzion-phase'
  print.position.z=18.47
  rotor.add(print,thread)
  rotor.position.set(0,-8,42)
  return {rotor,thread}
}
function rover(g,lights,hood){
  const contour=[[-293,-116],[-212,-181],[212,-181],[293,-116],
    [266,76],[174,125],[-174,125],[-266,76]]
  panel(g,grey,contour,-46,122,6)
  panel(g,black,contour.map(([x,y])=>[x*.975,y*.957]),11,17,4)
  for(const s of [-1,1]){
    const flank=[[136,-97],[244,-123],[279,-91],[258,45],[151,83]]
    panel(g,pewter,flank.map(([x,y])=>[s*x,y]),27,22)
    panel(g,black,flank.map(([x,y])=>[s*(.86*x+29),.86*y]),39,8)
    for(let j=0;j<3;j++){
      const u=s*(163+j*33)
      beam(g,j===0?tin:iron,u,-71,u+s*14,11,46,17,11)
    }
    beam(g,honey,s*192,26,s*249,12,46,5,5)
    beam(g,honey,s*249,12,s*242,-30,46,5,5)
    for(const y of [-109,79])rivet(g,s*132,y,28,12,tin)
    // The two pupils are inset at the very ends of separate light bars.
    panel(g,black,[[s*18,91],[s*122,91],[s*136,157],[s*23,157]],-27,52)
    beam(lights,amber,0,92,s*45,111,39,6,7)
    beam(lights,warm,0,94,s*43,113,42,2.1,4)
    panel(lights,amber,[[s*34,113],[s*71,104],[s*100,117],[s*110,134],
      [s*88,124],[s*70,117],[s*38,124]],42,6,1)
    disc(lights,warm,s*71,116,47,6,4)
    beam(g,pewter,s*177,95,s*121,159,21,22,41)
    box(g,honey,s*161,114,44,19,8,8).rotation.z=.689*s
  }
  disc(g,ink,0,-8,26,121,20)
  disc(g,tin,0,-8,35,114,12)
  disc(g,black,0,-8,43,108,9)
  hoop(g,pewter,0,-8,48,106,4)
  rounded(g,black,0,-153,32,284,38,27,4)
  panel(g,amber,[[-11,-131],[11,-131],[0,-109]],47,4,1)
  rounded(hood,pewter,0,0,29,262,27,69,7)
  rounded(hood,black,0,-2,58,244,19,21,4)
  beam(hood,tin,-102,7,102,7,70,3,2)
}
export function core(badge){
  const root=new Group(),g=new Group(),lights=new Group(),hood=new Group()
  root.name='Fuzion'
  rover(g,lights,hood)
  const guides=merge('Veyr eyes',lights),cover=merge('Lift cover',hood)
  const plate=badge('phase',275,31),{rotor,thread}=dial()
  plate.position.set(0,-153,46)
  root.add(merge('Veyr housing',g),guides,cover,plate,rotor)
  function pose(t){
    cover.position.y=130+31*step(0,.31,t)
    rotor.rotation.z=PI*.5*(step(.14,.769,t)-1)
    const lit=step(.679,.831,t)
    for(const [m,k] of [[thread,lit],[guides,step(.80,.969,t)]]){
      m.material.color.setScalar(.19+.81*k)
      m.material.emissive.lerpColors(off,on,k)
      m.material.emissiveIntensity=.71
    }
  }
  pose(0)
  return {root,pose}
}
