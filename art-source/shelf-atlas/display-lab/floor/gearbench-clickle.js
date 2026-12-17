// Clickle Lab. A double-lipped clear C beside a working pair of scissors.
// The two crossed stages are made from four equal pierced links.
import {CatmullRomCurve3,Group,MeshPhongMaterial,Path,Shape,TorusGeometry,TubeGeometry,Vector3} from 'three'
import {part} from './wonder.js'
import {badges} from './gearbench-feature.js'
import {
  bead,box,disc,hoop,merge,panel,post,rivet,rounded,step,
  ink,white,steel,iron,honey,ember
} from './gearbench-parts.js'
const {PI,sin,cos,sqrt}=Math,tau=2*PI
const cobalt=0x0552d4,navy=0x07216d,sky=0x079ded,ice=0xbfecff,teal=0x00d8d2
const lime=0x97e910,pink=0xff3193,rose=0xff98c8,shadow=0xa5005f
const center=-189,cy=199,hub=153
const start=.607,end=tau-.607

function crescent(r,thick){
  const s=new Shape()
  s.absarc(center,cy,r+thick,start,end,false)
  s.absarc(center+r*cos(end),cy+r*sin(end),thick,end,end+PI,false)
  s.absarc(center,cy,r-thick,end,start,true)
  s.absarc(center+r*cos(start),cy+r*sin(start),thick,start+PI,start+tau,false)
  return s
}
function arc(g,c,r,z,a,b,thick){
  const tube=new TorusGeometry(r,thick,6,Math.max(5,Math.ceil((b-a)*6)),b-a)
  const mesh=part(g,tube,c,center,cy,z)
  mesh.rotation.z=a
}
function casework(g,badge){
  panel(g,navy,[[-340,3],[-42,3],[-56,68],[-326,68]],-10,169,2.5)
  box(g,cobalt,center,9,75,278,9,4)
  const print=badge('cradle',badges.cradle,268,62.4)
  print.position.set(center,35.6,75.16)
  panel(g,0x35528b,crescent(117,37),-73,10)
  // A row of punched struts and a second row of curved cobalt
  // outer rails. The opening runs clear through the entire shell.
  for(let j=0;j<9;j++){
    const a=start+.12+j*(end-start-.24)/8
    const x=center+108*cos(a),y=cy+108*sin(a)
    const c=[lime,teal,ember,teal,lime,teal,ember][j%7]
    rounded(g,c,x,y,-27,52,26,29,5).rotation.z=a+PI/2
    for(let k=-1;k<=1;k++)disc(g,navy,x-15*k*sin(a),y+15*k*cos(a),-10,5.11,6)
    if(j%2===1){
      bead(g,pink,center+139*cos(a),cy+139*sin(a),-29,13.3)
      bead(g,rose,center+139*cos(a)-4,cy+139*sin(a)+6,-19,3)
    }else{
      const from=j?a-.21:start+.051,to=j<8?a+.19:end-.049
      arc(g,cobalt,139,-26,from,to,11)
      for(const t of [from,to]){
        disc(g,sky,center+139*cos(t),cy+139*sin(t),-22,10,19)
        disc(g,navy,center+139*cos(t),cy+139*sin(t),-12,5,3)
      }
    }
    if(j%2===0)disc(g,ember,x,y,-7,7,12)
  }
  for(const [r,z,d,c] of [[155,-62,3,iron],[78,-62,3,steel],[155,4,3.1,ice],[148,3,1.65,steel],
    [77,4,3.1,ice],[84,3,1.65,steel]])arc(g,c,r,z,start,end,d)
  for(const t of [start,end]){
    const x=center+116*cos(t),y=cy+116*sin(t)
    part(g,new TorusGeometry(39,3.3,7,17,PI),ice,x,y,4).rotation.z=t+(t===start?PI:0)
    if(t===end)rounded(g,ember,x+18,y+31,-29,38,16,78,4).rotation.z=t
    bead(g,pink,x+4,y,-28,14)
    bead(g,rose,x,y+7,-17,3)
  }
  for(let j=0;j<3;j++)post(g,j===1?white:steel,center-155,cy+18*(j-1),-30,9,17)
  const front=new Group()
  panel(front,ice,crescent(116,39),-32,72,1.2)
  const film=merge('Polished C shell',front)
  film.material=new MeshPhongMaterial({vertexColors:true,transparent:true,opacity:.118,
    depthWrite:false,shininess:88,specular:0x9bbfff})
  return [print,film]
}

const length=139
function strut(color,j){
  const g=new Group(),shape=new Shape()
  shape.absarc(0,0,17,PI*.5,PI*1.5)
  shape.absarc(length,0,17,PI*1.5,PI*2.5)
  for(const x of [35,104]){
    const hole=new Path()
    hole.absarc(x,0,6.4,0,tau,true)
    shape.holes.push(hole)
  }
  panel(g,color,shape,0,16,1.8)
  if(j%2){
    for(const x of [0,length])rivet(g,x,0,8,13,ember)
    disc(g,honey,length/2,0,0,12,20)
  }else disc(g,ink,length/2,0,0,12,20)
  // The connecting pins span both layers of the pantograph.
  for(const x of [0,length*.5,length])disc(g,ember,x,0,-12,7,41)
  return merge('Cross link '+j,g)
}
function jaw(side){
  const g=new Group()
  const path=[[0,0],[15,-12],[22,-39],[17,-71],[0,-98]].map(([x,y])=>new Vector3(x*side,y,0))
  part(g,new TubeGeometry(new CatmullRomCurve3(path),11,11,8,false),cobalt,0,0,0)
  for(const p of path.slice(1,-1))disc(g,sky,p.x,p.y,9,4.5,6)
  bead(g,sky,0,-98,0,11,11,15)
  disc(g,navy,0,0,0,18,25)
  rivet(g,0,0,14,14)
  return merge(side<0?'Left jaw':'Right jaw',g)
}
export function grabber(badge){
  const root=new Group(),frame=new Group(),pinkBall=new Group()
  root.name='Clickle Lab'
  root.add(...casework(frame,badge))
  post(frame,navy,hub,9,12,136,18)
  post(frame,sky,hub,16,12,131,5)
  post(frame,navy,hub,19,42,39,4)
  for(const s of [-1,1]){
    const x=hub+s*85
    rounded(frame,cobalt,x,175,-64,21,346,32,3)
    box(frame,sky,x-3,174,-47,3,331,3)
    for(let j=0;j<6;j++)disc(frame,navy,x,33+56*j,-47,4,4)
  }
  rounded(frame,cobalt,hub,364,-44,234,52,76,8)
  rounded(frame,navy,hub,364,-4,179,31,5)
  box(frame,steel,hub,364,1,132,8,9)
  for(const s of [-1,1])rivet(frame,hub+s*99,364,-4,10,honey)
  bead(pinkBall,pink,0,0,0,36.8)
  bead(pinkBall,rose,-8,19,25,14,8,7)
  bead(pinkBall,white,-8,21,28,6,5,5)
  hoop(pinkBall,shadow,0,0,0,36.53,1.08).rotation.x=1.23
  const ball=merge('Clickle ball',pinkBall,72)
  const links=[teal,lime,lime,teal].map(strut)
  const fingers=[jaw(-1),jaw(1)]
  root.add(merge('Cradle and slides',frame),ball,...links,...fingers)
  function pose(n,t){
    const pickup=n%2
    const down=1-step(.055,.602,t),up=step(.86,1.471,t)
    const clamp=step(.539,.861,t)
    const a=37+(pickup?20:24)*down+(pickup?24:20)*up
    const dy=sqrt(length**2-4*a*a)
    const distance=82-44*(pickup?clamp:1-clamp)
    const angle=Math.asin((distance-a)/98)
    const y=364-2*dy
    for(const [i,link] of links.entries()){
      const s=i%2?1:-1
      link.position.set(hub-s*a,364-(i>1?dy:0),i%2?34:16)
      link.rotation.z=Math.atan2(-dy,s*2*a)
    }
    for(const [i,jaw] of fingers.entries()){
      const s=i?1:-1
      jaw.position.set(hub+s*a,y,56)
      jaw.rotation.z=s*angle
    }
    const lifted=pickup?up:down
    const floor=364-2*sqrt(length**2-4*37**2)-70
    ball.position.set(hub,lifted>0?y-98*cos(angle)+28:floor,56)
    ball.rotation.z=.811*lifted
  }
  pose(0,2)
  return {root,pose}
}
