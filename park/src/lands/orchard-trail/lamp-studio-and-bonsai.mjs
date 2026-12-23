// Art Room (#45) seat: art-garden2. Called once from boh.mjs before ctx.finish(). Coordinates: x, height, north (plan metres).
// Decisions carried here (coordination/art-room/applied/garden2.md):
//   117 Pulse Garden (keep): the rhythm lamp as an enlarged hero in a navy-and-stone LAMP STUDIO ALCOVE, west side of High Orchard (A4).
//   119 Lantern Terrace (keep, bonsai) + 120 Turning Tree (keep-preferred, "the larger plant"): one Stillgrove bonsai hero display
//       in the south-west corner of A4: the glazed pine-green tray, crescent lamp wall and well of 119, with the 120 tree rooted in the well.
// Groups follow the Attic convention ('garden2' by day, 'night2' for lights shown with the Night button) so the level cut works.
import * as T from 'three'
import {V,ctx,cos,sin,tau} from '../../core/scene-context.mjs'
import {randomAt} from '../../core/random.mjs'

const FY=12.08                                       // Attic floor finish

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
// Brass downlight can: physical brass housing in garden2 (visible day and night), lit lens/cone/spot in night2.
function can(x,y,z,tx,ty,tz,power,r,color='#ffd9a0',op=.07){
 const {put,group}=ctx
 group('garden2')
 put('post',x,y,z,.072,.14,.072,BRASS);put('post',x,y-.068,z,.064,.016,.064,'#2a2218')
 put('post',x,y+.078,z,.042,.022,.042,'#8a6828')
 group('night2')
 put('seed',x,y-.072,z,.052,.024,.052,'#fff1c4',0,0,0,true)
 cone([x,y-.075,z],[tx,ty,tz],r,op,color);spot([x,y-.075,z],[tx,ty,tz],power,.46,9,color)
 group('garden2')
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
   box(26.62,Y+1.51,lz,.2,3.02,3.9,NAVY)
   for(let k=0;k<5;k++)box(26.74,Y+.62+k*.58,lz,.04,.03,3.7,'#c9a24a')         // thin brass rails across the lacquer
   for(const s of [-1,1]){
     const pz=lz+s*1.95
     blk(27.5,Y,pz,1.88,3.0,.28,'#a89678')                                      // recessed mortar core closes all course gaps
     for(let c=0;c<6;c++){                                                      // stone piers, alternating courses meeting lintel cleanly
       blk(27.5+(c%2)*.04,Y+c*.5,pz,2.0-(c%2)*.1,.492,.34,STONE[(c+(s>0))%4])
     }
     blk(27.54,Y+2.94,pz,2.06,.06,.38,STONE[0])                                 // stone corbel capital seating the lintel
   }
   blk(27.55,Y+3.0,lz,2.1,.26,4.3,STONE[1]);box(27.55,Y+3.28,lz,2.16,.05,4.34,BRASS)      // lintel and brass cap
   box(28.606,Y+3.13,lz,.014,.24,2.34,BRASS)
   sign('Lamp studio',28.618,Y+3.13,lz,2.28,.22,NAVY,Math.PI/2,'#ff9a86')                 // east face of the lintel
   box(26.508,Y+2.2,lz,.024,.36,1.98,BRASS);box(26.494,Y+2.2,lz,.016,.31,1.92,NAVY)       // flush west plaque on back panel
   sign('Lamp studio',26.484,Y+2.2,lz,1.88,.28,NAVY,-Math.PI/2,'#ff9a86')                 // west face, readable from the Attic plaza
   // star-points in the lacquer (lit): a quiet sky behind the lamp
   for(let k=0;k<16;k++)put('seed',26.738,Y+.5+randomAt(k+2)*2.3,lz-1.4+randomAt(k+9)*2.8,.022,.022,.022,k%3?'#9fe9ee':'#ffc4b4',0,0,0,true)
   // Low navy lacquer table with recessed toe-kick and non-z-fighting brass edge lip.
   blk(lx,Y,lz,1.62,.06,2.52,'#0e1730');blk(lx,Y+.06,lz,1.7,.36,2.6,NAVY2)
   box(lx,y0-.028,lz,1.74,.04,2.64,BRASS)                                       // top at y0-.008: crisp rim, zero table-top z-fighting
   // Base: grounded foot ring, low ribbed navy bell, supported coral silicone drum pad on its front lip and grounded blue striker.
   put('post',lx,y0+.015,lz,.645,.03,.645,'#101b38');put('post',lx,y0+.032,lz,.635,.012,.635,BRASS)
   put('flute',lx,y0+.175,lz,.61,.29,.61,'#1d2b52')
   for(let k=0;k<18;k++){const a=k*tau/18;beam([lx+cos(a)*.595,y0+.025,lz+sin(a)*.595],[lx+cos(a)*.385,y0+.31,lz+sin(a)*.385],.02,'#0f1a38')}
   put('post',lx,y0+.33,lz,.37,.035,.37,'#2e7f95')                              // turquoise collar under the spine
   put('flute',lx+.42,y0+.095,lz,.35,.19,.35,'#152142')                         // grounded drum-pad pedestal
   put('post',lx+.42,y0+.205,lz,.36,.04,.36,'#1d2b52')                          // front lip
   put('post',lx+.42,y0+.245,lz,.3,.04,.3,'#f0644e')                            // coral drum pad
   for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)if(Math.abs(i)+Math.abs(j)<4)put('seed',lx+.42+i*.09,y0+.272,lz+j*.09,.02,.012,.02,'#ff8a74')
   put('post',lx+.7,y0+.01,lz+.48,.045,.02,.045,'#101b38')                      // striker tail rest pad on table
   beam([lx+.55,y0+.31,lz-.04],[lx+.7,y0+.022,lz+.48],.022,'#4a7fb0');put('seed',lx+.55,y0+.31,lz-.04,.05,.05,.05,'#4a7fb0')
   // Spine: translucent turquoise spring spine, hollow diamond heart in the middle (lit so it glows).
   const yb=y0+.34
   beam([lx,yb,lz],[lx,yb+.46,lz],.075,TURQ,true);beam([lx,yb+.94,lz],[lx,yb+1.3,lz],.075,TURQ,true)
   put('seed',lx,yb+1.32,lz,.1,.14,.1,'#aef5f6',0,0,0,true)
   for(let k=0;k<7;k++){put('band',lx,yb+.04+k*.065,lz,.11,.11,.11,'#e6ffff',Math.PI/2,0,0,true)}
   for(let k=0;k<5;k++){put('band',lx,yb+.96+k*.065,lz,.11,.11,.11,'#e6ffff',Math.PI/2,0,0,true)}
   tube([[lx,yb+.44,lz],[lx,yb+.5,lz+.03],[lx,yb+.7,lz+.2],[lx,yb+.9,lz+.03],[lx,yb+.96,lz],[lx,yb+.9,lz-.03],[lx,yb+.7,lz-.2],[lx,yb+.5,lz-.03],[lx,yb+.44,lz]],.045,'#58d9dc',true,true)
   // Nine pairs of beaded fibre tendrils, mirror-symmetric. Roots anchor directly on the spine or diamond-heart wall (no floating tips inside the heart).
   const ROOT=[.065,.065,.068,.185,.160,.038,.065,.065,.065]
   const REACH=[.62,.8,.95,.93,.98,.98,.84,.62,.36],LIFT=[.1,.12,.14,.15,.2,.32,.46,.56,.64]
   for(let i=0;i<9;i++)for(const s of [-1,1]){
     const hs=yb+.28+i*.125,u0=ROOT[i]
     const at=t=>{const u=u0+REACH[i]*t;return [lx,hs+.045*sin(t*5.2+i)*Math.min(1,t*3)+LIFT[i]*Math.pow(t,2.3)-(i<3?.05*t:0),lz+s*u]}
     const fibre=[];for(let k=0;k<=8;k++)fibre.push(at(k/8))
     tube(fibre,.0085,'#bfe6ea',false,true)
     put('seed',lx,hs,lz+s*u0,.022,.022,.022,'#7ceef0',0,0,0,true)              // anchored root socket bead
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
   box(lx+.856,Y+.215,lz,.016,.27,1.36,BRASS);box(lx+.866,Y+.215,lz,.014,.23,1.3,NAVY)
   sign('Pulse Garden',lx+.876,Y+.215,lz,1.28,.21,NAVY,Math.PI/2,'#ffd9c9')
   // Flush brass downlight flange on lintel underside + Night coral glow contained strictly inside table, aisle floor and lacquer panel.
   put('post',28.1,Y+2.988,lz,.095,.024,.095,BRASS)
   can(28.1,Y+2.91,lz,lx,y0+.9,lz,24,.72,'#bff6f8',.065)
   group('night2')
   pool(lx,y0+.012,lz,.78,'255,110,80');pool(lx+1.05,Y+.012,lz,1.15,'255,100,70');pool(26.726,Y+1.7,lz,1.15,'255,110,90',Math.PI/2)
   const pl=new T.PointLight('#ff6a52',4.2,4.0,2);pl.position.copy(V(lx+.55,y0+1.0,lz));add('night2',pl)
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
   // knurled hand wheel on the east edge, linked continuously by a copper axle and bearing boss to the eccentric cam housing
   box(hx+.3,hy+.18,hz,.24,.2,.3,'#d7c9a6')
   put('post',hx+.46,hy+.14,hz,.055,.05,.055,COPPER,0,0,Math.PI/2)
   beam([hx+.36,hy+.14,hz],[hx+.61,hy+.14,hz],.032,COPPER)
   put('post',hx+.58,hy+.14,hz,.15,.065,.15,'#e8dcc0',0,0,Math.PI/2)
   for(let k=0;k<12;k++){const a=k*tau/12;put('box',hx+.58,hy+.14+cos(a)*.15,hz+sin(a)*.15,.065,.028,.028,COPPER,a)}
   // copper arch (curved rail) seated squarely in two copper sockets on the upper plinth; carries the rings below it on fine wires
   for(const s of [-1,1])put('post',hx,hy+.115,hz+s*.46,.048,.035,.048,COPPER)
   const arch=[];for(let k=0;k<=16;k++){const a=Math.PI*k/16;arch.push([hx,hy+.1+sin(a)*1.18,hz+cos(a)*.46])}
   tube(arch,.022,COPPER,false,true)
   // three overlapping broad rings in parallel planes (offset centres leave one empty rounded-triangle opening)
   const ring=(cz,cy,R,col,dx)=>{
     const n=28
     for(let k=0;k<n;k++){
       const a0=k*tau/n,a1=(k+1)*tau/n,pa=[hx+dx,cy+sin(a0)*R,cz+cos(a0)*R],pb=[hx+dx,cy+sin(a1)*R,cz+cos(a1)*R]
       const t=[0,pb[1]-pa[1],pb[2]-pa[2]],len=Math.hypot(t[1],t[2]),rad=[0,sin(a0+Math.PI/n),cos(a0+Math.PI/n)]
       ctx.put('box',hx+dx,(pa[1]+pb[1])/2,(pa[2]+pb[2])/2,len*1.2,.02,.15,col,orient(t,rad),0,0,true)
     }
   }
   const cy=hy+.74,R=.3
   ring(hz-.17,cy+.09,R,'#a7cdf2',-.09);ring(hz+.17,cy+.09,R,'#c4a9e6',0);ring(hz,cy-.14,R,'#a8e0cc',.09)
   for(const [z,y,dx] of [[hz-.17,cy+.09+R,-.09],[hz+.17,cy+.09+R,0],[hz,cy-.14+R,.09]]){
     const ay=hy+.1+1.18*Math.sqrt(Math.max(.02,1-Math.pow((z-hz)/.46,2)))
     put('seed',hx,ay,z,.024,.024,.024,COPPER)                                  // copper suspension eyelet on arch
     beam([hx,ay,z],[hx+dx,y,z],.004,'#e6d8c0')
   }
   box(hx+.558,Y+.28,hz,.016,.24,1.06,COPPER);box(hx+.568,Y+.28,hz,.016,.2,1.0,'#f3e8cf')
   sign('Halo Stack',hx+.578,Y+.28,hz,.96,.18,'#f3e8cf',Math.PI/2,'#6a3c1f')
   group('night2')
   pool(hx+1.15,Y+.012,hz-.3,.52,'150,190,255');pool(hx+1.35,Y+.012,hz+.12,.52,'190,150,240');pool(hx+1.18,Y+.012,hz+.5,.46,'140,230,200')
   spot([hx,Y+3.4,hz],[hx,cy,hz],20,.42,8,'#fff2dc')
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
   for(let k=0;k<26;k++)put('seed',vx-.5+randomAt(k)*1.0,vy+.005,vz-.35+randomAt(k+40)*.7,.05+.03*randomAt(k+9),.012,.04,k%2?'#c86238':'#a24a28')   // fired-clay grain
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
   // Grounded brass stanchion sign board seated on the lower clay step, clear of the pot belly.
   for(const s of [-1,1]){beam([vx+s*.32,Y+.1,vz+.45],[vx+s*.32,Y+.26,vz+.45],.018,BRASS);put('post',vx+s*.32,Y+.112,vz+.45,.038,.024,.038,BRASS)}
   box(vx,Y+.38,vz+.465,.88,.28,.032,'#14392c');box(vx,Y+.38,vz+.446,.92,.32,.018,BRASS)
   sign('Hum Pot',vx,Y+.445,vz+.485,.8,.165,'#14392c',Math.PI,'#f2ead2')
   sign('Sound vase',vx,Y+.305,vz+.485,.8,.09,'#14392c',Math.PI,'#e7b830')
   group('night2')
   pool(vx,vy+.012,vz,.42,'255,150,90');spot([vx,Y+3.3,vz],[vx,vy+.5,vz],18,.36,7,'#ffe6c8')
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
   for(const s of [-1,1])box(Tx+s*1.0,Y+.25,Tz+1.01,.02,.48,.02,'#a89268')      // flanking stone pilasters (clear of front plaque)
   // Four grounded pine-green & brass ceramic bonsai tray feet seated flush on the plinth cap (4.5 cm shadow reveal under the tray).
   const capTop=py+.06
   for(const sx of [-1,1])for(const sz of [-1,1]){
     put('post',Tx+sx*.78,capTop+.012,Tz+sz*.54,.15,.024,.11,BRASS)
     put('flute',Tx+sx*.78,capTop+.042,Tz+sz*.54,.14,.048,.105,'#174535',Math.PI)
   }
   const ty=capTop+.045                                                         // tray base y, seated cleanly onto feet
   // Glazed oval tray: pine green with one brass stripe and a rolled rim standing proud of the dark soil.
   put('post',Tx,ty+.2,Tz,1.2,.4,.95,'#1f5a45')
   put('post',Tx,ty+.19,Tz,1.215,.035,.965,BRASS)
   const rim=[];for(let k=0;k<=28;k++){const a=k*tau/28;rim.push([Tx+cos(a)*1.2,ty+.42,Tz+sin(a)*.95])}
   tube(rim,.048,'#2b7a5c',false,true)
   put('post',Tx,ty+.425,Tz,1.17,.07,.89,'#3a2c20')                             // soil top cleanly meets top = ty+.46
   const top=ty+.46
   // Moss cushions: nestled inside the glazed tray rim and around the outside of the stone well (zero clipping).
   for(const [x,z,s,h] of [[-.66,.34,.24,.16],[-.52,.12,.2,.14],[-.46,-.16,.19,.13],[.85,.1,.19,.13],[.78,.38,.15,.11],[-.34,.62,.18,.11],[-.24,-.28,.16,.1]])
     put('round',Tx+x,top+h*.32,Tz+z,s,h,s*.85,MOSS[Math.floor(randomAt(x*7+z*3)*3.99)])
   // Crescent retaining wall (rear half), elliptical stone arc staying strictly inside the oval tray rim; four collared lamps tucked under capstones.
   const wallC=[Tx-.04,Tz-.04],WRx=.76,WRz=.66
   const tang=a=>Math.atan2(cos(a),-sin(a))
   const tangE=(a,rx,rz)=>Math.atan2(rz*cos(a),-rx*sin(a))
   for(let c=0;c<4;c++){
     const n=6+(c%2),a0=3.56+(c%2)*.07,span=2.18,rx=WRx-.008*c,rz=WRz-.008*c
     for(let k=0;k<n;k++){
       const a=a0+span*(k+.5)/n
       put('box',wallC[0]+cos(a)*rx,top+.062+c*.128,wallC[1]+sin(a)*rz,.31,.124,.2,STONE[(c+k)%4],0,tangE(a,rx,rz)+.025*(randomAt(k+c*9)-.5),0)
     }
   }
   const bulbs=[]
   for(let k=0;k<4;k++){
     const a=3.56+2.18*(k+.5)/4,rx=WRx-.012,rz=WRz-.012
     const cx=wallC[0]+cos(a)*rx,cz=wallC[1]+sin(a)*rz
     let nx=cos(a)/rx,nz=sin(a)/rz;const nm=Math.hypot(nx,nz);nx/=nm;nz/=nm
     put('box',cx,top+.565,cz,.44,.095,.27,STONE[(k+1)%4],0,tangE(a,rx,rz)+.015,0)  // capstone strictly inside tray rim
     const bx=cx-nx*.105,bz=cz-nz*.105
     put('post',bx,top+.512,bz,.046,.024,.046,'#5a4326')                           // anchored bronze under-capstone lamp socket
     put('seed',bx,top+.49,bz,.034,.026,.034,'#ffe2a0',0,0,0,true)
     bulbs.push([cx-nx*.115,cz-nz*.115,nx,nz])                                     // exact inner-wall pool anchor
   }
   for(let k=0;k<7;k++){const a=3.5+2.3*(k+.5)/7;put('box',wallC[0]+cos(a)*.58,top+.048,wallC[1]+sin(a)*.5,.27,.096,.18,STONE[(k+2)%4],0,tangE(a,.58,.5),0)}   // low stepped arc
   // Loose end section beside its matching mortise (strictly inside the east tray rim and clear of the well).
   for(let k=0;k<3;k++)put('box',Tx+.86,top+.064+k*.128,Tz-.22,.26,.124,.2,STONE[(k+1)%4],0,.5+.04*k,0)
   blk(Tx+.68,top,Tz-.46,.32,.088,.24,STONE[2],.5)                                 // the notch it seats in
   // Stone well (the planter seat), grounded on the soil with a front triangular locating stone.
   const Wx=Tx+.18,Wz=Tz+.2
   for(let k=0;k<12;k++){const a=k*tau/12;put('box',Wx+cos(a)*.42,top+.085,Wz+sin(a)*.42,.27,.17,.15,STONE[k%4],0,tang(a),0)}
   put('post',Wx,top+.02,Wz,.34,.04,.34,'#9b8a68')
   put('tri',Wx,top+.165,Wz+.43,.18,.095,.11,STONE[1],0,Math.PI,0)
   // Root handle (continuous root winding round the left rim into a closed loop, both ends grounded into soil and tucked inside plinth).
   tube([[Tx-.76,top-.01,Tz+.42],[Tx-.94,top+.04,Tz+.28],[Tx-1.2,top+.28,Tz+.12],[Tx-1.3,top+.62,Tz-.1],[Tx-1.12,top+.74,Tz-.38],[Tx-.96,top+.52,Tz-.4],[Tx-1.06,top+.28,Tz-.2],[Tx-.92,top-.01,Tz+.06]],.032,'#6a4a2e',false,true)
   tube([[Tx-.76,top-.005,Tz+.42],[Tx-.54,top+.018,Tz+.64],[Tx-.22,top-.005,Tz+.68]],.024,'#6a4a2e',false,true)
   // Ribbon sprout (the 119 foliage): grounded stalk with three hollow ribbon loops cupping amber drops, clear below Bough 2.
   {
     const sx=Tx-.62,sz=Tz+.4,sy=top+.16
     tube([[sx,top-.01,sz],[sx+.01,sy+.09,sz],[sx,sy+.24,sz]],.022,'#9fd05a',false,true)
     for(const [d,pp] of [[[-.55,.75,.1],[0,0,1]],[[.55,.7,.2],[0,0,1]],[[0,.8,-.6],[1,0,0]]])
       loopRibbon([sx,sy+.24,sz],d,pp,.31,.18,.065,['#a9d96a','#8fc65a'])
   }
   // ---- 120 Turning Tree: clay planter seated in the well; flared honey-wood root collar; twisted trunk; three collared boughs with ribbon loops ----
   {
     const px=Wx,pz=Wz,pb=top+.04
     put('flute',px,pb+.09,pz,.31,.18,.31,'#b5603a',Math.PI)                    // wider at the lip, grounded on well floor
     put('tri',px,pb+.09,pz+.285,.14,.09,.09,'#b5603a',0,Math.PI,0)             // terracotta index lug clear inside well wall
     put('post',px,pb+.182,pz,.315,.034,.315,'#d77e4c')                         // terracotta rim lip
     put('post',px,pb+.194,pz,.272,.016,.272,'#34261d')                         // dark planter soil
     put('flute',px,pb+.235,pz,.185,.08,.185,'#8c562c')                         // flared nebari root collar seated on soil
     for(let k=0;k<6;k++){const a=k*tau/6+.3;tube([[px,pb+.29,pz],[px+cos(a)*.11,pb+.22,pz+sin(a)*.11],[px+cos(a)*.235,pb+.195,pz+sin(a)*.235]],.032,'#a9703a',false,true)}
     put('flute',px,pb+.31,pz,.145,.28,.145,'#9a6232')
     const tPts=[[0,.28,0],[.05,.5,.02],[-.04,.78,0],[.06,1.05,-.02],[.0,1.28,0]]
     const trunkAt=y=>{
       for(let j=0;j<tPts.length-1;j++)if(y>=tPts[j][1]&&y<=tPts[j+1][1]){
         const f=(y-tPts[j][1])/(tPts[j+1][1]-tPts[j][1])
         return [px+tPts[j][0]+f*(tPts[j+1][0]-tPts[j][0]),pb+.17+y,pz+tPts[j][2]+f*(tPts[j+1][2]-tPts[j][2])]
       }
       return [px,pb+.17+y,pz]
     }
     const trunk=tPts.map(p=>[px+p[0],pb+.17+p[1],pz+p[2]])
     tube(trunk,.065,'#7d4b27',false,true)
     for(let k=0;k<8;k++){                                                      // engraved swivel tick marks hugging the curved trunk
       const y=.32+k*.115,p0=trunkAt(y),p1=trunkAt(y+.065),ox=.022*sin(k*1.7)
       beam([p0[0]+ox,p0[1],p0[2]+.06],[p1[0]+ox+.012,p1[1],p1[2]+.06],.011,'#5a3418')
     }
     // Each hollow bough cradles one seed, echoing the split lanterns overhead; east bough stays clear of Fuzzwick camp aisle, west bough clears sprout.
     const boughs=[[.68,[.78,.55,.36],[0,1,0],.7],[.95,[-.38,.92,.08],[1,0,0],.58],[.54,[-.88,.32,.08],[0,1,0],.58]]
     boughs.forEach(([h,d,pp,L],i)=>{
       const c0=trunkAt(h),dn=V(...d).normalize()
       const dv=[dn.x,dn.y,-dn.z]
       const c1=[c0[0]+dv[0]*.26,c0[1]+dv[1]*.26,c0[2]+dv[2]*.26]
       tube([c0,[c0[0]+dv[0]*.13,c0[1]+dv[1]*.13,c0[2]+dv[2]*.13],c1],.052,'#7d4b27',false,true)
       beam([c1[0]-dv[0]*.06,c1[1]-dv[1]*.06,c1[2]-dv[2]*.06],[c1[0]+dv[0]*.06,c1[1]+dv[1]*.06,c1[2]+dv[2]*.06],.075,BRASS)
       beam([c1[0]-dv[0]*.02,c1[1]-dv[1]*.02,c1[2]-dv[2]*.02],[c1[0]+dv[0]*.02,c1[1]+dv[1]*.02,c1[2]+dv[2]*.02],.085,'#b88a2c')
       const start=c1.map((v,j)=>v+dv[j]*.05)
       loopRibbon(start,d,pp,L,L*.72,.21,['#aed960','#65a942'],false)
       const seed=start.map((v,j)=>v+dv[j]*L*.64)
       beam(seed,start.map((v,j)=>v+dv[j]*L),.012,BRASS)
       put('stone',...seed,.075,.095,.075,AMBER,0,i,0,true)
     })
   }
   // Plaques on the plinth front (north face): framed cleanly below the stone cap overhang (Y+.04..Y+.48) with crisp rim separation.
   box(Tx,Y+.26,Tz+1.012,1.46,.44,.012,BRASS);box(Tx,Y+.26,Tz+1.022,1.38,.39,.016,'#17402e')
   sign('Stillgrove',Tx,Y+.33,Tz+1.034,1.28,.21,'#17402e',Math.PI,'#e8ca64')
   sign('Turning Tree',Tx,Y+.165,Tz+1.034,1.08,.135,'#17402e',Math.PI,'#e8ca64')
   // Ceiling-anchored hanging brass downlight under the solid A4 south soffit (z = 36.82 <= 37.0, lid2 bottom y = 18.30).
   put('post',Tx+.02,18.285,Tz-.18,.085,.03,.085,BRASS)
   beam([Tx+.02,18.31,Tz-.18],[Tx+.02,Y+3.86,Tz-.18],.012,'#5a4a2a')
   can(Tx+.02,Y+3.78,Tz-.18,Wx,top+.65,Wz,26,.72,'#ffd9a0',.065)
   // Night: honey light pools hugging the curved stone wall and a warm pool contained strictly inside the glazed tray.
   group('night2')
   for(const [wx,wz,nx,nz] of bulbs)pool(wx,top+.32,wz,.2,'255,190,100',Math.atan2(-nx,nz))
   pool(Tx-.05,top+.012,Tz+.05,.82,'255,200,120')
   group('garden2')
 }
}
