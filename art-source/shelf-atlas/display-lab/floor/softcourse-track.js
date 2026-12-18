// Roll Track. Extrude a U channel along the same descent the marble
// follows. Both halves use the same section, including the dovetail.
import {BufferGeometry,Float32BufferAttribute,Group,LatheGeometry,ShapeUtils,Vector2} from 'three'
import {part} from './wonder.js'
import {beadBands,sleeve} from './softcourse-beads.js'
import {bead,box,disc,hoop,ink,merge,post,rounded,step} from './gearbench-parts.js'

const ivory=0xffedc7,orange=0xff5a0a,flame=0xff3906,blue=0x164577,sky=0x3b80b4
const start=-276,join=-51,end=158,r=35
const {PI,cos,sin,sqrt}=Math
export function slope(x){
  const t=(x-start)/(end-start)
  return 118-202*t*(1.65-.65*t)
}
function section(){
  const pts=[]
  // The tab is wider at the tip. The extra front and back vertices
  // make its key visible even when viewed straight along the shelf.
  for(const s of [1,-1]){
    const wall=[[-42,59,0],[-36,65,0],[-26,65,0],[-31,65,-25],
      [-1,65,-25],[-5,65,0],[17,65,0],[23,59,0],[23,39,0]]
    if(s<0)wall.reverse()
    for(const [y,z,key] of wall)pts.push([y,s*z,key])
    if(s>0)for(let i=-4;i<=4;i++){
      const a=i*.212
      pts.push([45*(1-cos(a)),-45*sin(a),0])
    }
  }
  return pts
}
function channel(g,right,sample=true){
  const wall=section(),v=[],indices=[]
  const segments=sample?12:5,n=wall.length
  for(let j=0;j<=segments;j++)for(const [y,z,key] of wall){
    const seam=join+key+(right?.54:-.54)
    const a=right?seam:start,b=right?end:seam,x=a+(b-a)*j/segments
    v.push(x,slope(x)+y,z)
  }
  for(let j=0;j<segments;j++)for(let i=0;i<n;i++){
    const a=j*n+i,b=j*n+(i+1)%n
    indices.push(a,a+n,b,b,a+n,b+n)
  }
  // Cap each end by following the section across its two walls.
  const strip=segments*n
  for(let i=0;i<5;i++){
    const k=n-i-1
    indices.push(i,i+1,k,k,i+1,k-1,strip+i,strip+k,strip+i+1,strip+k,strip+k-1,strip+i+1)
  }
  const trough=wall.slice(5,-5).map(([y,z])=>new Vector2(z,y))
  for(const [a,b,c] of ShapeUtils.triangulateShape(trough,[]))
    indices.push(5+a,5+b,5+c,strip+5+a,strip+5+c,strip+5+b)
  const geom=new BufferGeometry()
  geom.setAttribute('position',new Float32BufferAttribute(v,3))
  geom.setIndex(indices)
  geom.computeVertexNormals()
  part(g,geom,right?orange:ivory,0,0,0)
  if(right)beadBands(g,slope)
  else if(sample)for(let i=0;i<24;i++){
    const x=start+7+(i*83)%160
    const y=slope(x)-31+(i*13)%41
    disc(g,0xe1bf8d,x,y,65,.8+i%3*.5,1.2)
  }
}

export function tray(){
  const g=new Group(),pair=new Group()
  box(g,ink,0,160,122,220,142,4)
  channel(pair,false,false)
  channel(pair,true,false)
  pair.scale.set(.35,.35,.27)
  pair.position.set(19,164,151)
  pair.rotation.x=.16
  g.add(pair)
  disc(g,0x384052,60,195,138,23,28)
  disc(g,0x080b1a,60,195,158,20,5)
  bead(g,flame,60,195,165,16,16,16)
  return merge('Foamline tray',g,19)
}
export function roll(badge){
  const root=new Group(),stand=new Group(),slider=new Group(),marble=new Group()
  channel(stand,false)
  channel(slider,true)
  rounded(stand,blue,0,-234,-3,646,20,165,6)
  for(const x of [-244,-103,35,134]){
    const high=slope(x)-34
    for(const s of [-1,1])box(stand,sky,x,(high-224)/2,s*45,24,high+224,18)
    box(stand,blue,x,-211,0,51,27,130)
    box(stand,blue,x,high-14,0,54,19,119)
  }
  for(const s of [-1,1])post(stand,blue,start-3,128,s*48,12,126)
  box(stand,blue,start-3,171,0,19,36,106)
  rounded(stand,ink,-174,-106,41,111,117,18,6)
  const logo=badge('foam',93,101)
  logo.position.set(-174,-106,51)
  rounded(stand,blue,116,133,-94,360,91,19,8)
  rounded(stand,ink,116,133,-84,347,78,10,4)
  for(const x of [0,232])box(stand,blue,x,-51,-89,19,359,16)
  rounded(stand,ink,116,23,-111,332,148,15,6)
  const title=badge('roll',316,46)
  title.position.set(116,133,-77)
  for(let i=0;i<6;i++){
    const x=17+44*i,y=64-4*i*i
    disc(stand,i<3?sky:ivory,x,y,-101,7+i,6)
    disc(stand,blue,x,y,-96,3+i,6)
  }
  // Open catch cup. The ball settles just visible over the front lip.
  const cup=new LatheGeometry([[0,0],[63,0],[71,7],[71,69],[67,74],[53,74],
    [49,69],[49,34],[43,27],[0,27]].map(([x,y])=>new Vector2(x,y)),24)
  part(stand,cup,ivory,238,-224,0)
  post(stand,orange,238,-205,0,72,11)
  bead(marble,flame,0,0,0,r,r,r)
  hoop(marble,0xffb146,0,0,0,34,1.8).rotation.y=PI/2
  disc(marble,0xffcc69,0,0,34,10,2)
  disc(marble,0xda3506,0,0,35,6,2)
  const slide=merge('Orange channel',slider,15)
  slide.add(sleeve(slope))
  const ball=merge('Roll Track ball',marble,49)
  root.add(merge('Cup and cream channel',stand,15),slide,ball,logo,title)
  function pose(t){
    const snap=step(.017,.209,t)
    slide.position.set(43*(1-snap),-13*(1-snap),0)
    const f=Math.max(0,Math.min(1,(t-.248)/.466))
    const x=-231+389*f*f*(1.5-.5*f)
    const gradient=202/(end-start)*(1.65-1.3*(x-start)/(end-start))
    const flight=Math.max(0,Math.min(1,(t-.714)/.112))
    const bounce=Math.max(0,(t-.826)/.174)
    const lift=22*Math.abs(sin(PI*2*bounce))*(1-bounce)**2
    const y=slope(x)+r*sqrt(1+gradient*gradient)
    ball.position.set(x+80*flight,y-(y+162)*flight*(.13+.87*flight)+lift,0)
    ball.rotation.z=-(x+231+80*flight)/r*1.083
  }
  pose(0)
  return {root,pose}
}
