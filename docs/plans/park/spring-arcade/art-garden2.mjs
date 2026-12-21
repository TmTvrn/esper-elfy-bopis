// Art Room (#45) seat: art-garden2. Called once from boh.mjs before ctx.finish(). Coordinates: x, height, north (plan metres).
// Decisions carried here (coordination/art-room/applied/garden2.md):
//   117 Pulse Garden (keep): the rhythm lamp as an enlarged hero in a navy-and-stone LAMP STUDIO ALCOVE, west side of High Orchard (A4).
//   119 Lantern Terrace (keep, bonsai) + 120 Turning Tree (keep-preferred, "the larger plant"): one Stillgrove bonsai hero display
//       in the south-west corner of A4: the glazed pine-green tray, crescent lamp wall and well of 119, with the 120 tree rooted in the well.
// Groups follow the Attic convention ('garden2' by day, 'night2' for lights shown with the Night button) so the level cut works.
import * as T from 'three'
import {V,ctx,cos,sin,tau} from './model.mjs'

const FY=12.08                                       // Attic floor finish
const rnd=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)}
const STONE=['#e6d8bb','#d6c39f','#c8b189','#ddcba8'], BRASS='#d9a93c', AMBER='#ffb845'
const NAVY='#162447', NAVY2='#1f2f58', CORAL='#ff5a45', TURQ='#6fe3e6'
const MOSS=['#8fb23a','#6f9a2f','#a5c443','#7fa53a']
const add=(name,m)=>ctx.groups[name].add(m)
const blk=(x,y0,z,w,h,d,c,ry=0)=>ctx.put('box',x,y0+h/2,z,w,h,d,c,0,ry,0)

// Orientation from two plan-space directions (local X, local Y); the third axis follows the right-hand rule.
function orient(ax,ay){
 const X=V(...ax).normalize(),Y=V(...ay).normalize(),Z=new T.Vector3().crossVectors(X,Y).normalize()
 Y.crossVectors(Z,X)
 return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(X,Y,Z))
}
// Soft additive pool of coloured light; rotY turns a flat disc to face a wall (0 = floor when up is set).
const poolMats={}
function poolMat(rgb){
 if(poolMats[rgb])return poolMats[rgb]
 const cv=document.createElement('canvas');cv.width=cv.height=128
 const a=cv.getContext('2d'),g=a.createRadialGradient(64,64,0,64,64,64)
 g.addColorStop(0,`rgba(${rgb},0.8)`);g.addColorStop(.5,`rgba(${rgb},0.3)`);g.addColorStop(1,`rgba(${rgb},0)`)
 a.fillStyle=g;a.fillRect(0,0,128,128)
 const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace
 return poolMats[rgb]=new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-2})
}
const disc=new T.CircleGeometry(1,24)
function pool(x,y,z,r,rgb,wallY){          // wallY undefined: lies on the floor; otherwise a wall disc turned by wallY about the up axis
 const m=new T.Mesh(disc,poolMat(rgb));m.position.copy(V(x,y,z));m.scale.setScalar(r)
 if(wallY===undefined)m.rotation.x=-Math.PI/2;else m.rotation.y=wallY
 add('night2',m)
}
function spot(from,to,power,angle,range,color='#ffc98a'){
 const s=new T.SpotLight(color,power,range,angle,.6,2);s.position.copy(V(...from));s.target.position.copy(V(...to));add('night2',s);add('night2',s.target)
}
function cone(from,to,r,op,color){            // faint visible light cone (Night only)
 const A=V(...from),B=V(...to),d=A.clone().sub(B)
 const m=new T.Mesh(new T.CylinderGeometry(.05,r,d.length(),16,1,true),new T.MeshBasicMaterial({color,transparent:true,opacity:op,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}))
 m.position.copy(A.clone().add(B).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());add('night2',m)
}
// Brass downlight can with a cone, pool and spot aimed at (tx,ty,tz).
function can(x,y,z,tx,ty,tz,power,r,color='#ffd9a0',op=.1){
 const {put}=ctx
 put('round',x,y,z,.11,.13,.11,BRASS);put('seed',x,y-.1,z,.07,.05,.07,'#fff1c4',0,0,0,true)
 cone([x,y-.1,z],[tx,ty,tz],r,op,color);spot([x,y-.1,z],[tx,ty,tz],power,.5,9,color)
}

// A ribbon loop (teardrop band) from a collar point c0 along direction d, in the plane spanned by d and p. Wide face along the plane normal.
function loopRibbon(c0,d,p,L,W,width,col,drops=true,n=22){
 const {put}=ctx
 const D=V(...d).normalize(),P=V(...p);P.sub(D.clone().multiplyScalar(P.dot(D))).normalize()
 const pts=[]
 for(let i=0;i<=n;i++){
   const f=i/n*tau,x=L*(1-cos(f))/2,y=(W/2)*sin(f)*sin(f/2)
   pts.push(V(...c0).add(D.clone().multiplyScalar(x)).add(P.clone().multiplyScalar(y)))
 }
 const N=new T.Vector3().crossVectors(D,P).normalize()
 for(let i=0;i<n;i++){
   const a=pts[i],b=pts[i+1],t=b.clone().sub(a),len=t.length();t.normalize()
   const m=a.clone().add(b).multiplyScalar(.5)
   const Z=N.clone(),Y=new T.Vector3().crossVectors(Z,t).normalize()
   const q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(t,Y,Z))
   put('box',m.x,m.y,-m.z,len*1.25,.022,width,i%2?col[0]:col[1],q)
   if(drops&&i%2===1&&i>1&&i<n-1){
     const inward=V(...c0).add(D.clone().multiplyScalar(L*.5)).sub(m).normalize().multiplyScalar(.015)
     put('seed',m.x+inward.x,m.y+inward.y+(i%4===1?.0:0),-(m.z+inward.z),.026,.026,.026,AMBER,0,0,0,true)
   }
 }
}

export default function build(){
 const {put,box,beam,tube,sign,group}=ctx
 const Y=FY
 group('garden2')

 // =====================================================================================
 // 117 PULSE GARDEN: LAMP STUDIO ALCOVE  (A4 west side, x 26.5–28.6, z 43.0–47.0; the lamp stands at 27.85, 45.0 and faces east)
 // =====================================================================================
 {
   const lx=27.85,lz=45.0,y0=Y+.42
   // Alcove: a midnight-navy lacquer back panel (the photo's dark table and sky), flanked by two stone piers and capped by a stone lintel.
   box(26.62,Y+1.55,lz,.2,3.1,3.9,NAVY)
   for(let k=0;k<5;k++)box(26.74,Y+.62+k*.58,lz,.04,.03,3.7,'#c9a24a')         // thin brass rails across the lacquer
   for(const s of [-1,1]){
     const pz=lz+s*1.95
     for(let c=0;c<6;c++){                                                      // stone piers, alternating courses
       blk(27.5+(c%2)*.04,Y+c*.52,pz,2.0-(c%2)*.1,.5,.34,STONE[(c+(s>0))%4])
     }
     put('round',27.5,Y+3.14,pz,1.1,.14,.2,STONE[0])
   }
   blk(27.55,Y+3.0,lz,2.1,.26,4.3,STONE[1]);box(27.55,Y+3.28,lz,2.16,.05,4.34,BRASS)      // lintel and brass cap
   sign('Lamp studio',28.615,Y+3.14,lz,2.3,.28,NAVY,Math.PI/2,'#ff9a86')                   // east face of the lintel
   sign('Lamp studio',26.37,Y+2.2,lz,1.9,.3,NAVY,-Math.PI/2,'#ff9a86')                      // west face, readable from the Attic plaza
   // star-points in the lacquer (lit): a quiet sky behind the lamp
   for(let k=0;k<16;k++)put('seed',26.738,Y+.5+rnd(k+2)*2.3,lz-1.4+rnd(k+9)*2.8,.022,.022,.022,k%3?'#9fe9ee':'#ffc4b4',0,0,0,true)
   // Low navy lacquer table with a brass edge and a floor step.
   blk(lx,Y,lz,1.7,.42,2.6,NAVY2);box(lx,y0-.02,lz,1.74,.04,2.64,BRASS)
   // Base: a low ribbed navy bell with one big coral silicone drum pad on its front lip and the blue striker across it.
   put('flute',lx,y0+.16,lz,.62,.3,.62,'#1d2b52')
   for(let k=0;k<18;k++){const a=k*tau/18;beam([lx+cos(a)*.6,y0+.02,lz+sin(a)*.6],[lx+cos(a)*.4,y0+.3,lz+sin(a)*.4],.02,'#0f1a38')}
   put('post',lx,y0+.31,lz,.36,.03,.36,'#2e7f95')                              // turquoise collar under the spine
   put('post',lx+.4,y0+.2,lz,.36,.05,.36,'#1d2b52')                           // front lip
   put('post',lx+.4,y0+.245,lz,.3,.04,.3,'#f0644e')                            // coral drum pad
   for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)if(Math.abs(i)+Math.abs(j)<4)put('seed',lx+.4+i*.09,y0+.275,lz+j*.09,.02,.012,.02,'#ff8a74')
   beam([lx+.61,y0+.32,lz-.05],[lx+.78,y0+.03,lz+.52],.022,'#4a7fb0');put('seed',lx+.61,y0+.32,lz-.05,.055,.055,.055,'#4a7fb0')
   // Spine: translucent turquoise spring spine, hollow diamond heart in the middle (lit so it glows).
   const yb=y0+.3
   beam([lx,yb,lz],[lx,yb+.46,lz],.075,TURQ,true);beam([lx,yb+.94,lz],[lx,yb+1.3,lz],.075,TURQ,true)
   put('seed',lx,yb+1.32,lz,.1,.14,.1,'#aef5f6',0,0,0,true)
   for(let k=0;k<7;k++){put('band',lx,yb+.04+k*.065,lz,.11,.11,.11,'#e6ffff',Math.PI/2,0,0,true)}
   for(let k=0;k<5;k++){put('band',lx,yb+.96+k*.065,lz,.11,.11,.11,'#e6ffff',Math.PI/2,0,0,true)}
   tube([[lx,yb+.44,lz],[lx,yb+.5,lz+.03],[lx,yb+.7,lz+.2],[lx,yb+.9,lz+.03],[lx,yb+.96,lz],[lx,yb+.9,lz-.03],[lx,yb+.7,lz-.2],[lx,yb+.5,lz-.03],[lx,yb+.44,lz]],.045,'#58d9dc',true,true)
   // Nine pairs of beaded fibre tendrils, mirror-symmetric. Beads grow from dots into glowing globes; a band of bright coral crosses rows 4-6.
   const REACH=[.62,.8,.95,1.04,1.07,.98,.84,.62,.36],LIFT=[.1,.12,.14,.15,.2,.32,.46,.56,.64]
   for(let i=0;i<9;i++)for(const s of [-1,1]){
     const hs=yb+.28+i*.125
     const at=t=>{const u=.07+REACH[i]*t;return [lx,hs+.045*sin(t*5.2+i)+LIFT[i]*Math.pow(t,2.3)-(i<3?.05*t:0),lz+s*u]}
     const fibre=[];for(let k=0;k<=8;k++)fibre.push(at(k/8))
     tube(fibre,.0085,'#bfe6ea',false,true)
     const band=i>=3&&i<=5
     // Space the beads by arm length so the short upper rows keep a visible gap.
     const count=Math.round(4+REACH[i]*4)
     for(let k=0;k<count;k++){
       const t=.16+k/count*.84,p=at(t),sz=.012+.031*Math.pow(t,1.7)
       if(k%3===0)put('seed',...p,sz*1.35,sz*1.35,sz*1.35,'#e8c9cc',0,0,0,true)
       else if(band&&t<.86)put('seed',...p,sz*1.15,sz*1.15,sz*1.15,CORAL,0,0,0,true)
       else put('seed',...p,sz*.8,sz*.8,sz*.8,'#f08674',0,0,0,true)
     }
     const e=at(1);put('seed',...e,.058,.058,.058,'#ffdccf',0,0,0,true)
   }
   sign('Pulse Garden',28.71,y0-.2,lz,1.3,.26,NAVY,Math.PI/2,'#ffd9c9')
   // Night: coral glow on the table, the floor and the lacquer; one coral point light and a cool downlight from the lintel.
   group('night2')
   pool(lx,y0+.02,lz,1.35,'255,110,80');pool(lx+.6,Y+.03,lz,1.9,'255,100,70');pool(26.73,Y+1.7,lz,1.7,'255,110,90',Math.PI/2)
   const pl=new T.PointLight('#ff6a52',5,4.2,2);pl.position.copy(V(lx+.55,y0+1.0,lz));add('night2',pl)
   can(28.1,Y+2.98,lz,lx,y0+.9,lz,26,.8,'#bff6f8',.09)
   group('garden2')
 }

 // =====================================================================================
 // HALO STACK (Color mobile; placement-schedule A4-LAMP-ALCOVE, clearspace-grove): an optical puzzle. Only a pending text brief exists (no reviewed art).
 //   Built from the brief: a curved copper rail carrying three broad pale rings (powder blue, lilac, sea glass) whose offset centres leave one
 //   rounded-triangle gap, on a cream enamel base with a knurled hand wheel. Stands beside the alcove (x 27.2–28.9, z 47.75–48.85), facing east.
 // =====================================================================================
 {
   const hx=28.05,hz=48.3,hy=Y+.55,COPPER='#c27a4a'
   blk(hx,Y,hz,1.1,.55,1.2,'#f3e8cf');box(hx,Y+.56,hz,1.16,.03,1.26,COPPER)
   blk(hx,hy,hz,.9,.1,1.0,'#fbf3df')
   // knurled hand wheel on the east edge, and the eccentric cam housing behind it
   put('post',hx+.58,hy+.12,hz,.16,.07,.16,'#e8dcc0',0,0,Math.PI/2)
   for(let k=0;k<12;k++){const a=k*tau/12;put('box',hx+.58,hy+.12+cos(a)*.16,hz+sin(a)*.16,.07,.03,.03,COPPER,a)}
   put('post',hx+.58,hy+.12,hz,.05,.12,.05,COPPER,0,0,Math.PI/2)
   box(hx+.3,hy+.18,hz,.24,.2,.3,'#d7c9a6')
   // copper arch (curved rail) over the base; it carries the rings on fine wires
   const arch=[];for(let k=0;k<=14;k++){const a=Math.PI*k/14;arch.push([hx,hy+.1+sin(a)*.95,hz+cos(a)*.62])}
   tube(arch,.022,COPPER,false,true)
   // three overlapping broad rings in parallel planes (offset centres leave one empty rounded-triangle opening)
   const ring=(cz,cy,R,col,dx)=>{
     const n=28
     for(let k=0;k<n;k++){
       const a0=k*tau/n,a1=(k+1)*tau/n,pa=[hx+dx,cy+sin(a0)*R,cz+cos(a0)*R],pb=[hx+dx,cy+sin(a1)*R,cz+cos(a1)*R]
       const t=[0,pb[1]-pa[1],pb[2]-pa[2]],len=Math.hypot(t[1],t[2]),rad=[0,sin(a0+Math.PI/n),cos(a0+Math.PI/n)]
       ctx.put('box',hx+dx,(pa[1]+pb[1])/2,(pa[2]+pb[2])/2,len*1.2,.02,.16,col,orient(t,rad),0,0,true)
     }
   }
   const cy=hy+.78
   ring(hz-.2,cy+.1,.34,'#a7cdf2',-.1);ring(hz+.2,cy+.1,.34,'#c4a9e6',0);ring(hz,cy-.18,.34,'#a8e0cc',.1)
   for(const [z,y,dx] of [[hz-.2,cy+.44,-.1],[hz+.2,cy+.44,0],[hz,cy+.16,.1]])beam([hx,hy+.1+.95*Math.sqrt(Math.max(.02,1-Math.pow((z-hz)/.62,2))),z],[hx+dx,y,z],.004,'#e6d8c0')
   sign('Halo Stack',hx+.62,Y+.3,hz,1.0,.2,'#f3e8cf',Math.PI/2,'#7a4a2a')
   group('night2')
   pool(hx+1.0,Y+.03,hz-.3,.7,'150,190,255');pool(hx+1.3,Y+.03,hz+.15,.7,'190,150,240');pool(hx+1.1,Y+.03,hz+.55,.6,'140,230,200')
   spot([hx,Y+3.4,hz],[hx,cy,hz],24,.45,8,'#fff2dc')
   group('garden2')
 }

 // =====================================================================================
 // SOUND VASE (Products 148, placeholder "Hum Pot"): a new garden product around the fluted blue pot and the red clay platform of the 148 art.
 //   Per the verdict the protruding elements are gone (no handles, no stems or ribbon loops: three flush sockets in a cream cap) and the wordmark is
 //   left to a refined placeholder sign. Small display east of the bonsai: platform x 29.85–31.15, z 38.6–39.6.
 // =====================================================================================
 {
   const vx=32.7,vz=38.5,vy=Y+.16        // polish2: east end of the camp row (was beside the bonsai, overlapping the Fuzzwick pantry table)
   blk(vx,Y,vz,1.3,.1,1.0,'#9c4524');blk(vx,Y+.1,vz,1.2,.06,.9,'#b4502a')
   for(let k=0;k<26;k++)put('seed',vx-.5+rnd(k)*1.0,vy+.005,vz-.35+rnd(k+40)*.7,.05+.03*rnd(k+9),.012,.04,k%2?'#c86238':'#a24a28')   // fired-clay grain
   put('post',vx,vy+.04,vz,.24,.08,.24,'#1f3fb0')                                  // broad rounded foot
   put('round',vx,vy+.34,vz,.33,.3,.33,'#2848c4')                                  // belly
   put('post',vx,vy+.66,vz,.22,.2,.22,'#2848c4')                                   // shoulder, no handles
   for(let k=0;k<14;k++){                                                         // wavy vertical flutes
     const a=k*tau/14,pts=[]
     for(let j=0;j<=8;j++){const t=j/8,yy=.1+t*.5,r=Math.max(.215,.33*Math.sqrt(Math.max(0,1-Math.pow((yy-.34)/.3,2)))+.012),w=a+.16*sin(t*7+k);pts.push([vx+cos(w)*r,vy+yy,vz+sin(w)*r])}
     tube(pts,.026,k%2?'#4a6af0':'#1d38a6',false,true)
   }
   put('post',vx,vy+.78,vz,.25,.04,.25,'#efe4cc')                                  // cream cap
   for(const a of [0,tau/3,2*tau/3])put('post',vx+cos(a+.5)*.12,vy+.805,vz+sin(a+.5)*.12,.045,.012,.045,'#2a2230')   // three flush sockets
   put('post',vx+.12*cos(.5+tau/3*2),vy+.81,vz+.12*sin(.5+tau/3*2),.05,.012,.05,'#b8892c')                         // brass collar on the front socket
   box(vx,Y+.42,vz+.57,.9,.34,.04,'#14392c');box(vx,Y+.42,vz+.548,.94,.38,.02,BRASS)
   sign('Hum Pot',vx,Y+.5,vz+.595,.8,.2,'#14392c',Math.PI,'#f2ead2')
   sign('Placeholder name',vx,Y+.33,vz+.595,.8,.1,'#14392c',Math.PI,'#e7b830')
   group('night2')
   pool(vx,vy+.02,vz,1.0,'255,150,90');spot([vx,Y+3.3,vz],[vx,vy+.5,vz],20,.4,7,'#ffe6c8')
   group('garden2')
 }

 // =====================================================================================
 // 119 LANTERN TERRACE + 120 TURNING TREE: STILLGROVE BONSAI  (A4 south-west corner; plinth x 26.5–29.1, z 36.0–38.0; tray centre 27.8, 37.0)
 //   119 provides the base (green glazed tray, crescent stone wall under four lamps, loose end block, stone well, moss, ribbon sprout, root handle).
 //   120 provides the larger plant: the three-bough tree in a clay planter seated in the well, brass swivel collars, amber-beaded ribbon loops.
 // =====================================================================================
 {
   const Tx=27.8,Tz=37.0,py=Y+.5
   blk(Tx,Y,Tz,2.6,.5,2.0,STONE[2]);blk(Tx,Y+.5,Tz,2.7,.06,2.1,STONE[0])
   for(let k=0;k<5;k++)box(Tx-1.0+k*.5,Y+.25,Tz+1.01,.02,.48,.02,'#a89268')
   const ty=py+.06                                                              // tray base y
   // Glazed oval tray: pine green with one brass stripe and a rolled rim.
   put('post',Tx,ty+.2,Tz,1.2,.4,.95,'#1f5a45')
   put('post',Tx,ty+.19,Tz,1.215,.035,.965,BRASS)
   const rim=[];for(let k=0;k<=28;k++){const a=k*tau/28;rim.push([Tx+cos(a)*1.2,ty+.41,Tz+sin(a)*.95])}
   tube(rim,.05,'#2b7a5c',false,true)
   put('post',Tx,ty+.43,Tz,1.18,.05,.9,'#3a2c20')                              // soil
   const top=ty+.46
   // Moss cushions.
   for(const [x,z,s,h] of [[-.78,.35,.36,.2],[-.55,.12,.3,.17],[-.48,-.2,.26,.15],[.85,.05,.32,.16],[.72,.4,.26,.14],[-.1,.62,.28,.14],[.5,-.15,.22,.12],[-.2,-.38,.24,.12]])
     put('round',Tx+x,top+h*.35,Tz+z,s,h,s*.85,MOSS[Math.floor(rnd(x*7+z*3)*3.99)])
   // Crescent retaining wall (rear half), chunky stone blocks in staggered courses; four lamps tucked under the capstones.
   const wallC=[Tx-.02,Tz-.05],WR=.8
   const tang=a=>Math.atan2(cos(a),-sin(a))
   for(let c=0;c<4;c++){
     const n=6+(c%2),a0=3.56+(c%2)*.07,span=2.18
     for(let k=0;k<n;k++){
       const a=a0+span*(k+.5)/n,r=WR+.015*c
       put('box',wallC[0]+cos(a)*r,top+.065+c*.13,wallC[1]+sin(a)*r,.34,.125,.22,STONE[(c+k)%4],0,tang(a)+.03*(rnd(k+c*9)-.5),0)
     }
   }
   const bulbs=[]
   for(let k=0;k<4;k++){
     const a=3.56+2.18*(k+.5)/4+.0,r=WR
     put('box',wallC[0]+cos(a)*(r+.02),top+.57,wallC[1]+sin(a)*(r+.02),.48,.1,.3,STONE[(k+1)%4],0,tang(a)+.02,0)   // capstone
     const bx=wallC[0]+cos(a)*(r-.12),bz=wallC[1]+sin(a)*(r-.12)
     put('seed',bx,top+.5,bz,.035,.03,.035,'#ffe2a0',0,0,0,true)
     bulbs.push([bx,bz,a])
   }
   for(let k=0;k<7;k++){const a=3.45+2.4*(k+.5)/7;put('box',wallC[0]+cos(a)*.62,top+.05,wallC[1]+sin(a)*.62,.3,.1,.2,STONE[(k+2)%4],0,tang(a),0)}   // low stepped arc in front
   // Loose end section beside its matching mortise (shows the snap-together action).
   for(let k=0;k<3;k++)put('box',Tx+1.0,top+.07+k*.13,Tz-.28,.3,.125,.22,STONE[(k+1)%4],0,.5+.05*k,0)
   blk(Tx+.78,top,Tz-.56,.36,.09,.26,STONE[2],.5)                               // the notch it seats in
   // Stone well (the planter seat), a triangular locating notch on the front edge.
   const Wx=Tx+.18,Wz=Tz+.2
   for(let k=0;k<12;k++){const a=k*tau/12;put('box',Wx+cos(a)*.42,top+.09,Wz+sin(a)*.42,.27,.17,.15,STONE[k%4],0,tang(a),0)}
   put('post',Wx,top+.02,Wz,.34,.04,.34,'#9b8a68')
   put('tri',Wx,top+.17,Wz+.46,.2,.1,.12,STONE[1],0,Math.PI,0)
   // Root handle (continuous root winding round the left rim into a closed loop).
   tube([[Tx-.78,top+.02,Tz+.45],[Tx-.95,top+.05,Tz+.3],[Tx-1.25,top+.3,Tz+.15],[Tx-1.38,top+.65,Tz-.1],[Tx-1.15,top+.78,Tz-.4],[Tx-.98,top+.55,Tz-.42],[Tx-1.1,top+.3,Tz-.2],[Tx-.95,top+.08,Tz+.05]],.032,'#6a4a2e',false,true)
   tube([[Tx-.78,top+.02,Tz+.45],[Tx-.55,top+.03,Tz+.7],[Tx-.2,top+.03,Tz+.74]],.024,'#6a4a2e',false,true)
   // Ribbon sprout (the 119 foliage): three hollow ribbon loops cupping amber drops, left-front.
   {
     const sx=Tx-.62,sz=Tz+.4,sy=top+.18
     tube([[sx,top+.02,sz],[sx+.01,sy+.1,sz],[sx,sy+.28,sz]],.022,'#9fd05a',false,true)
     for(const [d,pp] of [[[-.55,.75,.1],[0,0,1]],[[.55,.7,.2],[0,0,1]],[[0,.8,-.6],[1,0,0]]])
       loopRibbon([sx,sy+.28,sz],d,pp,.34,.2,.07,['#a9d96a','#8fc65a'])
   }
   // ---- 120 Turning Tree: clay planter seated in the well; flared honey-wood roots; twisted trunk; three collared boughs with ribbon loops ----
   {
     const px=Wx,pz=Wz,pb=top+.04
     put('flute',px,pb+.09,pz,.31,.18,.31,'#b5603a',Math.PI)                    // wider at the lip
     put('tri',px,pb+.04,pz+.3,.2,.12,.12,'#b5603a',0,Math.PI,0)                // triangular index tab
     put('post',px,pb+.18,pz,.315,.034,.315,'#d77e4c')
     put('post',px,pb+.198,pz,.264,.012,.264,'#34261d')
     for(let k=0;k<6;k++){const a=k*tau/6+.3;tube([[px,pb+.3,pz],[px+cos(a)*.1,pb+.2,pz+sin(a)*.1],[px+cos(a)*.24,pb+.17,pz+sin(a)*.24]],.034,'#a9703a',false,true)}
     put('flute',px,pb+.3,pz,.15,.3,.15,'#9a6232')
     const trunk=[[0,.28,0],[.05,.5,.02],[-.04,.78,0],[.06,1.05,-.02],[.0,1.28,0]].map(p=>[px+p[0],pb+.17+p[1],pz+p[2]])
     tube(trunk,.065,'#7d4b27',false,true)
     for(let k=0;k<8;k++){const y=.3+k*.12;beam([px+.06*sin(k*1.7),pb+.17+y,pz+.07],[px+.06*sin(k*1.7)+.02,pb+.17+y+.07,pz+.07],.012,'#5a3418')}
     // Each hollow bough cradles one seed, echoing the split lanterns overhead.
     const boughs=[[.68,[.9,.45,.45],[0,1,0],.8],[.95,[-.4,.9,.1],[1,0,0],.58],[.5,[-.9,.2,.1],[0,1,0],.62]]
     boughs.forEach(([h,d,pp,L],i)=>{
       const c0=[px+.02,pb+.17+h,pz],dn=V(...d).normalize()
       const dv=[dn.x,dn.y,-dn.z]
       const c1=[c0[0]+dv[0]*.3,c0[1]+dv[1]*.3,c0[2]+dv[2]*.3]
       tube([c0,[c0[0]+dv[0]*.15,c0[1]+dv[1]*.15,c0[2]+dv[2]*.15],c1],.052,'#7d4b27',false,true)
       beam([c1[0]-dv[0]*.06,c1[1]-dv[1]*.06,c1[2]-dv[2]*.06],[c1[0]+dv[0]*.06,c1[1]+dv[1]*.06,c1[2]+dv[2]*.06],.075,BRASS)
       beam([c1[0]-dv[0]*.02,c1[1]-dv[1]*.02,c1[2]-dv[2]*.02],[c1[0]+dv[0]*.02,c1[1]+dv[1]*.02,c1[2]+dv[2]*.02],.085,'#b88a2c')
       const start=c1.map((v,j)=>v+dv[j]*.06)
       loopRibbon(start,d,pp,L,L*.72,.21,['#aed960','#65a942'],false)
       const seed=start.map((v,j)=>v+dv[j]*L*.64)
       beam(seed,start.map((v,j)=>v+dv[j]*L),.012,BRASS)
       put('stone',...seed,.075,.095,.075,AMBER,0,i,0,true)
     })
   }
   // Plaques on the plinth front (north face): green enamel with raised gold letters.
   box(Tx,Y+.28,Tz+1.012,1.42,.46,.02,'#17402e');box(Tx,Y+.28,Tz+1.008,1.5,.52,.01,BRASS)
   sign('Stillgrove',Tx,Y+.38,Tz+1.025,1.3,.26,'#17402e',Math.PI,'#e3c25a')
   sign('Turning Tree',Tx,Y+.19,Tz+1.025,1.1,.17,'#17402e',Math.PI,'#e3c25a')
   // Night: the four lamps pool honey light on the wall, two warm pools on moss, and a hung brass can lights the tree.
   group('night2')
   for(const [bx,bz,a] of bulbs)pool(bx-cos(a)*.1,top+.34,bz-sin(a)*.1,.3,'255,190,100',Math.atan2(-cos(a),sin(a)))
   pool(Tx-.1,top+.03,Tz+.1,1.2,'255,200,120')
   beam([Tx+.02,18.35,Tz+.3],[Tx+.02,Y+3.82,Tz+.3],.012,'#5a4a2a')
   can(Tx+.02,Y+3.78,Tz+.3,Wx,top+.9,Wz,30,.9,'#ffd9a0',.1)
   group('garden2')
 }
}
