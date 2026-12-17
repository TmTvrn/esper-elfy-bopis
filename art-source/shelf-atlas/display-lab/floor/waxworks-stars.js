import {Group,Path,Shape} from 'three'
import {amber,bead,box,chime,cream,disc,mould,orange,panel,rounded,step,wire} from './fieldclub-moulds.js'

const {PI,sin,cos}=Math
const pink=0xfa135e,red=0xe61724,yellow=0xffd616,purple=0x4e196d,ink=0x180a29,peach=0xff7b28
// All of the wax bands, their slots and the printed impressions share
// this scallop. The smaller star therefore fits the larger one exactly.
function outline(path,r){
  const point=i=>{
    const a=2*PI*i/10,d=i%2?r*.634:r*1.093
    return [d*sin(a),d*cos(a)]
  }
  const mid=i=>point(i).map((v,j)=>(v+point(i+1)[j])*.5)
  path.moveTo(...mid(0))
  for(let i=1;i<=10;i++)path.quadraticCurveTo(...point(i),...mid(i))
  path.closePath()
  return path
}
function star(g,x,y,z,r,w,d,c){
  const shape=outline(new Shape(),r)
  if(w<r)shape.holes.push(outline(new Path(),r-w))
  const mesh=panel(g,c,shape,z,d,Math.min(3,d*.42))
  mesh.position.x=x
  mesh.position.y=y
}
export function stars(){
  const root=new Group(),x=-211,y=445,px=188,py=493
  mould(root,'Scribblepop • scalloped case',g=>{
    rounded(g,purple,0,378,-56,839,692,63,26)
    rounded(g,cream,px,381,-4,389,644,35,12).rotation.z=-.029
    star(g,x,y,0,218,218,74,ink)
    star(g,x,y,43,216,23,28,purple)
    for(const [r,w,c] of [[183,24,pink],[151,21,red],[91,21,yellow],[61,24,amber],[33,33,ink]])
      star(g,x,y,66,r,w,38,c)
    star(g,px,py,17,172,13,5,pink)
    for(const h of [199,541])rounded(g,0xb637a9,-17,h,78,38,121,41,16)
    disc(g,0x8125aa,x,170,31,68,19)
    disc(g,0x24cab3,x,170,42,54,12)
    for(let j=0;j<5;j++){
      const a=.51+j*1.257
      bead(g,j%2?pink:amber,x+40*sin(a),170+40*cos(a),53,14,16,7)
    }
    for(let i=0;i<3;i++)wire(g,[yellow,pink,orange][i],6,[[-357,637+i*22],[-318,676+i*16],[-302,671+i*13]])
  })
  const moving=mould(root,'Scribblepop • orange wax',g=>star(g,0,0,0,122,22,39,orange))
  const print=mould(root,'Scribblepop • inner star',g=>star(g,px,py,24,122,22,8,peach))
  const hatch=mould(root,'Scribblepop • hatching',g=>{
    for(let j=0;j<13;j++){
      box(g,j%3?orange:peach,20*j,0,0,8,79+17*sin(j*4),5).rotation.z=-.37
    }
  })
  hatch.position.set(56,182,28)
  function pose(s,t){
    const f=step(.016,.932,t)
    let a=x,b=y,z=66,angle=0
    if(s===1){
      a=x+(px-x)*f
      b=y+(py-y)*f+55*sin(PI*f)
      z=66+125*f+34*sin(PI*f)
      angle=.42*sin(PI*f)
    }else if(s===2){
      a=px
      b=py
      z=191-146*step(.016,.57,t)+94*step(.57,.914,t)
    }else if(s===3){
      const drop=step(.014,.394,t),drag=step(.397,.918,t)
      a=px+(63-px)*drop+237*drag
      b=py+(233-py)*drop
      z=139-45*drop
      angle=drop*.876
    }else{
      a=300+(x-300)*f
      b=233+(y-233)*f
      z=94-28*f+108*sin(PI*f)
      angle=.876*(1-f)
    }
    moving.position.set(a,b,z)
    moving.rotation.x=angle
    print.visible=s===2?t>=.54:s===3||s===0&&f<.81
    const mark=s===3?step(.397,.918,t):s===0?1-f:0
    hatch.visible=mark>.01
    hatch.geometry.setDrawRange(0,Math.round(13*mark)*36)
  }
  return {root,pose,preview:3,duration:.952,notes:s=>chime(s===2?[233,587,880]:[330,523],.123,1120)}
}
