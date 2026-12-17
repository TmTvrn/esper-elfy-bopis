import {BufferGeometry,DoubleSide,Float32BufferAttribute,Group,Mesh,MeshPhongMaterial} from 'three'
import {amber,bead,box,chime,cream,disc,midnight,mould,orange,panel,post,rounded,rust,step,wire} from './fieldclub-moulds.js'

// Every rib turns on the same pair of brass pins. The fabric spans the
// angles between the ribs, keeping the feet fixed while the top unfolds.
const {sin,cos,PI}=Math,segments=16,foot=137,back=-.757
const arc=Array.from({length:segments+1},(_,j)=>{
  const a=(j/segments-.5)*PI
  return [346*sin(a),505*cos(a)]
})
function canvas(root){
  const g=new BufferGeometry(),indices=[]
  for(let row=0;row<4;row++)for(let j=0;j<segments;j++){
    const a=row*(segments+1)+j,b=a+segments+1
    indices.push(a,b,a+1,a+1,b,b+1)
  }
  const p=new Float32BufferAttribute(new Float32Array(5*arc.length*3),3)
  g.setAttribute('position',p)
  g.setIndex(indices)
  const cloth=new Mesh(g,new MeshPhongMaterial({color:amber,side:DoubleSide,shininess:9}))
  cloth.name='Arrowhead • stretched canvas'
  root.add(cloth)
  const ribs=[]
  for(let i=0;i<5;i++){
    const rib=mould(root,'Arrowhead • arch '+i,g=>{
      wire(g,i%4?rust:0x472335,i%4?7:16,arc,24)
      if(i===0){
        panel(g,0xc34914,arc,2,8)
        panel(g,orange,arc.slice(2,-2),8,6)
        disc(g,cream,17,276,15,59,16)
        disc(g,orange,44,297,25,54,16)
        for(const [x,y] of [[-118,356],[-64,291],[92,341],[122,238]])disc(g,cream,x,y,21,8,14)
      }
      if(i===4){
        panel(g,amber,[...arc,[169,0],[136,172],[0,366],[-136,172],[-169,0]],6,14)
        wire(g,cream,9,[[-168,1,16],[-138,169,16],[0,364,16],[138,169,16],[168,1,16]],14)
        for(const s of [-1,1]){
          panel(g,orange,[[s*312,19],[s*174,28],[s*158,188],[s*26,376],[s*203,331]],15,9)
          wire(g,rust,8,[[s*311,22,23],[s*202,330,23],[s*132,390,23],[s*20,408,23]])
          disc(g,rust,s*205,282,26,17,7)
          disc(g,cream,s*205,282,33,8,6)
        }
        panel(g,0x412035,[[-36,393],[0,454],[36,393],[15,396],[22,382],[-21,382],[-15,396]],24,6)
      }
    })
    rib.position.set(0,foot,-23)
    ribs.push(rib)
  }
  return open=>{
    const front=-.46+open*1.025
    for(const [i,rib] of ribs.entries()){
      const a=back+(front-back)*i/4
      rib.rotation.x=a
      for(const [j,[x,y]] of arc.entries())p.setXYZ(i*arc.length+j,x,foot+y*cos(a),-23+y*sin(a))
    }
    p.needsUpdate=true
    g.computeVertexNormals()
    g.computeBoundingSphere()
  }
}
export function shelter(){
  const root=new Group(),pitch=canvas(root),olive=0x7c742b
  mould(root,'Arrowhead • rolled sleeve',g=>{
    rounded(g,0x311834,0,61,-46,769,122,564,26)
    rounded(g,rust,0,101,-46,767,17,566,8)
    rounded(g,0xe7aa5c,0,128,-46,747,18,548,8)
    for(const s of [-1,1]){
      disc(g,midnight,340*s,143,0,41,43)
      disc(g,amber,340*s,143,28,23,22)
      disc(g,cream,340*s,143,40,9,12)
    }
    rounded(g,rust,-38,147,52,348,19,266,8)
    for(let j=0;j<6;j++)box(g,cream,-38,158,8+j*24,322,6,8)
    const o=post(g,olive,152,188,191,52,283)
    o.rotation.z=PI/2
    for(const x of [69,238]){
      post(g,midnight,x,188,191,55,27).rotation.z=PI/2
      rounded(g,amber,x,193,245,49,23,10,4)
      box(g,rust,x,193,251,26,7,6)
    }
    for(const x of [-298,-237,-176])bead(g,amber,x,62,241,14,14,9)
  })
  return {root,preview:1,duration:1.14,notes:s=>chime(s?[293,440,587,880]:[440,293],.221),
    pose(s,t){const f=step(0,1.12,t);pitch(s?f:1-f)}}
}
