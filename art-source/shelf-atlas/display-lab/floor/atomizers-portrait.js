// The 06 campaign lives on the narrow blank return, flush with the
// cabinet. The portrait is a silent window separate from the four ads.
import {CircleGeometry,SphereGeometry} from 'three'
import {part} from './wonder.js'
import {box,panel,rounded} from './gearbench-parts.js'
import {PI,cos,sin,group,label} from './treats-parts.js'

export function portrait(g){
  const field=0x221544,rose=0xfb157c
  const frame=group(g,1514,523,-76)
  rounded(frame,0x3f2276,0,0,0,980,1369,44,20)
  rounded(frame,field,0,0,23,946,1333,18,8)
  label(frame,8,0,0,35,922,899)
  for(const side of [-1,1])box(frame,rose,-499,476*side,29,49,62,46)
  // Violet clip and lime burst sit outside the eye and bottle window.
  const cap=new SphereGeometry(1,8,2,0,2*PI,0,PI/2).rotateX(PI/2)
  const glint=new CircleGeometry(1,7)
  const flower=group(frame,297,492,44)
  for(let i=0;i<5;i++){
    const petal=group(flower)
    petal.rotation.z=PI*2*i/5+.46
    part(petal,cap,0x9a37ec,0,86,0,58,91,19).glass=true
    part(petal,glint,0xef99fa,-19,139,17,18,10,3)
  }
  part(flower,cap,0xffbf37,0,0,9,45,45,20).glass=true
  const points=[]
  for(let i=0;i<26;i++){
    const a=PI*i/13,r=i%2?76:131
    points.push([-235+1.16*r*cos(a),523+r*sin(a)])
  }
  panel(frame,0xcaff26,points,43,9,0)
  panel(frame,rose,[[-456,-621],[-456,-455],[-302,-469],[-34,-536],[456,-473],[456,-563],[-106,-645]],41,10,0)
  panel(frame,0xe548b2,[[-452,-636],[94,-562],[449,-583],[449,-633]],51,8,0)
}
