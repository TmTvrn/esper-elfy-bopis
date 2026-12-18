// The three beads already threaded onto the loop fill three squares.
// Completing the pattern slides the fourth onto the tip and closes it.
import {
  BoxGeometry,Color,Group,InstancedMesh,MeshBasicMaterial,MeshPhongMaterial,Shape
} from 'three'
import {bead,box,disc,merge,panel,rounded,step} from './gearbench-parts.js'
import {face,instance,ring,tube} from './pocketjam-parts.js'

const {PI,sin}=Math
const palette=[0xff1694,0xffcb00,0x17e9ec,0xb342ff]
const coral=0xff5531,peach=0xff9e63,cream=0xffefd7,berry=0x581442,voidBlack=0x10041b
const beadX=i=>(i-1.5)*185,beadY=[433,477,477,433]
function loop(g,points){
  const clear=new Group()
  tube(clear,0xffffff,points,16)
  const sleeve=merge('Clear candy loop',clear)
  sleeve.material=new MeshPhongMaterial({color:0x95cfff,transparent:true,depthWrite:false,opacity:.37,
    shininess:92,specular:0xfaffff})
  g.add(sleeve)
  const wire=new Group()
  tube(wire,0x20dfff,points.map(([x,y,z])=>[x,y+6,z]),4)
  tube(wire,0xff4b94,points.map(([x,y,z])=>[x,y-5,z]),6)
  g.add(merge('Candy cord',wire,78))
}
function shell(g){
  const edge=new Shape()
  edge.moveTo(-256,16)
  edge.quadraticCurveTo(-338,16,-317,101)
  edge.lineTo(-265,285)
  edge.quadraticCurveTo(-249,342,-180,342)
  edge.lineTo(180,342)
  edge.quadraticCurveTo(249,342,265,285)
  edge.lineTo(317,101)
  edge.quadraticCurveTo(338,16,256,16)
  edge.closePath()
  panel(g,coral,edge,0,145,13)
  for(const s of [-1,1]){
    rounded(g,berry,199*s,12,0,109,24,114,10)
    rounded(g,peach,s*222,342,0,59,44,67,13)
    disc(g,berry,s*222,342,26,15,19)
  }
  for(const [r,z,c] of [[123,75,peach],[114,80,0x913948],[108,83,0xffffff],[101,86,voidBlack]]){
    face(g,c,0,221,z,r,17)
  }
  ring(g,0x6a45fe,0,221,90,108,6)
  rounded(g,peach,0,68,76,519,90,22,10)
  rounded(g,0xeb3811,0,68,84,502,76,16,7)
  for(let i=-3;i<=3;i++)box(g,berry,i*17,66,93,8,24+16*sin(i*1.6)**2,9)
  for(const s of [-1,1]){
    face(g,berry,s*175,109,87,74,32)
    ring(g,peach,s*175,109,101,68,5)
  }
  face(g,0x22408e,175,109,107,62,21)
  for(let i=-1;i<=1;i++){
    const phase=i*.821
    disc(g,cream,175+83*sin(phase),109+83*Math.cos(phase),80,6+1.4*i,11)
  }
}
function controls(){
  const tap=new Group(),tempo=new Group()
  panel(tap,0xbafa00,[[-20,58],[20,58],[20,20],[58,20],[58,-20],[20,-20],[20,-58],
    [-20,-58],[-20,-20],[-58,-20],[-58,20],[-20,20]],0,36,7)
  rounded(tap,0xe0ff4b,0,0,18,27,84,7,3)
  rounded(tap,0xe0ff4b,0,0,18,84,27,7,3)
  face(tempo,0x136bfc,0,0,0,56,37)
  for(let i=0;i<24;i++){
    const a=i*PI/12
    box(tempo,0x1c4faf,55*sin(a),55*Math.cos(a),-8,5,9,29).rotation.z=-a
  }
  face(tempo,0x1d8dff,0,0,17,47,9)
  rounded(tempo,cream,0,35,22,9,26,7,3)
  return [merge('Lime rhythm cross',tap,33),merge('Blue tempo dial',tempo,73)]
}
function candy(c,i){
  const g=new Group()
  const s=i>1?-1:1
  ring(g,c,0,0,0,39,24).rotation.y=s*.997
  bead(g,cream,-8,28,45,8,5,4)
  ring(g,c,s*17,0,12,25,6).rotation.y=s*.997
  disc(g,berry,s*16,0,11,22,6).rotation.y=s*.997
  return merge('Sound bead '+(i+1),g,87)
}
export function pod(badge){
  const root=new Group(),g=new Group()
  shell(g)
  loop(root,[[-222,343,0],[-314,406,0],[-278,433,0],[-92,477,0],[93,477,0],[219,452,0]])
  const latch=new Group()
  loop(latch,[[219,452,0],[278,433,0],[314,406,0],[222,343,0]])
  const [cross,dial]=controls()
  const dots=new InstancedMesh(new BoxGeometry(8,8,4),new MeshBasicMaterial(),64)
  dots.name='Pixel sequence'
  dots.frustumCulled=false
  const dark=new Color(voidBlack)
  for(let j=0;j<4;j++)for(let n=0;n<16;n++)
    instance(dots,j*16+n,(j-1.5)*44+(n%4-1.5)*10,221+(Math.floor(n/4)-1.5)*10,98)
  const balls=palette.map(candy)
  const mark=badge('taffy',197,112)
  mark.position.set(-417,252,78)
  const backdrop=0x370734
  rounded(g,backdrop,-414,252,55,227,144,42,14)
  rounded(g,backdrop,414,203,55,163,216,42,14)
  for(const s of [-1,1])rounded(g,berry,318*s,208,36,164,29,35,11)
  for(let i=-1;i<=1;i++)for(let j=-2;j<=2;j++){
    const x=414+i*44,y=203+j*37
    const lit=2-Math.abs(i)===Math.abs(j)
    rounded(g,lit?palette[i+1]:berry,x,y,80,28,28,23,6)
  }
  root.add(merge('Coral speaker',g,55),latch,mark,cross,dial,dots,...balls)
  let last=-3,active=-1,pressed=-3,spin=-3,thread=-3,old=0,selected=-1
  function pose(t,band,reduced){
    const closed=band.pods.length===4
    const off=closed?reduced?0:1-step(0,.364,t-thread):1
    latch.visible=off<.027
    for(const [i,b] of balls.entries()){
      const dt=t-last,hit=i===active
      const tap=!reduced&&hit?sin(PI*step(0,.219,dt)):0
      const dx=i===3?64*off:0
      b.position.set(beadX(i)+dx,beadY[i]+dx*.19,-18*tap)
      b.rotation.z=[.342,.103,-.109,-.348][i]+.652*tap
      b.material.emissive.setHex(palette[i]).multiplyScalar(hit?(reduced?.31:tap*.38):0)
    }
    const angle=i=>[0,-.821,.821][i]
    const shift=reduced?1:step(0,.235,t-spin)
    dial.position.set(175,109,129)
    dial.rotation.z=angle(old)+(angle(band.speed)-angle(old))*shift
    cross.position.set(-175,109,126-(reduced?0:18*sin(PI*step(0,.235,t-pressed))))
    for(let j=0;j<4;j++){
      const px=new Color(palette[band.pods[j]??3])
      if(!reduced&&j===selected)px.lerp(new Color(0xffffff),.74*(1-step(0,.196,t-last)))
      for(let n=0;n<16;n++){
        const u=n%4,v=Math.floor(n/4)
        const lit=band.pods[j]!=null||!u||u===3||!v||v===3
        dots.setColorAt(j*16+n,lit?px:dark)
      }
    }
    dots.instanceColor.needsUpdate=true
  }
  function reset(){
    last=pressed=spin=thread=-3
    active=selected=-1
    old=0
  }
  return {root,pose,reset,tap(i,t,position,close=false){
    active=i;last=t;selected=position
    if(close)thread=t
  },press(t){pressed=t},turn(t,speed){old=speed;spin=t}}
}
