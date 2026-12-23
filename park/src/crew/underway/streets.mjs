// Back-of-house overhaul seat: underway. Called once from boh.mjs before ctx.finish().
// The Underway is our Disney "utilidor" (guide §15): a working service tunnel that is still a designed place.
// Six colour-coded sectors, each with its own wall band, floor stripe, ceiling and shape language (§9: square west
// works, round spring, pointed orchard). Tugger lane and walking lane are kerbed apart. Props tell stories (§9).
// Coordinates are x, height, north (plan metres). Groups: shellB (visible in the Underway cutaway), lidB (ceiling,
// hidden in the cutaway) and nightB (night accents only).
import * as T from 'three'
import {V,ctx,cos,sin,plant} from '../../core/scene-context.mjs'
import {aroundCircle} from '../../core/lists.mjs'
const {D}=ctx
const Y0=D.levels.B, TOP=4.1, PI=Math.PI
const hex=c=>c.length===4?'#'+[1,2,3].map(i=>c[i]+c[i]).join(''):c
const mix=(p,q,t)=>{p=hex(p);q=hex(q);return '#'+[1,3,5].map(i=>Math.round(parseInt(p.slice(i,i+2),16)*(1-t)+parseInt(q.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('')}
const INK='#1f2433', NAVY='#2a3350', STEEL='#c3ccd6', GRAPH='#3e4757', CONC='#8b95a3', YEL='#ffd23a', CREAM='#f4efe0', WARM='#ffe2a6', COOL='#e6f6ff'
const PIPE={water:'#3b8fe8',air:'#f0c928',steam:'#ee7b30',chill:'#2cc5b8',drain:'#8bd44a',fire:'#dd3b3b',power:'#4b5670'}
const JEWEL=['#ff8063','#39c6cb','#ad73db','#f9bd44','#d84178','#4da1d9','#95dba3']
// ---- Sectors: colour, shape language and street name. Stripe colours come from the plan's palettes -----------------
const PAL=D.palette
const CREW={n:1,name:'CREW',street:'Crew Row',c:PAL.SECW[2],shape:'square'}
const SPINE={n:2,name:'SPINE',street:'Spine Street',c:'#3b82e8',shape:'square'}
const TIDE={n:3,name:'TIDE',street:'Tide Way',c:PAL.SECS[2],shape:'round'}
const WORKS={n:4,name:'WORKS',street:'Works Walk',c:PAL.SECN[2],shape:'square'}
const DOCK={n:5,name:'DOCK',street:'Dock Lobby',c:'#43c25a',shape:'pointed'}
const SEED={n:6,name:'SEED',street:'Seed Spur',c:'#9a67e6',shape:'pointed'}
export const SECS=[CREW,SPINE,TIDE,WORKS,DOCK,SEED]
export function sec(x,z){
 if(x>=8&&x<=14&&z>=57)return SEED
 if((x<-38&&z>=55)||(x<-48&&z>=50))return DOCK
 if(x<-48)return CREW
 if(x<-38)return SPINE
 if(z<=28)return TIDE
 if(z<40)return SPINE
 return WORKS
}
const tint=s=>mix('#ebe5d6',s.c,.2)
// ---- Lane rectangles [x0,x1,z0,z1]: south, north and west come from layout.json (plan seat); the spine jogs are ours --
const rects=(k,p)=>D.items.filter(i=>i.l==='B'&&i.k===k&&(!p||i.p===p)).map(i=>[i.b[0],i.b[0]+i.b[2],i.b[1],i.b[1]+i.b[3]])
const SPINE_TUG=[[-44.6,-40,11,14],[-40,-38,9,14],[-44.6,-41.6,14,37],[-48,-44.6,24,27],[-47.9,-41.6,37,40],[-47.9,-44.95,40,54.8],[-52,-47.9,51.8,54.8],[-47.9,-35.5,52.05,54.8]]
const SPINE_PED=[[-41.4,-38,16.2,18],[-41.4,-39.6,16.2,36.2],[-44.78,-44.15,40.3,52]]
const SPUR_TUG=[[11.85,13.85,54.8,70.4]]
const SPUR_PED=[[8.15,9.9,57,62],[8.15,11.4,66.2,70.4]]
const TUG=[...rects('lane','TUG'),...SPINE_TUG,...SPUR_TUG]
const PED=[...rects('lane','WALK'),...SPINE_PED,...SPUR_PED]
const CORES=D.items.filter(i=>i.l==='B'&&i.solid).map(i=>[i.b[0],i.b[0]+i.b[2],i.b[1],i.b[1]+i.b[3]])
const SOUTH_ISLAND=[-31.8,31.8,12.35,16]
const L0=.115   // the plan paints its lane pads up to 0.115 m; our paint sits on top of them
// ---- Niches: recesses beyond the boundary wall (the shell seat leaves matching openings) ------------------------
const NICHES=[
 {n:'S',fx:9,a:-31,b:-26,t:'cart',id:'T-1'},{n:'S',fx:9,a:-21,b:-14,t:'break',id:'T-2'},{n:'S',fx:9,a:-9,b:-4,t:'cart',id:'T-3'},
 {n:'S',fx:9,a:7,b:14,t:'break',id:'T-4'},{n:'S',fx:9,a:20,b:25,t:'cart',id:'T-5'},
 {n:'N',fx:18,a:12,b:17,t:'cart',id:'T-6'},{n:'N',fx:18,a:26,b:33,t:'break',id:'T-7'},
 {n:'S',fx:47,a:-30,b:-23,t:'break',id:'W-1'},{n:'S',fx:47,a:-4,b:1,t:'cart',id:'W-2'},{n:'S',fx:47,a:26.5,b:33,t:'break',id:'W-3'},
 {n:'N',fx:57,a:-33,b:-27,t:'cart',id:'W-4'},{n:'N',fx:57,a:-23,b:-16,t:'break',id:'W-5'},{n:'N',fx:57,a:-5,b:2,t:'break',id:'W-6'},{n:'N',fx:57,a:16,b:21,t:'cart',id:'W-7'},{n:'N',fx:57,a:32.5,b:39,t:'break',id:'W-8'},
 {n:'W',fx:-48,a:12,b:16,t:'cart',id:'S-1'},{n:'W',fx:-48,a:42.5,b:48.5,t:'break',id:'S-2'},{n:'E',fx:-28,a:30,b:37,t:'break',id:'S-3'},
 {n:'E',fx:14,a:57.8,b:62.2,t:'cart',id:'D-1'}
]
const FACE={S:'N',N:'S',W:'E',E:'W'}
let cur
const grp=k=>{cur=ctx.group(k);return cur}
// Absolute box: plan extents, heights above the Underway floor.
const bx=(x0,x1,z0,z1,h0,h1,c,lit=false)=>ctx.put('box',(x0+x1)/2,Y0+(h0+h1)/2,(z0+z1)/2,x1-x0,h1-h0,z1-z0,c,0,0,0,lit)
const pipe=(a,b,r,c,lit=false)=>ctx.beam([a[0],Y0+a[1],a[2]],[b[0],Y0+b[1],b[2]],r,c,lit)
const QY=new T.Vector3(0,1,0), QX=new T.Vector3(1,0,0)
// A frame sits at plan (x,z), looking along `face` (the direction its front points). u runs to the viewer's right, v out
// of the face, h up. Boxes are centred; heights are above the Underway floor.
const ROT={S:0,N:PI,E:PI/2,W:-PI/2}
function F(x,z,face){
 const f=ROT[face],c=Math.cos(f),s=Math.sin(f)
 const loc=(u,v)=>[x+c*u+s*v,z+s*u-c*v]
 const disc=new T.Quaternion().setFromAxisAngle(QY,f).multiply(new T.Quaternion().setFromAxisAngle(QX,PI/2))
 const o={f,loc,x,z,face,
  b:(u,h,v,w,hh,d,col,lit=false)=>{const [X,Z]=loc(u,v);ctx.put('box',X,Y0+h,Z,w,hh,d,col,0,f,0,lit)},
  k:(kind,u,h,v,w,hh,d,col,lit=false,rx=0,rz=0)=>{const [X,Z]=loc(u,v);ctx.put(kind,X,Y0+h,Z,w,hh,d,col,rx,f,rz,lit)},
  // Disc facing out of the face; r radius, d thickness.
  d:(u,h,v,r,d,col,lit=false)=>{const [X,Z]=loc(u,v);ctx.put('post',X,Y0+h,Z,r,d,r,col,disc,0,0,lit)},
  ball:(u,h,v,r,col,lit=false)=>{const [X,Z]=loc(u,v);ctx.put('seed',X,Y0+h,Z,r,r,r,col,0,0,0,lit)},
  cyl:(u,h,v,r,hh,col,lit=false)=>{const [X,Z]=loc(u,v);ctx.put('post',X,Y0+h,Z,r,hh,r,col,0,0,0,lit)},
  // Wheel or roller whose axis runs along u.
  wheel:(u,h,v,r,wd,col)=>{const [X,Z]=loc(u,v);ctx.put('post',X,Y0+h,Z,r,wd,r,col,0,f,PI/2)}
 }
 return o
}
// ---- Text plates and badges (canvas, sign-style) ------------------------------------------------------------------
const mats=new Map()
function plateMat(str,w,h,bg,fg,shape,double){
 const key=[str,w,h,bg,fg,shape,double].join('|')
 if(!mats.has(key)){
   const K=170,cw=Math.max(64,Math.round(w*K)),ch=Math.max(64,Math.round(h*K))
   const cv=document.createElement('canvas');cv.width=cw;cv.height=ch
   const a=cv.getContext('2d')
   a.fillStyle=bg;a.fillRect(0,0,cw,ch)
   if(shape){
     // Badge: the sector's shape language carries the number.
     a.fillStyle=fg;a.strokeStyle='#fff6dc';a.lineWidth=ch*.05
     const cx=cw/2,cy=ch/2,r=Math.min(cw,ch)*.42
     a.beginPath()
     if(shape==='round')a.arc(cx,cy,r,0,PI*2)
     else if(shape==='square')a.rect(cx-r*.9,cy-r*.9,r*1.8,r*1.8)
     else{a.moveTo(cx,cy-r*1.05);a.lineTo(cx+r*1.0,cy+r*.8);a.lineTo(cx-r*1.0,cy+r*.8);a.closePath()}
     a.fill();a.stroke()
     a.fillStyle=bg;a.font='bold '+Math.round(ch*(shape==='pointed'?.4:.52))+'px sans-serif';a.textAlign='center';a.textBaseline='middle'
     a.fillText(str,cx,cy+(shape==='pointed'?ch*.1:ch*.03))
   }else{
     a.fillStyle=fg;a.fillRect(ch*.1,ch*.1,ch*.06,ch*.8);a.fillRect(cw-ch*.16,ch*.1,ch*.06,ch*.8)
     a.font='bold '+Math.round(ch*.5)+'px sans-serif';a.textAlign='center';a.textBaseline='middle'
     a.fillText(str.toUpperCase(),cw/2,ch*.54,cw*.86)
   }
   const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
   mats.set(key,new T.MeshBasicMaterial({map:t,side:double?T.DoubleSide:T.FrontSide}))
 }
 return mats.get(key)
}
// Plate in a frame: u,h,v are its centre; faces the frame's front.
function plate(fr,str,u,h,v,w,hh,bg=NAVY,fg=WARM,shape=null,double=false){
 const o=new T.Mesh(new T.PlaneGeometry(w,hh),plateMat(str,w,hh,bg,fg,shape,double))
 const [X,Z]=fr.loc(u,v);o.position.copy(V(X,Y0+h,Z));o.rotation.y=fr.f;cur.add(o);return o
}
const badge=(fr,s,u,h,v,size,double=false)=>plate(fr,String(s.n),u,h,v,size,size,NAVY,s.c,s.shape,double)
// ---- Boundary of the Underway floors -----------------------------------------------------------------------------
const FL=ctx.P.streets?ctx.P.floors.B:D.floors.B
const inFl=(x,z)=>FL.some(([a,b,w,d])=>x>=a-1e-6&&x<=a+w+1e-6&&z>=b-1e-6&&z<=b+d+1e-6)
function edges(){
 const raw=[]
 for(const [a,b,w,d] of FL)for(const [n,fx,s,e] of [['S',b,a,a+w],['N',b+d,a,a+w],['W',a,b,b+d],['E',a+w,b,b+d]]){
   const nx=n==='E'?1:n==='W'?-1:0, nz=n==='N'?1:n==='S'?-1:0
   let run=null
   for(let t=s;t<e-1e-9;t+=.25){
     const m=Math.min(t+.25,e),mid=(t+m)/2
     if(!inFl(nx?fx+nx*.05:mid,nz?fx+nz*.05:mid)){
       if(run&&Math.abs(run[3]-t)<1e-9)run[3]=m;else raw.push(run=[n,fx,t,m])
     }
   }
 }
 raw.sort((p,q)=>p[0]<q[0]?-1:p[0]>q[0]?1:p[1]-q[1]||p[2]-q[2])
 const out=[]
 for(const r of raw){const l=out[out.length-1];if(l&&l[0]===r[0]&&l[1]===r[1]&&r[2]<=l[3]+1e-9)l[3]=Math.max(l[3],r[3]);else out.push(r.slice())}
 return out
}
const EDGES=edges()
// Intervals of one edge not given to niches, split wherever the sector changes.
function runs(n,fx,s,e){
 const gaps=NICHES.filter(q=>q.n===n&&q.fx===fx)
 const along=t=>n==='S'||n==='N'
 const sg=n==='S'||n==='W'?.3:-.3
 const at=t=>{const [x,z]=along()?[t,fx+sg]:[fx+sg,t];return sec(x,z)}
 const out=[]
 let a=null,sc=null
 for(let t=s;t<e-1e-9;t+=.25){
   const m=Math.min(t+.25,e),mid=(t+m)/2
   const gap=gaps.some(q=>mid>q.a&&mid<q.b), c=at(mid)
   if(gap||(a!==null&&c!==sc)){if(a!==null){out.push([a,t,sc]);a=null}}
   if(!gap&&a===null){a=t;sc=c}
 }
 if(a!==null)out.push([a,e,sc])
 return out
}
// ---- Walls: two-tone dado, sector stripe, pilasters in the sector's shape language ------------------------------
function walls(){
 grp('shellB')
 for(const [n,fx,s,e] of EDGES){
   const ax=n==='S'||n==='N', sg=n==='S'||n==='W'?1:-1
   // wall box with inset i0..i1 from the boundary
   const W=(a,b,i0,i1,h0,h1,c,lit=false)=>{
     const p0=fx+sg*i0,p1=fx+sg*i1
     if(ax)bx(a,b,Math.min(p0,p1),Math.max(p0,p1),h0,h1,c,lit);else bx(Math.min(p0,p1),Math.max(p0,p1),a,b,h0,h1,c,lit)
   }
   for(const [a,b,S] of runs(n,fx,s,e)){
     if(b-a<.2)continue
     const body=tint(S), deep=mix(S.c,INK,.25)
     W(a,b,0,.14,0,TOP,body)
     W(a,b,0,.2,0,.95,'#2c3446')
     W(a,b,0,.17,1.06,1.5,S.c)                        // sector stripe at hand height
     W(a,b,0,.16,1.56,1.6,CREAM)
     W(a,b,0,.17,3.12,3.3,deep)                       // frieze under the vault springing
     W(a,b,0,.3,3.92,TOP,'#222a3c')                   // cornice
     W(a,b,.2,.33,.34,.46,YEL)                        // bumper rail
     W(a,b,.2,.3,.66,.76,'#1d2230')
     // pilasters every 6 m
     for(let t=Math.ceil(a/6)*6+(ax?0:3);t<b-.3;t+=6){
       if(t<a+.4||(ctx.P.streets&&(n==='S'&&(fx===47&&(t===-18||t===6)||fx===11&&t===-42)||n==='W'&&fx===8&&(t===63||t===69)||n==='N'&&fx===57&&t===30)))continue // lost property, the crew's wall and their large pictures hang here
       if(S.shape==='round')for(const [h,r] of [[1.95,.3]])ctx.put('post',...(ax?[t,Y0+h,fx+sg*.2]:[fx+sg*.2,Y0+h,t]),r,3.9,r,mix(body,S.c,.35))
       else W(t-.3,t+.3,0,.3,0,3.9,mix(body,S.c,.3))
       W(t-.42,t+.42,0,.38,3.5,3.9,S.c)
       if(S.shape==='pointed')ctx.put('tri',...(ax?[t,Y0+3.9+.0,fx+sg*.2]:[fx+sg*.2,Y0+3.9,t]),.8,.2,.3,deep,0,ax?0:PI/2)
     }
   }
 }
}
// ---- Floors: tugger lane, walking lane, kerbs, bollards, sector stripes and thresholds ---------------------------
const CURBS=[[-35.5,35.5,54.8,55.2],...(ctx.P.streets?[[-35.5,-10.4,51.45,51.8],[-7.2,19.8,51.45,51.8],[23,35.5,51.45,51.8]]:[[-35.5,35.5,51.45,51.8]]),[-70,-48.7,27.05,27.75],[-41.6,-41.4,16.4,35.8],[-44.95,-44.78,41.0,51.4]]
const ZEBRA=[[-37.6,-35.6,9,12,'x'],[35.8,37.8,9,12,'x'],[-39.6,-36.6,52.05,54.8,'x'],[11.85,13.85,55.2,57,'z']]
const hit=(r,x,z,m=0)=>x>r[0]-m&&x<r[1]+m&&z>r[2]-m&&z<r[3]+m
// Visible stretches of one side of a lane rectangle: skip where another lane takes the edge.
function side(r,which,others,wd,hA,hB,col){
 const [x0,x1,z0,z1]=r, alongX=which==='S'||which==='N'
 const lo=alongX?x0:z0, hi=alongX?x1:z1
 const fx=which==='S'?z0:which==='N'?z1:which==='W'?x0:x1
 const outSg=which==='S'||which==='W'?-1:1
 let a=null
 for(let t=lo;t<=hi+1e-9;t+=.25){
   const [px,pz]=alongX?[Math.min(t,hi-.01),fx+outSg*.15]:[fx+outSg*.15,Math.min(t,hi-.01)]
   const blocked=t>hi-1e-9||others.some(o=>o!==r&&hit(o,px,pz))
   if(!blocked&&a===null)a=t
   if((blocked||t>=hi-1e-9)&&a!==null){
     const e=Math.min(t,hi)
     if(e-a>.3){
       const q=outSg>0?fx-wd-.03:fx+.03
       alongX?bx(a,e,q,q+wd,hA,hB,col):bx(q,q+wd,a,e,hA,hB,col)
     }
     a=null
   }
 }
}
function bollard(x,z,S,tall=1,h0=0){
 ctx.put('post',x,Y0+h0+.5*tall,z,.085,1*tall,.085,mix(S.c,INK,.15))
 ctx.put('post',x,Y0+h0+.8*tall,z,.092,.14,.092,'#f7f2e4')
 // The west Tide island uses the flanged octagonal castings in tide-way.mjs.
 if((x!==-41.5||z<24)&&!(x<0&&x>-32&&(z===12.51||z===15.84)))ctx.put('seed',x,Y0+h0+1.02*tall,z,.09,.05,.09,YEL,0,0,0,true)
}
function cutZebra([x0,x1,z0,z1],long){
 let out=[[long?x0:z0,long?x1:z1]]
 for(const [a,b,c,d] of ZEBRA){
   const [lo,hi,on]=long?[a,b,c<=z1&&d>=z0]:[c,d,a<=x1&&b>=x0]
   if(!on)continue
   out=out.flatMap(([s,e])=>e<=lo||s>=hi?[[s,e]]:[[s,lo],[hi,e]].filter(q=>q[1]-q[0]>.3))
 }
 return out
}
function lanes(){
 grp('shellB')
 const H=L0
 // Mask straight centre dashes where +4 mm turning-clearance chevrons occupy the junction asphalt.
 const turnMasked=(mx,mz)=>(mx>-48.1&&mx<-37.9&&mz>8.9&&mz<17.2)||(mx>-51.2&&mx<-41.4&&mz>23.8&&mz<44.5)||(mx>-48.1&&mx<-39.8&&mz>49.2&&mz<55.0)
 for(const r of TUG){
   const [x0,x1,z0,z1]=r
   bx(x0,x1,z0,z1,H,H+.012,GRAPH)
   for(const w of ['S','N','W','E'])side(r,w,TUG,.12,H+.012,H+.024,YEL)
   if((x1-x0)>(z1-z0)){if(z1-z0>2.5)for(let t=x0+.8;t<x1-1;t+=2.4)if(!turnMasked(t+.55,(z0+z1)/2))bx(t,t+1.1,(z0+z1)/2-.04,(z0+z1)/2+.04,H+.012,H+.022,CREAM)}
   else if(x1-x0>2.5)for(let t=z0+.8;t<z1-1;t+=2.4)if(!turnMasked((x0+x1)/2,t+.55))bx((x0+x1)/2-.04,(x0+x1)/2+.04,t,t+1.1,H+.012,H+.022,CREAM)
 }
 for(const r of PED){
   const [x0,x1,z0,z1]=r,S=sec((x0+x1)/2,(z0+z1)/2),long=(x1-x0)>(z1-z0)
   bx(x0,x1,z0,z1,H,H+.012,mix('#d9dde0',S.c,.22))
   if(Math.min(x1-x0,z1-z0)>1){
     if(long){bx(x0,x1,z0+.04,z0+.18,H+.012,H+.026,S.c);bx(x0,x1,z1-.18,z1-.04,H+.012,H+.026,S.c)}
     else{bx(x0+.04,x0+.18,z0,z1,H+.012,H+.026,S.c);bx(x1-.18,x1-.04,z0,z1,H+.012,H+.026,S.c)}
   }
   const L=long?x1-x0:z1-z0
   for(let t=3.5;t<L-1;t+=7){
     for(const sd of [-1,1]){
       const [px,pz]=long?[x0+t+(sd>0?.35:0),(z0+z1)/2+sd*.26]:[(x0+x1)/2+sd*.26,z0+t+(sd>0?.35:0)]
       // The plaza stretch has flush low-poly prints in shiftChange().
       if(Math.min(x1-x0,z1-z0)<1||(x0===-41.4&&pz>22))continue
       ctx.put('seed',px,Y0+H+.03,pz,.11,.012,.16,S.c,0,long?PI/2:0)
       for(const j of [-1,0,1]){const [tx,tz]=long?[px+.2,pz+j*.07]:[px+j*.07,pz+.2];ctx.put('seed',tx,Y0+H+.03,tz,.035,.012,.04,S.c)}
     }
   }
 }
 // the plan's sector stripes, drawn bolder in the sector colour
 for(const i of D.items)if(i.l==='B'&&i.k==='stripe'){
   const [x,z,w,d]=i.b,S=sec(x+w/2,z+d/2)
   bx(x,x+w,z-.08,z+d+.08,H,H+.03,S.c)
 }
 // ---- Crisp +4 mm proud turning-clearance markings (top at H+0.016, zero z-fighting on H+0.012 asphalt) ----
 const MK_Y=Y0+H+.014, MK_T=.004
 const dashLine=(x0,z0,x1,z1,step=.85,fill=.58,w=.10,col=YEL)=>{
   const dx=x1-x0,dz=z1-z0,len=Math.hypot(dx,dz),ang=Math.atan2(dz,dx)
   for(let s=0;s<len-.12;s+=step){
     const l=Math.min(step*fill,len-s),m=s+l/2
     ctx.put('box',x0+dx/len*m,MK_Y,z0+dz/len*m,l,MK_T,w,col,0,ang,0)
   }
 }
 const arcDash=(cx,cz,r,a0,a1,n,w=.10,col=YEL)=>{
   for(let i=0;i<n;i++){
     const s=a0+(a1-a0)*(i+.16)/n,e=a0+(a1-a0)*(i+.84)/n,m=(s+e)/2
     const L=2*r*Math.sin(Math.abs(e-s)/2),tan=m+(a1>a0?PI/2:-PI/2)
     ctx.put('box',cx+r*cos(m),MK_Y,cz+r*sin(m),L,MK_T,w,col,0,tan,0)
   }
 }
 // Split-nose V-chevron: two non-overlapping arms so zero coplanar faces ever z-fight.
 const chevron=(x,z,ang,span=1.08,w=.13,col=CREAM)=>{
   const L=span*.54,off=L/2+w*.48
   for(const sd of [-1,1]){
     const arm=ang+sd*(PI-.66)
     ctx.put('box',x+cos(arm)*off,MK_Y,z+sin(arm)*off,L,MK_T,w,col,0,arm,0)
   }
 }
 // 1) Spine Street x Utilidor Plaza S-jog (reads clearly from bohUnderwayJunction beside both tucked parking bays)
 dashLine(-44.25,27.5,-44.25,35.4,.85,.58,.10,YEL)
 dashLine(-41.95,27.5,-41.95,35.4,.85,.58,.10,YEL)
 arcDash(-44.8,35.8,2.85,.05,1.32,6,.10,YEL)
 arcDash(-44.6,40.9,2.95,PI+.05,PI+1.15,6,.10,YEL)
 dashLine(-44.25,35.6,-45.55,37.8,.7,.56,.10,YEL)
 dashLine(-44.05,38.65,-45.25,40.8,.7,.56,.10,YEL)
 dashLine(-45.25,41.2,-45.25,43.8,.8,.56,.10,YEL)
 dashLine(-47.55,41.2,-47.55,43.8,.8,.56,.10,YEL)
 for(const [x,z,a] of [[-43.1,28.0,PI/2],[-43.1,30.2,PI/2],[-43.1,32.4,PI/2],[-43.1,34.6,PI/2],[-43.35,36.4,2.05],[-44.55,37.9,2.25],[-45.85,39.3,1.95],[-46.4,41.4,PI/2],[-46.4,43.3,PI/2]])chevron(x,z,a,1.08,.13,CREAM)
 // Clean pedestrian crossing bars along the north Plaza threshold (clear of S-curve chevrons, kerb and Crew desk)
 for(let t=-43.7;t<-41.6;t+=.55)bx(t,t+.26,39.15,39.78,H+.012,H+.016,CREAM)
 // 2) Spine Street x Tide Way SW 90-degree turning envelope (keeps clear of ST-SW portal pad z<=10.37 and ZEBRA[0])
 arcDash(-41.0,14.5,3.25,PI+.05,1.5*PI-.05,7,.10,YEL)
 arcDash(-41.0,14.5,.95,PI+.05,1.5*PI-.05,4,.10,YEL)
 dashLine(-40.6,13.45,-38.3,12.15,.65,.56,.10,YEL)
 dashLine(-40.6,11.25,-38.2,10.6,.65,.56,.10,YEL)
 for(const [x,z,a] of [[-43.1,15.8,-PI/2],[-42.75,13.3,-.95],[-41.2,12.15,-.3],[-39.0,11.45,0],[-34.2,11.15,0]])chevron(x,z,a,1.02,.12,CREAM)
 // 3) Spine Street x Crew Row West T-turn
 dashLine(-50.6,24.35,-44.55,24.35,.85,.58,.10,YEL)
 dashLine(-50.6,26.65,-44.55,26.65,.85,.58,.10,YEL)
 for(const [x,z,a] of [[-49.6,25.5,0],[-47.4,25.5,0],[-45.2,25.5,0],[-43.1,26.2,PI/2]])chevron(x,z,a,1.02,.12,CREAM)
 // 4) Tide Way passing & recessed cart-bay pullout envelope (reads clearly from roomUnder and bohUnderway)
 for(const x of [-32,-28,-24,-14.5,-10.5,-6.5,-2.5,1.5,5.5,9.5,13.5])chevron(x,11.2,PI,.78,.11,CREAM)
 for(const x of [-29.8,-27.0,-16.5,-6.5,-2.5,2.5,6.5,10.5,14.5])chevron(x,9.8,0,.78,.11,CREAM)
 for(const [a,b] of [[-31,-26],[-9,-4],[20,25]]){
   dashLine(a+.28,9.26,b-.28,9.26,.72,.6,.09,YEL)
   ctx.put('box',a+.08,MK_Y,9.44,.24,MK_T,.09,YEL,0,PI/4,0)
   ctx.put('box',b-.08,MK_Y,9.44,.24,MK_T,.09,YEL,0,-PI/4,0)
 }
 // 5) Spine North x Works Walk / Dock Lobby NW turning envelope (west of ZEBRA[2])
 arcDash(-44.8,51.7,2.75,PI-.05,PI/2+.05,6,.10,YEL)
 arcDash(-44.8,51.7,.55,PI-.05,PI/2+.05,3,.09,YEL)
 for(const [x,z,a] of [[-46.4,50.6,PI/2],[-46.0,52.7,.85],[-44.0,53.4,0],[-41.5,53.4,0]])chevron(x,z,a,1.02,.12,CREAM)
 // ---- Dedicated recessed parking & charging bays off the active Spine turning corridor ----
 function chargeBay(x0,x1,z0,z1,open,S,bx0,bz0){
   bx(x0,x1,z0,z1,.082,H+.012,'#343c4c')
   const w=.09,i=.03
   if(open!=='W')bx(x0+i,x0+i+w,z0+i,z1-i,H+.012,H+.016,YEL)
   if(open!=='E')bx(x1-i-w,x1-i,z0+i,z1-i,H+.012,H+.016,YEL)
   const sx0=open==='W'?x0+i:x0+i+w+.02, sx1=open==='E'?x1-i:x1-i-w-.02
   if(open!=='S')bx(sx0,sx1,z0+i,z0+i+w,H+.012,H+.016,YEL)
   if(open!=='N')bx(sx0,sx1,z1-i-w,z1-i,H+.012,H+.016,YEL)
   // Open-entry dashed threshold and sector-colour bay corner ticks (+4 mm proud, non-overlapping)
   if(open==='E')dashLine(x1-i-w/2,z0+.35,x1-i-w/2,z1-.35,1.05,.62,w,YEL)
   if(open==='W')dashLine(x0+i+w/2,z0+.22,x0+i+w/2,z1-.22,.62,.62,w,YEL)
   const tx0=open==='W'?sx0+.16:sx0+.08
   for(const tz of [z0+.24,z1-.24])bx(tx0,tx0+.46,tz-.04,tz+.04,H+.012,H+.016,S.c)
   // Charging bollard tucked cleanly inside the bay corner
   bx(bx0-.12,bx0+.12,bz0-.12,bz0+.12,0,1.05,'#2c3446')
   bx(bx0-.10,bx0+.10,bz0-.14,bz0-.10,.58,.94,'#6df0a0',true)
   bx(bx0-.10,bx0+.10,bz0-.10,bz0+.10,1.05,1.10,'#6df0a0',true)
 }
 chargeBay(-47.4,-45.6,30.6,36.2,'E',SPINE,-47.18,35.95)
 chargeBay(-40.5,-38.2,37.9,39.45,'W',SPINE,-38.40,39.20)
 // raised kerbs and bollards
 for(const [x0,x1,z0,z1] of CURBS){
   const long=(x1-x0)>(z1-z0)
   for(const [a,b] of cutZebra([x0,x1,z0,z1],long)){
     const S=sec(...(long?[(a+b)/2,(z0+z1)/2]:[(x0+x1)/2,(a+b)/2]))
     long?bx(a,b,z0,z1,0,.26,'#d7dce2'):bx(x0,x1,a,b,0,.26,'#d7dce2')
     long?bx(a,b,(z0+z1)/2-.06,(z0+z1)/2+.06,.26,.28,S.c):bx((x0+x1)/2-.06,(x0+x1)/2+.06,a,b,.26,.28,S.c)
     for(let t=a+.6;t<b-.3;t+=2.4)long?bollard(t,(z0+z1)/2,S,1,.26):bollard((x0+x1)/2,t,S,1,.26)
   }
 }
 // Beveled/chamfered kerb noses at the five trimmed turn apexes (stepped heights -> zero z-fighting)
 const kerbNose=(x,z,len,wd,ang,S)=>{
   ctx.put('box',x,Y0+.128,z,len,.256,wd,'#d7dce2',0,ang,0)
   ctx.put('box',x,Y0+.270,z,len,.028,wd*.78,YEL,0,ang,0)
   ctx.put('box',x,Y0+.14,z,len*.55,.08,wd+0.014,INK,0,ang,0)
   const tx=x+cos(ang)*len/2, tz=z+sin(ang)*len/2
   ctx.put('post',tx,Y0+.142,tz,wd/2,.284,wd/2,YEL)
   ctx.put('post',tx,Y0+.288,tz,wd*.32,.012,wd*.32,S.c)
 }
 kerbNose(-48.38,27.42,.72,.24,PI/4,CREW)      // Crew Row x Spine NW chamfer
 kerbNose(-41.39,16.29,.30,.18,-PI/4,SPINE)    // Spine x Tide Way SW chamfer
 kerbNose(-41.39,35.91,.30,.18,PI/4,SPINE)     // Spine x Plaza jog south chamfer
 kerbNose(-44.76,40.89,.30,.16,-PI/4,SPINE)    // Spine x Plaza jog north chamfer
 kerbNose(-44.76,51.51,.30,.16,PI/4,SPINE)     // Spine North x Works Walk chamfer
 for(let t=57.8;t<62;t+=2.4)bollard(11.6,t,SEED)
 for(let t=66.6;t<70.2;t+=2.4)bollard(11.6,t,SEED)
 // the south island: raised median that carries the lift cores, hazard-striped edges, doors face the tugger lane
 const [i0,i1,j0,j1]=SOUTH_ISLAND
 bx(i0,i1,j0,j1,0,.24,'#b8aa8c')
 for(let x=i0;x<i1;x+=3)bx(x+.12,x+2.88,(j0+j1)/2-.04,(j0+j1)/2+.04,.24,.252,mix('#b8aa8c','#7a6d52',.5))
 for(const z of [j0,j1-.14]){
   bx(i0,i1,z,z+.14,.24,.255,YEL)
   for(let x=i0;x<i1-.5;x+=1.0)bx(x+.5,x+1.0,z,z+.14,.255,.265,INK)
 }
 for(const [a,b] of [[i0,i0+.7],[i1-.7,i1]])bx(a,b,j0,j1,.24,.34,YEL)
 for(let x=i0+1;x<i1;x+=2.4){
   const S=sec(x,14)
   bollard(x,j0+.16,S,1,.24)
   if(x%4.8<2.4)bollard(x,j1-.16,S,1,.24)
 }
 for(const [x0,x1,z0,z1,ax] of ZEBRA){
   if(ax==='x')for(let t=x0;t<x1-.05;t+=.7)bx(t,t+.4,z0+.05,z1-.05,H+.012,H+.03,CREAM)
   else for(let t=z0;t<z1-.05;t+=.5)bx(x0+.05,x1-.05,t,t+.28,H+.012,H+.03,CREAM)
 }
 // Depot lamps wrap over each post so approaching drivers can see them from the lane.
 for(const i of D.items)if(i.l==='B'&&i.k==='park'){
   const [x,z,w,d]=i.b
   bx(x+w-.35,x+w-.1,z+d-.35,z+d-.1,0,1.05,'#2c3446');bx(x+w-.33,x+w-.12,z+d-.37,z+d-.33,.6,.95,'#6df0a0',true)
   bx(x+w-.33,x+w-.12,z+d-.33,z+d-.12,1.05,1.1,'#6df0a0',true)
   bx(x,x+w,z,z+.06,L0,L0+.02,YEL);bx(x,x+w,z+d-.06,z+d,L0,L0+.02,YEL)
 }
}
// ---- Ceilings (group lidB): barrel vault, pointed ribs, coffers, medallions, rotundas ------------------------------
function prof(half,ys,rise,pointed,n){
 const pts=[]
 for(let i=0;i<=n;i++){
   const t=PI*i/n,u=cos(t)
   pts.push([half*u,pointed?ys+rise*Math.pow(1-Math.abs(u),.7):ys+rise*sin(t)])
 }
 return pts
}
// One run of facets (or a rib) across a corridor. axis 'x': corridor runs along x, profile spans z about c.
function facets(axis,l0,l1,c,half,ys,rise,pointed,th,col,n=10,len=null){
 const pts=prof(half,ys,rise,pointed,n),L=len??(l1-l0),m=(l0+l1)/2
 for(let i=0;i<n;i++){
   const [a0,y0]=pts[i],[a1,y1]=pts[i+1]
   const ch=Math.hypot(a1-a0,y1-y0)+.04,am=(a0+a1)/2,ym=(y0+y1)/2,ang=Math.atan2(y1-y0,a1-a0)
   if(axis==='x')ctx.put('box',m,Y0+ym,c+am,L,th,ch,col,ang,0,0)
   else ctx.put('box',c+am,Y0+ym,m,ch,th,L,col,0,0,ang)
 }
}
const ribs=(axis,list,c,half,ys,rise,pointed,col)=>{for(const t of list)facets(axis,t-.15,t+.15,c,half,ys,rise,pointed,.2,col,10,.3)}
const range=(a,b,st)=>{const o=[];for(let t=a;t<b;t+=st)o.push(t);return o}
function ceilings(){
 grp('lidB')
 const dark='#262d44'
 // TIDE west half: shallow round barrel vault over the nine-metre south corridor, pale amber soffit, lit coves
 facets('x',-33.6,-.4,13.5,4.4,3.3,.7,false,.07,mix('#fff8e8',TIDE.c,.05))
 // The pressure ribs and glass below this liner are built in tide-way.mjs.
 bx(-33.6,-.4,9.1,9.2,3.22,3.3,'#fff0c4',true);bx(-33.6,-.4,17.8,17.9,3.22,3.3,'#fff0c4',true)
 // TIDE east half (Orchard Row): pointed ribs, lit ridge
 facets('x',.4,33.6,13.5,4.4,3.0,1.0,true,.07,mix('#fff8e8',TIDE.c,.05))
 ribs('x',range(2.35,33.6,3.9),13.5,4.4,3.0,1.0,true,TIDE.c)
 bx(.4,33.6,13.4,13.6,3.98,4.03,'#fff2c4',true)
 bx(.4,33.6,9.1,9.2,2.94,3.02,'#fff0c4',true);bx(.4,33.6,17.8,17.9,2.94,3.02,'#fff0c4',true)
 // corridor ends and the three recess rooms get a flat soffit
 for(const [x0,x1] of [[-37.6,-33.6],[33.6,39.6]])bx(x0,x1,11.1,17.9,4.0,TOP,mix('#3a3224',TIDE.c,.15))
 // WORKS west half: flat soffit with deep square beams and lit coffers
 bx(-37.6,-.4,47.1,56.9,4.0,TOP,dark)
 for(let t=-35.75;t<0;t+=3.7)bx(t-.16,t+.16,47.1,56.9,3.6,4.0,mix(WORKS.c,INK,.2))
 for(const z of [49.6,54.4])bx(-37.6,-.4,z-.16,z+.16,3.7,4.0,mix(WORKS.c,INK,.35))
 for(let t=-33.9;t<-1;t+=3.7)for(const z of [48.4,52,55.6])bx(t-.9,t+.9,z-.45,z+.45,3.96,4.0,'#fff0cc',true)
 // WORKS east half (Clock Lane): dark soffit with clock medallions; every dial shows a different hour
 bx(.4,39.6,47.1,56.9,4.0,TOP,'#2e2038')
 for(let k=0;k<5;k++){
   const cx=4.2+k*7.9,cz=52,y=Y0+3.93
   ctx.put('post',cx,y,cz,3.8,.08,3.8,WORKS.c);ctx.put('post',cx,y-.04,cz,3.4,.08,3.4,'#1e1426')
   ctx.put('post',cx,y-.08,cz,2.9,.06,2.9,'#fff2e8',0,0,0,true)
   for(let j=0;j<12;j++)ctx.put('seed',cx+2.5*cos(j*PI/6),y-.1,cz+2.5*sin(j*PI/6),.1,.04,.1,j%3?'#1e1426':WORKS.c)
   const a=k*1.3+.4,b=k*3.1+1.2
   ctx.put('box',cx+.5*cos(a),y-.12,cz+.5*sin(a),1.0,.04,.12,'#1e1426',0,-a,0)
   ctx.put('box',cx+.8*cos(b),y-.12,cz+.8*sin(b),1.6,.04,.08,WORKS.c,0,-b,0)
   ctx.put('seed',cx,y-.14,cz,.14,.06,.14,'#1e1426')
 }
 // SPINE: stepped coffers with blue coves along both walls
 bx(-47.8,-38.2,11.1,54.9,4.0,TOP,'#222c42')
 for(let t=14;t<55;t+=4)bx(-47.8,-38.2,t-.16,t+.16,3.62,4.0,mix(SPINE.c,INK,.3))
 for(const x of [-47.6,-38.4])bx(x-.12,x+.12,11.1,54.9,3.82,3.95,'#d6e6ff',true)
 // CREW west utilidor: teal coffers, long lit coves, soffit over the rooms
 bx(-69.8,-48.2,17.2,40.8,4.0,TOP,'#1a3438')
 for(let t=-68;t<-48;t+=3)bx(t-.15,t+.15,17.2,40.8,3.62,4.0,mix(CREW.c,INK,.4))
 for(const z of [24.1,27.1,29.9])bx(-69.8,-48.2,z-.1,z+.1,3.8,3.98,'#c8fff4',true)
 // DOCK lobby: pointed vault over the lift lobby, green ridge
 facets('x',-52.8,-38.2,59.5,4.4,3.0,1.1,true,.07,mix('#e6f2e0',DOCK.c,.15))
 ribs('x',range(-51.2,-38.2,3.6),59.5,4.4,3.0,1.1,true,DOCK.c)
 bx(-52.8,-38.2,59.4,59.6,4.0,4.06,'#dcffd8',true)
 bx(-52.8,-48.2,50.1,55,4.0,TOP,'#1f3a28')
 // SEED: narrow pointed vault, violet ridge
 facets('z',57.1,81.9,11,2.9,3.1,.95,true,.07,mix('#e2d6fa',SEED.c,.2))
 ribs('z',range(58.6,81.9,3),11,2.9,3.1,.95,true,SEED.c)
 bx(10.9,11.1,57.1,81.9,4.02,4.07,'#e6d6ff',true)
 // Rotundas over the plaza and the corner plazas
 for(const [cx,cz,rx,rz,col,big] of [[-33.5,34,8.6,5.5,SPINE.c,1],[-43.5,13.8,4.8,2.9,SPINE.c],[-43,52.4,4.6,2.8,SPINE.c],[11,52,3.2,3.4,SEED.c]]){
   ctx.put('dome',cx,Y0+3.25,cz,rx,.82,rz,mix('#f1e7d2',col,.2))
   ctx.put('dome',cx,Y0+3.38,cz,rx*.55,.6,rz*.55,mix('#f1e7d2',col,.4))
   ctx.put('post',cx,Y0+3.2,cz,big?1.6:.9,.08,big?1.6:.9,col)
   ctx.put('seed',cx,Y0+3.12,cz,big?.8:.5,big?.4:.28,big?.8:.5,'#fff3cf',0,0,0,true)
 }
 trunks()
}
// Overhead trunks: spiral duct on hangers, square duct, branch tees; the machinery crew see (guide §15)
function trunks(){
 const duct=(x0,x1,z,h,r,c)=>{
   pipe([x0,h,z],[x1,h,z],r,c)
   for(let t=x0+2;t<x1;t+=3.1)ctx.put('post',t,Y0+h,z,r*1.12,.1,r*1.12,mix(c,'#fff',.25),0,0,PI/2)
   for(let t=x0+1.5;t<x1;t+=6.2){pipe([t,h+r,z-.08],[t,4.02,z-.08],.025,'#566178');pipe([t,h+r,z+.08],[t,4.02,z+.08],.025,'#566178')}
 }
 duct(-33,-1,14.2,3.52,.3,STEEL)
 duct(1,33,14.2,3.62,.34,'#d4cdb8')
 duct(-68,-49,25.5,3.5,.32,'#b8d6d4')
 bx(-37,-1,49.8,50.7,3.18,3.78,'#9aa7b6')
 for(let t=-35;t<-1;t+=3.6)bx(t-.05,t+.05,49.72,50.78,3.14,3.82,'#5a6679')
 duct(1,39,49.3,3.6,.4,'#b8c9cf')
 for(const [x,z] of [[-14,16.9],[16,10.2],[-24,52.8],[26,52.8],[-58,19.5]]){pipe([x,3.5,z],[x,TOP,z],.16,PIPE.steam);ctx.put('post',x,Y0+3.3,z,.22,.1,.22,'#fff2cd')}
}
// Wall racks: colour-coded pipes (blue water, yellow air, orange steam, teal chilled, green drain, red fire, slate power)
const RACKS={
 [TIDE.n]:[[.34,3.45,.14,PIPE.water],[.66,3.42,.09,PIPE.chill],[.94,3.4,.07,PIPE.air],[1.2,3.38,.1,PIPE.steam]],
 [WORKS.n]:[[.34,3.45,.16,PIPE.steam],[.72,3.4,.1,PIPE.fire],[1.0,3.4,.1,PIPE.water],[1.26,3.38,.07,PIPE.power]],
 [SPINE.n]:[[.34,3.45,.12,PIPE.drain],[.6,3.45,.08,PIPE.fire],[.86,3.43,.12,PIPE.steam]],
 [CREW.n]:[[.34,3.45,.1,PIPE.chill],[.6,3.45,.1,PIPE.air],[.86,3.42,.12,PIPE.water],[1.12,3.4,.07,PIPE.power]],
 [DOCK.n]:[[.34,3.4,.12,PIPE.air],[.64,3.4,.1,PIPE.power],[.92,3.38,.09,PIPE.fire]],
 [SEED.n]:[[.34,3.4,.09,PIPE.air],[.64,3.4,.11,PIPE.water]]
}
function racks(){
 grp('shellB')
 for(const [n,fx,s,e] of EDGES){
   const ax=n==='S'||n==='N', sg=n==='S'||n==='W'?1:-1
   const at=t=>ax?[t,fx+sg*.3]:[fx+sg*.3,t]
   const spans=[];let a=null,sc=null
   for(let t=s;t<e-1e-9;t+=.25){
     const c=sec(...at(t+.125))
     if(a!==null&&c!==sc){spans.push([a,t,sc]);a=null}
     if(a===null){a=t;sc=c}
   }
   if(a!==null)spans.push([a,e,sc])
   for(const [p,q,S] of spans){
     if(q-p<2)continue
     const P=(t,h,off)=>ax?[t,h,fx+sg*off]:[fx+sg*off,h,t]
     for(const [off,h,r,col] of RACKS[S.n]){
       pipe(P(p+.15,h,off),P(q-.15,h,off),r,col)
       for(let t=p+1.4;t<q-.5;t+=4.7)pipe(P(t-.06,h,off),P(t+.06,h,off),r*1.35,mix(col,'#ffffff',.4))
       // a valve wheel here and there
       const vt=p+(q-p)*(.31+.17*off)
       pipe(P(vt,h,off),P(vt,h-.35,off),.025,'#444b5e');pipe(P(vt,h-.35,off-.14),P(vt,h-.35,off+.14),.02,PIPE.fire)
     }
     // brackets
     for(let t=p+1;t<q-.4;t+=3){
       const [a1,b1,c1]=P(t,3.25,0),[a2,b2,c2]=P(t,3.25,1.15)
       pipe([a1,b1,c1],[a2,b2,c2],.04,'#3a4256')
     }
     // cable tray
     const to=.62
     const lo=p+.2,hi=q-.2
     const along=(o0,o1,h0,h1,c)=>ax?bx(lo,hi,fx+sg*Math.min(o0,o1),fx+sg*Math.max(o0,o1),h0,h1,c):bx(fx+sg*Math.min(o0,o1),fx+sg*Math.max(o0,o1),lo,hi,h0,h1,c)
     along(to-.27,to+.27,3.0,3.04,'#7b879a');along(to-.29,to-.25,3.04,3.14,'#7b879a');along(to+.25,to+.29,3.04,3.14,'#7b879a')
     for(const [o,c] of [[-.12,'#1d2230'],[0,'#ff9a3c'],[.12,'#5c6b86']])pipe(P(lo,3.08,to+o),P(hi,3.08,to+o),.03,c)
   }
 }
}

// ---- Niches: break rooms with a water station, and wardrobe / prop carts parked in recesses ----------------------
let nicheN=0
function niche(q){
 const {n,fx,a,b,t,id}=q, W=b-a, Dp=t==='break'?3.1:2.6, mid=(a+b)/2, ax=n==='S'||n==='N'
 const fr=F(...(ax?[mid,fx]:[fx,mid]),FACE[n])
 const S=sec(...(ax?[mid,fx+(n==='S'?.6:-.6)]:[fx+(n==='W'?.6:-.6),mid]))
 const body=tint(S),deep=mix(S.c,INK,.3),wood='#c28b52',k=nicheN++
 grp('shellB')
 fr.b(0,.015,-Dp/2,W,.03,Dp,t==='break'?'#b98a5e':mix('#8d99a8',S.c,.2))
 fr.b(0,2.05,-Dp+.06,W,4.1,.12,body)
 for(const sd of [-1,1])fr.b(sd*(W/2-.06),2.05,-Dp/2,.12,4.1,Dp,body)
 fr.b(0,.5,-Dp+.14,W-.2,1.0,.05,'#2c3446');fr.b(0,1.28,-Dp+.14,W-.2,.44,.05,S.c)
 for(const sd of [-1,1]){fr.b(sd*(W/2-.14),.5,-Dp/2,.05,1.0,Dp-.2,'#2c3446');fr.b(sd*(W/2-.14),1.28,-Dp/2,.05,.44,Dp-.2,S.c)}
 // jambs and header carry the sector's shape language over the opening
 for(const sd of [-1,1]){fr.b(sd*(W/2+.02),1.45,.05,.28,2.9,.36,deep);fr.b(sd*(W/2+.02),1.45,.2,.06,2.9,.06,WARM,true)}
 fr.b(0,3.45,-.02,W+.3,1.3,.34,deep);fr.b(0,2.82,.2,W+.1,.05,.05,WARM,true)
 const hw=Math.min(W*.62,4.2)
 if(S.shape==='round'){fr.k('half',0,2.95,.2,hw,.95,.05,S.c);fr.k('half',0,2.95,.23,hw*.78,.72,.05,mix(S.c,'#fff',.55))}
 else if(S.shape==='pointed'){fr.k('tri',0,2.9,.2,hw,1.05,.05,S.c);fr.k('tri',0,2.93,.23,hw*.74,.76,.05,mix(S.c,'#fff',.55))}
 else{fr.b(0,3.2,.2,hw,.5,.05,S.c);fr.b(0,3.25,.23,hw*.7,.36,.05,mix(S.c,'#fff',.55));fr.b(0,3.62,.2,hw*.5,.3,.05,S.c)}
 plate(fr,(t==='break'?'Break ':'Cart ')+id,0,3.5,.25,Math.min(W*.5,2.6),.4,'#262042',WARM)
 fr.d(-hw/2.3,3.5,.25,.16,.04,S.c,true);fr.d(hw/2.3,3.5,.25,.16,.04,S.c,true)
 grp('lidB')
 fr.b(0,3.98,-Dp/2,W,.12,Dp,'#2b2433')
 fr.b(0,3.9,-Dp/2,W-.6,.03,Dp-.6,WARM,true)
 grp('shellB')
 const world=(u,v)=>fr.loc(u,v)
 if(t==='break'){
   // bench along the back wall, round table and stools, notice board, coat hooks
   for(const sd of [-1,1]){
     const u=sd*(W/2-1.65)+0
     fr.b(u,.46,-Dp+.4,2.2,.08,.55,wood);fr.b(u,.26,-Dp+.4,2.0,.24,.45,mix(S.c,INK,.1));fr.b(u,.98,-Dp+.14,2.2,.5,.06,wood)
     fr.b(u,.98,-Dp+.18,2.0,.38,.05,S.c)
   }
   fr.cyl(0,.38,-1.4,.07,.74,'#4a4f5c');fr.cyl(0,.76,-1.4,.5,.05,CREAM)
   for(const sd of [-1,1]){fr.cyl(sd*.85,.22,-1.4,.24,.44,S.c);fr.cyl(sd*.85,.45,-1.4,.26,.05,CREAM)}
   // water station: steel cooler, blue bottle, tap, drip tray, cup tube
   const wu=-W/2+.55
   fr.b(wu,.58,-1.0,.52,1.16,.44,'#d6dee6');fr.b(wu,1.1,-.77,.4,.12,.03,'#2f78e6');fr.b(wu,.38,-.77,.4,.05,.04,'#4a4f5c')
   fr.b(wu,.25,-.77,.36,.04,.1,'#4a4f5c')
   fr.cyl(wu,1.38,-1.0,.22,.46,'#9fdcff');fr.ball(wu,1.62,-1.0,.22,'#9fdcff')
   fr.cyl(wu+.0,.96,-.76,.025,.1,'#2f78e6');fr.cyl(wu+.34,1.0,-1.0,.05,.4,'#fffaf0')
   plate(fr,'Water',wu,2.35,-.5,.95,.3,'#1b4f9a','#e8f6ff')
   fr.ball(wu+.7,.07,-.75,.05,'#8fd3ff')   // a puddle drip: someone was thirsty
   // notice board with pinned slips
   fr.b(.9,1.85,-Dp+.12,1.4,.9,.04,'#8a6a45');fr.b(.9,1.85,-Dp+.14,1.5,1.0,.03,'#4a3a2a')
   for(let i=0;i<7;i++)fr.b(.35+.2*(i%4)+.07*(i>3),1.6+.3*Math.floor(i/4)+.04*(i%3),-Dp+.16,.15+.03*(i%2),.2,.01,JEWEL[(i+k)%7])
   // coat hooks with a jacket, helmet and lunch bag
   fr.b(-.95,1.55,-Dp+.12,1.2,.05,.06,'#2c3446')
   fr.b(-1.25,1.2,-Dp+.17,.42,.7,.12,JEWEL[(k+1)%7]);fr.b(-1.25,1.2,-Dp+.2,.1,.5,.06,'#fff6dc')
   fr.k('dome',-.75,1.55,-Dp+.2,.2,.18,.2,'#ffc83a')
   fr.b(-.6,.95,-Dp+.16,.2,.25,.1,'#ad73db')
   // vending cabinet with a lit window
   fr.b(W/2-.55,.95,-Dp+.45,.75,1.9,.6,mix(S.c,INK,.35));fr.b(W/2-.55,1.25,-Dp+.76,.5,1.0,.02,'#ffe9b0',true)
   for(let i=0;i<4;i++)fr.b(W/2-.7+.12*(i%2),.95+.28*Math.floor(i/2)*1,-Dp+.77,.09,.18,.01,JEWEL[(i+k)%7])
   // the story: a mascot head left on the bench beside a half-eaten lunch
   const hx=(k%2?1:-1)*(W/2-1.5)
   fr.ball(hx,.95,-Dp+.55,.3,'#7ad6c4');fr.ball(hx-.1,1.02,-Dp+.54+.27,.07,'#ffffff');fr.ball(hx+.1,1.02,-Dp+.54+.27,.07,'#ffffff')
   fr.ball(hx-.1,1.02,-Dp+.54+.33,.035,INK);fr.ball(hx+.1,1.02,-Dp+.54+.33,.035,INK);fr.ball(hx,.88,-Dp+.54+.3,.05,'#ff7583')
   fr.cyl(hx-.14,1.3,-Dp+.5,.012,.18,'#7ad6c4');fr.ball(hx-.14,1.42,-Dp+.5,.04,'#ffb845',true)
   fr.b(hx+.55,.54,-Dp+.4,.3,.08,.22,'#f2d6a2');fr.b(hx+.55,.59,-Dp+.4,.22,.04,.16,'#ff7583');fr.cyl(hx+.95,.54,-Dp+.4,.06,.1,'#fff6dc')
   // plant in a pot and a pendant lamp
   const [px,pz]=world(-W/2+.45,-Dp+.5)
   fr.cyl(-W/2+.45,.25,-Dp+.5,.24,.5,'#6a4c3a');plant(px,Y0+.5,pz,.5,k%3)
   fr.cyl(0,3.35,-1.4,.012,1.3,'#444');fr.ball(0,2.62,-1.4,.24,WARM,true)
 }else{
   cart(fr,W,Dp,S,k,id)
 }
}
// A wardrobe cart or a prop cart: rails of garments, hat shelf, spilled trim, a hand-lettered tag.
function cart(fr,W,Dp,S,k,id){
 const prop=k%2===1,v=-Dp/2-.15,L=Math.min(2.4,W-1.0)
 fr.b(0,.33,v,L,.08,.9,prop?'#4a6a5a':'#5a4a68')
 for(const sx of [-1,1])for(const sz of [-1,1]){
   fr.wheel(sx*(L/2-.2),.1,v+sz*.34,.1,.06,INK);fr.b(sx*(L/2-.05),.9,v+sz*.4,.06,1.15,.06,STEEL)
 }
 fr.b(0,1.5,v+.4,L,.05,.05,STEEL);fr.b(0,1.5,v-.4,L,.05,.05,STEEL);fr.b(0,.34+.12,v,L-.1,.2,.8,mix(S.c,INK,.3))
 if(!prop){
   for(let i=0;i<7;i++){
     const u=-L/2+.3+i*(L-.6)/6
     fr.b(u,1.05,v,.28,.95,.1,JEWEL[(i+k)%7]);fr.b(u,.65,v,.34,.3,.12,mix(JEWEL[(i+k)%7],'#fff',.25))
     fr.k('tri',u,1.52,v,.3,.14,.1,STEEL)
   }
   fr.b(0,1.75,v,L,.05,.8,'#3a3050')
   for(let i=0;i<4;i++){const u=-L/2+.4+i*.55;fr.k(i%2?'dome':'spire',u,1.78,v,.25,.2,.25,JEWEL[(i+k+2)%7])}
   fr.b(.0,1.9,v,.1,.2,.1,'#ffd23a')
 }else{
   fr.ball(-L/2+.55,1.2,v,.4,'#f4efe0');fr.ball(-L/2+.55,1.2,v+.3,.2,'#ff8063');fr.ball(-L/2+.55,1.2,v+.38,.1,INK)
   fr.cyl(-L/2+.55,1.65,v,.02,.5,'#f4efe0');fr.ball(-L/2+.55,1.9,v,.07,'#ffb845',true)
   fr.k('spire',.1,1.05,v,.4,.9,.4,'#ffffff');fr.k('spire',.1,1.52,v,.18,.2,.18,JEWEL[k%7])
   fr.cyl(L/2-.7,1.1,v,.15,1.3,'#ad73db');fr.ball(L/2-.7,1.85,v,.2,'#ffd23a',true)
   fr.cyl(L/2-.25,.9,v+.1,.07,1.1,'#ff7583');fr.cyl(L/2-.25,.9,v-.15,.07,1.0,'#39c6cb')
 }
 plate(fr,(prop?'Props ':'Wardrobe ')+id,0,2.25,-Dp+.2,1.5,.34,'#262042',WARM)
 // hat stand and a bin of trim
 fr.cyl(-W/2+.55,.7,-Dp+.5,.025,1.4,STEEL);for(let i=0;i<3;i++)fr.k(i%2?'dome':'spire',-W/2+.55,1.0+.18*i,-Dp+.5,.16,.12,.16,JEWEL[(k+i)%7])
 fr.b(W/2-.5,.22,-Dp+.5,.6,.44,.5,'#3d4a63');fr.ball(W/2-.5,.5,-Dp+.5,.26,JEWEL[(k+3)%7]);fr.ball(W/2-.38,.52,-Dp+.4,.15,JEWEL[(k+5)%7])
}
// ---- Portals: every stair and lift landing reads as a lit station ---------------------------------------------------
const PORTALS=[
 ['stair',-37.75,9,'N',3.1,'Stair ST-SW'],['stair',37.75,9,'N',3.1,'Stair ST-SE'],
 ['stair',-37.75,52,'N',3.1,'Stair ST-NW'],['stair',37.75,52,'N',3.1,'Stair ST-NE'],['stair',10.25,ctx.P.streets?75:71,'S',3.0,'Stair ST-N2'],
 ['lift',-46.4,16.5,'S',2.5,'Lift WL-W'],['lift',-42.25,40.3,'S',2.9,'Lift OPS0'],['lift',-44.15,47.2,'W',2.9,'Lift OPS1'],
 ['lift',-36.6,13,'S',2.4,'Lift DW-SW'],['lift',-33.4,13,'S',2.7,'Lift FL-SW'],['lift',33.4,12,'S',2.7,'Lift FL-SE'],
 ['lift',-12.1,48,'S',2.7,'Lift FL-NW'],['lift',18.1,48,'S',2.7,'Lift FL-NE'],['lift',...(ctx.P.streets?[6.4,78.2]:[10.1,63]),'S',2.7,'Lift FL-N'],
 ['lift',-50.1,56.2,'S',2.7,'Lift FL-DK0'],['lift',-46.3,56.2,'S',2.7,'Lift FL-DK1'],['lift',-61.3,31,'S',2.7,'Lift CREW']
]
function portal([kind,x,z,face,w,label]){
 const fr=F(x,z,face),S=sec(...fr.loc(0,1.2)),deep=mix(S.c,INK,.2)
 grp('shellB')
 fr.b(0,L0+.02,.75,w+.9,.02,1.2,mix('#f5e8c4',S.c,.12));fr.b(0,L0+.04,1.31,w+.9,.02,.12,YEL)
 for(const sd of [-1,1]){fr.b(sd*(w/2+.12),1.55,.14,.3,3.1,.36,deep);fr.b(sd*(w/2-.05),1.55,.33,.05,3.0,.04,WARM,true)}
 const pts=[],n=8,r=w/2+.12
 for(let i=0;i<=n;i++){
   const t=PI*i/n,u=cos(t)
   pts.push([r*u,S.shape==='pointed'?2.75+.95*Math.pow(1-Math.abs(u),.7):S.shape==='round'?2.75+.7*sin(t):2.75+((i>0&&i<n)?.28:0)])
 }
 for(let i=0;i<n;i++){
   const [u0,h0]=pts[i],[u1,h1]=pts[i+1],ch=Math.hypot(u1-u0,h1-h0)+.03,ang=Math.atan2(h1-h0,u1-u0)
   fr.k('box',(u0+u1)/2,(h0+h1)/2,.16,ch,.26,.34,deep,false,0,ang)
   fr.k('box',(u0+u1)/2,(h0+h1)/2-.04,.34,ch,.07,.04,WARM,true,0,ang)
 }
 if(kind==='stair'){
   fr.b(0,1.4,.3,w-.1,2.8,.04,'#0f1b22');fr.k('half',0,2.78,.3,w-.1,.78,.04,'#0f1b22')
   for(let j=0;j<7;j++)fr.b(0,.45+j*.36,.33,(w-.5)*(1-.04*j),.05,.02,j%2?WARM:'#ffffff',true)
   fr.b(0,1.4,.33,.06,2.5,.02,mix(S.c,'#fff',.35),true)
 }else{
   fr.b(w/2-.2,1.2,.36,.14,.26,.05,'#fff6dc',true);fr.b(w/2-.2,1.45,.36,.14,.05,.06,S.c,true)
 }
 plate(fr,label,0,3.86,.36,Math.min(w+.4,3.2),.34,'#232038',WARM)
 grp('lidB');fr.b(0,3.78,.7,w+1.3,.07,1.1,deep);fr.b(0,3.73,.7,w+.9,.03,.9,WARM,true)
 grp('shellB')
}
const BOARDS=[[-47.85,14.5,'E',-43,13],[-69.85,21,'E',-66,25.5],[-28.1,34,'W',-33,34.3,true],[-52.85,60,'E',-46,53],[2.5,9.1,'N',0,10.5],[1,56.85,'S',0,53.5],[39.85,14.5,'W',37,10.5],[39.85,51,'W',37,53.3],[13.85,67.5,'W',11,66]]
// ---- Sector gates: a split beam where one street hands over to the next -----------------------------------------
const streetAt=(S,x,z)=>S===TIDE&&x>=0?'Orchard Row':S===WORKS&&x>=0?'Clock Lane':S.street
const GATES=[
 ['z',0,13.5,8.8,TIDE,TIDE,'Tide Way','Orchard Row'],['z',0,52,9.6,WORKS,WORKS,'Works Walk','Clock Lane'],
 ['z',-38.45,13.5,8.8,SPINE,TIDE,null,null,[1.0,4.25]],['z',-35.4,54.2,5.4,SPINE,WORKS],['z',-48.5,23.6,12.4,CREW,SPINE],['x',11,57.7,5.9,WORKS,SEED]
]
function gate([axis,x,z,len,before,after,sb,sa,pillars]){
 const half=len/2,along=t=>axis==='z'?[x,z+t]:[x+t,z]
 grp('shellB')
 for(const off of pillars??[-(half-.15),half-.15]){
   const [px,pz]=along(off)
   bx(px-.15,px+.15,pz-.15,pz+.15,0,3.95,mix('#d9d2c0','#2c3446',.5));bx(px-.2,px+.2,pz-.2,pz+.2,0,.2,'#2c3446')
 }
 grp('lidB')
 const c1=mix(after.c,'#fff',before===after?.25:0)
 if(axis==='z'){bx(x-.17,x,z-half,z+half,3.3,3.95,c1);bx(x,x+.17,z-half,z+half,3.3,3.95,before.c)}
 else{bx(x-half,x+half,z-.17,z,3.3,3.95,after.c);bx(x-half,x+half,z,z+.17,3.3,3.95,before.c)}
 // west (or south) face is read by people entering `after`; east (or north) face by people entering `before`
 const faces=axis==='z'?[[F(x-.18,z,'W'),after,sa],[F(x+.18,z,'E'),before,sb]]:[[F(x,z-.18,'S'),after,sa],[F(x,z+.18,'N'),before,sb]]
 for(const [fr,S,st] of faces){
   plate(fr,String(S.n),0,3.62,0,.56,.56,NAVY,S.c,S.shape)
   plate(fr,st??S.street,1.5,3.62,0,2.0,.4,mix(S.c,INK,.55),CREAM)
   plate(fr,S.name,-1.5,3.62,0,1.8,.4,S.c,mix(S.c,'#fff',.97))
 }
 grp('shellB')
}
// ---- "You are here" boards: the Underway in sector colours, red pin, pipe colour key --------------------------------
const MX=-15,MZ=41
const MAPR=FL.slice().sort((a,b)=>b[2]*b[3]-a[2]*a[3])
function board(x,z,face,hx,hz,big=false){
 const fr=F(x,z,face),sc=(big?1.5:1)*.0158,S=sec(hx,hz),k=big?1.5:1
 const m=(px,pz)=>[(px-MX)*sc,1.95+.0*k+(pz-MZ)*sc]
 grp('shellB')
 const W=2.2*k,H=2.2*k
 fr.b(0,1.95,.26,W+.1,H+.1,.05,S.c);fr.b(0,1.95,.29,W,H,.05,'#1b2036')
 const v=.33
 MAPR.forEach(([a,b,w,d],i)=>{
   const [u0,h0]=m(a,b),cx=(a+w/2),cz=(b+d/2),col=sec(cx,cz)
   const plant=cx>-38&&cx<-8&&cz>18&&cz<28
   fr.b(u0+w*sc/2,h0+d*sc/2,v+i*.0006,w*sc,d*sc,.01,plant?'#7d8aa0':mix(col.c,'#20263a',.1))
 })
 for(const it of D.items)if(it.l==='B'&&it.solid&&(it.k==='lift'||it.k==='stair')){
   const [a,b,w,d]=it.b,[u,h]=m(a+w/2,b+d/2),z2=.02+(it.k==='stair'?.01:0)
   fr.b(u,h,v+.012,Math.max(w*sc,.05),Math.max(d*sc,.05),.01,it.k==='stair'?'#ffffff':'#ffd23a')
 }
 const [pu,ph]=m(hx,hz)
 fr.d(pu,ph,v+.02,.1*k,.01,'#ffffff',true);fr.d(pu,ph,v+.03,.065*k,.01,'#ff3b3b',true);fr.cyl(pu,ph,v+.04,.02,.02,'#fff',true)
 plate(fr,'You are here',0,1.95+1.0*k,.34,W*.8,.22*k,S.c,'#fff6e0')
 SECS.forEach((s2,i)=>{plate(fr,String(s2.n),(-2.5+i)*.2*k*1.05,1.95-.98*k,.34,.18*k,.18*k,'#1b2036',s2.c,s2.shape)})
 Object.values(PIPE).forEach((c,i)=>fr.b(.45*k+i*.075*k,1.95-.98*k,.34,.06*k,.2*k,.01,c))
 plate(fr,streetAt(S,hx,hz),0,1.95-.78*k,.34,W*.8,.2*k,mix(S.c,INK,.4),CREAM)
}
// ---- Electric tuggers pulling tote trains ----------------------------------------------------------------------------
function tugger(x,z,dir,cars=3,body='#ffcc33',k=0){
 const f=F(x,z,dir)
 f.b(0,.3,0,.86,.2,1.6,'#2a3040');f.b(0,.6,.42,.84,.5,.72,body);f.b(0,.9,.3,.8,.06,.5,mix(body,'#fff',.2))
 for(const sd of [-1,1])f.b(sd*.28,.62,.8,.14,.1,.03,WARM,true)
 f.b(0,.56,-.3,.7,.08,.6,body);f.b(0,.76,-.4,.5,.12,.4,'#444b5e');f.b(0,1.0,-.62,.5,.4,.08,'#444b5e')
 f.b(0,1.05,.1,.04,.4,.04,INK);f.b(0,1.22,.06,.3,.03,.03,INK)
 for(const sx of [-1,1])for(const sz of [-1,1]){f.b(sx*.38,1.35,sz*.55-.05,.05,1.0,.05,'#666f86');f.wheel(sx*.44,.17,sz*.5,.17,.1,INK)}
 f.b(0,1.76,-.05,.94,.06,1.25,mix(body,INK,.15));f.ball(0,1.86,-.05,.07,'#ffb340',true)
 for(const sd of [-1,1])f.b(sd*.3,.45,-.82,.1,.08,.03,'#ff4040',true)
 for(let i=0;i<cars;i++){
   const v0=-1.45-i*1.45
   f.b(0,.28,v0,.8,.08,1.15,'#3d4a63');f.b(0,.33,v0+.7,.05,.05,.55,STEEL)
   for(const sx of [-1,1])for(const sz of [-1,1])f.wheel(sx*.4,.12,v0+sz*.42,.12,.07,INK)
   const c1=JEWEL[(i+k)%7],c2=JEWEL[(i+k+3)%7]
   f.b(0,.5,v0,.62,.3,.92,c1);f.b(0,.67,v0,.66,.05,.96,mix(c1,'#000',.3))
   if((i+k)%3)f.b(0,.88,v0,.62,.3,.92,c2),f.b(0,1.05,v0,.66,.05,.96,mix(c2,'#000',.3))
   // Grab bars on both long sides of each tote, on short stubs, so a hand has somewhere to go (inside the .8 m wagon width)
   for(const sd of [-1,1])for(const [h,top] of (i+k)%3?[[.5,.31],[.88,.31]]:[[.5,.31]]){
     f.b(sd*.355,h+.02,v0,.03,.04,.5,STEEL)
     for(const sz of [-1,1])f.b(sd*.325,h+.02,v0+sz*.2,.03,.04,.04,STEEL)
   }
 }
}
function mirror(x,z,h=2.55,r=.3){
 grp('shellB')
 ctx.beam([x,Y0,z],[x,Y0+h,z],.04,'#3a4256')
 const spine=x>=-48&&x<=-38&&z>22&&z<43
 ctx.put(spine?'round':'seed',x,Y0+h+.1,z,r,r,r,'#cfeaf4')
 ctx.put('post',x,Y0+h-.2,z,.07,.08,.07,YEL)
}
const wood='#c28b52'
function bench(x0,x1,z0,z1,S,faceN=true){
 const long=(x1-x0)>(z1-z0)
 bx(x0,x1,z0,z1,.22,.3,wood)
 const back=faceN?[x0,x1,z0,z0+.07]:[x0,x1,z1-.07,z1]
 bx(back[0],back[1],back[2],back[3],.3,.8,mix(S.c,INK,.1))
 for(const [a,b] of long?[[x0+.15,z0+.1],[x1-.15,z0+.1]]:[[x0+.1,z0+.15],[x0+.1,z1-.15]])bx(a-.05,a+.05,b-.05,b+.05,0,.22,'#444b5e')
}

// Spine Street at the plaza. Pass 2 sculptural low-poly pass: all opaque enamel,
// painted illumination and characters merge into one vertex-colored mesh per deck
// group (shellB, lidB, peopleB), plus one translucent glass mesh each for shellB
// and lidB (+2 draw calls total, zero sprites). Keep tugger and walk lanes 100% clear.
function shiftChange(){
 const buckets=new Map(),glassBuckets=new Map(),colors=new Map()
 const dark='#18162c',iron='#353552',blue='#2450bd',cobalt='#356df2',gold='#ffc236',brass='#f0a82e',hot='#ff681f',red='#eb3340',aqua='#32fff4',milk='#fffad5'
 const shade=(c,t)=>mix(c,'#161331',t),light=(c,t)=>mix(c,'#fff6de',t)
 const tau=2*PI
 function local(x,z,a=0,group='shellB',base=0){
   grp(group)
   if(!buckets.has(group))buckets.set(group,{p:[],c:[]})
   const co=cos(a),si=sin(a)
   function pushTo(map,g,[u,h,v],color){
     if(!map.has(g))map.set(g,{p:[],c:[]})
     const {p,c}=map.get(g)
     p.push(x+co*u+si*v,Y0+h+base,-z-si*u+co*v)
     if(!colors.has(color))colors.set(color,new T.Color(color))
     const rgb=colors.get(color);c.push(rgb.r,rgb.g,rgb.b)
   }
   function faceTo(map,q,col){
     const add=i=>pushTo(map,group,q[i],Array.isArray(col)?col[i]:col)
     for(let i=1;i<q.length-1;i++){add(0);add(i);add(i+1)}
   }
   const face=(q,col)=>faceTo(buckets,q,col)
   const gFace=(q,col)=>faceTo(glassBuckets,q,col)
   const front=(pts,v,col)=>face(pts.map(([u,h])=>[u,h,v]),col)
   const gFront=(pts,v,col)=>gFace(pts.map(([u,h])=>[u,h,v]),col)
   const floor=(pts,h,col)=>face(pts.map(([u,v])=>[u,h,v]),col)
   const join=(A,B,col,isGlass=false)=>{
     const fn=isGlass?gFace:face
     for(let i=0;i<A.length;i++){
       const j=(i+1)%A.length
       fn([A[i],A[j],B[j],B[i]],typeof col==='function'?col(i):col)
     }
   }
   // Loft convex panels with a dark return and a bevel tapering to the front.
   function panel(q,v,d,col,b=0){
     const mid=k=>q.reduce((t,r)=>t+r[k],0)/q.length
     const u=mid(0),h=mid(1),back=q.map(([px,py])=>[px,py,v-d]),rim=q.map(([px,py])=>[px,py,v-b*.25])
     face(back,shade(col,.38))
     join(back,rim,i=>shade(col,.28+.15*sin(i*2)))
     const edge=q.map(([px,py])=>[px+(u-px)*b,py+(h-py)*b,v])
     if(b)join(rim,edge,i=>q[i][1]>h?light(col,.36):shade(col,.18))
     face(edge,edge.map(t=>t[1]>h?col:shade(col,.23)))
   }
   const oct=(u,h,w,H,r)=>[[u-w/2+r,h-H/2],[u+w/2-r,h-H/2],[u+w/2,h-H/2+r],[u+w/2,h+H/2-r],[u+w/2-r,h+H/2],[u-w/2+r,h+H/2],[u-w/2,h+H/2-r],[u-w/2,h-H/2+r]]
   function box(u,h,v,w,H,d,col){
     ctx.put('box',x+co*u+si*v,Y0+h+base,z+si*u-co*v,w,H,d,col,0,a)
   }
   function rect(u,h,v,w,H,col){
     front([[u-w/2,h-H/2],[u+w/2,h-H/2],[u+w/2,h+H/2],[u-w/2,h+H/2]],v,col)
   }
   const disc=(u,h,v,r,col,n=12,ry=r)=>front(aroundCircle(n,t=>[u+cos(t)*r,h+sin(t)*ry]),v,col)
   function frameAxes(A,B){
     const axis=new T.Vector3(...B).sub(new T.Vector3(...A)).normalize()
     const U=new T.Vector3(0,Math.abs(axis.y)>.95?0:1,Math.abs(axis.y)>.95?1:0).cross(axis).normalize()
     const W=axis.clone().cross(U)
     return {axis,U,W}
   }
   function rod(A,B,r,col,n=6,R=r,cap=true){
     const {U,W}=frameAxes(A,B)
     const loop=(O,l)=>aroundCircle(n,t=>O.map((s,i)=>s+l*(U.getComponent(i)*sin(t)+W.getComponent(i)*cos(t))))
     const P=loop(A,r),Q=loop(B,R)
     join(P,Q,i=>{
       const k=cos(tau*(i+.5)/n-.55),br=k>.72?light(col,.34):shade(col,.19-.18*k)
       return [shade(br,.15),shade(br,.15),br,br]
     })
     if(cap){face(P,shade(col,.2));face(Q,light(col,.12))}
   }
   function gRod(A,B,r,col=aqua,n=10,R=r){
     const {U,W}=frameAxes(A,B)
     const loop=(O,l)=>aroundCircle(n,t=>O.map((s,i)=>s+l*(U.getComponent(i)*sin(t)+W.getComponent(i)*cos(t))))
     const P=loop(A,r),Q=loop(B,R)
     join(P,Q,i=>{
       const k=cos(tau*(i+.5)/n-.45)
       const hi=k>.74?'#ecffff':k>.25?light(col,.32):shade(col,.18)
       return [hi,hi,light(hi,.16),light(hi,.16)]
     },true)
   }
   // Bolted iron + brass pipe flange collar with 8 sculpted hex bolt heads.
   function flange(O,dir,r,bolts=8){
     const d=new T.Vector3(...dir).normalize()
     const P=t=>[O[0]+d.x*t,O[1]+d.y*t,O[2]+d.z*t]
     rod(P(-.085),P(.085),r*1.2,iron,10)
     rod(P(-.046),P(.046),r*1.27,brass,10)
     const U=new T.Vector3(0,Math.abs(d.y)>.95?0:1,Math.abs(d.y)>.95?1:0).cross(d).normalize()
     const W=d.clone().cross(U)
     for(let i=0;i<bolts;i++){
       const t=tau*i/bolts,bx0=O[0]+r*1.12*(U.x*sin(t)+W.x*cos(t)),by0=O[1]+r*1.12*(U.y*sin(t)+W.y*cos(t)),bz0=O[2]+r*1.12*(U.z*sin(t)+W.z*cos(t))
       rod([bx0-d.x*.102,by0-d.y*.102,bz0-d.z*.102],[bx0+d.x*.102,by0+d.y*.102,bz0+d.z*.102],r*.105,gold,6)
     }
   }
   // Faceted 3D octahedron gem (bubbles, rivets, glowing fruit buds).
   function gem(u,h,v,r,col,sy=1){
     const top=[u,h+r*sy,v],bot=[u,h-r*sy,v]
     const eq=[[u+r,h,v],[u,h,v+r],[u-r,h,v],[u,h,v-r]]
     for(let i=0;i<4;i++){
       const j=(i+1)%4
       face([top,eq[i],eq[j]],[light(col,.48),col,light(col,.2)])
       face([bot,eq[j],eq[i]],[shade(col,.32),col,shade(col,.18)])
     }
   }
   // Sculpted 3D V-folded low-poly alien leaf blade with luminous tip.
   function leaf(A,M,B,w,c0,c1,c2){
     const ax=new T.Vector3(B[0]-A[0],B[1]-A[1],B[2]-A[2]).normalize()
     const s=new T.Vector3(0,1,0).cross(ax)
     if(s.lengthSq()<.01)s.set(1,0,0)
     s.normalize().multiplyScalar(w)
     const L=[M[0]-s.x,M[1]-s.y-.04,M[2]-s.z],R=[M[0]+s.x,M[1]+s.y-.04,M[2]+s.z]
     const mid=[M[0],M[1]+.055,M[2]]
     face([A,L,mid],[c0,shade(c1,.16),light(c1,.18)])
     face([A,mid,R],[c0,light(c1,.22),c1])
     face([L,B,mid],[shade(c1,.12),c2,light(c1,.2)])
     face([mid,B,R],[light(c1,.24),light(c2,.16),c1])
   }
   const tube=(pts,r,col,n=6)=>{for(let i=1;i<pts.length;i++)rod(pts[i-1],pts[i],r,col,n)}
   const cyl=(u,h,v,r,H,col,n=8,R=r)=>rod([u,h-H/2,v],[u,h+H/2,v],r,col,n,R)
   function oval(u,h,v,w,H,d,col,n=7){
     const row=(y,s)=>aroundCircle(n,t=>[u+w*cos(t)*s,h+H*y,v+d*sin(t)*s])
     const a=row(-.51,.78),b=row(.27,1),e=row(.81,.61)
     join(a,b,()=>[shade(col,.52),shade(col,.52),shade(col,.12),col])
     join(b,e,()=>[shade(col,.14),col,light(col,.36),light(col,.22)])
     for(let i=0;i<n;i++){
       face([a[i],a[(i+1)%n],[u,h-H,v]],shade(col,.52))
       face([e[i],e[(i+1)%n],[u,h+H,v]],light(col,.34))
     }
   }
   function pool(u,h,v,w,d,col,edge,n=12){
     const q=aroundCircle(n,t=>[u+w*cos(t),h,v+d*sin(t)])
     for(let i=0;i<n;i++)face([[u,h,v],q[i],q[(i+1)%n]],[col,edge,edge])
   }
   return {face,gFace,front,gFront,floor,join,panel,oct,box,rect,disc,rod,gRod,flange,gem,leaf,tube,cyl,oval,pool}
 }

 // 1) CENTRAL JUNCTION HERO COLUMN: bioluminescent cyan specimen/coolant tank,
 //    a floating bobbler + folded skiff, brass viewport, dials & red handwheel.
 {
   const {panel,oct,rect,disc,rod,gRod,flange,gem,tube,front,gFront,cyl,face,join,oval}=local(-37.68,27.23,-.93)
   // Rear structural pier armor with crisp cobalt-blue corner ribs & gold trim collars
   panel(oct(0,1.94,2.56,3.62,.28),.11,.56,iron,.06)
   for(const s of [-1,1]){
     panel(oct(s*1.19,1.92,.22,3.44,.04),.22,.46,cobalt,.08)
     rect(s*1.19,1.92,.228,.06,3.12,gold)
   }
   // Indigo riveted waist plinth & glowing cyan-teal flared foot
   panel(oct(0,.46,2.70,.82,.13),.61,.88,'#354296',.11)
   rect(0,.84,.618,2.34,.045,gold)
   panel(oct(-.31,.20,2.26,.40,.11),.77,1.12,'#196e94',.16)
   rect(-.31,.36,.784,1.88,.042,aqua)
   rect(-.31,.05,.784,1.96,.048,'#1cf6eb')
   // Safety-orange shoulder housing, dark gasket & thick beveled brass viewport bezel
   {
     const o=oct(-.34,1.84,1.94,2.38,.39),win=oct(-.34,1.85,1.38,1.93,.30),at=(q,v)=>q.map(([u,h])=>[u,h,v])
     join(at(o,.12),at(o,.58),i=>i%3===0?light(hot,.3):i%3===1?hot:shade(hot,.3))
     join(at(o,.58),at(win,.58),i=>i<3||i>6?light(hot,.2):shade(hot,.12))
   }
   for(const s of [-1,1])rod([-.34+s*.92,.82,.58],[-.34+s*.92,2.86,.58],.045,cobalt,6)
   // Open window frames (solid panels here used to hide the whole chamber): dark collar, then brass bezel ring
   {
     const win=oct(-.34,1.85,1.38,1.93,.30),dk=oct(-.34,1.85,1.74,2.21,.34),br=oct(-.34,1.85,1.62,2.12,.34)
     const at=(q,v)=>q.map(([u,h])=>[u,h,v])
     join(at(dk,.618),at(win,.618),i=>i%2?shade(dark,.1):dark)
     join(at(dk,.618),at(br,.618),i=>shade(dark,.2))
     join(at(br,.618),at(br,.682),i=>i<4?light(brass,.25):shade(brass,.25))
     join(at(br,.682),at(win,.682),i=>i%2?light(brass,.35):brass)
   }
   // Recessed 3D octagonal bioluminescent specimen/coolant chamber (v = .30 back -> .68 front)
   const gOuter=oct(-.34,1.85,1.38,1.93,.30)
   const gBack=oct(-.34,1.85,1.20,1.74,.27)
   front(gBack,.30,['#09567c','#0f8b9d','#12bac0','#0b789a','#063d69','#0b6d90','#094d78','#0c8a9e'])
   // Subtle backlit vertical coolant ribs & luminous aqua core behind the fluid
   for(let i=-2;i<=2;i++)rect(-.34+i*.22,1.85,.308,.032,1.52,i===0?'#6afffa':'#1ad6d8')
   disc(-.34,1.92,.314,.52,'#26f5ea',10,.68)
   disc(-.34,1.92,.320,.30,'#a2ffff',8,.40)
   join(
     gBack.map(([u,h])=>[u,h,.30]),
     gOuter.map(([u,h])=>[u,h,.68]),
     i=>i<2||i>5?['#0a728e','#1095a6','#3cf8f0','#2be6e2']:['#085278','#0b6b8d','#22d6d8','#15b3c4']
   )
   // Sculpted 3D 6-blade golden turbine impeller at tank bottom (v = .47)
   cyl(-.34,1.25,.47,.16,.18,'#b55519',10)
   for(let i=0;i<6;i++){
     const a=i*PI/3,a1=a+.44
     const b0=[-.34+.11*cos(a),1.25+.11*sin(a),.43]
     const b1=[-.34+.46*cos(a+.18),1.25+.46*sin(a+.18),.55]
     const b2=[-.34+.49*cos(a1+.22),1.25+.49*sin(a1+.22),.49]
     const b3=[-.34+.16*cos(a1),1.25+.16*sin(a1),.40]
     face([b0,b1,b2,b3],['#d46d18','#ffe85c',milk,gold])
     // Thickness rim on leading edge
     face([b1,b2,[b2[0],b2[1],b2[2]-.045],[b1[0],b1[1],b1[2]-.045]],['#fff6c4',gold,'#c46212','#d9781a'])
   }
   rod([-.34,1.25,.34],[-.34,1.25,.56],.13,'#dd6b27',10)
   disc(-.34,1.25,.568,.086,milk,8)
   // 3D helical bioluminescent cyan coolant vortex ribbon spiraling in full depth (v = .40..62)
   let last
   for(let i=0;i<=26;i++){
     const t=i/26,h=.96+t*1.82,ang=t*8.8-.72,u=-.34+.44*sin(ang),vz=.50+.11*cos(ang)
     const row=[-.11,-.052,-.018,.105].map(dx=>[u+dx,h,vz+dx*.18])
     if(last)for(let j=0;j<3;j++){
       const cA=['#0bc4da','#f8ffff',aqua][j],cB=['#58ffff','#c4ffff','#17c9c2'][j]
       face([last[j],last[j+1],row[j+1],row[j]],[cA,cB,cB,cA])
     }
     last=row
   }
   // A bobbler floating in upper-left of tank
   {
     const ju=-.54,jh=2.24,jv=.49
     // Faceted glowing dome bell with scalloped skirt
     const bellRim=aroundCircle(8,t=>[ju+.20*cos(t),jh-.05+.025*sin(t*4),jv+.14*sin(t)])
     const bellMid=aroundCircle(8,t=>[ju+.16*cos(t),jh+.09,jv+.11*sin(t)])
     const bellTop=[ju,jh+.19,jv]
     join(bellRim,bellMid,i=>i%2?['#38fff6','#8cffff','#d8ffff','#52fff4']:['#20d8e6','#68f8ff','#b2ffff','#3aeef4'])
     for(let i=0;i<8;i++)face([bellMid[i],bellMid[(i+1)%8],bellTop],['#82ffff','#d4ffff','#ffffff'])
     // Radiant pink-gold glowing nucleus under the bell
     gem(ju,jh+.03,jv,.075,'#ff7ce0',1.15)
     // three eyes in a row, two mitten paddles: the same bobblers that swim past the portholes
     for(let k=0;k<3;k++){gem(ju-.075+k*.075,jh+.055,jv+.135,.028,'#fffaf0',1);gem(ju-.07+k*.075,jh+.052,jv+.16,.014,'#1c1826',1)}
     for(const s of [-1,1])tube([[ju+s*.18,jh-.02,jv],[ju+s*.27,jh-.1,jv+.03],[ju+s*.24,jh-.19,jv+.04]],.035,'#ff9ce8',5)
     tube([[ju,jh+.18,jv],[ju-.04,jh+.28,jv],[ju+.05,jh+.33,jv]],.018,'#d4ffff',5)
   }
   // Iconic 3D folded magenta origami sailboat riding the cyan vortex (upper-right of tank)
   {
     const su=-.14,sh=1.90,sv=.56
     // 3D faceted hull
     face([[su-.26,sh+.06,sv],[su+.20,sh+.04,sv],[su+.12,sh-.06,sv+.05],[su-.18,sh-.05,sv+.05]],['#ff90e4','#fff6ee','#a41e8e','#f4238a'])
     face([[su-.26,sh+.06,sv],[su-.18,sh-.05,sv+.05],[su-.15,sh-.04,sv-.05]],['#ff75d8','#9e1b85','#721466'])
     face([[su+.20,sh+.04,sv],[su+.12,sh-.06,sv+.05],[su+.10,sh-.05,sv-.05]],['#ffe0f8','#c22296','#851672'])
     // Twin angled folded triangular sails catching cyan light
     face([[su-.03,sh+.08,sv+.01],[su-.03,sh+.46,sv],[su-.26,sh+.09,sv-.02]],['#ff38a6','#ffe8fd','#ff289f'])
     face([[su+.01,sh+.39,sv+.02],[su+.01,sh+.08,sv+.01],[su+.19,sh+.07,sv-.01]],['#ff94e8','#ff4ec2','#d81f92'])
   }
   // 20 3D faceted polygonal bubbles rising at varied depths inside the tank
   for(let i=0;i<20;i++){
     const bu=-.34+.52*sin(i*11.37),bh=1.08+1.52*((i*7)%19)/19,bv=.39+.22*((i*5)%7)/7,br=.019+.036*(i%4)/3
     gem(bu,bh,bv,br,i%3?'#b4ffff':'#56fff6',1.08)
   }
   // Translucent octagonal glass front pane + specular diagonal streaks (glassBuckets -> shellB)
   gFront(gOuter,.685,['#3ad8f0','#1cb8d4','#0f8ec0','#0c72b4','#14a0c8','#30d8f0','#1090c0','#28c8e0'])
   gFront([[-.84,2.52],[-.66,2.52],[-.02,1.22],[-.18,1.22]],.690,'#f2ffff')
   gFront([[-.42,2.62],[-.31,2.62],[.14,1.64],[.04,1.64]],.690,'#d4ffff')
   // Crisp aqua rim lines + 16 sculpted 3D brass hex bolts around viewport bezel
   for(const u of [-.98,.29])rect(u,1.85,.694,.018,1.28,'#beffff')
   for(const [u,h] of oct(-.34,1.85,1.52,2.01,.33))rod([u,h,.665],[u,h,.715],.042,gold,6)
   for(const [u,h] of [[-.76,2.85],[.08,2.85],[-.76,.85],[.08,.85]])rod([u,h,.665],[u,h,.715],.042,STEEL,6)
   // Riveted safety-orange octagonal shoulder cupola + brass crown collar + overhead manifold neck
   panel([[-1.30,2.82],[-1.27,3.16],[-.64,3.66],[.22,3.66],[.62,3.28],[1.20,3.10],[1.27,2.80]],.55,.78,hot,.13)
   for(let i=0;i<5;i++){
     const ru=-.88+i*.32
     rod([ru,2.86,.56],[ru*.65-.12,3.58,.46],.032,brass,6)
   }
   for(const [h,r,H,c] of [[3.66,.52,.18,dark],[3.80,.46,.22,hot],[3.93,.56,.14,iron],[3.71,.55,.06,gold]])cyl(-.29,h,.07,r,H,c,10)
   // Two expressive analog pressure dial gauges with brass bezels, red danger arcs, needles & copper tubes
   for(const [u,h,r,s] of [[.79,2.48,.365,1],[1.08,1.98,.255,-1]]){
     rod([u,h,.08],[u,h,.47],r,dark,12)
     rod([u,h,.43],[u,h,.495],r*1.04,brass,12)
     disc(u,h,.498,r*.92,gold,12)
     disc(u,h,.503,r*.81,'#fff2cc',12)
     // Red-orange high-pressure zone arc on right quadrant of dial
     for(let k=0;k<3;k++){
       const a0=.25+k*.42,a1=a0+.38
       front([[u+r*.62*sin(a0),h+r*.62*cos(a0)],[u+r*.76*sin(a0),h+r*.76*cos(a0)],[u+r*.76*sin(a1),h+r*.76*cos(a1)],[u+r*.62*sin(a1),h+r*.62*cos(a1)]],.506,k===2?red:hot)
     }
     // 9 crisp radial tick marks
     for(let i=0;i<9;i++){
       const a=(i-4)*.52,ca=cos(a),sa=sin(a),r0=i%2?r*.60:r*.54,r1=r*.75
       rod([u+r0*sa,h+r0*ca,.508],[u+r1*sa,h+r1*ca,.508],r*.026,iron,4)
     }
     // Expressive tapered needle with crimson counterweight tail
     front([[u-.036,h+s*.034],[u+.036,h-s*.030],[u+s*r*.54,h+r*.48]],.514,dark)
     front([[u+.024,h-s*.022],[u-.024,h+s*.024],[u-s*r*.20,h-r*.18]],.514,red)
     disc(u,h,.520,r*.115,brass,8);disc(u,h,.524,r*.06,dark,6)
     // Subtle glass highlight wedge on dial
     gFront([[u-r*.48,h+r*.52],[u-r*.12,h+r*.66],[u+r*.32,h+r*.12],[u-r*.08,h-.06]],.528,'#ffffff')
     // Copper capillary tube into side wall
     tube([[u,h-r*.95,.28],[u-.12,h-r*1.12,.22],[.42,h-r*1.12,.22]],.026,brass,5)
   }
   // Curved friendly-face louver grille ("smile") in chamfered gold frame
   panel(oct(.75,1.62,.68,.36,.07),.44,.38,brass,.14)
   for(let i=0;i<3;i++){
     rect(.75,1.52+i*.092,.448,.42+.045*i,.056,dark)
     rect(.75,1.495+i*.092,.454,.41+.045*i,.014,gold)
   }
   // Chunky red 5-spoke shutoff handwheel valve with brass packing bonnet & finger grips
   cyl(.93,1.05,.18,.19,.18,cobalt,8)
   rod([.93,1.05,.14],[.93,1.05,.52],.15,brass,6)
   rod([.93,1.05,.50],[.93,1.05,.65],.105,iron,8)
   const wheel=aroundCircle(16,t=>[.93+.415*cos(t),1.05+.415*sin(t),.65])
   tube([...wheel,wheel[0]],.062,red,6)
   for(let i=0;i<5;i++){
     const ang=i*tau/5
     rod([.93,1.05,.65],[.93+.41*cos(ang),1.05+.41*sin(ang),.65],.042,red,6)
     gem(.93+.44*cos(ang),1.05+.44*sin(ang),.65,.046,'#ff5454')
   }
   disc(.93,1.05,.714,.102,red,8);disc(.93,1.05,.720,.056,gold,6)
   // Glowing curved turquoise overflow return glass pipe with brass flanges & cyan flow rings
   tube([[.76,.57,.56],[.76,.57,.85],[.86,.44,.93],[.86,.18,.93]],.072,'#62ffff',8)
   gRod([.76,.57,.56],[.76,.57,.85],.115,aqua,10)
   gRod([.76,.57,.85],[.86,.44,.93],.115,aqua,10)
   gRod([.86,.44,.93],[.86,.18,.93],.115,aqua,10)
   for(const [u,h,v] of [[.76,.57,.74],[.82,.49,.90],[.86,.34,.93]])gem(u,h,v,.032,'#e2ffff')
   cyl(.86,.16,.93,.19,.20,iron,10);cyl(.86,.27,.93,.175,.065,gold,10)
   rod([.76,.57,.53],[.76,.57,.62],.145,gold,8)
   // SPINE 1 cobalt square emblem & bolted rivets on lower base
   rect(-.34,.56,.622,.36,.34,COOL);rect(-.34,.56,.627,.265,.265,blue)
   for(const u of [-1.15,-.72,.12,.47])rod([u,.53,.61],[u,.53,.65],.052,STEEL,6)
 }

 // 2) OVERHEAD SPINE 1 / UTILIDOR GLOWING GANTRY TRUSS, TRANSLUCENT TURQUOISE
 //    GLASS COOLANT CONDUITS, BOLTED BRASS FLANGES, PRESSURE VALVES & AMBER TASK BARS (lidB)
 {
   const {rod,gRod,flange,gem,tube,box,front,face,gFace}=local(0,0,0,'lidB')
   // Reusable translucent turquoise glass sight-conduit segment with glowing flow rings,
   // 3D bubbles, optional directional arrow, and twin bolted iron/brass pipe flanges.
   const sightSpan=(A,B,r,arrowFace=null)=>{
     const vA=new T.Vector3(...A),vB=new T.Vector3(...B),d=vB.clone().sub(vA),len=d.length(),dir=d.clone().normalize()
     flange(A,[dir.x,dir.y,dir.z],r,8)
     flange(B,[dir.x,dir.y,dir.z],r,8)
     const inset=p=>[vA.x+dir.x*p,vA.y+dir.y*p,vA.z+dir.z*p]
     // Inner luminous teal-cyan core stream
     rod(inset(.06),inset(len-.06),r*.48,'#14c8cf',8)
     // 4 glowing aqua pressure flow rings spaced along the glass tube
     for(let i=1;i<=4;i++){
       const s=.18+(len-.36)*(i-.5)/4
       rod(inset(s-.024),inset(s+.024),r*.76,'#8affff',10)
     }
     // 12 3D faceted polygonal bubbles suspended in the coolant stream
     const U=new T.Vector3(0,Math.abs(dir.y)>.95?0:1,Math.abs(dir.y)>.95?1:0).cross(dir).normalize()
     const W=dir.clone().cross(U)
     for(let i=0;i<12;i++){
       const s=.20+(len-.40)*(i+.5)/12,ang=i*2.15,rad=r*(.38+.32*(i%3)/2)
       const p=inset(s)
       gem(p[0]+rad*(U.x*cos(ang)+W.x*sin(ang)),p[1]+rad*(U.y*cos(ang)+W.y*sin(ang)),p[2]+rad*(U.z*cos(ang)+W.z*sin(ang)),r*(.12+.07*(i%3)),i%2?'#e2ffff':'#66fff8')
     }
     // Optional glowing flow arrow floating inside the sight glass
     if(arrowFace==='S'){
       const m=inset(len*.5),vz=m[2]+r*.82
       front([[m[0]-.24,m[1]+.026],[m[0]+.04,m[1]+.026],[m[0]+.04,m[1]-.026],[m[0]-.24,m[1]-.026]],vz,milk)
       front([[m[0]+.02,m[1]+.095],[m[0]+.20,m[1]],[m[0]+.02,m[1]-.095]],vz,milk)
     }else if(arrowFace==='W'){
       const m=inset(len*.5),vx=m[0]-r*.82
       face([[vx,m[1]+.026,m[2]-.24],[vx,m[1]+.026,m[2]+.06],[vx,m[1]-.026,m[2]+.06],[vx,m[1]-.026,m[2]-.24]],milk)
       face([[vx,m[1]+.095,m[2]+.04],[vx,m[1],m[2]+.22],[vx,m[1]-.095,m[2]+.04]],milk)
     }
     // Outer translucent turquoise glass cylinder jacket (glassBuckets -> lidB)
     gRod(inset(.05),inset(len-.05),r*.98,aqua,10)
   }
   // Left-of-SPINE-1 Hero Conduit (aligned directly left of SPINE 1 sign, clear of text!)
   rod([-47.9,3.45,-27.92],[-45.72,3.45,-27.92],.23,blue,10)
   sightSpan([-45.72,3.45,-27.92],[-44.24,3.45,-27.92],.23,'S')
   // Stepped cobalt gantry beam & truss brackets framing SPINE 1 and UTILIDOR (cleanly above signs h>=3.60)
   box(-42.6,3.78,-28.18,10.6,.34,.32,blue)
   box(-42.6,3.59,-28.18,10.6,.05,.38,cobalt)
   for(const x of [-46.8,-44.2,-41.4,-38.6]){
     box(x,3.82,-28.18,.18,.42,.42,iron)
     box(x,3.62,-28.18,.22,.07,.44,brass)
   }
   // Foreground overhead coolant main (z = 25.64, h = 3.68) with translucent sight glass
   rod([-48,3.68,-25.64],[-45.9,3.68,-25.64],.24,blue,10)
   sightSpan([-45.9,3.68,-25.64],[-44.38,3.68,-25.64],.24,'S')
   rod([-44.38,3.68,-25.64],[-41.1,3.68,-25.64],.24,blue,10)
   sightSpan([-41.1,3.68,-25.64],[-39.5,3.68,-25.64],.24,'S')
   rod([-39.5,3.68,-25.64],[-38.0,3.68,-25.64],.24,blue,10)
   tube([[-38.0,3.68,-25.64],[-37.72,3.68,-25.94],[-37.72,3.68,-27.43]],.24,blue,9)
   // RIGHT-SIDE HERO COOLANT CONDUIT bursting out of Hero Pump cupola -> huge sight glass -> arrowed blue main!
   tube([[-37.62,3.34,-26.95],[-37.54,3.52,-26.62],[-37.50,3.60,-26.25]],.26,blue,10)
   sightSpan([-37.50,3.60,-26.25],[-37.50,3.60,-24.25],.26,'W')
   rod([-37.50,3.60,-24.25],[-37.50,3.60,-18.4],.26,blue,10)
   flange([-37.50,3.60,-21.7],[0,0,1],.26,8)
   flange([-37.50,3.60,-19.4],[0,0,1],.26,8)
   // Crisp white stenciled directional flow arrow on the cobalt pipe's west flank (z = 23.1)
   face([[-37.77,3.645,-23.52],[-37.77,3.645,-23.02],[-37.77,3.555,-23.02],[-37.77,3.555,-23.52]],milk)
   face([[-37.77,3.72,-23.04],[-37.77,3.60,-22.74],[-37.77,3.48,-23.04]],milk)
   // Branching safety-orange steam manifold radiating from Hero Pump crown across upper ceiling
   tube([[-37.95,3.92,-27.15],[-38.9,3.92,-27.15],[-39.6,3.92,-26.3],[-41.6,3.92,-26.3]],.15,hot,8)
   tube([[-37.95,3.92,-27.15],[-36.6,3.92,-27.15],[-35.4,3.88,-26.4],[-32.0,3.88,-26.4]],.15,hot,8)
   tube([[-37.95,3.92,-27.15],[-37.95,3.92,-25.0],[-36.9,3.84,-24.1]],.13,hot,8)
   for(const [px,py,pz,dx,dz] of [[-38.9,3.92,-27.15,1,0],[-36.6,3.92,-27.15,1,0],[-35.4,3.88,-26.4,1,0]])flange([px,py,pz],[dx,0,dz],.15,6)
   // Overhead tangerine steam, yellow air & cobalt utility lines with bolted collars + pressure valves
   for(const [z,h,r,c] of [[24.62,3.82,.125,hot],[24.26,3.78,.092,'#ed5230'],[24.01,3.65,.058,gold],[27.42,3.18,.062,gold],[30.36,3.45,.083,hot],[30.63,3.46,.055,gold],[35.5,3.53,.13,blue]]){
     const xEnd=z===27.42?-44.3:-37.65
     rod([-48,h,-z],[xEnd,h,-z],r,c,7)
     if(z!==27.42)rod([xEnd,h,-z],[xEnd,4,-z],r,c,7)
     for(let lx=-47;lx<xEnd-.4;lx+=2.6)rod([lx,h,-z],[lx+.11,h,-z],r*1.36,iron,6)
   }
   // Overhead mini pressure valves (brass stem + red wheel) hanging from pipes
   for(const [vx,vh,vz] of [[-44.6,3.18,-27.42],[-39.8,3.65,-24.01],[-36.1,3.37,-25.2],[-35.48,3.37,-22.4]]){
     rod([vx,vh,vz],[vx,vh-.22,vz],.028,brass,6)
     const vw=aroundCircle(10,t=>[vx+.13*cos(t),vh-.22,vz+.13*sin(t)])
     tube([...vw,vw[0]],.022,red,5)
     gem(vx,vh-.22,vz,.038,gold)
   }
   // Ceiling hanger girders & bolted saddle straps
   for(const gx of [-46.52,-43.68,-40.74,-39.33]){
     box(gx,3.965,-31.1,.12,.14,16.2,iron)
     for(const gz of [24.4,25.65,27.9,30.5,35.5])box(gx,3.76,-gz,.082,.52,.092,iron)
   }
   // Right-bay longitudinal orange, yellow & cobalt service pipes over the SweepVolt bay
   for(const [rx,rh,rr,rc] of [[-36.1,3.36,.115,hot],[-35.48,3.34,.072,gold],[-35.02,3.44,.095,'#be5238'],[-33.88,3.36,.105,hot],[-32.1,3.38,.12,blue]]){
     rod([rx,rh,-27.76],[rx,rh,-18.3],rr,rc,7)
     for(const rz of [20.3,23.6,26.68]){
       rod([rx,rh,-rz-.08],[rx,rh,-rz+.08],rr*1.34,iron,7)
       rod([rx,rh,-rz-.04],[rx,rh,-rz+.04],rr*1.40,brass,7)
     }
   }
   // Warm amber soffit task light bars (beveled dark housing, bright louvered amber bars & soft glow skirt)
   const lamps=[
     [-44.1,26.52,3.76,0],[-40.36,25.0,3.48,0],[-46.31,30.5,3.20,0],
     [-43.0,32.7,3.43,0],[-41.0,36.3,3.57,0],[-46.5,38.6,3.44,0],
     [-34.48,24.0,3.16,0],[-31.4,21.0,3.12,0],[-37.3,21.9,3.32,1],[-33.2,26.6,3.18,0]
   ]
   for(const [lx,lz,lh,cool] of lamps){
     box(lx,lh,-lz,1.24,.15,.50,iron)
     box(lx,lh-.06,-lz,1.28,.04,.54,cool?'#45608a':brass)
     box(lx,(lh+4)/2,-lz,.14,4-lh,.14,dark)
     const cBar=cool?'#e0ffff':'#ffdc7a',cCore=cool?'#ffffff':'#fff5cc'
     for(const s of [-1,1]){
       face([[lx-.54,lh-.082,-lz+s*.03],[lx+.54,lh-.082,-lz+s*.03],[lx+.54,lh-.082,-lz+s*.19],[lx-.54,lh-.082,-lz+s*.19]],[cBar,cCore,cBar,cCore])
     }
     // Subtle translucent light halo bar underneath each task fixture
     gFace([[lx-.58,lh-.105,-lz-.22],[lx+.58,lh-.105,-lz-.22],[lx+.58,lh-.105,-lz+.22],[lx-.58,lh-.105,-lz+.22]],cool?'#8cf8ff':'#ffbe55')
   }
   // Warm Crew Desk circular rotunda canopy: layered violet/rose fascia, radial glowing amber light ribs & central peach oculus!
   const ringAt=(r,t,y)=>[-33.5+r*cos(t),y,-34+r*.64*sin(t)]
   for(let i=0;i<30;i++){
     const a0=tau*i/30,b0=a0+tau/30
     face([ringAt(8.62,a0,3.21),ringAt(8.62,b0,3.21),ringAt(8.62,b0,3.34),ringAt(8.62,a0,3.34)],i%3?'#8b5598':'#ffd6f2')
     if(i%2)face([ringAt(8.25,a0,3.18),ringAt(8.25,b0,3.18),ringAt(7.65,b0,3.18),ringAt(7.65,a0,3.18)],['#ffb85c','#ffe6a4','#ffd278','#ffb85c'])
   }
   // 10 radial glowing warm amber soffit light strips pointing into the central oculus
   for(let i=0;i<10;i++){
     const a0=tau*i/10,da=.075
     face([ringAt(7.45,a0-da,3.17),ringAt(7.45,a0+da,3.17),ringAt(3.15,a0+da*1.3,3.15),ringAt(3.15,a0-da*1.3,3.15)],['#ff9838','#ff9838','#fff1b8','#fff1b8'])
   }
   for(let i=0;i<18;i++){
     const a0=tau*i/18,b0=a0+tau/18
     face([ringAt(2.85,a0,3.13),ringAt(2.85,b0,3.13),ringAt(1.75,b0,3.11),ringAt(1.75,a0,3.11)],['#ff943a','#ff943a','#fff2c4','#fff2c4'])
   }
 }

 // 3) EXPRESSIVE SCULPTED ALIEN HEAD HELPER (lavender driver, mint tech, apricot dispatcher)
 function head(f,x,h,v,r,c,dir,kind){
   const {oval,disc,rod,front}=f
   oval(x,h,v,r,r*.86,r*.90,c,10)
   const tipCol=kind===1?'#ff4f73':kind===2?hot:'#f28eff'
   for(let i=0;i<(kind===2?5:3);i++){
     const ang=.02+i*(kind===2?.34:.42),dx=dir*r*cos(ang),dy=r*sin(ang)
     const A=[x-dx*.46,h+dy*.54,v],B=[x-1.52*dx,h+dy*1.36,v],C=[x-2.08*dx,h+dy*1.64-.06,v]
     rod(A,B,r*.35,c,6,r*.24);rod(B,C,r*.24,tipCol,6,.012)
   }
   // Glossy dark oval eyes with twin crisp catchlights
   for(const s of [-1,1]){
     const u=x+r*(s*.39+dir*.23),d=v+r*(s===dir?.74:.90)
     oval(u,h+.025,d,.225*r,.33*r,.108*r,dark,7)
     disc(u-.014,h+.045,d+.106*r,.072*r,COOL,6)
     disc(u+.018,h-.015,d+.106*r,.036*r,'#9cf8ff',5)
   }
   // Cheerful friendly smile
   const mu=x+dir*r*.16,mv=v+r*.88
   front([[mu-r*.22,h-r*.26],[mu+r*.22,h-r*.26],[mu+r*.12,h-r*.38],[mu-r*.12,h-r*.38]],mv,kind===0?'#6e286b':'#422040')
   front([[mu-r*.16,h-r*.27],[mu+r*.16,h-r*.27],[mu+r*.10,h-r*.31],[mu-r*.10,h-r*.31]],mv+.006,milk)
   // Driver headset with glowing gold earcup and curved boom mic
   if(kind===0){
     rod([x-dir*r*.82,h-.02,v+.08],[x-dir*r*.82,h+.52*r,v],.028,iron,5)
     disc(x-dir*r*.84,h-.02,v+.14,.096,iron,10);disc(x-dir*r*.84,h-.02,v+.152,.062,gold,8)
     rod([x-dir*r*.84,h-.02,v+.155],[x+dir*r*.05,h-.16,v+.28],.016,dark,5)
     disc(x+dir*r*.06,h-.16,v+.285,.028,gold,6)
   }
 }

 // 4) LEFT TUGGER TRAIN, COLORFUL FREIGHT CARTS & CHEERFUL ALIEN DRIVER
 //    Tucked cleanly inside dedicated charging bay x in [-47.4, -45.6], z in [30.6, 36.2] (100% clear of tugger lane!)
 {
   const x=-46.12,z=33.10
   const {box,panel,oct,rod,disc,cyl,front,pool,rect,gem}=local(x,z)
   pool(0,.13,0,.74,1.12,'#0d0d25','#36394c')
   const wheels=(h,v,r)=>{for(const s of [-1,1]){
     rod([s*.34,h,v],[s*.545,h,v],r,dark,10)
     rod([s*.545,h,v],[s*.56,h,v],r*.66,STEEL,8)
     rod([s*.56,h,v],[s*.572,h,v],r*.38,cobalt,8)
   }}
   for(const v of [-.57,.52])wheels(.34,v,.22)
   box(0,.44,0,.96,.24,1.62,iron)
   // Sculpted beveled vermilion nose cowl & apron
   panel(oct(0,.74,1.06,.56,.11),.89,.66,'#ff4a26',.10)
   rect(0,.76,.895,.36,.16,cobalt)
   rect(0,.76,.90,.22,.10,gold)
   // Chunky hazard-striped front bumper
   panel(oct(0,.445,1.16,.235,.042),.97,.22,iron,.06)
   for(let i=0;i<4;i++){
     const u=-.51+i*.255
     front([[u,.36],[u+.14,.36],[u+.25,.53],[u+.11,.53]],.976,gold)
   }
   // Bright inset warm rectangular headlamps + side fenders + canopy posts
   for(const s of [-1,1]){
     panel(oct(.32*s,.765,.33,.24,.048),.925,.06,dark)
     front(oct(.32*s,.765,.265,.18,.04),.930,milk)
     front(oct(.32*s,.765,.16,.11,.025),.934,'#fff49e')
     box(.485*s,.70,-.43,.11,.35,.74,'#ff522d')
     box(.495*s,.52,0,.06,.06,1.45,gold)
     for(const v of [-.71,.43]){
       rod([s*.43,.54,v],[s*.43,1.97,v],.030,STEEL,6)
       rod([s*.43,1.80,v],[s*.31,1.94,v],.020,gold,5)
     }
   }
   // Driver seat, glowing cyan dash screen & faceted 10-segment steering wheel
   box(0,.79,-.34,.72,.16,.62,iron);box(0,1.07,-.67,.66,.64,.11,iron)
   rect(0,1.06,.24,.28,.16,aqua)
   rod([0,.86,.38],[0,1.24,.15],.034,dark,6)
   const sw=aroundCircle(10,t=>[.19*cos(t),1.24+.16*sin(t),.15-.06*sin(t)])
   for(let i=0;i<10;i++)rod(sw[i],sw[(i+1)%10],.024,dark,5)
   rod([-.18,1.24,.15],[.18,1.24,.15],.020,STEEL,5)
   // Butter-yellow beveled roof canopy + glowing amber beacon
   panel([[-.62,1.91],[.62,1.91],[.62,1.99],[.42,2.17],[-.42,2.17],[-.62,1.99]],.64,1.56,gold,.08)
   cyl(0,2.18,-.14,.14,.08,dark,10);cyl(0,2.28,-.14,.12,.15,'#ff841d',8,.072)
   gem(0,2.30,-.04,.065,milk,1.1)
   // Two articulated freight wagons with colorful lidded totes, steel grab bars, mustard straps & toy/square decals
   for(let i=0;i<2;i++){
     const v=-1.45-i*1.15
     pool(0,.13,v,.60,.58,dark,'#37384b')
     for(const q of [-.33,.33])wheels(.265,v+q,.142)
     box(0,.425,v,.98,.15,1.02,'#6b458a')
     box(0,.41,v+.58,.10,.09,.31,STEEL)
     for(let j=0;j<=i;j++){
       const h=.705+.435*j,c=[['#19cbb9'],['#eb357c','#ff774b']][i][j]
       box(0,h,v,.84,.38,.94,c);box(0,h+.19,v,.87,.075,.98,shade(c,.24))
       for(const s of [-1,1]){
         box(s*.45,h+.06,v,.055,.045,.42,STEEL)
         box(s*.455,h,v+.28,.05,.415,.075,gold)
         // Destination crate sticker: SPINE blue square + charming smiling green/pink toy icon
         box(s*.43,h-.04,v-.26,.03,.21,.22,CREAM)
         box(s*.45,h-.04,v-.26,.016,.145,.15,j===0&&i===0?'#4fe08c':blue)
         box(s*.458,h-.02,v-.26,.01,.05,.09,j===0&&i===0?dark:COOL)
       }
     }
   }
   // Charging cable tucked cleanly from rear wagon to west charging post
   rod([-.46,.62,-2.87],[-1.05,.74,-2.96],.034,aqua,6)
   // Cheerful Lavender Alien Driver (peopleB) in cobalt jacket, gold patch & saffron lap belt
   const f=local(x,z,0,'peopleB')
   f.oval(.065,1.17,-.33,.295,.42,.22,blue,9)
   f.disc(.20,1.24,-.11,.068,gold,8)
   f.rod([-.15,1.37,-.21],[.26,.98,-.13],.048,gold,6)
   for(const s of [-1,1]){
     f.rod([s*.19+.06,1.27,-.30],[s*.20,1.22,.08],.095,cobalt,6,.070)
     f.oval(s*.19,1.24,.145,.085,.075,.086,'#cf9bff',6)
   }
   head(f,.10,1.60,-.29,.27,'#c486ff',1,0)
 }

 // 5) RIGHT SERVICE BAY: SWEEPVOLT SV-42 FLOOR-SCRUBBER + MINT CREW TECHNICIAN
 //    + CUTE COMPACT YELLOW/NAVY COMPANION SERVICE BOT + WALL CHARGE DOCK
 {
   const x=-36.95,z=24.03,a=-1.27
   const {panel,rod,disc,rect,front,pool,tube,cyl,floor,box,gem}=local(x,z,a,'shellB',.083)
   floor([[-1.32,-.72],[1.04,-.72],[1.04,.70],[-1.32,.70]],.008,'#474663')
   for(const s of [-1,1])floor([[-1.32,s*.73],[1.06,s*.73],[1.06,s*.65],[-1.32,s*.65]],.011,gold)
   // Clean-swept gleaming arc on the floor right in front of the yellow brush deck
   pool(.62,.012,0,.76,.56,'#7a87a8','#474663',14)
   pool(-.14,.014,0,1.18,.67,'#100d22','#474663')
   // Chunky rear wheels with alloy rims
   for(const s of [-1,1]){
     rod([-.214,.226,s*.229],[-.214,.226,s*.408],.215,dark,10)
     rod([-.214,.226,s*.408],[-.214,.226,s*.424],.148,'#8c92a4',10)
     rod([-.214,.226,s*.424],[-.214,.226,s*.448],.096,gold,8)
   }
   // Revolving lemon-yellow bristle deck with 14 angled bristle tufts & steel splash hood
   cyl(.54,.082,0,.47,.132,gold,16,.41)
   for(let i=0;i<14;i++){
     const ang=tau*i/14
     rod([.54+.41*cos(ang),.14,.41*sin(ang)],[.54+.48*cos(ang+.08),.02,.48*sin(ang+.08)],.036,i%2?'#ffe44d':'#e6a818',5)
   }
   cyl(.54,.215,0,.425,.142,'#262c44',14,.395)
   cyl(.54,.295,0,.34,.04,STEEL,12)
   // Deep navy-graphite beveled humpback shell with bold yellow wraparound trim
   panel([[-.425,.39],[.15,.294],[.755,.411],[.765,.625],[.625,.95],[.415,1.10],[-.235,1.175],[-.36,1.085]],.345,.69,'#3a4160',.105)
   tube([[-.25,1.09,.355],[-.13,.66,.355],[.70,.51,.355]],.032,gold,6)
   // Dual push handles, yellow grip sleeves & cyan battery charge bar
   for(const s of [-1,1])tube([[-.25,1.06,s*.22],[-.47,1.24,s*.22],[-.65,1.24,s*.22]],.046,dark,6)
   rod([-.64,1.24,-.25],[-.64,1.24,.25],.046,iron,8)
   rod([-.64,1.24,-.21],[-.64,1.24,-.06],.052,gold,6)
   rod([-.64,1.24,.06],[-.64,1.24,.21],.052,gold,6)
   rect(-.45,1.21,.22,.16,.055,aqua)
   // Ribbed black vacuum hose with collar rings
   tube([[-.33,1.0,.31],[-.53,.82,.31],[-.63,.56,.31],[-.61,.35,.31],[-.43,.31,.31]],.054,dark,7)
   for(let j=0;j<5;j++)disc(-.52-.022*j,.80-.064*j,.368,.040,'#636c82',6,.016)
   // Nested silver & golden enamel SV badge
   const sv=[[.253,.989],[.026,.989],[-.026,.951],[-.034,.857],[.128,.826],[.105,.796],[-.05,.796],[-.078,.739],[.17,.739],[.214,.781],[.22,.864],[.05,.899],[.067,.93],[.225,.93]]
   for(const [i,j] of [[0,1],[1,2],[2,3],[3,4],[4,5],[5,6]])front([sv[i],sv[j],sv[13-j],sv[13-i]],.362,COOL)
   front([[.244,.94],[.313,.94],[.348,.811],[.289,.74]],.365,gold)
   front([[.289,.74],[.377,.74],[.558,.94],[.471,.94]],.365,gold)
   // Glowing amber nose headlight & wheel chock
   rect(.68,.58,.358,.15,.07,'#fff37b')
   box(-.505,.091,0,.135,.155,.80,gold)
   // Grounded yellow/navy charging pedestal with lightning badge & coiled aqua lead beside SweepVolt
   box(-.55,.06,-.92,.40,.12,.34,'#242942')
   box(-.55,.64,-.92,.16,1.18,.16,iron)
   box(-.55,1.22,-.92,.36,.46,.18,'#2b3352')
   rect(-.55,1.22,-.82,.22,.28,gold)
   front([[-.52,1.32],[-.61,1.21],[-.54,1.21],[-.58,1.11],[-.48,1.23],[-.55,1.23]],-.81,dark)
   tube([[-.55,.99,-.88],[-.68,.78,-.82],[-.50,.66,-.76],[-.64,.52,-.70],[-.48,.48,-.45]],.026,aqua,6)
   // Mint-Green Crew Technician with coral-tipped head fins, plum overalls & orange safety yoke (peopleB)
   const f=local(x,z,a,'peopleB',.083)
   for(const s of [-1,1]){
     const u=-.965+s*.155
     f.oval(u,.14,s*.172,.225,.142,.125,dark,8)
     f.box(u,.04,s*.172,.38,.045,.20,gold)
     f.rod([u-.046,.215,s*.172],[-.992,.936,s*.145],.130,'#9a4477',7,.156)
     f.cyl(u-.034,.37,s*.172,.148,.098,'#ee7aa4',8)
   }
   f.rod([-.999,.80,0],[-.762,1.405,0],.252,'#96376f',9,.228)
   f.rod([-.822,1.255,0],[-.772,1.396,0],.248,hot,8)
   f.disc(-.77,1.28,.24,.062,gold,7)
   for(const s of [-1,1]){
     f.rod([-.82,1.33,s*.172],[-.659,1.225,s*.23],.104,cobalt,6,.080)
     f.oval(-.624,1.26,s*.23,.090,.074,.076,'#80ffd6',6)
   }
   head(f,-.653,1.615,.017,.284,'#66e7c7',1,1)
 }
 // Cute compact yellow/navy companion floor-care/tool-caddy service bot parked cleanly in the right bay apron
 {
   const {panel,oct,cyl,rod,disc,rect,pool,gem}=local(-34.15,23.25,-.58,'shellB',.083)
   pool(0,.01,0,.58,.48,'#100d22','#474663',10)
   // Stubby wheel pods & navy lower chassis skirt
   for(const s of [-1,1]){
     rod([s*.28,.12,-.04],[s*.38,.12,-.04],.115,dark,8)
     rod([s*.38,.12,-.04],[s*.395,.12,-.04],.065,gold,6)
   }
   cyl(0,.10,.14,.28,.09,gold,12,.25)
   panel(oct(0,.28,.66,.26,.08),.28,.56,'#24325e',.08)
   // Cheerful rounded yellow dome body + dark visor screen with two glowing cyan LED eyes & smile
   panel(oct(0,.56,.62,.36,.12),.26,.50,gold,.10)
   panel(oct(0,.57,.44,.22,.06),.28,.05,dark,.05)
   for(const s of [-1,1])disc(s*.11,.60,.286,.048,aqua,8)
   rect(0,.51,.286,.14,.024,'#7effdf')
   // Top blinking beacon antenna + tidy rear tool pocket with a mini cyan spray bottle
   rod([0,.74,-.04],[0,.92,-.04],.018,STEEL,5)
   gem(0,.95,-.04,.045,'#ff7f38')
   cyl(-.12,.79,-.16,.05,.14,'#39c6cb',6)
   cyl(.11,.80,-.16,.04,.16,hot,6)
 }

 // 6) TRANSFER WALL, FRIENDLY MURAL EMBLEM & WARMED CREW LOUNGE DOORWAY BACKDROP
 function emblem(f,u,h,v,r){
   const {disc,front,rod}=f
   disc(u,h,v,r,milk,16)
   disc(u,h,v+.006,r*.81,dark,16)
   for(const s of [-1,1]){
     disc(u+s*r*.30,h+r*.24,v+.012,.13*r,milk,8,.195*r)
     disc(u+s*r*.30,h+r*.23,v+.016,.06*r,dark,6,.12*r)
   }
   front([[u-.52*r,h],[u+.52*r,h],[u+.34*r,h-.41*r],[u,h-.50*r],[u-.34*r,h-.41*r]],v+.018,milk)
   // 10 crisp gear teeth + 5 bright golden sunburst spark rays above the mascot
   for(let i=0;i<10;i++){
     const t=i*tau/10,p=(a,s)=>[u+r*s*cos(a),h+r*s*sin(a)]
     front([p(t,.94),p(t+.26,.94),p(t+.26,1.14),p(t,1.14)],v,milk)
   }
   for(let i=0;i<5;i++){
     const a=.55+i*.50
     rod([u+r*1.26*cos(a),h+r*1.26*sin(a),v+.01],[u+r*1.52*cos(a),h+r*1.52*sin(a),v+.01],r*.045,gold,4)
   }
   // Luminous layered turquoise wave curl beneath the gear mascot
   front([[u-1.56*r,h-.98*r],[u-.62*r,h-.84*r],[u+.56*r,h-1.12*r],[u+1.26*r,h-.82*r],[u+.52*r,h-1.42*r]],v+.027,['#c2ffff',aqua,'#49c4ff',aqua,'#2c86db'])
 }
 {
   const f=local(-43.5,39.59)
   const {rect,disc,front,panel,oct,cyl,leaf,gem}=f
   for(let i=0;i<6;i++){
     const u=-3.75+i*1.5,c=i%2?'#323c84':'#2b3472'
     rect(u,1.97,.011,1.49,3.52,[dark,iron,c,'#202458'])
     if(i%2)front([[u-.40,3.54],[u+.40,3.54],[u+1.06,.96],[u-1.02,.96]],.018,['#b36368','#874d68',iron,c])
     rect(u,3.60,.054,.84,.084,'#ffd684')
     rect(u,.47,.050,1.50,.16,gold)
   }
   // Friendly gear-and-wave mural emblem + 3 bold yellow directional chevrons
   emblem(f,-1.10,1.90,.084,.90)
   for(let i=0;i<3;i++){
     const u=.32+i*.57
     for(const s of [-1,1])front([[u,1.74],[u-.42,1.74+s*.58],[u-.06,1.74+s*.58],[u+.37,1.74]],.078,gold)
   }
   // Warmed Crew Lounge / Service doorway with glowing amber transom & flanking potted glowing greenery
   rect(3.345,1.34,.025,1.72,2.68,'#ffcf7c')
   panel(oct(3.345,1.30,1.48,2.48,.12),.064,.055,cobalt,.096)
   rect(3.345,2.62,.072,1.40,.14,'#ffe7a8')
   rect(3.345,1.58,.075,.34,.36,gold)
   rect(3.85,1.27,.085,.11,.34,gold)
   for(let i=0;i<4;i++)rect(3.32,2.92+i*.115,.066,1.08,.078,dark)
   // Potted glowing alien foliage tucked flush on both sides of doorway (v <= .22, zero lane intrusion!)
   for(const pu of [2.28,4.34]){
     cyl(pu,.25,.16,.20,.46,'#854b44',8)
     for(let i=0;i<5;i++){
       const ang=-.6+i*.32
       leaf([pu,.47,.16],[pu+.20*sin(ang),.82+.08*(i%2),.18+.05*cos(ang)],[pu+.34*sin(ang),1.10+.10*(i%2),.20],.11,'#1e766e','#49d494','#ffbe7a')
     }
     gem(pu,.95,.20,.052,'#ffe07a')
   }
   // Chunky orange-framed convex safety mirror reflecting the curved tunnel
   for(const [r,v,c] of [[.85,.052,hot],[.76,.062,dark],[.69,.078,'#6c8fd4']])disc(-3.46,2.66,v,r,c,16)
   front([[-4.03,2.42],[-3.48,2.72],[-3.00,2.31],[-3.42,2.05]],.087,['#5c51a0',milk,'#d1576c',dark])
   rect(-3.41,2.76,.098,.90,.064,COOL)
 }

 // 7) RIGHT FAR SERVICE BAY: warm coral-lit freight shutter, latched totes, sink & mop rack
 {
   const {box,rect,front,rod,panel,oct,tube}=local(-28.68,24.15,-PI/2)
   for(const s of [-1,1]){
     const u=1.53*s
     rect(u,1.73,.004,3.05,3.34,[iron,dark,'#bd6f55','#ffa45c'])
     panel(oct(u,2.95,2.98,.79,.037),.76,.72,'#514666',.075)
     for(let i=0;i<7;i++){
       const a0=u-1.43+.39*i
       front([[a0,2.69],[a0+.23,2.69],[a0+.49,3.20],[a0+.26,3.20]],.772,gold)
     }
     rect(u,2.465,.71,1.52,.10,milk)
   }
   for(const u of [-3,0,3])box(u,1.61,.35,.13,3.22,.82,iron)
   for(let i=0;i<3;i++){
     const h=.312+i*.69
     box(-1.55,h,.42,2.36,.092,.72,iron)
     for(const u of [-2.09,-.96]){
       box(u,h+.31,.435,.90,.485,.615,i%2?'#ef4a7a':'#f05d48')
       box(u,h+.555,.44,.95,.108,.655,gold)
       rect(u,h+.365,.756,.32,.084,dark)
       rect(u,h+.365,.762,.20,.042,CREAM)
     }
   }
   box(1.21,.885,.41,1.66,.31,.71,STEEL)
   tube([[.94,1.04,.39],[.94,1.65,.39],[1.10,1.81,.39],[1.41,1.81,.39],[1.56,1.65,.39],[1.56,1.39,.39]],.036,STEEL)
   rod([1.56,1.49,.39],[1.56,1.38,.39],.06,gold,6)
   for(const u of [.51,1.92])box(u,.466,.61,.074,.845,.086,iron)
   for(const u of [2.28,2.63]){
     rod([u,.45,.42],[u,2.18,.42],.034,gold,6)
     rod([u,.20,.42],[u,.54,.42],.155,milk,7,.07)
   }
 }

 // 8) CREW DESK, APRICOT DISPATCHER, GLOWING GREENERY PLANTERS, MASCOT BENCH & ROUTE MURAL
 {
   const f=local(-38.4,35.39)
   const {panel,oct,rect,disc,box,cyl,gem}=f
   panel(oct(0,.57,2.40,.96,.10),.145,.176,'#444682',.09)
   emblem(f,-.15,.585,.158,.325)
   rect(0,1.035,.17,2.40,.08,'#ffc47c')
   for(const u of [-1.07,1.07])rect(u,.56,.17,.048,.70,hot)
   // Glowing cyan crew terminal screen on left of counter
   box(-.92,1.27,-.18,.38,.30,.08,iron)
   rect(-.92,1.27,-.135,.32,.22,'#5efff6')
   // Shift card racks, lidded crew drink & tiny matching toy tugger on counter
   for(const u of [.63,.86,1.08]){
     box(u,1.265,-.135,.19,.29,.15,CREAM)
     rect(u,1.33,-.048,.12,.035,hot)
     disc(u,1.22,-.045,.028,iron,6)
   }
   cyl(-.28,1.22,-.11,.075,.21,'#ed557c',8);cyl(-.28,1.35,-.11,.088,.05,CREAM,8)
   box(-.58,1.20,-.08,.26,.12,.18,hot);box(-.58,1.30,-.08,.25,.055,.17,gold)
   for(const u of [-.66,-.50])disc(u,1.16,.02,.045,dark,7)
   // Exuberant Apricot Alien Dispatcher waving a glowing golden paddle (peopleB)
   const d=local(-38.4,35.39,0,'peopleB')
   d.oval(.57,1.34,-.72,.30,.42,.23,cobalt,9)
   d.rod([.72,1.33,-.71],[1.07,1.58,-.48],.092,cobalt,7,.062)
   d.rod([1.07,1.52,-.48],[1.15,1.95,-.47],.026,hot,6)
   d.oval(1.14,1.87,-.48,.128,.175,.074,gold,8)
   d.disc(1.14,1.88,-.392,.092,milk,8,.132)
   head(d,.54,1.69,-.72,.256,'#ffb060',-1,2)
 }
 // Plush coral Crew Lounge bench with discarded smiling yellow mascot head + headphones
 {
   const f=local(-33.68,32.76,-.69)
   f.panel(f.oct(0,.50,2.24,.22,.05),.30,.64,'#e86f8c',.08)
   f.oval(0,.95,0,.39,.385,.35,gold,10)
   emblem(f,0,.98,.32,.295)
   for(const s of [-1,1]){
     f.oval(s*.35,.88,.06,.12,.148,.148,iron,7)
     f.disc(s*.39,.88,.14,.065,gold,6)
   }
 }
 // Warm Crew Lounge route & shape mural board tucked cleanly behind the bench & planters
 {
   const {panel,oct,rect,disc,front,rod}=local(-31.6,34.9,-.78)
   panel(oct(0,1.96,2.45,1.52,.08),.12,.10,'#5d4b7a',.07)
   rect(0,1.96,.128,2.24,1.32,'#f7f1e2')
   rect(0,2.67,.14,1.65,.09,'#ffe08e')
   // Connecting grey route lines + 6 colorful sector geometric chips (triangle, square, circle, diamond, star)
   rod([-.72,2.22,.135],[.74,2.22,.135],.018,'#9ea8be',4)
   rod([-.56,1.68,.135],[.62,1.68,.135],.018,'#9ea8be',4)
   rod([0,2.22,.135],[0,1.68,.135],.018,'#9ea8be',4)
   front([[-.88,2.04],[-.56,2.04],[-.72,2.38]],.142,red)
   rect(0,2.22,.142,.28,.28,cobalt)
   disc(.74,2.22,.142,.15,gold,10)
   front([[-.70,1.68],[-.56,1.84],[-.42,1.68],[-.56,1.52]],.142,'#46cf74')
   disc(0,1.68,.142,.14,'#a366eb',8)
   front([[.46,1.54],[.78,1.54],[.62,1.86]],.142,'#ff6699')
 }
 // Sculpted glowing alien greenery in both Crew Lounge planters (folded jade leaves + luminous peach tips!)
 for(const z of [30.3,38.1]){
   const {rod,box,leaf,gem}=local(-33.4,z)
   box(0,.52,.905,4.22,.08,.075,hot)
   box(0,.58,.915,4.10,.03,.04,'#ffd888')
   for(let i=0;i<9;i++){
     const u=-1.72+.43*i,h=1.48+.66*(1+sin(i*6.89+z)),v=.52+.12*sin(i)
     const c0=['#1d6e68','#278b6e','#195b70'][i%3],c1=['#46c486','#62e59a','#30a8ab'][i%3]
     // Faceted folded jade crystal-tree crown with luminous warm-peach tips
     rod([u,.52,v],[u,h*.72,v],.05,c0,5,.33)
     rod([u,h*.72,v],[u+.06,h,v],.33,c1,5,.08)
     rod([u+.06,h,v],[u+.08,h+.19,v],.08,'#ffbe86',5,.008)
     // Side splayed folded blades & glowing peach/lemon fruit buds
     for(const sd of [-1,1]){
       leaf([u,.68,v],[u+sd*.24,h*.62,v+.12],[u+sd*.42,h*.82,v+.16],.14,c0,c1,'#ffd294')
     }
     if(i%2===0)gem(u+.08,h+.21,v,.06,'#ffe696',1.2)
   }
 }

 // 9) JUNCTION FLOOR REFLECTIONS, BOLLARDS & CRISPLY GROUNDED SHADOWS
 //    All flush/below the existing +4 mm road paint so lanes & markings stay 100% crisp.
 {
   const {pool,floor,cyl}=local(0,0)
   const road='#393950',path='#b8c0e0',slate='#54516d'
   const paving=(x0,x1,z0,z1,y,c)=>floor([[x0,-z0],[x1,-z0],[x1,-z1],[x0,-z1]],y,c)
   for(let i=0;i<10;i++){
     const z=22+i*1.48,glow=i%3?'#4a435e':'#705468'
     paving(-44.466,-41.724,z,z+1.48,.128,[road,glow,road,road])
     paving(-41.29,-39.74,z,Math.min(36.2,z+1.463),.129,[path,light(path,.20),path,'#8999cb'])
     if(i%2)for(const u of [-43.852,-42.41])paving(u,u+.046,z+.14,z+1.31,.129,'#4a435a')
   }
   for(const [x,z,w,d] of [[-39.592,22,1.59,13.37],[-38,18.2,9.14,9.69],[-38,28.5,9.16,6.84],[-45.56,28,1.02,8.52]]){
     const y=x===-39.592||x===-45.56?.087:.082
     paving(x,x+w,z,z+d,y,'#302e46')
     for(let i=0;i<w;i+=1.52)for(let j=0;j<d;j+=1.54){
       const k=sin(i+2*j)*.5+.5
       paving(x+i,x+Math.min(w,i+1.501),z+j,z+Math.min(d,j+1.522),y+.001,[slate,mix(slate,'#826476',.52*k),mix(slate,'#686f8e',k),slate])
     }
   }
   // Paired cobalt 3-toe alien bootprints along the pedestrian walkway
   for(const z of [26.7,30.2,33.7])for(const s of [-1,1]){
     const x=-40.5+s*.26,v=-z-(s>0?.35:0)
     floor(aroundCircle(9,t=>[x+.115*cos(t),v+.154*sin(t)]),.14,cobalt)
     for(const j of [-1,0,1])floor(aroundCircle(6,t=>[x+.084*j+.037*cos(t),v-.203+.041*sin(t)]),.14,cobalt)
   }
   // Radiant cyan hero-pump bounce pool, warm Crew Desk glow pool & right shutter amber bounce
   pool(-38.05,.094,-26.68,1.85,1.42,'#1df4ec',slate,14)
   pool(-38.12,.096,-26.68,.92,.72,'#88ffff','#1df4ec',12)
   pool(-38.54,.096,-35.28,1.72,.96,'#e89262',slate,12)
   pool(-30.10,.091,-24.60,1.65,1.55,'#d47f5a',slate,12)
   // Foreground cobalt bollards with bolted flange collars, white reflective band, chamfered lemon caps & long cast shadows
   for(let i=0;i<5;i++){
     const z=24.2+i*2.4
     cyl(-41.5,.306,-z,.148,.076,'#1f3c96',8)
     cyl(-41.5,.410,-z,.095,.18,cobalt,8)
     cyl(-41.5,1.276,-z,.102,.10,gold,8,.066)
     floor([[-41.43,-z-.075],[-41.43,-z+.075],[-40.42,-z+.68],[-40.36,-z+.56]],.142,['#465688','#586192','#9ca9cf','#a2add4'])
     for(const s of [-1,1])cyl(-41.5+s*.10,.36,-z-.054,.020,.042,STEEL,5)
   }
   // Flush drain grate slots along the tugger siding
   for(let i=0;i<5;i++)paving(-45.49,-44.816,31.79+i*.101,31.838+i*.101,.099,dark)
 }

 // Flush merged vertex-color meshes: 1 opaque per group (shellB, lidB, peopleB) + 1 translucent glass each for shellB & lidB
 const material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 for(const [group,{p,c}] of buckets){
   if(ctx.P.streets&&group==='shellB')for(let i=p.length-9;i>=0;i-=9){ // nothing taller than a kerb across Spine Street at the lifts
     const x=(p[i]+p[i+3]+p[i+6])/3,lo=Math.min(p[i+1],p[i+4],p[i+7])-Y0,hi=Math.max(p[i+1],p[i+4],p[i+7])-Y0,z0=-Math.max(p[i+2],p[i+5],p[i+8]),z1=-Math.min(p[i+2],p[i+5],p[i+8])
     if(x>-48.4&&x<-38.6&&z0>38.95&&z1<40.15&&hi>.25&&lo<2.5){p.splice(i,9);c.splice(i,9)}
   }
   const geometry=new T.BufferGeometry()
   geometry.setAttribute('position',new T.Float32BufferAttribute(p,3))
   geometry.setAttribute('color',new T.Float32BufferAttribute(c,3))
   const mesh=new T.Mesh(geometry,material)
   mesh.name='Spine Street · shift change'
   grp(group).add(mesh)
 }
 const glassMat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.36,depthWrite:false,side:T.DoubleSide})
 for(const [group,{p,c}] of glassBuckets){
   const geometry=new T.BufferGeometry()
   geometry.setAttribute('position',new T.Float32BufferAttribute(p,3))
   geometry.setAttribute('color',new T.Float32BufferAttribute(c,3))
   const mesh=new T.Mesh(geometry,glassMat)
   mesh.name='Spine Street · glass'
   grp(group).add(mesh)
 }
 grp('shellB')
}

function props(){
 grp('shellB')
 const [i0,i1,j0,j1]=SOUTH_ISLAND
 // island: planters, benches that face the walking lane, a tote staging pad, a fire cabinet
 for(const [x,h] of [[-14,0],[14,1],[-1,2]]){bx(x-.8,x+.8,13.0,14.4,.24,.7,'#2b4a5c');bx(x-.88,x+.88,12.92,14.48,.62,.74,'#ffb845');bx(x-.7,x+.7,13.1,14.3,.7,.77,'#3a2c33');plant(x,Y0+.7,13.7,.65,h)}
 for(const x of [-7.5,8.5]){bench(x-1.1,x+1.1,14.6,15.2,TIDE,true)}
 // a lunch left on the island bench, with a tooth-shaped cookie
 bx(-7.2,-6.8,14.8,15.1,.3,.36,'#f2d6a2');ctx.put('spire',-7.0,Y0+.45,14.95,.09,.16,.09,'#ffffff')
 bx(-26,-20.5,13.1,13.2,.24,.27,YEL);bx(-26,-20.5,15.2,15.3,.24,.27,YEL);bx(-26,-25.9,13.1,15.3,.24,.27,YEL);bx(-20.6,-20.5,13.1,15.3,.24,.27,YEL)
 for(const [x,z,c,n] of [[-25.2,13.8,JEWEL[1],3],[-23.6,14.5,JEWEL[3],2],[-21.8,13.9,JEWEL[5],3]])for(let j=0;j<n;j++){bx(x-.4,x+.4,z-.3,z+.3,.24+j*.3,.52+j*.3,c);bx(x-.42,x+.42,z-.32,z+.32,.5+j*.3,.55+j*.3,mix(c,'#000',.3))}
 bx(17.4,18.6,15.3,15.9,.24,1.5,'#c9302c');bx(17.6,18.4,15.2,15.3,.9,1.3,'#ffffff');ctx.put('post',18.6,Y0+.9,15.8,.07,.5,.07,'#c9302c')
 for(const sx of [-1,1])mirror(sx*31.0,14.2)
 // pendant globes over the island, in the ceiling group
 grp('lidB')
 for(let x=-30;x<=30;x+=6){ctx.beam([x,Y0+3.95,14.2],[x,Y0+3.1,14.2],.012,'#444');ctx.put('seed',x,Y0+3.0,14.2,.2,.2,.2,WARM,0,0,0,true)}
 grp('shellB')
 // north lounge row: benches, planters and a water cooler between the lift islands
 for(const x of [-28,-2,6,21,31])bench(x-1.1,x+1.1,47.3,47.9,WORKS,false)
 for(const [x,h] of ctx.P.streets?[[-6,2],[13.6,0]]:[[-22,1],[-6,2],[13,0],[27,1]]){bx(x-.6,x+.6,48.2,49.0,0,.55,'#2b4a5c');bx(x-.67,x+.67,48.13,49.07,.48,.59,'#ffb845');bx(x-.52,x+.52,48.28,48.92,.55,.62,'#3a2c33');plant(x,Y0+.55,48.6,.6,h)}
 // plaza: sector compass rose and sign tree at the heart of the Underway
 const [cx,cz]=[-31.2,35.3]
 ctx.put('post',cx,Y0+L0+.01,cz,2.2,.02,2.2,'#2a3350');ctx.put('post',cx,Y0+L0+.03,cz,2.05,.02,2.05,CREAM)
 SECS.forEach((s2,i)=>{
   const a=i*PI/3
   ctx.put('box',cx+1.1*cos(a),Y0+L0+.05,cz+1.1*sin(a),1.9,.02,.5,s2.c,0,-a,0)
   ctx.put('post',cx+1.95*cos(a),Y0+L0+.05,cz+1.95*sin(a),.2,.06,.2,s2.c)
 })
 ctx.put('post',cx,Y0+L0+.07,cz,.45,.03,.45,'#ff5a4d')
 if(!ctx.P.streets){ // the signpost is in park/crew-rooms.mjs
 ctx.beam([cx,Y0,cz],[cx,Y0+3.0,cz],.07,'#2c3446')
 SECS.forEach((s2,i)=>{
   const a=i*PI/3-PI/2+.3,fr=F(cx+.2*cos(a),cz+.2*sin(a),['E','N','W','S','E','N'][i]) // arms point roughly outward
   plate(fr,s2.name,0,2.3+.28*(i%3),.02,1.3,.28,s2.c,mix(s2.c,'#fff',.97),null,true)
   plate(fr,String(s2.n),-.85,2.3+.28*(i%3),.02,.28,.28,NAVY,s2.c,s2.shape,true)
 })
 ctx.put('round',cx,Y0+3.15,cz,.2,.2,.2,'#ffd9a0',0,0,0,true)
 }
 // west utilidor: laundry, maintenance and the depot
 const lf=F(-66.8,31,'S')
 if(!ctx.P.streets){
 for(let i=0;i<4;i++)lf.b(-1.6+i*.8,.3,.9+.4*(i%2),.55,.4,.45,mix(JEWEL[i],'#ffffff',.2))
 lf.cyl(-1.6,.55,.9,.2,.1,'#f4efe0')
 // costume drying line: sleeves and capes pinned out
 for(let i=0;i<6;i++){lf.b(-2.2+i*.75,2.6,.35,.5,.9+.2*(i%3),.04,JEWEL[(i*2)%7]);lf.b(-2.2+i*.75,3.1,.35,.5,.04,.05,STEEL)}
 ctx.beam([-69.6,Y0+3.15,31.3],[-64,Y0+3.15,31.3],.015,'#555')
 }
 const mf=F(-53.7,31,'S')
 if(!ctx.P.streets){
 for(let i=0;i<5;i++){mf.k('post',-3+i*.5+.0,.3+(i%2)*.0,.2,.3,.1,.3,INK);mf.wheel(-3+i*.5,.45,.7,.22,.1,'#2a2f3d')}
 mf.b(2.9,1.2,.2,.9,.1,.5,'#f2c230');mf.b(2.9,.6,.2,.08,1.2,.08,STEEL)
 }
 const df=F(-62.7,24,'N')
 plate(df,'Tugger depot',0,3.3,-.3,4.0,.42,'#232038',WARM,null,true)
 // Each occupied bay has a lead from its post to the socket between the headlights.
 const parked=new Map([['-69.4,18','#ffcc33'],['-64.8,20.8','#39c6cb']])
 for(const [x0,x1,z0,z1] of rects('park')){
   const body=parked.get([x0,z0].join(','))
   if(!body)continue
   const x=(x0+x1)/2,z=(z0+z1)/2
   tugger(x,z,'E',0,body)
   const nose=F(x+.78,z,'E'),post=F(x1-.35,z1-.225,'W')
   nose.d(0,.6,.025,.115,.06,INK)
   nose.d(0,.6,.095,.075,.1,YEL)
   post.d(0,.79,.035,.095,.08,STEEL)
   const lead=[[x+.92,.6,z],[x+1.08,.54,z],[x+1.34,.32,z+.22],[x1-.56,.69,z1-.225],[x1-.42,.79,z1-.225]]
   ctx.tube(lead.map(([px,h,pz])=>[px,Y0+h,pz]),.038,'#39c6cb',false,true)
 }
 // Parked vehicles tucked cleanly inside dedicated recessed charging bays (full turning room beside them)
 shiftChange()
 tugger(-39.52,38.68,'W',0,'#39c6cb',9)
 {
   const tail=F(-38.70,38.68,'E'),post=F(-38.40,39.08,'S')
   tail.d(0,.56,.02,.10,.06,INK);tail.d(0,.56,.075,.065,.08,YEL);post.d(0,.79,.02,.09,.07,STEEL)
   const lead=[[-38.64,.56,38.68],[-38.52,.44,38.84],[-38.44,.60,38.98],[-38.40,.79,39.08]]
   ctx.tube(lead.map(([px,h,pz])=>[px,Y0+h,pz]),.035,'#39c6cb',false,true)
 }
 // active trains on the straightaways, pulled clear of every turning junction and niche opening
 tugger(-10.2,9.9,'E',2,'#ffcc33',0);tugger(18,11.2,'W',4,'#39c6cb',1)
 tugger(-22,52.6,'E',3,'#ffcc33',2);tugger(26,54.0,'W',3,'#ff8063',3)
 tugger(-60,25.0,'E',2,'#ffcc33',4);tugger(-56.2,26.15,'W',2,'#39c6cb',5)
 tugger(-46.4,45.0,'S',2,'#ffcc33',7)
 tugger(12.85,62.5,'N',2,'#ad73db',8)
 // mirror domes at blind corners (tucked clear of active tugger turning sweeps)
 for(const [x,z] of [[-37.7,18.15],[-31.8,47.2],[8.2,57.2],[13.8,57.2],[-38.2,40.6],[-47.78,42.4],[-48.0,23.4]])mirror(x,z)
}
// ---- Night: LED lines on kerbs, island and walls, so the lanes read in the dark (guide §12) -------------------------
function night(){
 grp('nightB')
 for(const [x0,x1,z0,z1] of CURBS){
   const S=sec((x0+x1)/2,(z0+z1)/2),long=(x1-x0)>(z1-z0)
   long?bx(x0,x1,(z0+z1)/2-.03,(z0+z1)/2+.03,.28,.3,S.c,true):bx((x0+x1)/2-.03,(x0+x1)/2+.03,z0,z1,.28,.3,S.c,true)
 }
 const [i0,i1,j0,j1]=SOUTH_ISLAND
 bx(i0,i1,j0-.06,j0,0,.06,'#8fe8ff',true);bx(i0,i1,j1,j1+.06,0,.06,'#8fe8ff',true)
 for(const [n,fx,s,e] of EDGES){
   const ax=n==='S'||n==='N',sg=n==='S'||n==='W'?1:-1
   for(const [a,b,S] of runs(n,fx,s,e)){
     const p0=fx+sg*.2,p1=fx+sg*.26
     ax?bx(a,b,Math.min(p0,p1),Math.max(p0,p1),.02,.07,S.c,true):bx(Math.min(p0,p1),Math.max(p0,p1),a,b,.02,.07,S.c,true)
   }
 }
 for(const [kind,x,z,face,w] of PORTALS){const fr=F(x,z,face);
   // on the present plan a pale painted landing with one thin line of light; the old lit plate outshone the whole street at night
   if(ctx.P.streets){fr.b(0,L0+.03,.75,w+.5,.02,.9,'#cdb98a');fr.b(0,L0+.032,1.17,w+.4,.02,.05,'#ffe2a6',true)}else fr.b(0,L0+.03,.75,w+.5,.02,.9,'#fff1c0',true)}
 for(const [cx,cz] of [[-31.2,35.3]])ctx.put('post',cx,Y0+L0+.09,cz,.9,.02,.9,'#ffe2a6',0,0,0,true)
 ctx.put('post',-38.05,Y0+.10,26.68,1.35,.018,1.35,'#48fff6',0,0,0,true)
 ctx.put('post',-38.54,Y0+.10,35.28,1.15,.018,1.15,'#ffcf86',0,0,0,true)
}
// The three ground layers in site() are 520 and 300 m boxes that run straight through the Underway at 2.2 to 4 m above its
// floor, so every ceiling would read as soil. After the batches are built, split each layer around the Underway footprint.
// (A proper fix belongs in model.mjs site(); the Station slab at y 0 covers this whole hole from above.)
function carve(){
 const site=ctx.groups.Site
 if(!site)return
 const M=new T.Matrix4(),p=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3(),C=new T.Color(),off=new T.Vector3(0,0,0)
 const big=[]
 for(const im of site.children){
   if(!im.isInstancedMesh||im.name!=='box')continue
   for(let i=0;i<im.count;i++){
     im.getMatrixAt(i,M);M.decompose(p,q,s)
     if(s.x<200||s.y>1.3||s.y<.4)continue
     im.getColorAt(i,C);big.push({im,p:p.clone(),s:s.clone(),c:C.clone()})
     M.compose(p,q,off);im.setMatrixAt(i,M)
   }
   im.instanceMatrix.needsUpdate=true
 }
 const [hx0,hx1,hz0,hz1]=[-71,41,-83,1]
 for(const {im,p:c,s:z,c:col} of big){
   const x0=c.x-z.x/2,x1=c.x+z.x/2,z0=c.z-z.z/2,z1=c.z+z.z/2,pieces=[]
   const add=(a,b,e,f)=>{if(b-a>.01&&f-e>.01)pieces.push([(a+b)/2,(e+f)/2,b-a,f-e])}
   add(x0,hx0,z0,z1);add(hx1,x1,z0,z1);add(hx0,hx1,z0,hz0);add(hx0,hx1,hz1,z1)
   const m=new T.InstancedMesh(im.geometry,im.material,pieces.length)
   pieces.forEach(([px,pz,sx,sz],i)=>{M.compose(new T.Vector3(px,c.y,pz),new T.Quaternion(),new T.Vector3(sx,z.y,sz));m.setMatrixAt(i,M);m.setColorAt(i,col)})
   m.name='box';site.add(m)
 }
}
export default function build(){
 const fin=ctx.finish
 ctx.finish=(...a)=>{fin(...a);carve()}
 walls();lanes();racks();ceilings();for(const q of NICHES)niche(q)
 for(const p of PORTALS)portal(p)
 for(const g of GATES)gate(g)
 props();night()
 for(const [x,z,face,hx,hz,big] of BOARDS)board(x,z,face,hx,hz,big)
}
