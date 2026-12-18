// Nibbin. The floor of the recess, the rolling ball and its sealed dome
// rotate with one rocker. Each of the three letters has its own control.
import {Group,MeshPhongMaterial,Path,Shape,SphereGeometry,TorusGeometry} from 'three'
import {part} from './wonder.js'
import {ball,box,cyl,group,mold,pin,pipe,put,tau} from './toy-workshop.js'
import {control,blue,chalk,coral,cream,foam,ivory,navy,ocean,peach,sun,teal,tile} from './firstcrack-parts.js'
import {emblem} from './firstcrack-art.js'
import {kits} from './firstcrack-feature.js'
import {burrow} from './first-play-burrow.js'
import {ribbon} from './firstcrack-ribbon.js'

const shaft=-329,dot=-21,well=232,center=171
function letters(g){
  const n=new Shape()
  n.moveTo(-365,174)
  n.lineTo(-365,319)
  n.bezierCurveTo(-365,378,-310,391,-280,348)
  n.lineTo(-210,221)
  n.quadraticCurveTo(-191,185,-191,225)
  n.lineTo(-191,313)
  n.bezierCurveTo(-191,367,-119,365,-119,311)
  n.lineTo(-119,87)
  n.bezierCurveTo(-119,25,-180,20,-205,62)
  n.lineTo(-271,193)
  n.quadraticCurveTo(-287,219,-296,179)
  n.lineTo(-296,174)
  n.closePath()
  part(g,foam(n,51,10),sun,0,0,47)
  part(g,cyl,teal,shaft,57,47,47,34,43)
  part(g,cyl,peach,shaft,118,47,24,116,24)
  tile(g,coral,dot,135,47,94,226,84,39)
  part(g,pin,0xe34d3e,dot,144,90,36,36,12)
  part(g,pin,ivory,dot,144,98,33,33,8)
  part(g,cyl,teal,dot,263,47,22,47,22)
  for(let i=0;i<4;i++)part(g,cyl,ocean,dot,247+8*i,47,23,4,23)

  const b=new Shape(),hole=new Path()
  b.moveTo(86,60)
  b.lineTo(86,318)
  b.bezierCurveTo(86,361,159,361,159,318)
  b.lineTo(159,289)
  b.quadraticCurveTo(159,276,172,285)
  b.bezierCurveTo(260,339,365,263,365,172)
  b.bezierCurveTo(365,69,269,6,167,46)
  b.bezierCurveTo(143,13,86,15,86,60)
  hole.absarc(well,center,77,0,tau)
  b.holes.push(hole)
  part(g,foam(b,49,9,14),ocean,0,0,49)
  part(g,pin,ivory,well,center,22,81,81,10)
  part(g,new TorusGeometry(73,5,5,30),teal,well,center,80)
  const glint=[[-44,25,42],[-39,35,40],[-26,48,38]]
  part(g,pipe(glint,3.2,7),chalk,well,center,80)
}

export function rocker(ctx){
  const {root,mat,art}=ctx
  const room=group(root,kits[2].x,0,1456),ramp=new Group()
  tile(ramp,cream,0,288,-97,912,554,58,51)
  tile(ramp,navy,0,273,-68,876,465,22,55)
  tile(ramp,cream,0,565,-58,536,139,55,49)
  for(const s of [-1,1]){
    tile(ramp,s<0?blue:coral,s*339,31,56,119,62,136,26)
    part(ramp,box,ivory,s*339,31,127,63,9,4)
    part(ramp,pin,peach,s*399,478,-52,23,23,34)
  }
  part(ramp,pin,peach,0,100,-39,31,31,99)
  const [left,top,right]=burrow(room,ramp,mat)
  const back=mold(room,ramp,mat,'Nibbin • cradle')
  put(back,emblem(2,483),art,'Nibbin • heading',0,565,-28)
  const platform=group(room,0,99)
  const g=new Group()
  const curve=[[-421,51,51,12],[-326,31,51,14],[0,0,51,16],[326,31,51,14],[421,51,51,12]]
  part(g,ribbon(curve,0xe7aa75,'',31,14,5.2),null,0,0,0)
  const line=curve.map(([x,y])=>[x,y,129])
  part(g,pipe(line,4,29),cream,0,0,0)
  letters(g)
  mold(platform,g,mat,'Nibbin • rocker')
  const collars=new Group()
  for(const [i,c] of [coral,ivory].entries()){
    part(collars,cyl,c,0,i*24,0,45,22,42)
    part(collars,new TorusGeometry(39,7,6,18),c,0,i*24,0).rotation.x=Math.PI/2
  }
  const rings=mold(platform,collars,mat,'Nibbin • rings',shaft,87,47)
  const head=new Group()
  part(head,pin,teal,0,0,0,46,46,44)
  part(head,new TorusGeometry(37,8,7,20),ocean,0,0,21)
  const button=mold(platform,head,mat,'Nibbin • dot',dot,316,47)
  const bead=new Group()
  part(bead,ball,blue,0,0,0,26)
  part(bead,ball,0x91dfff,-9,10,21,4)
  const marble=mold(platform,bead,mat,'Nibbin • ball')
  const dome=new SphereGeometry(1,21,11,0,tau,0,Math.PI/2).rotateX(Math.PI/2)
  const glass=new MeshPhongMaterial({color:0xc8efff,transparent:true,opacity:.19,
    specular:0xffffff,shininess:86,depthWrite:false})
  const lens=put(platform,dome,glass,'Nibbin • dome',well,center,79)
  lens.scale.set(72,72,55)
  return [
    control(ctx,['Slide the N rings','Lower the N rings'],
      [[13,0,.14,.11,875],[18,.24,.21,.11,1060]],.43,f=>{rings.position.y=87+37*f;left(f)},.71),
    control(ctx,['Press the coral i','Release the i'],
      [[17,0,.21,.13,830],[9,.19,.26,.14,990]],.32,f=>{button.position.y=316-27*f;top(f)}),
    control(ctx,['Rock the blue ball','Rock the ball back'],
      [[5,0,.36,.12,590],[12,.65,.24,.12,870],[7,1.02,.22,.1,510]],1.54,(f,t)=>{
        right(f)
        const a=-.12+f*(tau+.24)
        platform.rotation.z=.094-.188*f+.032*Math.sin(t*tau*2)*Math.sin(t*Math.PI)
        marble.position.set(well+42*Math.sin(a),center-42*Math.cos(a),72)
      },.23)
  ]
}
