// The guest lot court: bay markings, commuter parking, verge planting and the guest walk.
import {inlay,rig,bronze,gold,cream,tau,shift,sides} from './guest-car-models.mjs'
import {cos,sin,ctx} from '../core/scene-context.mjs'
import * as T from 'three'
import {BAY} from './guest-lot-plan.mjs'

// Violet slate, countersunk docking studs, paired guide lamps, curb planters and flush bay seams.
// Colour-coded bay markings: a lit dash line down both stall edges and a lane-end plaque with the stall number.
// Painted flat on the slate; nothing rises above 0.1 m, so lanes, crossing and walks stay clear.
export function bayMarks(f,key,x,X,z,Z,south){
 const {face,tri,line}=f, w=BAY[key]||{body:'#575a8c',trim:'#ffc75a',glow:'#ffefb8'}
 const d=south?-1:1, e=south?Z:z
 for(const u of [x+.2,X-.2])for(let t=.95;t<5.2;t+=.85){
   const a=e+d*t,b=e+d*(t+.5)
   face([u-.045,.068,a],[u+.045,.068,a],[u+.045,.068,b],[u-.045,.068,b],w.glow,w.trim)
 }
 const cx=(x+X)/2, r=1.12, q=(u,v)=>[cx+(south?-u:u),.071,e+d*(.12+v)]
 // Octagonal plaque, trim border, deep indigo field.
 const oct=[[-r,.14],[-r+.14,0],[r-.14,0],[r,.14],[r,.66],[r-.14,.8],[-r+.14,.8],[-r,.66]]
 for(let i=1;i<oct.length-1;i++)tri(q(...oct[0]),q(...oct[i]),q(...oct[i+1]),'#1f1740','#2b2150','#241a48')
 line(oct.concat([oct[0]]).map(([u,v])=>q(u,v)),.022,w.trim,4)
 const num=key.length*9-3, size=.074
 inlay(f,key,(u,v)=>{const P=q(u-num*size/2,.62-v);P[1]=.095;return P},size,w.glow,0)
}
export function parkingCourt(art,D){
 const f=rig(art,0,0),{face,turn,tri,line,hull}=f
 for(const [key,[x,X,z,Z]] of Object.entries(D.stalls)){
   if(!key.startsWith('G')||key==='G01'||key==='G16'||key==='G08')continue   // G08 carries the path to the lawn (park/paths.mjs)
   const south=Z<-25,hero=key==='G07'
   const n=hero?6:3
   // Recessed dark indigo seam border beneath each violet-slate bay pad.
   face([x,.057,z],[X,.057,z],[X,.057,Z],[x,.057,Z],'#33284d','#3f325c')
   for(let j=0;j<n;j++){
     const v=z+.095+(Z-z-.19)*j/n,V=z+.095+(Z-z-.19)*(j+1)/n
     face([x+.085,.061,v+.015],[X-.085,.061,v+.015],[X-.085,.061,V-.015],[x+.085,.061,V-.015],
       j%2?'#675e8c':'#6e6794',j%2?'#766b96':'#5c5882')
   }
   const edge=south?Z-.236:z+.236
   for(const u of [x+.21,X-.21])turn([u,.065,edge],[[0,.118,'#2c1836'],[.028,.078,bronze],[.045,.058,gold],[.048,0,'#fff6cc']],7)
   // Mid-bay bronze docking stud along the stall seam (visible along G06/G07/G08 edges).
   if(south){
     turn([x+.03,.065,Z-2.55],[[0,.105,'#2c1836'],[.025,.068,bronze],[.04,.05,gold],[.042,0,cream]],6)
     // Low chamfered plum-and-gold wheel-chock curb planter along the back edge of the south stalls.
     hull([[.04,(x+X)/2,1.22,.19,'#2e1e42',z-.16],[.18,(x+X)/2,1.16,.15,'#574372',z-.16],[.22,(x+X)/2,1.08,.11,'#8a70a6',z-.16]],.22)
     face([x+.45,.224,z-.19],[X-.45,.224,z-.19],[X-.45,.224,z-.13],[x+.45,.224,z-.13],gold,cream)
   }
   bayMarks(f,key,x,X,z,Z,south)
   const v=south?Z-.151:z+.151
   face([x+.384,.065,v-.02],[X-.384,.065,v-.02],[X-.384,.065,v+.02],[x+.384,.065,v+.02],'#2ec9cc','#9affea')
   if(hero){
     // Three sculpted 4-petal coral blossom clusters fallen between G06's golden prow and G07's hover glow.
     for(const [bx,bz,rot,sc] of [[-31.16,-31.22,.4,1],[-31.04,-30.82,1.1,.92],[-31.28,-30.46,.8,1.08]]){
       for(let p=0;p<4;p++){
         const a=rot+p*tau/4, q=[bx,.076,bz]
         const tip=shift(q,.13*sc*cos(a),.022,.13*sc*sin(a))
         const l=shift(q,.065*sc*cos(a-.42),.015,.065*sc*sin(a-.42))
         const r=shift(q,.065*sc*cos(a+.42),.015,.065*sc*sin(a+.42))
         tri(q,l,tip,'#a32d4c','#ff6854','#ffb48a')
         tri(q,tip,r,'#b83858','#ff9d74','#ff5c52')
       }
     }
   }
 }
 // Continuous luminous mint-aqua curb light strip along the south stall lane edge.
 face([-58,.063,-28.99],[-26,.063,-28.99],[-26,.063,-28.93],[-58,.063,-28.93],'#24bfc4','#94ffea')
 // Deep plum crossing bed beneath the seven zebra stripes + crisp bevel highlights and teal borders.
 face([-36.83,.019,-29],[-30.164,.019,-29],[-30.164,.019,-22.9],[-36.83,.019,-22.9],'#2b1d3d','#4a3864')
 for(let i=0;i<7;i++){
   const bx=-36+i*.9-.45
   face([bx+.03,.035,-28.88],[bx+.47,.035,-28.88],[bx+.47,.035,-23.02],[bx+.03,.035,-23.02],'#fff7d8','#ffe4a6')
 }
 for(const z of [-28.964,-22.94])face([-36.83,.028,z-.032],[-30.164,.028,z-.032],[-30.164,.028,z+.032],[-36.83,.028,z+.032],'#28bcc2','#9effea')
}
// The verge is south of the motor court, clear of the road and below the curving railway.
export function verge(art,D){
 const f=rig(art,0,0), {rod,jewel,tri,turn,line,face,hull}=f
 // The planting of the verge is in park/carpark.mjs.
 // Passing jewel-roof alpine express gliding along the upper-left monorail stretch.
 // expressTrain(art,D): the line now carries the moving trains of park/moves.mjs
 // Support shoes, glowing mint rail collars, forked brass piers and distant golden pinnacle lamps.
 for(let i=2670;i<=2940;i+=15){
   const [x,z,y]=D.track[i], [a,b]=D.track[i-3], [c,d]=D.track[i+3]
   const p=[x,y-.986,z]
   line([[a,y-1,b],p,[c,y-1,d]],.068,bronze,5)
   // Luminous mint-aqua collar ring wrapping the elevated rail beam.
   turn([x,y-.58,z],[[0,.52,'#198e8c'],[.12,.56,'#7cffe8'],[.24,.52,'#26b8b0']],8,1,.12)
   if(i%45!==0)continue
   const bottom=[x,-.16,z],fork=[x,y-3.312,z]
   rod(bottom,fork,.70,'#6e4760',.375,6)
   rod(shift(fork,0,-.26,0),fork,.48,gold,.485,6)
   for(const t of sides){
     const [u,v,h]=D.track[i+t*7]
     rod(fork,[u,h-.973,v],.31,'#b8654b',.174,5)
     rod([u,h-1.25,v],[u,h-.94,v],.24,gold,.24,5)
   }
   // Slender golden approach lantern finials crowning the far right piers.
   if(i>=2880){
     rod([x,y-.1,z],[x,y+1.85,z],.08,bronze,.05,5)
     jewel([x,y+2.05,z],.22,.42,.22,'#ffaa22','#fff8c8',6)
   }
 }
 // Winged plum-and-gold ENTRANCE directional sign frame & post at the far right end of the south row.
 const sx=-58.55, sz=-33.6
 rod([sx,0,sz],[sx,4.45,sz],.12,'#503454',.09,6)
 jewel([sx,4.62,sz],.14,.26,.14,gold,cream,6)
 // Chamfered golden double-wing marquee frame surrounding the sign plate.
 hull([[3.68,sx,.12,1.42,gold,sz],[4.36,sx,.12,1.42,cream,sz]],.35)
 tri([sx,3.72,sz-1.35],[sx,4.34,sz-1.35],[sx,4.16,sz-1.88],gold,cream,'#ff9d26')
 tri([sx,3.72,sz+1.35],[sx,4.34,sz+1.35],[sx,4.16,sz+1.88],gold,cream,'#ff9d26')
 // The islands and the ridge beyond the car park are in park/hills.mjs.
}
// Painted wayfinding on the lot lane. Flat shapes lie on the ground; dir is radians in plan (0 east, pi/2 north).
export const qx=new T.Quaternion().setFromEuler(new T.Euler(-Math.PI/2,0,0))
export function flat(kind,x,top,z,w,len,c,dir=0,lit=false,t=.012){
 const q=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),dir-Math.PI/2).multiply(qx)
 ctx.put(kind,x,top-t/2,z,w,len,t,c,q,0,0,lit)
}
// Guest walk: a green strip along the north edge of the drive lane (z -22.9..-21.4) from the lane mouth towards the Walk at x -8,
// with a zebra mid-lot for the south row. Cars stay inside their stalls, so the strip, the zebra and the Walk are never blocked.
// The portal pier at x -11.7..-8.3 (model.mjs, z -22.4..-21.6) stands on the strip's line, and the rock bank starts at z -18.3. The strip
// therefore bends north-east at x -16 (45 degrees), crosses the empty 5 m stall G16 and runs through the 2.5 m gap between the pier and the
// rock at z -19.55, then meets the Walk at x -8. Every piece of the path is clear of the pier, the rock and the cars.
export function guestWalk(){
 const {pad,box,beam,sign}=ctx, [mx0,mx1,mz0,mz1]=ctx.D.site.Motor, lz=ctx.D.site.Road
 const y0=-22.9, w=1.5, x0=mx0+1.2
 const bendA=-16, bendC=-13.4, zA=y0+w/2, zC=-19.55, green='#3da476', cream='#fff1c4'
 const rise=zC-zA, run=bendC-bendA, len=Math.hypot(run,rise), dir=Math.atan2(rise,run)
 // west run, the 45 degree link and the short east run: slightly overlapped so there is no notch at the outside corners
 pad([x0,y0,bendA+.7-x0,w],0,.03,green)
 pad([x0,y0,bendA-x0,.1],.03,.012,cream);pad([x0,y0+w-.1,bendA-x0,.1],.03,.012,cream)
 flat('box',(bendA+bendC)/2,.034,(zA+zC)/2,w,len+1.1,green,dir)
 for(const s of [-1,1])flat('box',(bendA+bendC)/2-s*Math.sin(dir)*(w/2-.05),.04,(zA+zC)/2+s*Math.cos(dir)*(w/2-.05),.1,len,cream,dir)
 pad([bendC-.7,zC-w/2,mx1-bendC+.7,w],0,.03,green)
 pad([bendC,zC-w/2,mx1-bendC,.1],.03,.012,cream);pad([bendC,zC+w/2-.1,mx1-bendC,.1],.03,.012,cream)
 for(let x=x0+3;x<bendA-1;x+=6)flat('tri',x,.05,zA,.7,.95,cream,0)
 flat('tri',(bendA+bendC)/2,.05,(zA+zC)/2,.7,.95,cream,dir)
 flat('tri',-10.6,.05,zC,.7,.95,cream,0)
 // zebra across the lane, centre of the lot
 for(let i=0;i<7;i++)pad([-36-.0+i*.9-.45,-29,.5,6.1],0,.032,'#fff1c4')
 // lane-mouth gantry (below the rail, y 6.6): posts either side, one banner each way
 // Put both feet on the verge, outside the end stalls G15 and G30.
 const gx=mx0-.55, centre=(lz[2]+lz[3])/2
 const jade='#24b89f', honey='#ffc75a', plum='#343253'
 // Flush pairs of luminous studs mark the two edges of the crossing.
 for(const x of [-36.69,-30.31])for(let i=0;i<7;i++){
   flat('box',x,.039,-28.55+.86*i,.42,.18,honey,0,true)
 }
 // A flight crest above the barrier borrows the twin fins and lit pads of the VEYRs.
 // Its highest point is 4.94 m. The rail here is above 6.53 m.
 for(const s of [-1,1]){
   const foot=centre+s*4.5
   for(const [y,h,r,col] of [[.49,.92,.26,plum],[1,.1,.27,honey],[2.23,2.34,.175,jade],[3.58,.67,.32,plum]]){
     ctx.put('post',gx,y,foot,r,h,r,col,0,0,0,col===honey)
   }
   beam([gx,3.78,foot],[gx,4.25,centre+s*3.6],.115,plum)
   beam([gx,4.25,centre+s*3.6],[gx,3.87,centre+s*.36],.115,plum)
   for(let i=0;i<3;i++){
     const z=centre+s*(.68+i*.68)
     ctx.put('stone',gx,4.18-i*.032,z,.18,.18,.91,i===1?honey:jade,-s*.29,0,0,true)
   }
   for(let i=0;i<3;i++)box(gx,1.34+i*.28,foot,.44,.075,.375,honey,0,0,0,true)
 }
 ctx.put('round',gx,4.29,centre,.28,.65,.65,plum)
 ctx.put('band',gx,4.29,centre,.54,.54,1.7,honey,0,Math.PI/2,0,true)
 for(const s of [-1,1]){
   ctx.put('stone',gx+s*.27,4.29,centre,.11,.4,.21,jade,0,0,0,true)
   ctx.put('round',gx+s*.38,4.29,centre,.045,.095,.095,'#fff1c4',0,0,0,true)
 }
 for(const z of [lz[2]-.5,lz[3]+.5])pad([gx-.35,z-.35,.7,.7],0,.04,honey)
 box(gx,3.55,(lz[2]+lz[3])/2,.3,.5,lz[3]-lz[2]+1.4,'#434766')
 sign('Guest parking  ·  hover bays',gx-.2,3.55,(lz[2]+lz[3])/2,7.4,.5,'#145a66',-Math.PI/2,'#fff1c4')
 // Read from the lot, facing west, the entrance is behind the reader: an arrow would point north.
 sign('Guest entrance is behind you  ·  green walk east',gx+.2,3.55,(lz[2]+lz[3])/2,7.4,.5,'#145a66',Math.PI/2,'#fff1c4')
 // Winged ENTRANCE arrow blade at the west verge end of the south row, facing back down the bays.
 sign('ENTRANCE  →',gx+.14,4.02,-33.6,2.45,.52,'#144c5e',Math.PI/2,'#ffefbe')
 // Returning guests walk south down the Walk: the plate under the left bough (park/line.mjs) carries the way back to the lot, facing north.
 // Facing south, the lot is on the reader's right.
 sign('Guest parking  ▶',-5.7,3.62,-21.95,2.5,.44,'#145a66',Math.PI,'#fff1c4')
 // One post at the bend names the way from both directions. The plates are beside the walk, not over it.
 const px=bendA-.6, pz=-24.7
 box(px,1.2,pz,.14,2.4,.14,'#434766')
 for(const [text,face] of [['Entrance  ·  follow the green walk',-1],['Guest parking  ·  follow the green walk',1]])
   sign(text,px+face*.09,2.0,pz,2.9,.52,'#145a66',face*Math.PI/2,'#fff1c4')
}
