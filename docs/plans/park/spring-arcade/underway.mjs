// Back-of-house overhaul seat: underway. Called once from boh.mjs before ctx.finish().
// The Underway is our Disney "utilidor" (guide §15): a working service tunnel that is still a designed place.
// Six colour-coded sectors, each with its own wall band, floor stripe, ceiling and shape language (§9: square west
// works, round spring, pointed orchard). Tugger lane and walking lane are kerbed apart. Props tell stories (§9).
// Coordinates are x, height, north (plan metres). Groups: shellB (visible in the Underway cutaway), lidB (ceiling,
// hidden in the cutaway) and nightB (night accents only).
import * as T from 'three'
import {V,ctx,cos,sin,plant} from './model.mjs'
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
const FL=D.floors.B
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
       if(t<a+.4)continue
       if(S.shape==='round')for(const [h,r] of [[1.95,.3]])ctx.put('post',...(ax?[t,Y0+h,fx+sg*.2]:[fx+sg*.2,Y0+h,t]),r,3.9,r,mix(body,S.c,.35))
       else W(t-.3,t+.3,0,.3,0,3.9,mix(body,S.c,.3))
       W(t-.42,t+.42,0,.38,3.5,3.9,S.c)
       if(S.shape==='pointed')ctx.put('tri',...(ax?[t,Y0+3.9+.0,fx+sg*.2]:[fx+sg*.2,Y0+3.9,t]),.8,.2,.3,deep,0,ax?0:PI/2)
     }
   }
 }
}
// ---- Floors: tugger lane, walking lane, kerbs, bollards, sector stripes and thresholds ---------------------------
const CURBS=[[-35.5,35.5,54.8,55.2],[-35.5,35.5,51.45,51.8],[-70,-48.7,27.05,27.75],[-41.6,-41.4,16.4,35.8],[-44.95,-44.78,41.0,51.4]]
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
 ['stair',-37.75,52,'N',3.1,'Stair ST-NW'],['stair',37.75,52,'N',3.1,'Stair ST-NE'],['stair',10.25,71,'S',3.0,'Stair ST-N2'],
 ['lift',-46.4,16.5,'S',2.5,'Lift WL-W'],['lift',-42.25,40.3,'S',2.9,'Lift OPS0'],['lift',-44.15,47.2,'W',2.9,'Lift OPS1'],
 ['lift',-36.6,13,'S',2.4,'Lift DW-SW'],['lift',-33.4,13,'S',2.7,'Lift FL-SW'],['lift',33.4,12,'S',2.7,'Lift FL-SE'],
 ['lift',-12.1,48,'S',2.7,'Lift FL-NW'],['lift',18.1,48,'S',2.7,'Lift FL-NE'],['lift',10.1,63,'S',2.7,'Lift FL-N'],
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
const MAPR=D.floors.B.slice().sort((a,b)=>b[2]*b[3]-a[2]*a[3])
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

// Spine Street at the plaza. All the enamel, painted illumination and glass share
// vertex colours. Keep the roof and staff in their own switchable deck groups.
function shiftChange(){
 const buckets=new Map(),colors=new Map()
 const dark='#18162c',iron='#353552',blue='#2450bd',gold='#ffc236',hot='#ff681f',red='#eb3340',aqua='#32fff4',milk='#fffad5'
 const shade=(c,t)=>mix(c,'#161331',t),light=(c,t)=>mix(c,'#fff6de',t)
 const tau=2*PI,ring=(n,fn)=>Array.from({length:n},(_,i)=>fn(i*tau/n,i))
 function local(x,z,a=0,group='shellB',base=0){
   grp(group)
   if(!buckets.has(group))buckets.set(group,{p:[],c:[]})
   const {p,c}=buckets.get(group),co=cos(a),si=sin(a)
   function point([u,h,v],color){
     p.push(x+co*u+si*v,Y0+h+base,-z-si*u+co*v)
     if(!colors.has(color))colors.set(color,new T.Color(color))
     const rgb=colors.get(color);c.push(rgb.r,rgb.g,rgb.b)
   }
   function face(q,col){
     const add=i=>point(q[i],Array.isArray(col)?col[i]:col)
     for(let i=1;i<q.length-1;i++){add(0);add(i);add(i+1)}
   }
   const front=(pts,v,col)=>face(pts.map(([u,h])=>[u,h,v]),col)
   const floor=(pts,h,col)=>face(pts.map(([u,v])=>[u,h,v]),col)
   const join=(A,B,col)=>{
     for(let i=0;i<A.length;i++){
       const j=(i+1)%A.length
       face([A[i],A[j],B[j],B[i]],typeof col==='function'?col(i):col)
     }
   }
   // Loft convex panels with a dark return and a bevel tapering to the front.
   function panel(q,v,d,col,b=0){
     const mid=k=>q.reduce((t,r)=>t+r[k],0)/q.length
     const u=mid(0),h=mid(1),back=q.map(([x,y])=>[x,y,v-d]),rim=q.map(([x,y])=>[x,y,v-b*.25])
     face(back,shade(col,.38))
     join(back,rim,i=>shade(col,.28+.15*sin(i*2)))
     const edge=q.map(([x,y])=>[x+(u-x)*b,y+(h-y)*b,v])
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
   const disc=(u,h,v,r,col,n=12,ry=r)=>front(ring(n,t=>[u+cos(t)*r,h+sin(t)*ry]),v,col)
   function rod(A,B,r,col,n=6,R=r,cap=true){
     const axis=new T.Vector3(...B).sub(new T.Vector3(...A)).normalize()
     const U=new T.Vector3(0,Math.abs(axis.y)>.95?0:1,Math.abs(axis.y)>.95?1:0).cross(axis).normalize()
     const W=axis.clone().cross(U)
     const loop=(O,l)=>ring(n,t=>O.map((s,i)=>s+l*(U.getComponent(i)*sin(t)+W.getComponent(i)*cos(t))))
     const P=loop(A,r),Q=loop(B,R)
     join(P,Q,i=>{
       const k=cos(tau*(i+.5)/n-.55),br=k>.72?light(col,.34):shade(col,.19-.18*k)
       return [shade(br,.15),shade(br,.15),br,br]
     })
     if(cap){face(P,shade(col,.2));face(Q,light(col,.12))}
   }
   const tube=(pts,r,col,n=6)=>{for(let i=1;i<pts.length;i++)rod(pts[i-1],pts[i],r,col,n)}
   const cyl=(u,h,v,r,H,col,n=8,R=r)=>rod([u,h-H/2,v],[u,h+H/2,v],r,col,n,R)
   function oval(u,h,v,w,H,d,col,n=7){
     const row=(y,s)=>ring(n,t=>[u+w*cos(t)*s,h+H*y,v+d*sin(t)*s])
     const a=row(-.51,.78),b=row(.27,1),e=row(.81,.61)
     join(a,b,i=>[shade(col,.56),shade(col,.56),shade(col,.12),col])
     join(b,e,i=>[shade(col,.15),col,light(col,.36),light(col,.22)])
     for(let i=0;i<n;i++){
       face([a[i],a[(i+1)%n],[u,h-H,v]],shade(col,.56))
       face([e[i],e[(i+1)%n],[u,h+H,v]],light(col,.32))
     }
   }
   function pool(u,h,v,w,d,col,edge,n=12){
     const q=ring(n,t=>[u+w*cos(t),h,v+d*sin(t)])
     for(let i=0;i<n;i++)face([[u,h,v],q[i],q[(i+1)%n]],[col,edge,edge])
   }
   return {face,front,floor,panel,oct,box,rect,disc,rod,tube,cyl,oval,pool}
 }
 // Cutaway on the west end of the lagoon plant's existing north return.
 {
   const {panel,oct,rect,disc,rod,tube,front,cyl,face}=local(-37.68,27.23,-.93)
   panel(oct(0,1.94,2.53,3.61,.28),.11,.55,iron,.06)
   panel(oct(0,.46,2.68,.81,.12),.61,.87,'#39448d',.1)
   panel(oct(-.31,.22,2.21,.41,.11),.77,1.1,'#247395',.16)
   rect(-.31,.36,.783,1.81,.034,aqua)
   panel(oct(-.34,1.84,1.89,2.34,.38),.58,.65,hot,.08)
   panel(oct(-.34,1.85,1.72,2.19,.33),.615,.07,dark,.07)
   panel(oct(-.34,1.85,1.60,2.1,.34),.67,.07,gold,.08)
   const glass=oct(-.34,1.85,1.37,1.92,.30)
   front(glass,.678,['#39eff1','#2fead5','#0d838d','#006698','#0a4380','#159eae','#08416e','#0d698d'])
   // Blades, countershaded faces on the twisted water ribbon and a folded skiff.
   for(let i=0;i<6;i++){
     const a=i*PI/3
     const pt=(t,r)=>[-.34+r*cos(t),1.35+r*sin(t)]
     front([pt(a,.055),pt(a+.3,.41),pt(a+.69,.44),pt(a+.85,.24)],.691,['#d77419','#ffe857',milk,gold])
   }
   disc(-.34,1.35,.70,.13,'#dd6b27');disc(-.34,1.35,.705,.083,milk,8)
   let last
   for(let i=0;i<=23;i++){
     const t=i/23,h=.94+t*1.82,a=t*8.4-.74,u=-.35+.445*sin(a)
     const row=[-.09,-.048,-.019,.09].map(dx=>[u+dx,h,.715+.018*cos(a)])
     if(last)for(let j=0;j<3;j++){
       const col=['#0dc9de','#fbffff',aqua][j],edge=['#4cfeff','#beffff','#17c3bc'][j]
       face([last[j],last[j+1],row[j+1],row[j]],[col,edge,edge,col])
     }
     last=row
   }
   front([[-.49,1.97],[.07,1.94],[-.02,1.84],[-.39,1.86]],.75,['#ff90e4','#fff6ee','#951c85','#f4238a'])
   front([[-.17,2],[-.17,2.38],[-.44,2.01]],.751,['#ff38a6','#ffe5fc','#ff289f'])
   front([[-.13,2.31],[-.12,2],[.05,1.99]],.752,'#ff79de')
   for(let i=0;i<16;i++){
     const u=-.34+.55*sin(i*13.77),h=1.17+1.38*(i%9)/9,r=.018+.032*(i%3)/2
     disc(u,h,.74,r,'#92ffff',6);disc(u+.007,h-.008,.742,r*.63,'#169ca8',6)
   }
   for(const u of [-.97,.284])rect(u,1.85,.757,.016,1.27,'#adffff')
   for(const [u,h] of oct(-.34,1.85,1.51,2.005,.33))disc(u,h,.69,.041,STEEL,6)
   panel([[-1.28,2.82],[-1.26,3.13],[-.65,3.63],[.2,3.63],[.58,3.26],[1.18,3.08],[1.25,2.8]],.54,.77,hot,.13)
   for(const [h,r,H,c] of [[3.65,.49,.18,dark],[3.79,.42,.2,hot],[3.91,.51,.12,iron]])cyl(-.29,h,.07,r,H,c,10)
   for(const [u,h,r,s] of [[.79,2.48,.353,1],[1.075,1.99,.246,-1]]){
     rod([u,h,.1],[u,h,.46],r,dark,12)
     disc(u,h,.465,r*.93,gold);disc(u,h,.47,r*.81,'#ffeec3')
     for(let i=0;i<7;i++){
       const a=(i-3)*.59
       disc(u+.687*r*sin(a),h+.687*r*cos(a),.475,r*.052,iron,4)
     }
     front([[u-.035,h+s*.032],[u+.035,h-s*.029],[u+s*r*.485,h+r*.48]],.48,dark)
     disc(u,h,.49,r*.115,dark,7)
   }
   panel(oct(.75,1.63,.65,.34,.067),.43,.36,gold,.14)
   for(let i=0;i<3;i++)rect(.75,1.54+i*.087,.44,.4+.04*i,.054,dark)
   rod([.93,1.05,.11],[.93,1.05,.6],.145,gold)
   const wheel=ring(14,t=>[.93+.402*cos(t),1.05+.402*sin(t),.63])
   tube([...wheel,wheel[0]],.058,red,5)
   for(let i=0;i<5;i++)rod([.93,1.05,.63],[.93+.4*cos(i*tau/5),1.05+.4*sin(i*tau/5),.63],.039,red,5)
   disc(.93,1.05,.693,.095,red,8);disc(.93,1.05,.697,.051,STEEL,6)
   tube([[.76,.57,.56],[.76,.57,.84],[.86,.44,.92],[.86,.18,.92]],.105,'#18cdd5',8)
   cyl(.86,.18,.92,.17,.2,iron);cyl(.86,.29,.92,.15,.058,gold)
   rect(-.34,.56,.622,.338,.318,COOL);rect(-.34,.56,.626,.252,.252,blue)
   for(const u of [-1.15,-.72,.12,.47])disc(u,.53,.625,.054,STEEL,6)
 }

 // Main, sight sections and service lines. Keep the Spine and plaza headers clear.
 {
   const {rod,tube,box,front,disc,rect,face}=local(0,0,0,'lidB')
   const main=(x0,x1,h,z,r,c)=>{
     rod([x0,h,-z],[x1,h,-z],r,c,10)
     for(const x of [x0+.035,x1-.035]){
       rod([x-.055,h,-z],[x+.055,h,-z],r*1.17,iron,10)
       rod([x-.032,h,-z],[x+.032,h,-z],r*1.22,gold,10)
     }
     if(c===blue)return
     const v=-z+r*1.004
     rect((x0+x1)/2,h+.026,v,x1-x0-.2,.028,aqua)
     for(let i=0;i<7;i++){
       const u=x0+.24+(x1-x0-.48)*i/6
       disc(u,h+r*.55*sin(i*1.7),v,.028+i%3*.013,'#d3ffff',6)
     }
     const m=(x0+x1)/2
     front([[m-.07,h+.093],[m+.084,h],[m-.07,h-.093]],v+.007,milk)
   }
   for(const [x0,x1,c] of [[-48,-45.9,blue],[-45.9,-44.38,'#11bec8'],[-44.38,-41.1,blue],[-41.1,-39.5,'#12adbf'],[-39.5,-38,blue]])main(x0,x1,3.66,25.64,.25,c)
   tube([[-38,3.66,-25.64],[-37.72,3.66,-25.94],[-37.72,3.66,-27.43]],.25,blue,9)
   tube([[-37.73,3.62,-27.44],[-37.73,3.62,-24.7],[-38.24,3.62,-24.18],[-38.24,3.62,-18.42]],.275,blue,9)
   for(const z of [19,21,22.7,24.84,26.46]){
     rod([z<24?-38.24:-37.73,3.62,-z-.07],[z<24?-38.24:-37.73,3.62,-z+.07],.31,gold,10)
   }
   for(const [z,h,r,c] of [[24.62,3.82,.125,hot],[24.26,3.78,.092,'#ed5230'],[24.01,3.65,.058,gold],[30.36,3.45,.083,hot],[30.63,3.46,.055,gold],[35.5,3.53,.13,blue]]){
     rod([-48,h,-z],[-37.65,h,-z],r,c,7)
     rod([-37.65,h,-z],[-37.65,4,-z],r,c,7)
     for(let x=-47;x<-38;x+=2.85)rod([x,h,-z],[x+.105,h,-z],r*1.32,iron,6)
   }
   for(const x of [-46.52,-43.68,-40.74,-39.33]){
     box(x,3.965,-31.1,.115,.135,16.2,iron)
     for(const z of [24.4,25.65,30.5,35.5])box(x,3.76,-z,.078,.51,.089,iron)
   }
   for(const x of [-36.1,-35.48,-35.14,-33.88,-32.1]){
     const c=x===-36.1?hot:x===-35.48?gold:x===-32.1?blue:'#be5238'
     rod([x,3.37,-27.76],[x,3.37,-18.3],.105,c,7)
     for(const z of [20.3,23.6,26.68])rod([x,3.37,-z-.08],[x,3.37,-z+.08],.14,iron,7)
   }
   for(const [i,[x,z,h]] of [[-44.1,26.52,3.76],[-40.36,25,3.48],[-46.31,30.5,3.2],[-43,32.7,3.43],[-41,36.3,3.57],[-46.5,38.6,3.44],[-34.48,24,3.16],[-31.4,21,3.12],[-37.3,21.9,3.32]].entries()){
     box(x,h,-z,1.19,.15,.48,iron)
     box(x,(h+4)/2,-z,.16,4-h,.16,dark)
     for(const s of [-1,1])face([[x-.515,h-.08,-z+s*.027],[x+.515,h-.08,-z+s*.027],[x+.515,h-.08,-z+s*.176],[x-.515,h-.08,-z+s*.176]],i%5===1?'#d7ffff':'#ffdc89')
   }
   // Layered amber arcs under the existing saucer.
   const ringAt=(r,t,y)=>[-33.5+r*cos(t),y,-34+r*.64*sin(t)]
   for(let i=0;i<30;i++){
     const a=tau*i/30,b=a+tau/30
     face([ringAt(8.59,a,3.22),ringAt(8.59,b,3.22),ringAt(8.59,b,3.31),ringAt(8.59,a,3.31)],i%3?'#955c98':'#ffcaed')
     if(i%2)face([ringAt(8.2,a,3.19),ringAt(8.2,b,3.19),ringAt(7.71,b,3.19),ringAt(7.71,a,3.19)],'#ffce85')
   }
 }
 // A finned crew. The lead wears a headset, the floorkeeper has a coral crest.
 function head(f,x,h,v,r,c,dir,kind){
   const {oval,disc,rod}=f
   oval(x,h,v,r,r*.85,r*.88,c,9)
   for(let i=0;i<(kind===2?5:3);i++){
     const a=.04+i*.4,dx=dir*r*cos(a),dy=r*sin(a)
     const A=[x-dx*.48,h+dy*.56,v],B=[x-1.48*dx,h+dy*1.31,v],C=[x-1.99*dx,h+dy*1.56-.065,v]
     rod(A,B,r*.34,c,5,r*.24);rod(B,C,r*.24,kind===1?'#ff5d70':kind===2?hot:c,5,.005)
   }
   for(const s of [-1,1]){
     const u=x+r*(s*.4+dir*.24),d=v+r*(s===dir?.73:.897)
     oval(u,h+.02,d,.215*r,.32*r,.102*r,dark,6)
     disc(u-.013,h+.037,d+.102*r,.062*r,COOL,5)
   }
   if(kind===0){
     disc(x-dir*r*.8,h-.022,v+.14,.089,iron);disc(x-dir*r*.8,h-.022,v+.15,.056,gold)
     rod([x-dir*r*.8,h-.022,v+.153],[x,h-.11,v+.26],.014,dark,5)
   }
 }
 // The dispatched tug and two individually latched trailers fit the original 1.8 x 5.6 m bay.
 {
   const x=-46.23,z=32.99
   const {box,panel,oct,rod,disc,cyl,front,pool}=local(x,z)
   pool(0,.13,0,.71,1.09,'#0d0d25','#36394c')
   const wheels=(h,v,r)=>{for(const s of [-1,1]){
     rod([s*.345,h,v],[s*.54,h,v],r,dark,10)
     rod([s*.54,h,v],[s*.553,h,v],r*.65,STEEL,8)
     rod([s*.553,h,v],[s*.566,h,v],r*.38,iron,8)
   }}
   for(const v of [-.57,.52])wheels(.34,v,.217)
   box(0,.44,0,.94,.23,1.61,iron)
   panel(oct(0,.737,1.04,.55,.11),.88,.65,'#ff4927',.09)
   panel(oct(0,.445,1.14,.228,.041),.966,.22,iron,.06)
   for(let i=0;i<4;i++){
     const u=-.5+i*.255
     front([[u,.36],[u+.14,.36],[u+.248,.53],[u+.108,.53]],.97,gold)
   }
   for(const s of [-1,1]){
     panel(oct(.315*s,.762,.32,.235,.046),.92,.058,dark)
     front(oct(.315*s,.762,.257,.176,.039),.924,milk)
     box(.478*s,.7,-.43,.105,.34,.72,'#ff522d')
     for(const v of [-.713,.428])rod([s*.43,.54,v],[s*.43,1.97,v],.028,STEEL,5)
   }
   box(0,.79,-.34,.7,.154,.61,iron);box(0,1.065,-.666,.64,.63,.105,iron)
   rod([0,.864,.38],[0,1.24,.15],.034,dark)
   rod([-.27,1.24,.15],[.27,1.24,.15],.031,iron)
   panel([[-.611,1.91],[.611,1.91],[.611,1.98],[.417,2.16],[-.417,2.16],[-.611,1.98]],.638,1.54,gold,.075)
   cyl(0,2.175,-.14,.132,.076,dark);cyl(0,2.272,-.14,.115,.146,'#ff821d',8,.069)
   disc(0,2.267,-.037,.053,milk,6)
   for(let i=0;i<2;i++){
     const v=-1.449-i*1.144
     pool(0,.13,v,.59,.57,dark,'#37384b')
     for(const q of [-.329,.329])wheels(.265,v+q,.14)
     box(0,.423,v,.97,.145,1.015,'#6a4685')
     box(0,.406,v+.58,.095,.086,.304,STEEL)
     for(let j=0;j<=i;j++){
       const h=.704+.435*j,c=[['#1ac9b8'],['#eb357c','#ff774b']][i][j]
       box(0,h,v,.833,.377,.936,c);box(0,h+.187,v,.86,.071,.973,shade(c,.24))
       for(const s of [-1,1]){
         box(s*.446,h+.058,v,.055,.044,.41,STEEL)
         box(s*.449,h,v+.28,.05,.411,.073,gold)
         box(s*.425,h-.046,v-.291,.03,.198,.19,CREAM)
         box(s*.444,h-.046,v-.291,.015,.139,.131,blue)
       }
     }
   }
   // Cable runs to a socket on the rear wagon, along the buried charge rail.
   rod([-.46,.62,-2.87],[-.95,.742,-2.96],.034,aqua)
   const f=local(x,z,0,'peopleB')
   f.oval(.067,1.17,-.333,.289,.414,.214,blue)
   f.rod([-.151,1.36,-.217],[.256,.984,-.132],.045,gold)
   for(const s of [-1,1]){
     f.rod([s*.188+.063,1.27,-.305],[s*.22,1.205,.073],.095,blue,6,.069)
     f.oval(s*.22,1.24,.144,.085,.074,.086,'#c893ff',5)
   }
   head(f,.1,1.598,-.29,.265,'#c384ff',1,0)
 }
 // SweepVolt in the plant-room recess, with its brush facing the open apron.
 {
   const x=-36.95,z=24.03,a=-1.27
   const {panel,rod,disc,rect,front,pool,tube,cyl,floor,box}=local(x,z,a,'shellB',.083)
   const H=.008
   floor([[-1.31,-.71],[1.02,-.71],[1.02,.69],[-1.31,.69]],H,'#474663')
   for(const s of [-1,1])floor([[-1.31,s*.72],[1.05,s*.72],[1.05,s*.647],[-1.31,s*.647]],.011,gold)
   pool(-.14,.014,0,1.16,.663,'#100d22','#474663')
   for(const s of [-1,1]){
     rod([-.214,.226,s*.229],[-.214,.226,s*.405],.21,dark,10)
     rod([-.214,.226,s*.406],[-.214,.226,s*.421],.145,'#848591',10)
     rod([-.214,.226,s*.42],[-.214,.226,s*.445],.103,iron,8)
   }
   cyl(.537,.082,0,.465,.129,gold,16,.4);cyl(.537,.214,0,.42,.14,dark,14,.39)
   cyl(.537,.292,0,.334,.037,STEEL,12)
   panel([[-.421,.39],[.15,.294],[.75,.411],[.76,.62],[.62,.945],[.414,1.094],[-.23,1.167],[-.355,1.082]],.34,.68,'#646176',.105)
   tube([[-.246,1.088,.351],[-.127,.66,.351],[.69,.51,.351]],.028,gold,5)
   for(const s of [-1,1])tube([[-.25,1.06,s*.216],[-.47,1.24,s*.216],[-.65,1.24,s*.216]],.046,dark)
   rod([-.64,1.24,-.25],[-.64,1.24,.25],.045,iron)
   tube([[-.33,1,.31],[-.526,.82,.31],[-.63,.56,.31],[-.611,.35,.31],[-.428,.31,.31]],.052,dark,7)
   for(let j=0;j<4;j++)disc(-.539-.022*j,.781-.062*j,.365,.038,GRAPH,6,.014)
   // Nested SV badge, cut from silver and golden enamel.
   const sv=[[.253,.989],[.026,.989],[-.026,.951],[-.034,.857],[.128,.826],[.105,.796],[-.05,.796],[-.078,.739],[.17,.739],[.214,.781],[.22,.864],[.05,.899],[.067,.93],[.225,.93]]
   for(const [i,j] of [[0,1],[1,2],[2,3],[3,4],[4,5],[5,6]])front([sv[i],sv[j],sv[13-j],sv[13-i]],.358,COOL)
   front([[.244,.94],[.313,.94],[.348,.811],[.289,.74]],.36,gold)
   front([[.289,.74],[.377,.74],[.558,.94],[.471,.94]],.36,gold)
   rect(.678,.579,.354,.14,.062,'#fff37b')
   box(-.505,.091,0,.13,.15,.8,gold)
   const f=local(x,z,a,'peopleB',.083)
   for(const s of [-1,1]){
     const u=-.965+s*.155
     f.oval(u,.138,s*.172,.221,.139,.122,dark)
     f.rod([u-.046,.212,s*.172],[-.992,.934,s*.145],.127,'#9a4477',6,.154)
     f.cyl(u-.034,.366,s*.172,.146,.094,'#e7749e')
   }
   f.rod([-.999,.797,0],[-.762,1.401,0],.249,'#96376f',8,.226)
   f.rod([-.822,1.252,0],[-.772,1.392,0],.245,hot,7)
   for(const s of [-1,1]){
     f.rod([-.82,1.327,s*.172],[-.659,1.222,s*.23],.102,blue,6,.079)
     f.oval(-.624,1.259,s*.23,.089,.072,.074,'#80ffd6')
   }
   head(f,-.653,1.61,.017,.281,'#66e7c7',1,1)
 }

 // Transfer wall at the bend. Its security mirror and mascot face approaching traffic.
 function emblem(f,u,h,v,r){
   const {disc,front}=f
   disc(u,h,v,r,gold,16)
   disc(u,h,v+.006,r*.813,dark,16)
   for(const s of [-1,1]){
     disc(u+s*r*.306,h+r*.244,v+.011,.122*r,milk,7,.19*r)
     disc(u+s*r*.306,h+r*.241,v+.014,.058*r,dark,5,.121*r)
   }
   front([[u-.52*r,h],[u+.52*r,h],[u+.32*r,h-.4*r],[u,h-.49*r],[u-.32*r,h-.4*r]],v+.018,gold)
   for(let i=0;i<10;i++){
     const t=i*tau/10,p=(a,s)=>[u+r*s*cos(a),h+r*s*sin(a)]
     front([p(t,.949),p(t+.25,.949),p(t+.25,1.124),p(t,1.124)],v,gold)
   }
   front([[u-1.55*r,h-.977*r],[u-.64*r,h-.869*r],[u+.555*r,h-1.144*r],[u+1.251*r,h-.851*r],[u+.522*r,h-1.41*r]],v+.027,['#aaffff',aqua,'#49c0ff',aqua,'#368ad4'])
 }
 {
   const f=local(-43.5,39.59)
   const {rect,disc,front,panel,oct}=f
   for(let i=0;i<6;i++){
     const u=-3.75+i*1.5,c=i%2?'#373e81':'#313871'
     rect(u,1.971,.011,1.486,3.51,[dark,iron,c,'#232557'])
     if(i%2)front([[u-.39,3.526],[u+.394,3.526],[u+1.053,.976],[u-1,.976]],.017,['#96536a','#744567',iron,c])
     rect(u,3.59,.052,.79,.078,WARM)
     rect(u,.47,.048,1.5,.159,gold)
   }
   emblem(f,-1.1,1.897,.082,.893)
   for(let i=0;i<3;i++){
     const u=.321+i*.573
     for(const s of [-1,1])front([[u,1.743],[u-.422,1.743+s*.58],[u-.063,1.743+s*.58],[u+.374,1.743]],.075,gold)
   }
   panel(oct(3.345,1.298,1.478,2.484,.122),.061,.054,blue,.096)
   rect(3.845,1.266,.081,.112,.335,gold)
   for(let i=0;i<4;i++)rect(3.32,2.89+i*.115,.064,1.065,.079,dark)
   for(const [r,v,c] of [[.841,.051,hot],[.751,.06,dark],[.681,.077,'#6f8cce']])disc(-3.464,2.662,v,r,c,16)
   front([[-4.03,2.421],[-3.485,2.715],[-3.001,2.314],[-3.42,2.053]],.086,['#5c51a0',milk,'#c15269',dark])
   rect(-3.415,2.759,.097,.894,.061,COOL)
 }
 // Warm transfer bench and charging cupboard in the service recess.
 {
   const {box,rect,front,rod,panel,oct,tube}=local(-28.68,24.15,-PI/2)
   for(const s of [-1,1]){
     const u=1.53*s
     rect(u,1.73,.004,3.046,3.33,[iron,dark,'#a76355','#ff9852'])
     panel(oct(u,2.946,2.972,.783,.037),.755,.715,'#514666',.075)
     for(let i=0;i<7;i++){
       const a=u-1.428+.391*i
       front([[a,2.69],[a+.231,2.69],[a+.493,3.201],[a+.262,3.201]],.769,gold)
     }
     rect(u,2.465,.707,1.464,.095,milk)
   }
   for(const u of [-3,0,3])box(u,1.612,.35,.125,3.21,.811,iron)
   for(let i=0;i<3;i++){
     const h=.312+i*.689
     box(-1.55,h,.416,2.34,.092,.72,iron)
     for(const u of [-2.09,-.96]){
       box(u,h+.307,.435,.893,.484,.613,i%2?'#ea4872':'#e85644')
       box(u,h+.552,.439,.945,.107,.653,gold)
       rect(u,h+.365,.754,.31,.082,dark)
     }
   }
   box(1.21,.885,.411,1.64,.31,.702,STEEL)
   tube([[.94,1.042,.389],[.94,1.645,.389],[1.097,1.808,.389],[1.413,1.808,.389],[1.561,1.646,.389],[1.561,1.385,.389]],.035,STEEL)
   rod([1.561,1.49,.389],[1.561,1.383,.389],.058,gold)
   for(const u of [.51,1.92])box(u,.466,.61,.072,.842,.084,iron)
   for(const u of [2.28,2.631]){
     rod([u,.45,.418],[u,2.17,.418],.034,gold)
     rod([u,.198,.418],[u,.541,.418],.153,milk,7,.069)
   }
 }
 // Crew desk and bench, retaining the plan's terminal, sign and planting.
 {
   const f=local(-38.4,35.39)
   const {panel,oct,rect,disc,box,cyl}=f
   panel(oct(0,.568,2.387,.951,.102),.143,.174,'#49467a',.088)
   emblem(f,-.15,.583,.155,.32)
   rect(0,1.033,.167,2.38,.075,'#ffbd77')
   for(const u of [-1.068,1.068])rect(u,.56,.167,.046,.689,hot)
   for(const u of [.634,.861,1.084]){
     box(u,1.265,-.135,.189,.29,.151,CREAM)
     rect(u,1.327,-.048,.117,.033,hot)
     disc(u,1.216,-.045,.027,iron,6)
   }
   cyl(-.312,1.224,-.109,.075,.209,'#ed557c');cyl(-.312,1.346,-.109,.087,.049,CREAM)
   box(-.824,1.214,-.131,.278,.131,.189,hot)
   box(-.824,1.323,-.131,.269,.059,.18,gold)
   for(const u of [-.909,-.735])disc(u,1.177,-.021,.049,dark,7)
   const d=local(-38.4,35.39,0,'peopleB')
   d.oval(.573,1.34,-.726,.297,.413,.228,blue)
   d.rod([.72,1.33,-.71],[1.068,1.575,-.482],.092,blue,7,.061)
   d.rod([1.068,1.522,-.482],[1.151,1.94,-.473],.024,hot)
   d.oval(1.14,1.86,-.482,.118,.164,.07,gold)
   d.disc(1.14,1.87,-.397,.083,milk,8,.121)
   head(d,.542,1.689,-.726,.251,'#ffb060',-1,2)
 }
 {
   const f=local(-33.676,32.76,-.69)
   f.oval(0,.948,0,.38,.377,.344,gold)
   emblem(f,0,.977,.316,.293)
   for(const s of [-1,1])f.oval(s*.343,.878,.059,.117,.142,.142,iron)
 }
 for(const z of [30.3,38.1]){
   const {rod,box}=local(-33.4,z)
   box(0,.524,.905,4.2,.074,.068,hot)
   for(let i=0;i<9;i++){
     const u=-1.71+.427*i,h=1.538+.616*(1+sin(i*6.889+z)),v=.532+.116*sin(i)
     const c=['#49a97a','#57df96','#258691'][i%3]
     rod([u,.523,v],[u,h*.733,v],.044,c,5,.311)
     rod([u,h*.733,v],[u+.068,h,v],.311,c,5,.077)
     rod([u+.068,h,v],[u+.083,h+.166,v],.077,'#ffb684',5,.006)
   }
 }
 // Adjacent surfaces meet below the existing four-millimetre road paint.
 {
   const {pool,floor,cyl}=local(0,0)
   const road='#393950',path='#b5bddc',slate='#54516d'
   const paving=(x0,x1,z0,z1,y,c)=>floor([[x0,-z0],[x1,-z0],[x1,-z1],[x0,-z1]],y,c)
   for(let i=0;i<10;i++){
     const z=22+i*1.48,glow=i%3?'#4a435e':'#695165'
     paving(-44.466,-41.724,z,z+1.48,.128,[road,glow,road,road])
     paving(-41.29,-39.74,z,Math.min(36.2,z+1.463),.129,[path,light(path,.19),path,'#8b9bc9'])
     if(i%2)for(const u of [-43.852,-42.41])paving(u,u+.046,z+.14,z+1.31,.129,'#4a435a')
   }
   for(const [x,z,w,d] of [[-39.592,22,1.59,13.37],[-38,18.2,9.14,9.69],[-38,28.5,9.16,6.84],[-45.56,28,1.02,8.52]]){
     const y=x===-39.592||x===-45.56?.087:.082
     paving(x,x+w,z,z+d,y,'#302e46')
     for(let i=0;i<w;i+=1.52)for(let j=0;j<d;j+=1.54){
       const k=sin(i+2*j)*.5+.5
       paving(x+i,x+Math.min(w,i+1.501),z+j,z+Math.min(d,j+1.522),y+.001,[slate,mix(slate,'#806374',.51*k),mix(slate,'#676d8a',k),slate])
     }
   }
   for(const z of [26.7,33.7])for(const s of [-1,1]){
     const x=-40.5+s*.26,v=-z-(s>0?.35:0)
     floor(ring(9,t=>[x+.115*cos(t),v+.154*sin(t)]),.14,blue)
     for(const j of [-1,0,1])floor(ring(6,t=>[x+.084*j+.037*cos(t),v-.203+.041*sin(t)]),.14,blue)
   }
   pool(-38.14,.093,-26.677,1.44,1.15,'#15c9cb',slate)
   pool(-38.543,.096,-35.278,1.53,.843,'#db845e',slate)
   for(let i=0;i<5;i++){
     const z=24.2+i*2.4
     cyl(-41.5,.304,-z,.144,.071,'#213e93')
     cyl(-41.5,.405,-z,.093,.175,blue)
     cyl(-41.5,1.273,-z,.098,.096,gold,8,.064)
     floor([[-41.43,-z-.073],[-41.43,-z+.072],[-40.47,-z+.661],[-40.415,-z+.555]],.142,['#485788','#596190','#9daacf','#a1acd2'])
     for(const s of [-1,1])cyl(-41.5+s*.098,.356,-z-.053,.019,.04,STEEL,5)
   }
   for(let i=0;i<5;i++)paving(-45.49,-44.816,31.79+i*.101,31.838+i*.101,.099,dark)
 }
 const material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 for(const [group,{p,c}] of buckets){
   const geometry=new T.BufferGeometry()
   geometry.setAttribute('position',new T.Float32BufferAttribute(p,3))
   geometry.setAttribute('color',new T.Float32BufferAttribute(c,3))
   const mesh=new T.Mesh(geometry,material)
   mesh.name='Spine Street · shift change'
   grp(group).add(mesh)
 }
 grp('shellB')
}

function props(){
 grp('shellB')
 const [i0,i1,j0,j1]=SOUTH_ISLAND
 // island: planters, benches that face the walking lane, a tote staging pad, a fire cabinet
 for(const [x,h] of [[-14,0],[14,1],[-1,2]]){bx(x-.8,x+.8,13.0,14.4,.24,.7,'#6a4c3a');plant(x,Y0+.7,13.7,.65,h)}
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
 for(const [x,h] of [[-22,1],[-6,2],[13,0],[27,1]]){bx(x-.6,x+.6,48.2,49.0,0,.55,'#6a4c3a');plant(x,Y0+.55,48.6,.6,h)}
 // plaza: sector compass rose and sign tree at the heart of the Underway
 const [cx,cz]=[-31.2,35.3]
 ctx.put('post',cx,Y0+L0+.01,cz,2.2,.02,2.2,'#2a3350');ctx.put('post',cx,Y0+L0+.03,cz,2.05,.02,2.05,CREAM)
 SECS.forEach((s2,i)=>{
   const a=i*PI/3
   ctx.put('box',cx+1.1*cos(a),Y0+L0+.05,cz+1.1*sin(a),1.9,.02,.5,s2.c,0,-a,0)
   ctx.put('post',cx+1.95*cos(a),Y0+L0+.05,cz+1.95*sin(a),.2,.06,.2,s2.c)
 })
 ctx.put('post',cx,Y0+L0+.07,cz,.45,.03,.45,'#ff5a4d')
 ctx.beam([cx,Y0,cz],[cx,Y0+3.0,cz],.07,'#2c3446')
 SECS.forEach((s2,i)=>{
   const a=i*PI/3-PI/2+.3,fr=F(cx+.2*cos(a),cz+.2*sin(a),['E','N','W','S','E','N'][i]) // arms point roughly outward
   plate(fr,s2.name,0,2.3+.28*(i%3),.02,1.3,.28,s2.c,mix(s2.c,'#fff',.97),null,true)
   plate(fr,String(s2.n),-.85,2.3+.28*(i%3),.02,.28,.28,NAVY,s2.c,s2.shape,true)
 })
 ctx.put('round',cx,Y0+3.15,cz,.2,.2,.2,'#ffd9a0',0,0,0,true)
 // west utilidor: laundry, maintenance and the depot
 const lf=F(-66.8,31,'S')
 for(let i=0;i<4;i++)lf.b(-1.6+i*.8,.3,.9+.4*(i%2),.55,.4,.45,mix(JEWEL[i],'#ffffff',.2))
 lf.cyl(-1.6,.55,.9,.2,.1,'#f4efe0')
 // costume drying line: sleeves and capes pinned out
 for(let i=0;i<6;i++){lf.b(-2.2+i*.75,2.6,.35,.5,.9+.2*(i%3),.04,JEWEL[(i*2)%7]);lf.b(-2.2+i*.75,3.1,.35,.5,.04,.05,STEEL)}
 ctx.beam([-69.6,Y0+3.15,31.3],[-64,Y0+3.15,31.3],.015,'#555')
 const mf=F(-53.7,31,'S')
 for(let i=0;i<5;i++){mf.k('post',-3+i*.5+.0,.3+(i%2)*.0,.2,.3,.1,.3,INK);mf.wheel(-3+i*.5,.45,.7,.22,.1,'#2a2f3d')}
 mf.b(2.9,1.2,.2,.9,.1,.5,'#f2c230');mf.b(2.9,.6,.2,.08,1.2,.08,STEEL)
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
 for(const [kind,x,z,face,w] of PORTALS){const fr=F(x,z,face);fr.b(0,L0+.03,.75,w+.5,.02,.9,'#fff1c0',true)}
 for(const [cx,cz] of [[-31.2,35.3]])ctx.put('post',cx,Y0+L0+.09,cz,.9,.02,.9,'#ffe2a6',0,0,0,true)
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
