import {BufferGeometry,Float32BufferAttribute,Group,Mesh,MeshPhongMaterial} from 'three'
import {bead,disc,merge,rounded,step} from './gearbench-parts.js'
import {amber,cocoa,jade,lime,pale,pine,spring,wire} from './sproutlab-parts.js'
import {chime,easel,loopTree,planter} from './gardenbench-parts.js'
import {swatches} from './first-play-trails.js'

const {sin,cos,PI}=Math,n=48
const route=(f,pass)=>[58*sin(2*PI*f)*(pass%2?-1:1),-136+272*f]
function trail(pass){
  const p=[],idx=[],tint=[]
  for(let i=0;i<=n;i++){
    const [x,z]=route(i/n,pass)
    for(const s of [-1,1]){
      p.push(x+s*55,57,z)
      tint.push(.46+i%2*.19,.89,.054)
    }
    const j=2*i
    if(i)idx.push(j-2,j,j+1,j-2,j+1,j-1)
  }
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(p,3))
  g.setAttribute('color',new Float32BufferAttribute(tint,3))
  g.setIndex(idx)
  g.computeVertexNormals()
  const mesh=new Mesh(g,new MeshPhongMaterial({vertexColors:true}))
  mesh.name='Flock Roller • trail '+(pass+1)
  return mesh
}
function wheel(){
  const g=new Group(),rim=new Group()
  rim.rotation.y=PI/2
  g.add(rim)
  disc(rim,lime,0,0,0,37,111)
  for(let i=0;i<13;i++){
    const a=2*PI*i/13
    bead(rim,i%2?lime:spring,36*sin(a),36*cos(a),0,6,6,56)
  }
  for(const s of [-1,1]){
    disc(rim,cocoa,0,0,s*58,37,9)
    disc(rim,amber,0,0,s*64,26,6)
    disc(rim,pine,0,0,s*68,12,8)
  }
  return merge('Flock Roller • ribbed wheel',g)
}
function brush(){
  const g=new Group()
  for(const x of [-72,72])wire(g,0xb0c5d6,7,[[x,-58,0],[x,2,0],[0,18,0]])
  wire(g,pine,19,[[0,14],[0,71]],5)
  rounded(g,amber,0,71,0,111,21,35,6)
  for(let i=-5;i<=5;i++)wire(g,i%2?pale:0xffb549,6,[[i*9,75],[i*11,100]],3)
  return merge('Flock Roller • soft brush',g)
}
export function roller(){
  const root=new Group(),g=new Group(),board=new Group(),tools=new Group(),drum=wheel(),rows=[trail(0),trail(1)]
  const stand=new Group()
  for(const [z,h] of [[-122,261],[124,54]])rounded(stand,pine,0,h/2,z,337,h,46,12)
  root.add(merge('Flock Roller • feet',stand))
  board.position.set(0,168,-38)
  board.rotation.x=.697
  root.add(board)
  easel(g,445,414,42)
  rounded(g,pine,0,49,0,407,9,377,4)
  // A ribbed dark nap catches the light even when the trail is erased.
  for(let i=0;i<29;i++)rounded(g,i%2?jade:0x0e6943,0,53,-166+i*11.8,380,5,9,2)
  for(let i=0;i<11;i++)for(const s of [-1,1])
    rounded(g,i%2?0xd78d5e:0xf2c480,s*(185+11*sin(i*.72)),62,32*i-154,27,26,28,4)
  planter(g,134,56,-135,41)
  loopTree(g,133,86,-133,95)
  swatches(board,g)
  drum.position.y=-58
  tools.add(brush(),drum)
  board.add(merge('Flock Roller • dark nap',g),...rows,tools)
  function pose(stage,t,round){
    const f=stage?step(0,1.15,t):1-step(.31,1.28,t)
    const flip=stage?0:step(0,.292,t)-step(1.29,1.59,t)
    const [x,z]=route(f,round)
    tools.position.set(x,155+65*sin(PI*flip),z)
    tools.rotation.x=PI*flip
    drum.rotation.x=f*8.14
    for(const [i,row] of rows.entries()){
      row.visible=round%2===i&&f>0
      row.geometry.setDrawRange(0,6*Math.round(f*n))
    }
  }
  return {root,pose,preview:[1,.952,0],duration:stage=>stage?1.16:1.61,
    notes:stage=>chime(stage?[2,3,5,7,9,8,7,6]:[7,6,5,4,3,2,1,0],.144,1010)}
}
