// The painter of the Opal Atelier court: one vertex-coloured batch in plan coordinates, heights above the floor, and the jeweller's
// pieces the court is made of (drops, stars, stanchions, vials, ring boxes, hoops).
import * as T from 'three'
import {ctx,cos,sin} from '../../core/scene-context.mjs'
import {aroundCircle,eachPairAround} from '../../core/lists.mjs'

const PI=Math.PI
export function courtKit(floor){
 const xyz=[],rgb=[],colors=new Map(),tau=2*PI
 const cream='#fff4cd',shine='#fffdf7',gold='#ffbd50',bronze='#a95024',plum='#391638',berry='#8c2554'
 const deepPlum='#270d36',royal='#4f2278',emerald='#28c882',rose='#ff79b8',cyan='#54f5ff'
 const opal=['#7bf9ff','#74b4ff','#b896ff','#ff98e2','#ffca98','#fffcc1']
 const paints=['#cf3986','#ff6585','#ff972a','#42dabb','#14abd3','#8882ff','#c953ec','#fe61b3','#f07940','#922ece']
 const point=(p,c)=>{
  if(!colors.has(c))colors.set(c,new T.Color(c))
  const k=colors.get(c)
  xyz.push(p[0],p[1],-p[2]);rgb.push(k.r,k.g,k.b)
 }
 const tri=(a,b,c,A,B=A,C=A)=>{point(a,A);point(b,B);point(c,C)}
 const quad=(a,b,c,d,A,B=A,C=A,D=A)=>{tri(a,b,c,A,B,C);tri(a,c,d,A,C,D)}
 const box=(x,y,z,w,h,d,col)=>ctx.box(x,floor+y,z,w,h,d,col)
 const bead=(x,y,z,r,h,d,col)=>ctx.put('stone',x,floor+y,z,r,h,d,col,0,0,0,true)
 const rod=(a,b,r,c)=>ctx.beam([a[0],floor+a[1],a[2]],[b[0],floor+b[1],b[2]],r,c)
 
 
 function fan(o,pts,col,rim=col){
  eachPairAround(pts,(a,b)=>tri(o,a,b,col,rim,rim))
 }
 function strip(a,b,c,d=c){
  eachPairAround(a,(p,q,i)=>quad(p,q,b[(i+1)%a.length],b[i],c,c,d,d))
 }
 const circle=(x,y,z,r,d,n=16)=>aroundCircle(n,a=>[x+r*cos(a),y,z+d*sin(a)])
 function base(x,y,z,r,d,h,col,rim=cream){
  const bottom=circle(x,y,z,r,d),top=circle(x,y+h,z,r*.96,d*.96)
  strip(bottom,top,col,rim);fan([x,y+h,z],top,col,rim)
 }
 // Cut bicone with off-axis pavilion highlights. Also used as the faceted
 // enamel in the small blister packs and as the crown's central prism.
 function drop(x,y,z,r,h,c=opal,d=r){
  eachPairAround(aroundCircle(6,a=>[x+r*cos(a),y,z+d*sin(a)]),(a,b,k)=>{
   tri(a,b,[x,y+h,z],c[k],c[(k+1)%6],shine)
   tri(a,b,[x,y-h,z],c[(k+3)%6],c[k],k%2?cream:opal[1])
  })
 }
 function star(p,r,n=4,col=gold){
  const rim=aroundCircle(2*n,(a,k)=>p(sin(a)*r*(k%2?.36:1),cos(a)*r*(k%2?.36:1),0))
  eachPairAround(rim,(a,b,i)=>tri(p(0,0,.008),a,b,i%2?col:cream,col,i%2?bronze:shine))
 }
 // 8-point celestial starburst for court rug focal orbits and hero sign medallions.
 function star8(p,r,col=gold){
  const rim=aroundCircle(16,(a,k)=>p(sin(a)*r*(k%2?.26:k%4===0?1:.62),cos(a)*r*(k%2?.26:k%4===0?1:.62),0))
  eachPairAround(rim,(a,b,i)=>tri(p(0,0,.006),a,b,i%2?col:shine,cream,i%2?bronze:col))
 }
 // Sculpted tapered brass display stanchion reusing existing instanced pools (0 extra draw calls).
 function stanchion(x,y0,y1,z,r=.014){
  const foot=.018,neck=.022,h=Math.max(.02,y1-y0-foot-neck)
  ctx.put('post',x,floor+y0+foot/2,z,r*1.45,foot,r*1.45,bronze)
  ctx.put('flute',x,floor+y0+foot+h/2,z,r,h,r,gold)
  ctx.put('flute',x,floor+y1-neck/2,z,r*1.12,neck,r*1.12,bronze,0,0,PI)
  ctx.put('stone',x,floor+y1+.01,z,r*.95,r*1.15,r*.95,cream,0,0,0,true)
 }
 // Tiny faceted crystal charm vial with tapered gold neck collar and jewel stopper.
 function vial(x,y,z,s,c1,c2=opal[0]){
  const b0=circle(x,y,z,s*.34,s*.34,6),b1=circle(x,y+s*.42,z,s*.42,s*.42,6),b2=circle(x,y+s*.66,z,s*.18,s*.18,6)
  strip(b0,b1,plum,c1);strip(b1,b2,c1,c2)
  base(x,y+s*.66,z,s*.22,s*.22,s*.12,bronze,gold)
  drop(x,y+s*.92,z,s*.19,s*.19,[c2,shine,c1,cream,c2,gold])
 }
 // Miniature beveled velvet ring box (open or closed) with gold clasp and sparkling gem ring.
 function ringBox(x,y,z,s,yaw,body,gemCol,open=true){
  const cy=cos(yaw),sy=sin(yaw)
  const at=(u,h,v)=>[x+u*cy-v*sy,y+h,z+u*sy+v*cy]
  const rect=(h,w,d)=>[at(-w,h,-d),at(w,h,-d),at(w,h,d),at(-w,h,d)]
  strip(rect(0,s,s),rect(s*.52,s*.96,s*.96),deepPlum,body)
  strip(rect(s*.52,s*.96,s*.96),rect(s*.56,s*.99,s*.99),bronze,gold)
  fan(at(0,s*.55,0),rect(s*.55,s*.82,s*.82),cream,'#f2dfb8')
  quad(at(-s*.18,s*.42,-s*1.01),at(s*.18,s*.42,-s*1.01),at(s*.14,s*.58,-s*1.02),at(-s*.14,s*.58,-s*1.02),bronze,gold,cream,gold)
  if(open){
   const lid=(u,b,t)=>at(u,s*.56+b*cos(.35)-t*sin(.35),s*.96-b*sin(.35)-t*cos(.35))
   const o=[lid(-s*.96,0,0),lid(s*.96,0,0),lid(s*.96,s*1.75,0),lid(-s*.96,s*1.75,0)]
   const n=[lid(-s*.84,s*.14,s*.11),lid(s*.84,s*.14,s*.11),lid(s*.84,s*1.6,s*.11),lid(-s*.84,s*1.6,s*.11)]
   quad(...o,deepPlum,body,gold,bronze);quad(...n,cream,'#ffe8cf',shine,cream)
   // miniature gold ring band + faceted gem perched inside velvet slit
   const rp=(a,b,v=0)=>at(a,s*.82+b,v)
   const ro=aroundCircle(10,a=>rp(s*.36*cos(a),s*.36*sin(a),0)),ri=aroundCircle(10,a=>rp(s*.24*cos(a),s*.24*sin(a),0))
   strip(ro,ri,gold,cream)
   drop(...at(0,s*1.18,0),s*.26,s*.24,[gemCol,shine,gemCol,cream,opal[0],gemCol])
  }else{
   strip(rect(s*.56,s*.99,s*.99),rect(s*.88,s*.9,s*.9),body,gold)
   fan(at(0,s*.9,0),rect(s*.88,s*.9,s*.9),body,cream)
   star((u,v,d)=>at(u,s*.91+d,v),s*.46,4,gold)
  }
 }
 const front=(x,y,z)=>(a,b,v=0)=>[x+a,y+b,z-v]
 const wall=(x,y,z)=>(a,b,v=0)=>[x-v,y+b,z-a]
 function hoop(p,r,b,w,angle=0,n=18){
  const loop=(a,k)=>p(r*cos(a)*k*cos(angle)-b*sin(a)*k*sin(angle),r*cos(a)*k*sin(angle)+b*sin(a)*k*cos(angle),-.051*sin(a))
  const outer=aroundCircle(n,a=>loop(a,1)),inner=aroundCircle(n,a=>loop(a,1-w/r))
  strip(outer,inner,gold,cream)
 }
 // Ten individual planets: each card gets its own ring tilt, surface pattern and companions (cheap flat beads, stars, one extra hoop).
 const RING_TILT=[.46,-.5,.9,.18,-.95,.62,-.22,1.25,-.72,.05]
 function planet(x,y,z,r,col,k=0){
  const p=front(x,y,z)
  const rim=aroundCircle(12,a=>p(r*cos(a),r*sin(a)))
  eachPairAround(rim,(a,b,i)=>tri(a,b,p(-.24*r,.34*r,.044),i<6?col:plum,i%2?col:shine,i===3?shine:col))
  star(front(x-.34*r,y+.38*r,z-.046),r*.22,4,shine)
  const zf=z-.05,band=(dy,c,w=.012)=>bead(x,y+dy*r,zf,r*Math.sqrt(Math.max(.04,1-dy*dy))*.9,w,.006,c)
  const dot=(a,b,rr,c)=>bead(x+a*r,y+b*r,zf-.004,rr,rr,.006,c)
  const ang=RING_TILT[k%10]
  if(k!==3&&k!==9)hoop(p,r*1.56,r*.64,.028,ang)
  const sp=paints[(k+5)%10],sp2=paints[(k+7)%10]
  if(k===0){band(.12,plum);band(-.3,cream,.01);bead(x+r*1.28,y+r*.52,z-.04,.019,.019,.016,cream)}
  else if(k===1){bead(x+r*1.3,y+r*.4,z-.04,.02,.02,.016,cream);bead(x-r*1.18,y-r*.5,z-.04,.014,.014,.012,sp);dot(.28,-.28,.018,plum)}
  else if(k===2){dot(.3,.1,.03,plum);dot(-.2,-.3,.022,plum);dot(.15,-.5,.016,plum);bead(x+r*1.3,y-r*.3,z-.04,.017,.017,.014,cream)}
  else if(k===3){hoop(p,r*1.6,r*.4,.026,.12);hoop(p,r*1.32,r*.34,.02,-.5);star(front(x+r*1.45,y+r*.55,z-.045),.03,4,shine)}
  else if(k===4){for(let j=0;j<4;j++){const a=1.2+j*1.5;star(front(x+r*1.45*cos(a),y+r*1.2*sin(a),z-.045),.02+.005*j,4,j%2?shine:sp)}}
  else if(k===5){bead(x+r*.45,y+r*.35,zf-.01,r*.34,r*.34,.006,sp);bead(x+r*.55,y+r*.4,zf-.016,r*.3,r*.3,.006,col);bead(x-r*1.3,y-r*.6,z-.04,.018,.018,.014,cream)}
  else if(k===6){band(.42,sp,.016);band(.05,cream,.01);band(-.32,sp2,.016);bead(x+r*1.25,y-r*.55,z-.04,.018,.018,.014,cream)}
  else if(k===7){star(front(x+r*1.5,y+r*.7,z-.045),.04,4,gold);star(front(x-r*1.4,y-r*.6,z-.045),.028,4,sp);dot(-.1,-.1,.026,sp2)}
  else if(k===8){for(let j=0;j<3;j++)bead(x+r*(1.3-j*.2)*cos(.4+j*2.2),y+r*(.8)*sin(.4+j*2.2),z-.04,.017,.017,.014,[cream,sp,sp2][j]);band(-.12,sp,.014)}
  else {hoop(p,r*1.8,r*.5,.024,.9);hoop(p,r*1.45,r*.42,.02,.9);dot(0,.1,.05,cream);dot(0,.1,.025,sp);bead(x-r*1.3,y+r*.7,z-.04,.016,.016,.014,cream)}
  star(front(x-.32*r,y+.66*r,z-.034),r*.27)
 }
 const left=32.38,right=37.5,m=(left+right)/2,L=right-left

 // Hangs everything painted above as one vertex-coloured mesh.
 function finish(){
  const geom=new T.BufferGeometry()
  geom.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geom.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  const mesh=new T.Mesh(geom,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
  mesh.position.y=floor
  mesh.name='Opal Atelier · cut silk, enamel pins and dress-up gallery'
  ctx.groups.jewelry2.add(mesh)
 }
 return {xyz,rgb,tau,cream,shine,gold,bronze,plum,berry,deepPlum,royal,emerald,rose,cyan,opal,paints,tri,quad,box,bead,rod,fan,strip,circle,base,drop,star,star8,stanchion,vial,ringBox,front,wall,hoop,RING_TILT,planet,left,right,m,L,floor,finish}
}
