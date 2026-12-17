import {Group,Shape,SphereGeometry} from 'three'
import {part} from './wonder.js'
import {ball,box,group,mold,pin,put,smooth,tau} from './toy-workshop.js'
import {control,cream,foam,ink,ivory,navy,tile} from './firstcrack-parts.js'
import {ribbon} from './firstcrack-ribbon.js'
import {stitch,welt} from './pogoform-cloth.js'
import {kits} from './pillowforts-feature.js'
import {badge} from './pillowforts-art.js'

const {sin,cos,PI}=Math
const denim=0x15468c,sky=0x6bbdec,gingham=0xffbd44,sage=0x9cc384
const lavender=0xc294d8,mauve=0x9964b0,thread=0xffc1dc,pink=0xf4567a
const wood=0xca8b51,indigo=0x1d3865
const stuffed=new SphereGeometry(1,20,16)
const p=stuffed.attributes.position
const inflate=x=>Math.sign(x)*Math.abs(x)**.66
for(let i=0;i<p.count;i++)p.setXYZ(i,inflate(p.getX(i)),inflate(p.getY(i)),inflate(p.getZ(i)))
stuffed.computeVertexNormals()

function heart(g,side){
  const s=new Shape()
  s.moveTo(0,29)
  s.bezierCurveTo(35,99,116,51,70,-5)
  s.quadraticCurveTo(41,-39,0,-69)
  s.closePath()
  const patch=foam(s,15,3)
  // Mirror the left petal around the joining seam. Keep the same face
  // toward the aisle on both halves.
  if(side<0)patch.rotateY(PI)
  part(g,patch,pink,-157*side,8,313)
  const outline=s.getSpacedPoints(20)
  for(let j=1;j<outline.length;j++){
    const a=outline[j-1],b=outline[j]
    const x=(a.x+b.x)*.445-155,y=(a.y+b.y)*.445+8
    part(g,box,thread,side*x,y,324,8,3,2).rotation.z=Math.atan2(b.y-a.y,side*(b.x-a.x))
  }
}

function lobe(side){
  const g=new Group()
  // Sweep the long arms in the horizontal plane, down the two sides
  // of the little indigo pillow. The whole lobe curls about its root.
  const path=[[-47,-93,64],[-26,-70,94],[48,-5,102],[82,98,104],
    [62,166,93],[4,211,95],[-55,222,95],[-77,221,89]]
  const arm=ribbon(path.map(([x,z,r])=>[x*side,z,0,r]),lavender,'',32,20,.99)
  part(g,arm,null,0,0,0).rotation.x=PI/2
  part(g,stuffed,lavender,-71*side,0,224,90,95,92)
  part(g,ball,lavender,-115*side,4,255,46,68,53)
  heart(g,side)
  return g
}

export function plushtosh(ctx){
  const {mat,art}=ctx,room=group(ctx.root,kits[1].x,0,432)
  const toy=new Group()
  tile(toy,wood,0,25,70,804,506,50,30).rotation.x=-PI/2
  tile(toy,0xbc79b7,0,79,74,768,451,58,37).rotation.x=-PI/2
  for(const side of [-1,1])tile(toy,wood,side*391,60,70,26,104,492,11)
  tile(toy,wood,0,58,323,802,114,36,18)
  part(toy,stuffed,lavender,0,313,-77,183,181,118)
  const seam=Array.from({length:17},(_,j)=>{
    const a=(17-j)*PI/34
    return [0,313+181*inflate(sin(a)),-77+118*inflate(cos(a))]
  })
  welt(toy,mauve,seam,3,25)
  for(let i=1;i<seam.length;i+=2){
    const [,y,z]=seam[i]
    part(toy,box,thread,0,y+1,z+1,12,3,6)
  }
  for(const s of [-1,1]){
    part(toy,ball,ink,77*s,346,39,10,15,7)
    part(toy,ball,ivory,77*s-2,351,46,3)
  }
  // The pillow stays put when the wrap opens. A dent in the middle
  // holds the tuft, and two low side seams peek out below the heart.
  part(toy,stuffed,indigo,0,185,59,164,117,137)
  for(const s of [-1,1]){
    part(toy,ball,0x32568a,68*s,236,64,91,70,114)
    welt(toy,sky,[[s*155,176,97],[s*132,173,171],[0,176,197]],3)
  }
  part(toy,ball,navy,0,277,85,20,9,20)
  mold(room,toy,mat,'Plushtosh • indigo cushion')
  put(room,badge(1,648),art,'Plushtosh • tray',0,58,343)
  const arms=[-1,1].map(s=>mold(room,lobe(s),mat,s<0?'Plushtosh • left':'Plushtosh • right',160*s,201,-16))
  return [control(ctx,['Join the stitched heart','Open the pillow wrap'],
    [[3,0,.24,.14,1090],[10,.29,.25,.12,1210],[15,.54,.41,.15,1480]],.82,f=>{
      for(const [i,arm] of arms.entries()){
        arm.rotation.y=(i?1:-1)*.414*(1-f)
        arm.position.y=201+29*sin(PI*f)
      }
    },1)]
}

function sofa(){
  const g=new Group()
  const back=new Shape()
  back.moveTo(-342,186)
  back.bezierCurveTo(-337,635,337,635,342,186)
  back.closePath()
  part(g,foam(back,72,32),gingham,0,0,-148)
  part(g,stuffed,denim,0,91,4,421,90,193)
  for(const s of [-1,1]){
    part(g,stuffed,denim,140*s,181,37,159,68,149)
    part(g,stuffed,denim,358*s,220,25,89,132,185)
    part(g,pin,denim,353*s,303,29,88,89,303)
    part(g,ball,denim,353*s,303,173,88,89,39)
    welt(g,sky,Array.from({length:20},(_,j)=>[353*s+82*cos(j*tau/20),303+83*sin(j*tau/20),188]),4,35,true)
    part(g,box,navy,s*298,18,17,124,36,262)
  }
  return g
}

function sleepy(){
  // Follow the folded hem of the front cushion back into a loose
  // spiral. Each of its three embroidered eyes has its own set of lashes.
  const g=new Group(),s=new Shape()
  s.moveTo(-251,-36)
  s.bezierCurveTo(-178,158,2,150,84,47)
  s.bezierCurveTo(123,81,231,78,249,-21)
  s.bezierCurveTo(99,-93,2,-76,-49,-53)
  s.bezierCurveTo(-139,-15,-176,-61,-251,-36)
  part(g,foam(s,73,25),0x9fc9eb,0,0,0)
  const path=[[-114,65],[-121,44],[-145,47],[-151,72],[-132,85],[-94,56],[-35,-17],
    [20,-47],[107,-53],[201,-33],[238,-17]]
  welt(g,indigo,path.map(([x,y])=>[x,y,62]),3.5,38)
  for(const [x,y] of [[-181,14],[32,55],[155,21]]){
    const line=[[-29,10],[-15,2],[0,0],[15,2],[29,10]]
    welt(g,navy,line.map(([a,b])=>[x+a,y+b,63]),4.8,11)
    for(const [a,b] of line)part(g,box,navy,x+a,y+b-5,63,3,13,6).rotation.z=a*.021
  }
  return g
}

export function snugbug(ctx){
  const {mat,art,cloth}=ctx,room=group(ctx.root,kits[2].x,0,463)
  stitch(room,sofa(),cloth,'Snugbug • cobalt sofa',10)
  const pair=new Group()
  part(pair,stuffed,sage,-132,333,-16,122,121,58).rotation.z=.185
  const checks=group(pair,137,333,-16)
  checks.rotation.z=-.181
  part(checks,stuffed,cream,0,0,0,121,121,54)
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
    const color=[ivory,0xffda86,gingham][Math.abs(i%2)+Math.abs(j%2)]
    const length=Math.hypot(i,j)<2.5?41:33
    tile(checks,color,i*42,j*42,47,length,length,17,6)
  }
  mold(room,pair,mat,'Snugbug • gingham and sage')
  put(room,badge(2,571),art,'Snugbug • hem',0,81,211)
  const nap=mold(room,sleepy(),mat,'Snugbug • three eyelids',0,244,231)
  return [control(ctx,['Peek over the cushions','Nest the sleepy cushion'],
    [[4,0,.351,.12,670],[11,.32,.48,.12,870]],1.04,f=>{
      nap.position.y=241+251*f
      nap.position.z=226+37*sin(PI*f)-176*smooth((f-.66)/.34)
      nap.rotation.z=-.084+.135*f
    },1)]
}
