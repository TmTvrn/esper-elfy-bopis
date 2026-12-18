// Echo Mix. A grooved silver wheel, blue-to-amber lead, five meter
// segments and a separate momentary playback switch.
import {
  CatmullRomCurve3,CylinderGeometry,Group,Mesh,MeshBasicMaterial,TubeGeometry,Vector3
} from 'three'
import {part} from './wonder.js'
import {box,disc,hoop,ink,merge,rounded,steel,step} from './gearbench-parts.js'

const {PI,cos,sin}=Math
const silver=0xe3e7f0,black=0x080e1b,blue=0x166dff,cyan=0x31e2ff,amber=0xff8212,gold=0xffcc3e,graphite=0x424663
const dialX=-116
const round=new CylinderGeometry(1,1,1,40).rotateX(PI/2)
function line(g,c,points,r){
  const curve=new CatmullRomCurve3(points.map(p=>new Vector3(...p)))
  part(g,new TubeGeometry(curve,18,r,7,false),c,0,0,0)
}
function chassis(g){
  rounded(g,black,0,-7,-12,575,284,87,24)
  rounded(g,steel,0,-7,29,567,270,36,15)
  rounded(g,black,-119,-7,50,316,229,24,11)
  rounded(g,ink,113,0,51,127,125,21,10)
  for(const k of [-1,1])for(const s of [-1,1]){
    disc(g,graphite,k*263,-7+s*112,49,8,7)
    box(g,silver,k*263,-7+s*112,53,9,2,3).rotation.z=.47
  }
  for(const x of [-206,206]){
    rounded(g,graphite,x,-157,-20,47,69,55,9)
    rounded(g,steel,x,-178,-12,77,19,84,6)
  }
  for(let i=-1;i<=1;i++){
    rounded(g,blue,-240,i*37,62,42,18,12,5)
    box(g,cyan,-240,i*37,69,34,8,5)
  }
  for(const [tint,pts] of [
    [blue,[[-256,107,66],[-128,105,67],[-31,81,68],[13,4,69],[69,-81,69]]],
    [amber,[[69,-81,69],[127,-81,69],[181,-66,68],[229,-74,67],[260,-112,67]]]
  ]){
    line(g,tint,pts,12)
    line(g,tint===blue?cyan:gold,pts.map(([x,y,z])=>[x,y+2,z+11]),3)
  }
  line(g,ink,[[262,36,12],[292,95,9],[263,144,18],[219,155,22]],9)
  rounded(g,black,213,155,24,67,31,34,8)
  for(const x of [210,224,238])box(g,steel,x,155,25,4,34,39)
  disc(g,gold,181,155,25,12,38)
  part(g,round,black,223,5,51,41,41,29)
  hoop(g,graphite,223,5,67,38,4)
}
function wheel(){
  const g=new Group()
  for(const [r,d,z,c] of [[90,25,0,graphite],[87,14,15,silver],[76,10,23,steel]])
    part(g,round,c,0,0,z,r,r,d)
  for(let i=0;i<40;i++){
    const a=i*PI/20
    box(g,i%2?steel:silver,89*cos(a),89*sin(a),1,8,6,25).rotation.z=a
  }
  disc(g,graphite,0,0,29,18,4)
  disc(g,silver,0,0,32,12,4)
  rounded(g,black,0,55,29,17,52,8,3)
  box(g,cyan,0,60,34,8,35,4)
  const knob=merge('Grooved dial',g,67)
  knob.position.set(dialX,-9,75)
  return knob
}
function switchCap(){
  const g=new Group()
  part(g,round,amber,0,0,0,32,32,18)
  disc(g,black,0,0,10,25,6)
  hoop(g,gold,0,0,14,15,3)
  box(g,ink,0,16,15,15,11,6)
  rounded(g,gold,0,14,19,6,19,6,2)
  const button=merge('Playback switch',g,43)
  button.position.set(223,5,75)
  return button
}
export function mixer(badge){
  const root=new Group(),g=new Group(),knob=wheel(),button=switchCap()
  chassis(g)
  const mark=badge('mix',322,57)
  mark.position.set(-19,161,16)
  const rack=merge('Effects panel',g,33)
  root.add(rack,mark,knob,button)
  const meter=[]
  for(let i=0;i<5;i++){
    const piece=new Group()
    rounded(piece,0xffffff,0,0,0,86,14,12,4)
    const light=new Mesh(merge('',piece).geometry,new MeshBasicMaterial({color:i<3?cyan:gold}))
    light.name='Mix level '+(i+1)
    light.position.set(115,39-i*20,66)
    meter.push(light)
    root.add(light)
  }
  const positions=[1.72,.55,-.62,-1.79]
  let turn=-1,angle=positions[0],pressed=-2
  function affect(t){angle=knob.rotation.z;turn=t}
  function playback(t){pressed=t}
  function pose(t,mode,reduced){
    const f=reduced?1:step(0,.44,t-turn)
    const pulse=reduced?0:sin(PI*step(0,.26,t-pressed))
    knob.rotation.z=angle+(positions[mode]-angle)*f
    button.position.z=75-15*pulse
    button.material.emissive.setHex(amber).multiplyScalar(.37*pulse)
    const bars=t-pressed<1.19&&!reduced?2+Math.floor(3.9*Math.abs(sin((t-pressed)*14.28))):
      [1,3,4,5][mode]
    for(const [i,light] of meter.entries()){
      light.material.color.setHex(i<3?cyan:gold).multiplyScalar(i<bars?1:.066)
    }
  }
  pose(0,0,true)
  return {root,affect,playback,pose}
}
