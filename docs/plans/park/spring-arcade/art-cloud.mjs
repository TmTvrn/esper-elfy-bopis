// Art Room (#45) seat: art-cloud. Called once from boh.mjs before ctx.finish(). Coordinates: x, height, north (plan metres).
// A3 Cloud Room, Attic (level 2), x -40..-26, z 17..36, floor finish y 12.08, ceiling 5.8 m. Group names carry the level suffix 2:
// 'cloud2' by day and 'night2' for the lamps and pools the Night button shows.
// Decisions carried here (coordination/art-room/applied/cloud.md):
//   Studio 105 Prismmilk Pellune (salvage-element: the creature only): the 1.6 m hero plush on the rim of the reading pit, facing the south doorway.
//   Products 296 Baby Muscles (keep as drawn): green alien with the flexed arm, hanging card and ring handle, as a big package on a felt panel.
//   Products 312 + 314 Nibbin (style reference): deep-scoop soft rubber bowls in yellow, green, purple and salmon on a purple plinth. Not a toy.
//   Products 303 Fuzzy Theory (crop the creature): the patchwork plush on a felt perch in the plush section.
//   Products 331 Snugbug Home (rework the cushions, explore a pillow fort) and 333 Soft Apocalypse (soft blocks, F fixed so it no longer reads as E):
//     a PILLOW FORT of nap cushions with the soft blocks beside it, in the den near the plush and the reading nooks. 332 and 334 (logos) retired.
// Plus the Opus brief (seat A, Pellune Den): a layered cloud canopy over a reading pit with cushion steps, three child-height nooks on the west
// edge, nest rims along the stock runs and warm low lamps for night.
import * as T from 'three'
import {V,ctx,cos,sin,tau} from './model.mjs'
import bmLetters from './logos/babymuscles-lettering.jpg?inline'   // N52, 7:4 cream field with navy BABY / MUSCLES

const FY=12.08
const PI=Math.PI
const rnd=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)}
const add=(name,m)=>ctx.groups[name].add(m)
// Soft palette: every colour here sits between L* 65 and 98 so the room stays lighter and softer than Crystal Choir.
const CREAM='#fff0d6', BLUSH='#f4c7d8', LAV='#cdbdf0', BUTTER='#fae3a0', MINT='#c6ead9', WHITE='#fffaf0'
const PERI='#766ed2', PERI2='#aaa4e6', AMBER='#e59a2a', INK='#3a2a4a', JADE='#6fe0a8'
// Nibbin lower-left palette (Products 314): yellow, green, purple, salmon, plus the cream of the plates.
const NY='#f4c430', NG='#2e9b82', NP='#8a63c9', NS='#f2705d', NC='#f6ecd8'
// Baby Muscles (Products 296).
const BG='#9ac43a', BG2='#7fa82c', CARD='#efe6cc', NAVY='#16224a', IRIS='#7a52a8'

const y0=r=>FY+r
const put=(...a)=>ctx.put(...a)
const blob=(x,y,z,rx,ry,rz,c,lit=false,kind='seed')=>put(kind,x,y,z,rx,ry,rz,c,0,0,0,lit)

// ---- night helpers ---------------------------------------------------------------------------------------------------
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
function pool(x,y,z,rx,rz,rgb='255,190,110',wallY){
 const m=new T.Mesh(disc,poolMat(rgb));m.position.copy(V(x,y,z))
 if(wallY===undefined){m.rotation.x=-PI/2;m.scale.set(rx,rz,1)}else{m.rotation.y=wallY;m.scale.set(rx,rz,1)}
 add('night2',m)
}
function glow(x,y,z,power,range,color='#ffc98a'){const p=new T.PointLight(color,power,range,2);p.position.copy(V(x,y,z));add('night2',p)}
function spot(from,to,power,angle,range,color='#ffd9a0'){
 const s=new T.SpotLight(color,power,range,angle,.6,2);s.position.copy(V(...from));s.target.position.copy(V(...to));add('night2',s);add('night2',s.target)
}

// ---- soft masses ----------------------------------------------------------------------------------------------------------
// A cloud puff: a cluster of overlapping ellipsoids. r is the overall radius, flat the height ratio.
function puff(cx,cy,cz,r,col,seed,flat=.62,under=null){
 if(under)blob(cx,cy-r*flat*.4,cz,r*1.06,r*flat*.65,r*1.0,under,true)      // lit underbelly: the shaded underside of a cloud stays pale
 const n=5
 for(let i=0;i<n;i++){
    const a=rnd(seed*7+i)*tau, d=i?r*(.38+.22*rnd(seed*3+i)):0, s=i?r*(.55+.2*rnd(seed*5+i)):r
    blob(cx+cos(a)*d,cy+(i?r*flat*.12*rnd(seed+i*2):0),cz+sin(a)*d,s,s*flat,s*.94,col)
 }
}
// Tube loop through points given as [x,y,z]; used for the ear hoops and the pack ring handle.
const loop=(pts,r,col,smooth=true)=>ctx.tube(pts,r,col,false,smooth)

// ---- geometry of the room --------------------------------------------------------------------------------------------------
const PIT={x:-30.9,z:22.6,rx:2.2,rz:1.8}     // footprint of the reading pit: x -33.1..-28.7, z 20.8..24.4

function canopy(){
 const {x:cx,z:cz}=PIT
 // Layer 0 hugs the ceiling over the whole room (underside about 4.8 m, top at the 5.8 m soffit).
 let k=0
 for(let x=-38.4;x<=-27.4;x+=2.75)for(let z=18.2;z<=34.4;z+=2.7){
    const j=rnd(k*13+1)
    puff(x+(j-.5)*.7,y0(5.05),z+(rnd(k*17+3)-.5)*.7,1.35+.3*rnd(k*5),k%2?'#f4ecff':'#fbf3ff',k+10,.46,k%2?'#d6c9ec':'#dcd0f0');k++
 }
 // Layers 1 to 3 step down to a 2.6 m soffit over the pit centre. Each is a ring of puffs, a little paler than the one above.
 const rings=[[4.0,9,4.85,1.15,'#fff0f6','#efd0df'],[2.75,7,4.0,.95,'#fff6ea','#f3dcc2'],[1.3,5,3.1,.8,'#ffffff','#faead0']]
 for(const [R,n,cy,r,col,und] of rings){
    for(let i=0;i<n;i++){
       const a=i/n*tau+R*.3, x=cx+cos(a)*R*1.12, z=cz+sin(a)*R*.95
       puff(x,y0(cy),z,r,col,i+R*10,.6,und)
    }
 }
 puff(cx,y0(3.25),cz,1.0,'#ffffff',77,.62,'#faead0')
 // Hanging cords tie the steps to the soffit so the canopy reads as hung rather than floating.
 for(let i=0;i<6;i++){
    const a=i/6*tau+.4, x=cx+cos(a)*3.3, z=cz+sin(a)*2.9
    ctx.beam([x,y0(5.6),z],[x,y0(4.2),z],.012,'#d8c9ee')
 }
 // Crescent moon lamps hang under the second step on the east and west, clear of the doorway sightline.
 for(const [mx,mz,s] of [[-33.6,22.0,.9],[-28.0,23.2,.75],[-30.9,25.3,.8]]){
    ctx.beam([mx,y0(4.0),mz],[mx,y0(2.65),mz],.01,'#d8c9ee')
    blob(mx,y0(2.38),mz,.28*s,.28*s,.06,'#ffe08a',true)
    blob(mx+.1*s,y0(2.42),mz-.03,.27*s,.27*s,.07,'#f6dfe9')
 }
}

function pit(){
 const {x:cx,z:cz}=PIT
 // A big soft rug under the whole den, then the pit floor lower than the rim so the pit reads as a hollow.
 put('post',cx,y0(.02),cz,3.1,.04,2.6,'#efe3fb')
 put('post',cx,y0(.07),cz,1.85,.12,1.45,'#fdf1d6')
 // Rim: a ring of bolsters. The south arc is left open for the cushion steps, the north side is the plush throne.
 const n=20
 for(let i=0;i<n;i++){
    const t=i/n*tau, ds=Math.abs(((t+PI/2+PI)%tau)-PI)       // angular distance from due south (t=-PI/2)
    const dn=Math.abs(((t-PI/2+PI)%tau)-PI)
    if(ds<.5||dn<.55)continue
    const x=cx+cos(t)*1.92, z=cz+sin(t)*1.5
    blob(x,y0(.27),z,.3,.2,.3,[BLUSH,LAV,BUTTER,MINT][i%4])
 }
 // Cushion steps on the south side: two stepped slabs, deeper at the bottom.
 blob(cx,y0(.07),cz-1.55,1.1,.1,.34,'#f9c9cf')
 blob(cx,y0(.17),cz-1.25,.8,.1,.3,'#e6dcfa')
 // Soft headboard behind the throne: a pale arch that gives the plush a light backdrop in grayscale, as the armchair does in the cloud-room art.
 blob(cx,y0(1.0),cz+1.72,1.25,1.0,.22,'#fff6e6')
 blob(cx-.95,y0(.85),cz+1.62,.4,.8,.24,'#f9dfe9');blob(cx+.95,y0(.85),cz+1.62,.4,.8,.24,'#e6dcfa')
 // Throne cushion for Pellune on the north rim.
 blob(cx,y0(.25),cz+1.3,.95,.25,.55,CREAM)
 blob(cx-.62,y0(.42),cz+1.5,.34,.32,.34,BLUSH)
 blob(cx+.62,y0(.42),cz+1.5,.34,.32,.34,BUTTER)
 // Floor cushions and a few soft stars inside the pit.
 const cu=[[-.9,-.25,LAV],[.85,-.3,MINT],[.1,.35,BLUSH],[-.55,.55,BUTTER],[.95,.45,'#fbd9c8']]
 for(const [dx,dz,c] of cu)put('post',cx+dx,y0(.19),cz+dz,.36,.14,.36,c)
 blob(cx+.2,y0(.34),cz-.6,.2,.12,.2,'#ffe9a6')
 // Two stacked story books beside the steps.
 put('box',cx+1.4,y0(.1),cz-1.1,.34,.06,.26,'#e7a6b8',0,.3,0);put('box',cx+1.4,y0(.16),cz-1.1,.3,.06,.24,'#a9c9e6',0,-.2,0)
}

// Pellune: tall fuzzy periwinkle egg, three stacked amber eyes, hoop ears with dangling jade beads, a lighter belly, a long reaching arm
// and little toed feet. Seated on the throne, facing south (the door). Studio 105 (creature only).
function pellune(px,ty,pz){
 const bodyY=ty+.62
 blob(px,bodyY,pz,.55,.62,.48,PERI)                                // body and head in one egg
 blob(px,ty+.48,pz-.3,.38,.38,.2,PERI2)                            // belly patch
 // Face: three stacked eyes (one over two), cheek blush and a small smile.
 for(const [ex,ey] of [[0,1.0],[-.17,.84],[.17,.84]]){
    blob(px+ex,ty+ey,pz-.4,.12,.12,.06,'#c9a0d8')                  // lilac socket
    blob(px+ex,ty+ey,pz-.44,.095,.095,.06,AMBER)
    blob(px+ex,ty+ey,pz-.47,.05,.055,.04,'#2a1a2a')
    blob(px+ex+.02,ty+ey+.03,pz-.5,.014,.014,.01,WHITE,true)
 }
 blob(px-.27,ty+.72,pz-.36,.09,.06,.04,'#d5a6e6');blob(px+.27,ty+.72,pz-.36,.09,.06,.04,'#d5a6e6')
 loop([[px-.1,ty+.62,pz-.43],[px,ty+.58,pz-.46],[px+.1,ty+.62,pz-.43]],.012,'#3a2040')
 // Hoop ears: a curved stalk rises from each side of the head into an open ring, with a jade bead on a thread.
 for(const s of [-1,1]){
    const cxr=px+s*.52, cyr=ty+1.27, R=.27
    const stalk=[[px+s*.3,ty+1.0,pz],[px+s*.42,ty+1.07,pz],[px+s*.5,ty+1.13,pz]]
    loop(stalk,.058,PERI)
    const ring=[]
    for(let i=0;i<=22;i++){const a=-PI/2+s*(-.05)+i/22*tau*.97*(-s);ring.push([cxr+cos(a)*R,cyr+sin(a)*R,pz])}
    loop(ring,.058,PERI)
    ctx.beam([cxr,cyr+R-.02,pz],[cxr,cyr+R-.2,pz],.006,'#f2e8d0')
    blob(cxr,cyr+R-.27,pz,.075,.075,.075,JADE,true)
 }
 // Arms: the left rests on the knee, the right reaches forward and down toward the pit.
 blob(px-.55,ty+.5,pz-.1,.13,.3,.14,PERI)
 loop([[px+.5,ty+.72,pz-.1],[px+.7,ty+.55,pz-.42],[px+.62,ty+.28,pz-.8]],.09,PERI)
 blob(px+.62,ty+.26,pz-.83,.1,.08,.1,PERI2)
 // Legs forward over the rim and three toes on each foot.
 for(const s of [-1,1]){
    blob(px+s*.28,ty+.12,pz-.55,.17,.14,.34,PERI)
    for(const t of [-1,0,1])blob(px+s*.28+t*.07,ty+.07,pz-.87,.05,.045,.055,PERI2)
 }
 // A soft tail curl behind her for the silhouette from the east.
 blob(px,ty+.2,pz+.52,.2,.2,.18,PERI)
}

function nooks(){
 // Three nooks along the west edge of the room, openings 1.2 m, each with a back felt panel, a puff roof and a cushion.
 const zs=[28.9,31.2,33.5], bcol=[BLUSH,LAV,MINT]
 for(const [i,z] of zs.entries()){
    const xb=-39.9
    put('box',xb,y0(1.0),z,.1,2.0,2.0,bcol[i])                                  // back panel, 2.0 tall
    for(const dz of [-1.0,1.0])put('box',-39.2,y0(.6),z+dz*.95,1.4,1.2,.12,CREAM)  // side walls 1.2 high (a 0.1 gap shared between neighbours)
    puff(-39.2,y0(1.38),z,.78,WHITE,100+i,.38)                                    // roof puff, underside at 1.2 m
    put('box',-39.2,y0(1.22),z,1.35,.08,1.9,bcol[(i+1)%3])                         // roof board
    blob(-39.2,y0(.14),z,.55,.12,.6,'#fdf1d6')                                      // floor cushion
    blob(-39.45,y0(.34),z+.3,.2,.16,.2,BUTTER)
    put('box',-39.5,y0(.1),z-.5,.3,.05,.22,'#a9c9e6',0,.2,0);put('box',-39.5,y0(.15),z-.5,.26,.05,.2,'#e7a6b8',0,-.15,0)
    blob(-39.7,y0(.75),z,.09,.09,.09,'#ffe08a',true)                                // low reading lamp
    pool(-39.1,y0(.03)+.0,z,1.2,1.0,'255,190,120')
    glow(-39.3,y0(.9),z,2.6,3.2)
 }
}

// Nest rims: a row of cream puffs along the top edge of the north run and the island, nest-shaped end caps on the island.
function nests(){
 for(let x=-38.7;x<=-27.3;x+=.62)blob(x,y0(2.2),34.7,.17,.1,.15,x%1.2<.6?CREAM:BLUSH)    // A3/W top, front edge (run z 35.05..35.65)
 for(let x=-36.7;x<=-29.2;x+=.55)for(const z of [26.15,26.85])blob(x,y0(1.65),z,.15,.09,.14,x%1.1<.55?CREAM:LAV)
 for(const [x,z] of [[-37.55,26.5],[-28.5,26.5]]){                                           // end-cap nests: a deep bowl of fluff with an egg-soft plush in it
    put('dome',x,y0(1.05),z,.5,.38,.5,'#ead8bd',PI,0,0)
    for(let i=0;i<10;i++){const a=i/10*tau;blob(x+cos(a)*.46,y0(1.05),z+sin(a)*.46,.12,.09,.12,i%2?CREAM:BLUSH)}
    blob(x,y0(1.06),z,.3,.2,.3,PERI2);blob(x,y0(1.24),z,.2,.19,.2,PERI2)
 }
}

// ---- Products 296: Baby Muscles --------------------------------------------------------------------------------------------
// Authored in a card frame: u to the right, v up, w out toward the guest. The card faces east and hangs on the west felt panel.
function babyMuscles(cx,cy,cz,s){
 const X=(u,v,w)=>[cx+w*s,cy+v*s,cz+u*s]
 const B=(kind,u,v,w,a,b,c,col,lit=false)=>put(kind,...X(u,v,w),a*s,b*s,c*s,col,0,0,0,lit)
 const E=(u,v,w,a,b,c,col,lit=false)=>blob(...X(u,v,w),a*s,b*s,c*s,col,lit)
 B('box',0,0,0,.04,1.34,1.0,CARD)                                         // the hanging card
 B('box',-.37,.64,0,.045,.14,.26,CARD)                                    // the card steps up at the top-left shoulder
 B('box',.0,0,.02,.012,1.2,.9,'#f6efdb')
 // Arm: fist, forearm, bicep with thumb ridge.
 E(-.3,.43,.14,.17,.15,.17,BG)
 for(const [du,dv] of [[-.07,.1],[0,.12],[.07,.1],[.12,.05]])E(-.3+du,.46+dv*.5,.2,.045,.05,.05,BG2)
 B('box',-.31,.17,.1,.21,.46,.25,BG);E(-.31,.17,.12,.12,.25,.14,BG)
 E(-.16,-.03,.13,.31,.14,.17,BG);E(-.12,.06,.2,.12,.045,.07,BG2)
 // Alien body with three eyestalks, one winking, and a wide smile.
 E(.2,-.06,.12,.26,.15,.15,BG)
 for(const [u,v,w2,closed] of [[.09,.15,0,true],[.26,.176,0,false],[.39,.06,0,false]]){
    loop([X(u*.8+.04,-.02,.12),X(u,v-.07,.12)].map(p=>p),.022*s,BG)
    E(u,v,.14,.065,.065,.06,'#fff8e8');E(u,v,.14,.07,.07,.045,IRIS)
    if(closed)loop([X(u-.035,v,.2),X(u,v-.015,.2),X(u+.035,v,.2)],.006*s,'#3a2a50',false)
    else E(u,v,.18,.034,.034,.03,'#1b1b2a')
 }
 E(.3,-.06,.2,.08,.04,.03,'#6b2c43')
 // Ring handle: the lower arc of a loop that tucks behind the arm, cable-tied to the card.
 const arc=[];for(let i=0;i<=20;i++){const a=PI*(1.12+.76*i/20);arc.push(X(cos(a)*.37-0,-.37+sin(a)*.22,.1))}
 loop(arc,.05*s,BG)
 B('box',-.3,-.22,.18,.03,.03,.14,'#fff8e8',false);B('box',.28,-.22,.18,.03,.03,.14,'#fff8e8',false)
 // Title. The sign plane faces +z (south) at angle 0, so turn it to face east.
 {const t=new T.TextureLoader().load(bmLetters,()=>globalThis.study?.draw?.());t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
  const o=new T.Mesh(new T.PlaneGeometry(.54*s,.54*s*4/7),new T.MeshBasicMaterial({map:t}));o.position.copy(V(...X(.2,.425,.03)));o.rotation.y=PI/2;add('cloud2',o)}
}
function babyPanel(){
 const xb=-39.92, zc=22.6
 put('box',xb,y0(1.15),zc,.1,2.3,4.2,'#f3e6cf')                            // cream felt panel on the west edge
 put('box',xb+.07,y0(2.34),zc,.06,.1,4.2,'#e7a6b8')                         // rounded pink cap rail
 babyMuscles(-39.84,y0(1.25),21.6,1.0)                                       // the hero pack, 1.34 m tall
 // A rail of six small packs hung on the right of the panel.
 ctx.beam([-39.8,y0(1.78),22.55],[-39.8,y0(1.78),24.55],.012,'#bda88a')
 for(const [i,[dz,dy]] of [[22.85,1.55],[23.55,1.55],[24.25,1.55],[22.85,.95],[23.55,.95],[24.25,.95]].entries())
    babyMuscles(-39.84,y0(dy),dz,.4+(i===1?.0:0))
 ctx.sign('Baby section',-39.75,y0(2.0),23.55,1.9,.3,'#f6dfe9',PI/2,'#3a2a50')
 pool(-39.0,y0(.03),22.6,1.6,2.2,'255,200,130')
 pool(-39.8,y0(1.2),22.6,1.8,1.4,'255,220,150',PI/2)
 glow(-38.9,y0(2.0),22.6,5,5.5)
}

// ---- Products 312 and 314: Nibbin soft rubber dishware ----------------------------------------------------------------------
// imgB45 (Local Astra's B5 master, Products 312-314): remodelled to the feeding set in the box art. One big green deep-scoop bowl with the asymmetrical
// rim (high on the left, scooping low to the right, opening toward the shopper) on a wide suction foot with a pull tab, and three nested bowls in
// salmon, purple and yellow stepping up out of each other, with a salmon scoop spoon in front. Soft rubber, solid colour inside and out (the inside only a
// shade deeper), thick rounded lips. Dishware, not a toy. The header wordmark is spaced and coloured after the #312 lettering.
const qx=a=>new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),a)
const qz=a=>new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),a)
const deeper=c=>new T.Color(c).multiplyScalar(.8)
// A bowl is an upturned hemisphere (the dome flipped over) in two shells. (x, z) is the centre of its rim and yr the height of that centre; tilt is an extra
// rotation (applied after the flip) that leans the opening. The lip is a soft torus on the rim, in the outer colour.
function bowl(x,yr,z,r,col,deep=.85,tilt=null){
 const flip=qx(PI),q=tilt?tilt.clone().multiply(flip):flip,ql=tilt?tilt.clone().multiply(qx(PI/2)):qx(PI/2)
 put('dome',x,yr,z,r,r*deep,r,col,q,0,0)
 put('dome',x,yr+.004,z,r*.94,r*deep*.94,r*.94,deeper(col),q,0,0)
 put('band',x,yr,z,r*.985,r*.985,r*.985,col,ql,0,0)
}
function nibbin(){
 const px=-37.4, pz=19.5
 put('box',px,y0(.17),pz,2.4,.34,1.5,NP)                                    // purple plinth
 put('box',px,y0(.36),pz,2.2,.04,1.3,'#a98ae0')
 const T0=y0(.38)
 // The hero scoop bowl, left. Rim radius .37, depth .98 of it, leaning left-high (rz -.22) and toward the cart (rx +.24).
 {
  const hx=px-.55, hz=pz+.05, r=.37, deep=.98, bottom=T0+.075
  const tilt=qz(-.22).multiply(qx(.24))
  const off=new T.Vector3(0,r*deep,0).applyQuaternion(tilt)                  // from the bowl's lowest point up to the centre of its rim
  bowl(hx+off.x,bottom+off.y,hz-off.z,r,NG,deep,tilt)
  // suction foot: a wide thin disc, a short neck, and a pull tab at the front left edge
  put('post',hx,T0+.012,hz,.3,.024,.3,'#27826d')
  put('post',hx,T0+.05,hz,.16,.055,.16,NG)
  put('box',hx-.2,T0+.012,hz-.26,.09,.022,.06,NG,0,-.55,0)
 }
 // The nested trio, right: each bowl steps up out of the one below. Salmon outermost, purple inside it, yellow inside that.
 {
  const tx=px+.55, tz=pz+.05
  bowl(tx,T0+.27,tz,.31,NS,.88)
  bowl(tx,T0+.35,tz+.015,.245,NP,.88)
  bowl(tx,T0+.42,tz+.03,.185,NY,.88)
 }
 // The scoop spoon in front, salmon: a rounded bowl on a flat soft handle.
 {
  const sx=px-.15, sz=pz-.4
  blob(sx,T0+.026,sz,.1,.024,.125,NS)
  blob(sx,T0+.04,sz,.074,.014,.098,deeper(NS))
  blob(sx+.3,T0+.022,sz,.27,.018,.05,NS)
  blob(sx+.56,T0+.022,sz,.06,.018,.06,NS)
 }
 // Header: the Nibbin wordmark facing south, to the doorway. Chunky rounded letters in the #312 colours, set tight so neighbours nearly touch, on cream
 // with the box art's blue and salmon corner blobs and a small stack of three bowls before the N.
 wordmark(px,y0(1.48),pz-.7,1.6,.4)
 ctx.beam([px-.7,y0(.4),pz-.7],[px-.7,y0(1.28),pz-.7],.02,NY);ctx.beam([px+.7,y0(.4),pz-.7],[px+.7,y0(1.28),pz-.7],.02,NS)
 pool(px,y0(.03),pz,2.0,1.6,'255,205,130')
 glow(px,y0(1.2),pz,4,4.5)
}
function wordmark(x,y,z,w,h){
 const cw=1024,ch=Math.round(cw*h/w),cv=document.createElement('canvas');cv.width=cw;cv.height=ch
 const a=cv.getContext('2d')
 a.fillStyle=NC;a.fillRect(0,0,cw,ch)
 a.fillStyle='#4a86d6';a.beginPath();a.ellipse(0,0,cw*.2,ch*.52,0,0,PI/2);a.lineTo(0,0);a.fill()
 a.fillStyle=NS;a.beginPath();a.ellipse(cw,0,cw*.17,ch*.5,0,PI/2,PI);a.lineTo(cw,0);a.fill()
 a.lineWidth=ch*.03;a.strokeStyle='#2e9b82';a.strokeRect(ch*.03,ch*.03,cw-ch*.06,ch-ch*.06)
 // bowl-stack mark: cream, salmon and green pills
 const bx=cw*.075,by=ch*.62
 for(const [c,k] of [[NG,0],[NS,1],[NC,2]]){a.fillStyle=c;a.strokeStyle='#3a2a4a';a.lineWidth=5;a.beginPath();a.ellipse(bx,by-k*ch*.1,cw*.05-k*4,ch*.07,0,0,PI*2);a.fill();a.stroke()}
 const word=[['N',NY],['i',NS],['b',NG],['b','#4a86d6'],['i',NP],['n','#8fd6b5']]
 const size=ch*.88
 a.font=`900 ${size}px "Arial Rounded MT Bold","Trebuchet MS",Arial,sans-serif`;a.textBaseline='alphabetic';a.lineJoin='round'
 const track=-size*.045,ws=word.map(([c])=>a.measureText(c).width)
 const total=ws.reduce((p,v)=>p+v,0)+track*(word.length-1)
 let px=cw*.57-total/2
 for(let i=0;i<word.length;i++){
  a.lineWidth=size*.07;a.strokeStyle='#3a2a4a';a.strokeText(word[i][0],px,ch*.8)
  a.fillStyle=word[i][1];a.fillText(word[i][0],px,ch*.8);px+=ws[i]+track
 }
 const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t}))
 m.position.copy(V(x,y,z));add('cloud2',m)
}

// ---- Products 303: Fuzzy Theory plush --------------------------------------------------------------------------------------------
// The creature only: a patchwork plush with an orange knit cap, cream face with star eyes, teal and pink ears, a green and a blue arm,
// a big purple belly, a blue leg and an orange leg. 0.9 m tall on a lilac felt perch, facing south.
function fuzzy(px,pz){
 put('post',px,y0(.16),pz,.82,.32,.82,'#c9b8ee')
 put('post',px,y0(.34),pz,.7,.04,.7,'#e2d6f7')
 const b=y0(.36)
 blob(px-.2,b+.14,pz,.17,.2,.18,'#2a46c0');blob(px+.2,b+.14,pz,.17,.2,.18,'#f2702a')      // legs
 blob(px,b+.42,pz,.34,.32,.28,'#e2d6f7')
 blob(px-.18,b+.45,pz,.17,.28,.26,'#8cc43c');blob(px+.2,b+.45,pz,.17,.28,.26,'#7fb2f0')    // green and blue halves
 blob(px,b+.38,pz-.17,.24,.22,.14,'#6f2cc0')                                              // purple belly
 blob(px-.38,b+.43,pz-.05,.1,.2,.11,'#8cc43c');blob(px+.38,b+.43,pz-.05,.1,.2,.11,'#7fb2f0')
 blob(px,b+.78,pz,.27,.24,.23,'#fff2d8')                                                  // cream face
 blob(px,b+.92,pz+.01,.28,.14,.23,'#f2702a')                                              // knit cap
 for(const i of [-1,0,1])blob(px+i*.1,b+.84,pz-.2,.07,.045,.03,'#f2702a')
 blob(px-.2,b+1.04,pz+.02,.09,.2,.07,'#1e8e9c');blob(px+.2,b+1.0,pz+.02,.09,.19,.07,'#f58fb4')  // teal and pink ears
 for(const [ex,c] of [[-.1,'#a8d84a'],[.1,'#f58fb4']]){
    blob(px+ex,b+.78,pz-.22,.065,.07,.03,'#101018');blob(px+ex,b+.79,pz-.245,.024,.03,.012,c,true)
 }
 loop([[px-.07,b+.68,pz-.22],[px,b+.655,pz-.23],[px+.07,b+.68,pz-.22]],.008,'#401a30',false)
 ctx.sign('Fuzzy Theory',px,y0(1.45),pz-.35,1.1,.26,'#f1e6ff',0,'#4a2e8a')
 pool(px,y0(.03),pz,1.2,1.1,'255,205,140')
 glow(px,y0(1.4),pz-.4,3,4)
}


// ---- Products 331: Snugbug Home pillow fort ---------------------------------------------------------------------------------
// Reworked cushions: a low fort of stacked quilted nap cushions (walls 1.1 m, a gingham blanket roof at 1.25 m), a doorway on the south
// face, a small blue corduroy sofa with a yellow arch back inside, and a nest of loose nap cushions at the door. Beside it, the long
// sleepy blue moon pillow from the art. x -35.6..-31.4, z 29.4..32.8, in the den north of the island run and next to the reading nooks.
const SAGE='#a9c49a', SKY='#a9c9ea', GING='#f5d56a', CORAL='#f4a090', CORD='#2f5fb0'
function pillowFort(){
 const x0=-36.2, x1=-32.0, z0=29.4, z1=32.8, xm=(x0+x1)/2, cols=[SAGE,SKY,GING,CORAL,CREAM,LAV]
 let k=0
 const cush=(x,y,z,w,d)=>{blob(x,y,z,w/2,.17,d/2,cols[k++%cols.length],false,'round')}
 for(const row of [0,1,2]){
    const y=y0(.2+row*.4), off=row%2?.28:0
    for(let x=x0+.3+off;x<=x1-.25;x+=.58){                           // north wall
       cush(x,y,z1-.28,.62,.56)
    }
    for(let z=z0+.35+off;z<=z1-.5;z+=.58){                           // west and east walls
       cush(x0+.28,y,z,.56,.62);cush(x1-.28,y,z,.56,.62)
    }
    for(let x=x0+.3+off;x<=xm-.8;x+=.58)cush(x,y,z0+.28,.62,.56)      // south wall, left of the door
    for(let x=xm+.8+off;x<=x1-.25;x+=.58)cush(x,y,z0+.28,.62,.56)     // south wall, right of the door (door gap 1.4 m centred on the fort)
 }
 // Quilted wall cores behind the cushions so the fort reads as a continuous enclosure from the aisle.
 const core='#e4d8f8'
 put('box',xm,y0(.55),z1-.3,x1-x0-.1,1.1,.4,core);put('box',x0+.3,y0(.55),(z0+z1)/2,.4,1.1,z1-z0-.1,core);put('box',x1-.3,y0(.55),(z0+z1)/2,.4,1.1,z1-z0-.1,core)
 put('box',(x0+xm-.7)/2,y0(.55),z0+.3,xm-.7-x0,1.1,.4,core);put('box',(x1+xm+.7)/2,y0(.55),z0+.3,x1-xm-.7,1.1,.4,core)
 // Gingham blanket roof with white stripes and a pennant.
 put('box',(x0+x1)/2,y0(1.22),(z0+z1)/2,x1-x0+.3,.07,z1-z0+.3,'#f8e08a')
 for(let i=0;i<6;i++)put('box',x0+.35+i*.7,y0(1.265),(z0+z1)/2,.18,.02,z1-z0+.3,'#fff6dc')
 for(let i=0;i<4;i++)put('box',(x0+x1)/2,y0(1.268),z0+.25+i*.8,x1-x0+.3,.02,.14,'#fff6dc')
 ctx.beam([(x0+x1)/2,y0(1.25),(z0+z1)/2],[(x0+x1)/2,y0(1.95),(z0+z1)/2],.02,'#bda88a')
 put('box',(x0+x1)/2+.2,y0(1.86),(z0+z1)/2,.4,.22,.02,CORAL)
 // Inside: the blue corduroy sofa with a yellow arch back, three scatter cushions and a lit lamp.
 const sx=xm, sz=z1-.95
 put('box',sx,y0(.3),sz,1.5,.4,.6,CORD);put('box',sx-.78,y0(.4),sz,.2,.6,.6,CORD);put('box',sx+.78,y0(.4),sz,.2,.6,.6,CORD)
 put('dome',sx,y0(.5),sz+.25,.82,.6,.12,GING,0,0,0)
 blob(sx-.45,y0(.62),sz-.05,.2,.18,.1,SAGE,false,'round');blob(sx,y0(.62),sz-.05,.2,.16,.1,SKY,false,'round');blob(sx+.45,y0(.62),sz-.05,.2,.18,.1,GING,false,'round')
 blob(x1-.75,y0(.75),z0+.9,.08,.08,.08,'#ffe08a',true)
 pool(sx,y0(.04),(z0+z1)/2,1.7,1.3,'255,195,120');glow(sx,y0(1.0),(z0+z1)/2,3,4)
 // The nest at the door: nap cushions on a quilted rug, the sleepy moon pillow curled round it.
 blob(xm,y0(.03),28.85,1.5,.03,.5,'#e6dcfa')
 for(const [dx,dz,c] of [[-.4,.1,CORAL],[.4,.2,SAGE],[0,-.2,GING],[-.8,.5,SKY]])blob(xm+dx,y0(.15),28.85+dz*.5,.34,.14,.3,c,false,'round')
 blob(xm-1.8,y0(.2),28.95,.75,.2,.3,SKY,false,'round');blob(xm-1.2,y0(.22),28.7,.45,.2,.28,SKY,false,'round')
 for(const [ex,ez] of [[xm-2.0,29.0],[xm-1.25,28.75]])loop([[ex-.1,y0(.38),ez-.2],[ex,y0(.34),ez-.23],[ex+.1,y0(.38),ez-.2]],.01,'#2a3c66',false)
 ctx.sign('Pillow Forts',sx,y0(1.75),z0-.12,1.5,.34,CREAM,0,CORD)
}

// ---- Products 333: Soft Apocalypse soft blocks ------------------------------------------------------------------------------
// N49 remodel (geometry, Neon study as the modelling reference): a level row of four SEPARATE charcoal felt cubes, 0.70 m each with 0.10 m air gaps
// (4 x 0.70 + 3 x 0.10 = 3.1 m, the plinth length). High-relief cushion letters S O F T swept from round strokes: orange S with a black star, violet O with a
// lime drip, cobalt F (long top bar, SHORTER middle bar, lower right empty so it cannot read as E) and a red T with a round stitched patch. Soft felt cones at the
// corners, varied per cube. No base lettering, no metal, no fifth cube.
const FELT='#4d4d5a', LIME='#b6e633'
const curvePts=(pts,n)=>new T.CatmullRomCurve3(pts.map(([u,v])=>new T.Vector3(u,v,0))).getPoints(n).map(p=>[p.x,p.y])
function letterBlock(cx,y,cz,s,ch,k){
 // body: three overlapping boxes give chamfered, pillowy edges
 const e=.07*s
 put('box',cx,y,cz,s,s-e,s-e,FELT);put('box',cx,y,cz,s-e,s,s-e,FELT);put('box',cx,y,cz,s-e,s-e,s,FELT)
 const fz=cz-s/2
 const P=(u,v)=>[cx+u*s,y+v*s,fz]
 const stroke=(pts,r,c,zo=0)=>{
    const Q=(a,b)=>{const p=P(a,b);p[2]-=zo*s;return p}
    for(let i=0;i<pts.length;i++){
       const [a,b]=pts[i];put('seed',...Q(a,b),r*s,r*s,r*s*.9,c)
       if(i)ctx.beam(Q(...pts[i-1]),Q(a,b),r*s,c)
    }
 }
 const pd=(u,v,w,h,c,rz=0,zo=.02)=>{const [x,yy,z]=P(u,v);put('box',x,yy,z-zo*s,w*s,h*s,.05*s,c,0,0,rz)}
 // stitched piping: a pale dashed line just inside the face edge
 for(let i=-6;i<=6;i++){const u=i*.065;for(const v of [-.455,.455])pd(u,v,.035,.012,'#b8b8c4');for(const sg of [-1,1])pd(sg*.455,u,.012,.035,'#b8b8c4')}
 const R=.085
 if(ch==='S'){
    const C='#f2761f'
    stroke(curvePts([[.2,.27],[.04,.34],[-.14,.29],[-.2,.15],[-.1,.03],[.1,-.05],[.2,-.17],[.13,-.3],[-.05,-.35],[-.22,-.27]],26),R,C)
    for(const [w,h,r] of [[.2,.04,0],[.2,.04,Math.PI/2],[.12,.03,Math.PI/4],[.12,.03,-Math.PI/4]])pd(-.2,.17,w,h,'#101018',r,.1)   // black four-point star
 }else if(ch==='O'){
    const C='#8a3fc4'
    stroke(curvePts([[0,.34],[.19,.26],[.24,0],[.19,-.26],[0,-.34],[-.19,-.26],[-.24,0],[-.19,.26],[0,.34]],30),R,C)
    put('seed',...P(0,-.02),.14*s,.17*s,.07*s,'#b07ae0');put('seed',...P(.04,.03),.08*s,.09*s,.09*s,'#c69cf0');put('seed',...P(-.05,-.07),.07*s,.07*s,.08*s,'#9a5cd0')   // crumpled lump in the hole
    pd(-.03,-.23,.12,.06,'#e2d8bc')                                                                                        // small woven tag at the foot of the hole
    stroke([[.15,.33],[.16,.24],[.15,.14]],.04,LIME,.07);put('seed',P(.15,.1)[0],P(.15,.1)[1],fz-.07*s,.065*s,.075*s,.05*s,LIME)                      // lime drip over the rim
 }else if(ch==='F'){
    const C='#2e57d8'
    stroke([[-.17,-.33],[-.17,.33]],R,C);stroke([[-.17,.33],[.22,.33]],R,C)                                               // stem and a LONG top bar
    stroke([[-.17,.02],[.08,.02]],R,C)                                                                                    // SHORT middle bar; lower right left empty
    for(const v of [-.12,-.2,-.28])pd(-.17,v,.09,.026,'#0e0e16',.7)                                                       // embroidered slashed vents on the stem
 }else{
    const C='#d62b2b'
    stroke([[-.25,.3],[.25,.3]],R,C);stroke([[0,.3],[0,-.34]],R,C)
    for(const v of [.1,-.05,-.2])pd(0,v,.012,.12,'#a01c1c')                                                               // corduroy ribs
    put('seed',P(0,.3)[0],P(0,.3)[1],fz-.07*s,.085*s,.085*s,.05*s,'#101018')                                                                  // round black patch
    for(let i=0;i<10;i++){const a=i*tau/10;pd(cos(a)*.115,.3+sin(a)*.115,.03,.025,'#d8d2c0',a,.09)}                          // stitched edge
 }
 // soft felt cones at the corners; count, size, lean and tone vary per cube so the row does not look machine-stamped
 const corners=[[-1,1],[1,1],[-1,-1],[1,-1]]
 corners.forEach(([sx,sy],i)=>{
    if((k===1&&i===3)||(k===3&&i===0))return
    const h=(.15+.1*rnd(k*7+i+1))*s, r=(.055+.03*rnd(k*3+i+9))*s, lean=(rnd(k*5+i+2)-.5)*.5, up=.25+.35*rnd(k*11+i+4)
    const q=.40, shade=['#8f8f9e','#9a9aa8','#85859a','#a2a2b0'][(k+i)%4]
    put('spire',cx+sx*q*s,y+sy*q*s,fz-h/2+.01,r,h,r,shade,Math.PI/2-sy*up,0,-sx*(.25+lean))
 })
}
function softApocalypse(){
 const cx=-29.2, cz=31.6, s=.7, gap=.1
 put('box',cx,y0(.28),cz,3.1,.56,1.0,'#4a4a5a')                                    // low felt plinth (unchanged footprint)
 put('box',cx,y0(.62),cz+.35,3.1,.1,.3,'#3c3c4a')
 for(let i=0;i<4;i++)letterBlock(cx-1.2+i*(s+gap),y0(.56+s/2+.015),cz-.1,s,'SOFT'[i],i)
 // A pastel mat on the floor in front of the plinth (the loose play cubes that stood on it are gone: four cubes only).
 blob(-29.6,y0(.025),29.0,1.35,.025,.8,'#d9ecd2')
 pool(cx,y0(.03),cz-.6,1.6,.9,'255,190,130')
}

// Pellune's den: the stage lights the hero plush from the canopy and a warm pool lifts the pit at night.
function nightPit(){
 const {x:cx,z:cz}=PIT
 pool(cx,y0(.14),cz,2.4,1.95,'255,185,110')
 spot([cx,y0(3.3),cz-1.2],[cx,y0(1.2),cz+1.4],20,.5,9,'#ffd9b0')
 glow(cx,y0(1.1),cz,3.2,5.5)
 spot([-29.2,y0(2.3),28.9],[-29.2,y0(.95),31.5],9,.62,6,'#ffd9b0')                  // soft key light on the four felt cubes
 for(const [x,z] of [[-33.0,22.0],[-28.7,22.4]]){
    blob(x,y0(.62),z,.07,.08,.07,'#ffe6a8',true)                                   // low lamps on the rim: warm glass in a cloud cap
    blob(x,y0(.55),z,.15,.07,.15,WHITE)
    pool(x,y0(.04),z,1.0,1.0,'255,185,110')
 }
}

export default function build(){
 const {group}=ctx
 group('night2');group('cloud2')
 canopy()
 pit()
 pellune(PIT.x,y0(.5),PIT.z+1.35)
 nooks()
 nests()
 babyPanel()
 nibbin()
 fuzzy(-37.1,24.1)
 pillowFort()
 softApocalypse()
 group('night2');nightPit();group('cloud2')
}
