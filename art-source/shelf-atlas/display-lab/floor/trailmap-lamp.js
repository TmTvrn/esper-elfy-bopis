import {AdditiveBlending,BufferGeometry,Float32BufferAttribute,Group,Mesh,MeshBasicMaterial} from 'three'
import {amber,bead,box,chime,cream,disc,hoop,lime,midnight,mould,panel,post,rounded,step,wire} from './fieldclub-moulds.js'

const {PI,sin,cos}=Math
const violet=0x5e1497,plum=0x371446,purple=0xa344d4,moon=0xfbffe6
function lightCone(){
  const g=new BufferGeometry()
  const vertices=[[-106,233,89],[-156,297,89],[96,637,23],[261,501,23],[-43,206,89]]
  g.setAttribute('position',new Float32BufferAttribute(vertices.flat(),3))
  const a=[.493,.679,.006],b=[.014,.051,.004]
  g.setAttribute('color',new Float32BufferAttribute([...a,...a,...b,...b,...a],3))
  g.setIndex([0,2,1,0,3,2,0,4,3])
  const beam=new Mesh(g,new MeshBasicMaterial({vertexColors:true,transparent:true,blending:AdditiveBlending,depthWrite:false}))
  beam.name='Nightcrawler • lamp beam'
  return beam
}
function torch(g){
  for(const [y,r,h,c] of [[0,70,26,midnight],[24,74,21,purple],[114,72,159,violet],
    [193,75,43,plum],[223,93,53,violet],[258,101,29,purple],[276,102,13,midnight],[283,87,11,lime]]){
    post(g,c,0,y,0,r,h)
  }
  for(let i=0;i<14;i++){
    const a=PI*i/7
    box(g,purple,72*sin(a),63,72*cos(a),12,33,9).rotation.y=a
    box(g,plum,92*sin(a),222,92*cos(a),13,34,8).rotation.y=a
  }
  rounded(g,plum,0,143,74,73,127,21,10)
  rounded(g,lime,0,143,85,49,89,13,6)
  for(const y of [120,143,166])box(g,0x73b232,0,y,93,43,6,5)
  bead(g,moon,0,289,0,69,13,69)
}
const tracks=[[-32,234],[49,317],[125,386],[172,476]]
function pair(g,x,y,z,color,r){
  for(const s of [-1,1]){
    const o=hoop(g,color,x+s*24,y+4*s,z,r,5)
    o.scale.y=1.71
    o.rotation.z=-.745
  }
}

export function lamp(){
  const root=new Group(),card=new Group(),beam=lightCone()
  root.add(card,beam)
  mould(root,'Nightcrawler • violet lamp',g=>{
    rounded(g,plum,0,46,0,593,92,293,27)
    rounded(g,purple,0,67,0,593,14,297,6)
    rounded(g,midnight,0,267,-81,549,422,133,23)
    rounded(g,violet,0,115,68,534,69,39,17)
    const light=new Group()
    light.position.set(-230,73,148)
    light.rotation.z=-.624
    light.rotation.x=.157
    g.add(light)
    torch(light)
    for(let j=0;j<13;j++)bead(g,j%2?lime:0x64971d,45+j*15,91,113,11,12+sin(4*j)*8,9)
  })
  mould(card,'Nightcrawler • sliding field card',g=>{
    rounded(g,purple,0,399,-8,526,587,32,14)
    rounded(g,midnight,0,400,9,497,553,17,7)
    for(const [i,[x,y]] of tracks.entries())pair(g,x,y,19,0x303870,24-3*i)
    for(let j=0;j<16;j++){
      const x=-215+438*((j*.57)%1),y=238+453*((j*.239)%1)
      disc(g,0x6577c3,x,y,19,3+j%4,4)
    }
    disc(g,amber,-149,576,23,47,5)
    disc(g,midnight,-126,586,28,47,6)
    rounded(g,lime,261,435,1,51,99,23,11)
  })
  const lit=tracks.map(([x,y],i)=>mould(card,'Nightcrawler • lime tracks '+(i+1),g=>{
    pair(g,x,y,29,lime,24-i*3)
    for(let j=1;j<4;j++)disc(g,cream,x+j*8,y+27+j*11,25,4,5)
  }))
  const visitor=mould(card,'Nightcrawler • floating double loop',g=>{
    for(const [x,y] of [[0,0],[35,52]]){
      hoop(g,purple,x,y,8,45,13).rotation.z=.303
      hoop(g,cream,x,y,21,43,3)
    }
    panel(g,lime,[[-12,-7],[0,19],[12,-7],[8,-16],[-8,-16]],18,15)
    disc(g,moon,-4,-5,29,5,5)
    wire(g,0xd37aff,8,[[-26,-42,4],[-55,-37,4],[-67,-11,4]])
  })
  function pose(s,t){
    const time=s?t:1.41-t
    const slide=step(0,.507,time)
    card.position.y=(slide-1)*95
    beam.visible=time>.309
    beam.material.opacity=.47*step(.309,.605,time)
    for(const [i,tread] of lit.entries()){
      const f=step(.453+i*.152,.637+i*.152,time)
      tread.visible=f>.01
      tread.position.z=4*f
    }
    const up=step(1.038,1.397,time)
    visitor.scale.setScalar(.498+.531*up)
    visitor.position.set(144,551+15*up,34+26*up)
    visitor.rotation.z=-.18+.436*up
  }
  return {root,preview:1,duration:1.42,pose,notes:s=>chime(s?[523,659,784,987,1319]:[784,523],.204)}
}
