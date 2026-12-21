// Art Room (#45) seat: art-parking. Called once from boh.mjs before ctx.finish(). Coordinates: x, height, north (plan metres).
// Steven's review, Vehicles 10-12: VEYR Scout #10 (round eyes, friendly bug-like mouth) and #11 (slanted eyelids, more mature)
// are two models from one maker. Both park in the guest lot (layout.json site.Motor, stalls G01-G30) as customer vehicles.
// Both ride on four hover pads (the "hovering wheel forms" of Studio #128). Same pad kit is the carry-over for Dirt Angel #133.
import * as T from 'three'
import {V,ctx,cos,sin} from './model.mjs'
const ink='#14121c',gun='#2c2b36',steel='#9aa3b8'
// Colourways: body, trim, eye/pad glow, seat. Spread in value so they separate in grayscale as well as colour.
export const WAYS={
 night:{body:'#4a4a58',trim:'#f0b848',glow:'#ffb040',seat:'#f08a2a'},   // the source art: gunmetal, amber, orange seats
 frost:{body:'#dfe6f5',trim:'#8aa0cf',glow:'#7fe3ff',seat:'#3b4a8c'},
 moss: {body:'#2d8a72',trim:'#d8f07a',glow:'#b6ff5a',seat:'#f4efc0'},
 berry:{body:'#c2306d',trim:'#ffd0e0',glow:'#ffb040',seat:'#2a2438'},
 sun:  {body:'#f5c94a',trim:'#7a3a2a',glow:'#ff6a55',seat:'#2fb3a8'},
 violet:{body:'#7a5cd0',trim:'#e6dcff',glow:'#52f0e0',seat:'#ffcf5a'},
 tide: {body:'#2aa6c9',trim:'#ffffff',glow:'#ffe27a',seat:'#ff7583'}
}
// A frame in the car's own metres: lx forward, lz to the left, y up. s scales the whole car to the stall.
function rig(cx,cz,a,s){
 const {put,beam}=ctx, c=cos(a), n=sin(a)
 const P=(lx,lz)=>[cx+(lx*c-lz*n)*s, cz+(lx*n+lz*c)*s]
 const qy=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),a)
 // Local euler (rx,ry,rz) is applied inside the car frame, then the car yaw. rz pitches, rx rolls (positive: up tilts to the car's right).
 const K=(kind,lx,y,lz,w,h,d,col,lit=false,rx=0,ry=0,rz=0)=>{
   const [x,z]=P(lx,lz)
   put(kind,x,y*s,z,w*s,h*s,d*s,col,qy.clone().multiply(new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz))),0,0,lit)
 }
 const M=(p,q,r,col,lit=false)=>{const [x1,z1]=P(p[0],p[2]),[x2,z2]=P(q[0],q[2]);beam([x1,p[1]*s,z1],[x2,q[1]*s,z2],r*s,col,lit)}
 const axis=Math.PI/2   // a post turned on its side runs along the car
 return {K,M,P,axis}
}
// The shared VEYR hover pad: a squat dark puck with a gold rim, a bowl hub and a glowing underside. Dirt Angel reuses this.
function hoverPad(f,lx,lz,w,y=.4){
 const {K}=f
 K('round',lx,y,lz,.42,.13,.42,'#22212b')
 K('post',lx,y+.01,lz,.45,.035,.45,w.trim)
 K('dome',lx,y+.05,lz,.25,.12,.25,gun)
 K('post',lx,y+.11,lz,.14,.02,.14,w.glow,true)
 K('post',lx,y-.12,lz,.33,.03,.33,w.glow,true)
 // The ground reads the hover: a soft shadow under the lift, a thin ring of light inside it.
 K('post',lx,.09,lz,.48,.012,.48,'#6a6e86')
 K('post',lx,.1,lz,.37,.012,.37,w.glow,true)
}
function eyeRound(f,lz,w){
 const {K,axis}=f
 K('round',1.42,.84,lz,.46,.38,.38,w.body)
 K('post',1.78,.84,lz,.34,.1,.34,w.glow,true,0,0,axis)
 K('post',1.8,.84,lz,.25,.1,.25,ink,false,0,0,axis)
 K('seed',1.87,.84,lz,.12,.12,.12,'#050409')
 K('seed',1.94,.9,lz-Math.sign(lz)*.07,.035,.035,.035,'#fff1c4',true)
}
// VEYR Scout #10: round eyes, a friendly smile of a bumper with two little tusks, two orange seats, nested roll hoops.
function scout10(f,w){
 const {K,M}=f
 for(const sx of [-1,1]){
   hoverPad(f,1.05,sx*.88,w);hoverPad(f,-1.1,sx*.94,w)
   M([.98,.52,sx*.86],[.75,.88,sx*.6],.06,gun);M([-1.1,.52,sx*.94],[-.85,.88,sx*.64],.06,gun)
   eyeRound(f,sx*.52,w)
   K('box',1.35,1.2,sx*.84,.74,.05,.4,w.body,false,0,sx*.35,sx*-.1)   // winglet over each eye
   K('box',1.37,1.17,sx*.84,.7,.025,.38,w.trim,false,0,sx*.35,sx*-.1)
   K('box',-1.74,1.0,sx*.58,.05,.1,.28,'#ff5a4a',true)              // tail lamps
 }
 K('box',-.15,.88,0,2.5,.46,1.5,w.body)                              // tub
 K('box',-1.18,1.0,0,.95,.28,1.5,gun)                                // cargo bed
 K('box',-1.22,1.16,0,.8,.06,1.3,w.trim)
 K('saw',.95,.98,0,1.35,.34,1.5,w.body,false,0,Math.PI)              // hood sloping to the nose
 K('box',.85,1.17,0,.62,.07,.4,w.trim);K('box',.85,1.2,0,.5,.05,.3,ink)  // scoop
 K('box',1.55,.7,0,.34,.52,.62,gun)                                  // nose between the eyes
 // the smile: a stepped bumper in trim colour curling up at both ends over a dark jaw, a tusk at each corner
 K('box',1.78,.55,0,.1,.3,1.08,ink)
 ;[.17,.1,.04,0,.04,.1,.17].forEach((h,i)=>K('box',1.84,.42+h,(i-3)*.15,.1,.1,.17,w.trim))
 for(const sx of [-1,1])K('box',1.87,.72,sx*.55,.08,.17,.07,'#fff1c4')
 for(const sx of [-1,1]){                                            // seats
   K('box',-.5,1.22,sx*.4,.55,.16,.5,w.seat);K('box',-.78,1.62,sx*.4,.14,.7,.5,w.seat,false,0,0,.12)
   K('box',-.82,2.02,sx*.4,.12,.2,.36,w.seat)
 }
 K('box',-.5,1.28,0,.4,.2,.18,gun)                                   // console
 for(const sx of [-1,1]){                                            // two nested hoops
   M([-.9,1.1,sx*.78],[-1.0,2.15,sx*.6],.05,steel);M([.2,1.1,sx*.8],[.12,1.9,sx*.62],.05,steel)
   M([.12,1.9,sx*.62],[-1.0,2.15,sx*.6],.045,steel)
   K('post',-.97,1.75,sx*.64,.065,.08,.065,w.trim)
 }
 M([-1.0,2.15,-.6],[-1.0,2.15,.6],.05,steel);M([.12,1.9,-.62],[.12,1.9,.62],.05,steel)
}
// VEYR Scout #11: slanted eyelids over crescent eyes, feathered side vanes, one bucket seat, a single tall hoop, no smile.
function scout11(f,w){
 const {K,M,axis}=f
 for(const sx of [-1,1]){
   hoverPad(f,1.1,sx*.9,w);hoverPad(f,-1.1,sx*.96,w)
   M([1.02,.52,sx*.88],[.78,.88,sx*.6],.06,gun);M([-1.1,.52,sx*.96],[-.85,.88,sx*.64],.06,gun)
   K('round',1.4,.84,sx*.52,.46,.38,.38,gun)
   K('post',1.77,.8,sx*.52,.34,.1,.34,w.glow,true,0,0,axis)
   K('post',1.79,.8,sx*.52,.24,.1,.24,ink,false,0,0,axis)
   K('seed',1.86,.8,sx*.52,.11,.11,.11,'#050409')
   // the eyelid: a body-colour plate slanting down toward the middle, a bright trim line under its edge
   K('box',1.85,1.12,sx*.5,.14,.1,.96,w.body,false,sx*.5)
   K('box',1.9,1.04,sx*.5,.05,.04,.9,w.trim,true,sx*.5)
   for(let i=0;i<3;i++)K('box',.55-i*.15,1.08+i*.1,sx*(1.0+i*.1),1.1-i*.18,.05,.34,i%2?gun:w.body,false,0,sx*(.5+i*.08))   // feathered vanes
   K('box',-1.74,1.0,sx*.58,.05,.1,.28,'#ff5a4a',true)
   K('box',-.5,1.1,sx*.9,1.4,.14,.16,gun);K('box',-.5,1.2,sx*.9,1.2,.03,.1,w.trim)   // side pods
 }
 K('box',-.15,.84,0,2.5,.42,1.5,gun)
 K('box',.3,1.02,0,1.8,.16,1.3,w.body)
 K('saw',1.05,.98,0,1.15,.3,1.2,w.body,false,0,Math.PI)
 K('box',1.55,.66,0,.3,.46,.46,ink)
 K('box',1.7,.56,0,.12,.14,.9,ink);K('box',1.76,.62,0,.04,.04,.94,w.trim,true)    // slot mouth
 K('box',1.2,1.3,0,.26,.07,1.3,gun);K('box',1.2,1.35,0,.2,.03,1.2,w.trim)        // brow bridge over the open nose
 K('box',-1.2,1.02,0,1.0,.26,1.46,w.body);K('box',-1.2,1.18,0,.86,.05,1.2,w.trim)
 // one centred bucket seat
 K('box',-.35,1.24,0,.62,.16,.62,'#23222b');K('box',-.66,1.66,0,.14,.82,.6,'#23222b',false,0,0,.1)
 K('box',-.67,1.4,0,.15,.1,.62,w.seat,false,0,0,.1);K('box',-.7,2.1,0,.12,.2,.4,'#23222b')
 // a single tall hoop
 for(const sx of [-1,1])M([-.82,1.1,sx*.82],[-.98,2.25,sx*.5],.055,steel)
 M([-.98,2.25,-.5],[-.98,2.25,.5],.055,steel)
 for(const sx of [-1,1])K('post',-.94,1.9,sx*.55,.075,.09,.075,w.trim)
}
// Painted wayfinding on the lot lane. Flat shapes lie on the ground; dir is radians in plan (0 east, pi/2 north).
const qx=new T.Quaternion().setFromEuler(new T.Euler(-Math.PI/2,0,0))
function flat(kind,x,top,z,w,len,c,dir=0,lit=false,t=.012){
 const q=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),dir-Math.PI/2).multiply(qx)
 ctx.put(kind,x,top-t/2,z,w,len,t,c,q,0,0,lit)
}
// Guest walk: a green strip along the north edge of the drive lane (z -22.9..-21.4) from the lane mouth towards the Walk at x -8,
// with a zebra mid-lot for the south row. Cars stay inside their stalls, so the strip, the zebra and the Walk are never blocked.
// The portal pier at x -11.7..-8.3 (model.mjs, z -23.3..-20.8) stands on the strip's line, and the rock bank starts at z -18.3. The strip
// therefore bends north-east at x -16 (45 degrees), crosses the empty 5 m stall G16 and runs through the 2.5 m gap between the pier and the
// rock at z -19.55, then meets the Walk at x -8. Every piece of the path is clear of the pier, the rock and the cars.
function guestWalk(){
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
 // Returning guests walk south down the Walk: the portal lintel (y 3.2..3.54, z -23.5..-20.5) carries the way back to the lot, facing north.
 // Facing south, the lot is on the reader's right.
 sign('Guest parking  ▶',-5.2,2.95,-20.45,3.2,.5,'#145a66',Math.PI,'#fff1c4')
 // One post at the bend names the way from both directions. The plates are beside the walk, not over it.
 const px=bendA-.6, pz=-24.7
 box(px,1.2,pz,.14,2.4,.14,'#434766')
 for(const [text,face] of [['Entrance  ·  follow the green walk',-1],['Guest parking  ·  follow the green walk',1]])
   sign(text,px+face*.09,2.0,pz,2.9,.52,'#145a66',face*Math.PI/2,'#fff1c4')
}
// Stall centres come from layout.json (D.stalls). The lot has two rows of 15 on a 3 m pitch either side of the drive lane z -29..-21.
export default function build(){
 const {D,sign}=ctx
 ctx.group('Site')
 // The generic guest cars in model.mjs skip every third stall (G01, G04 ... G28). G01 and G16, the 5 m stalls beside the Walk,
 // stay empty (shortest walk; they may be accessible bays). The other eight empty stalls take the VEYRs.
 const plan=[ // stall, model, colourway
  ['G04',11,'night'],['G07',10,'night'],['G10',11,'violet'],['G13',10,'moss'],
  ['G19',10,'berry'],['G22',11,'tide'],['G25',10,'sun'],['G28',11,'frost']
 ]
 plan.forEach(([k,model,way],i)=>{
   const [x,X,z,Z]=D.stalls[k], w=WAYS[way]
   const south=Z<-25                      // both rows park nose toward the lane, so the faces look across it
   const jitter=(((i*37)%11)-5)/5         // -1..1, fixed
   const yaw=(south?Math.PI/2:-Math.PI/2)+jitter*.03
   const f=rig((x+X)/2+jitter*.04,(z+Z)/2+(south?.15:-.15),yaw,1.05)
   ;(model===10?scout10:scout11)(f,w)
   // VEYR plate on the tail, facing straight back
   const [tx,tz]=f.P(model===10?-1.67:-1.71,0), back=yaw+Math.PI
   sign('VEYR',tx,.96*1.05,tz,.62,.14,'#1b1a24',Math.atan2(cos(back),-sin(back)),w.trim)
 })
 guestWalk()
}
