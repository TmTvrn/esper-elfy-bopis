// Art Room (#45) seat: art-midway. Called once from boh.mjs before ctx.finish(). Coordinates: x, height, north (plan metres).
// MIDWAY (SHOW, level 1, room b [26, 24, 14, 11]: x 26..40, z 24..35, floor finish y 6.085, ceiling y 11.3). Group midway1, night lamps in night1.
// A lively park moment built from three things the brief asks for (theme-park-visual-design.md, "The midway"):
//   1. THE CLOCKWORK QUINTET, a mechanical band of five original brass-and-enamel automatons on a carousel-skirted bandstand against the north screen wall,
//      "playing" the park's own sound-garden instruments (applied/sound2.md) as oversized props: Pulse Garden tree, Taffy Circuit pod, a spiral Echo Mix shell
//      on a yoke, RIFT stone drums and a bandleader on a gear plate. Backdrop of brass gears, a lit MIDWAY header and a west-facing MIDWAY blade sign.
//   2. THREE ORIGINAL GAME CABINETS (Spore Sprint, Gloop Drop, Moon Marbles) with lit marquees and a lit screen each, on a confetti carpet against the east glass.
//   3. JINGLEBOP, a clearly costumed greeter (visible seams, a zip, a mesh smile, a staff badge) in a lit "meet here" ring with a stanchion cordon and an escort
//      ("wrangler") beside it, and a staff-only door on the north wall for the backstage entry.
// Bunting strings and a lit festoon hang from the ceiling; the night lamps pick out the stage, the cabinets and the ring.
// Aisles: lift lobby x 26..27.6 (1.6 m), the bandstand is x 27.6..35.2 / z 31.1..34.9, the host cordon x 29.05..31.75 / z 25.55..28.25,
// the cabinets stand x 38.7..39.95 / z 25.2..28.8. The through route to Cast Parade and ST-NE (x 35.5..40, z 29..35) is never built on; the east lane is 3.5 m wide.
// Details: coordination/art-room/applied/midway.md.
import {bandApron} from '../../style/land-paintings.mjs'
import * as T from 'three'
import {V,ctx,cos,sin} from '../../core/scene-context.mjs'
import {turnY,turnZ,turnX} from '../../core/quaternions.mjs'
import {randomAt} from '../../core/random.mjs'
import {mixPoints,addScaled,cross} from '../../core/points.mjs'
import {aroundCircle} from '../../core/lists.mjs'
const PI=Math.PI, tau=PI*2



export default function build(){
 const {put,group,tube,beam}=ctx
 // A face frame: origin plan (cx,cz) at floor height fy, outward normal at heading th (0 = east, anticlockwise to north).
 // Local u runs left-to-right as seen from outside, h is height above fy, v is out of the face (toward the shopper).
 function frame(cx,fy,cz,th){
  const ry=th+PI/2,tx=-sin(th),tz=cos(th),nx=cos(th),nz=sin(th)
  const at=(u,h,v)=>[cx+u*tx+v*nx,fy+h,cz+u*tz+v*nz]
  const part=(k,u,h,v,w,hh,d,c,roll=0,tilt=0,lit=false)=>{
   const [X,Y,Z]=at(u,h,v)
   if(!roll&&!tilt)put(k,X,Y,Z,w,hh,d,c,0,ry,0,lit)
   else put(k,X,Y,Z,w,hh,d,c,turnY(ry).multiply(turnZ(roll)).multiply(turnX(tilt)),0,0,lit)
  }
  // A plane tilted about the u axis at (u0,h0,v0). Plane coords: a along u, b up the slope, c out of the surface. tilt < 0 leans the top away.
  function plane(u0,h0,v0,tilt){
   const cs=cos(tilt),sn=sin(tilt)
   const P=(a,b,c)=>at(u0+a,h0+b*cs-c*sn,v0+b*sn+c*cs)
   const p=(k,a,b,c,w,hh,d,col,roll=0,lit=false,pre=0)=>{
    const [X,Y,Z]=P(a,b,c)
    const q=turnY(ry).multiply(turnX(tilt)).multiply(turnZ(roll))
    if(pre)q.multiply(turnX(pre))
    put(k,X,Y,Z,w,hh,d,col,q,0,0,lit)
   }
   return {P,p}
  }
  return {at,part,plane,ry}
 }

 const G=group('midway1')
 const FL=6.085
 
 const LIME='#b6ff1f',AMETH='#b050ff',COB='#2a6bff',TAN='#ff8a1f',PINK='#ff5fb8',YEL='#ffd43a',AQUA='#47e4ff',VIO='#b88aff',CORAL='#ff6a52',TURQ='#2fd8c8'
 const BRASS='#d4a444',BRASS2='#9c6a2a',COPPER='#c9703c',PLUM='#2e1747',PLUM2='#512a78',TEAL='#16a79a',CREAM='#f6ead0'

 // Flat painted planes (canvas texture, cached by key). The mesh takes a quaternion so it can sit on a tilted face.
 const mats=new Map()
 function plateQ(X,Y,Z,w,h,q,key,paint){
  if(!mats.has(key)){
   const cw=512,ch=Math.max(64,Math.round(512*h/w))
   const cv=document.createElement('canvas');cv.width=cw;cv.height=ch
   paint(cv.getContext('2d'),cw,ch)
   const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
   mats.set(key,new T.MeshBasicMaterial({map:t,side:T.DoubleSide,transparent:true,alphaTest:.04}))
  }
  const m=new T.Mesh(new T.PlaneGeometry(w,h),mats.get(key));m.position.copy(V(X,Y,Z));m.quaternion.copy(q);G.add(m)
 }
 // A plate on a frame face: (u,h,v) centre, tilt as in plane().
 const facePlate=(f,u,h,v,w,hh,key,paint,tilt=0)=>plateQ(...f.at(u,h,v),w,hh,turnY(f.ry).multiply(turnX(tilt)),key,paint)
 // Lit marquee lettering on a dark ground with a gold rule.
 const marquee=(str,bg,ink,rule,font=900)=>(a,cw,ch)=>{
  a.fillStyle=bg;a.fillRect(0,0,cw,ch)
  a.strokeStyle=rule;a.lineWidth=Math.max(4,ch*.05);a.strokeRect(ch*.07,ch*.07,cw-ch*.14,ch*.86)
  a.font=`${font} ${Math.round(ch*.58)}px sans-serif`;a.textAlign='center';a.textBaseline='middle'
  a.fillStyle='rgba(0,0,0,.45)';a.fillText(str,cw/2+4,ch/2+7,cw*.88)
  a.fillStyle=ink;a.fillText(str,cw/2,ch/2+2,cw*.88)
 }
 // Row of lit bulbs along a straight line in plan (x,y,z to x,y,z), n bulbs, alternating colours.
 const bulbs=(a,b,n,cols,r=.04)=>{for(let i=0;i<n;i++){const t=n>1?i/(n-1):.5;put('seed',a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t,r,r,r,cols[i%cols.length],0,0,0,true)}}
 // =====================================================================================================
 // FLOOR: a warm confetti carpet in front of the cabinets, a dark star ring under the band, kept thin so it never tags a cart.
 // =====================================================================================================
 put('box',38.0,FL+.006,27.0,3.9,.012,4.4,'#2b1c55')
 for(let i=0;i<46;i++){
  const x=36.15+randomAt(i)*3.6,z=24.9+randomAt(i+90)*4.2,c=[CORAL,YEL,AQUA,PINK,LIME,VIO][i%6]
  put('box',x,FL+.014,z,.1+.08*randomAt(i+3),.006,.1+.08*randomAt(i+7),c,0,randomAt(i+5)*3,0)
 }
 put('box',38.0,FL+.016,24.92,3.9,.012,.06,YEL,0,0,0,true)
 put('box',38.0,FL+.016,29.08,3.9,.012,.06,YEL,0,0,0,true)

 // =====================================================================================================
 // THE CLOCKWORK QUINTET: bandstand on the north screen wall (z 34.9), facing south into the plaza.
 // Stage x 27.6..35.2, z 31.1..34.88, top y 6.485 (0.4 m). Frame fS: origin on the wall at x 31.4, u runs east, v runs south (toward the audience).
 // =====================================================================================================
 const ST=.4
 const fS=frame(31.4,FL+ST,34.88,-PI/2)
 
 const ppl=(f,pl,tilt,a,b,c,w,h,key,paint)=>plateQ(...pl.P(a,b,c),w,h,turnY(f.ry).multiply(turnX(tilt)),key,paint)
 {
  // The music box uses two batches. Facets are coloured at the corners, including
  // amber reflections from below, cool rims, and the dark side of the brass.
  const gold='#ffb037',sun='#ffed99',ink='#21142f',bronze='#9a4426',ox='#54233a',rose='#fb294f',white='#fff5dc'
  const berry='#a81449',jade='#167a82',mint='#8bfff0',navy='#212053',violet='#7b35cd',lemon='#fffc57'
  const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],sides=[-1,1]
  
  const unit=a=>a.map(x=>x/Math.hypot(...a))
  
  
  const colours=new Map()
  const color=c=>{
   if(typeof c!=='string')return c
   if(!colours.has(c))colours.set(c,new T.Color(c))
   return colours.get(c)
  }
  const tint=(c,k)=>color(c).clone().multiplyScalar(k)
  const mix=(c,b,t)=>color(c).clone().lerp(color(b),t)
  const solid={xyz:[],rgb:[],ix:[]},glow={xyz:[],rgb:[],ix:[]}
  function face(pts,cols,b=solid){
   const base=b.xyz.length/3
   pts.forEach((p,i)=>{
    b.xyz.push(...p)
    const c=color(cols[i]??cols[0])
    b.rgb.push(...[c.r,c.g,c.b].map(v=>Math.min(255,Math.round(v*255))))
    if(i>=2)b.ix.push(base,base+i-1,base+i)
   })
  }
  const quad=(a,b,c,d,l,h=l)=>face([a,b,c,d],[l,l,h,h])
  const tri=(a,b,c,l,h=l)=>face([a,b,c],[l,l,h])
  const plane=(p,u=X,v=Y,w=Z)=>(x,y,z=0)=>addScaled(addScaled(addScaled(p,u,x),v,y),w,z)
  const basis=dir=>{
   const w=unit(dir),u=unit(cross(Math.abs(w[1])>.95?Z:Y,w)),v=cross(w,u)
   return [u,v,w]
  }
  // Lathed enamel, joint pins, tapered tubing and bezels. Rings can share
  // the same axial height, to form a horizontal lip or a recessed seat.
  function spin(p,dir,profile,n=10,caps=true){
   const [u,v,w]=basis(dir),P=plane(p,u,v,w)
   let last,prev
   for(const [z,r,c] of profile){
    const ring=aroundCircle(n,a=>P(r*cos(a),r*sin(a),z))
    if(last)ring.forEach((pt,i)=>{
     const j=(i+1)%n,a=tau*(i+.5)/n,k=.74+.27*cos(a*2+.7)+.12*sin(a*3)
     const shade=C=>C===gold?mix(tint(C,k),sun,Math.max(0,cos(a*3+.5))**8*.69):tint(C,k)
     quad(last[i],last[j],ring[j],pt,shade(prev),shade(c))
    })
    else if(caps)face(ring,[tint(c,.53)])
    last=ring;prev=c
   }
   if(caps)face(last,[prev])
  }
  function bar(a,b,r,c=gold,R=r,h=c,n=6,caps=false){
   const d=addScaled(b,a,-1)
   spin(a,d,[[0,r,c],[Math.hypot(...d),R,h]],n,caps)
  }
  const path=(pts,r,c,n=5)=>pts.slice(1).forEach((q,i)=>bar(pts[i],q,r,c,r,c,n))
  function band(p,axis,r,width,c,n=12){
   const P=plane(p,...basis(axis))
   const pair=a=>[P((r-width)*cos(a),(r-width)*sin(a)),P(r*cos(a),r*sin(a))]
   let last=pair(0)
   for(let i=1;i<=n;i++){
    const next=pair(tau*i/n)
    quad(last[0],next[0],next[1],last[1],tint(c,.64),c);last=next
   }
  }
  function gem(p,r,lo,hi=white,h=r,d=r,n=6){
   const rim=aroundCircle(n,a=>addScaled(p,[r*cos(a),0,d*sin(a)]))
   rim.forEach((q,i)=>{
    const m=rim[(i+1)%n],c=mix(lo,hi,.2+.15*sin(i*2))
    tri(q,m,addScaled(p,Y,h),c,hi)
    tri(q,m,addScaled(p,Y,-h),c,tint(lo,.5))
   })
  }
  function star(p,r,c=gold,tip=sun,roll=0){
   const rim=aroundCircle(10,(a,i)=>addScaled(p,[-sin(a+roll),cos(a+roll),0],i%2?r*.44:r))
   rim.forEach((q,i)=>{
    const m=rim[(i+1)%10]
    tri(q,m,addScaled(p,Z,r*.31),i%2?c:tip,white)
    tri(q,m,addScaled(p,Z,-r*.24),bronze,c)
   })
  }
  // Small halos use additive vertex gradients, with no sprite textures.
  function halo(p,r,c,axis=Z,k=.27){
   const P=plane(p,...basis(axis)),rim=aroundCircle(10,a=>P(cos(a)*r,sin(a)*r))
   rim.forEach((pt,i)=>face([p,pt,rim[(i+1)%10]],[tint(c,k*.45),inkBlack,inkBlack],glow))
  }
  const inkBlack='#000000'
  const lamp=(p,r,c)=>{gem(p,r,c,white);halo(addScaled(p,Z,r*.6),r*2.6,c)}
  const block=(p,w,h,d,c,roll=0)=>fS.part('box',...p,w,h,d,c,roll,0,true)
  const shell=(p,w,h,d,c,roll=0)=>fS.part('round',...p,w,h,d,c,roll)
  function jewel(p,r,c){
   spin(p,Z,[[-r*.23,r,ink],[0,r,gold],[r*.13,r*.84,sun],[r*.14,r*.71,bronze]],10)
   gem(addScaled(p,Z,r*.18),r*.72,c,white,r*.72,r*.44,8)
   gem(addScaled(p,[.21,.38,.5],r),r*.14,white)
  }
  function key(p,sign=1,r=.095){
   const q=addScaled(p,X,sign*r*3.6)
   bar(p,q,.032,bronze,.047,gold)
   for(const s of sides){
    const o=addScaled(q,Y,s*r*.92)
    spin(o,Z,[[-.041,r,bronze],[.02,r,gold],[.042,r*.87,sun],[.042,r*.55,gold],[-.041,r*.55,bronze],[-.041,r,bronze]],9,false)
   }
  }
  // Cogs have a solid toothed edge, dark aperture and spokes. Turntables
  // reuse the same profile laid flat, with an inlaid shadow on the deck.
  function cog(p,R,n,axis,depth,c=gold,hub=null){
   const [u,v,w]=basis(axis),P=plane(p,u,v,w),top=addScaled(p,w,depth)
   const rim=[]
   for(let i=0;i<n*4;i++){
    const a=tau*i/(4*n),r=R*(i%4<2?1:.87)
    rim.push([P(r*cos(a),r*sin(a)),P(r*cos(a),r*sin(a),depth),P(.69*R*cos(a),.69*R*sin(a),depth)])
   }
   rim.forEach(([a,b,m],i)=>{
    const [d,e,l]=rim[(i+1)%rim.length],h=i%4===0?c:tint(c,.49)
    quad(a,d,e,b,tint(h,.26),h)
    quad(b,e,l,m,i%4===0?mix(c,sun,.28):c,tint(c,.68))
   })
   spin(p,w,[[0,R*.79,bronze],[depth*.78,R*.79,axis===Y?'#582939':'#41213d']],n)
   if(axis===Y){
    band(top,Y,R*.78,R*.095,sun,2*n)
    halo(addScaled(p,Y,.017),R*1.3,c,Y,.18)
   }else{
    for(let i=0;i<6;i++){
     const a=tau*i/6+.22
     bar(P(0,0,depth*.74),P(.72*R*cos(a),.72*R*sin(a),depth*.74),R*.05,tint(c,.7),R*.05,c,4)
    }
    jewel(top,R*.42,hub)
   }
  }
  function shadowDisc(p,rx,rz=rx,y=.009,n=14){
   const c=[p[0],y,p[2]],inC='#12071b',midC='#220d29',outC='#4b1d3d'
   const r1=aroundCircle(n,a=>[p[0]+rx*.62*cos(a),y+.002,p[2]+rz*.62*sin(a)])
   const r2=aroundCircle(n,a=>[p[0]+rx*cos(a),y,p[2]+rz*sin(a)])
   r1.forEach((q,i)=>{
    const j=(i+1)%n
    tri(c,q,r1[j],inC,midC)
    quad(q,r1[j],r2[j],r2[i],midC,outC)
   })
  }
  function grin(p,w,h,roll=0,cLip=gold,teeth=4){
   const cs=cos(roll),sn=sin(roll)
   const pt=(u,v,z=0)=>addScaled(p,[u*cs-v*sn,u*sn+v*cs,z])
   const segs=8,top=[],bot=[]
   for(let i=0;i<=segs;i++){
    const t=i/segs*2-1,u=t*w,z=-.022*t*t
    top.push(pt(u,h*.28*(t*t-.35),z))
    bot.push(pt(u,-h*(1-.72*t*t),z))
   }
   for(let i=0;i<segs;i++)quad(top[i],top[i+1],bot[i+1],bot[i],ink,'#140a20')
   for(let i=1;i<=teeth;i++){
    const t=i/(teeth+1)*2-1,u=t*w*.86,z=-.02*t*t+.006
    const a=pt(u,h*.18*(t*t-.35),z),b=pt(u,-h*.74*(1-.72*t*t),z)
    bar(a,b,w*.065,CREAM,w*.055,white,4)
   }
   path(top.map(q=>addScaled(q,Z,.009)),h*.15,cLip,4)
   path(bot.map(q=>addScaled(q,Z,.011)),h*.18,mix(cLip,sun,.35),4)
  }
  function brow(p,w,tilt=0,c=gold){
   const cs=cos(tilt),sn=sin(tilt)
   bar(addScaled(p,[-w*cs,-w*sn,0]),addScaled(p,[w*cs,w*sn,0]),.017,bronze,.019,mix(c,sun,.35),5,true)
  }
  function dais(x,z,r,h=.125){
   shadowDisc([x,0,z],r*1.26,r*1.22,.009,16)
   spin([x,.016,z],Y,[[0,r*1.04,ink],[.012,r*1.04,ink]],16)
   cog([x,.026,z],r,r>.6?20:13,Y,h-.026)
   band([x,h+.004,z],Y,r*.64,.018,gold,18)
  }
  // Clock deck with radiating parquet, brass inlay rings, painted contact shadows, access plates and grounded front drive.
  block([0,-.2,1.89],7.6,.4,3.78,'#331634')
  for(let i=0;i<32;i++){
   const x=i*.2375-3.8,k=i%2?.86:1
   quad([x*.48,.005,0],[(x+.234)*.48,.005,0],[x+.234,.005,3.76],[x,.005,3.76],tint('#1d0c28',k),tint('#531c46',k))
  }
  // Inlaid concentric brass stage arcs & dark border seam framing center stage.
  for(const [R,w,c] of [[1.48,.026,gold],[2.38,.022,bronze]]){
   const pts=[]
   for(let i=0;i<=24;i++){
    const a=-PI*.88+i*PI*.88/12,px=.1+R*cos(a),pz=2.85+R*sin(a)
    if(pz>=.22&&pz<=3.52&&Math.abs(px)<=3.65)pts.push([px,.009,pz])
   }
   for(let i=1;i<pts.length;i++)quad(addScaled(pts[i-1],Z,-w),addScaled(pts[i],Z,-w),addScaled(pts[i],Z,w),addScaled(pts[i-1],Z,w),c,sun)
  }
  quad([-3.78,.008,3.49],[3.78,.008,3.49],[3.78,.008,3.75],[-3.78,.008,3.75],'#230e2a','#3c1638')
  for(const s of sides){
   shadowDisc([2.69*s,0,2.82],.5,.3,.008,10)
   block([2.69*s,.012,2.82],.84,.017,.44,jade)
   for(const sx of sides)for(const sz of sides)gem([2.69*s+sx*.38,.022,2.82+sz*.18],.018,gold,sun)
   for(let j=0;j<6;j++)block([2.69*s+(j-2.5)*.1,.023,2.82],.05,.013,.32,ink)
  }
  // Scalloped carnival stage apron with dark backing recesses, double brass molding & lower plinth rail.
  block([0,-.385,3.79],7.6,.04,.07,bronze)
  block([0,-.368,3.82],7.6,.016,.024,gold)
  for(let i=0;i<20;i++){
   const x=-3.61+i*.38
   fS.part('half',x,-.4,3.792,.39,.37,.03,ink)
   fS.part('half',x,-.4,3.8,.38,.36,.04,gold,0,0,true)
   fS.part('half',x,-.4,3.814,.344,.334,.03,[CORAL,TEAL,YEL,VIO,PINK][i%5])
   gem([x-.19,-.355,3.824],.024,gold,sun)
  }
  gem([3.8,-.355,3.824],.024,gold,sun)
  bandApron({x:31.4,y:FL+ST,z:34.88-3.78,block})
  block([0,.004,3.78],7.6,.048,.075,gold)
  block([0,-.018,3.816],7.6,.014,.026,sun)
  block([0,-.046,3.802],7.6,.026,.044,bronze)
  for(let i=0;i<16;i++){
   const p=[-3.5+i*.466,.015,3.675]
   shadowDisc(p,.13,.11,.01,10)
   spin(p,Y,[[0,.084,ink],[.01,.08,bronze],[.044,.072,gold],[.056,.056,sun]],10)
   lamp(addScaled(p,Y,.072),.062,i%2?'#ffe68a':'#ffad4d')
   halo(addScaled(p,Y,.012),.28,TAN,Y,.38)
   // Hooded footlight: a folded brass visor behind the bulb and a warm upward wash fanning over the players.
   const wc=i%2?'#ffb86a':'#ff8fb0'
   quad(addScaled(p,[-.075,.05,-.07]),addScaled(p,[.075,.05,-.07]),addScaled(p,[.065,.19,-.03]),addScaled(p,[-.065,.19,-.03]),bronze,gold)
   face([addScaled(p,[-.17,.07,.03]),addScaled(p,[.17,.07,.03]),addScaled(p,[.3,.8,-.45]),addScaled(p,[-.3,.8,-.45])],[tint(wc,.045),tint(wc,.045),inkBlack,inkBlack],glow)
  }
  // Grounded front brass drive-shaft rail with bolted pillow-block brackets, jeweled cogs & beveled keyhole escutcheon.
  bar([-3.55,.147,3.39],[3.55,.147,3.39],.048,gold,.048,gold,10,true)
  for(const sx of [-2.45,-1.55,-.15,.72,2.15,3.45]){
   shadowDisc([sx,0,3.39],.12,.11,.01,8)
   spin([sx,.012,3.39],Y,[[0,.082,ink],[.02,.075,bronze],[.045,.052,gold]],8)
   bar([sx,.035,3.39],[sx,.147,3.39],.034,bronze,.028,gold,6)
   spin([sx,.147,3.39],X,[[-.042,.064,bronze],[-.018,.074,sun],[.018,.074,gold],[.042,.064,bronze]],8)
  }
  for(const [x,hc] of [[-.84,PINK],[1.47,rose],[2.88,COB]]){
   shadowDisc([x,0,3.39],.24,.15,.01,10)
   cog([x,.156,3.34],.215,10,Z,.108,gold,hc)
   for(const s of sides)spin([x+s*.35,.147,3.39],X,[[-.052,.064,bronze],[-.024,.078,gold],[.027,.078,sun],[.052,.058,bronze]],8)
  }
  // Far-left iconic oversized brass keyhole medallion.
  shadowDisc([-3.12,0,3.41],.3,.18,.01,10)
  cog([-3.12,.175,3.335],.275,12,Z,.112,gold,bronze)
  spin([-3.12,.175,3.452],Z,[[0,.172,bronze],[.028,.168,gold],[.044,.145,sun],[.048,.134,gold]],12)
  block([-3.12,.148,3.504],.042,.106,.014,ink)
  gem([-3.12,.198,3.512],.044,ink,ink)
  // Ball-and-socket elbows, sliding wrist sleeves and jointed fingers.
  function limb(a,b,d,c,cuff=gold,r=.049){
   for(const p of [a,b]){
    gem(p,r*1.65,ox,gold)
    spin(p,Z,[[.032,r*1.24,bronze],[.067,r*1.15,gold],[.073,r*.73,ink]],7)
   }
   bar(a,b,r*1.19,c,r*.72,bronze,7)
   bar(b,d,r*.65,gold,r*.7,sun)
   bar(mixPoints(b,d,.17),mixPoints(b,d,.69),r*.84,c,r*1.06,c,7,true)
   bar(mixPoints(b,d,.62),mixPoints(b,d,.83),r*1.22,bronze,r*1.34,cuff,8,true)
   bar(mixPoints(b,d,.79),mixPoints(b,d,.84),r*1.39,gold,r*1.39,sun)
  }
  function grip(p,c=ink,r=.079){
   shell(p,r,r*.91,r,c)
   for(let i=-1;i<=1;i++){
    const a=addScaled(p,[i*.6,.53,.4],r),b=addScaled(p,[i*.63,.05,1.04],r)
    bar(a,b,r*.24,c,r*.25,white,5)
    bar(b,addScaled(b,[.13,-.47,-.06],r),r*.25,white,r*.19,gold,5,true)
   }
  }
  function strike(p,m,c,r=.084){
   bar(mixPoints(p,m,-.28),m,.018,bronze,.014,sun,6,true)
   gem(m,r,c,white,r*1.12,r,8)
   halo(m,r*2,c)
   grip(p)
  }
  function optic(p,r,iris=YEL,dx=0){
   spin(p,Z,[[-r*.55,r*.8,ink],[0,r*1.14,bronze],[.11*r,r*1.14,sun],[.18*r,r,gold],[.19*r,r*.82,ink]],12)
   const q=addScaled(p,[dx,.05,.22],r)
   gem(q,r*.74,iris,lemon,r*.75,.22*r,8)
   gem(addScaled(q,Z,.17*r),r*.33,ink,navy,r*.44,r*.16)
   gem(addScaled(q,[.18,.27,.34],r),r*.14,white)
   gem(addScaled(q,[-.16,-.18,.31],r),r*.08,sun)
  }
  // Separate boots and bent legs on all four instrumentalists. Each waist
  // terminates in a different layered enamel shell and a real winding arbor.
  function player(x,z,r,hip,shoulder,c,accent,s,flare){
   dais(x,z,r)
   halo([x,.03,z],r*3.1,accent,Y,.3)
   halo([x,.034,z+.12],r*1.9,mix(accent,white,.4),Y,.2)
   for(const side of sides){
    const shoe=[x+.18*side,.19,z-.074*side]
    const knee=mixPoints(shoe,hip,.53)
    knee[0]+=.088*side;knee[2]+=.123
    limb(addScaled(hip,X,.11*side),knee,addScaled(shoe,Y,.048),accent,gold,.045)
    shell(addScaled(shoe,Z,.04),.113,.09,.166,c)
    bar(addScaled(shoe,Y,-.056),addScaled(shoe,Y,-.034),.117,bronze,.112,gold,8,true)
   }
   const mid=mixPoints(hip,shoulder,.48)
   bar(hip,shoulder,.118,ink,.143,bronze,8)
   spin(hip,Y,[[-.07,flare,gold],[-.047,flare,c],[.106,.158,accent],[.139,.172,gold]],10)
   shell(mid,.188,.224,.165,c)
   bar(mid,shoulder,.142,accent,.218,c,9,true)
   bar(addScaled(shoulder,Y,-.024),shoulder,.225,bronze,.215,gold,9)
   key(addScaled(mid,Z,-.108),s)
   star(addScaled(mid,Z,.178),.074)
  }
  // Maestro. A pleated cape fans away from a ribbed concertina waist.
  {
   const U=.1,v=2.85,P=(x,y,z=0)=>[U+x,y,v+z]
   dais(U,v,.75,.226)
   halo(P(0,.014),1.15,TAN,Y,.26)
   halo(P(0,.03),2.3,PINK,Y,.34)
   spin(P(0,.226),Y,[[0,.435,ink],[.04,.418,bronze],[.066,.412,sun],[.10,.372,gold],[.422,.214,bronze],[.449,.242,gold],[.48,.228,sun],[.49,.168,ink],[.724,.162,ink]],16)
   for(let i=0;i<14;i++){
    const a=i*tau/14
    gem(P(.37*cos(a),.343,.37*sin(a)),.024,bronze,sun)
    bar(P(.36*cos(a),.27,.36*sin(a)),P(.225*cos(a),.63,.225*sin(a)),.012,bronze,.014,sun,4)
    bar(P(.157*cos(a),.704,.157*sin(a)),P(.173*cos(a),.965,.173*sin(a)),.018,bronze,.02,sun,4)
   }
   for(const s of sides){
    for(let i=0;i<7;i++){
     const tail=(j,t)=>{
      const a=j*.36
      return P(s*(.24+(.24+.11*cos(a))*t)*cos(a*.86),1.43-(.55+.29*sin(.5+a))*t,.055-.24*sin(a)-t*.25+(j%2)*.052)
     }
     quad(tail(i,0),tail(i+1,0),tail(i+1,1),tail(i,1),i%2?rose:berry,i%2?berry:ox)
     quad(tail(i,.94),tail(i+1,.94),tail(i+1,1),tail(i,1),bronze,sun)
    }
    path([P(s*.237,1.42,.065),P(s*.402,1.20,-.05),P(s*.585,.745,-.19)],.019,gold)
    path([P(s*.27,1.34,.02),P(s*.36,1.18,-.06),P(s*.32,1.06,-.11),P(s*.45,.90,-.14)],.012,sun)
   }
   spin(P(0,0),Y,[[.898,.205,bronze],[.946,.212,sun],[1.046,.315,bronze],[1.223,.332,gold],[1.393,.244,'#ffce48'],[1.452,.142,sun],[1.463,.182,bronze],[1.541,.158,ink]],13)
   for(let i=0;i<8;i++){
    const a=(i-.5)*PI/7-PI/2
    if(Math.abs(a)<1.25)gem(P(.328*sin(a),1.21,.328*cos(a)),.02,bronze,sun)
   }
   key(P(0,1.184,-.29),-1,.112)
   jewel(P(0,1.205,.322),.162,rose)
   halo(P(0,1.205,.39),.285,PINK)
   for(const s of sides){
    for(let i=0;i<6;i++){
     const x=.185+.046*i
     const a=P(s*x,1.468,.062),b=P(s*(x+.062+.016*i),1.238+.024*i,.218-.026*i)
     bar(a,b,.039,jade,.053,TEAL,5,true)
     gem(b,.054,CREAM,white,.076,.036)
    }
    shell(P(s*.315,1.458,.023),.198,.065,.17,gold,s*.25)
    shell(P(s*.317,1.484,.024),.182,.05,.162,rose,s*.25)
   }
   star(P(0,1.448,.212),.094,gold,sun)
   const rise=P(.788,1.825,.24)
   limb(P(.32,1.41),P(.595,1.54,.117),rise,rose,gold,.059)
   const tip=P(1.205,2.305,.395)
   bar(mixPoints(rise,tip,-.28),tip,.024,white,.011,sun)
   grip(rise,ink,.092)
   star(tip,.198,YEL,lemon,-.18)
   halo(addScaled(tip,Z,-.1),.3,TAN,Z,.3)

   const palm=P(-.745,1.635,.405)
   limb(P(-.31,1.407),P(-.538,1.488,.208),palm,rose,gold,.06)
   shell(palm,.13,.065,.095,CREAM,-.36)
   for(let i=0;i<4;i++){
    const a=addScaled(palm,[-.072+.048*i,.018,.038*i-.055])
    const b=addScaled(a,[-.11+i*.024,.052+i*.018,.04])
    const d=addScaled(b,[.008+i*.022,.072,-.024])
    bar(a,b,.031,gold,.029,white)
    bar(b,d,.029,white,.022,CREAM,5,true)
    gem(b,.032,bronze,sun)
   }
   bar(addScaled(palm,[.07,.01,.05]),addScaled(palm,[.15,.08,.09]),.028,gold,.022,CREAM,5,true)
   // Expressive glowing magenta cyclops head with brass collar, brow visor & ringmaster hat.
   shell(P(0,1.702,.015),.294,.225,.252,ink)
   spin(P(0,1.56,.03),Y,[[0,.19,bronze],[.03,.22,gold],[.055,.205,sun]],12)
   spin(P(0,1.692,.186),Z,[[-.028,.222,bronze],[.07,.232,gold],[.082,.214,sun],[.084,.18,ink],[.094,.152,berry]],16)
   gem(P(0,1.692,.29),.165,'#e30c75','#ff9ee8',.156,.068,12)
   gem(P(.044,1.73,.352),.038,white)
   gem(P(-.042,1.65,.346),.02,sun)
   halo(P(0,1.682,.355),.27,PINK,Z,.42)
   for(const s of sides)jewel(P(s*.236,1.676,.118),.064,TAN)
   const brim=P(0,1.842,.038),tilt=[-.244,1,-.08]
   spin(brim,tilt,[[-.028,.352,bronze],[0,.372,sun],[.032,.36,gold],[.046,.304,berry],[.375,.058,rose],[.408,.042,gold]],14)
   for(const i of [-1,0,1])bar(P(i*.21,1.88+i*.05,.286-.082*Math.abs(i)),addScaled(brim,unit(tilt),.398),.017,gold,.008,sun,4)
   star(P(-.025,2.008,.216),.122,gold,sun,.22)
   lamp(addScaled(brim,unit(tilt),.424),.088,PINK)
  }
  // Pulse Garden. Faceted cyan crystal core wrapped in a true 3D helical spring, ten wired arcs, and a smiling jade keeper.
  {
   const p=[-2.92,0,1.84],P=plane(p)
   shadowDisc(p,.98,.94,.009,16)
   halo(addScaled(p,Y,.015),1.15,TURQ,Y,.26)
   spin(p,Y,[[.012,.81,ink],[.043,.818,gold],[.057,.735,navy],[.065,.435,jade],[.204,.312,TEAL],[.245,.176,jade],[.284,.156,gold],[.3,.096,mint],[1.816,.074,TURQ],[1.858,.108,mint]],14)
   for(let i=0;i<8;i++){
    const a=tau*i/8-.08,q=P(.699*cos(a),.035,.699*sin(a))
    shadowDisc(q,.2,.19,.01,10)
    bar(P(.36*cos(a),.05,.36*sin(a)),addScaled(q,Y,.025),.016,bronze,.016,gold,4)
    spin(q,Y,[[0,.166,ink],[.041,.165,gold],[.061,.146,sun],[.065,.13,berry],[.089,.116,i?CORAL:white]],10)
    halo(addScaled(q,Y,.099),.23,i?CORAL:PINK,Y,.6)
   }
   for(const h of [.753,1.386]){
    gem(P(0,h),.184,TEAL,mint,.262,.184,8)
    for(const s of sides)path([P(0,h-.264,.012),P(.22*s,h,.012),P(0,h+.264,.012)],.019,white)
    gem(P(0,h,.164),.074,AQUA,white,.168,.05)
    halo(P(0,h,.19),.28,AQUA,Z,.26)
   }
   // True 3D helical cyan-and-silver coil spring rising around the crystal spine.
   path(Array.from({length:55},(_,i)=>{
    const t=i/54,a=t*tau*7.5
    return P(.146*cos(a),.295+t*1.51,.146*sin(a))
   }),.018,mint,5)
   for(let i=0;i<10;i++){
    const a=i*tau/10+.142,R=.689+.12*(i%2)
    const pt=t=>P(R*cos(a)*t,1.789+.583*t-(.788+.25*(i%2))*t*t,R*sin(a)*t)
    path(Array.from({length:7},(_,j)=>pt(j/6)),.01,CREAM,4)
    for(let j=0;j<5;j++)gem(pt(.23+.155*j),.021+.004*j,j%2?CORAL:CREAM)
    lamp(pt(1),.068,i%2?'#ff7543':'#ffb56d')
   }
   gem(P(0,1.955),.115,VIO,mint,.158)
   // Keeper raised cleanly (+10cm head) so face clears both Pulse tree (artMidwayFront) and Taffy pod (artMidway).
   const shoulder=[-2.24,1.06,1.14],head=[-2.12,1.46,1.26]
   player(-2.36,1.012,.459,[-2.365,.71,1.07],shoulder,jade,TURQ,-1,.195)
   for(const s of sides)bar(addScaled(shoulder,[s*.05,-.05,.15]),addScaled(shoulder,[s*.16,-.22,.14]),.022,CREAM,.018,gold,5)
   bar(shoulder,head,.068,ink,.074,gold)
   shell(head,.224,.266,.212,TEAL,-.28)
   for(const s of sides){
    const ep=addScaled(head,[s*.094,.045-.026*s,.166])
    optic(ep,.098,YEL,.065)
    brow(addScaled(ep,[0,.108,.03]),.082,-s*.22,gold)
    gem(addScaled(head,[s*.205,-.01,.05]),.038,bronze,gold)
    const a=addScaled(head,[s*.06+.045,.185,0]),b=addScaled(a,[s*.065+.055,.14,0])
    bar(a,b,.012,gold)
    if(s<0)star(b,.078)
    else lamp(b,.04,AQUA)
   }
   grin(addScaled(head,[.012,-.082,.186]),.118,.062,-.24,gold,4)
   for(const s of sides)gem(addScaled(head,[.01+s*.132,-.064,.168]),.024,CORAL,PINK)
   const hand=[-2.02,.53,1.56]
   limb(addScaled(shoulder,X,.18),[-2.0,.86,1.34],hand,jade,CREAM,.038)
   strike(hand,P(.699*cos(.08),.196,-.699*sin(.08)),PINK,.072)
   limb(addScaled(shoulder,X,-.18),[-2.62,.87,1.32],[-2.52,.73,1.38],TEAL,gold,.04)
   grip([-2.52,.73,1.38])
  }
  // Taffy Circuit. The player leans cheerfully out to the left of the tilted pod,
  // with clear face from front and side, pleated gold-trimmed skirt, and prominent wind-up key.
  {
   const P=plane([-1.059,.929,1.853],X,[0,cos(.4),-sin(.4)],[0,sin(.4),cos(.4)])
   const shoulder=[-1.52,1.20,1.04],head=[-1.56,1.56,1.19]
   player(-1.42,1.03,.465,[-1.44,.73,1.03],shoulder,rose,CORAL,-1,.285)
   // Pleated gold-trimmed skirt ribs & prominent side wind-up key silhouette.
   for(let i=0;i<8;i++){
    const a=i*tau/8
    bar([-1.44+.15*cos(a),.83,1.03+.15*sin(a)],[-1.44+.288*cos(a),.66,1.03+.288*sin(a)],.013,gold,.016,sun,4)
   }
   key([-1.60,.96,1.01],-1,.112)
   bar(shoulder,head,.074,bronze,.066,sun)
   shell(head,.278,.235,.22,rose,.15)
   for(const s of sides){
    bar(addScaled(head,X,s*.214),addScaled(head,X,s*.308),.092,bronze,.074,gold,9,true)
    gem(addScaled(head,X,s*.315),.038,TURQ,AQUA)
    const ep=addScaled(head,[.025+s*.104,.054+s*.02,.176])
    optic(ep,.104+s*.01,YEL,.11)
    brow(addScaled(ep,[0,.114,.03]),.082,s*.18,gold)
   }
   grin(addScaled(head,[.018,-.072,.198]),.112,.056,.14,gold,4)
   for(const s of sides)gem(addScaled(head,[.018+s*.132,-.056,.174]),.024,PINK,white)
   path([addScaled(head,Y,.185),addScaled(head,[-.048,.31,0]),addScaled(head,[.026,.368,0])],.018,gold)
   star(addScaled(head,[.034,.386,0]),.076)
   shadowDisc([-1.06,0,1.85],.62,.52,.009,12)
   for(const [x,z] of [[-.362,.24],[.356,.24],[0,-.327]]){
    const foot=[-1.059+x,.03,1.853+z]
    shadowDisc(foot,.13,.13,.01,8)
    bar(foot,P(x*.33,-.25,-.02),.036,bronze,.023,sun)
    bar(foot,addScaled(foot,Y,.07),.057,ink,.046,gold,6,true)
   }
   halo([-1.06,.017,1.86],.78,PINK,Y,.45)
   const pl=fS.plane(-1.059,.929,1.853,-.4)
   const plate=(a,b,d,w,h,t,c)=>pl.p('box',a,b,d,w,h,t,c,0,true)
   plate(0,0,0,.896,.794,.23,berry)
   plate(0,0,.108,.868,.766,.061,CORAL)
   plate(0,.109,.15,.823,.46,.048,VIO)
   plate(0,.109,.179,.761,.403,.029,navy)
   for(const sx of sides)for(const sy of sides)gem(P(sx*.41,sy*.355,.142),.024,gold,sun)
   for(let i=0;i<5;i++)for(let j=0;j<3;j++){
    plate((i-2)*.142,.001+j*.115,.201,.114,.087,.018,j<=[0,2,1,0,2][i]?[TURQ,PINK,YEL][j]:'#472254')
   }
   for(const s of sides)plate(-.201,-.232,.182,s<0?.234:.091,s>0?.234:.091,.082,LIME)
   const dial=P(.193,-.222,.228)
   bar(P(.193,-.222,.148),dial,.125,gold,.116,COB,10,true)
   gem(addScaled(dial,Z,.02),.072,COB,AQUA,.042)
   const knob=P(-.184,.255,.24)
   bar(P(-.184,.255,.191),knob,.065,navy,.061,COB,8,true)
   const hand=addScaled(knob,Y,.057)
   limb(addScaled(shoulder,X,-.171),[-1.74,1.26,1.50],hand,rose,gold,.043)
   grip(hand)
   const hand2=P(.227,-.208,.289)
   limb(addScaled(shoulder,X,.168),[-.50,1.19,1.98],hand2,CORAL,gold,.042)
   grip(hand2)
   const bead=t=>P(.435+.46*t,-.159-.276*sin(t*PI),.047)
   path(Array.from({length:9},(_,i)=>bead(i/8)),.015,sun)
   for(let i=0;i<4;i++)gem(bead([.09,.25,.429,.79][i]),.066,[AQUA,YEL,PINK,VIO][i])
  }
  // RIFT percussion. Retro-violet synth head with golden grille-grin, sprung crown star, and faceted crystal boulder drums.
  {
   const x=1.533,head=[x,1.52,1.19],sh=[x,1.17,1.09]
   player(x,1.012,.512,[x,.70,1.056],sh,violet,VIO,1,.228)
   bar(sh,head,.099,ink,.096,ink)
   for(let i=0;i<4;i++)band(addScaled(sh,Y,.038+i*.049),Y,.138,.055,gold)
   block(head,.586,.356,.408,violet,-.075)
   // Beveled brass head trim & wide mechanical synth grille-grin below the lime visor.
   for(const s of sides){
    bar(addScaled(head,[s*.285,-.17,.208]),addScaled(head,[s*.285,.17,.208]),.018,bronze,.018,gold,5)
    bar(addScaled(head,[-.285,s*.174,.208]),addScaled(head,[.285,s*.174,.208]),.018,gold,.018,sun,5)
   }
   block(addScaled(head,[0,.058,.22]),.618,.154,.064,ink,-.075)
   for(const s of sides){
    block(addScaled(head,[.138*s,.06-s*.01,.262]),.212,.06,.042,LIME,.15*s)
    block(addScaled(head,[.134*s,.114-.01*s,.276]),.282,.038,.07,gold,.185*s)
    jewel(addScaled(head,[.268*s,-.074,.218]),.04,VIO)
   }
   grin(addScaled(head,[0,-.072,.22]),.185,.052,-.075,gold,5)
   spin(addScaled(head,Y,.175),Y,[[0,.15,violet],[.045,.12,gold]],8)
   path(Array.from({length:13},(_,i)=>addScaled(head,[.044*cos(i*1.45),.205+.011*i,.044*sin(i*1.45)])),.012,sun,4)
   star(addScaled(head,Y,.388),.112,gold,sun)
   const a=[1.02,1.27,1.61],b=[2.09,1.42,1.44]
   limb(addScaled(sh,X,-.21),[.93,1.43,1.31],a,violet,gold,.056)
   limb(addScaled(sh,X,.21),[1.95,1.09,1.27],b,violet,gold,.059)
   strike(a,[1.11,1.70,1.72],LIME,.098)
   strike(b,[1.95,1.82,1.49],PINK,.114)
   shadowDisc([x,0,1.72],.98,.64,.009,14)
   fS.part('stone',x,.201,1.685,.751,.302,.464,'#b98d78')
   for(const s of sides){
    fS.part('stone',x+s*.458,.188,1.73,.227,.207,.282,'#8d6a86')
    gem([x+s*.54,.19,1.98],.22,'#86627f','#d9b59a',.2,.18,5)
   }
   gem([x,.18,2.08],.26,'#9a7480','#e8c6a0',.22,.16,6)
   halo([x,.021,1.775],.96,LIME,Y,.48)
   for(const n of [-1,0,1]){
    const r=n?.244:.378,o=[x+n*.58,n?.565:.73,1.756],ax=unit([n*.106,.591,1])
    spin(o,ax,[[-.34,r*.8,navy],[-.27,r*1.1,violet],[-.07,r*1.17,AMETH],[-.02,r*1.17,gold],[.006,r*1.08,'#7a2fc4'],[.04,r*1.02,'#b25cff'],[.045,r*.84,sun],[.05,r*.78,'#258d64']],14)
    for(let k=0;k<4;k++)band(addScaled(o,ax,.056),ax,r*(.7-k*.165),.016,k%2?'#8bdb3e':LIME,14)
    gem(addScaled(o,ax,.066),r*.11,LIME,lemon)
    const P=plane(o,...basis(ax))
    for(let i=0;i<6;i++){
     const ang=i*PI/3
     bar(P(r*.94*cos(ang),r*.94*sin(ang),-.22),P(r*.98*cos(ang),r*.98*sin(ang),-.02),.015,bronze,.017,gold,4)
     gem(P(r*cos(ang),r*sin(ang),-.052),.034,gold,sun)
    }
   }
  }
  // Echo Mix. Player raised/left and horn bell angled east so face is 100% unobstructed from both artMidwayFront and artMidway!
  {
   const head=[2.52,1.64,1.44],sh=[2.54,1.24,1.32]
   player(2.52,1.32,.51,[2.53,.76,1.32],sh,navy,COB,1,.235)
   // Uniform brass shoulder pauldrons & double-breasted buttons.
   for(const s of sides){
    shell(addScaled(sh,[s*.22,.02,.01]),.11,.06,.11,gold,s*.22)
    gem(addScaled(sh,[s*.075,-.16,.18]),.022,gold,sun)
    gem(addScaled(sh,[s*.075,-.27,.18]),.022,gold,sun)
   }
   bar(sh,head,.095,bronze,.082,gold)
   shell(head,.228,.295,.218,navy,-.14)
   band(addScaled(head,[0,.145,.02]),Y,.21,.028,gold,12)
   for(const s of sides){
    const ep=addScaled(head,[s*.086,.032+.014*s,.186])
    optic(ep,.088,YEL,.09)
    brow(addScaled(ep,[0,.098,.028]),.074,-s*.16,gold)
    gem(addScaled(head,[s*.218,-.01,.02]),.042,bronze,gold)
   }
   grin(addScaled(head,[.01,-.074,.202]),.115,.058,-.12,gold,4)
   gem(addScaled(head,[-.175,.212,-.02]),.082,COB,AQUA,.152)
   bar(addScaled(head,Y,.232),addScaled(head,[-.068,.372,0]),.014,gold)
   star(addScaled(head,[-.076,.395,0]),.09,gold,sun)
   const o=[3.12,.95,1.98],P=plane(o)
   shadowDisc([3.12,0,1.98],.44,.42,.009,12)
   cog([3.12,.022,1.98],.32,12,Y,.055)
   spin(P(0,-.92),Y,[[0,.245,bronze],[.05,.24,gold],[.08,.085,bronze],[.35,.062,gold],[.41,.152,sun]],10)
   const arc=t=>P(.56*sin(t),-.53*cos(t),-.07)
   path(Array.from({length:15},(_,i)=>arc((i-7)*.243)),.048,gold,7)
   for(const s of sides){
    const p=arc(1.68*s)
    bar(addScaled(p,X,-.175*s),addScaled(p,X,.064*s),.08,bronze,.07,gold,8,true)
    jewel(addScaled(p,Z,.056),.07,AQUA)
   }
   const hL=arc(-1.18),hR=arc(.98)
   limb(addScaled(sh,X,-.2),[2.48,1.02,1.68],hL,navy,CREAM,.064)
   grip(hL,CREAM,.096)
   limb(addScaled(sh,X,.2),[2.96,.94,1.72],hR,navy,CREAM,.064)
   grip(hR,CREAM,.096)
   const whorl=t=>{const r=.445*Math.exp(-.176*t);return P(.997*r*cos(t+.367),r*sin(t+.367),.012)}
   for(let i=0;i<19;i++){
    const a=i*.439,b=a+.461,r=.15*Math.exp(-.127*a)+.025
    bar(whorl(a),whorl(b),r,i%2?'#dfa7bd':'#ffce95',r*.938,white,9,true)
    const p=addScaled(whorl(a),Z,r),q=addScaled(whorl(b),Z,r*.94)
    bar(p,q,.036,i<10?COB:TAN,.035,i<10?AQUA:sun,6)
   }
   halo(P(0,0,.22),.34,AQUA,Z,.24)
   spin(o,Z,[[.108,.154,navy],[.179,.148,'#adc4ef'],[.205,.103,white],[.212,.084,'#6877a6']],12)
   gem(P(0,0,.224),.058,AQUA,white)
   const neck=P(.41,.16),axis=unit([.24,.54,.80]),B=plane(neck,...basis(axis))
   spin(neck,axis,[[0,.158,bronze],[.20,.145,sun],[.305,.192,berry]],12)
   const bell=(i,r,z)=>B(r*cos(i*PI/8),r*sin(i*PI/8),z+.038*(i%2))
   for(let i=0;i<16;i++){
    const j=(i+1)%16
    quad(bell(i,.16,.245),bell(j,.16,.245),bell(j,.398,.62),bell(i,.398,.62),berry,i%2?CORAL:rose)
    quad(bell(i,.398,.62),bell(j,.398,.62),bell(j,.364,.63),bell(i,.364,.63),gold,sun)
    quad(bell(i,.364,.63),bell(j,.364,.63),bell(j,.156,.315),bell(i,.156,.315),i%2?CORAL:rose,lemon)
   }
   gem(B(0,0,.31),.14,TAN,lemon)
   halo(B(0,0,.47),.34,TAN,axis,.42)
  }
  // Fly loft and indigo starcloth. The reeds and gears stop clear of the gold reveal,
  // with a central pocket of deep indigo velvet behind the conductor's face.
  block([0,2.354,.092],7.6,4.706,.044,'#191631')
  quad([-3.78,.04,.118],[3.78,.04,.118],[3.78,4.68,.118],[-3.78,4.68,.118],'#26153c','#100c26')
  for(let i=0;i<96;i++){
   const p=[randomAt(i)*7.1-3.55,.45+randomAt(123+i)*3.75,.134]
   if(i%5)gem(p,.012,i%3?'#d88cb6':'#ffd596')
   else star(p,.046,gold,sun)
  }
  // Multi-depth interlocking clockwork gear backdrop (keeping central pocket behind Maestro's hat clean).
  for(const [x,y,r,z,c,hc] of [
   [-3.05,2.22,.52,.16,'#7a3a28',TAN],
   [-2.68,1.56,.58,.195,'#a65530',TAN],
   [-1.72,1.94,.52,.235,'#c87a32',rose],
   [-1.12,1.35,.40,.17,'#86402c',TEAL],
   [-.78,2.28,.51,.18,'#b56530',TAN],
   [.88,2.30,.44,.175,'#9a4c2d',AQUA],
   [1.24,1.82,.65,.255,'#c47432',TAN],
   [2.05,1.42,.42,.18,'#8c422c',PINK],
   [2.58,1.98,.52,.20,'#b36230',TAN],
   [3.08,2.35,.45,.165,'#7e3d2a',TEAL],
   [0.08,1.12,.56,.155,'#6b3129',bronze]
  ])cog([x,y,z],r,13,Z,.078,c,hc)
  for(const s of sides){
   // Stepped 9-rank calliope organ pipes with beveled mouths, gold collars & brass rack rail.
   for(let i=0;i<9;i++){
    const x=s*(1.74+.105*i),h=2.76-.118*Math.abs(i-4.5)
    spin([x,.22,.222],Y,[[.01,.047,ox],[h-.2,.047,COPPER],[h-.12,.04,gold],[h-.07,.008,bronze]],6)
    band([x,.88,.222],Y,.053,.014,gold,6)
    band([x,h-.22,.222],Y,.053,.016,sun,6)
    block([x,.62+i*.06,.272],.044,.07,.014,ink)
   }
   bar([s*1.68,1.38,.275],[s*2.64,1.38,.275],.024,bronze,.024,gold,6)
   // Lush sculpted crimson-to-burgundy velvet proscenium wing curtains with gold tie-backs & tassels.
   const cur=(i,t)=>[s*(3.66-i*.082*t),2.94-t*.92+sin(i*.235)*(.60-.30*t),.43+(i%2)*.095]
   for(let i=0;i<16;i++){
    const foot=k=>[s*(3.68-k*.028),.036,.37+(k%2)*.12]
    quad(cur(i,1),cur(i+1,1),cur(i+1,.26),cur(i,.26),i%2?berry:'#68173c',i%2?'#4a122c':rose)
    quad(cur(i,.26),cur(i+1,.26),foot(i+1),foot(i),i%2?berry:ox,i%2?'#ad163f':'#491331')
   }
   for(let j=0;j<3;j++)bar([s*3.18,2.54+j*.042,.56],[s*3.67,2.68+j*.042,.56],.03,gold)
   bar([s*3.18,2.54,.57],[s*3.12,2.24,.59],.018,gold,.012,sun,5)
   gem([s*3.12,2.18,.59],.048,gold,sun,.075,.048,6)
   // Ornate proscenium pillar with contact shadow, vertical gold inlay ribs & faceted crystal lantern crown.
   shadowDisc([s*3.707,0,.496],.3,.28,.01,10)
   spin([s*3.707,0,.496],Y,[[0,.195,ox],[.06,.188,bronze],[.13,.176,gold],[.19,.145,bronze],[.25,.134,PLUM],[2.545,.138,PLUM2],[2.61,.176,gold],[2.71,.162,bronze],[3.445,.156,PLUM2],[3.505,.198,sun],[3.64,.148,bronze]],10)
   for(const a of [-.45,0,.45])bar([s*3.707+.135*sin(a),.26,.496+.135*cos(a)],[s*3.707+.142*sin(a),3.42,.496+.142*cos(a)],.014,gold,.014,sun,4)
   lamp([s*3.707,3.82,.496],.242,'#ffe498')
   for(let i=0;i<6;i++){
    const a=i*PI/3
    path(Array.from({length:6},(_,k)=>{
     const th=(k/5-.5)*PI*.88
     return [s*3.707+.248*cos(th)*cos(a),3.82+.248*sin(th),.496+.248*cos(th)*sin(a)]
    }),.011,gold,4)
   }
   lamp([s*3.707,4.085,.496],.084,PINK)
  }
  // Bowed crown rail, scalloped velvet valance, rich gold filigree and chasers.
  // Keep the header's one word clear of the helmet and the blade's second inscription only on the lift-facing side.
  const marqueeP=(x,h,z=0)=>[x,3.324+h-.277*(x/3.72)**2,1.042+z-.513*(x/3.72)**2]
  for(let i=0;i<24;i++){
   const a=-3.72+i*.31,b=a+.31
   for(const [lo,hi,z,c,d] of [[-.485,.485,0,'#29112c','#642249'],[-.475,-.443,.019,bronze,sun],[.43,.468,.019,bronze,gold],[-.337,-.311,.019,bronze,gold],[.311,.34,.019,bronze,gold]]){
    quad(marqueeP(a,lo,z),marqueeP(b,lo,z),marqueeP(b,hi,z),marqueeP(a,hi,z),c,d)
   }
   for(const s of sides)quad(marqueeP(a,s*.48),marqueeP(b,s*.48),marqueeP(b,s*.48,-.358),marqueeP(a,s*.48,-.358),gold,ox)
   quad(marqueeP(a,-.48,-.358),marqueeP(b,-.48,-.358),marqueeP(b,.48,-.358),marqueeP(a,.48,-.358),ox,PLUM)
   // Sweeping crimson velvet corner swag valance tucked under outer marquee flanks.
   if(i<6||i>=18){
    const dip=.32*sin(((i<6?i:23-i)+.5)/6*PI)
    quad(marqueeP(a,-.47,-.05),marqueeP(b,-.47,-.05),marqueeP(b,-.47-dip,-.14),marqueeP(a,-.47-dip,-.14),i%2?berry:rose,ox)
    bar(marqueeP(a,-.47-dip,-.14),marqueeP(b,-.47-dip,-.14),.014,gold,.014,sun,4)
   }
  }
  for(const s of sides){
   for(let i=0;i<37;i++){
    const p=marqueeP(i*.199-3.582,s*.389,.044)
    spin(addScaled(p,Z,-.018),Z,[[0,.056,bronze],[.018,.048,gold]],6)
    lamp(p,.05,[YEL,PINK,AQUA,YEL][i%4])
   }
   for(let k=0;k<2;k++){
    const curl=Array.from({length:15},(_,j)=>{
     const t=j/14
     return marqueeP(s*(1.70+1.66*t),.205*sin(t*PI*(k+1)+k*PI)*sin(t*PI),.046)
    })
    path(curl,.024,gold)
    gem(curl[7],.032,gold,sun)
   }
   star(marqueeP(s*3.30,0,.054),.106,gold,sun)
  }
  facePlate(fS,0,3.312,1.088,3.52,.665,'hdr',(a,w,h)=>{
   a.font='bold '+Math.round(h*.944)+'px Georgia, serif'
   a.textAlign='center';a.textBaseline='middle'
   for(const [offset,c] of [[8,'#230f24'],[5,'#a94910'],[2,'#ffb230'],[0,'#fff4bf']]){
    a.fillStyle=c;a.fillText('MIDWAY',w/2,h*.494+offset,w*.94)
   }
  })
  // West flank carnival frieze cleanly above N17 backstage door pediment (h_fS 2.74..3.52 > pediment crown 2.59).
  {
   block([-4.58,3.12,.22],1.66,.76,.18,PLUM)
   for(const dy of [-.38,.38]){
    block([-4.58,3.12+dy,.25],1.72,.06,.22,gold)
    block([-4.58,3.12+dy*.94,.36],1.7,.022,.03,sun)
   }
   for(const [gx,gr,hc] of [[-4.98,.21,TEAL],[-4.58,.25,rose],[-4.18,.21,TAN]]){
    cog([gx,3.12,.33],gr,10,Z,.068,gold,hc)
   }
   for(const sx of sides){
    const sc=Array.from({length:9},(_,j)=>{
     const t=j/8
     return [-4.58+sx*(.62+.18*t),3.12+.22*sin(t*PI*1.5)*sx,.34]
    })
    path(sc,.018,gold,4)
    gem([-4.58+sx*.78,3.12,.35],.034,gold,sun)
   }
  }
  const blade=[-3.78,2.85,1.744]
  block(blade,.119,.912,2.776,PLUM)
  plateQ(27.55,FL+ST+2.85,33.136,2.55,.7,turnY(-PI/2),'blade',marquee('MIDWAY','#2e1747','#ffd43a','#ffb845'))
  for(const s of sides){
   block(addScaled(blade,Y,s*.417),.149,.054,2.784,gold)
   for(let i=0;i<13;i++)lamp([-3.851,2.851+s*.36,.494+i*.211],.035,[PINK,YEL,AQUA][i%3])
  }
  for(let i=-1;i<=1;i++){
   const P=plane([-3.716,2.85,1.744+i*.621],Z,Y,X)
   cog(P(0,0),i?.219:.329,10,X,.077,gold,i?TEAL:rose)
   gem(P(0,0,.145),.079,i?AQUA:PINK)
  }
  // Vaulted theater ceiling canopy with radiating brass arch ribs (strictly overhead h >= 4.08, clear of all aisles).
  block([0,4.725,3.61],10.8,.024,7.2,'#14152c')
  for(let i=0;i<11;i++){
   const a=-PI*.72+i*PI*1.44/10,sa=sin(a),ca=cos(a)
   const rMax=Math.min(5.2,
    sa>0.05?(5.25-.25)/sa:sa<-0.05?(-5.25-.25)/sa:9,
    ca>0.05?(5.369-.18)/ca:ca<-0.05?(5.369-7.05)/ca:9)
   if(rMax>3.65){
    const r1=3.32+(rMax-3.32)*.55
    const p0=[.25+3.32*sa,4.66,5.369-3.32*ca]
    const p1=[.25+r1*sa,4.48,5.369-r1*ca]
    const p2=[.25+rMax*sa,4.12,5.369-rMax*ca]
    path([p0,p1,p2],.052,bronze,5)
    path([addScaled(p0,Y,-.032),addScaled(p1,Y,-.032),addScaled(p2,Y,-.032)],.022,gold,4)
    gem(p2,.055,gold,sun)
   }
  }
  // Suspended music wheel. 3D beveled piano keys, inner brass escapement rail,
  // sculpted pleated crimson velvet swags, and four barn-door theater spotlights.
  const wheel=(a,r,h)=>[.25+r*sin(a),h,5.369-r*cos(a)]
  const arcPanel=(a,b,r,z,R,H,c,d)=>quad(wheel(a,r,z),wheel(b,r,z),wheel(b,R,H),wheel(a,R,H),c,d)
  for(let i=0;i<88;i++){
   const a=i*tau/88,b=(i+1)*tau/88
   arcPanel(a,b,2.504,4.434,3.275,4.424,ox,navy)
   arcPanel(a,b,3.285,4.463,3.285,3.947,rose,ox)
   arcPanel(a,b,3.285,3.947,3.178,3.947,bronze,gold)
   arcPanel(a,b,3.178,3.947,3.178,4.424,gold,bronze)
   // Tapered white keys with crisp dark divider seams.
   arcPanel(a+.005,b-.005,3.146,4.041,2.668,4.041,white,'#f3a974')
   arcPanel(a-.004,a+.004,3.146,4.038,2.668,4.038,ink,'#3a1932')
   arcPanel(a+.003,b-.003,2.668,4.041,2.668,4.34,sun,bronze)
   // True 3D beveled black keys dropping below the white keyboard plane.
   if(i%7!==2&&i%7!==6){
    const ka=a-.02,kb=a+.02,hTop=4.038,hBot=3.984,r0=2.688,r1=2.968
    arcPanel(ka,kb,r0,hBot,r1,hBot,ink,'#381a34')
    quad(wheel(ka,r0,hTop),wheel(ka,r1,hTop),wheel(ka,r1,hBot),wheel(ka,r0,hBot),'#4c2344',ink)
    quad(wheel(kb,r0,hTop),wheel(kb,r1,hTop),wheel(kb,r1,hBot),wheel(kb,r0,hBot),'#4c2344',ink)
    quad(wheel(ka,r1,hTop),wheel(kb,r1,hTop),wheel(kb,r1,hBot),wheel(ka,r1,hBot),'#5c2c50',ink)
   }
   arcPanel(a,b,2.486,4.148,2.646,4.148,gold,bronze)
   arcPanel(a,b,2.486,4.148,2.486,4.43,sun,bronze)
   // Inner brass escapement rail connecting the staggered golden hammers.
   arcPanel(a,b,2.21,4.28,2.29,4.28,bronze,gold)
   if(i%2===0){
    bar(wheel(a,3.249,4.069),wheel(a,3.49,4.069),.112,bronze,.094,gold,4,true)
    const hTip=3.92+i%3*.11
    bar(wheel(a,2.524,4.279),wheel(a,2.23,hTip),.032,gold,.026,sun)
    gem(wheel(a,2.23,hTip),.106,gold,white)
   }
   if(i%11===0)bar(wheel(a,2.894,4.39),wheel(a,2.894,4.745),.054,bronze,.034,gold)
   // Sculpted faceted crimson-magenta velvet drapery swags tucked behind the outer gear teeth.
   if(i%4===0){
    const m=(a+b)/2+tau*1.5/88
    for(let k=0;k<4;k++){
     const t0=k/4,t1=(k+1)/4
     const a0=a+t0*tau*4/88,a1=a+t1*tau*4/88
     const dip0=.36*sin(t0*PI),dip1=.36*sin(t1*PI)
     const rOut0=3.34+.28*sin(t0*PI),rOut1=3.34+.28*sin(t1*PI)
     quad(wheel(a0,3.28,4.48),wheel(a1,3.28,4.48),wheel(a1,rOut1,4.22-dip1),wheel(a0,rOut0,4.22-dip0),k%2?berry:rose,k%2?ox:'#9e1848')
     bar(wheel(a0,rOut0,4.22-dip0),wheel(a1,rOut1,4.22-dip1),.016,bronze,.016,gold,4)
    }
    gem(wheel(m,3.30,4.38),.045,gold,sun)
   }
  }
  // Four theatrical stage spotlights with mounting yokes, brass barn-door flaps, and 2-layer volumetric light cones.
  for(const s of sides){
   for(let j=0;j<2;j++){
    const p=[s*(3.482-j*.894),4.19,2.354+j*.677],dir=unit([-s*.499,-1,-.308]),c=j?AQUA:'#ff9658'
    bar(addScaled(p,Y,.54),addScaled(p,Y,.14),.046,bronze,.038,gold,6)
    bar(addScaled(p,[-s*.18,.16,0]),addScaled(p,[s*.18,.16,0]),.026,gold,undefined,undefined,5)
    for(const sy of sides)bar(addScaled(p,[sy*.18,.16,0]),addScaled(p,[sy*.18,0,0]),.022,bronze,.022,gold,5)
    spin(p,dir,[[0,.14,ink],[.081,.198,bronze],[.104,.208,gold],[.29,.204,navy],[.325,.208,gold],[.369,.175,ink],[.37,.14,c]],10)
    const q=addScaled(p,dir,.375)
    halo(q,.34,c,dir,.26)
    const [su,sv,sw]=basis(dir),P=plane(q,su,sv,sw)
    // Four angled brass barn-door flaps around each theater spotlight lens.
    for(let k=0;k<4;k++){
     const ang=k*PI/2+PI/4,u0=cos(ang),v0=sin(ang),tu=-v0,tv=u0
     const e0=P(.18*u0-.12*tu,.18*v0-.12*tv,-.01),e1=P(.18*u0+.12*tu,.18*v0+.12*tv,-.01)
     const f0=P(.30*u0-.15*tu,.30*v0-.15*tv,.14),f1=P(.30*u0+.15*tu,.30*v0+.15*tv,.14)
     quad(e0,e1,f1,f0,bronze,ink)
    }
    // Two-layer soft volumetric cone (tighter luminous core + wider soft outer feather).
    for(const [r0,r1,len,op] of [[.08,.3,2.2,.014],[.12,.52,2.6,.005]]){
     for(let i=0;i<8;i++){
      const a=i*tau/8,b=a+tau/8
      face([P(r0*cos(a),r0*sin(a)),P(r0*cos(b),r0*sin(b)),P(r1*cos(b),r1*sin(b),len),P(r1*cos(a),r1*sin(a),len)],[tint(c,op),tint(c,op),inkBlack,inkBlack],glow)
     }
    }
   }
  }
  // Night-park glazed arcade above the through route: everything stays 2.7 m or more over the floor.
  {
   const base=2.36,top=3.86
   for(let n=0;n<3;n++){
    const u0=3.92+n*1.56,u1=u0+1.56,mid=(u0+u1)/2,N=10
    const arch=t=>[u0+(u1-u0)*t,base+.34+.88*Math.sqrt(Math.max(0,sin(t*PI))),.1]
    for(let i=0;i<N;i++){
     const a=arch(i/N),b=arch((i+1)/N)
     quad(a,b,[b[0],top,.1],[a[0],top,.1],'#4a1650','#24123c')
     quad([a[0],base,.04],[b[0],base,.04],[b[0],b[1],.04],[a[0],a[1],.04],'#6a3f86','#141b4e')
     bar(a,b,.055,bronze,.055,gold,5)
    }
    for(const t of [.25,.5,.75])bar([u0+1.56*t,base,.07],arch(t),.018,bronze,.018,gold,4)
    for(let i=0;i<9;i++)gem([u0+.14+i*.16,base+.16+(i*7%3)*.11,.09],.024,i%2?'#ffd596':'#7fe8ff')
    lamp([mid,top-.13,.16],.075,[YEL,PINK,AQUA][n])
    star([u1,base+.98,.17],.14,gold,sun)
   }
   for(let n=0;n<4;n++){
    const u=3.92+n*1.56
    bar([u,base-.04,.14],[u,top,.14],.065,bronze,.065,gold,6)
    lamp([u,base-.12,.14],.07,'#ffb86a')
   }
   for(const [h,r] of [[base,.05],[top,.075]])bar([3.92,h,.14],[8.6,h,.14],r,gold,r,sun,6)
  }
  // Hanging key and call lamp stay on the outer backstage jamb.
  const hook=[-5.325,1.19,.396]
  bar([-5.325,1.19,.25],hook,.029,bronze,.037,gold)
  bar(hook,addScaled(hook,Y,-.267),.021,gold)
  for(const h of [-.241,-.133])spin(addScaled(hook,Y,h),Z,[[-.023,.067,bronze],[.023,.067,gold],[.031,.044,sun],[-.023,.044,bronze]],8,false)
  spin([-5.325,1.464,.286],Z,[[0,.114,bronze],[.093,.11,gold]],8)
  lamp([-5.325,1.464,.399],.081,TAN)
  for(const b of [solid,glow]){
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(b.xyz,3))
   geo.setAttribute('color',new T.Uint8BufferAttribute(b.rgb,3,true))
   geo.setIndex(b.ix)
   const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,...(b===glow?{transparent:true,depthWrite:false,blending:T.AdditiveBlending}:{})})
   const mesh=new T.Mesh(geo,mat)
   mesh.name=b===glow?'Quintet • footlight wash':'Quintet • wind-up bandstand'
   mesh.position.copy(V(...fS.at(0,0,0)))
   G.add(mesh)
  }
 }

 // =====================================================================================================
 // THREE ORIGINAL GAME CABINETS against the east glass (back at x 39.94, facing west). Frame fc: u runs south, v runs west (toward the player).
 // Each has a lit marquee, a lit screen on a 12 degree tilt, a swooped control deck with a ball stick and lit buttons. Original names; clear before print.
 // =====================================================================================================
 const screenPaint={
  spore:(a,w,h)=>{a.fillStyle='#173a80';a.fillRect(0,0,w,h);a.fillStyle='#46d6c5';for(let i=0;i<6;i++)a.fillRect(40+i*80,h*.6+(i%2)*30,64,h);a.fillStyle='#ffd43a';a.fillRect(w*.58,h*.35,70,70);a.fillStyle='#ff6a52';a.beginPath();a.arc(w*.3,h*.55,46,Math.PI,0);a.fill();a.fillRect(w*.3-46,h*.55,92,30);a.fillStyle='#fff';a.fillRect(w*.3-20,h*.45,12,14);a.fillRect(w*.3+8,h*.45,12,14)},
  gloop:(a,w,h)=>{a.fillStyle='#2a0d4a';a.fillRect(0,0,w,h);const cs=['#b6ff1f','#ff5fb8','#47e4ff','#ffd43a'];for(let i=0;i<18;i++){a.fillStyle=cs[(i*7+(i>>2))%4];a.beginPath();a.arc(60+(i%6)*72,h-50-Math.floor(i/6)*76,32,0,7);a.fill()}a.fillStyle='#ff6a52';a.beginPath();a.arc(w*.5,60,32,0,7);a.fill()},
  moon:(a,w,h)=>{const g=a.createLinearGradient(0,0,0,h);g.addColorStop(0,'#16165a');g.addColorStop(1,'#5a1a72');a.fillStyle=g;a.fillRect(0,0,w,h);a.fillStyle='#ffd43a';for(const [x,y,r] of [[.3,.3,38],[.68,.28,46],[.5,.55,40],[.25,.72,30],[.75,.72,34]]){a.beginPath();a.arc(w*x,h*y,r,0,7);a.fill();a.strokeStyle='#ff8a1f';a.lineWidth=8;a.stroke()}a.fillStyle='#e8f0ff';a.beginPath();a.arc(w*.5,h*.92,22,0,7);a.fill()}
 }
 function cab(cz,o){
  const f=frame(39.94,FL,cz,PI),W=1.1,Dp=o.depth||.95
  f.part('box',0,.016,Dp/2+.02,W+.18,.006,Dp+.14,'#140a24')
  f.part('box',0,.52,Dp/2,W,1.04,Dp-.05,o.c)
  f.part('box',0,.05,Dp/2+.02,W+.06,.1,Dp,'#1c0f30')
  // Coin door bezel, twin lit amber coin-insert slots & coin-return cup on lower cabinet front
  f.part('box',0,.52,Dp-.01,.44,.42,.03,'#180d2c')
  f.part('box',0,.52,Dp+.008,.38,.36,.016,'#2a1844')
  for(const s of [-1,1]){
   f.part('box',s*.085,.60,Dp+.018,.07,.09,.014,BRASS2)
   f.part('box',s*.085,.60,Dp+.026,.042,.052,.01,'#ff9438',0,0,true)
   f.part('box',s*.085,.43,Dp+.018,.065,.065,.016,'#120820')
  }
  for(const s of [-1,1]){f.part('box',s*(W/2+.02),1.2,Dp*.36,.06,2.3,Dp*.72,o.c2);f.part('box',s*(W/2+.045),1.1,Dp*.25,.02,1.9,.12,o.stripe,0,0,true)}
  // control deck, swooped forward 14 degrees, with a ball stick and six lit buttons
  const dk=f.plane(0,1.06,Dp*.72,-.24)
  dk.p('box',0,0,0,W+.02,.5,.07,o.c2)
  dk.p('post',-.28,.04,.1,.016,.2,.016,'#ddd',0,false,PI/2);dk.p('seed',-.28,.04,.2,.055,.055,.055,'#ff3b4f')
  for(let i=0;i<6;i++)dk.p('seed',.02+(i%3)*.13,-.06+Math.floor(i/3)*.14,.06,.04,.04,.025,[YEL,AQUA,PINK,LIME,CORAL,VIO][i],0,false)
  // screen on a 12 degree back-lean, in a dark bezel
  const sc=f.plane(0,1.58,Dp*.55,-.2)
  sc.p('box',0,0,0,W-.06,.78,.09,'#150d24')
  ppl(f,sc,-.2,0,0,.06,.84,.62,'scr-'+o.key,screenPaint[o.key])
  // speaker grille louver slits beneath marquee
  for(let i=0;i<3;i++)f.part('box',0,1.96+i*.032,.56,W-.32,.012,.02,'#140a24')
  // marquee on top
  if(o.round){
   f.part('post',0,2.28,.5,.58,.05,.58,o.c2,0,PI/2)
   facePlate(f,0,2.28,.54,1.12,1.12,'mq-'+o.key,(a,w,h)=>{a.fillStyle=o.mbg;a.beginPath();a.arc(w/2,h/2,w/2-4,0,7);a.fill();a.strokeStyle=o.rule;a.lineWidth=14;a.stroke();a.fillStyle=o.ink;a.font=`900 ${Math.round(h*.2)}px sans-serif`;a.textAlign='center';a.textBaseline='middle';a.fillText(o.l1,w/2,h*.4,w*.7);a.fillText(o.l2,w/2,h*.62,w*.7)})
   for(let i=0;i<16;i++){const a=i*tau/16;f.part('seed',.56*cos(a),2.28+.56*sin(a),.55,.03,.03,.03,[YEL,PINK,AQUA][i%3],0,0,true)}
  }else{
   f.part('box',0,2.28,.45,W,.42,.3,o.c2)
   facePlate(f,0,2.28,.605,W-.12,.34,'mq-'+o.key,marquee(o.l1+' '+o.l2,o.mbg,o.ink,o.rule))
   for(let i=0;i<9;i++){f.part('seed',-.5+i*.125,2.51,.61,.03,.03,.03,[YEL,PINK,AQUA][i%3],0,0,true);f.part('seed',-.5+i*.125,2.05,.61,.03,.03,.03,[AQUA,YEL,PINK][i%3],0,0,true)}
  }
  o.top(f)
  // lit front kick strip, so the base reads at night
  f.part('box',0,.12,Dp+.02,W-.1,.04,.02,o.stripe,0,0,true)
 }
 cab(25.75,{key:'spore',c:'#157f7a',c2:'#0d5654',stripe:LIME,mbg:'#0d3a3a',ink:'#ffd43a',rule:LIME,l1:'SPORE',l2:'SPRINT',top:f=>{f.part('half',0,2.5,.45,.7,.34,.3,LIME);for(const s of [-1,1])f.part('seed',s*.3,2.78,.45,.05,.05,.05,PINK,0,0,true)}})
 cab(27.0,{key:'gloop',c:'#5a2a9c',c2:'#3a1766',stripe:PINK,mbg:'#2a0d4a',ink:'#b6ff1f',rule:PINK,l1:'GLOOP',l2:'DROP',round:true,top:f=>{f.part('dome',0,2.86,.5,.35,.3,.35,PINK);f.part('seed',0,3.2,.5,.06,.06,.06,YEL,0,0,true)}})
 {
  // Moon Marbles: a low table cabinet with a tilted lit playfield and an upright backbox with a star crown
  const f=frame(39.94,FL,28.25,PI),W=1.1
  f.part('box',0,.016,.6,W+.18,.006,1.22,'#140a24')
  f.part('box',0,.5,.55,W,.98,1.0,'#c9631a')
  f.part('box',0,.05,.6,W+.06,.1,1.1,'#1c0f30')
  // Coin door on Moon Marbles front apron
  f.part('box',0,.48,1.06,.42,.38,.03,'#180d2c')
  for(const s of [-1,1])f.part('box',s*.08,.56,1.08,.044,.054,.012,'#ff9438',0,0,true)
  const pf=f.plane(0,1.0,.75,-1.0)
  pf.p('box',0,0,0,W-.1,1.05,.06,'#150d24')
  ppl(f,pf,-1.0,0,0,.04,.92,.98,'scr-moon',screenPaint.moon)
  for(const [a,b] of [[-.2,.1],[.2,.2],[0,-.2]])pf.p('seed',a,b,.07,.08,.08,.05,CORAL,0,false)
  f.part('box',0,1.7,.1,W,1.35,.3,'#8f420e')
  f.part('box',0,2.0,.26,W-.1,.5,.04,'#150d24')
  facePlate(f,0,2.05,.285,W-.16,.38,'mq-moon',marquee('MOON MARBLES','#16165a','#ffd43a',TAN))
  for(let i=0;i<9;i++){f.part('seed',-.5+i*.125,2.29,.29,.03,.03,.03,[YEL,PINK,AQUA][i%3],0,0,true);f.part('seed',-.5+i*.125,1.81,.29,.03,.03,.03,[AQUA,YEL,PINK][i%3],0,0,true)}
  f.part('spire',0,2.62,.1,.34,.5,.2,YEL,0,0,true)
  for(const s of [-1,1])f.part('seed',s*.4,2.4,.1,.07,.07,.07,PINK,0,0,true)
  f.part('box',0,.12,1.07,W-.1,.04,.02,YEL,0,0,true)
  for(const s of [-1,1]){f.part('post',s*.32,1.05,1.04,.04,.1,.04,'#ddd',0,PI/2);f.part('seed',s*.32,1.05,1.12,.06,.06,.06,s<0?'#ff3b4f':AQUA)}
 }

 // =====================================================================================================
 // GREETING POCKET: "Jinglebop", the Midway host, stands in a lit ring at (30.4, 26.9) facing the lifts, inside a stanchion cordon; the wrangler (escort) stands at the east gate.
 // Costume read: neck ring seam, back zip with a pull tab, wrist cuffs with straps, a mesh smile panel, ventilation grille, boot tops, and a lanyard staff badge.
 // =====================================================================================================
 {
  const HX=30.4,HZ=26.9
  put('post',HX,FL+.01,HZ,1.1,.02,1.1,'#12586a')
  put('post',HX,FL+.022,HZ,.82,.012,.82,'#1c3a6e')
  put('band',HX,FL+.03,HZ,1.12,1.12,1.0,'#ffcf4a',PI/2,0,0,true)
  put('band',HX,FL+.03,HZ,1.3,1.3,1.0,PINK,PI/2,0,0,true)
  for(let k=0;k<8;k++){const a=k*tau/8;put('box',HX+.46*cos(a),FL+.03,HZ+.46*sin(a),.5,.012,.07,[YEL,AQUA][k%2],0,-a,0,true)}
  // cordon: eight stanchions, ropes between them, a gap on the west (lift) side where the guests come in
  const SR=1.38,posts=[]
  for(let k=0;k<8;k++){const a=k*tau/8+PI/8;posts.push([HX+SR*cos(a),HZ+SR*sin(a),a])}
  posts.forEach(([x,z],k)=>{if(k===4)return;put('post',x,FL+.004,z,.14,.008,.14,'#140a24');put('post',x,FL+.45,z,.03,.9,.03,BRASS);put('post',x,FL+.02,z,.09,.04,.09,BRASS2);put('seed',x,FL+.93,z,.06,.06,.06,k%2?PINK:YEL,0,0,0,true)})
  for(let k=0;k<8;k++){const a1=posts[k],a2=posts[(k+1)%8];if(k===3||k===4)continue;beam([a1[0],FL+.82,a1[1]],[a2[0],FL+.82,a2[1]],.014,k%2?CORAL:'#8a2a4a')}
  // the host: frame at ring centre, facing the lifts (west, a little south of north: toward (26,28.5))
  const th=Math.atan2(28.5-HZ,26-HX),f=frame(HX,FL,HZ,th)
  const TEAL2='#22b8aa',LIL='#c9a8ff'
  // Grounded contrapposto mascot stance: thick dark-plum soles flush on the ring disc (h 0.028) with forward-pointing toe domes and striped bell boots.
  f.part('post',0,.032,.02,.46,.006,.38,'#0f1c3a')                                  // contact shadow under Jinglebop
  for(const [s,fu,fv] of [[-1,-.19,.08],[1,.18,-.04]]){
   f.part('post',fu,.055,fv+.04,.185,.054,.23,'#241438')                           // rubber mascot sole seated on ring
   f.part('dome',fu,.075,fv+.12,.165,.13,.17,s>0?CORAL:'#fff1c4')                  // forward toe cap
   f.part('flute',fu,.23,fv,.16,.32,.16,s>0?CORAL:'#fff1c4')                       // striped bell boots
   f.part('post',fu,.25,fv,.165,.05,.165,s>0?'#fff1c4':CORAL)
   f.part('post',fu,.39,fv,.16,.032,.16,'#3a2850')                                 // boot-top seam
   f.part('round',s*.16,.65,fv*.5,.17,.3,.17,TEAL2)                                // puffy legs
  }
  f.part('round',.01,1.0,0,.4,.46,.36,TEAL2)                                       // big belly suit body
  f.part('post',.01,.82,0,.35,.04,.35,'#3a2850')                                   // belt seam
  f.part('post',.01,1.34,0,.2,.06,.2,'#3a2850')
  f.part('band',.01,1.4,0,.26,.26,3.0,CORAL,0,PI/2)                                // neck ruffle ring: the neck seam
  f.part('box',.01,1.05,.355,.015,.62,.02,TAN)                                     // front zip line
  for(let i=0;i<10;i++)f.part('box',.01,.78+i*.055,.36,.09,.012,.02,'#fff1c4')
  f.part('box',.32,1.02,.2,.012,.5,.12,'#ffb02e')                                  // side seam stitched panel (right)
  f.part('box',-.3,1.02,.2,.012,.5,.12,'#ffb02e')
  f.part('box',.01,1.12,-.35,.02,.7,.02,TAN)                                       // back zip
  f.part('box',.01,1.0,-.37,.05,.09,.02,YEL)                                       // pull tab
  f.part('box',-.13,1.2,.325,.16,.12,.03,'#1c1230')                                // ventilation grille on the chest
  for(let i=0;i<4;i++)f.part('box',-.13,1.16+i*.03,.34,.14,.01,.01,TEAL2)
  // head: playfully tilted big pale dome, two big eyes, mesh smile panel, a chin seam, three springy bobbles
  const ht=-.085,hcs=cos(ht),hsn=sin(ht)
  const hp=(lu,lh,lv)=>[.01+lu*hcs-(lh-1.52)*hsn,1.52+lu*hsn+(lh-1.52)*hcs,lv]
  f.part('round',...hp(0,1.78,0),.38,.4,.36,LIL,ht)
  f.part('post',.01,1.52,0,.3,.03,.3,'#3a2850')                                    // chin seam
  for(const s of [-1,1]){
   f.part('seed',...hp(s*.16,1.95,.3),.1,.1,.06,'#ffffff',ht);f.part('seed',...hp(s*.16,1.95,.345),.05,.05,.03,'#1c1230',ht)
   tube([f.at(...hp(s*.14,2.11,0)),f.at(...hp(s*.26,2.28,.02)),f.at(...hp(s*.36,2.42,.04))],.015,CORAL,false,true)
   put('seed',...f.at(...hp(s*.37,2.45,.04)),.062,.062,.062,s>0?PINK:YEL,0,0,0,true)
  }
  tube([f.at(...hp(0,2.14,0)),f.at(...hp(.04,2.31,.02)),f.at(...hp(.06,2.47,.03))],.015,CORAL,false,true)
  put('seed',...f.at(...hp(.06,2.51,.03)),.062,.062,.062,AQUA,0,0,0,true)
  for(let i=0;i<9;i++){
   const x=-.17+i*.0425,yy=1.68+.07*((x/.17)**2)
   f.part('box',...hp(x,yy,.37),.05,.06,.03,'#1c1230',ht)
   f.part('box',...hp(x,yy,.386),.03,.04,.01,'#8a7ab0',ht)                         // curved mesh smile panel
  }
  for(const s of [-1,1])f.part('seed',...hp(s*.2,1.76,.34),.045,.045,.02,PINK,ht)  // cheek dots
  // lively asymmetrical greeting arms: high joyful wave on +u side, open inviting gesture on -u side, forearm-aligned wrist cuffs and splayed coral mitts
  const v3=(a,b)=>[b[0]-a[0],b[1]-a[1],b[2]-a[2]]
  const unit3=v=>{const l=Math.hypot(...v)||1;return [v[0]/l,v[1]/l,v[2]/l]}
  const add3=(a,b,sc=1)=>[a[0]+b[0]*sc,a[1]+b[1]*sc,a[2]+b[2]*sc]
  const uAxis=unit3(v3(f.at(0,0,0),f.at(1,0,0)))
  function jArm(sh,el,hd,spread,thumbDir){
   beam(sh,el,.095,TEAL2);beam(el,hd,.088,TEAL2)
   put('seed',...sh,.13,.13,.13,TEAL2);put('seed',...el,.105,.105,.105,TEAL2)
   beam(mixPoints(el,hd,.7),mixPoints(el,hd,.86),.098,'#3a2850')                           // forearm-aligned wrist cuff
   beam(mixPoints(el,hd,.75),mixPoints(el,hd,.82),.106,YEL)                                // yellow wrist strap
   put('seed',...hd,.105,.105,.09,CORAL)
   const d=unit3(v3(el,hd))
   for(const k of [-1,0,1])put('seed',...add3(add3(hd,d,.105+(k?0:.022)),spread,k*.052),.044,.048,.044,CORAL)
   put('seed',...add3(add3(hd,d,.03),thumbDir,.095),.044,.044,.044,CORAL)
  }
  jArm(f.at(.39,1.24,.02),f.at(.74,1.44,.1),f.at(.86,1.94,.2),uAxis,[-uAxis[0],-uAxis[1],-uAxis[2]])
  jArm(f.at(-.39,1.22,.02),f.at(-.68,1.06,.14),f.at(-.64,1.32,.48),uAxis,[0,1,0])
  // lanyard and staff badge on the chest: lime strap, white badge with a tick and a red edge
  beam(f.at(-.09,1.3,.31),f.at(.01,.95,.37),.012,LIME);beam(f.at(.11,1.3,.31),f.at(.01,.95,.37),.012,LIME)
  f.part('box',.01,.88,.385,.2,.14,.02,'#ffffff')
  f.part('box',.01,.93,.395,.2,.035,.012,'#e53b4f')
  facePlate(f,.01,.86,.398,.17,.08,'badge',(a,w,h)=>{a.fillStyle='#fff';a.fillRect(0,0,w,h);a.fillStyle='#1c1230';a.font=`900 ${Math.round(h*.7)}px sans-serif`;a.textAlign='center';a.textBaseline='middle';a.fillText('STAFF',w/2,h/2,w*.9)})

  // meet-here sign west of the ring: a round lit disc on a post, with a "costumed staff" plaque
  {
   const sx=28.3,sz=27.2,fs=frame(sx,FL,sz,PI)
   fs.part('post',0,.004,0,.28,.008,.28,'#140a24')
   fs.part('post',0,.7,0,.03,1.4,.03,BRASS)
   fs.part('post',0,.05,0,.2,.1,.2,BRASS2)
   fs.part('post',0,1.65,-.02,.5,.06,.5,PLUM,0,PI/2)
   facePlate(fs,0,1.65,.02,.95,.95,'meet',(a,w,h)=>{a.fillStyle='#2e1747';a.beginPath();a.arc(w/2,h/2,w/2-4,0,7);a.fill();a.strokeStyle='#ffb845';a.lineWidth=16;a.stroke();a.fillStyle='#ffd43a';a.font=`900 ${Math.round(h*.22)}px sans-serif`;a.textAlign='center';a.textBaseline='middle';a.fillText('MEET',w/2,h*.38,w*.7);a.fillText('HERE',w/2,h*.6,w*.7);a.fillStyle='#ff5fb8';a.beginPath();for(let i=0;i<10;i++){const r=i%2?9:20,an=-Math.PI/2+i*Math.PI/5;a.lineTo(w/2+r*Math.cos(an),h*.8+r*Math.sin(an))}a.fill()})
   for(let i=0;i<14;i++){const a=i*tau/14;fs.part('seed',.5*cos(a),1.65+.5*sin(a),.03,.03,.03,.03,[YEL,PINK,AQUA][i%3],0,0,true)}
   fs.part('box',0,1.05,.07,.62,.16,.04,CREAM)
   facePlate(fs,0,1.05,.095,.58,.13,'costumed',marquee('COSTUMED STAFF','#f6ead0','#2e1747','#2e1747'))
  }
  // the wrangler (escort): a slim 1.6 m alien in a lime vest with a visor cap, lanyard, clipboard and ESCORT badge, standing at the east gate
  {
   const WX=32.3,WZ=27.2,w=frame(WX,FL,WZ,Math.atan2(28.5-WZ,26-WX))
   w.part('post',0,.004,.04,.28,.008,.24,'#140a24')
   for(const s of [-1,1]){w.part('post',s*.09,.3,0,.055,.6,.055,'#2b2a4a');w.part('box',s*.09,.03,.05,.12,.06,.22,'#1c1230')}
   w.part('round',0,.95,0,.24,.38,.17,'#3a3a6a')
   w.part('box',0,.95,.01,.42,.44,.3,'#b6ff1f')                                       // hi-vis vest
   w.part('box',0,.95,.17,.42,.05,.02,'#fff1c4');w.part('box',0,.82,.17,.42,.05,.02,'#fff1c4')
   w.part('round',0,1.4,0,.17,.2,.16,'#8fe4d8')
   w.part('post',0,1.5,.0,.185,.07,.185,'#2e1747')                                    // cap band
   w.part('box',0,1.5,.2,.2,.03,.14,'#2e1747')                                       // visor
   for(const s of [-1,1])w.part('seed',s*.07,1.4,.15,.04,.04,.03,'#1c1230')
   beam(w.at(-.1,1.22,.1),w.at(0,.95,.19),.01,'#fff');beam(w.at(.1,1.22,.1),w.at(0,.95,.19),.01,'#fff')
   w.part('box',0,.9,.215,.12,.08,.015,'#fff');w.part('box',0,.93,.225,.12,.025,.01,'#e53b4f')
   // articulated arms: right arm gestures politely toward Jinglebop's ring entrance; left arm holds the clipboard with schedule sheet
   beam(w.at(-.24,1.12,0),w.at(-.34,.96,.08),.04,'#3a3a6a');beam(w.at(-.34,.96,.08),w.at(-.42,1.08,.28),.036,'#3a3a6a')
   put('seed',...w.at(-.42,1.08,.28),.046,.046,.046,'#8fe4d8')
   beam(w.at(.24,1.12,0),w.at(.3,.94,.12),.04,'#3a3a6a');beam(w.at(.3,.94,.12),w.at(.28,1.02,.32),.036,'#3a3a6a')
   put('seed',...w.at(.28,1.02,.32),.046,.046,.046,'#8fe4d8')
   w.part('box',.28,1.05,.37,.21,.28,.02,'#ffd43a',0,-.15)
   w.part('box',.28,1.04,.385,.17,.22,.008,'#ffffff',0,-.15)
   w.part('box',.28,1.165,.366,.08,.03,.024,BRASS2,0,-.15)
   for(const s of [-1,1]){beam(w.at(s*.08,1.55,0),w.at(s*.18,1.8,0),.012,'#2e1747');put('seed',...w.at(s*.18,1.82,0),.045,.045,.045,s>0?PINK:YEL,0,0,0,true);w.part('box',s*.19,1.42,0,.04,.16,.12,'#8fe4d8')}
   w.part('seed',0,1.42,.16,.05,.05,.03,'#ffffff')
  }
 }
 // =====================================================================================================
 // PERFORMER ENTRANCE: timber-and-brass stage-door arch with gathered velvet curtains, porthole swing doors, warm flanking sconces and threshold mat.
 // Mounted proud of the north return wall (south face z 34.82) on the bandstand's west flank (x 26.02..27.46); clear walk-through width 1.14 m (>= 1.1 m).
 // =====================================================================================================
 {
  const fd=frame(26.74,FL,34.82,-PI/2),TIMB='#5b3120',VELV='#8a1d4b',VELV2='#631236'
  // Recessed backstage shadow box, warm corridor transom glow, and double swing doors with amber portholes
  fd.part('box',0,1.22,.016,1.32,2.44,.03,'#170a28')
  fd.part('box',0,2.35,.04,1.2,.05,.02,'#ffcf82',0,0,true)
  for(const s of [-1,1]){
   fd.part('box',s*.305,1.15,.046,.59,2.28,.036,'#3b1c54')                        // swing-door leaf
   fd.part('box',s*.305,.62,.066,.46,.72,.016,'#28103c')                          // lower recessed panel
   fd.part('box',s*.305,.16,.068,.54,.22,.016,BRASS2)                             // brass kick plate
   fd.part('box',s*.305,1.02,.082,.38,.045,.035,BRASS)                            // brass push bar
   fd.part('post',s*.3,1.62,.066,.13,.024,.13,BRASS,0,PI/2)                       // porthole bezel
   fd.part('post',s*.3,1.62,.076,.098,.02,.098,'#ffd588',0,PI/2,true)             // warm backstage porthole glow
  }
  fd.part('box',0,1.15,.068,.02,2.28,.02,'#170a28')                               // centre meeting stile
  // Heavy timber-and-brass jamb pilasters (inner structural width 1.24 m, outer 1.44 m: x 26.02..27.46)
  for(const s of [-1,1]){
   fd.part('box',s*.67,1.2,.11,.1,2.4,.22,TIMB)
   fd.part('box',s*.67,.08,.125,.13,.16,.25,BRASS2)                               // grounded brass plinth shoe
   fd.part('box',s*.67,.17,.12,.115,.03,.24,BRASS)
   fd.part('box',s*.67,1.24,.222,.026,1.94,.014,BRASS)                            // front brass inlay
   fd.part('box',s*.67,2.36,.135,.14,.1,.27,BRASS)                                // capital bracket
  }
  // Timber-and-brass stage-door lintel (h 2.36..2.60) with PERFORMERS · STAFF marquee, crowned by arched brass pediment (h 2.60..2.96)
  fd.part('box',0,2.48,.12,1.48,.24,.24,TIMB)
  fd.part('box',0,2.36,.24,1.48,.03,.03,BRASS)
  fd.part('box',0,2.6,.24,1.48,.03,.03,BRASS)
  fd.part('box',0,2.48,.225,1.32,.21,.05,PLUM)
  facePlate(fd,0,2.48,.254,1.24,.17,'staff',marquee('PERFORMERS · STAFF','#7a183a','#ffd43a','#ffb845'))
  fd.part('half',0,2.6,.12,1.44,.36,.2,PLUM)
  for(let k=0;k<11;k++){
   const a=.1+(PI-.2)*k/10
   fd.part('box',.7*cos(a),2.6+.36*sin(a),.22,.16,.05,.04,BRASS,Math.atan2(-.36*cos(a),.7*sin(a)))
  }
  for(let k=0;k<7;k++){
   const a=.2+(PI-.4)*k/6
   fd.part('seed',.61*cos(a),2.6+.3*sin(a),.235,.032,.032,.032,k%2?YEL:'#ffcf78',0,0,true)
  }
  fd.part('seed',0,2.99,.2,.065,.065,.065,'#ffb845',0,0,true)                     // arch crown beacon
  // Gathered velvet backstage curtains tucked tight against the jambs (inner edges +/- 0.57 -> clear width 1.14 m) + scalloped valance
  fd.part('post',0,2.33,.18,.024,1.28,.024,BRASS,PI/2)
  for(const s of [-1,1]){
   fd.part('post',s*.605,1.18,.14,.036,2.28,.055,VELV)
   fd.part('post',s*.632,1.18,.185,.032,2.28,.045,VELV2)
   fd.part('box',s*.615,1.12,.17,.085,.045,.11,BRASS)                             // brass tie-back cinch
   fd.part('seed',s*.595,1.06,.21,.028,.04,.028,'#ffb845',0,0,true)               // gold tassel tip
  }
  for(let i=0;i<5;i++)fd.part('half',-.48+i*.24,2.33,.19,.24,.11,.045,i%2?VELV2:VELV,PI)
  // Two warm backstage wall sconces flanking the stage-door arch (clear of the west stage pillar at x 27.48)
  for(const s of [-1,1]){
   fd.part('box',s*.65,2.0,.225,.07,.13,.02,BRASS2)
   beam(fd.at(s*.65,2.0,.23),fd.at(s*.65,2.06,.3),.014,BRASS)
   fd.part('post',s*.65,2.04,.3,.05,.025,.05,BRASS2)
   fd.part('seed',s*.65,2.11,.3,.062,.076,.062,'#ffd480',0,0,true)
   fd.part('spire',s*.65,2.2,.3,.078,.055,.078,BRASS2)
  }
  // Thin cart-safe backstage threshold mat & brass threshold bar guiding performers cleanly onto the floor
  fd.part('box',0,.007,.05,1.24,.014,.08,BRASS)
  fd.part('box',0,.006,.45,1.36,.012,.76,'#24113a')
  fd.part('box',0,.013,.81,1.36,.008,.045,BRASS)
  for(const s of [-1,1])fd.part('box',s*.66,.013,.45,.045,.008,.76,BRASS)
  for(const vv of [.28,.45,.62])fd.part('box',0,.013,vv,1.18,.006,.045,VELV)
 }

 // =====================================================================================================
 // BUNTING: two strings hung from the ceiling (y 11.3): a triangular-flag line and a festoon of lit bulbs. Overhead only, 2.4 m clear of every aisle.
 // =====================================================================================================
 function bunt(a,b,sag,nflag,flags=true){
  const N=28,pts=[]
  for(let i=0;i<=N;i++){const t=i/N;pts.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-sag*4*t*(1-t),a[2]+(b[2]-a[2])*t])}
  for(let i=0;i<N;i++)beam(pts[i],pts[i+1],.01,'#3a2850')
  for(const p of [a,b])beam([p[0],11.3,p[2]],p,.008,'#6a5a8a')
  const cols=[CORAL,YEL,AQUA,VIO,LIME,PINK]
  for(let k=0;k<nflag;k++){
   const t=(k+.5)/nflag,i=Math.min(N-1,Math.floor(t*N)),fr=t*N-i
   const p=[pts[i][0]+(pts[i+1][0]-pts[i][0])*fr,pts[i][1]+(pts[i+1][1]-pts[i][1])*fr,pts[i][2]+(pts[i+1][2]-pts[i][2])*fr]
   const ang=Math.atan2(b[2]-a[2],b[0]-a[0])
   if(flags)put('tri',p[0],p[1],p[2],.3,.38,.02,cols[k%6],0,ang,PI)
   else put('seed',p[0],p[1]-.06,p[2],.06,.07,.06,k%2?'#ffe3a0':'#ffbd5c',0,0,0,true)
  }
 }
 bunt([26.6,9.5,26.0],[38.2,9.45,26.0],.4,30)
 bunt([27.4,9.2,24.5],[38.2,9.1,31.6],.5,28,false)

 // =====================================================================================================
 // NIGHT (guide section 12): warm pool at the stage front, coral and teal under the Pulse tree, cabinets glow in pink and teal, a lilac pool in the ring.
 // Shown with the Night button only (group night1).
 // =====================================================================================================
 {
  const pm={}
  const pmat=rgb=>pm[rgb]??=(()=>{
   const cv=document.createElement('canvas');cv.width=cv.height=128
   const a=cv.getContext('2d'),g=a.createRadialGradient(64,64,0,64,64,64)
   g.addColorStop(0,`rgba(${rgb},0.8)`);g.addColorStop(.5,`rgba(${rgb},0.3)`);g.addColorStop(1,`rgba(${rgb},0)`)
   a.fillStyle=g;a.fillRect(0,0,128,128)
   const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace
   return new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-2})
  })()
  const disc=new T.CircleGeometry(1,24)
  const N=group('night1')
  const pool=(x,z,r,rgb,y=FL)=>{const m=new T.Mesh(disc,pmat(rgb));m.position.copy(V(x,y+.03,z));m.rotation.x=-PI/2;m.scale.setScalar(r);N.add(m)}
  const lamp=(x,y,z,col,pw,range)=>{const l=new T.PointLight(col,pw,range,2);l.position.copy(V(x,y,z));N.add(l)}
  // stage: front pool on the floor, a warm spot over the bandleader, cool and warm side lights
  pool(31.4,30.3,3.0,'255,190,100');pool(28.9,30.6,1.8,'255,95,184');pool(33.9,30.6,1.8,'42,200,255')
  lamp(31.4,9.0,31.0,'#ffcf8a',14,9);lamp(28.6,8.6,32.4,'#ff9cd0',7,6);lamp(34.2,8.6,32.4,'#8fd8ff',7,6)
  // cabinets: the carpet is lit in teal, violet and amber
  pool(37.6,25.8,1.8,'80,230,200');pool(37.6,27.0,1.8,'190,110,255');pool(37.4,28.3,1.8,'255,170,60')
  lamp(37.8,8.2,27.0,'#c9a0ff',9,6)
  // greeter ring
  pool(30.4,26.9,2.4,'255,200,120');pool(30.4,26.9,1.5,'255,110,190')
  lamp(30.4,8.2,26.9,'#ffe2b8',10,6)
  // lobby edge, performer stage-door sconces and the blade sign
  pool(27.6,29.2,2.0,'255,190,110');pool(26.74,34.2,1.5,'255,185,95')
  lamp(27.9,8.6,32.6,'#ffd9a0',6,5);lamp(26.74,8.2,34.3,'#ffcf80',6,4.5)
 }
 group('midway1')
}
