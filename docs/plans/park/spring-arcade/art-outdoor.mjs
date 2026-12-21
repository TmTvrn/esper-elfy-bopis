// Art Room (#45) seat: art-outdoor. Called once from boh.mjs before ctx.finish(). Coordinates: x, height, north (plan metres).
// Decisions carried here (coordination/art-room/applied/outdoor.md), all on level 2 (Attic floor y 12.08) in and beside High Orchard A4:
//   088-089  Twinmoon Ridge (was "Arrowhead Ranch"): plum wall panel, gold alien-steed emblem, lens-shaped inset window, gold steed statue.
//   090-094  Fuzzwick Provisions (was "Buck Wild Provisions"): fluffy alien mascot placeholder, nose pod, spoon and sack, skillet nap, alien provisions.
//   098-099  Rootlight bloom bench (flower display) and a leaf-badge placeholder for the Earth Love silhouette (name, flower and trowel pending).
//   103      Frond spiral planter (spiral geometry of the fern logo). The #102 Glowcurl wall puzzle is retired: it was never built.
//   104-106  Tallymark Press (was "Field Office Press"): small magazine rack with the stacked masthead, red band and offset shadow.
// Rough blocking: flat colours and simple primitives. Everything is in group 'outdoor2' (a level-2 group, so deck cuts keep it).
import * as T from 'three'
import {V,ctx,cos,sin,tau} from './model.mjs'

const FY=12.08, PI=Math.PI, GN='outdoor2'
const rnd=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)}
const PLUM='#2a1a3d', GOLD='#d9a93c', CREAM='#e8d6a8', IRON='#1f2024', WOOD='#c79a62'

// Local frame at plan point (x,y,z), yaw a as sign() uses it: faces plan (sin a, -cos a), local right (cos a, sin a).
const frame=(x,y,z,a)=>{const s=sin(a),c=cos(a);return (u,v=0,w=0)=>[x+u*c+w*s,y+v,z+u*s-w*c]}
// Quaternion from two plan-space directions (local X, local Y).
function orient(ax,ay){
 const X=V(...ax).normalize(),Y=V(...ay).normalize(),Z=new T.Vector3().crossVectors(X,Y).normalize()
 Y.crossVectors(Z,X)
 return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(X,Y,Z))
}
const mats=new Map()
function mat(c,lit=false){
 const k=c+lit
 if(!mats.has(k))mats.set(k,lit?new T.MeshBasicMaterial({color:c,side:T.DoubleSide}):new T.MeshStandardMaterial({color:c,roughness:.89,flatShading:true,side:T.DoubleSide}))
 return mats.get(k)
}
// Flat silhouette from local (u,v) points, extruded depth d toward local +w, placed with the local frame origin at plan (x,y,z).
function slab(pts,d,c,x,y,z,a,hole=null,lit=false){
 const sh=new T.Shape();pts.forEach(([u,v],i)=>i?sh.lineTo(u,v):sh.moveTo(u,v));sh.closePath()
 if(hole){const p=new T.Path();hole.forEach(([u,v],i)=>i?p.lineTo(u,v):p.moveTo(u,v));p.closePath();sh.holes.push(p)}
 const m=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:d,bevelEnabled:false}),mat(c,lit))
 m.position.copy(V(x,y,z));m.rotation.y=a;ctx.groups[GN].add(m)
}
const plates=new Map()
// Canvas plate (logos, covers, painted scenes): cw x ch pixels drawn by draw(ctx2d,w,h), w x h metres. alpha uses cut-outs.
function plate(key,cw,ch,draw,x,y,z,w,h,a,tilt=0,alpha=false){
 if(!plates.has(key)){
   const cv=document.createElement('canvas');cv.width=cw;cv.height=ch
   draw(cv.getContext('2d'),cw,ch)
   const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
   plates.set(key,new T.MeshBasicMaterial({map:t,transparent:alpha,alphaTest:alpha?.5:0,side:T.DoubleSide}))
 }
 const m=new T.Mesh(new T.PlaneGeometry(w,h),plates.get(key))
 m.position.copy(V(x,y,z));m.rotation.order='YXZ';m.rotation.set(tilt,a,0);ctx.groups[GN].add(m)
}
// A chipped lens (a seed-shaped crystal shard), tips top and bottom, centred; returns closed CCW (u,v) points.
function lens(w,h,n=18,seed=3){
 const R=[],L=[]
 for(let i=0;i<=n;i++){
   const t=i/n,hw=.5*w*Math.pow(Math.sin(PI*Math.pow(t,.85)),.8)*(i%3===1?.94:1),v=(t-.5)*h
   R.push([hw*(1-.04*rnd(i+seed)),v]);L.push([-hw*(1-.05*rnd(i+seed+9)),v])
 }
 return [...R,...L.reverse().slice(1,-1)]
}

// ---- The alien steed (replaces the horse of #89): unit space, x toward the head, y up. Body centre at the origin, hooves at y -1.
// Original design: a swan neck, two swept horns ending in rings, a ridge of dorsal fins, stilt legs with backward knees,
// ribbon mane and a forked ribbon tail. Used for the emblem, the painted scene and the gold statue.
const ST={
 ell:[[0,0,.56,.27,0],[.3,.02,.3,.28,0],[.8,1.04,.2,.1,-.35]],
 str:[
  [.2,[[.34,.12],[.5,.5],[.46,.85],[.62,1.0]]],                                       // neck
  [.045,[[.7,1.1],[.55,1.28],[.36,1.3],[.24,1.18]]],[.045,[[.74,1.1],[.62,1.34],[.46,1.42],[.36,1.36]]],   // horns
  [.05,[[.32,.22],[.2,.6],[.2,.95],[.38,1.08]]],[.04,[[.28,.3],[.06,.62],[.08,.9]]],   // mane ribbons
  [.075,[[.36,-.1],[.3,-.5],[.44,-.82],[.4,-1]]],[.065,[[.28,-.12],[.18,-.5],[.3,-.84],[.26,-1]]],      // forelegs
  [.075,[[-.38,-.05],[-.58,-.42],[-.4,-.8],[-.44,-1]]],[.065,[[-.3,-.08],[-.46,-.45],[-.28,-.82],[-.3,-1]]], // hind legs
  [.06,[[-.55,.05],[-.8,0],[-1,-.2],[-1.1,-.5]]],[.06,[[-.55,.08],[-.85,.2],[-1.05,.12],[-1.2,-.05]]]   // forked tail
 ],
 dots:[[.24,1.18,.05],[.36,1.36,.05],[-1.1,-.5,.07],[-1.2,-.05,.07]],                   // horn rings and tail tufts
 fins:[[-.42,.24],[-.3,.26],[-.18,.27],[-.06,.27],[.06,.26]]                           // dorsal fins: base x, base y
}
function steed2d(a,ox,oy,s,col){
 const P=(x,y)=>[ox+x*s,oy-y*s]
 a.fillStyle=a.strokeStyle=col;a.lineCap=a.lineJoin='round'
 for(const [cx,cy,rx,ry,rot] of ST.ell){a.beginPath();a.ellipse(...P(cx,cy),rx*s,ry*s,-rot,0,tau);a.fill()}
 for(const [w,pts] of ST.str){
   const q=pts.map(p=>P(...p));a.lineWidth=w*s;a.beginPath();a.moveTo(...q[0])
   for(let i=1;i<q.length-1;i++)a.quadraticCurveTo(...q[i],(q[i][0]+q[i+1][0])/2,(q[i][1]+q[i+1][1])/2)
   a.lineTo(...q[q.length-1]);a.stroke()
 }
 for(const [x,y,r] of ST.dots){a.beginPath();a.arc(...P(x,y),r*s,0,tau);a.fill()}
 for(const [x,y] of ST.fins){a.beginPath();a.moveTo(...P(x,y));a.lineTo(...P(x+.05,y+.17));a.lineTo(...P(x+.12,y));a.closePath();a.fill()}
}
// 3D steed, side-on: local frame (x,y,z) is the body centre, yaw a, scale s metres per unit; the head is toward local +u.
function steed3d(x,y,z,a,s,c){
 const {put,tube}=ctx,L=frame(x,y,z,a)
 const P=(px,py,w=0)=>L(px*s,py*s,w*s)
 for(const [cx,cy,rx,ry,rot] of ST.ell)put('round',...P(cx,cy),rx*s,ry*s,.2*s,c,0,a,rot)
 for(const [w,pts] of ST.str)tube(pts.map(p=>P(...p)),w*s*.5,c,false,true)
 for(const [px,py,r] of ST.dots)put('seed',...P(px,py),r*s,r*s,r*s,c)
 for(const [fx,fy] of ST.fins)put('spire',...P(fx+.06,fy+.07),.06*s,.1*s,.03*s,c,0,a,0)
 put('seed',...P(.84,1.08,.17),.025*s*1.6,.025*s*1.6,.01*s*3,'#fff1c4',0,a,0,true)       // third eye catches the light
}

// ---------------------------------------------------------------------------------------------------------------------
// 088-089  TWINMOON RIDGE (was Arrowhead Ranch). polish2: moved from the A4 south-west wall to the west face of the Ridge screen (x 20.6, z 36-40), facing the plaza.
//   Plum panel z 36.65-39.35, y +1.6..+3.8, no outer vector outline. Viewer's left (east): emblem, name, tag line.
//   Viewer's right (west, towards the Mudberry yard): a lens-shaped window onto the steed at a rail fence under twin moons.
//   The gold steed statue stands on a plinth in front of the east half.
// ---------------------------------------------------------------------------------------------------------------------
function twinmoon(){
 const {put,box,sign}=ctx
 const PX=20.55,PY=FY+2.7,PZ=38.0,A=-PI/2,F=frame(PX,PY,PZ,A)    // polish2: on the west face of the Ridge screen (x 20.6, z 36-40), facing the plaza
 put('box',...F(0,0,0),2.7,2.2,.1,PLUM,0,A,0)
 const WIN=[.65,.06],WW=1.12,WH=1.84,win=lens(WW,WH)
 plate('twinmoon-face',1350,1100,(a,w,h)=>{
   a.fillStyle=PLUM;a.fillRect(0,0,w,h)
   // grain, so the plum does not read as a flat slab
   for(let i=0;i<500;i++){a.fillStyle=i%2?'rgba(255,255,255,.025)':'rgba(0,0,0,.06)';a.fillRect(rnd(i)*w,rnd(i+500)*h,2+rnd(i+9)*5,2+rnd(i+90)*5)}
   const path=(cx,cy,pw,ph,pts)=>{a.beginPath();pts.forEach(([u,v],i)=>{const X=cx+u/WW*pw,Y=cy-v/WH*ph;i?a.lineTo(X,Y):a.moveTo(X,Y)});a.closePath()}
   // emblem: a cream-gold lens with the steed's head and horns cut out in plum
   const ec=[330,300],ep=lens(.5,.75,18,5),emb=()=>path(ec[0],ec[1],500*WW,500*WH,ep)
   a.save();emb();a.fillStyle=CREAM;a.fill();a.clip()
   steed2d(a,225,431,170,'#2a1740');a.restore()
   emb();a.strokeStyle=GOLD;a.lineWidth=5;a.stroke()
   a.fillStyle='#f4e7c3';a.font='bold 112px Georgia, serif';a.textAlign='center';a.textBaseline='middle'
   a.letterSpacing='6px';a.fillText('TWINMOON',330,650,560)
   a.fillStyle=GOLD;a.font='bold 78px Georgia, serif';a.letterSpacing='34px';a.fillText('RIDGE',344,760)
   a.fillStyle=GOLD;for(const x of [92,568]){a.beginPath();a.moveTo(x,760);a.lineTo(x+(x<300?44:-44),744);a.lineTo(x+(x<300?44:-44),776);a.fill()}   // barbs flank the word
   a.fillStyle=CREAM;a.font='34px Georgia, serif';a.letterSpacing='5px';a.fillText('TRAIL SHELTERS  ·  FIELD GEAR',330,870,520)
   // inset window: dusk sky, twin crescent moons, canyon arches, rail fence, the steed in a gold rim light
   const [wcx,wcy]=[(WIN[0]+1.35)*500,(1.1-WIN[1])*500],wx=wcx-WW*250,wy=wcy-WH*250,ww=WW*500,wh=WH*500
   a.save();path(wcx,wcy,ww,wh,win);a.clip()
   const sky=a.createLinearGradient(0,wy,0,wy+wh*.7);sky.addColorStop(0,'#34296e');sky.addColorStop(.5,'#8b5aa3');sky.addColorStop(1,'#f3a76a')
   a.fillStyle=sky;a.fillRect(wx,wy,ww,wh)
   for(const [mx,my,r] of [[wcx-90,wy+170,34],[wcx+30,wy+250,22]]){a.fillStyle='#f6edd6';a.beginPath();a.arc(mx,my,r,0,tau);a.fill();a.fillStyle='#5a3f8f';a.beginPath();a.arc(mx+r*.45,my-r*.2,r*.92,0,tau);a.fill()}
   a.fillStyle='#7a4458';a.beginPath();a.moveTo(wx,wy+wh*.66);a.lineTo(wx+ww*.2,wy+wh*.5);a.lineTo(wx+ww*.42,wy+wh*.5);a.lineTo(wx+ww*.5,wy+wh*.58);a.lineTo(wx+ww*.78,wy+wh*.55);a.lineTo(wx+ww,wy+wh*.46);a.lineTo(wx+ww,wy+wh*.8);a.lineTo(wx,wy+wh*.8);a.fill()
   a.fillStyle='#552c4a';a.fillRect(wx+ww*.05,wy+wh*.6,ww*.3,wh*.2);a.fillRect(wx+ww*.65,wy+wh*.56,ww*.3,wh*.24)
   a.fillStyle='#c9885f';a.beginPath();a.arc(wx+ww*.2,wy+wh*.68,ww*.07,PI,0);a.fill();a.beginPath();a.arc(wx+ww*.8,wy+wh*.66,ww*.07,PI,0);a.fill()   // arches
   a.fillStyle='#a85a3a';a.fillRect(wx,wy+wh*.74,ww,wh*.3);a.fillStyle='#7a3d34';a.fillRect(wx,wy+wh*.9,ww,wh*.2)
   a.strokeStyle='#3d2438';a.lineWidth=9;for(const y of [.77,.82])a.strokeRect(wx-20,wy+wh*y,ww+40,0.1)
   a.lineWidth=12;for(let i=0;i<5;i++){a.beginPath();a.moveTo(wx+ww*(.04+i*.23),wy+wh*.74);a.lineTo(wx+ww*(.04+i*.23),wy+wh*.88);a.stroke()}
   steed2d(a,wcx+8,wy+wh*.62,168,GOLD);steed2d(a,wcx,wy+wh*.63,168,'#24142f')
   a.restore()
 },...F(0,0,.053),2.7,2.2,A)
 // gold trim ring round the window: two stacked outlines, proud of the face
 slab(win.map(([u,v])=>[u*1.09+WIN[0],v*1.06+WIN[1]]),.05,GOLD,...F(0,0,.05),A,win.map(([u,v])=>[u+WIN[0],v+WIN[1]]).reverse())
 // panel edge trim: a thin brass lip on the top edge only (the outline of #88 is dropped)
 put('box',...F(0,1.12,.01),2.74,.04,.14,GOLD,0,A,0)
 // polish2: a plum skirt under the panel (y 0.1 to 1.5) is the dark ground the gold steed reads against; the bare lavender screen matched its grey value
 put('box',...F(0,-1.85,.0),2.7,1.5,.1,'#3a2352',0,A,0);put('box',...F(0,-1.1,.0),2.74,.04,.12,GOLD,0,A,0)
 // hero steed: gold statue on a plum stone plinth in front of the emblem half, head west
 const G=frame(PX,FY,PZ,A),top=FY+.4,SU=-.6,SW=1.0                // statue: u -.6 (the emblem half), 1.0 m in front of the panel
 put('box',...G(SU,.2,SW),.95,.4,.7,'#4a3260',0,A,0);put('box',...G(SU,top-FY+.01,SW),1.0,.04,.75,GOLD,0,A,0)
 steed3d(...G(SU,top-FY+.46,SW),A,.46,'#e2b54a')
 sign('Twinmoon Ridge',...G(SU,.2,SW+.355),.82,.15,PLUM,A,CREAM)       // on the plinth's front face (it faced into the plinth before polish2)
 // a rail fence stub between the statue and the screen echoes the window
 for(const du of [-.55,0,.55])put('post',...G(SU+du,.28,.25),.025,.28,.025,'#c9a24a')
 put('box',...G(SU,.42,.25),1.3,.03,.03,'#c9a24a',0,A,0);put('box',...G(SU,.3,.25),1.3,.03,.03,'#c9a24a',0,A,0)
}

// ---------------------------------------------------------------------------------------------------------------------
// 090-094  FUZZWICK PROVISIONS (was Buck Wild Provisions). Camp pantry table at x 29.3-31.9, z 38.0-38.8 (just north of the
//   Adventure Club tent, Canyon Daypack and SipZip). Mascot placeholder stands at its west end (28.95, 38.4; polish2 moved it 0.45 m east so the bonsai plaque is clear).
// ---------------------------------------------------------------------------------------------------------------------
const FUR='#f1dfbf', FUR2='#fff3d6', SADDLE='#6d8fa6', TEAL='#5ee6d3', AMB='#ffb845'
function fuzzwick(){
 const {put,tube,beam,sign}=ctx
 // ---- the mascot: fluffy alien, crossed eyes on the nose pod (#91), spoon across the muzzle and a sack on the head (#94)
 const A=PI,F=frame(28.95,FY,38.4,A),R=(k,u,v,w,rx,ry,rz,c,lit=false,rot=0)=>put(k,...F(u,v,w),rx,ry,rz,c,0,A,rot,lit)
 for(const s of [-1,1]){R('round',s*.2,.07,.07,.14,.08,.17,FUR);R('round',s*.38,.6,.24,.1,.12,.1,FUR2)}                      // feet, paws
 R('round',0,.6,0,.42,.5,.36,FUR);R('round',0,.5,.2,.3,.36,.2,FUR2);R('round',-.02,.84,-.12,.3,.2,.2,SADDLE)                  // body, belly, saddle
 R('round',0,1.25,0,.4,.34,.34,FUR);R('round',-.12,1.4,-.1,.22,.12,.2,SADDLE)                                                 // head, cap patch
 for(const s of [-1,1])R('round',s*.28,1.15,.15,.2,.17,.2,FUR)                                                                // cheeks
 R('round',0,1.15,.33,.17,.13,.17,FUR2)                                                                                       // muzzle
 R('seed',0,1.31,.5,.07,.045,.05,AMB,true)                                                                                    // glow-bean nose pod
 for(const s of [-1,1]){
   R('seed',s*.15,1.39,.3,.09,.1,.04,'#fffaf0')                                                                               // eye whites
   R('seed',s*.105,1.345,.335,.04,.04,.03,'#1b1020')                                                                          // pupils turned in and down: cross-eyed on the nose
   tube([F(s*.2,1.5,0),F(s*.28,1.7,-.02),F(s*.4,1.92,-.02),F(s*.46,2.1,-.02)],.035,FUR,false,true)                           // antenna tufts for ears
   R('seed',s*.46,2.12,-.02,.065,.065,.065,TEAL,true)
 }
 beam(F(-.52,1.09,.45),F(.5,1.09,.45),.016,'#b8743a');R('round',.62,1.09,.45,.1,.075,.02,'#b8743a')                          // wooden spoon in the grin
 R('box',0,1.07,.48,.2,.012,.02,'#3b1d2e')
 R('round',0,1.73,0,.2,.17,.17,'#e8d9b0');R('round',0,1.9,0,.07,.07,.07,'#e8d9b0');R('seed',.03,1.82,.12,.04,.04,.04,'#d97a2b')   // sack, knot, twine
 for(let k=0;k<14;k++){const t=k/14*tau;R('round',cos(t)*.44,1.0+rnd(k)*.5+sin(t)*.05,sin(t)*.25,.1,.09,.1,k%3?FUR:FUR2)}      // fluff
 sign('Fuzzwick · mascot placeholder',...F(0,.2,.4),.9,.15,'#2a1a3d',A,'#ffe9a8')
 // ---- camp pantry table: 2.6 m long, wood top, dark body, back board on two posts
 const T0=frame(30.6,FY,38.4,A),TB=(k,u,v,w,rx,ry,rz,c,lit=false)=>put(k,...T0(u,v,w),rx,ry,rz,c,0,A,0,lit)
 TB('box',0,.4,0,2.5,.8,.8,'#3b2a33');TB('box',0,.83,0,2.6,.06,.9,WOOD)
 // Two-faced board (polish3): the plate material is double sided, so the single plane showed mirrored text to anyone south of the table
 // (the official High Orchard view stands south of it). Each face is its own plane, 3 cm apart, turned to read from its own side.
 const board=(key,dw,yaw)=>plate(key,1024,300,(a,w,h)=>{
   a.fillStyle='#1d1a1a';a.fillRect(0,0,w,h);a.strokeStyle='#e5472b';a.lineWidth=10;a.strokeRect(14,14,w-28,h-28);a.strokeStyle=GOLD;a.lineWidth=4;a.strokeRect(30,30,w-60,h-60)
   a.fillStyle='#f4e9cc';a.textAlign='center';a.textBaseline='middle';a.font='bold 140px Georgia, serif';a.letterSpacing='4px';a.fillText('FUZZWICK',w/2,112,880)
   a.fillStyle='#c9c4b4';a.font='bold 60px Georgia, serif';a.letterSpacing='22px';a.fillText('PROVISIONS',w/2+8,208,760)
 },...T0(0,1.8,dw),2.1,.62,yaw)
 board('fuzzwick-board',-.38,A)                  // north face, reads from the camp row and the atrium
 board('fuzzwick-board-back',-.41,A+PI)          // south face, reads from the threshold and the official High Orchard view
 put('box',...T0(0,1.8,-.395),2.12,.64,.02,'#1d1a1a',0,A,0)   // thin dark core between the faces
 for(const u of [-1.0,1.0])beam(T0(u,.83,-.38),T0(u,1.5,-.38),.025,'#3b2a33')
 // Emberbean jars (alien "coffee"): glowing ember-orange beans, black lid with a red band
 for(const [u,i] of [[-1.0,0],[-.76,1],[-.52,2]]){
   TB('post',u,.99,0,.11,.26,.11,'#bfe6e6');TB('post',u,.97,0,.09,.2,.09,i%2?'#ff5d3a':'#ff9a2e',true)
   TB('post',u,1.14,0,.115,.04,.115,'#1c1c24');TB('post',u,1.07,0,.118,.012,.118,'#e5472b')
   TB('box',u,1.0,.12,.12,.09,.01,'#f4e9cc')
 }
 sign('Emberbean',...T0(-.76,.96,.14),.5,.11,'#1d1a1a',A,'#ffb845')
 // Swirlcrumb loaves (alien "bread"): lilac loaves scored with a spiral, in a wicker basket
 TB('post',-.05,.89,0,.3,.07,.3,'#a8793d')
 for(const [u,w,r] of [[-.2,-.06,0],[.04,.05,.5],[.02,-.1,-.4]]){
   TB('round',u,.98,w,.17,.08,.09,'#d7c3f0');TB('round',u,1.02,w,.12,.04,.065,'#b79ae0')
   tube([T0(u-.1,1.06,w),T0(u-.04,1.09,w+.03),T0(u+.04,1.09,w-.03),T0(u+.1,1.06,w)],.007,'#fff6e0',false,true)
 }
 sign('Swirlcrumb',...T0(-.05,.86,.31),.46,.1,'#1d1a1a',A,'#d7c3f0')
 // the skillet nap (#93, fixed): one clear pose. The body fills the pan, the head rests on the front rim, one paw hangs over it
 // and the other tucks under the chin, the tail curls round the back, a sack for a pillow. Handle points to the viewer's right.
 TB('post',.75,.9,0,.3,.06,.3,IRON);TB('post',.75,.935,0,.26,.04,.26,'#33343b');beam(T0(1.02,.93,0),T0(1.28,.95,0),.028,IRON);TB('round',1.31,.95,0,.04,.04,.04,IRON)
 TB('round',.75,1.0,-.02,.2,.1,.17,FUR);TB('round',.72,1.08,-.08,.13,.04,.12,SADDLE)
 TB('round',.88,.99,.04,.1,.05,.07,'#e2cf9a')
 TB('round',.7,1.04,.2,.13,.11,.12,FUR);TB('round',.7,1.0,.26,.07,.05,.06,FUR2)
 TB('seed',.7,1.075,.3,.03,.02,.02,AMB,true)
 for(const s of [-1,1]){TB('box',.7+s*.055,1.08,.31,.05,.01,.01,'#2a1740');tube([T0(.7+s*.1,1.12,.18),T0(.7+s*.14,1.22,.15),T0(.7+s*.2,1.3,.15)],.014,FUR,false,true)}
 TB('round',.62,.95,.33,.07,.04,.055,FUR2);TB('round',.82,.93,.3,.05,.035,.05,FUR2)
 tube([T0(.58,.98,-.12),T0(.5,1.0,-.15),T0(.46,1.04,-.08)],.025,'#6d8fa6',false,true)
}

// ---------------------------------------------------------------------------------------------------------------------
// 105-106  TALLYMARK PRESS (was Field Office Press). A small three-tier rack beside the camp table, north of the tent, at
//   (32.9, 38.3). Covers use #105's stacked masthead, red band with the italic word, grey swatch strip and crosshair, and
//   its black card with red and blue offset shadows; the person and the creature of #104 and #106 are left out.
// ---------------------------------------------------------------------------------------------------------------------
function tallymark(){
 const {put,beam,box}=ctx,A=-PI/2,F=frame(20.3,FY,36.5,A)           // polish2: on the plaza beside the Twinmoon panel, facing west
 const cover=(i)=>(a,w,h)=>{
   a.fillStyle='#0b0b0d';a.fillRect(0,0,w,h)
   a.fillStyle='#1d4fe0';a.fillRect(14,14,w-14,h-14);a.fillStyle='#f0391f';a.fillRect(0,0,w-14,h-14);a.fillStyle='#f4efe3';a.fillRect(6,6,w-26,h-26)
   a.fillStyle='#111113';a.fillRect(12,12,w-38,h*.46)
   a.fillStyle='#f4efe3';a.textAlign='left';a.textBaseline='alphabetic';a.font='bold 66px Georgia, serif';a.fillText('Tally',26,72);a.fillText('mark',26,132)
   a.fillStyle=['#f0391f','#f7c21e','#35b8b0'][i%3];a.fillRect(12,h*.46+12,w-38,h*.2)
   a.fillStyle='#111113';a.font='italic bold 62px Georgia, serif';a.fillText('Press',w*.34,h*.46+h*.15+14)
   a.fillStyle='#c9c6bf';a.fillRect(12,h*.66+12,w-38,h*.34-30)
   for(let k=0;k<4;k++){a.fillStyle=`rgb(${190-k*45},${190-k*45},${190-k*45})`;a.fillRect(26+k*26,h*.66+28,26,24)}
   a.strokeStyle='#111113';a.lineWidth=3;a.beginPath();a.arc(w-70,h*.66+44,16,0,tau);a.moveTo(w-94,h*.66+44);a.lineTo(w-46,h*.66+44);a.moveTo(w-70,h*.66+20);a.lineTo(w-70,h*.66+68);a.stroke()
   a.fillStyle='#111113';a.font='bold 20px sans-serif';a.fillText('No. '+(72+i),w-110,h-28)
 }
 box(...F(0,.03,.02),.86,.06,.5,'#222226');for(const u of [-.36,.36])beam(F(u,.04,-.02),F(u,1.42,-.02),.016,'#222226')
 for(const [t,v] of [[0,1.0],[1,.7],[2,.4]]){
   box(...F(0,v-.015,.07),.8,.03,.1,'#222226')
   for(let k=0;k<3;k++)plate('tally-'+(k+t)%3,240,320,cover((k+t)%3),...F(-.25+.25*k,v+.15,.08),.22,.3,A,-.18)
 }
 plate('tally-head',512,120,(a,w,h)=>{a.fillStyle='#111113';a.fillRect(0,0,w,h);a.fillStyle='#f0391f';a.fillRect(w*.58,0,w*.42,h);a.fillStyle='#f4efe3';a.textBaseline='middle';a.font='bold 68px Georgia, serif';a.fillText('Tallymark',16,h/2,280)
   a.fillStyle='#111113';a.font='italic bold 68px Georgia, serif';a.fillText('Press',w*.62,h/2,170)},...F(0,1.52,0),.74,.17,A)
}

// ---------------------------------------------------------------------------------------------------------------------
// 098-099, 103  PLANT SECTION in A4's open west half: Rootlight bloom bench, leaf-badge placeholder, frond spiral planter.
//   polish2: bench centre (28.6, 40.2), spiral planter r 0.85 at (27.2, 40.2), badge pole at (28.6, 41.35) (were inside the lamp alcove).
//   Complements the garden seat's tall Rootlight glass case in the north bay (34.0, 50.5): that is one retail unit, this is
//   a bed of blooms; and its Stillgrove brass inlay passes 0.85 m clear to the south (z <= 42.2).
// ---------------------------------------------------------------------------------------------------------------------
function plants(){
 // polish2: the whole section moved out of the lamp alcove to the south side of the threshold corridor. Each piece is authored at its
 // old spot and shifted: the spiral planter to (27.2, 40.2), the bench to (28.6, 40.2) and the badge pole to (28.6, 41.35).
 let DX=0,DZ=0
 const sh=p=>[p[0]+DX,p[1],p[2]+DZ]
 const put=(k,x,y,z,...r)=>ctx.put(k,x+DX,y,z+DZ,...r),box=(x,y,z,...r)=>ctx.box(x+DX,y,z+DZ,...r)
 const tube=(pts,...r)=>ctx.tube(pts.map(sh),...r),beam=(a,b,...r)=>ctx.beam(sh(a),sh(b),...r)
 const sign=(t,x,y,z,...r)=>ctx.sign(t,x+DX,y,z+DZ,...r),slabS=(pts,d,c,x,y,z,a,...r)=>slab(pts,d,c,x+DX,y,z+DZ,a,...r)
 const A=-PI/2
 DX=.8;DZ=-5.9
 // ---- #98 Rootlight bloom bench: soil bed with seven stemmed three-petal blooms facing west (the Attic threshold side)
 put('box',27.8,FY+.25,46.1,.9,.5,1.8,'#d6c39f');put('box',27.8,FY+.52,46.1,.96,.05,1.86,'#d9a93c')
 put('box',27.8,FY+.57,46.1,.8,.08,1.7,'#4a3020');put('round',27.8,FY+.62,46.1,.34,.07,.8,'#3d281a')
 for(const [i,z,h] of [[0,45.45,.8],[1,45.75,1.25],[2,46.1,.95],[3,46.4,1.5],[4,46.7,1.05],[5,45.6,1.1],[6,46.55,.7]]){
   const x=27.7+.18*(i%2),y0=FY+.62,top=y0+h,F=frame(x-.03,top,z,A)
   tube([[x,y0,z],[x+.02,y0+h*.5,z+.04*(i%3-1)],[x-.03,top,z]],.022,'#3a8b4a',false,true)
   put('round',x,y0+h*.42,z-.12,.13,.022,.05,'#2f8a4a',0,0,-.4);put('round',x,y0+h*.55,z+.12,.12,.022,.05,'#2f8a4a',0,0,.4)
   for(let p=0;p<3;p++){const t=PI/2+p*tau/3;put('round',...F(cos(t)*.075,sin(t)*.075,.0),.09,.05,.022,'#ec4c9c',0,A,t)}
   put('seed',...F(0,0,.03),.035,.035,.03,'#ff9a2f',0,0,0,true)
 }
 // trowel stand-in (the Earth-style trowel of #99 is pending): a grey rod and flat blade in the soil
 beam([27.95,FY+.62,45.35],[27.95,FY+.92,45.35],.017,'#8b8b94');put('tri',27.95,FY+.6,45.35,.08,.14,.012,'#a6a6af',0,A,0)
 sign('Rootlight',27.33,FY+.3,46.1,1.1,.2,'#2f6c4f',A,'#ffe9a8')
 DX=.8;DZ=-5.8
 // ---- #99 leaf badge placeholder: silhouette only (a curled leaf, a flower at top right, a tool at top left, a banner, roots)
 const bx=27.8,bz=47.15,by=FY+2.15,B=frame(bx-.06,by,bz,A)
 beam([bx,FY+.05,bz],[bx,by+.5,bz],.035,'#5a4a2a')
 const leaf=lens(.9,1.3,16,7).map(([u,v])=>[u+.12*(v+.65)*(v+.65)*.5,v])
 slabS(leaf,.05,'#1f5a35',...B(0,0,0),A);slabS(leaf.map(([u,v])=>[u*.86,v*.9]),.015,'#2d6e46',...B(0,0,.05),A)
 put('round',...B(.13,.3,.075),.15,.15,.025,'#ec4c9c',0,A,0);put('seed',...B(.13,.3,.09),.05,.05,.03,'#ff9a2f',0,A,0,true)
 beam(B(-.32,.18,.07),B(-.2,.4,.07),.02,'#8b8b94');put('tri',...B(-.36,.1,.07),.1,.16,.012,'#a6a6af',0,A,.5)
 sign('Name pending',...B(0,-.16,.07),.66,.13,'#e9dbb5',A,'#2a1d18')
 for(const dx of [-.14,0,.14])beam(B(dx,-.34,.06),B(dx*1.7,-.52,.06),.012,AMB_ROOT)
 DX=-.6;DZ=-3.7
 // ---- #103 frond spiral planter: a bark drum carrying a lid tilted 32 degrees towards the threshold, three turns of fronds
 //      swept along a spiral on dark soil, amber core. Tilting lets the spiral read from cart height.
 const cx=27.8,cz=43.9,lc=[cx,FY+.7,cz],be=.56,e1=[cos(be),sin(be),0],nn=[-sin(be),cos(be),0]
 const at=(a1,b1,h=0)=>[cx+a1*e1[0]+h*nn[0],lc[1]+a1*e1[1]+h*nn[1],cz+b1]
 put('post',cx,FY+.31,cz,.45,.62,.45,'#6b4a2e')
 for(let k=0;k<8;k++)put('stone',cx+cos(k*.785)*.44,FY+.12+.2*(k%2),cz+sin(k*.785)*.44,.12,.12,.1,'#7a5636',0,k)
 const lid=orient(e1,nn)
 put('post',...lc,.82,.07,.82,'#6b4a2e',lid);put('post',...at(0,0,.04),.76,.03,.76,'#3d281a',lid)
 const GR=['#e8c53a','#b9c83a','#7fb53a','#4b9a3a','#2f7d3f'],pts=[]
 for(let i=0;i<40;i++){
   const th=i*.34,r=.06+.05*th,a1=cos(th)*r,b1=sin(th)*r,ph=th+PI/2,col=GR[Math.min(4,Math.floor(r/.7*4.99))]
   pts.push(at(a1,b1,.07))
   for(const side of [-1,1]){
     const d=ph+side*1.0,L=.08+.3*r,da=cos(d),db=sin(d)
     const dir=[da*e1[0]+.2*nn[0],da*e1[1]+.2*nn[1],db],ax=[-db*e1[0],-db*e1[1],da]
     put('tri',...at(a1,b1,.075+.012*side),.12,L,.012,col,orient(ax,dir))
   }
 }
 tube(pts,.014,'#6f9a2f',false,true)
 put('seed',...at(0,0,.1),.09,.05,.09,'#ffb845',lid,0,0,true)
 sign('Spiral fern · working name',27.33,FY+.28,cz,.8,.15,'#3a2a1a',A,'#ffe9a8')
}
const AMB_ROOT='#f2b36a'


// ---------------------------------------------------------------------------------------------------------------------
// 126-128 PACKIER and 134-136 RAVINE CLUB daypack line, 153-154 ZIPZAP CAMP GOODS. A backpack nook on the Attic plaza just
//   south of the Mudberry yard, between the Ridge screen (x 20.6-21.25) and the Stem & Soil stone, opening north.
//   Plinth x 21.45-22.85, z 36.5-37.5: hero Ravine Club daypack on the upper step, a smaller rust pack and the Packier P pack
//   on the lower step. The pack front keeps #134's signature: a cobalt river that is also the zipper, from a dark arch to the pull.
//   The ZipZap fold-out campsite hangs on the east face of the Ridge screen (x 21.3, z 37.0-38.4, y +1.1..+2.0), facing east.
// ---------------------------------------------------------------------------------------------------------------------
// The #134 Ravine Club daypack, shared with the garden seat's trail-wall camp (polish3): body, lower pocket, olive base, handle, straps,
// side pockets, strata ridges, the cobalt river that is also the zipper (dark arch to pull) and the little river patch. s scales the pack;
// a is the plan yaw as sign() uses it (PI faces north, -PI/2 faces west).
export function daypack(x,y,z,s,c1,c2,c3,A=PI){
 const {put,tube}=ctx,RIV='#1f7ad8'
 const L=frame(x,y,z,A),W=(u,v)=>.2*s*Math.sqrt(Math.max(0,1-(u/(.3*s))**2-((v-.5*s)/(.45*s))**2))
 put('round',...L(0,.5*s,0),.3*s,.45*s,.2*s,c1,0,A,0)
 put('round',...L(0,.22*s,.1*s),.26*s,.19*s,.13*s,c2,0,A,0);put('round',...L(0,.07*s,.02*s),.28*s,.08*s,.19*s,c3,0,A,0)
 tube([L(-.08*s,.9*s,0),L(-.08*s,1.03*s,0),L(.08*s,1.03*s,0),L(.08*s,.9*s,0)],.018*s,c3,false,true)
 for(const k of [-1,1]){
   tube([L(k*.13*s,.85*s,-.15*s),L(k*.2*s,.5*s,-.27*s),L(k*.12*s,.1*s,-.17*s)],.022*s,c3,false,true)
   put('round',...L(k*.3*s,.27*s,0),.06*s,.15*s,.13*s,c3,0,A,0)
 }
 for(const [v0,k] of [[.74,0],[.58,1],[.4,2]]){
   const pts=[];for(let i=0;i<=6;i++){const u=(-.24+i*.08)*s,v=(v0+.04*sin(i*1.1+k*2))*s;pts.push(L(u,v,W(u,v)+.01*s))}
   tube(pts,.013*s,k===2?'#c0561f':'#f08a3c',false,true)
 }
 const rv=[[-.12,.83],[.06,.73],[-.09,.62],[.08,.5],[.15,.36],[.2,.23]].map(([u,v])=>L(u*s,v*s,W(u*s,v*s)+.014*s))
 tube(rv,.019*s,RIV,false,true)
 put('round',...L(-.13*s,.85*s,W(-.13*s,.85*s)+.01*s),.045*s,.05*s,.01*s,'#14142a',0,A,0)               // the dark arch the river leaves
 put('box',...L(.2*s,.2*s,W(.2*s,.2*s)+.025*s),.03*s,.055*s,.012*s,'#c9ccd2',0,A,0)                        // zipper pull
 tube([L(.2*s,.19*s,W(.2*s,.2*s)+.03*s),L(.22*s,.1*s,W(.2*s,.2*s)+.05*s)],.007*s,'#efe0c0',false,true)
 put('round',...L(-.08*s,.12*s,.19*s),.05*s,.03*s,.01*s,'#8a8a2a',0,A,0)                                   // the little river patch
}

function packs(){
 const {put,box,tube,beam,sign}=ctx,A=PI,F=frame(22.15,FY,36.5,A)
 const OR='#e8731f',RUST='#9c3a20',OLIVE='#6b6b2f',RIV='#1f7ad8'
 // navy stand, canyon strata bands and the cobalt river down the back panel
 put('box',...F(0,1.3,.04),1.4,2.6,.08,'#1b2a4a',0,A,0)
 // polish3, grayscale: a pale sand canvas board and cream trim on the stand, behind the packs. The black-outlined cobalt P and the orange packs
 // were dark on dark navy; the pack colours are unchanged, only what they stand against is lighter.
 put('box',...F(0,.87,.092),1.3,1.14,.02,'#e6dab4',0,A,0);put('box',...F(0,1.46,.1),1.34,.03,.03,'#efe3c4',0,A,0)
 for(const sx of [-1,1])put('box',...F(sx*.67,.87,.1),.03,1.2,.03,'#efe3c4',0,A,0)
 const bands=[[2.3,'#e88a3c'],[2.12,'#d9702a'],[1.94,'#c0561f'],[1.76,RUST],[1.58,'#7a2a1c']]
 bands.forEach(([h,c],k)=>{
   const top=[];for(let i=0;i<=12;i++)top.push([-.66+i*.11,h+.07*sin(i*.9+k*1.7)])
   slab([[-.66,1.45],[.66,1.45],...top.slice().reverse()],.03,c,...F(0,0,.085+.012*k),A)
 })
 tube([F(.3,2.45,.14),F(.05,2.2,.14),F(.3,1.95,.14),F(-.1,1.7,.14),F(.15,1.5,.14)],.03,RIV,false,true)
 plate('ravine-logo',512,200,(a,w,h)=>{
   a.clearRect(0,0,w,h);a.textAlign='center';a.textBaseline='middle'
   a.fillStyle='#e8731f';a.strokeStyle='#7a2a1c';a.lineWidth=8;a.font='bold 120px Georgia, serif';a.strokeText('Ravine',w/2,80,470);a.fillText('Ravine',w/2,80,470)
   a.strokeStyle=RIV;a.lineWidth=14;a.lineCap='round';a.beginPath();a.moveTo(40,120);a.bezierCurveTo(150,70,250,170,330,120);a.bezierCurveTo(400,80,440,110,480,70);a.stroke()
   a.fillStyle='#8a8a2a';a.strokeStyle='#4a4a18';a.lineWidth=6;a.font='bold 66px Georgia, serif';a.strokeText('CLUB',w/2,160,260);a.fillText('CLUB',w/2,160,260)
 },...F(0,2.35,.125),1.3,.5,A,0,true)
 // stepped plinth in canyon sandstone
 put('box',...F(0,.11,.55),1.4,.22,.9,'#c0561f',0,A,0);put('box',...F(0,.33,.45),1.1,.22,.55,'#d9702a',0,A,0)
 put('box',...F(0,.225,1.01),1.42,.03,.03,GOLD,0,A,0)
 daypack(...F(0,.44,.3),1.0,OR,RUST,OLIVE)
 daypack(...F(-.46,.22,.72),.55,RUST,'#7a2a1c',OLIVE)
 // Packier P pack (#126): a cobalt P with a black outline, lime patch, orange strap and buckled pouch
 const P=frame(22.15-.42,FY+.22,36.5+.72,A),sc=.85,[px,,pz]=P(0,0,0)
 const Po=[[-.3,0],[-.02,0],[-.02,.3],[.12,.3],[.27,.38],[.32,.55],[.27,.72],[.12,.8],[-.22,.8],[-.3,.74]].map(([u,v])=>[u*sc,v*sc])
 const Ph=[[-.02,.47],[.08,.47],[.14,.55],[.08,.63],[-.02,.63]].map(([u,v])=>[u*sc,v*sc])
 slab(Po.map(([u,v])=>[u*1.09,v*1.05-.02]),.12,'#151518',px,FY+.22,pz,A,Ph.map(([u,v])=>[u*.9,v]).reverse())
 slab(Po,.13,'#1f3fd6',px,FY+.22,pz,A,Ph.slice().reverse())
 put('tri',...P(.15,.64,.135),.12,.08,.01,'#c8f03a',0,A,.3)
 box(...P(-.44*sc,.12,.06),.2,.17,.06,'#ff7a1a',0,A,0);for(const du of [-.04,.04])box(...P(-.44*sc+du,.15,.1),.022,.05,.012,'#151518',0,A,0)
 tube([P(-.44*sc,.2,.07),P(-.4*sc,.5,.08),P(-.14*sc,.52,.1),P(0,.6,.12)],.014,'#ff7a1a',false,true)
 box(...P(-.03,.34*sc,.12),.05,.05,.012,'#151518',0,A,0)
 plate('packier-name',256,110,(a,w,h)=>{a.fillStyle='#ff7a1a';a.fillRect(0,0,w,h);a.textAlign='center';a.textBaseline='middle';a.font='bold 66px Georgia, serif'
   ;[['P','#1f3fd6'],['a','#7a3fd0'],['c','#2fa84f'],['k','#f7c21e'],['i','#d93a8f'],['e','#1f3fd6'],['r','#2fa84f']].forEach(([ch,c],i)=>{a.fillStyle=c;a.strokeStyle='#151518';a.lineWidth=5;a.strokeText(ch,28+i*33,56);a.fillText(ch,28+i*33,56)})},...P(.1,.045,.2),.4,.17,A,-.5)
 sign('Ravine Club daypacks · Packier',...F(0,.1,1.03),1.3,.14,'#2a1a3d',A,'#ffe9a8')

 // ---- #153-154 ZipZap fold-out campsite: a navy pouch opened flat like a book, with a zip border, olive carry loops,
 //      a quilted tent, orange sleeping bag, olive bottle, brass compass, three stitched trails, ring trees, a stone arch and pods.
 const Z=frame(21.3,FY+1.55,37.7,PI/2),ZA=PI/2,Zp=(k,u,v,w,rx,ry,rz,c,lit=false,rot=0)=>put(k,...Z(u,v,w),rx,ry,rz,c,0,ZA,rot,lit)
 Zp('box',0,0,.005,1.62,1.12,.02,'#efe3c4')                                                                                  // polish3: cream mat behind the navy pouch (grayscale edge)
 Zp('box',0,0,.02,1.5,1.0,.04,'#1b2a4a')
 for(const [u,v,w,h] of [[-.7,0,.02,.9],[.7,0,.02,.9]])Zp('box',u,v,.04,.025,h,.01,'#efe3c4')
 beam(Z(-.72,.46,.045),Z(.72,.46,.045),.008,'#efe3c4');beam(Z(-.72,-.46,.045),Z(.72,-.46,.045),.008,'#efe3c4');Zp('box',0,0,.045,.012,.9,.01,'#efe3c4')   // zip border in cream (was near-black)
 for(const s of [-1,1]){tube([Z(s*.75,.3,.02),Z(s*.88,.2,.02),Z(s*.88,-.2,.02),Z(s*.75,-.3,.02)],.03,'#7f8a35',false,true);Zp('box',s*.75,.38,.05,.05,.08,.02,'#ff7a1a')}
 Zp('round',-.5,.04,.08,.1,.25,.05,'#f0742a',false,-.55);Zp('round',-.62,.22,.09,.075,.08,.045,'#2a62d0')                              // sleeping bag and blue hood
 Zp('tri',-.2,.12,.12,.34,.24,.24,'#1f3f8a');Zp('tri',-.2,.12,.2,.22,.17,.02,'#efe3c4')                                                  // tent: navy roof, cream front
 Zp('post',-.66,-.12,.08,.045,.2,.045,'#6b7f2a');Zp('box',-.66,-.14,.12,.04,.05,.01,'#ff7a1a')                                         // bottle
 const disc=orient([0,0,1],[1,0,0])                                                                                       // discs standing on the board, facing east
 put('post',...Z(-.42,-.3,.07),.09,.02,.09,'#d9a93c',disc);put('post',...Z(-.42,-.3,.082),.075,.012,.075,'#efe3c4',disc);Zp('box',-.42,-.3,.09,.012,.07,.01,'#d93a2a',false,.6)   // compass
 tube([Z(-.5,-.38,.07),Z(-.56,-.46,.08),Z(-.62,-.42,.08)],.01,'#ff7a1a',false,true)
 for(const [c,pts] of [['#f7c21e',[[-.36,-.28],[-.2,-.2],[-.05,-.12],[.1,.05],[.26,.18]]],['#2a7fd6',[[-.34,-.31],[-.1,-.28],[.05,-.2],[.2,-.08],[.42,.0]]],['#ff7a1a',[[-.34,-.34],[-.1,-.36],[.1,-.3],[.28,-.22],[.4,-.2]]]])
   tube(pts.map(([u,v])=>Z(u,v,.055)),.009,c,false,true)                                                                              // stitched trails
 for(const [u,v] of [[.3,.3],[.43,.34],[.54,.27],[.42,.2]]){put('post',...Z(u,v,.06),.075,.025,.075,'#6b7f2a',disc);put('seed',...Z(u,v,.075),.03,.03,.02,AMB,0,ZA,0,true)}   // ring trees with amber beads
 Zp('half',.38,-.04,.07,.28,.28,.05,'#8a8a92');Zp('half',.38,-.04,.09,.15,.15,.05,'#1b2a4a')                                           // stone arch
 for(const [u,v,r] of [[.2,-.25,.4],[.34,-.27,0],[.48,-.24,-.4]]){Zp('round',u,v,.08,.07,.055,.03,'#f0742a',false,r);Zp('seed',u,v,.1,.02,.02,.015,'#efe3c4')}   // orange pods with cream beads
 plate('zipzap-name',512,170,(a,w,h)=>{a.fillStyle='rgba(0,0,0,0)';a.clearRect(0,0,w,h);a.textAlign='center';a.textBaseline='middle';a.font='bold 120px Georgia, serif'
   ;[['Z','#f0742a'],['i','#2a62d0'],['p','#f7c21e'],['Z','#2fa84f'],['a','#f0742a'],['p','#2a62d0']].forEach(([ch,c],i)=>{a.fillStyle=c;a.strokeStyle='#14201a';a.lineWidth=8;a.strokeText(ch,56+i*80,66);a.fillText(ch,56+i*80,66)})
   a.fillStyle='#e8e1c8';a.fillRect(120,118,280,42);a.fillStyle='#14201a';a.font='bold 30px sans-serif';a.fillText('CAMP GOODS',w/2,140)},...Z(0,.68,.03),.9,.3,ZA,0,true)
}

export default function build(){
 ctx.group(GN)
 twinmoon();fuzzwick();tallymark();plants();packs()
}
