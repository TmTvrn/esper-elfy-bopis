import {CylinderGeometry,Group} from 'three'
import {part} from './wonder.js'
import {bead,box,disc,hoop,merge,rounded,step} from './gearbench-parts.js'
import {amber,cocoa,lime,pale,pine,wire} from './sproutlab-parts.js'

const navy=0x142344,oat=0xffce75,orange=0xff5c12,scarlet=0xe02f24
export function paving(){
  const root=new Group(),tiles=[]
  const hex=new CylinderGeometry(1,1,1,6).rotateY(Math.PI/6)
  for(let i=0;i<5;i++){
    const g=new Group()
    part(g,hex,pine,0,0,0,174,19,86)
    part(g,hex,i%2?oat:pale,0,11,0,162,8,78)
    rounded(g,amber,0,9,64,47,13,39,5)
    for(const x of [-91,91])bead(g,pine,x,16,0,9,4,8)
    const tile=merge('Archways • snap tile '+(i+1),g)
    root.add(tile)
    tiles.push(tile)
  }
  root.scale.setScalar(.001)
  function pose(stage,t){
    for(const [i,tile] of tiles.entries()){
      const f=stage?step(.079*i,.244+.079*i,t):1-step(.053*i,.236+.053*i,t)
      tile.position.set((i%2?-1:1)*(1-f)*85,1024+48*Math.sin(f*Math.PI),622+143*i)
      tile.rotation.y=(i%2?1:-1)*.289*(1-f)
    }
  }
  return {root,pose}
}
export function tentKit(tent){
  const root=new Group(),g=new Group(),pointer=new Group(),roll=new Group(),quilt=new Group()
  wire(g,orange,9,[[-1788,2594,652],[-1781,2382,689],[-1735,2264,716]])
  disc(g,amber,-1654,2184,719,155,36)
  disc(g,navy,-1654,2184,741,138,13)
  hoop(g,oat,-1654,2184,752,128,5)
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8
    box(g,i%4?pale:amber,-1654+109*Math.sin(a),2184+109*Math.cos(a),756,8,i%4?14:31,7).rotation.z=-a
  }
  for(const s of [-1,1]){
    bead(pointer,s<0?pale:scarlet,0,s*49,0,21,63,9)
    disc(pointer,amber,0,0,12,18,16)
  }
  const needle=merge('ZipZap • compass needle',pointer)
  needle.position.set(-1654,2184,773)
  wire(roll,orange,76,[[-143,0],[143,0]])
  for(const x of [-145,145])bead(roll,navy,x,0,0,8,73,73)
  for(let i=-2;i<=2;i++)bead(roll,scarlet,59*i,0,0,7,77,77)
  const sleeve=merge('ZipZap • quilt roll',roll),bed=merge('ZipZap • stitched compass',g)
  rounded(quilt,navy,0,0,119,288,30,238,11)
  for(let i=0;i<8;i++)rounded(quilt,orange,0,17,14+30*i,265,29,27,8)
  const mat=merge('ZipZap • sleeping quilt',quilt)
  mat.position.set(-1296,1026,966)
  root.add(bed,needle,sleeve,mat)
  root.scale.setScalar(.001)
  tent.geometry.translate(1.311,-1.019,-.821)
  tent.position.set(-1.311,1.019,.821)
  function pose(stage,t){
    const turn=stage===1?step(0,.843,t):stage?1:1-step(.581,.999,t)
    const pitch=stage===2?step(0,.833,t):stage===3?1:stage===1?0:1-step(.32,.766,t)
    const bed=stage===3?step(0,.846,t):stage?0:1-step(0,.384,t)
    needle.rotation.z=.436-turn*7.283
    tent.scale.y=.201+.799*pitch
    mat.scale.z=.01+.99*bed
    sleeve.position.set(-1296,1099,1114+116*bed)
    sleeve.rotation.x=5.6*bed
    sleeve.scale.setScalar(1-.405*bed)
  }
  return {root,pose}
}
