// Back-of-house overhaul seat: basin. Called once from boh.mjs before ctx.finish().
// The Freight Basin: a working harbour tucked under the ridge where the Tanglefin lands on water (guide §6, §3, §5, §15).
// Reading order from the freight road: working stone-and-timber quay (the 30%), soft planted banks and the breakwater
// ridge (the 60%), one coral and amber accent in lamps, buoys and the lighthouse (the 10%).
// Coordinates are plan metres: x east, height, north. ANCHOR.basin is [x,z,w,d] with the origin at the south-west corner.
import {quayTimber} from './painted-finishes.mjs'
import * as T from 'three'
import {V,ctx,cos,sin,tau} from '../core/scene-context.mjs'
import {randomAt} from '../core/random.mjs'

// Mirrors ANCHOR in boh.mjs (not imported: boh.mjs imports this module). Keep the two in step.
const [X0,Z0,BW,BD]=[-150,80,36,32], X1=X0+BW, Z1=Z0+BD
const [HX,HZ]=[-132,96], [LX,LZ]=[11.5,22.5]
// The park ground (model.mjs site()) tops out at y -0.10 and would bury a -0.6 surface, so the water sits just above it.
// Integrator: cut the ground boxes here, then set WY=-0.6 and QY=0.0 and the whole basin follows.
const WY=-0.6, QY=0, DIP=-.06
const ST=['#353651','#50426d','#614d77','#7f6685','#947e98'], SAND='#eab98d'
const TIM=['#7a4d3e','#9a6446','#be8565','#e3bd8a'], CORAL='#ff7583', MINT='#4cd6c5', AMB='#ffb845', CREAM='#fff1c4'
const LEAF=[['#245656','#2f8f86','#75d9b4'],['#3a3f7a','#5a58a8','#b79ae0'],['#8a3f66','#d05f84','#ffb0a8']]
let put,box,pad,beam,tube,sign,k=0
const H=(v,n=3)=>((Math.floor(v)%n)+n)%n

const R=()=>randomAt(++k+907)
const OFX=-106.4,OFZ=97.5, LHX=-125.7, LHZ=Z1+2
const pick=a=>a[Math.floor(R()*a.length)]
const lean=(m,a)=>[-m*sin(a),-m*cos(a)]
const grp=n=>ctx.groups[n]||ctx.group(n)
const mesh=(geo,mat,x,y,z,rx=0,ry=0,rz=0)=>{const o=new T.Mesh(geo,mat);o.position.copy(V(x,y,z));o.rotation.set(rx,ry,rz);grp('Basin').add(o);return o}
// Baked enamel panels, fabric and ripples share two draws. All coordinates are plan metres.
const GOLD='#ffbd39', SUN='#ffe580', BRONZE='#b5602b', INK='#291f46', PLUM='#5a3b76', BLUE='#146182', TEAL='#08ceca'
let tint,fire
function surfaces(name,lit=false){
 const pos=[],col=[],idx=[]
 function panel(pts,ink){
   const base=pos.length/3
   for(let i=0;i<pts.length;i++){
     const [x,y,z]=pts[i],c=new T.Color(Array.isArray(ink)?ink[i]:ink)
     pos.push(x,y,-z);col.push(c.r,c.g,c.b)
     if(i>=2)idx.push(base,base+i-1,base+i)
   }
 }
 panel.flush=()=>{
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   geo.setAttribute('color',new T.Float32BufferAttribute(col,3))
   geo.setIndex(idx);geo.computeVertexNormals()
   const material={vertexColors:true,side:T.DoubleSide}
   const m=lit?new T.MeshBasicMaterial(material):new T.MeshStandardMaterial({...material,flatShading:true,roughness:.77,emissive:'#0c0920'})
   const node=mesh(geo,m,0,0,0);node.name=name
 }
 return panel
}
const polar=(x,y,z,a,r,d=r)=>[x+cos(a)*r,y,z+sin(a)*d]
function turn(x,y,z,rows,n=8,paint=tint,phase=0){
 for(let j=1;j<rows.length;j++){
   const [h,r,lo,d=r]=rows[j-1],[h1,r1,hi,d1=r1]=rows[j]
   for(let i=0;i<n;i++){
     const a=phase+tau*i/n,b=a+tau/n
     const p=[polar(x,y+h,z,a,r,d),polar(x,y+h,z,b,r,d),polar(x,y+h1,z,b,r1,d1),polar(x,y+h1,z,a,r1,d1)]
     if(!r)paint(p.slice(1),[lo,hi,hi])
     else if(!r1)paint(p.slice(0,3),[lo,lo,hi])
     else paint(p,[lo,lo,hi,hi])
   }
 }
}
function band(x,y,z,r,w,c,vertical=false,ry=0){
 const point=(a,b)=>vertical?[x+b*cos(a)*cos(ry),y+b*sin(a),z+b*cos(a)*sin(ry)]:polar(x,y,z,a,b)
 for(let i=0;i<14;i++){
   const a=i*tau/14,b=a+tau/14
   tint([point(a,r-w),point(a,r+w),point(b,r+w),point(b,r-w)],c)
 }
}
const ring=(x,y,z,r,ry=0)=>band(x,y,z,r,.036,AMB,true,ry)
function shade(x,y,z,r,d,c='#443451'){
 const edge=Array.from({length:10},(_,i)=>polar(x,y,z,i*tau/10,r,d))
 tint(edge,c)
}
function jewel(x,y,z,r,h,c,lit=true){
 turn(x,y,z,[[-h,0,lit?SUN:BRONZE],[0,r,c],[h*.52,r*.7,c],[h,0,CREAM]],5,lit?fire:tint)
}
// Zero-draw-call faceted tube swept into tint/fire for ropes, rails, bridge arches and stalks.
function sculptTube(pts,rfn,cfn,seg=6,smooth=true,draw=tint){
 const curve=smooth?new T.CatmullRomCurve3(pts.map(p=>V(...p))):new T.CurvePath()
 if(!smooth)for(let i=1;i<pts.length;i++)curve.add(new T.LineCurve3(V(...pts[i-1]),V(...pts[i])))
 const steps=Math.max(4,smooth?pts.length*4:pts.length*2),rings=[]
 let nrm=null
 for(let i=0;i<=steps;i++){
   const s=i/steps,p=curve.getPointAt(s),t=curve.getTangentAt(s)
   if(!nrm){const ref=Math.abs(t.y)>.92?new T.Vector3(1,0,0):new T.Vector3(0,1,0);nrm=ref.sub(t.clone().multiplyScalar(ref.dot(t))).normalize()}
   else nrm=nrm.sub(t.clone().multiplyScalar(nrm.dot(t))).normalize()
   const b=new T.Vector3().crossVectors(t,nrm),r=typeof rfn==='function'?rfn(s):rfn,ring=[]
   for(let k=0;k<seg;k++){
     const a=k*tau/seg,o=nrm.clone().multiplyScalar(cos(a)*r).addScaledVector(b,sin(a)*r)
     const c=typeof cfn==='function'?cfn(s,k,o.y/(r||1)):cfn
     ring.push([[p.x+o.x,p.y+o.y,-(p.z+o.z)],c])
   }
   rings.push(ring)
 }
 for(let i=1;i<rings.length;i++)for(let k=0;k<seg;k++){
   const k1=(k+1)%seg,[p0,c0]=rings[i-1][k],[p1,c1]=rings[i-1][k1],[p2,c2]=rings[i][k1],[p3,c3]=rings[i][k]
   draw([p0,p1,p2,p3],[c0,c1,c2,c3])
 }
}
// Chunky spiral mooring rope coil seated flush on deck (0 extra draw calls).
function ropeCoil(x,y,z,rOuter=.36,turns=3.5,rTube=.042,colA='#ffd469',colB='#c77c30'){
 shade(x,y+.006,z,rOuter+.06,rOuter+.06,'#322347')
 for(let layer=0;layer<2;layer++){
   const pts=[],n=Math.round(turns*14),r0=layer?.11:.09,r1=layer?rOuter*.76:rOuter
   for(let i=0;i<=n;i++){
     const s=i/n,a=s*turns*tau+layer*.8,r=r0+(r1-r0)*s
     pts.push([x+cos(a)*r,y+rTube*(.85+layer*1.35)+.006*sin(a*3),z+sin(a)*r])
   }
   sculptTube(pts,rTube,(s,k,ny)=>((Math.floor(s*turns*12)+k)%2)?(ny>0?colA:colB):(ny>0?'#ffea9e':'#a86424'),5,true)
 }
}
// Bulged low-poly wooden harbor barrel with brass hoops (0 extra draw calls).
function barrel(x,y,z,r=.28,h=.68,body='#8c4e3c',hoop=GOLD,lid='#c99062'){
 shade(x,y+.008,z,r*1.16,r*1.16,'#342449')
 const dk='#5a312c',md='#a56348'
 turn(x,y,z,[[0,0,dk],[0,r*.84,dk],[.08*h,r*.92,body],[.13*h,r*.96,hoop],[.19*h,r*.96,BRONZE],[.48*h,r*1.04,md],[.54*h,r*1.06,hoop],[.60*h,r*1.04,body],[.84*h,r*.93,hoop],[.90*h,r*.88,dk],[h,r*.86,body],[h,r*.75,dk],[.94*h,r*.74,lid],[.94*h,0,lid]],9)
}
// Low sculpted plum-and-brass harbor lantern bollard (0 extra draw calls).
function lanternBollard(x,y,z,glowCol=MINT){
 shade(x,y+.008,z,.32,.32,'#342449')
 turn(x,y,z,[[0,.24,INK],[.11,.22,BRONZE],[.16,.18,GOLD],[.22,.14,PLUM],[.56,.13,PLUM],[.62,.19,BRONZE],[.67,.2,GOLD],[.69,.15,INK]],8)
 turn(x,y,z,[[.69,.12,glowCol],[.84,.145,'#fffbd6'],[.96,.12,glowCol]],6,fire)
 for(let i=0;i<4;i++){
   const a=i*tau/4+tau/8
   beam([x+.145*cos(a),y+.67,z+.145*sin(a)],[x+.145*cos(a),y+.99,z+.145*sin(a)],.022,BRONZE)
 }
 turn(x,y,z,[[.97,.21,GOLD],[1.02,.23,CORAL],[1.14,.14,CORAL],[1.19,0,SUN]],8)
}
// Small markers use five-sided cut glass instead of full UV spheres.
function reduced(kind,x,y,z,w,h,d,c,rx=0,ry=0,rz=0,lit=false){
 if(kind==='seed'&&w<=.26)return jewel(x,y,z,w,h,c,lit)
 if(kind==='band'&&rx===Math.PI/2)return band(x,y,z,w,Math.max(.028,.033*d),c)
 if(kind==='dome'&&w<=.8&&!rx&&!rz){
   turn(x,y,z,[[0,0,c],[0,w,c,d],[h*.72,w*.75,c,d*.75],[h,0,c]],8,lit?fire:tint)
   return
 }
 ctx.put(kind,x,y,z,w,h,d,c,rx,ry,rz,lit)
}
// Sloped slab: runs along z (axis 'z', rising toward +z when y1>y0) or along x. Centre line at c, width w across.
function slab(axis,a0,a1,c,w,y0,y1,th,col){
 const len=Math.hypot(a1-a0,y1-y0), ang=Math.atan2(y1-y0,a1-a0), m=(a0+a1)/2, my=(y0+y1)/2-th/2*Math.cos(ang)
 if(axis==='z')box(c,my,m,w,th,len,col,ang,0,0);else box(m,my,c,len,th,w,col,0,0,ang)
}

// ---------------------------------------------------------------- water
function water(){
 // A crystalline low-poly mosaic: jewel-teal shallows, faceted checker depth shifts,
 // peacock shadows beneath the hull & gangways, and warm segmented porthole reflections.
 const clamp=v=>Math.min(1,Math.max(0,v))
 const cell=(x,z,id,checker)=>{
   const edge=Math.min(x-X0,X1-x,z-Z0,Z1-z)
   const depth=clamp((edge-1.1+.45*sin(1.6*x+z))/6.8)
   const under=clamp((1.38-Math.hypot((x-HX)/6.7,(z-HZ-1.5)/12.2))*3)
   const bridge=x<-114.1&&x>-128&&Math.min(Math.abs(z-86.2+(x+114.6)*.21),Math.abs(z-98-(x+114.6)*.04))<1.12
   const shallow=clamp((2.8-Math.min(X1-x,Math.abs(z-84.8)))/2.8)
   const base=new T.Color('#2ef0db').lerp(new T.Color('#047da8'),depth).lerp(new T.Color('#073254'),under)
   base.lerp(new T.Color('#5efce5'),shallow*.22)
   base.lerp(new T.Color('#163464'),bridge?.66:edge<.7?.46:0)
   const facet=(checker?.93:1.07)*(.68+.58*randomAt(id))
   return {p:[x,WY,z],c:base.multiplyScalar(facet)}
 }
 const grid=Array.from({length:41},(_,j)=>Array.from({length:34},(_,i)=>{
   const id=i+41*j
   return cell(X0+BW*i/33+(i&&i<33?(randomAt(id+11)-.5)*.54:0),Z0+BD*j/40+(j&&j<40?(randomAt(id+255)-.5)*.34:0),id,(i+j)%2)
 }))
 for(let j=1;j<grid.length;j++)for(let i=1;i<grid[j].length;i++){
   const v=[grid[j-1][i-1],grid[j-1][i],grid[j][i],grid[j][i-1]]
   if((j+i)%2)v.push(v.shift())
   tint(v.map(q=>q.p),v.map(q=>q.c))
 }
 const channel=[[Z1,-124.5,-117.5],[118,-124.5,-117.5],[125,-123.7,-116.6],[132,-123.2,-116.3],[138.5,-121.8,-117.2]]
 for(let j=1;j<channel.length;j++)for(let i=0;i<4;i++){
   const at=(n,k)=>{const [z,l,r]=channel[n];return [l+(r-l)*k/4,WY,z]}
   const c=['#34d4ca','#149ab8','#075684','#1398ac','#5cf2ca']
   tint([at(j-1,i),at(j-1,i+1),at(j,i+1),at(j,i)],[c[i],c[i+1],c[i+1],c[i]])
 }
 // Pennant-shaped reflected facets aligned across the camera sightline.
 function flash(x,z,w,d,col,y=.017,draw=tint){
   const pt=(u,v)=>[x+.57*u-.82*v,WY+y,z+.82*u+.57*v]
   draw([pt(-w,0),pt(-.11*w,d),pt(.6*w,.33*d),pt(w,-.24*d),pt(-.25*w,-d)],col)
 }
 for(let i=0;i<580;i++){
   const x=X0+1+randomAt(521+i)*34,z=Z0+1+randomAt(1960+i)*30
   if(Math.hypot((x-HX)/5.1,(z-HZ-1.5)/10)<1)continue
   const c=['#12a6b8','#29e6dc','#126a8f','#38ccd9','#2386ad','#0d527d','#66f2df'][i%7]
   flash(x,z,.16+randomAt(i)*.62,.032+randomAt(i+90)*.14,c,.006+.006*randomAt(i))
   if(i%5===0)flash(x+.09,z-.15,.09+randomAt(i)*.3,.03,i%10?'#94f8eb':'#eeffff',.022,fire)
 }
 // Graphic sunlit aqua diamond tiles in the near foreground lagoon (between Quib's launch and the near gangway).
 for(let i=0;i<36;i++){
   const x=-121.5+randomAt(i+701)*7.0,z=82.0+randomAt(i+809)*8.5
   if(Math.hypot(x+119.2,z-83.6)<1.6)continue
   flash(x,z,.32+randomAt(i+911)*.46,.14+randomAt(i+947)*.18,i%3?'#1fd6cb':i%2?'#0a8aaa':'#59f2df',.011)
 }
 for(let i=0;i<38;i++)flash(-120.5+randomAt(i)*2.4-1.2,113+i*.68,.38+randomAt(i),.065,i%3?'#60e4d6':'#d8fcd4',.018,i%4?tint:fire)
 // Warm segmented honey-amber reflections from Tanglefin's three portholes dancing toward the east quay.
 for(const [x,z] of [[-127,92],[-126,96.6],[-126,101]]){
   for(let i=0;i<30;i++){
     const t=.042+i*.0195, u=x+(-110.8-x)*t, v=z+(81.5-z)*t
     const w=(.22+.46*randomAt(i+z))*(1-.28*t), a=(randomAt(i+x)-.5)*.48
     flash(u+a,v+a,w*1.48,.16,i%3?'#c97b38':'#e8923f',.025)
     if(i%5!==0)flash(u+a,v+a,w*1.08,.105,i%4?'#ffc938':'#fffab8',.032+.001*i,fire)
     if(i%3===0)flash(u+a*.4,v+a*.4,w*.56,.055,'#fffee0',.038+.001*i,fire)
   }
 }
 // Soft coral-rose bounce reflections beneath both pink gangways & lavender glint beneath Quib's tender.
 for(const [z0,z1] of [[86.2,89.0],[98.0,97.5]]){
   for(let i=0;i<16;i++){
     const t=.08+i*.054, u=-114.6+(-126.5+114.6)*t, v=z0+(z1-z0)*t+(randomAt(i+z0)-.5)*.65
     flash(u,v,.26+.28*randomAt(i+41),.085,i%2?'#cf5e85':'#f28da4',.019)
   }
 }
 for(let i=0;i<12;i++){
   const u=-119.2+(randomAt(i+301)-.5)*2.2, v=83.6+(randomAt(i+331)-.5)*3.4
   flash(u,v,.24+.22*randomAt(i+351),.075,i%3?'#7a57b2':'#ffcf54',.02,i%4===0?fire:tint)
 }
 // Scalloped waterline foam edging along the Berth 6 pontoon & east quay pilings.
 for(let i=0;i<26;i++){
   const fx=-141.2+i*.82
   flash(fx,84.88+(i%2)*.06,.34,.065,i%2?'#dcfef8':'#8cebe0',.028,fire)
 }
 for(let i=0;i<16;i++){
   const fz=84.2+i*1.65
   flash(-114.28,fz,.14,.28,i%2?'#ccfbf4':'#78e4dc',.026,fire)
 }
}
function wake(x,z,r,d,angle=0,bow=false){
 for(let k=0;k<2;k++)for(let i=0;i<32;i++){
   if(randomAt(i+k*45+x)<.2+k*.28)continue
   const p=(n,m)=>{
     const a=n*tau/32,u=(r+m)*cos(a),v=(d+m)*sin(a)
     return [x+cos(angle)*u-sin(angle)*v,WY+.048+k*.006,z+sin(angle)*u+cos(angle)*v]
   }
   const m=k*.42+.045*sin(i*1.4)
   fire([p(i,m),p(i+.42,m+.095),p(i+1.15,m),p(i+.55,m-.038)],k?'#8ef2e5':'#f4fffc')
 }
 if(bow){
   const c=cos(angle),s=sin(angle)
   const pt=(u,v)=>[x+c*u-s*v,WY+.056,z+s*u+c*v]
   for(const dir of [-1,1]){
     for(let i=0;i<6;i++){
       const u=r*.92-i*.36, v=dir*(d*.42+i*.22)
       fire([pt(u+.18,v-.05*dir),pt(u-.16,v+.12*dir),pt(u-.34,v+.04*dir),pt(u-.04,v-.10*dir)],i<3?'#ffffff':'#9cf5ea')
     }
   }
 }
}

// ---------------------------------------------------------------- quay
function wall(axis,f,u0,u1,wd,skip=[]){
 for(let c=0;c<5;c++){
   const yb=QY-1.24+c*.22, h=.22, off=.07*(4-c)
   for(let u=u0;u<u1-.01;){
     const L=Math.min(u1-u,1.4+R()*2.5), mid=u+L/2
     if(!skip.some(([a,b])=>mid>a&&mid<b)){
       const col=c<1?'#2b3550':c<=2?'#2a6a6e':pick([ST[1],ST[2],ST[3],ST[2]]), fc=f+wd*off-wd*.6
       if(axis==='x')box(mid,yb+h/2,fc,L-.05,h-.02,1.2,col);else box(fc,yb+h/2,mid,1.2,h-.02,L-.05,col)
     }
     u+=L
   }
 }
 // dressed coping stones, a hand's width proud of the face
 for(let u=u0;u<u1-.01;){
   const L=Math.min(u1-u,1.9+R()*1.4), mid=u+L/2
   if(!skip.some(([a,b])=>mid>a&&mid<b)){
     if(axis==='x')box(mid,QY-.07,f-wd*.35,L-.04,.18,.9,ST[4]);else box(f-wd*.35,QY-.07,mid,.9,.18,L-.04,ST[4])
   }
   u+=L
 }
}
function piles(axis,f,u0,u1,wd,skip=[]){
 for(let u=u0+1.5;u<u1;u+=3){
   if(skip.some(([a,b])=>u>a&&u<b))continue
   const p=f+wd*.3, x=axis==='x'?u:p, z=axis==='x'?p:u
   put('post',x,-.35,z,.17,1.9,.17,TIM[H(u/3,2)])
   put('dome',x,.6,z,.2,.12,.2,H(u/3)===0?CORAL:TIM[3])
 }
 // waling rail at the waterline, scuffed and wet, kept clear of skipped openings like the slipway
 let segs=[[u0,u1]]
 for(const [a,b] of skip)segs=segs.flatMap(([s,e])=>b<=s||a>=e?[[s,e]]:[...(s<a?[[s,a]]:[]),...(b<e?[[b,e]]:[])])
 for(const [s,e] of segs){
   if(e-s<.2)continue
   if(axis==='x')box((s+e)/2,WY+.22,f+wd*.38,e-s,.16,.14,TIM[0]);else box(f+wd*.38,WY+.22,(s+e)/2,.14,.16,e-s,TIM[0])
 }
}
function bollard(x,z,col=CORAL){
 put('post',x,QY+.3,z,.26,.6,.26,'#3b3358');put('post',x,QY+.62,z,.38,.12,.38,col)
 put('dome',x,QY+.66,z,.3,.2,.3,col)
}
function cleat(x,y,z,ry=0){ // compact marine horn cleat seated flush on deck
 box(x,y+.02,z,.24,.04,.14,'#2b3048',0,ry)
 box(x,y+.065,z,.14,.06,.08,'#3b3358',0,ry)
 box(x,y+.105,z,.40,.045,.09,AMB,0,ry)
}
function rope(x,z,r=.5,c=CREAM){ // a coil of mooring line on the deck
 for(let i=0;i<3;i++)put('band',x,QY+.04+i*.045,z,r-i*.04,r-i*.04,3.4,c,Math.PI/2)
}
function parcel(x,y,z,w,h,d,colour){
 box(x,y+h*.5,z,w,h,d,colour)
 box(x,y+h*.8,z,w+.025,.048,d+.025,INK)
 box(x,y+h*.91,z,w+.036,h*.18,d+.036,colour)
 for(const s of [-1,1]){
   box(x+s*w*.365,y+h*.5,z,.077,h+.035,d+.046,GOLD)
   box(x,y+h*.5,z+s*d*.361,w+.045,h+.032,.067,BRONZE)
   box(x+w*.5+.023,y+h*.77,z+s*d*.36,.048,.126,.115,SUN)
 }
 box(x,y+h+.046,z,.11,.09,.264,INK)
 badge((u,v,t)=>[u,v,t],x+w*.5+.02,y+h*.44,z,Math.min(h*.43,d*.28))
}
function pallet(x,y,z,cols,rot=0,n=2){
 const w=n===3?1.68:1.25
 for(const s of [-.38,0,.38])box(x+w*s,y+.066,z,.126,.125,1.06,BRONZE)
 for(let i=0;i<6;i++)box(x,y+.144,z+(i-2.5)*.18,w,.066,.156,i%2?TIM[3]:TIM[2])
 parcel(x,y+.185,z,w-.14,.48,.93,cols[0])
 parcel(x+.04,y+.702,z,w-.39,.34,.74,cols[1])
}
// Fin-crested port crew. Local u is forward, v is across the shoulders.
function crew(x,y,z,a,role,scale=1){
 const courier=role==='courier',marshal=role==='marshal',steward=role==='steward',s=scale
 const at=(u,h,v)=>[x+s*(cos(a)*u-sin(a)*v),y+s*h,z+s*(sin(a)*u+cos(a)*v)]
 const dot=(kind,u,h,v,w,b,d,c,rz=0,lit=false)=>put(kind,...at(u,h,v),w*s,b*s,d*s,c,0,a,rz,lit)
 const rod=(p,q,w,c,lit=false)=>beam(at(...p),at(...q),w*s,c,lit)
 const skin=courier?'#58d8ff':marshal?'#df84e8':'#e2a6f2'
 const fin=courier?'#2556c4':marshal?'#9c38b8':'#ff7fb8'
 const coat=courier?'#7e244c':marshal?'#ff7414':'#f3e0c2'
 if(!courier)shade(x,y+.004,z,.36*s,.32*s)
 for(const d of [-1,1]){
   const u=d*(courier?.175:.073),h=courier&&d<0?.075:0
   rod([0,.47,d*.112],[u,h+.095,d*.139],.088,INK)
   dot('post',u*.75,h+.19,d*.136,.098,.055,.098,GOLD)
   dot('round',u+.045,h+.072,d*.14,.16,.092,.106,INK)
   const elbow=[courier?-d*.11:.066,.685,d*.308]
   const hand=courier?[d*.215,.515,d*.325]:marshal?[.25,.98+d*.11,d*.48]:[.31,.92+d*.18,d*.49]
   rod([0,.826,d*.19],elbow,.084,coat)
   rod(elbow,hand,.068,courier?skin:steward?coat:PLUM)
   dot('stone',...hand,.098,.104,.092,skin)
   if(marshal){
     const end=[.41,hand[1]+.44,d*.62]
     rod(hand,end,.038,'#d0ff4e',true)
     rod(hand,[.31,hand[1]+.13,d*.52],.056,INK)
     jewel(...at(...end),.065*s,.085*s,'#f4ff9c',true)
   }
 }
 turn(x,y,z,[[.30*s,0,INK],[.30*s,.292*s,INK],[.37*s,.292*s,GOLD],[.42*s,.278*s,coat],[.84*s,.196*s,coat],[.92*s,.138*s,steward?GOLD:PLUM]],10)
 dot('round',0,.885,0,.256,.108,.272,courier?'#b82452':steward?GOLD:PLUM)
 dot('round',.034,1.14,0,.314,.318,.324,skin)
 for(const d of [-1,1]){
   dot('round',.218,1.158,d*.225,.089,.125,.064,INK)
   dot('stone',.252,1.216,d*.26,.028,.033,.025,CREAM,0,true)
   dot('stone',.212,1.03,d*.21,.064,.022,.032,'#ff95a2')
 }
 if(steward){
   // Friendly twin swept axolotl ear-frills and a third bright brow eye for the hatch steward.
   dot('round',.27,1.26,0,.052,.058,.045,INK)
   dot('stone',.295,1.275,0,.018,.02,.018,CREAM,0,true)
   for(const d of [-1,1])for(let k=0;k<3;k++){
     const ey=1.08+k*.105
     tint([at(.02,ey,d*.28),at(-.08,ey+.05,d*.50),at(-.14,ey-.03,d*.46),at(.0,ey-.05,d*.28)],[skin,fin,'#ffc4df',skin])
   }
   dot('round',.04,1.435,0,.24,.082,.265,CORAL)
   dot('stone',.21,1.395,0,.13,.032,.21,GOLD)
 }else{
   for(let j=0;j<3;j++){
     const v=(j-1)*.162,dy=j===1?.155:0
     const l=at(-.09,1.33+dy,v-.1),r=at(-.09,1.33+dy,v+.1),m=at(-.405,1.32+dy,v),t=at(-.665+Math.abs(v)*.78,1.105+dy,v*1.55),b=at(-.16,1.085,v)
     for(const side of [l,r]){
       tint([side,m,t,b],[skin,skin,fin,fin])
       tint([side,m,at(.11,1.325,v)],[skin,fin,CREAM])
     }
   }
 }
 if(courier){
   // Cross-body strap, saffron leather satchel with beveled flap & buckle, and fluttering gold-trimmed cape.
   rod([-.16,.89,-.15],[-.277,.58,.152],.032,SUN)
   dot('box',-.26,.525,.052,.175,.32,.42,'#e8781b')
   dot('box',-.294,.622,.052,.148,.182,.448,GOLD)
   dot('box',-.36,.535,.052,.042,.085,.09,SUN)
   badge(at,-.375,.60,.052,.145,CREAM)
   tint([at(-.15,.91,.15),at(-.54,.54,.23),at(-.68,.335,.13),at(-.29,.395,-.09)],['#b02b58','#8c204b','#d43d67','#6c1a40'])
   tint([at(-.15,.91,-.15),at(-.50,.56,-.20),at(-.62,.37,-.12),at(-.28,.405,.04)],['#9a2450','#751b42','#b8325b','#5b1636'])
   tint([at(-.68,.335,.13),at(-.62,.37,-.12),at(-.57,.42,-.10),at(-.63,.385,.12)],[GOLD,SUN,GOLD,BRONZE])
   dot('round',-.15,.89,.13,.065,.065,.065,GOLD)
   dot('round',-.15,.89,-.13,.065,.065,.065,GOLD)
 }else if(marshal){
   for(const d of [-1,1])rod([-.156,.82,d*.125],[-.255,.49,d*.048],.028,SUN,true)
   dot('box',.19,.62,0,.09,.07,.16,GOLD)
 }
}
function boarding(){
 // Follow the existing living bridges without replacing their geometry. Each
 // timber-and-coral deck plate rests on the crest of the tentacle with double brass rails and side lanterns.
 for(const [k,lx,qz,zs] of [[0,7,86.2,4.30668],[1,-1.5,98,6.07626]]){
   const hx=-132+(zs+1.2)*cos(.015)+.9*sin(.015),hz=96-lx,hy=2.4-.9*cos(.015)+(zs+1.2)*sin(.015)
   const pts=[[hx-1,hy-.015,hz],[hx,hy,hz],[hx+1.8,hy-.05,hz+(k?.2:-.2)],[(hx-114.6)/2,1.08-.12*k,(hz+qz)/2],[-116.2,.56,qz+.1],[-114.6,.22,qz],[-113.2,.12,qz-.08]]
   const curve=new T.CatmullRomCurve3(pts.map(p=>V(...p)))
   function deck(t,d=0,h=0){
     const v=curve.getPointAt(t)
     return [v.x,v.y+.475*(1-.35*t)+.008+h,-v.z+d]
   }
   for(let i=0;i<36;i++){
     const t=.03+i*.97/36,b=t+.97/36
     const cA=i%2?'#ff86a0':'#ff7392', cB=i%2?'#ffad99':'#f5688c'
     tint([deck(t,-.76),deck(b,-.76),deck(b,.76),deck(t,.76)],[cA,cB,cA,'#e85d84'])
     for(const d of [-1,1]){
       tint([deck(t,.70*d),deck(b,.70*d),deck(b,.77*d),deck(t,.77*d)],GOLD)
       // Timber-and-bronze beveled side skirt along each edge of the coral gangplank.
       tint([deck(t,.77*d,0),deck(b,.77*d,0),deck(b,.79*d,-.14),deck(t,.79*d,-.14)],[BRONZE,TIM[1],TIM[0],TIM[0]])
     }
     tint([deck(t,-.59,.008),deck(t+.0045,-.59,.008),deck(t+.0045,.59,.008),deck(t,.59,.008)],'#a9325a')
   }
   // Continuous lower brass mid-rail completing the double brass handrail along both gangways.
   for(const d of [-.81,.81]){
     const midPts=pts.slice(1,6).map(([px,py,pz])=>[px,py+.66,pz+d])
     sculptTube(midPts,.042,(s,idx,ny)=>ny>0?SUN:GOLD,5,true)
   }
   for(const i of [1,2,3,5]){
     const [px,py,pz]=pts[i]
     for(const d of [-.81,.81]){
       const p=pz+d
       turn(px,py,p,[[.22,.075,BRONZE],[.405,.142,GOLD],[.54,.10,SUN],[.56,0,GOLD]],6)
       turn(px,py,p,[[.62,.092,BRONZE],[.66,.106,GOLD],[.70,.092,BRONZE]],6)
       // Ornate brass side lantern gallery + glowing faceted mint crystal on every stanchion.
       turn(px,py,p,[[.97,.094,BRONZE],[1.06,.148,GOLD],[1.11,.155,SUN],[1.13,.11,BRONZE]],7)
       jewel(px,py+1.195,p,.136,.162,'#57ffe4')
       for(let m=0;m<4;m++){
         const ma=m*tau/4+tau/8
         beam([px+.12*cos(ma),py+1.09,p+.12*sin(ma)],[px+.10*cos(ma),py+1.31,p+.10*sin(ma)],.015,BRONZE)
       }
       turn(px,py+1.31,p,[[0,.12,GOLD],[.045,.075,SUN],[.08,0,BRONZE]],6)
     }
   }
   for(const d of [-1,1]){
     const z=qz+d*.81
     turn(-114.6,.015,z,[[0,.235,BRONZE],[.18,.20,GOLD],[.24,.13,SUN],[.55,.114,BRONZE]],6)
     beam([-114.6,1.27,z],[-113.27,1.133,z-.08],.054,GOLD)
     beam([-114.6,.86,z],[-113.27,.74,z-.08],.040,GOLD)
     beam([-113.27,1.133,z-.08],[-113.27,.06,z-.08],.064,BRONZE)
     turn(-113.27,0,z-.08,[[0,.19,BRONZE],[.165,.158,GOLD],[.198,.075,SUN]],6)
     turn(-113.27,1.13,z-.08,[[0,.09,BRONZE],[.055,.108,GOLD],[.105,.065,SUN],[.13,0,GOLD]],6)
   }
   // Riveted brass docking threshold shoe + coral ramp + 3 golden directional boarding triangles on the quay.
   slab('x',-113.2,-112.53,qz-.08,1.52,.438,.025,.055,CORAL)
   box(-113.18,.44,qz-.08,.12,.04,1.56,GOLD)
   for(let j=0;j<3;j++){
     const tz=qz-.44+j*.36, tx=-112.42
     tint([[tx+.22,.024,tz-.12],[tx+.22,.024,tz+.12],[tx-.06,.024,tz]],[GOLD,GOLD,SUN])
   }
   if(!k){
     const t=.731
     tint([deck(t-.018,-.17,.012),deck(t+.014,-.119,.012),deck(t+.046,.307,.012),deck(t+.021,.477,.012),deck(t-.015,.246,.012)],'#8d2e55')
     crew(...deck(t,.16,.019),Math.PI-.24,'courier',.91)
     crew(...deck(.048,-.538,.009),-.48,'steward',.674)
   }
 }
}
function freight(){
 // Overhanging right-side alien palm/fern canopy framing the top-right viewport corner,
 // with 9 multi-segment serrated petrol-blue fronds, lime-gold veins & 5 hanging golden teardrop lanterns.
 const root=[-111.7,4.35,86.0]
 turn(-111.55,2.2,86.18,[[0,.34,INK],[.8,.29,PLUM],[1.7,.25,'#6b4464'],[2.25,.28,BRONZE]],7)
 const fronds=[
   [1.75,1.98,3.62,.36],[1.92,2.28,3.20,.44],[2.10,2.18,3.52,.42],
   [2.28,2.08,3.06,.45],[2.46,1.88,3.46,.40],[2.62,1.58,3.82,.34],
   [1.82,1.76,4.22,.34],[2.18,1.92,4.10,.38],[2.52,1.66,4.26,.34]
 ]
 for(let i=0;i<fronds.length;i++){
   const [a,L,tipY,hw]=fronds[i]
   const p=(r,h,w=0)=>[root[0]+r*cos(a)-w*sin(a),h,root[2]+r*sin(a)+w*cos(a)]
   const p0=p(.05,root[1]), p1=p(L*.38,root[1]+.14), p2=p(L*.72,(root[1]+tipY)*.54), tip=p(L,tipY)
   for(const v of [-1,1]){
     const e1=p(L*.36,root[1]-.02,v*hw*.88), e2=p(L*.68,(root[1]+tipY)*.48,v*hw), e3=p(L*.86,tipY+.24,v*hw*.48)
     const cBase=v===1?'#0e7f84':'#0b5e70', cMid=v===1?'#1a9b8e':'#0e6f7b', cTip='#133f58'
     tint([p0,p1,e1],['#1ea590',cMid,cBase])
     tint([p1,p2,e2,e1],[cMid,'#0f8286',cBase,'#0b4d63'])
     tint([p2,tip,e3,e2],['#0d7780',cTip,'#0a485f',cBase])
     // Luminous lime-yellow midrib spine & angled lateral leaf veins.
     tint([p0,p1,p(L*.38,root[1]+.12,v*.032)],['#d8f668','#aef970','#57c894'])
     tint([p1,p2,p(L*.72,(root[1]+tipY)*.52,v*.028)],['#e0f86c','#b8fb72','#5fd096'])
     tint([p2,tip,p(L*.72,(root[1]+tipY)*.52,v*.022)],['#c8f56a','#89e88c','#50b890'])
     tint([p1,e1,p(L*.41,root[1]+.02,v*hw*.82)],['#d9f56a','#ffdf68','#7cc98a'])
     tint([p2,e2,p(L*.71,(root[1]+tipY)*.46,v*hw*.92)],['#c9f268','#ffd75e','#58b288'])
   }
 }
 // Five staggered glowing golden teardrop seed-lanterns dangling from the overhanging canopy.
 const lanterns=[
   [1.92,1.42,3.18,.125,.26],[2.12,1.48,2.92,.135,.28],[2.30,1.22,3.44,.118,.24],
   [2.48,1.34,3.12,.122,.25],[2.05,1.02,3.58,.112,.22]
 ]
 for(const [a,r,h,jr,jh] of lanterns){
   const u=root[0]+r*cos(a), w=root[2]+r*sin(a)
   beam([u,root[1]-.08,w],[u,h+jh*.85,w],.014,BRONZE)
   turn(u,h+jh*.78,w,[[0,.072,BRONZE],[.04,.082,GOLD],[.08,.035,SUN]],6)
   jewel(u,h,w,jr,jh,'#ffd344',true)
 }
 // Painted hand-off box and the last few inches of the transfer. The lifting
 // curl belongs to the load, and tucks into the open bow behind the pontoon.
 const x=-127,z=83.64
 for(const d of [-1,1]){
   box(x+d*1.06,.116,z,.107,.012,1.55,GOLD)
   box(x,.116,z+d*.74,2.1,.012,.092,GOLD)
 }
 shade(x,.126,z,1.01,.619)
 sculptTube([[-131.92,1.74,84.46],[-130.12,2.32,84.29],[-129.33,1.94,83.66],[-128.51,.766,83.63],[-127.93,.413,83.63],[-126.3,.414,83.64],[-126.054,.499,83.64]],s=>.29*(1-.16*s),(s,k,ny)=>ny>0?'#ff86a4':'#d4537b',7,true)
 for(let i=0;i<6;i++)put('stone',-130.28+i*.263,2.018-i*i*.049,83.999-.131*i,.112,.135,.111,'#ffc5a3')
 pallet(x,.681,z,['#ff801e',TEAL],0,3)
 crew(-125.29,.119,82.927,2.37,'marshal',1.07)
 // Low 4-wheeled brass-and-plum harbor parcel cart queued on Berth 6 pontoon with two strapped turquoise hardcases.
 {const cx=-129.8,cz=83.45,cy=.1
  shade(cx,cy+.01,cz,1.15,.65,'#352447')
  box(cx,cy+.22,cz,1.95,.10,1.02,'#5e4378')
  box(cx,cy+.27,cz,2.02,.04,1.08,GOLD)
  for(const dx of [-.72,.72])for(const dz of [-.48,.48]){
    put('post',cx+dx,cy+.11,cz+dz,.12,.09,.12,INK,Math.PI/2)
    put('post',cx+dx,cy+.11,cz+dz,.06,.11,.06,GOLD,Math.PI/2)
  }
  parcel(cx-.44,cy+.29,cz,.82,.46,.82,TEAL)
  parcel(cx+.44,cy+.29,cz,.82,.42,.82,'#19b5c4')
 }
 // Berth plate sits on the pontoon fascia below the skiff's boarding lip, plus corner amber beacon bollard.
 box(-120.45,-.168,83.5,.089,.418,1.461,GOLD)
 for(const dy of [-.16,.16])for(const dz of [-.66,.66])put('round',-120.40,-.168+dy,83.5+dz,.03,.03,.03,SUN)
 sign('Berth 6',-120.396,-.168,83.5,1.376,.356,INK,Math.PI/2,SUN)
 turn(-120.72,.1,84.52,[[0,.15,INK],[.18,.13,PLUM],[.26,.16,GOLD],[.32,.11,BRONZE]],7)
 jewel(-120.72,.52,84.52,.13,.15,SUN,true)
 // A compact roller gantry above the collection bay on the freight side.
 for(const u of [-146.87,-140.6]){
   box(u,2.258,77.75,.234,4.586,.26,PLUM)
   box(u,.337,77.75,.414,.862,.432,GOLD)
   beam([u,3.28,77.75],[u+(u<-144?1:-1),4.37,77.75],.093,BRONZE)
   box(u,4.757,77.75,.323,.177,.426,GOLD)
   jewel(u,4.968,77.75,.124,.192,CORAL)
 }
 box(-143.735,4.558,77.75,6.678,.386,.352,PLUM)
 for(const h of [4.36,4.727])box(-143.735,h,77.75,6.824,.078,.49,GOLD)
 for(let i=0;i<9;i++){
   const u=-146.347+i*.652
   slab('z',77.74,79.318,u,.648,4.644,3.94,.082,i%2?CORAL:CREAM)
   box(u,3.86,79.318,.648,.2,.081,i%2?CORAL:CREAM)
 }
 const ax=-142.21
 box(ax,4.17,77.75,.72,.383,.478,TEAL)
 for(const d of [-1,1])beam([ax+d*.193,4.1,77.75],[ax+d*.59,2.698,77.75],.032,INK)
 box(ax,2.65,77.75,1.317,.127,.637,BRONZE)
 parcel(ax,2.044,77.75,1.192,.583,.608,TEAL)
 // Boarding trim and chamfered plum-lavender stone flags along the east quay.
 for(let i=0;i<28;i++){
   const tz=84.515+i
   box(-113.116,.011,tz,1.688,.015,.948,i%3===1?'#ae8494':i%2?'#92708f':'#815e80')
   box(-114,.028,tz,.092,.016,.976,GOLD)
   tint([[-113.94,.021,tz-.48],[-112.28,.021,tz-.48],[-112.28,.021,tz-.45],[-113.94,.021,tz-.45]],'#4c3661')
 }
 // Stout plum-and-brass quay bollards; pile 84.5 doubles as Quib's mooring bollard with wound line & chunky coil.
 for(const az of [84.5,87.5,96.5,99.5]){
   shade(-114.3,.012,az,.36,.36,'#332347')
   turn(-114.3,0,az,[[-.43,.195,INK],[.04,.27,BRONZE],[.12,.255,GOLD],[.18,.235,INK],[.24,.215,BRONZE],[.28,.22,GOLD],[.56,.208,PLUM],[.59,.265,BRONZE],[.67,.268,SUN],[.77,.148,PLUM],[.80,0,PLUM]],9)
   band(-114.3,.295,az,.228,.03,SUN)
 }
 // Three braided turns wrapped snugly around the near bollard + chunky spiral mooring coil beside its foot.
 for(let w=0;w<3;w++){
   const wp=[],wy=.31+w*.072
   for(let j=0;j<=12;j++){const a=j*tau/12;wp.push([-114.3+.235*cos(a),wy+.018*sin(a),84.5+.235*sin(a)])}
   sculptTube(wp,.036,(s,k,ny)=>ny>0?'#ffdc7a':'#bf762c',5,true)
 }
 ropeCoil(-114.05,.018,84.68,.37,3.5,.042)
 // Quay-side brass horn cleats along the east coping edge (clear of both gangway mouths).
 cleat(-114.0,QY+.02,85.15,Math.PI/2)
 cleat(-114.0,QY+.02,91.2,Math.PI/2)
 // Two compact teal scan/wayfinding posts beside the gangway landings.
 for(const az of [88.49,100.55]){
   const u=-113.637
   shade(u,.027,az,.35,.32)
   turn(u,0,az,[[.03,.285,BRONZE],[.14,.23,GOLD],[.195,.19,INK],[.665,.15,PLUM],[.715,.225,GOLD],[1.11,.215,BLUE],[1.19,.255,GOLD],[1.235,.208,SUN],[1.27,0,BRONZE]],8)
   box(u+.176,.91,az,.13,.395,.52,TEAL)
   box(u+.246,.91,az,.042,.345,.46,'#113f63')
   box(u+.176,1.125,az,.15,.045,.55,GOLD)
   badge((u,h,v)=>[u,h,v],u+.272,.916,az,.185,'#92ffea')
   jewel(u+.08,1.29,az,.055,.065,SUN,true)
 }
 // Quay-side stacked crates, banded barrels, coiled line & brass lantern bollard tucked clear of the walking lane.
 parcel(-112.42,.015,90.35,.78,.54,.78,'#15a8b8')
 parcel(-112.40,.57,90.38,.56,.38,.56,'#ff8224')
 barrel(-112.32,.015,91.38,.29,.70,'#8d503d',GOLD,'#cb9264')
 barrel(-112.26,.015,92.04,.26,.64,'#754238',BRONZE,'#bd845a')
 ropeCoil(-112.82,.018,91.85,.24,2.5,.032)
 lanternBollard(-112.58,.015,93.4,MINT)
 barrel(-112.48,.015,103.9,.28,.68,'#8d503d',GOLD,'#cb9264')
 parcel(-112.45,.015,104.8,.76,.52,.76,CORAL)
 for(const [u,v,c] of [[-116.2,85.4,MINT],[-116,106.6,CORAL],[-147.8,108.6,MINT]])wake(u,v,.875,.862)
}
function quay(){
 // south: stone wall, timber coping deck, then a gentle slope up from the freight road
 wall('x',Z0,X0,X1,1,[[X0-1,X0+6.6]])
 piles('x',Z0,X0,X1,1,[[X0-1,X0+6.6]])
 pad([X0,Z0-2.4,BW,2.4],QY-.2,.2,TIM[2])
 for(let i=0;i<3;i++)for(let u=X0;u<X1;){
   const L=Math.min(X1-u,2.2+R()*3);box(u+L/2,QY+.003,Z0-1.0-i*.62,L-.04,.01,.45,i%2?TIM[3]:TIM[2]);u+=L
 }
 slab('z',Z0-4.8,Z0-2.4,X0+BW/2,BW,.02,QY,.24,'#8c7ea5')
 for(const c of [3,4.2])for(let x=X0+1;x<X1-1;x+=9)slab('z',Z0-4.7,Z0-2.5,x,.3,.03,QY+.001,.01,'#e6d9ee')
 for(let x=X0;x<X1;x+=2.4)box(x+1.2,QY+.012,Z0-1.05,1.3,.012,.2,CORAL) // painted keep-back line, every second slat
 // east: wall, coping, then a slope down into the plaza
 wall('z',X1,Z0,Z1,-1)
 piles('z',X1,Z0,Z1,-1)
 pad([X1,Z0+4,1.8,BD-4],QY-.2,.2,TIM[2])
 slab('x',X1+1.8,X1+4.4,Z0+4+(BD-4)/2,BD-4,QY,.02,.24,'#8c7ea5')
 for(let z=Z0+4;z<Z1;z+=2.4)box(X1+.55,QY+.012,z+1.2,.2,.012,1.3,CORAL)
 quayTimber({X0,X1,Z0,Z1,QY})
 // the quay link at x -114..-112: flush ramp to the apron (y 0.04) + SE corner fill, with water-edge guardrail
 pad([X1,Z0-4.8,2,4.8],-.22,.24,'#8c7ea5')
 slab('x',X1,X1+2,Z0+2,4,QY,.04,.24,'#8c7ea5')
 for(const z of [Z0+.4,Z0+2,Z0+3.6]){
   beam([X1+.14,QY-.06,z],[X1+.14,QY+.95,z],.04,TIM[1])
   put('seed',X1+.14,QY+.97,z,.055,.055,.055,AMB)
 }
 for(const h of [.5,.95])beam([X1+.14,QY+h,Z0+.4],[X1+.14,QY+h,Z0+3.6],.038,CREAM)
 for(let i=0;i<5;i++){
   const x0=X1+.2+i*.36, x1=x0+.2, y0=QY+.04*(x0-X1)/2+.006, y1=QY+.04*(x1-X1)/2+.006
   slab('x',x0,x1,Z0+2,3.6,y0,y1,.008,i%2?CORAL:CREAM)
 }
 // bollards and mooring rings, on the pitch of the piles (skip x -123 to keep east pontoon gangway mouth clear)
 for(let x=X0+9;x<X1-3;x+=6){
   if(Math.abs(x+123)>1.2)bollard(x,Z0-.5,H(x/6,2)?CORAL:MINT)
   ring(x,QY-.3,Z0+.13,.2)
 }
 for(let z=Z0+9;z<Z1-1;z+=6){bollard(X1+.5,z,H(z/6,2)?CORAL:MINT);ring(X1-.13,QY-.3,z,.2,Math.PI/2)}
 // ladders recessed into the wall for anyone who falls in, with an amber top rung (clear of both gangways)
 for(const x of [X0+9.8,X0+30.8]){
   for(const s of [-.3,.3])beam([x+s,-.8,Z0+.12],[x+s,QY+.5,Z0+.12],.04,CREAM)
   for(let y=-.6;y<QY+.4;y+=.35)beam([x-.3,y,Z0+.12],[x+.3,y,Z0+.12],.03,y>QY?AMB:CREAM)
 }
 // slipway at the west end for the pod skiffs
 slab('z',Z0,Z0+6,X0+3.3,6.2,QY-.02,WY-.7,.3,'#7f6685')
 for(const x of [X0+.3,X0+6.3])put('flute',x,-.25,Z0+1.6,.9,1.6,2.2,ST[2],DIP)
 const yS=z=>QY-.02-(z-Z0)*.1833+.005
 for(let i=0;i<7;i++)slab('z',Z0+.5+i*.7,Z0+.7+i*.7,X0+3.3,5.6,yS(Z0+.5+i*.7),yS(Z0+.7+i*.7),.01,'#a998bd')
 // working pontoon, parallel to the wall, with two short gangways and continuous safety rails
 const py=.1
 box(-131,py-.08,83.5,21,.16,2.6,TIM[1])
 // Twin floats meet the deck underside and carry the outboard fenders.
 for(const s of [-1,1]){
   box(-131,(WY+py)/2-.2,83.5+s*.92,20.9,py-WY+.08,.62,'#34334f')
   for(let x=-141;x<=-121;x+=2.5)put('round',x,WY+.2,83.5+s*1.3,.55,.29,.34,H(x/2.5,2)?CREAM:CORAL)
 }
 // Low stepped skiff-boarding rub-ledges and end fenders at both clear pontoon ends (1.9 m unobstructed width)
 for(const [ex,dir] of [[-141.55,-1],[-120.45,1]]){
   box(ex+dir*.1,py-.14,83.5,.28,.12,1.6,TIM[2])
   for(const dz of [-.75,.75])put('round',ex+dir*.14,WY+.2,83.5+dz,.26,.29,.38,CORAL)
 }
 for(let i=0;i<8;i++)box(-140.7+i*2.6,py+.005,83.5,1.2,.012,2.5,i%2?TIM[3]:TIM[2])
 for(const x of [-138,-123]){
   slab('z',Z0,82.2,x,1.5,QY,py,.1,TIM[3])
   // Hinged transition flap plates, raised side kerbs, and non-slip deck cleats
   slab('z',Z0-.18,Z0+.16,x,1.48,QY+.012,QY+.015,.022,'#5a5574')
   slab('z',82.06,82.38,x,1.48,py+.005,py+.012,.022,'#5a5574')
   for(let i=0;i<6;i++){
     const cz=Z0+.28+i*.33, cy=QY+(py-QY)*(cz-Z0)/2.2+.008
     box(x,cy,cz,1.34,.014,.06,TIM[0])
   }
   for(const s of [-.73,.73]){
     slab('z',Z0-.02,82.24,x+s*.98,.07,QY+.075,py+.075,.08,TIM[0])
     beam([x+s,QY-.08,Z0-.35],[x+s,QY+1,Z0-.35],.038,TIM[0])
     put('seed',x+s,QY+1.02,Z0-.35,.055,.055,.055,AMB)
     beam([x+s,QY-.08,Z0-.06],[x+s,QY+1,Z0-.06],.038,TIM[0])
     beam([x+s,(QY+py)/2,81.1],[x+s,(QY+py)/2+1,81.1],.035,TIM[0])
     beam([x+s,py-.08,82.28],[x+s,py+1,82.28],.038,TIM[0])
     for(const h of [.52,1]){
       beam([x+s,QY+h,Z0-.35],[x+s,QY+h,Z0-.06],.035,CREAM)
       beam([x+s,QY+h,Z0-.06],[x+s,py+h,82.28],.035,CREAM)
     }
   }
   // Quay-side mooring cleats flanking each gangway without encroaching on the 1.39 m boarding width
   cleat(x-1.1,QY,Z0-.32);cleat(x+1.1,QY,Z0-.32)
 }
 // Continuous pontoon south-edge safety rail connecting seamlessly to the gangway transitions
 for(const [x0,x1] of [[-141.32,-138.73],[-137.27,-123.73],[-122.27,-120.68]]){
   const n=Math.max(1,Math.round((x1-x0)/2.25))
   for(let i=0;i<=n;i++){
     const px=x0+(x1-x0)*i/n
     beam([px,py-.08,82.28],[px,py+1,82.28],.036,TIM[0])
   }
   for(const h of [.52,1])beam([x0,py+h,82.28],[x1,py+h,82.28],.035,CREAM)
 }
 // Guide piles shifted to outer north corners so both skiff boarding ends stay 1.9 m wide
 for(const [x,z] of [[-141.4,84.8],[-120.6,84.8],[-131,84.9]]){
   beam([x,-1.2,z],[x,2.4,z],.14,TIM[0]);put('dome',x,2.4,z,.19,.12,.19,x<-130?MINT:CORAL,0,0,0,true)
 }
 for(const x of [-140,-131,-122]){put('post',x,py+.2,84.55,.2,.4,.2,'#3b3358');put('dome',x,py+.4,84.55,.26,.14,.26,x<-131?MINT:CORAL)}
 for(const [cx,cz,ry] of [[-141.1,82.6,Math.PI/2],[-141.1,84.4,Math.PI/2],[-135.5,84.6,0],[-126.5,84.6,0],[-120.9,82.6,Math.PI/2],[-120.9,84.4,Math.PI/2]])cleat(cx,py,cz,ry)
 pallet(-135.2,py,83.6,[CORAL,CREAM,MINT],.1)
 // freight-side props on the flat deck: stacked pallets, tugger train, crane, rope coils, planters
 const flatZ=Z0-1.2
 pallet(-145.0,QY,flatZ,[CORAL,CREAM,AMB],.05,2);pallet(-143.5,QY,flatZ,[CREAM,MINT],-.04,2);pallet(-144.4,QY+.98,flatZ+.05,[CORAL,AMB],.1,2)
 pallet(-141.5,QY,flatZ,[MINT,CREAM,CORAL],0,2)
 // tugger: cab and two carts nose to tail, bright where the crew look
 for(let i=0;i<3;i++){
   const x=-128-i*3.4, cab=i===0
   box(x,QY+.6,flatZ,cab?2.2:2.8,cab?1.0:.2,1.2,cab?CORAL:'#6f6190')
   if(cab){box(x-.3,QY+1.35,flatZ,1.1,.9,1.1,CREAM);put('dome',x-.3,QY+1.8,flatZ,.8,.24,.7,AMB,0,0,0,true)}
   else{box(x,QY+1.05,flatZ,2.6,.7,1.1,i===1?MINT:CREAM);box(x,QY+1.45,flatZ,2.5,.12,1.2,'#5b4a82')}
   for(const dx of [-.8,.8])for(const dz of [-.6,.6])put('post',x+dx,QY+.3,flatZ+dz,.3,.2,.3,'#241d38',Math.PI/2)
   if(i)beam([x+3.4-1.4,QY+.5,flatZ],[x+1.4,QY+.5,flatZ],.05,'#241d38')
 }
 rope(-132.5,Z0-.7,.55);rope(-118,Z0-.8,.5,CORAL);rope(-136,Z0-.5,.4)
 crane(-147.6,Z0-1.45)
 // cargo-handling floor mark: a coral square where the pallets land, quiet but readable from above
 for(const [x,z,w,d] of [[-148.5,Z0-2.2,.15,2.2],[-139.2,Z0-2.2,.15,2.2],[-148.5,Z0-2.2,9.3,.15],[-148.5,Z0-.15,9.3,.15]])box(x+w/2,QY+.014,z+d/2,w,.012,d,CORAL)
 // lamp posts and planters (east lamps positioned clear of bollards, gangways, and the lighthouse sightline)
 for(const x of [-146.5,-137,-127.5,-120])lamp(x,Z0-.6,0)
 for(const z of [92.2,102.5,109])lamp(X1+.3,z,Math.PI/2)
 for(let x=X0+11;x<X1-8;x+=14)planter(x,Z0-4.2)
 // signs: one for the freight road, one for the quay
 beam([-121.2,-.1,Z0-4.9],[-121.2,2.9,Z0-4.9],.12,TIM[0]);beam([-116.8,-.1,Z0-4.9],[-116.8,2.9,Z0-4.9],.12,TIM[0])
 sign('Freight basin',-119,3.4,Z0-4.9,4.8,1.05,'#251e40',0,AMB)
}
function lamp(x,z,ry){
 const dx=ry?-1:0,dz=ry?0:1,u=x+dx*1.08,w=z+dz*1.08
 shade(x,.012,z,.29,.29,'#312145')
 turn(x,0,z,[[-.05,.24,INK],[.12,.22,BRONZE],[.18,.20,GOLD],[.46,.18,PLUM],[.54,.145,GOLD],[.60,.095,BRONZE],[2.35,.092,PLUM],[2.42,.125,GOLD],[2.48,.088,BRONZE],[4.16,.086,INK],[4.32,.135,PLUM],[4.42,0,GOLD]],8)
 beam([x,4.24,z],[u,4.58,w],.075,PLUM)
 beam([x,3.88,z],[x+dx*.56,4.38,z+dz*.56],.038,BRONZE)
 sculptTube([[x+dx*.14,3.72,z+dz*.14],[x+dx*.42,4.08,z+dz*.42],[x+dx*.74,4.42,z+dz*.74]],.026,GOLD,5,true)
 // Bright frosted warm honey-amber globe + wide scalloped plum-and-coral hood with gold rim.
 turn(u,4.39,w,[[-.265,0,GOLD],[-.22,.135,'#ffd85a'],[-.10,.255,'#fff4a3'],[.10,.272,'#fffce0']],10,fire)
 turn(u,4.39,w,[[.085,0,BRONZE],[.085,.425,GOLD],[.125,.44,BRONZE],[.28,.275,PLUM],[.34,.095,'#ff6d85'],[.44,0,GOLD]],10)
}
function planter(x,z){
 box(x,QY*.5+.2,z,3.4,.75,1.2,ST[2]);box(x,QY*.5+.62,z,3.5,.12,1.3,ST[4])
 box(x,QY*.5+.54,z,3.26,.08,1.06,'#3a2e38')
 for(let i=0;i<16;i++){
   const px=x+(R()-.5)*2.84, pz=z+(R()-.5)*.82, h=.8+R()*1.4
   reed(px,pz,h,H(x),QY*.5+.52,.35)
 }
}
function crane(x,z){ // compact wharf davit at the west cargo bay, kept clear of the lighthouse sightline
 put('flute',x,QY+.42,z,.78,.88,.78,'#3b3358');beam([x,QY-.05,z],[x,5.2,z],.26,CORAL);put('dome',x,5.2,z,.46,.36,.46,CREAM)
 const tx=x+2.8, ty=5.9, tz=z+3.2
 beam([x,4.5,z],[tx,ty,tz],.15,CREAM);beam([x-.15,5.0,z],[tx,ty,tz],.09,TIM[3])
 beam([tx,ty,tz],[tx,2.9,tz],.03,'#241d38');put('band',tx,2.8,tz,.28,.28,2,AMB,Math.PI/2,0,0,true)
 put('stone',tx,2.65,tz,.18,.18,.18,CORAL)
 for(let i=-1;i<=1;i+=2)beam([x+i*.7,QY-.05,z+.25],[x+.05,4.7,z],.07,TIM[2])
}

// ---------------------------------------------------------------- rock, planting
function rock(x,z,rx,rz,h,o={}){
 // Angular strata blocks on one dip, like the park's landform (guide §3): a few big masses, medium ledges, small cracks.
 // The third course projects as an overhang over a dark undercut band; the thickest rock sits at the base.
 const y0=o.y0??WY-.45, n=o.n??5, rot=o.rot??R()*3, th=h/n
 for(let j=0;j<n;j++){
   const f=1-j*.12*(1.25-.25*(o.steep??1)), y=y0+th*(j+.5), col=ST[Math.min(4,Math.floor(j*5/n))]
   const segs=j<2?1:2
   for(let s=0;s<segs;s++){
     const w=rx*2*f*(segs>1?.55+R()*.3:1), d=rz*2*f*(.72+R()*.28), ox=segs>1?(s?.4:-.4)*rx*f:0, oz=(R()-.5)*rz*.3
     const over=j===2?1.14:1
     put('box',x+ox*cos(rot)-oz*sin(rot),y,z+ox*sin(rot)+oz*cos(rot),w*over,th*(j===2?.8:1.02+.1*R()),d*over,col,DIP,rot+(R()-.5)*.25,.03*(R()-.5))
   }
   if(j===1||j===3)put('box',x,y-th*.38,z,rx*2*f*.8,th*.3,rz*2*f*.8,'#241d38',DIP,rot)
 }
 const ft=1-n*.12*(1.25-.25*(o.steep??1))
 put('box',x,y0+h+.03,z,rx*2*Math.max(.35,ft+.12),h*.05,rz*2*Math.max(.35,ft+.12)*.8,o.moss?'#559386':SAND,DIP,rot)
 for(let i=0;i<4;i++){
   const a=R()*tau,r=.3+R()*.45
   const sy=y0<WY?Math.min(y0+.28,WY-.06):y0+.15, hy=Math.max(.26,rx*.22*r+.15)
   put('stone',x+rx*cos(a)*(1.05+r*.2),sy,z+rz*sin(a)*(1.05+r*.2),rx*.3*r+.2,hy,rz*.28*r+.2,ST[1+i%3],R(),R(),R())
 }
}
function tuft(x,z,n,hmin,hmax,spread,hue=0,y=WY,glow=.2){
 for(let i=0;i<n;i++){
   const a=R()*tau,r=Math.sqrt(R())*spread,px=x+r*cos(a),pz=z+r*sin(a),h=hmin+R()*(hmax-hmin)
   reed(px,pz,h,hue,y,glow)
 }
}
function reed(x,z,h,hue,y,glow){
 const m=.08+R()*.2,a=R()*tau,[rx,rz]=lean(m,a),w=.1+.07*R(),col=LEAF[hue][Math.floor(R()*3)]
 put('spire',x+h/2*m*cos(a),y+h/2,z+h/2*m*sin(a),w,h,w,col,rx,0,rz)
 if(R()<glow)put('seed',x+h*m*cos(a),y+h,z+h*m*sin(a),.1,.14,.1,pick([CORAL,AMB,MINT]),0,0,0,true)
}
function bush(x,z,r,hue,y=0){
 const c=LEAF[hue]
 for(let i=0;i<4;i++){
   const a=i*1.7+x,d=i?r*.55:0
   put('round',x+d*cos(a),y+r*.46,z+d*sin(a),r*(.95-i*.12),r*(.62+.08*i),r*(.9-i*.1),c[i%3],0,a)
 }
 if(R()<.8)put('seed',x+r*.3,y+r*.92,z-r*.2,.16,.16,.16,pick([CORAL,AMB]),0,0,0,true)
}
function parasol(x,z,h,hue,y=0){
 const rose=hue===2,lo=hue===1?'#434782':rose?'#983864':'#095879'
 const cloth=hue===1?'#9c8bed':rose?'#ff597c':'#10bfba',hi=rose?'#ffc388':'#7dffdc'
 const r=h*.505,top=y+h-.32
 // Fan trusses spread radially from the dark plum centre to a scalloped valance.
 turn(x,0,z,[[-.43,.67,INK],[.34,.62,PLUM],[.45,.5,GOLD],[top-2.32,.29,INK],[top-1.83,.37,PLUM],[top-1.63,.44,GOLD],[top-.16,.77,BRONZE],[top+.4,.77,INK]],9)
 turn(x,top-.36*r,z,[[0,.38,GOLD],[.18,.68,SUN],[.36,.28,'#fff4b8']],9,fire)
 const n=12
 for(let j=0;j<n;j++){
   const a=tau*j/n, b=a+tau/n
   const p=(az,f,height)=>polar(x,top+height*r,z,az,f*r)
   for(const [from,to,k] of [[a,(a+b)/2,0],[(a+b)/2,b,1]]){
     tint([p(from,.26,.34),p(to,.26,.34),p(to,.79,.207),p(from,.79,.207)],[hi,cloth,k?cloth:lo,cloth])
     tint([p(from,.79,.207),p(to,.79,.207),p(to,1,0),p(from,1,0)],[cloth,cloth,k?lo:cloth,lo])
     tint([p(from,1,0),p(to,1,0),p(to,1,k?-.033:-.065),p(from,1,k?-.065:-.033)],[SUN,GOLD,BRONZE,GOLD])
     tint([p(from,.15,-.165),p(to,.15,-.165),p(to,1,-.024),p(from,1,-.024)],[BRONZE,lo,lo,INK])
   }
   for(const delta of [-.018,.018])tint([p(a,.071,-.442),p(a+delta,.961,-.035),p(a,.27,-.17)],[SUN,GOLD,BRONZE])
   tint([p(a,.21,.358),p(a+.028,.21,.358),p(a+.024,.8,.22),p(a,.8,.22)],SUN)
   tint([p(a,.8,.22),p(a+.024,.8,.22),p(a+.02,1.005,0),p(a,1.005,0)],GOLD)
   if(j%2===0){
     const [u,v,w]=p(a,.886,-.169)
     box(u,v+.06*r,w,.034,.24*r,.034,BRONZE)
     jewel(u,v-.08*r,w,.185,.37,j%4?GOLD:'#ff9155')
   }
 }
 turn(x,top,z,[[.31*r,.32*r,lo],[.419*r,.19*r,cloth],[.442*r,0,hi]],12)
 jewel(x,top+.46*r,z,.143,.26,SUN)
}
function spray(x,z,h,hue,y=0){ // spray-palm: grounded trunk with arching fronds, tipped in colour
 const c=LEAF[hue],a0=R()*tau
 beam([x,-.45,z],[x,y+h,z],.12,'#6b4a52')
 put('flute',x,-.15,z,.28,.65,.28,'#593d45')
 for(let i=0;i<7;i++){
   const a=a0+i*tau/7,L=h*.62
   beam([x,y+h,z],[x+L*.55*cos(a),y+h+L*.32,z+L*.55*sin(a)],.07,c[i%2+1])
   beam([x+L*.55*cos(a),y+h+L*.32,z+L*.55*sin(a)],[x+L*cos(a),y+h-L*.18,z+L*sin(a)],.05,c[0])
   put('stone',x+L*.95*cos(a),y+h-L*.14,z+L*.95*sin(a),.28,.12,.4,c[2],0,a)
 }
}
function berm(x,z,rx,rz,h,tiers=3,hue=0){
 // Level earth base skirt ensures zero floating edges above the -0.15 ground plate
 put('flute',x,-.45,z,rx*1.08,.85,rz*1.08,'#285e58')
 for(let i=0;i<tiers;i++){
   const f=1-i*.28
   put('flute',x+i*.5,-.1+h*(i+.5)/tiers,z,rx*f,h/tiers*1.05,rz*f,['#2e6a62','#377573','#559386'][Math.min(2,i)],DIP,.2*i)
 }
 put('flute',x+tiers*.4,-.1+h+.04,z,rx*.4,.12,rz*.4,'#7fbf8e')
}
// A bank in the park's layers (guide §5): landform, canopy, middle, ground, edge dressing.
function bank(){
 // west bank: low rock edging grounded below WY, reed bed, berm, then canopy against the ridge
 for(const z of [83.2,86.2])rock(X0-1.2,z,1.6,1.8,1.7,{y0:WY-.45,n:3,steep:2,moss:true})
 for(let z=Z0+9;z<Z1-1;z+=3.1){
   const x=X0-.4+R()*.6
   rock(x,z,2.2+R(),2.3,1.95+R()*.6,{y0:WY-.45,n:3,steep:2,moss:true})
   if(R()<.6)put('flute',x+1.9,WY+.15,z+1,1.3,.01,1.1,'#f4fff9')
 }
 for(let z=Z0+8;z<Z1+2;z+=6)berm(X0-6.5+R()*2,z,5.8,5.2,2.2+R()*1.6,3)
 for(let z=Z0+11;z<Z1+1;z+=7.5)berm(X0-12.5+R()*2,z,5.4,5.0,2.4+R()*1.4,3)
 for(let z=Z0+9;z<Z1-3;z+=2.2)tuft(X0+.6,z,7,.8,2.6,1.3,[0,1,0,2][H(z,4)],WY-.1,.3)
 for(let z=Z0+10;z<Z1-3;z+=3.4)bush(X0-2.4+R(),z,1.1+R()*.6,[1,0,2][H(z)],-.12)
 for(let z=Z0+10;z<Z1;z+=5.1){parasol(X0-7.5+R()*2,z,7+R()*3,[0,1,0,2][H(z,4)],1.8);spray(X0-3.5,z+2.2,3+R()*1.2,[0,2][H(z,2)],.5)}
 for(let z=Z0+12;z<Z1;z+=7.3)parasol(X0-13+R()*2,z,11+R()*3,0,2) // far canopy against the ridge
 // hero plant: the tide-lily, tall enough to read from the freight road
 hero(X0-4,Z0+23.5)
 // north: a planted shelf behind the breakwater (kept west of the lighthouse so the lantern reads clean)
 for(let x=X0+5;x<-126;x+=3.2)tuft(x,Z1-.9,6,.8,2.3,1.5,H(x)===1?1:0,WY-.1,.3)
 for(let x=X0-3;x<-129;x+=6.4)berm(x,Z1+9+R()*2.5,5.6,4.5,2.4+R()*1.5,3)
 for(let x=X0+1;x<-131;x+=5.3){parasol(x,Z1+8+R()*3,5.5+R()*2,[2,0,1][H(x)],1.6);bush(x+2.4,Z1+5.5,1+R()*.5,[0,2][H(x,2)],-.05)}
 // east shoulder behind the harbour office: parasol grove, bushes, reeds against the plaza
 for(let z=Z1-14;z<Z1+14;z+=4.2)berm(-95+R()*3,z,5.6,5,2+R()*1.6,3)
 for(let z=Z1-12;z<Z1+14;z+=5.2){parasol(-96+R()*3,z,6+R()*3,[0,2,1][H(z)],1.8)}
 for(let z=Z1-6;z<Z1+14;z+=4.4)bush(-101.5+R()*1.5,z,1+R()*.5,[2,0][H(z,2)],-.12)
 for(let z=Z1+3;z<Z1+16;z+=4)bush(X1+6,z,1.1,[1,2][H(z,2)],-.12)
 // channel margins
 for(let z=Z1+4;z<137;z+=2.4){
   tuft(-124.3+(z-Z1)*.015,z,5,.8,2.4,1.1,0,WY-.1,.3);tuft(-117.1-(z-Z1)*.02,z,5,.8,2.4,1.1,[0,1,2][H(z)],WY-.1,.3)
 }
 // south-west end of the quay: a soft stop for the working wharf
 for(let x=X0-2;x<X0+2;x+=2)bush(x,Z0-4,1.5,[0,2][H(x,2)],-.1)
 parasol(X0-1.5,Z0-5,7,0,.2);spray(X0-3,Z0-2,3.4,2,.2)
}
function hero(x,z){
 rock(x,z,2.3,2.3,1.0,{y0:-.55,n:3,moss:true})
 const pts=[[x,-.45,z],[x+.8,3,z-.5],[x+.2,6.4,z+.2],[x-1.2,9.5,z+.8]]
 tube(pts,.22,'#6b4a52',false,true)
 const tx=x-1.2,ty=9.5,tz=z+.8
 for(let i=0;i<9;i++){
   const a=i*tau/9, c=i%3===1?CORAL:i%3?'#ff9aa0':'#c85d86'
   put('stone',tx+1.35*cos(a),ty+.55+.12*(i%2),tz+1.35*sin(a),.95,.2,1.55,c,.5,-a,0)
 }
 put('seed',tx,ty+.7,tz,.8,.65,.8,AMB,0,0,0,true)
 for(let i=0;i<5;i++){
   const a=i*tau/5+.3;put('stone',tx+.6*cos(a),ty+.6,tz+.6*sin(a),.35,.18,.7,CREAM,.7,-a,0)
 }
 for(const [px,py,pz,r] of [[x+.4,2.4,z-.5,1.5],[x+.4,4.5,z,1.3]])put('dome',px,py,pz,r,r*.3,r*.9,'#2f8f86')
 for(let i=0;i<6;i++){const a=i*tau/6;put('spire',x+1.65*cos(a),.85,z+1.65*sin(a),.28,2.4,.28,'#2f8f86',-.45*sin(a),0,-.45*cos(a))}
}

// ---------------------------------------------------------------- breakwater and lighthouse
function breakwater(){
 // west mole: three courses of rubble grounded well below WY, a boardwalk crest and rope rail. Entrance channel is x -124.5..-117.5.
 for(let x=X0-4;x<-126;x+=2.9){
   const z=Z1+1.4+.5*sin(x*.4)
   rock(x,z,3.1+R(),3.3+R()*.6,4.0,{y0:-1.1,n:5})
   put('stone',x+1,WY+.08,Z1-.9+R()*.6,1.1+R()*.5,.8,1.1,ST[1+H(x)],R(),R(),R())
 }
 box(-139,3.0,Z1+1.5,24.5,.16,1.7,TIM[2]);box(-139,3.0,Z1+1.5,24.5,.18,.22,CORAL)
 for(let x=-151;x<-127;x+=2.3){beam([x,2.94,Z1+.7],[x,3.8,Z1+.7],.05,TIM[0])}
 sculptTube([[-151,3.75,Z1+.7],[-127,3.75,Z1+.7]],.032,CREAM,5,false)
 // Lighthouse / watchtower at the breakwater head (kept at exact LHX/LHZ & y~14.2 lantern for bohlook.mjs).
 const lx=-125.7,lz=Z1+2, b0=2.9
 rock(lx,lz,3.7,3.7,4.0,{y0:-1.1,n:5})
 turn(lx,b0,lz,[[0,2.85,INK],[.55,2.75,ST[2]],[.95,2.52,ST[4]],[1.08,2.28,GOLD]],10)
 for(let i=0;i<8;i++){
   const y=b0+1.5+i*1.05, r=2.15-i*.08, stripe=i%2?'#eb4b5b':'#fff2cf'
   put('flute',lx,y,lz,r,1.06,r,stripe)
 }
 // Two warm recessed shaft portholes facing south-east toward the basin camera.
 for(const [wy,ang] of [[b0+4.6,-.68],[b0+7.8,-.52]]){
   const px=lx+1.82*cos(ang), pz=lz+1.82*sin(ang)
   put('round',px,wy,pz,.28,.34,.28,BRONZE,0,-ang)
   put('round',lx+1.94*cos(ang),wy,lz+1.94*sin(ang),.18,.24,.12,'#ffd868',0,-ang,0,true)
 }
 const t0=b0+1.5+8*1.05
 // Flared sculpted corbel brackets + banded gallery deck + continuous circular balustrade railing.
 turn(lx,12.15,lz,[[0,1.52,ST[2]],[.42,2.15,ST[3]],[.72,2.58,GOLD],[.95,2.64,PLUM],[1.06,2.52,TIM[1]]],12)
 for(let i=0;i<8;i++){
   const a=i*tau/8
   beam([lx+1.55*cos(a),12.1,lz+1.55*sin(a)],[lx+2.42*cos(a),t0+.15,lz+2.42*sin(a)],.09,GOLD)
 }
 const railPts=[]
 for(let i=0;i<=12;i++){
   const a=i*tau/12
   railPts.push([lx+2.36*cos(a),t0+1.18,lz+2.36*sin(a)])
   if(i<12)beam([lx+2.36*cos(a),t0+.36,lz+2.36*sin(a)],[lx+2.36*cos(a),t0+1.2,lz+2.36*sin(a)],.045,CREAM)
 }
 sculptTube(railPts,.048,GOLD,5,true)
 // Bright warm honey-amber Fresnel lantern room, dark plum mullions, ribbed coral dome & glowing mint finial.
 turn(lx,t0+.42,lz,[[0,1.12,'#ffb83c'],[.45,1.16,'#ffe17a'],[1.25,1.16,'#fff4b8'],[1.76,1.10,'#ffc44a']],12,fire)
 for(let i=0;i<6;i++){const a=i*tau/6;beam([lx+1.18*cos(a),t0+.38,lz+1.18*sin(a)],[lx+1.18*cos(a),t0+2.24,lz+1.18*sin(a)],.072,INK)}
 turn(lx,t0+2.18,lz,[[0,1.88,GOLD],[.12,1.92,'#eb4b5b'],[.72,1.35,'#ff6b72'],[1.18,.48,CORAL],[1.32,0,SUN]],10)
 for(let i=0;i<8;i++){const a=i*tau/8;beam([lx+1.82*cos(a),t0+2.24,lz+1.82*sin(a)],[lx+.2*cos(a),t0+3.36,lz+.2*sin(a)],.036,GOLD)}
 put('spire',lx,t0+3.72,lz,.15,1.55,.15,CREAM)
 jewel(lx,t0+4.55,lz,.26,.30,MINT,true)
 // east arm: a short stub grounded below WY with the starboard light and a mint lantern post
 for(let z=Z1+.4;z<Z1+7;z+=2.8)rock(-114.4+R(),z,2.8,2.6,3.3+R()*.7,{y0:-1.1,n:5})
 box(-114.3,2.5,Z1+3.2,1.5,.14,7,TIM[2])
 beam([-114.95,1.4,Z1+6.2],[-114.95,6.8,Z1+6.2],.1,CREAM);put('seed',-114.95,7.0,Z1+6.2,.34,.38,.34,MINT,0,0,0,true);put('dome',-114.95,7.35,Z1+6.2,.55,.3,.55,CORAL)
 // Distant gold-edged arched harbor bridge spanning the entrance canal (z=119.5, clear of buoys at z=117 and z=131).
 {const bz=119.5, xL=-126.4, xR=-115.0, xm=(xL+xR)/2, half=(xR-xL)/2
  const archY=u=>2.15+3.15*(1-u*u), deckY=u=>4.85+.82*(1-u*u)
  for(const dz of [-.85,.85]){
    const aPts=[], dPts=[], rTop=[], rMid=[]
    for(let i=0;i<=12;i++){
      const u=-1+2*i/12, bx=xm+u*half
      aPts.push([bx,archY(u),bz+dz])
      dPts.push([bx,deckY(u),bz+dz])
      rTop.push([bx,deckY(u)+.95,bz+dz])
      rMid.push([bx,deckY(u)+.52,bz+dz])
      if(i>0&&i<12&&i%2===0){
        beam([bx,archY(u),bz+dz],[bx,deckY(u),bz+dz],.065,BRONZE)
        beam([bx,deckY(u),bz+dz],[bx,deckY(u)+.96,bz+dz],.048,GOLD)
      }
    }
    sculptTube(aPts,.14,(s,k,ny)=>ny>0?SUN:GOLD,6,true)
    sculptTube(dPts,.09,PLUM,5,true)
    sculptTube(rTop,.048,GOLD,5,true)
    sculptTube(rMid,.032,BRONZE,5,true)
  }
  for(let i=0;i<12;i++){
    const u0=-1+2*i/12, u1=-1+2*(i+1)/12, x0=xm+u0*half, x1=xm+u1*half
    const y0=deckY(u0), y1=deckY(u1)
    tint([[x0,y0,bz-.88],[x1,y1,bz-.88],[x1,y1,bz+.88],[x0,y0,bz+.88]],i%2?['#8c6b8e','#73537d','#73537d','#8c6b8e']:['#73537d','#8c6b8e','#8c6b8e','#73537d'])
  }
  for(const u of [-.66,-.33,0,.33,.66]){
    const bx=xm+u*half, by=deckY(u)+1.16
    jewel(bx,by,bz-.85,.13,.17,SUN,true)
  }
  for(const [ax,aw] of [[xL,1.6],[xR,1.6]]){
    box(ax,2.5,bz,aw,4.4,2.4,ST[2]);box(ax,4.75,bz,aw+.25,.28,2.6,GOLD)
  }
 }
 // Tiny charming canal tugboat gliding beneath the arched harbor bridge toward the basin.
 {const tx=-120.6, tz=121.5
  wake(tx,tz,1.35,.68,-Math.PI/2,true)
  turn(tx,WY+.02,tz,[[0,.72,INK],[.26,.84,PLUM],[.48,.92,CORAL],[.56,.96,CREAM],[.62,.80,TIM[1]]],8)
  box(tx,WY+.98,tz,1.05,.72,1.25,PLUM)
  box(tx,WY+1.38,tz,1.16,.12,1.36,CORAL)
  box(tx,WY+1.04,tz-.64,.76,.34,.06,'#ffe17a',0,0,0,true)
  for(const dx of [-.54,.54])box(tx+dx,WY+1.04,tz,.06,.32,.78,'#ffcf58',0,0,0,true)
  beam([tx,WY+1.4,tz+.28],[tx,WY+2.28,tz+.36],.14,INK)
  put('post',tx,WY+2.05,tz+.34,.16,.14,.16,GOLD)
  jewel(tx,WY+1.82,tz-.42,.10,.13,SUN,true)
  put('stone',tx+.12,WY+2.65,tz+.55,.22,.18,.22,'#f6f0f8')
  put('stone',tx+.26,WY+3.08,tz+.86,.30,.24,.30,'#e8e6f5')
 }
 // sea arch across the channel: a natural gate grounded below WY that squeezes the view, then opens to the lit horizon (guide §2)
 const az=126.5
 for(const [cx,w] of [[-126.4,3.4],[-115.3,3.0]]){
   rock(cx,az,w,3.2,8.0,{y0:-1.1,n:6,steep:.7})
   rock(cx+(cx<-120?1.3:-1.2),az+1.5,w*.6,2,4.8,{y0:-1.1,n:4})
 }
 for(let j=0;j<4;j++){
   put('flute',-120.9,6.9+j*.55,az,6.2-j*.9,.72,3.0-j*.3,ST[Math.min(4,j+1)],DIP,.15*j)
 }
 put('flute',-120.9,6.5,az,5.2,.25,2.3,'#241d38') // undercut: dark shadow under the lintel
 for(let i=0;i<7;i++){
   const x=-123.9+i*.95
   sculptTube([[x,7.3,az-1.3],[x+.2*sin(i*2),5.3-R()*1.6,az-1.5],[x+.1,3.8+R()*1.4,az-1.5]],.042,LEAF[0][(i%3)],4,true)
 }
}

// ---------------------------------------------------------------- buoys, skiffs, office
function buoy(x,z,col,y=WY){
 put('round',x,y+.1,z,.72,.55,.72,col)
 put('band',x,y+.15,z,.76,.76,1.3,CREAM,Math.PI/2)
 beam([x,y+.4,z],[x,y+2.1,z],.06,'#3b3358');put('seed',x,y+2.28,z,.22,.28,.22,col===CORAL?AMB:MINT,0,0,0,true)
 put('dome',x,y+2.45,z,.34,.16,.34,col)
 beam([x,y-.2,z],[x,y-1.3,z],.025,'#2b3550')
 put('band',x,y+.01,z,1.4,1.4,.5,'#f4fff9',Math.PI/2)
}
// Three drops flanked by short swept wings, in the local plane of the fitting.
function badge(at,u,h,v,s,colour=SUN){
 const p=(a,b)=>at(u,h+b*s,v+a*s)
 for(const i of [-1,1]){
   fire([p(i*.15,.21),p(i,.35),p(i*.78,.09),p(i*.26,.04)],colour)
   fire([p(i*.24,0),p(i*.69,.01),p(i*.46,-.17),p(i*.18,-.13)],colour)
 }
 for(const [x,y] of [[0,.11],[-.13,-.29],[.13,-.29]])fire([p(x,y+.21),p(x+.105,y),p(x,y-.17),p(x-.11,y)],colour)
}
function pilot(x,z){
 const y=.24
 // Quib's six stubby arms/legs, riveted brass dome collar, ballast bottles & lavender diamond head.
 for(let i=0;i<6;i++){
   const a=i*tau/6
   const reach=i===0||i===5?.52:.47, lift=i===0||i===5?.11:.045
   const next=polar(x,y+lift,z,a,reach)
   beam(polar(x,y+.2,z,a,.2),next,.072,'#e396ee')
   put('round',...next,.068,.062,.068,'#f2b5fa')
 }
 for(const v of [-.15,.15]){
   put('stone',x-.35,y+.34,z+v,.13,.24,.12,BLUE)
   put('post',x-.35,y+.54,z+v,.055,.07,.055,GOLD)
 }
 turn(x,y,z,[[.09,0,INK],[.13,.43,BRONZE],[.22,.48,GOLD],[.28,.41,SUN],[.29,0,BRONZE]],12)
 for(let i=0;i<8;i++){
   const a=i*tau/8
   put('round',...polar(x,y+.245,z,a,.455),.032,.032,.032,SUN)
 }
 put('post',x,y+.35,z,.068,.2,.068,PLUM)
 turn(x,y,z,[[.36,0,PLUM],[.45,.19,'#9e63d4'],[.7,.32,'#cf84e3'],[.92,.28,'#ef9ef8'],[1.19,.11,'#ffc6fc'],[1.23,0,'#ffe5fb']],10)
 for(const s of [-1,1]){
   put('stone',x-.04,y+1.12,z+s*.17,.098,.108,.088,'#e29cff')
   const a=.16+s*.74
   put('round',...polar(x,y+.734,z,a,.304),.084,.118,.096,'#110c26',0,a)
   put('stone',...polar(x,y+.782,z,a,.38),.038,.044,.04,'#ffffff',0,0,0,true)
   put('stone',...polar(x,y+.695,z,a+.08*s,.37),.019,.02,.019,'#d4f7ff',0,0,0,true)
   put('stone',...polar(x,y+.61,z,a+.12*s,.31),.042,.024,.03,'#ff9ac2')
 }
 const glass=new T.MeshBasicMaterial({color:'#a4e2ff',transparent:true,opacity:.18,depthWrite:false})
 const r=.67,cy=y+.78
 mesh(new T.SphereGeometry(r,18,11,0,tau,0,2.49),glass,x,cy,z)
 // Crisp curved specular highlights along the glossy bubble helmet, clear of Quib's eyes.
 for(const [a,b,w,t] of [[-1.54,-.56,.065,.74],[-1.2,-.71,.032,.88],[.54,1.45,.028,1.38],[-1.68,-1.52,.19,1.83]]){
   const f=(az,el)=>polar(x,cy+(r+.006)*cos(el),z,az,(r+.006)*sin(el))
   for(let i=0;i<6;i++){
     const lo=a+(b-a)*i/6,hi=a+(b-a)*(i+1)/6
     fire([f(lo,t-w),f(hi,t-w),f(hi,t+w),f(lo,t+w)],i<3?'#ffffff':'#b8f0ff')
   }
 }
}
function skiff(x,z,rot,col=MINT){
 const c=cos(rot),s=sin(rot),quib=col==='#9a8bd0'
 const at=(u,h,v=0)=>[x+c*u-s*v,WY+h,z+s*u+c*v]
 // Raked transom, planing chine with aqua water-bounce, turned-up stem, ivory fender & planked timber deck.
 const hull=[[-1.98,.19,.23],[-1.63,.63,.13],[-.95,.83,.06],[.8,.79,.025],[1.55,.54,.105],[2.1,0,.26]]
 const course=[[-.35,.51,'#1e4268'],[.08,.97,quib?'#583d96':BLUE],[.49,1,quib?'#9474d1':col],[.535,1.06,GOLD],[.68,1.03,'#fff6d8'],[.71,.82,'#fffbe6'],[.64,.79,TIM[0]]]
 for(let i=1;i<hull.length;i++){
   const pt=(k,j,dir)=>{const [u,w,h]=hull[k],[v,f]=course[j];return at(u,v+h,dir*f*w)}
   for(let j=1;j<course.length;j++)for(const dir of [-1,1]){
     const a=course[j-1][2],b=course[j][2]
     tint([pt(i-1,j-1,dir),pt(i,j-1,dir),pt(i,j,dir),pt(i-1,j,dir)],[a,a,b,b])
   }
   const deck=[pt(i-1,6,-1),pt(i,6,-1),pt(i-1,6,1)]
   if(i<hull.length-1)deck.splice(2,0,pt(i,6,1))
   tint(deck,i%2?TIM[2]:TIM[1])
   if(i===1)for(let j=1;j<course.length;j++)tint([pt(0,j-1,-1),pt(0,j-1,1),pt(0,j,1),pt(0,j,-1)],course[j][2])
 }
 for(const u of [-.95,-.44,.04,.52])box(...at(u,.723),.45,.05,1.17,TIM[2],0,rot)
 for(const u of [-1.14,.73])box(...at(u,.791),.22,.09,1.14,TIM[3],0,rot)
 wake(x,z,2.19,.89,rot,quib)
 const mast=quib?1.39:.84
 beam(at(mast,.67),at(mast,2.54),.038,BRONZE)
 turn(...at(mast,.74),[[0,.10,INK],[.05,.09,GOLD],[.09,.055,BRONZE]],7)
 // Two-panel fluttering triangular pennant with crisp cream winged-droplet emblem.
 const fColA=quib?'#ef3545':PLUM, fColB=quib?'#c42138':'#3d2458'
 const flag=(u,h)=>at(u,h,.045*sin((mast-u)*4.2))
 tint([flag(mast,2.42),flag(mast-.52,2.24),flag(mast-.52,1.92),flag(mast,1.76)],[fColA,fColB,fColB,fColA])
 tint([flag(mast-.52,2.24),flag(mast-1.08,2.08),flag(mast-.52,1.92)],[fColB,fColA,fColB])
 const flagPlane=(d,h,u)=>at(u,h,.045*sin((mast-u)*4.2)+d)
 badge(flagPlane,-.034,2.085,mast-.34,.235,CREAM)
 badge(flagPlane,.034,2.085,mast-.34,.235,CREAM)
 jewel(...at(mast,2.60),.108,.135,GOLD)
 beam(at(1.65,.64),at(1.9,1.02),.048,BRONZE)
 jewel(...at(1.9,1.08),.118,.13,SUN)
 if(quib){
   const [px,,pz]=at(-.51,0)
   pilot(px,pz)
   // Miniature brass helm wheel & compass binnacle right in front of Quib.
   beam(at(.02,.74,0),at(-.08,1.12,0),.042,BRONZE)
   turn(...at(-.08,1.10,0),[[0,.10,BRONZE],[.04,.12,GOLD],[.08,.07,TEAL]],8)
   band(...at(-.14,1.14,0),.18,.024,GOLD,true,rot+Math.PI/2)
   // Chunky brass-and-plum bow capstan with wound golden mooring rope turns.
   turn(...at(.68,.8,-.2),[[0,.195,INK],[.09,.215,GOLD],[.12,.165,PLUM],[.35,.165,INK],[.39,.225,GOLD],[.43,0,SUN]],9)
   for(let w=0;w<3;w++){
     const cp=[]
     for(let j=0;j<=10;j++){const a=j*tau/10;cp.push(at(.68+.185*cos(a),.94+w*.055,-.2+.185*sin(a)))}
     sculptTube(cp,.024,'#ffcf59',4,true)
   }
   // Fore & aft brass horn cleats on the gunwale.
   cleat(...at(1.18,.72,-.50),rot);cleat(...at(-1.12,.72,.56),rot)
   // Stern teal stowage crate, stowed luminous aqua float & brass stern lantern.
   box(...at(-1.48,.935),.46,.29,.53,TEAL,0,rot)
   box(...at(-1.48,.945),.13,.31,.55,GOLD,0,rot)
   put('round',...at(-1.42,.88,-.42),.16,.15,.16,MINT)
   band(...at(-1.42,.88,-.42),.17,.022,CORAL,true,rot)
   beam(at(.17,.73,.07),at(.11,1.17,.06),.045,BRONZE)
   put('round',...at(.11,1.2,.06),.09,.09,.09,CORAL)
   const side=(d,h,u)=>at(u,h,-d)
   badge(side,.848,.354,-.08,.305)
   // Braided golden mooring line arcing smoothly from Quib's bow cleat to the quay bollard at 84.5 (0 extra draw calls).
   sculptTube([at(1.2,.82,-.52),[-117.1,-.30,84.6],[-115.45,-.16,84.55],[-114.32,.34,84.5]],.040,(t,k,ny)=>((Math.floor(t*22)+k)%2)?(ny>0?'#ffdd78':'#be742c'):(ny>0?'#ffb842':'#9a5820'),5,true)
 }else{
   box(...at(-.41,.95),.73,.4,.89,PLUM,0,rot)
   box(...at(-.41,1.18),.76,.13,.94,GOLD,0,rot)
   for(const t of [-.42,-.23,-.04,.15])box(...at(t,1.27),.07,.06,.72,INK,0,rot)
 }
}
function office(){
 const x=OFX,z=OFZ,y=.02
 // Flush stone plaza slab meeting the east quay apron (x -109.6, y 0.02) so the office sits solidly above ground
 pad([-109.6,90,8.2,15],-.24,.26,'#8c7ea5')
 put('flute',x,.26,z,4.15,.56,4.15,ST[2]);put('post',x,.62,z,3.45,.20,3.45,ST[4])
 put('post',x,y+1.05,z,3.3,1.0,3.3,'#2f9a86')
 put('post',x,y+2.5,z,3.2,1.9,3.2,'#f2dcb2')
 put('post',x,y+3.5,z,3.38,.14,3.38,TIM[1])
 for(let i=0;i<8;i++){
   const a=i*tau/8+tau/16
   put('box',x+3.2*cos(a),y+2.4,z+3.2*sin(a),.1,.95,1.0,'#2a2c50',0,a)
   put('box',x+3.12*cos(a),y+2.4,z+3.12*sin(a),.06,1.1,1.15,CREAM,0,a)
 }
 // Four consistent 0.175 m risers from the quay slab (y 0.02, rooted to -0.04) up to a flush 0.98 m door landing (y 0.72), with solid handrails
 const yBot=-.04
 for(let i=0;i<3;i++){
   const top=y+(i+1)*.175, h=top-yBot, sx=-111.50+i*.36
   box(sx,yBot+h/2,z,.36,h,1.8,TIM[1])
   box(sx-.15,top+.006,z,.065,.014,1.76,CREAM)
 }
 // Top landing tucked flush into the door threshold (x -110.60..-109.62, top y 0.72)
 {const top=y+.70, h=top-yBot
  box(-110.11,yBot+h/2,z,.98,h,1.8,TIM[1])
  box(-110.57,top+.006,z,.065,.014,1.76,CREAM)
  box(x-3.34,top+.01,z,.14,.025,1.5,CREAM)}
 // Solid sloped cheek stringers and continuous dual handrails (clear width 1.64 m >= 1.1 m)
 for(const s of [-1,1]){
   const rz=z+s*.86
   slab('x',-111.68,-110.60,z+s*.90,.08,.22,.74,.28,TIM[0])
   box(-110.11,.35,z+s*.90,.98,.78,.08,TIM[0])
   const posts=[[-111.64,yBot,1.06],[-110.96,.30,1.44],[-110.56,.68,1.66],[-109.76,.68,1.66]]
   for(const [px,py0,py1] of posts)beam([px,py0,rz],[px,py1,rz],.04,TIM[0])
   put('seed',-111.64,1.09,rz,.06,.06,.06,AMB);put('seed',-110.56,1.69,rz,.055,.055,.055,AMB)
   beam([-111.64,1.06,rz],[-110.56,1.66,rz],.04,CREAM);beam([-110.56,1.66,rz],[-109.76,1.66,rz],.04,CREAM)
   beam([-111.64,.62,rz],[-110.56,1.22,rz],.028,TIM[3]);beam([-110.56,1.22,rz],[-109.76,1.22,rz],.028,TIM[3])
 }
 box(x-3.24,y+1.76,z,.18,2.12,1.4,CORAL)
 box(x-3.34,y+2.08,z,.03,.94,1.12,'#2a2c50')
 box(x-3.38,y+1.65,z-.58,.065,.35,.055,AMB)
 put('dome',x,y+3.55,z,4.2,1.9,4.2,CORAL)
 for(let i=0;i<8;i++){const a=i*tau/8;beam([x+4.15*cos(a),y+3.6,z+4.15*sin(a)],[x,y+5.45,z],.07,CREAM)}
 put('post',x,y+6.2,z,1.3,1.4,1.3,'#f2dcb2');put('post',x,y+6.25,z,1.36,.5,1.36,'#2a2c50')
 put('dome',x,y+6.9,z,1.7,1.0,1.7,'#5a58a8');put('spire',x,y+8.3,z,.12,1.6,.12,CREAM);put('seed',x,y+9.2,z,.22,.22,.22,AMB,0,0,0,true)
 // awning over the quay door, in coral and cream stripes
 for(let i=0;i<5;i++)slab('x',x-5.4,x-3.2,z-1.6+i*.8,.8,y+2.65,y+3.28,.06,i%2?CORAL:CREAM)
 for(const dz of [-2,2])beam([x-5.3,-.05,z+dz],[x-5.3,y+2.7,z+dz],.07,TIM[1])
 for(let i=0;i<2;i++)box(x-4.4,.24,z+1.8-i*3.6,1.3,.48,.7,TIM[2]) // benches seated flush on quay slab
 put('post',x-5.6,.4,z-2.6,.45,.8,.45,'#5b4a82');put('post',x-5.6,.8,z-2.6,.5,.08,.5,AMB)
 box(x-5.38,y+2.98,z,.08,.69,2.88,TIM[0])
 sign('Berth office',x-5.43,y+2.99,z,2.8,.62,'#251e40',-Math.PI/2,AMB)
 // signal mast on the quay edge with port and starboard lights and a pennant, wired back to the office roof and a grounded anchor
 const mx=X1+.9,mz=Z1-6.5
 beam([mx,QY-.05,mz],[mx,11.4,mz],.2,CREAM);for(let i=0;i<4;i++)put('post',mx,QY+1.5+i*2.4,mz,.26,.3,.26,i%2?CORAL:TIM[2])
 beam([mx,8.4,mz-1.8],[mx,8.4,mz+1.8],.09,CREAM)
 put('seed',mx,8.4,mz-1.9,.26,.3,.26,CORAL,0,0,0,true);put('seed',mx,8.4,mz+1.9,.26,.3,.26,MINT,0,0,0,true)
 put('seed',mx,11.65,mz,.46,.5,.46,'#ffdba0',0,0,0,true);put('dome',mx,11.95,mz,.7,.32,.7,CORAL)
 put('tri',mx+.9,10.3,mz,1.0,2.0,.04,CORAL,0,0,Math.PI/2)
 tube([[mx,10.8,mz],[x-2.6,y+5.6,z+1.6]],.025,CREAM)
 box(-107.2,.08,110.2,.7,.46,.7,ST[2]);beam([-107.2,-.15,110.2],[-107.2,.62,110.2],.07,'#3b3358')
 tube([[mx,10.8,mz],[-107.2,.54,110.2]],.025,CREAM)
}
// ---------------------------------------------------------------- pass 3: sparkle, bunting, spare buoys, sister carrier (all in the two shared draws)
function star(x,z,r,col,y=WY+.05){
 const q=(a,b)=>[x+a,y,z+b]
 fire([q(-r,0),q(0,r*.22),q(r,0),q(0,-r*.22)],col)
 fire([q(0,-r*.7),q(r*.2,0),q(0,r*.7),q(-r*.2,0)],col)
}
function bunting(a,b,n,sag=.55){
 const p=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-sag*4*t*(1-t),a[2]+(b[2]-a[2])*t]
 sculptTube([p(0),p(.25),p(.5),p(.75),p(1)],.02,INK,4,true)
 const cols=[CORAL,MINT,AMB,'#b78cf0','#fff1c4']
 for(let i=0;i<n;i++){
   const t0=(i+.2)/n,t1=(i+.8)/n,tm=(t0+t1)/2,P0=p(t0),P1=p(t1),Pm=p(tm)
   tint([P0,P1,[Pm[0],Pm[1]-.42,Pm[2]]],cols[i%5])
 }
}
function sister(x,y,z){ // a small airborne sister carrier far off, trailing pink tendrils
 turn(x,y,z,[[-.9,0,'#2d6a58'],[-.6,1.8,'#2f8f7c'],[0,3.2,'#4fc7a0'],[.7,2.4,'#8fe6b8'],[1.1,0,'#d9ffd0']],9,tint)
 turn(x,y,z,[[-.2,3.22,GOLD],[-.1,3.28,BRONZE],[.02,3.2,GOLD]],9)
 for(let i=0;i<4;i++){
   const w=-1.9+i*1.25
   fire([[x+w-.18,y,z-3.15],[x+w+.18,y,z-3.15],[x+w+.14,y+.34,z-3.17],[x+w-.14,y+.34,z-3.17]],'#ffd77a')
 }
 for(const s of [-1,1])sculptTube([[x+s*1.2,y-.6,z],[x+s*1.9,y-3,z+1],[x+s*1.1,y-5.5,z-.5],[x+s*1.7,y-7.5,z+.4]],t=>.22*(1-t)+.04,'#ff8fb0',5,true)
 sculptTube([[x,y-.8,z+1],[x-.4,y-3.4,z+1.5],[x+.3,y-5.8,z+1.2]],t=>.2*(1-t)+.04,'#f26b95',5,true)
}
function life(){
 // sharp four-point glints scattered over the open water, clear of the gangway spans and the hull shadow
 for(let i=0;i<70;i++){
   const x=X0+2+randomAt(i+4001)*33,z=Z0+2+randomAt(i+4101)*28
   if(Math.hypot((x-HX)/6.5,(z-HZ-1.5)/11.5)<1)continue
   if(Math.abs(z-86.5+(x+114.6)*.2)<1.4&&x<-114&&x>-128)continue
   if(Math.abs(z-98)<1.4&&x<-114&&x>-128)continue
   star(x,z,.34+randomAt(i+4201)*.5,i%3?'#e6fffb':i%2?'#fff3b0':'#9ff6ff',WY+.045+.001*(i%5))
 }
 // spare buoys in the calm pocket between the two spans, and tiny round floats near the pontoon
 for(const [x,z,c] of [[-118.4,92.6,MINT],[-122.4,93.8,CORAL],[-117.2,95.4,AMB]])buoy(x,z,c)
 for(const [x,z,c] of [[-135.5,88.2,CORAL],[-139,88.8,MINT],[-143,87.6,AMB]]){
   put('round',x,WY+.1,z,.3,.24,.3,c);put('band',x,WY+.12,z,.32,.32,1,CREAM,Math.PI/2)
   star(x+.35,z-.2,.2,'#ffffff')
 }
 // bunting strung between the quay lamps (globe height 4.4)
 const lg=[-146.5,-137,-127.5,-120]
 for(let i=1;i<lg.length;i++)bunting([lg[i-1]+0,4.3,Z0+.5],[lg[i],4.3,Z0+.5],9)
 const zl=[92.2,102.5,109]
 for(let i=1;i<zl.length;i++)bunting([X1-.8,4.3,zl[i-1]],[X1-.8,4.3,zl[i]],8)
 // lantern bollards, a rope coil and barrels on the east quay apron
 lanternBollard(X1+1,QY,94.2,CORAL);lanternBollard(X1+1,QY,100.5,MINT)
 ropeCoil(X1+1.1,QY+.02,97.3,.34)
 barrel(X1+1.2,QY,90.9,.27,.62);barrel(X1+1.62,QY,91.25,.25,.58,'#7a4d3e',CORAL)
 sister(-170,29.5,83)
}
function props(){
 for(const [x,z,c] of [[-148,84.15,CORAL],[-147.8,108.6,MINT],[-116,106.6,CORAL],[-116.2,85.4,MINT]])buoy(x,z,c)
 // channel gates: port and starboard pairs, then a far pair beyond the arch
 for(const [x1,x2,z] of [[-123.5,-118.5,117],[-123.7,-117.6,131]]){buoy(x1,z,CORAL);buoy(x2,z,MINT)}
 // pod skiffs: one off the slipway, two moored cleanly alongside the west and east pontoon boarding edges
 skiff(-147,86.4,.35,MINT)
 skiff(-142.65,84.4,1.48,CORAL);tube([[-141.1,.21,84.4],[-141.8,.08,85.3],[-142.48,.12,86.29]],.025,CREAM,false,true)
 skiff(-119.2,83.6,1.50,'#9a8bd0');tube([[-120.9,.21,84.4],[-120.0,.09,84.95],[-119.07,.12,85.50]],.025,CREAM,false,true)
 // a few story props: net floats stacked beside the office, a coil of line and a cart of empty totes
 for(let i=0;i<6;i++)put('round',X1+.5+(i%3)*.75,QY+.38+(i>2)*.6,Z1-1.9+(i%2)*.1,.4,.38,.4,[CORAL,MINT,AMB][i%3])
 rope(X1+.8,Z1-5.2,.5)
}

// ---------------------------------------------------------------- night: pools of warm light, a swept beam, glow on the water
function night(){
 ctx.group('nightBasin')
 const mat=new T.MeshBasicMaterial({color:'#ffb35c',transparent:true,opacity:.34,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-6})
 const matM=new T.MeshBasicMaterial({color:'#8fe3cf',transparent:true,opacity:.30,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-6})
 const disc=new T.CircleGeometry(1,24)
 const pool=(x,y,z,r,m=mat)=>{const o=new T.Mesh(disc,m);o.rotation.x=-Math.PI/2;o.position.copy(V(x,y,z));o.scale.setScalar(r);ctx.groups.nightBasin.add(o)}
 for(const x of [-146.5,-137,-127.5,-120]){pool(x,QY+.03,Z0-.6+1,3.2);pool(x,WY+.2,Z0+4.5,3.4)}
 for(const z of [92.2,102.5,109]){pool(X1+1.4,QY+.03,z,3);pool(X1-4.5,WY+.2,z,3.2)}
 pool(OFX-4.5,.1,OFZ,5.2);pool(OFX,.1,OFZ,6.5)
 pool(LHX,3,LHZ,4.2);pool(LHX,WY+.2,Z1-3,7,mat)
 pool(HX,WY+.2,HZ,18,matM)
 for(const [x,z] of [[-123.5,117],[-118.5,117],[-123.7,131],[-117.6,131]])pool(x,WY+.2,z,2.2,x<-120?mat:matM)
 pool(-114.95,3,Z1+6.2,3,matM)
 // lighthouse sweeps: two faint additive wedges, one over the sea, one across the basin and the hull
 for(const a of [1.35,1.35+Math.PI]){
   const g=new T.ConeGeometry(3.4,24,12,1,true).translate(0,-12,0)
   const o=new T.Mesh(g,new T.MeshBasicMaterial({color:'#ffd9a0',transparent:true,opacity:.05,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}))
   o.position.copy(V(LHX,15.2,LHZ));o.rotation.set(0,a,Math.PI/2);ctx.groups.nightBasin.add(o)
 }
 // glowing window panes at the harbour office and the reed tips (lit instances)
 for(let i=0;i<8;i++){const a=i*tau/8+tau/16;put('box',OFX+3.3*cos(a),2.42,OFZ+3.3*sin(a),.04,.8,.9,'#f2b56c',0,a,0,true)}
 put('box',OFX-3.365,2.1,OFZ,.02,.84,1.0,'#ffb35c',0,0,0,true)
 for(let i=0;i<7;i++){const a=i*tau/7;put('seed',HX+17.5*cos(a),WY+.2,HZ+14.5*sin(a),.12,.1,.12,i%2?MINT:CORAL,0,0,0,true)}
 const pl=[[LHX,18,LHZ,AMB,1.6,60],[OFX,5.5,OFZ,'#ffb35c',1.1,28],[-132,2.5,Z0-.6,'#ffb35c',.9,36],[-113,4.4,Z1-6.5,'#ffb35c',.8,22]]
 for(const [x,y,z,c,i,d] of pl){const p=new T.PointLight(c,i,d,2);p.position.copy(V(x,y,z));ctx.groups.nightBasin.add(p)}
}

export default function build(){
 ;({put,box,pad,beam,tube,sign}=ctx);k=0
 ctx.group('Basin')
 tint=surfaces('Harbour enamel');fire=surfaces('Glints and beacons',true);put=reduced
 water();quay();boarding();freight();bank();breakwater();office();props();life()
 tint.flush();fire.flush();put=ctx.put
 night()
}
