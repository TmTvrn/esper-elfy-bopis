// The two stencil kits on the ink counter: the Paintpuddle Studio tray with roller and logo wall, and the Wavy Stars clamshell.
import {tau as TAU,PI} from '../../core/math.mjs'
import {cos,sin} from '../../core/scene-context.mjs'
import {lean,slab,rectAt,frame,plate,decal,rrect,tint} from '../../props/shop-frame.mjs'
import wsLogo from '../../../assets/logos/wavystars-lid.png?inline'

// wavy five-lobed outline: tip radius R, valley 0.56 R (lobe at angle rot, theta from +lx toward +lz), minus a constant radial wall w for the inner edge
const wavy=(cx,cz,R,rot=0,w=0,n=40)=>Array.from({length:n},(_,i)=>{const th=i/n*TAU,r=R*(.78+.22*cos(5*(th-rot)))-w;return [cx+r*cos(th),cz+r*sin(th)]})
// a puffy blob for the case: lobe at +v, amplitude a
const lobed=(cx,cz,R,a,rot=0,n=35)=>Array.from({length:n},(_,i)=>{const th=i/n*TAU,r=R*(1-a+a*cos(5*(th-rot)));return [cx+r*cos(th),cz+r*sin(th)]})
// a bean (kidney) outline along an arc about (cx, cz): radius ra, angles a0..a1, half width hw, fat toward the start
function bean(cx,cz,ra,a0,a1,hw,grow=0,pad=0){
 const n=8,hwf=t=>(hw+grow)*(.82+.36*(1-t))*Math.pow(Math.sin(PI*t),.38), A=t=>a0-pad+(a1-a0+2*pad)*t, pts=[]
 const at=(t,r)=>[cx+r*cos(A(t)),cz+r*sin(A(t))]
 pts.push(at(0,ra));for(let i=1;i<n;i++)pts.push(at(i/n,ra+hwf(i/n)));pts.push(at(1,ra));for(let i=n-1;i>0;i--)pts.push(at(i/n,ra-hwf(i/n)))
 return pts
}
// ================================================================================================================
// PAINTPUDDLE STUDIO (#317 logo treatment, #319 scene pairing; pods remodelled to the B3 proof, Image pass #45). A cream five-seat pinwheel tray holds four
// clipped bean gel pods and one empty seat; the roller has a teal loop grip, a grooved drum and a refill bay holding the same bean. The wordmark is a decal.
// ================================================================================================================
export const PP={pink:'#f0338c',orange:'#ff7a1c',teal:'#16b5a8',blue:'#2547c6',yellow:'#f2d21c',purple:'#6b2fb0',ink:'#2d2070',cream:'#fbf1de',paper:'#fdefe3'}
export function ppWall(g,w,h){
 // cream canvas with the #319 paint swatches; the #317 wordmark is a decal on top (logos/paintpuddle-logo.png)
 g.fillStyle=PP.paper;g.fillRect(0,0,w,h)
 const blob=(cx,cy,rx,ry,col)=>{g.fillStyle=col;g.beginPath()
  for(let i=0;i<=28;i++){const a=i/28*PI*2,k=1+.12*Math.sin(i*2.7)+.07*Math.cos(i*5.1);g[i?'lineTo':'moveTo'](cx+rx*k*Math.cos(a),cy+ry*k*Math.sin(a))}
  g.fill()}
 blob(w*.92,h*.06,w*.2,h*.22,'#f2c21c')                  // yellow swatch, top right (#317/#319)
 blob(w*.05,h*.96,w*.2,h*.2,PP.pink)                     // pink swatch, bottom left
 blob(w*.93,h*.9,w*.09,h*.11,PP.teal)                    // teal splat, bottom right
}
// A bean outline shared by the five tray seats, the four gel pods and the roller's refill, so the refill fits the empty seat exactly.
const BEAN={ra:.18,a0:-.58,a1:.58,hw:.058}
const beanAt=(cx,cz,spoke,grow=0,pad=0)=>bean(cx,cz,BEAN.ra,spoke+BEAN.a0,spoke+BEAN.a1,BEAN.hw,grow,pad)
export function paintpuddle(base){
 // South-facing sample frame. Local +x is up the wedge and +z is west.
 const f=base, TOP=.82
 // ---- #317 / B3: cream five-seat pinwheel tray: four clipped gel pods and one empty seat, on a wedge so the cart eye sees into it ----
 const tx=.46, tz=1.22, CREAM='#f1e6d0', WELL='#d6c8a8', clip='#f4fbfb', WH=.375, WL=.68
 f.K('saw',tx,TOP,tz,WL,WH,.7,'#e0d2b4',0,0,0,false)
 // Beveled brass display rim along the wedge base and front lip
 f.B(tx-WL/2+.012,TOP+.014,tz,.024,.028,.716,'#d88c34')
 f.B(tx-WL/2+.002,TOP+.022,tz,.008,.012,.704,'#ffe28b',true)
 for(const sz of [-.356,.356])f.B(tx,TOP+.012,tz+sz,WL+.01,.024,.018,'#b56a2c')
 const spoke0=PI*1.25                                           // seat 0 (the empty one) points front-right (east), as in the proof
 const pods=[null,'#ff7a1c','#2547c6','#f2d21c','#f0338c']
 const tiltA=Math.atan(WH/WL), cT=cos(tiltA), sT=sin(tiltA)
 lean(f,tx-WL/2,TOP,tz,tiltA,()=>{
  slab(f,lobed(tx,tz,.345,.06,PI*.4),TOP,.045,CREAM,{bv:.014})
  pods.forEach((col,i)=>{
   const sp=spoke0+i*TAU/5
   slab(f,beanAt(tx,tz,sp,.012,.04),TOP+.045,.01,WELL,{bv:.004})                       // seat well
   if(col){
    slab(f,beanAt(tx,tz,sp),TOP+.055,.05,col,{bv:.02,lit:true})                                 // glossy gel pod
    slab(f,beanAt(tx,tz,sp,-.026,-.1),TOP+.103,.008,tint(col,.55),{bv:.003,lit:true})           // gloss streak
   }else{
    slab(f,beanAt(tx,tz,sp,.012,.04),TOP+.055,.012,'#f8f1e2',{bv:.004,holes:[beanAt(tx,tz,sp,.002,.02)]})   // raised lip round the empty socket
   }
   for(const [da,dr] of [[-.4,1],[.4,1],[0,-1]]){const a=sp+da, r=BEAN.ra+dr*(BEAN.hw+.002);slab(f,rectAt(tx+r*cos(a),tz+r*sin(a),.03,.016,a+PI/2),TOP+(col?.07:.06),.03,clip)}   // clear snap clips
  })
 })
 // Crisp glossy specular beads on the four leaning gel pods (instanced stone, 0 extra draw calls)
 const px0=tx-WL/2
 pods.forEach((col,i)=>{
  if(!col)return
  const sp=spoke0+i*TAU/5, dx=tx+BEAN.ra*cos(sp-.18)-px0, dz=BEAN.ra*sin(sp-.18), ly=.114
  f.K('stone',px0+dx*cT-ly*sT,TOP+dx*sT+ly*cT,tz+dz,.016,.009,.016,'#ffffff',0,0,0,true)
 })
 // ---- the roller: a teal loop grip, ribbed drum and a refill bay holding the same teal bean ----
 const dm=[.27,.63], hd=[.98,-.20]                                   // drum centre on the counter and the handle heading, in counter-local (lx, lz)
 const [rx,rz]=f.P(dm[0],dm[1])                                       // roller frame: its +lx runs along the handle, +lz across the drum
 const [hx,hz]=f.P(dm[0]+hd[0],dm[1]+hd[1])
 const r=frame(rx,f.y0+TOP*f.s,rz,Math.atan2(hz-rz,hx-rx),.77*f.s,f.grp)
 const TEAL='#17b8aa', TEAL2='#0f8e84', DRUM='#1ec9b9'
 r.K('post',0,.066,0,.058,.27,.058,TEAL2,PI/2,0,0,false)
 for(let k=-6;k<=6;k++) r.K('post',0,.066,k*.0205,.066,.0095,.066,k%2?DRUM:'#2ce0ce',PI/2,0,0,false)       // grooved drum with crisp alternating sheen
 for(const z of [-.14,.14]){
  r.K('post',0,.066,z,.034,.015,.034,'#ec9034',PI/2,0,0,false)
  r.K('post',0,.066,z*1.12,.015,.032,.015,'#ffe28b',PI/2,0,0,true)
 }
 for(const z of [-.158,.158]) r.R(.1,.085,z,.12,.052,.017,TEAL)                                 // cheek plates
 for(const z of [-.168,.168]) r.K('stone',.09,.086,z,.016,.016,.009,'#ffe28b',0,0,0,true)       // brass cheek pivot studs
 slab(r,rrect(.05,.41,-.152,.152,.04),.075,.072,TEAL,{bv:.02})                                  // body
 slab(r,rrect(.11,.37,-.12,.12,.03),.147,.012,TEAL2,{bv:.004})                                  // refill bay
 // refill pod: the same bean as the seat (bulging toward the handle), under a clear lip with four clips
 const bx=.24-BEAN.ra
 slab(r,bean(bx,0,BEAN.ra,BEAN.a0,BEAN.a1,BEAN.hw),.159,.05,'#27d0c0',{bv:.02,lit:true})
 slab(r,bean(bx,0,BEAN.ra,BEAN.a0,BEAN.a1,BEAN.hw,-.026,-.1),.207,.008,tint('#27d0c0',.55),{bv:.003,lit:true})
 r.K('stone',bx+BEAN.ra-.01,.216,-.018,.018,.009,.014,'#ffffff',0,0,0,true)
 slab(r,bean(bx,0,BEAN.ra,BEAN.a0,BEAN.a1,BEAN.hw,.012,.04),.159,.016,'#e6f6f4',{bv:.004,holes:[bean(bx,0,BEAN.ra,BEAN.a0,BEAN.a1,BEAN.hw,.002,.02)]})
 for(const [da,dr] of [[-.42,1],[.42,1],[-.42,-1],[.42,-1]]){const a=da, rr=BEAN.ra+dr*(BEAN.hw+.002);r.K('box',bx+rr*cos(a),.19,rr*sin(a),.03,.026,.016,clip,0,a+PI/2,0,false)}
 slab(r,[[.39,-.09],[.55,-.05],[.55,.05],[.39,.09]],.06,.06,TEAL,{bv:.018})                // neck
 r.B(.47,.118,0,.11,.014,.054,'#2ae3d2',true)                                              // tactile thumb grip pad
 r.path(Array.from({length:17},(_,i)=>{const a=i/16*TAU;return [.7+.16*cos(a),.04,.095*sin(a)]}),.032,TEAL)   // loop grip
 // paint trail: ten touching ridged strands swept out of the drum toward the front of the counter
 const tr=[[.25,.63],[.18,.65],[.14,.72],[.12,.81],[.12,.94]]
 for(let j=0;j<10;j++){
  const o=(j-4.5)*.0225, pts=tr.map(([x,z],i)=>{const k=tr[Math.min(i+1,tr.length-1)],q=tr[Math.max(i-1,0)],dx=k[0]-q[0],dz=k[1]-q[1],l=Math.hypot(dx,dz);return [x-dz/l*o,TOP+.012,z+dx/l*o]})
  f.path(pts,.0115,j%2?'#22dcc9':'#149f9c')
 }
 // Wet teal paint sheen beads along the leading curl of the swatch
 for(let j=0;j<5;j++)f.K('stone',.135+(j%2)*.018,TOP+.022,.69+j*.055,.011,.006,.018,'#8cfcf0',0,0,0,true)
}
// ================================================================================================================
// WAVY STARS stencil kit (#326 blockout, #328 gooey star detail; remodelled to the B2 proof, Image pass #45). "Wavy Stars" is the working lid name from the proof.
// ================================================================================================================
// Wavy Stars (B2, from #326/#328): a purple clamshell with its lid standing, three hollow wavy stencils that nest (pink in the case, yellow inside it,
// the orange middle one lifted out onto the paper) and the traced outline, sized to the orange stencil's inner edge. The lid logo is a decal.
// Nesting check (tip radius R, radial wall w, valley = 0.56 R): pink 0.27/0.045, orange 0.184/0.029, yellow 0.125/0.0195. Each outer valley sits at least
// 3 mm inside the next larger opening's valley, so pink > orange > yellow stack concentrically and the orange fits the gap in the case.
const NEST={pink:[.27,.045],orange:[.184,.029],yellow:[.125,.0195]}
function nestRing(f,cx,cz,[R,w],yb,t,col,rot,lit=true){slab(f,wavy(cx,cz,R,rot),yb,t,col,{bv:.009,lit,holes:[wavy(cx,cz,R,rot,w)]})}
export function scribblepop(f){
 const TOP=.82, cx=.46, cz=0
 // open case on a wedge: floor and a raised rim, both the same puffy five-lobed outline, then the nested stencils
 const WH=.42, WL=.64
 f.K('saw',cx,TOP,cz,WL,WH,.66,'#2a1260',0,0,0,false)
 f.B(cx-WL/2+.01,TOP+.012,cz,.02,.024,.675,'#5e2da6')
 f.B(cx-WL/2+.001,TOP+.018,cz,.007,.01,.66,'#ec9034',true)
 lean(f,cx-WL/2,TOP,cz,Math.atan(WH/WL),()=>{
  slab(f,lobed(cx,cz,.31,.1,0),TOP,.03,'#3a1472',{bv:.006})
  slab(f,lobed(cx,cz,.31,.1,0),TOP+.03,.045,'#8a4be0',{bv:.01,holes:[lobed(cx,cz,.285,.1,0)]})
  // the empty slot where the orange stencil lives, a faint purple ghost of its outline
  slab(f,wavy(cx,cz,NEST.orange[0],0),TOP+.03,.004,'#6a35b4',{holes:[wavy(cx,cz,NEST.orange[0],0,NEST.orange[1])]})
  nestRing(f,cx,cz,NEST.pink,TOP+.03,.042,'#f12c91',0)
  nestRing(f,cx,cz,NEST.yellow,TOP+.03,.042,'#ffd91a',0)
 })
 // Side hinge with brass pin and front snap clasp. Both halves open towards the guest, like the B2 clamshell.
 const [hx,hz]=f.P(.38,.62), lid=frame(hx,f.y0,hz,PI*.36,f.s,f.grp)
 for(const dx of [-.12,.12])f.B(.4+dx,TOP+.23+dx*.65,.318,.09,.055,.105,'#b595de',false,.57)
 f.L([.23,TOP+.15,.318],[.57,TOP+.37,.318],.014,'#ec9034',true)
 f.B(cx-.29,TOP+.055,-.01,.036,.042,.085,'#ec9034',true,.52)
 const lf=0, LB=blob0(.3,.07), yb=TOP+.303
 plate(lid,lf,yb,0,LB,.03,'#3a1472',{bv:.006})
 plate(lid,lf-.02,yb,0,LB,.02,'#8a4be0',{bv:.008,holes:[blob0(.272,.07)]})
 decal(lid,wsLogo,256/164,lf-.0225,yb+.07,0,.435)
 for(const [r,c] of [[.075,'#9fd8ff'],[.06,'#f7a8ff'],[.045,'#fff59a'],[.03,'#a8ffd0']])lid.D(-.021-(.075-r)*.03,yb-.15,0,r,.006,c,true)
 for(const [dz,dy] of [[-.022,.025],[.028,-.018]])lid.K('stone',-.032,yb-.15+dy,dz,.011,.011,.006,'#ffffff',0,0,0,true)
 for(const [dz,dy,c] of [[-.2,-.04,'#ff4fa3'],[.19,-.1,'#3de0c8'],[.14,.2,'#ffd91a'],[-.17,.19,'#ff7a1c']])lid.D(-.028,yb+dy,dz,.015,.005,c,true)
 // paper with the orange stencil lifted out, its traced inner edge, and a chunky coral tracing stylus resting beside it
 const px=.44, pz=-.59, pr=.05
 f.K('box',px,TOP+.003,pz,.79,.006,.47,'#b9a07a',0,pr,0,false)
 f.K('box',px,TOP+.007,pz,.76,.006,.44,'#fffaf0',0,pr,0,false)
 const rot=(x,z)=>{const dx=x-px,dz=z-pz;return [px+dx*cos(pr)-dz*sin(pr),pz+dx*sin(pr)+dz*cos(pr)]}
 const [ox,oz]=rot(px+.19,pz+.0), [tx,tz]=rot(px-.2,pz)
 nestRing(f,ox,oz,NEST.orange,TOP+.011,.042,'#ff7a1c',pr)
 const tr=wavy(tx,tz,NEST.orange[0],pr,NEST.orange[1],40)                 // exactly the orange stencil's inner edge
 f.path([...tr,tr[0]].map(([x,z])=>[x,TOP+.014,z]),.0045,'#ff7a1c',false,false)
 // Chunky coral-and-gold tracing crayon parked along the paper edge
 const [sx0,sz0]=rot(px-.32,pz+.15), [sx1,sz1]=rot(px-.06,pz+.19)
 f.L([sx0,TOP+.024,sz0],[sx1,TOP+.024,sz1],.019,'#ff6a1c',false)
 f.L([sx0,TOP+.024,sz0],[sx0+(sx1-sx0)*.22,TOP+.024,sz0+(sz1-sz0)*.22],.021,'#ec9034',true)
 f.K('spire',sx1+(sx1-sx0)*.09,TOP+.024,sz1+(sz1-sz0)*.09,.018,.048,.018,'#ff3e24',0,0,-PI/2+.16,true)
 // #328 gooey layered sample between the swatch and the lid.
 for(const [i,col] of ['#6a2fbf','#ff8a7a','#ff9a1f','#e6f03a','#15101c'].entries()){
  slab(f,wavy(.17,1.08,.132-i*.023,.22*i,0,20),TOP+i*.031,.031,col,{lit:true})
 }
}
const blob0=(R,a)=>lobed(0,0,R,a,PI/2).map(([x,y])=>[-x,y])
