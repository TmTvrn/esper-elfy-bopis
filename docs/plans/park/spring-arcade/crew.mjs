// Back-of-house overhaul seat: crew. Called once from boh.mjs before ctx.finish().
// The crew campus on the west Loop: HUSH sleep garden, CAFE free kitchen, PLAY crew games (guide §5, §7, §9, §12, §15).
// Shared thread: the lantern tree (one timber-planted indoor tree with amber seed lanterns), warm timber slats and one
// amber glow, repeated in every room. Each room keeps its own 60/30/10 palette:
//   HUSH  dusk indigo + moss green, peach glow (dark value, calm)
//   CAFE  cream + lime + teal, orange accent (light value, bright)
//   PLAY  plum + orange, mint accent (mid value, saturated)
// Coordinates are x, height, north in plan metres. Level 1 floor finish sits at Y.
import * as T from 'three'
import {V,ctx,cos,sin} from './model.mjs'

const Y=6.08, CEIL=Y+5.1, TAU=Math.PI*2
const rnd=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)}
// Shared crew-campus palette
const WOOD=['#b9824f','#d19a62','#9a6a41'], BARK='#6e4630', AMBER='#ff964d', AMBERL='#ffb15c', PEACH='#ffc58a'
const LEAF=[['#2c5e4f','#3f8561','#69b078','#9bd28a'],['#355f55','#4f8f6a','#86c284','#b8e08f'],['#2a4f5c','#3b7c78','#63b59a','#9ad7a8']]
const INK='#231d40', CREAM='#f1e6c8', IVORY='#fff2cd'

export default function build(){
 const {put,box,pad,beam,sign}=ctx
 let cur='crew1'
 const group=k=>{cur=k;ctx.group(k)}
 const rect=(x0,z0,x1,z1,y,h,c,lit=false)=>box((x0+x1)/2,y+h/2,(z0+z1)/2,x1-x0,h,z1-z0,c,0,0,0,lit)
 const up=new T.Vector3(0,1,0)
 // a cone from a to b (leaf, spike, light ray)
 function cone(a,b,r,c,lit=false,kind='spire'){
    const u=V(...b).sub(V(...a)),q=new T.Quaternion().setFromUnitVectors(up,u.clone().normalize())
    put(kind,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,u.length(),r,c,q,0,0,lit)
 }
 // vertical slats along x or z
 function slats(x0,z0,x1,z1,y,h,n,cols,thick=.07,w=.2,lit=false){
    for(let i=0;i<n;i++){
       const t=n>1?i/(n-1):.5, x=x0+(x1-x0)*t, z=z0+(z1-z0)*t
       if(Math.abs(x1-x0)>=Math.abs(z1-z0))box(x,y+h/2,z,w,h,thick,cols[i%cols.length],0,0,0,lit)
       else box(x,y+h/2,z,thick,h,w,cols[i%cols.length],0,0,0,lit)
    }
 }
 const planter=(x0,z0,x1,z1,h,body=WOOD[2],soil='#3a2c2c')=>{rect(x0,z0,x1,z1,Y,h,body);rect(x0+.05,z0+.05,x1-.05,z1-.05,Y+h-.02,.06,soil)}
 // a soft shrub: round clumps, some blooms
 function bush(x,y,z,r,hue=0,bloom=null,k=0){
    const g=LEAF[hue]
    for(let i=0;i<3;i++){
       const a=i*2.3+k*1.7+x
       put('round',x+cos(a)*r*.38,y+r*(.34+.1*i),z+sin(a)*r*.38,r*.62,r*.46,r*.62,g[(i+k)%3],0,a)
    }
    put('round',x,y+r*.72,z,r*.5,r*.34,r*.5,g[3])
    if(bloom)put('seed',x+cos(k)*r*.3,y+r*.9,z+sin(k)*r*.3,r*.1,r*.1,r*.1,bloom,0,0,0,true)
 }
 // fern: radiating blades
 function fern(x,y,z,r,hue=0,k=0){
    const g=LEAF[hue]
    for(let i=0;i<7;i++){
       const a=i*TAU/7+k
       cone([x,y,z],[x+cos(a)*r,y+r*(.55+.35*rnd(i+k)),z+sin(a)*r],r*.17,g[(i+k)%4])
    }
 }
 // The crew thread: a lantern tree. Timber trunk, a layered canopy of round clumps, amber seed lanterns on cords.
 function tree(x,z,s=1,hue=0,H=2.5,y=Y,k=0){
    const g=LEAF[hue]
    beam([x,y,z],[x+.05*s,y+H,z],.17*s,BARK)
    put('post',x,y+.04,z,.42*s,.08,.42*s,BARK)
    for(let i=0;i<4;i++){
       const a=i*1.6+k*.9+x, r=.95*s, bx=x+cos(a)*r, bz=z+sin(a)*r, by=y+H+.25*s+.35*s*rnd(i+k+x)
       beam([x,y+H*.78,z],[bx,by,bz],.06*s,BARK)
       put('round',bx,by+.3*s,bz,.92*s,.6*s,.92*s,g[(i+k)%3],0,a)
       if(i%2===k%2){
          const lx=bx+cos(a+1.2)*.45*s,lz=bz+sin(a+1.2)*.45*s
          beam([lx,by+.2,lz],[lx,by-.5*s,lz],.012,BARK)
          put('seed',lx,by-.66*s,lz,.13,.17,.13,AMBER,0,0,0,true)
       }
    }
    put('round',x,y+H+.55*s,z,1.2*s,.78*s,1.2*s,g[2])
    put('round',x+.2*s,y+H+1.05*s,z-.1*s,.8*s,.54*s,.8*s,g[3])
    put('seed',x-.3*s,y+H+.15*s,z+.55*s,.12,.16,.12,AMBER,0,0,0,true)
 }
 // a seed lantern hung from the ceiling
 const lantern=(x,y,z,c=AMBER,r=.16)=>{beam([x,y,z],[x,CEIL,z],.012,BARK);put('seed',x,y,z,r,r*1.3,r,c,0,0,0,true)}
 // skylight well: lit panel flush with the ceiling, a splayed frame, and a daylight patch on the floor
 function well(x,z,w,d,frame='#e9d9b4',patch=true,rays=false){
    box(x,CEIL-.02,z,w,.05,d,'#fff6d6',0,0,0,true)
    for(const s of [-1,1]){
       box(x+s*(w/2+.06),CEIL-.2,z,.12,.4,d+.24,frame)
       box(x,CEIL-.2,z+s*(d/2+.06),w+.24,.4,.12,frame)
    }
    if(patch)box(x,Y+.012,z,w*.8,.02,d*.8,'#e8e3b1',0,0,0,true)
    if(rays)for(const sx of [-1,1])for(const sz of [-1,1])
       cone([x+sx*(w/2-.1),CEIL-.3,z+sz*(d/2-.1)],[x+sx*w*.5,Y+.1,z+sz*d*.5],.05,'#fff0b8',true,'post')
 }
 // alien crew figure (original anatomy: flared body, round head, stalk eyes)
 function fig(x,z,f,c,sit=0,y=Y){
    const back=cur;ctx.group('people1')
    const hx=cos(f),hz=sin(f)
    if(sit){
       for(const s of [-1,1]){
          beam([x-hz*s*.12,y+.46,z+hx*s*.12],[x-hz*s*.12+hx*.38,y+.46,z+hx*s*.12+hz*.38],.07,INK)
          beam([x-hz*s*.12+hx*.38,y+.46,z+hx*s*.12+hz*.38],[x-hz*s*.12+hx*.42,y+.06,z+hx*s*.12+hz*.42],.065,INK)
       }
    }else for(const s of [-1,1])beam([x-hz*s*.12,y+.03,z+hx*s*.12],[x-hz*s*.1,y+.74,z+hx*s*.1],.075,INK)
    const by=y+(sit?.5:.74)
    put('flute',x,by+.28,z,.38,.62,.28,c,Math.PI,-f,0)
    put('round',x,by+.82,z,.3,.28,.26,'#55babb',0,-f,0)
    for(const s of [-1,1]){
       put('seed',x+hx*.22-hz*s*.1,by+.86,z+hz*.22+hx*s*.1,.06,.075,.055,INK)
       cone([x-hz*s*.08,by+1.04,z+hx*s*.08],[x-hz*s*.12,by+1.36,z+hx*s*.12],.035,'#55babb')
       put('seed',x-hz*s*.12,by+1.38,z+hx*s*.12,.05,.05,.05,AMBERL,0,0,0,true)
    }
    ctx.group(back)
 }

 // =========================================================================================
 // HUSH: sleep garden. Three pods under timber-and-sage canopies, privacy coves, planted quiet lounge.
 // =========================================================================================
 function hush(){
    group('crew1')
    const pc=[-63.55,-59.4,-55.25], Yt=Y+2.7
    // Moss-green planted threshold and a living south edge behind the pods
    planter(-65.4,.35,-52.9,1.15,.42,WOOD[0])
    for(let i=0;i<8;i++){bush(-65+i*1.6,Y+.4,.75,.7+.12*rnd(i),i%2,i%3===0?'#ffd27a':null,i);}
    for(const x of [-61.5,-57.32])tree(x,1.0,.95,i0(x),3.0,Y,x)
    pc.forEach((cx,i)=>{
       // timber cladding on back and sides (the pod core is a dark box; this makes a cocoon of wood)
       for(let k=0;k<9;k++)box(cx-1.65+k*.4125,Y+1.35,1.68,.34,2.7,.08,WOOD[k%2])
       for(const s of [-1,1])for(let j=0;j<6;j++)box(cx+s*1.78,Y+.24+j*.45,3.3,.07,.4,3.1,WOOD[(j+i)%3])
       // canopy: sage barrel vault, a deeper lip, and a lit underside
       put('half',cx,Yt,3.3,3.9,1.15,3.9,'#7fa398')
       put('half',cx,Yt+.02,3.3,3.92,1.17,.12,'#5f8478')
       put('half',cx,Yt+.02,5.2,3.92,1.17,.12,'#5f8478')
       box(cx,Yt+.02,5.14,3.5,.05,.16,PEACH,0,0,0,true)
       box(cx,Yt+1.28,3.3,.12,.1,3.4,AMBER,0,0,0,true)
       // front: window ring glow, door frame, curtains
       put('band',cx,Y+1.36,4.92,1.12,1.02,1.6,PEACH,0,0,0,true)
       for(const s of [-1,1]){box(cx+s*1.35,Y+1.3,4.92,.3,2.0,.1,['#c9768b','#d98fa0'][i%2]);box(cx+s*1.55,Y+.12,5.1,.1,.2,.4,WOOD[2])}
       // a step, a rug, a bedside lantern
       box(cx,Y+.09,5.35,2.0,.18,.7,WOOD[1])
       put('post',cx,Y+.016,6.25,1.5,.03,1.5,['#d8a88e','#a9b9cf','#c8b0d8'][i])
       put('seed',cx+1.35,Y+.55,5.5,.12,.15,.12,AMBER,0,0,0,true);box(cx+1.35,Y+.25,5.5,.3,.5,.3,WOOD[2])
       // privacy: stepped slat screen across the front, open at one side so the cove is entered from the side
       const sx=i%2?cx-1.7:cx-.1
       // Felt at seated and standing eye height interrupts sightlines through the slats.
       box(sx+.9,Y+1.34,7.49,1.92,1.54,.045,'#37365d')
       slats(sx,7.55,sx+1.8,7.55,Y,2.35,9,[WOOD[0],WOOD[1],'#d6a874'],.07,.14)
       planter(sx-.15,7.4,sx+1.95,7.75,.35,WOOD[2])
       for(let j=0;j<3;j++)bush(sx+.2+j*.75,Y+.35,7.58,.38,i%2,'#ff964d',j+i)
       // pendant halo above each pod
       put('round',cx,Y+4.0,6.2,.34,.42,.34,'#ffe1bd',0,0,0,true);beam([cx,Y+4.2,6.2],[cx,CEIL,6.2],.012,BARK)
       cone([cx-.9,Y+.02,5.6],[cx-1.2,Y+.55,5.7],.12,LEAF[0][1]);fern(cx+1.3,Y,6.9,.55,i%3,i)
    })
    // side fins: partition the coves
    for(const fx of [-65.62,-61.48,-57.33,-53.2]){
       box(fx,Y+1.2,6.2,.12,2.4,3.0,WOOD[0]);box(fx,Y+1.2,6.2,.14,.12,3.0,AMBER,0,0,0,true)
       for(let k=0;k<3;k++)bush(fx,Y+.1,5.1+k*1.1,.38,k%2,null,k)
    }
    // acoustic baffle wall between the sleepers and the kitchen: timber fins, planters on both sides
    box(-52.62,Y+2.5,5.75,.1,5.0,11.5,'#46507a')
    for(let i=0;i<22;i++){
       const z=.4+i*.5, top=4.2+.8*rnd(i*3)
       box(-52.72+(i%2)*.14,Y+top/2,z,.26,top,.14,WOOD[i%3])
       box(-52.92+(i%2)*.1,Y+.9,z,.22,1.8,.14,i%2?'#5d7a8a':'#46507a')
    }
    for(let i=0;i<6;i++){
       const z0=.4+i*1.85
       rect(-53.55,z0,-52.95,z0+1.7,Y,.45+.3*(i%3),WOOD[2])
       bush(-53.25,Y+.45+.3*(i%3),z0+.85,.55,i%2,'#ffd27a',i)
    }
    for(const z of [1.6,6.4,10.6])tree(-53.9,z,.9,1,3.2,Y,z)
    // north half of the same boundary: thick planting with a clear route to the kitchen
    // i===1 is left out: a 1.4 m gap (z 12.8..14.2) is the route to the kitchen, framed by a low timber arch
    for(let i=0;i<5;i++){if(i===1)continue;planter(-53.3,11.8+i*1.2,-52.8,12.8+i*1.2,.4,WOOD[2]);bush(-53.05,Y+.4,12.3+i*1.2,.5,i%3,i%2?'#ff964d':null,i)}
    // timber fins raise the screen to 2.2 m above the planters, z 11.8..16.6, so the lounge is not seen from the kitchen
    for(let k=0;k<4;k++)box(-53.05,Y+1.1,11.9+k*.25,.12,2.2,.14,WOOD[k%3])
    for(let k=0;k<10;k++)box(-53.05,Y+1.1,14.3+k*.25,.12,2.2,.14,WOOD[(k+1)%3])
    for(const z of [12.85,14.15])box(-53.05,Y+1.05,z,.16,2.1,.16,WOOD[0])
    box(-53.05,Y+2.12,13.5,.2,.1,1.5,WOOD[0]);box(-53.05,Y+2.0,13.5,.14,.06,1.3,AMBER,0,0,0,true)
    // ---- quiet lounge ----
    const hx=-59.2,hz=12.2
    well(hx,hz,4.4,4.4,'#c9bf9c',true,false)
    put('post',hx,Y+.25,hz,1.35,.5,1.35,WOOD[2]);put('post',hx,Y+.5,hz,1.28,.05,1.28,'#3a2c2c')
    tree(hx,hz,1.5,0,2.4,Y+.5,3)
    for(let i=0;i<10;i++){
       const a=i*TAU/10; if(i===2||i===3||i===7)continue
       box(hx+cos(a)*1.95,Y+.24,hz+sin(a)*1.95,1.2,.48,.5,i%2?WOOD[0]:WOOD[1],0,a+Math.PI/2,0)
    }
    for(let i=0;i<14;i++){const a=i*.9;bush(hx+cos(a)*(1.5+.1*rnd(i)),Y+.5,hz+sin(a)*1.5,.34,i%3,null,i)}
    // curved daybeds, indigo with peach cushions
    for(const [a0,n,r] of [[1.65,4,3.4],[.1,4,3.4]])for(let i=0;i<n;i++){
       const a=a0+i*.26, x=hx+cos(a)*r, z=hz+sin(a)*r, ry=a+Math.PI/2
       box(x,Y+.26,z,1.0,.46,.85,'#4b4a82',0,ry,0)
       box(x+cos(a)*.38,Y+.62,z+sin(a)*.38,1.0,.5,.16,'#5d5c9a',0,ry,0)
       put('round',x-cos(a)*.1,Y+.55,z-sin(a)*.1,.3,.12,.26,PEACH,0,ry)
    }
    // reflecting pool with stepping stones, reeds, glowing lilies
    rect(-65.1,8.5,-61.9,12.7,Y,.34,WOOD[2]);rect(-64.95,8.65,-62.05,12.55,Y+.3,.06,'#2d7e8c')
    for(let i=0;i<5;i++)put('stone',-64+i*.7,Y+.4,9.2+i*.8,.3,.06,.26,'#a8b3b0')
    for(let i=0;i<7;i++){const x=-64.5+rnd(i)*2.2,z=8.9+rnd(i+9)*3.4;cone([x,Y+.3,z],[x+.05,Y+.9+.4*rnd(i+3),z],.05,LEAF[1][i%3])}
    for(let i=0;i<4;i++){const x=-64.2+rnd(i+20)*2,z=9.2+rnd(i+30)*3;put('round',x,Y+.37,z,.3,.03,.3,LEAF[2][1]);put('seed',x,Y+.42,z,.07,.06,.07,'#ff9bb5',0,0,0,true)}
    // hammock-style egg chair
    {const ex=-55.2,ez=9.4;beam([ex,Y+2.4,ez],[ex,CEIL,ez],.02,BARK)
     put('round',ex,Y+1.5,ez,.6,.55,.6,'#7fa398');put('round',ex,Y+1.38,ez,.46,.26,.46,PEACH)
     put('post',ex,Y+.03,ez,.7,.02,.7,'#a9b9cf');box(ex+.9,Y+.25,ez+.1,.4,.5,.4,WOOD[2]);put('seed',ex+.9,Y+.62,ez+.1,.1,.12,.1,AMBER,0,0,0,true)
     bush(ex-.6,Y,ez+.8,.5,0,null,1);fern(ex+.7,Y,ez-.7,.5,1,2)}
    // meditation deck
    put('post',-55.6,Y+.06,14.9,1.7,.12,1.7,WOOD[1]);put('post',-55.6,Y+.14,14.9,1.55,.04,1.55,WOOD[0])
    for(let i=0;i<3;i++){const a=i*2.1+.4;put('seed',-55.6+cos(a)*.7,Y+.26,14.9+sin(a)*.7,.26,.12,.26,['#9b8fc4','#7fa398','#ffc58a'][i])}
    put('seed',-55.6,Y+.25,14.9,.1,.07,.1,AMBER,0,0,0,true)
    // reading nook against the north wall: shelves, armchairs, a standing lamp
    for(let b=0;b<3;b++){
       rect(-65.35+b*1.2,17.45,-64.2+b*1.2,17.95,Y,2.4,WOOD[b%3])
       for(let j=0;j<4;j++)for(let k=0;k<5;k++)box(-65.15+b*1.2+k*.19,Y+.45+j*.55,17.5,.12,.4,.04,['#ff7583','#5fc9bf','#f6aa53','#b898d8','#fff1c4'][(j*5+k+b)%5])
    }
    for(const [x,z,ry] of [[-64.4,15.9,.6],[-62.6,15.6,-.5]]){
       box(x,Y+.27,z,.85,.45,.8,'#658591',0,ry,0);box(x-.15*sin(ry),Y+.65,z+.28,.85,.6,.16,'#7ba1ac',0,ry,0);put('round',x,Y+.55,z,.3,.1,.28,PEACH,0,ry)
    }
    beam([-61.3,Y,16.9],[-61.3,Y+1.7,16.9],.025,BARK);put('dome',-61.3,Y+1.7,16.9,.3,.22,.3,PEACH,0,0,0,true)
    // moss wall on the north return
    for(let i=0;i<10;i++)for(let j=0;j<6;j++)box(-65.2+i*.55,Y+.45+j*.55+.12*rnd(i+j*7),17.83,.5,.5,.12+.1*rnd(i*3+j),LEAF[0][(i+j)%4])
    for(let i=0;i<4;i++)fern(-64.7+i*1.5,Y+1.2+i%2*1.1,17.6,.5,i%3,i)
    // west hedge and stair screen
    planter(-65.5,6.3,-64.95,8.3,.45,WOOD[2]);planter(-65.5,15.2,-64.95,17.2,.45,WOOD[2])
    for(let i=0;i<4;i++){bush(-65.2,Y+.45,6.7+i*.5,.45,i%3,null,i);bush(-65.2,Y+.45,15.6+i*.5,.45,(i+1)%3,null,i)}
    tree(-65.0,13.6,.85,2,2.6,Y,5)
    // entrance arbor on the north opening
    for(const s of [-1,1]){box(-56.1+s*2.2,Y+1.4,17.6,.2,2.8,.2,WOOD[0]);bush(-56.1+s*2.2,Y,17.6,.45,0,null,s)}
    put('half',-56.1,Y+2.7,17.65,4.6,.9,.22,WOOD[1])
    for(let i=0;i<8;i++)put('round',-58+i*.55,Y+3.4+.2*sin(i*1.7),17.65,.34,.22,.3,LEAF[i%2][i%3])
    for(const dx of [-1.2,.4,1.6])lantern(-56.1+dx,Y+2.2,17.5,AMBER,.15)
    sign('Hush',-56.1,Y+2.2,17.35,1.3,.38,'#2b2e55',Math.PI,PEACH)
    // acoustic clouds and light
    for(const [x,z,r,c] of [[-63.5,11,1.5,'#9b8fc4'],[-56,5,1.8,'#7f9bb0'],[-62,3.5,1.4,'#b7a8d8'],[-55.6,14.6,1.6,'#7f9bb0'],[-62.7,15.6,1.2,'#9b8fc4'],[-58.8,6.3,1.3,'#b7a8d8']])
       put('round',x,CEIL-.3,z,r,.22,r*.8,c)
    well(-62.5,4,1.8,1.4,'#b6a98f',false);well(-56.4,3.6,1.8,1.4,'#b6a98f',false)
    lantern(-61.5,Y+3.6,8,AMBER);lantern(-57,Y+3.7,16.1,AMBER,.14)
    // stepping-stone path from the arbor to the pods
    for(let i=0;i<9;i++)put('stone',-57.5+.25*sin(i*1.3),Y+.03,16.4-i*1.05,.34,.05,.3,'#b0b8bc',0,i)
    // night: warm pools and glowing garden
    group('night1')
    pc.forEach((cx,i)=>{put('post',cx,Y+.022,6.25,1.1,.02,1.1,'#7a4a3a',0,0,0,true);put('seed',cx,Y+1.36,4.97,.62,.55,.05,'#ffb98a',0,0,0,true)})
    put('post',hx,Y+.022,hz,2.4,.02,2.4,'#6a5a3a',0,0,0,true);box(-63.5,Y+.4,10.6,3,.02,4,'#2f9aa0',0,0,0,true)
    for(let i=0;i<9;i++)put('seed',-57.5+.25*sin(i*1.3),Y+.1,16.4-i*1.05,.09,.07,.09,AMBERL,0,0,0,true)
    for(let i=0;i<6;i++)put('seed',-53.3,Y+1.9,.9+i*1.9,.1,.1,.1,PEACH,0,0,0,true)
 }
 const i0=x=>(Math.round(x)%3+3)%3

 // =========================================================================================
 // PLAY: crew games. Table tennis league, arcade bay, game table, bean seats, bouldering wall.
 // Plum and orange with a mint accent; the amber lantern tree stays the thread.
 // =========================================================================================
 function play(){
    group('crew1')
    const PLUM='#5d2a66',PLUM2='#7c3683',MINT='#a2ffce',ORG='#fab06d',TEAL='#168894',PINK='#ff7aa8'
    // court mat under the tables with mint markings
    rect(-64.7,39.5,-56.5,48.2,Y,.035,PLUM)
    for(const z of [39.6,48.1])box(-60.6,Y+.04,z,8.1,.012,.07,MINT)
    for(const x of [-64.6,-56.6])box(x,Y+.04,43.85,.07,.012,8.7,MINT)
    // second table, same build as the existing one at z 45
    {const x=-62,z=41.2,w=3,d=1.6,u=x+w/2,v=z+d/2
     rect(x,z,x+w,z+d,Y+.785,.065,TEAL);put('post',u,Y+.39,v,.14,.78,.14,'#3a2a55')
     box(u,Y+.915,v,.04,.25,d,IVORY);box(u,Y+.82,v,w,.025,.04,IVORY)}
    // paddles and balls, a ladder board and a score flip on both tables
    for(const [x,z] of [[-62.3,45.3],[-58.7,46.3],[-61.8,41.5],[-59.2,42.5]]){put('post',x,Y+.865,z,.1,.015,.1,PINK,Math.PI/2,0,0);put('seed',x+.2,Y+.86,z+.1,.02,.02,.02,IVORY)}
    box(-64.9,Y+1.3,43.8,.1,1.4,3.4,'#3a2a55');sign('Rally',-64.83,Y+1.9,43.8,1.9,.55,PLUM,-Math.PI/2,MINT)
    for(let i=0;i<5;i++)box(-64.8,Y+.85+i*.2,42.7+i*.55,.06,.14,.45,[MINT,ORG,PINK,'#ffd27a',MINT][i],0,0,0,true)
    // hanging lamps and hanging felt baffles over the tables (sound control)
    for(const z of [41.9,45.8]){
       for(const x of [-61.6,-59.4])beam([x,Y+3.4,z],[x,CEIL,z],.012,BARK)
       box(-60.5,Y+3.38,z,3.6,.1,.3,MINT,0,0,0,true)
    }
    for(let i=0;i<6;i++){
       const x=-64.2+i*1.5
       box(x,CEIL-.62,43.8,.09,1.1,7.4,i%2?PLUM2:MINT);box(x,CEIL-1.2,43.8,.1,.06,7.4,AMBER,0,0,0,true)
    }
    // arcade bay: six cabinets facing west
    for(let i=0;i<6;i++){
       const z=38.5+i*1.0, c=[PLUM2,TEAL,'#c8527a',PLUM2,TEAL,'#c8527a'][i], s=[MINT,'#ffd27a',PINK,'#7fe6ff',MINT,'#ffb15c'][i]
       box(-55.3,Y+.9,z,.8,1.8,.85,c)
       // The west face is at x -55.70. Keep the game ahead of the case and behind the stick.
       box(-55.71,Y+1.4,z,.04,.64,.72,INK)
       box(-55.738,Y+1.4,z,.02,.52,.6,'#321c52')
       const pixel=(u,h,w,d,col)=>box(-55.755,Y+h,z+u,.02,d,w,col,0,0,0,true)
       // A paddle returning a ball or a three-pronged ship crossing a gate.
       if(i%2){
          pixel(.06,1.21,.25,.045,s)
          pixel(-.04,1.35,.065,.065,IVORY)
          for(const u of [-.18,0,.18])pixel(u,1.56,.15,.08,u?s:ORG)
       }else{
          pixel(0,1.28,.2,.05,s)
          pixel(0,1.32,.06,.13,s)
          for(const u of [-.19,.19])pixel(u,1.54,.18,.065,ORG)
          pixel(0,1.47,.04,.055,IVORY)
       }
       box(-55.74,Y+1.02,z,.4,.1,.7,'#2b2147')
       put('post',-55.86,Y+1.135,z+.18,.018,.13,.018,IVORY)
       put('seed',-55.86,Y+1.21,z+.18,.056,.056,.056,s,0,0,0,true)
       for(const u of [-.19,-.065])put('post',-55.86,Y+1.084,z+u,.047,.03,.047,u<-.1?PINK:'#ffd27a',0,0,0,true)
       box(-55.4,Y+1.95,z,.8,.28,.85,s,0,0,0,true);box(-55.3,Y+.05,z,.7,.1,.7,'#1a1530')
    }
    // a pair of big racing cabs and a prize cabinet along the east wall
    for(const z of [45.4,47.3]){box(-55.3,Y+.55,z,.9,1.1,1.3,PLUM2);put('half',-55.35,Y+1.1,z,1.0,.7,1.3,TEAL);box(-55.8,Y+1.2,z,.05,.4,1.1,'#7fe6ff',0,0,0,true)}
    box(-55.1,Y+1.1,49.8,.8,2.2,1.5,'#c8527a');box(-55.5,Y+1.4,49.8,.05,1.2,1.2,INK)
    for(let i=0;i<6;i++)put('round',-55.56,Y+1.12+.52*(i>2),49.46+.34*(i%3),.13,.15,.13,[MINT,PINK,ORG][i%3])
    // neon ceiling ribbon over the arcade
    for(let i=0;i<5;i++)box(-56+.1*i,CEIL-.08-.1*i,41.5+i*.01,.1,.08,7.5,[MINT,PINK,ORG,'#7fe6ff',MINT][i],0,0,0,true)
    // game table: round, hex inlay, four stools, game boxes on a shelf
    {const x=-58.4,z=50.1
     put('post',x,Y+.75,z,1.0,.08,1.0,WOOD[1]);put('post',x,Y+.36,z,.18,.72,.18,PLUM)
     put('post',x,Y+.795,z,.8,.01,.8,TEAL)
     for(let i=0;i<6;i++){const a=i*TAU/6;put('seed',x+cos(a)*.45,Y+.84,z+sin(a)*.45,.07,.06,.07,[MINT,PINK,ORG][i%3])}
     put('box',x,Y+.82,z,.2,.04,.2,IVORY,0,.4,0)
     for(let i=0;i<4;i++){const a=i*TAU/4+.4;put('post',x+cos(a)*1.0,Y+.28,z+sin(a)*1.0,.24,.56,.24,[PLUM2,ORG,TEAL,'#c8527a'][i]);put('post',x+cos(a)*1.0,Y+.57,z+sin(a)*1.0,.26,.05,.26,WOOD[1])}
     beam([x,Y+3.1,z],[x,CEIL,z],.012,BARK);put('dome',x,Y+2.85,z,.6,.35,.6,ORG,0,0,0,true)
     fig(x+.2,z-1.15,1.2,AMBER,1);fig(x-1.1,z+.3,0,'#c8527a',1)}
    for(let j=0;j<3;j++){rect(-54.85,48.1+j*.01,-54.6,51.3,Y+1.0+j*.55,.05,WOOD[1])
       for(let k=0;k<5;k++)box(-54.72,Y+1.2+j*.55,48.5+k*.55,.14,.34,.4,[ORG,PLUM2,MINT,PINK,TEAL][(j+k)%5])}
    // bean seats around a round rug, plus a standing lantern cloud
    put('post',-63.1,Y+.02,50.2,1.9,.03,1.9,PLUM2)
    for(let i=0;i<7;i++){
       const a=i*TAU/7+.3,x=-63.1+cos(a)*1.55,z=50.2+sin(a)*1.55
       put('seed',x,Y+.32,z,.58,.36,.54,[ORG,MINT,PINK,'#ffd27a',TEAL,'#c8527a',MINT][i],0,a)
       put('seed',x,Y+.64,z,.32,.2,.3,[ORG,MINT,PINK,'#ffd27a',TEAL,'#c8527a',MINT][i],0,a)
    }
    put('round',-63.1,Y+.28,50.2,.3,.2,.3,IVORY);lantern(-63.1,Y+3.0,50.2,AMBER,.2)
    fig(-64.1,50.9,.5,ORG,1);fig(-62.3,51.3,3.6,MINT,1)
    // bouldering: back wall with route-coloured holds, freestanding crag, crash mats
    rect(-65.4,55.55,-60.6,55.95,Y,4.3,'#3f3552')
    for(let i=0;i<5;i++)for(let j=0;j<5;j++){
       const k=i*5+j,w=.7+.5*rnd(k),h=.6+.3*rnd(k+9)
       box(-65.0+i*.95+.1*rnd(k+3),Y+.35+j*.78,55.5-.05*rnd(k),w,h,.22+.12*rnd(k+5),['#5d4a78','#75618b','#8a76a0','#4b3c66'][(i+j)%4],.05*rnd(k+2)-.025,0,.06*rnd(k+8))
    }
    const routes=[[PINK,[[0,.5],[.5,1.2],[.3,2],[1,2.8],[1.5,3.6]]],[MINT,[[1.8,.4],[2.2,1.1],[2.9,1.9],[3.4,2.6],[3.2,3.5]]],[ORG,[[4,.6],[3.8,1.4],[4.4,2.2],[4.1,3.1],[4.5,3.9]]]]
    for(const [c,hs] of routes)for(const [dx,dy] of hs)put('stone',-65.1+dx,Y+.4+dy,55.33,.17,.12,.1,c,0,0,0,true)
    put('stone',-62.6,Y+4.45,55.2,.34,.12,.15,'#ffd27a',0,0,0,true)
    rect(-65.4,51.4,-60.6,55.5,Y,.28,PLUM)
    box(-63,Y+.3,51.4,4.8,.03,.08,MINT,0,0,0,true)
    // crag: stacked strata blocks (guide §3, one shared dip), coloured holds, mat
    for(let j=0;j<6;j++){
       const w=3.9-j*.32,d=2.0-j*.16
       box(-57.3+j*.09,Y+.35+j*.62,54.55+.05*j,w,.66,d,['#4b3c66','#5d4a78','#75618b','#614d77','#8a76a0','#75618b'][j],-.02,j*.07,0)
    }
    for(const [c,x,y] of [[PINK,-58.6,.5],[PINK,-58.0,1.3],[PINK,-58.4,2.1],[PINK,-57.6,2.9],[MINT,-56.2,.6],[MINT,-56.0,1.5],[MINT,-56.6,2.4],[ORG,-55.5,.5],[ORG,-55.4,1.3]])
       put('stone',x,Y+y+.1,53.5,.17,.12,.1,c,0,0,0,true)
    rect(-59.6,51.3,-54.8,53.5,Y,.28,PLUM);rect(-59.6,51.3,-54.8,51.38,Y+.28,.02,MINT,true)
    fig(-60.9,52.4,1.57,'#c8527a');put('round',-60.9,Y+2.3,55.3,.17,.17,.17,'#55babb')
    // lantern trees and light wells (the thread), a timber slat entry gate
        planter(-65.45,37.4,-64.5,39.2,.45,WOOD[2])
    tree(-65.0,38.3,.85,1,2.5,Y,2)
    well(-60.5,43.8,3.4,3.0,'#c7a8d8',false);well(-58.5,50.1,2.2,2.2,'#c7a8d8',false)
    // noise buffer along the Wardrobe side: slat baffle with planters
    slats(-54.6,52,-54.6,55.6,Y,3.2,7,[WOOD[0],WOOD[1]],.1,.28)
    // people
    fig(-63.6,43.2,0,ORG);fig(-57.9,43.4,Math.PI,MINT);fig(-56.4,40.9,Math.PI,'#c8527a')
    // night: pinball glow, mat edges, neon
    group('night1')
    for(let i=0;i<6;i++)box(-56.4,Y+.06,38.5+i,.9,.03,.9,[MINT,'#ffd27a',PINK,'#7fe6ff',MINT,'#ffb15c'][i],0,0,0,true)
    for(const x of [-64.6,-56.6])box(x,Y+.05,43.85,.07,.02,8.7,MINT,0,0,0,true)
    put('post',-63.1,Y+.05,50.2,1.9,.02,1.9,'#8a3a8a',0,0,0,true)
 }

 // =========================================================================================
 // CAFE: free kitchen. Serving line, micro-kitchen, coffee bar, hydration, tray return, varied seating.
 // Cream, lime and teal with an orange accent; a warm timber annex spills into the corridor north of the room.
 // =========================================================================================
 function cafe(){
    group('crew1')
    const TEAL='#3f8a86',ORG='#f08a3c',LIME='#cce4a9'
    // annex floor: timber boards in two tones
    for(let i=0;i<8;i++)rect(-52.5,11.55+i*.62,-40.2,12.1+i*.62,Y-.005,.03,i%2?'#d9b48a':'#c9a276')
    // seating: table centrepieces tell the meal story
    for(let i=0;i<4;i++)for(let j=0;j<2;j++){
       const x=-51.9+2.85*i+.7,z=.9+j*3.4+.4
       put('post',x,Y+.84,z,.1,.14,.1,[TEAL,ORG,'#ffd27a'][(i+j)%3]);bush(x,Y+.9,z,.16,i%3,null,i+j)
       if((i+j)%2===0){put('post',x+.35,Y+.78,z-.1,.1,.03,.1,IVORY);put('post',x-.3,Y+.78,z+.1,.06,.06,.06,ORG)}
    }
    // skylights, tree and hanging gardens over the dining floor
    well(-49,2.9,3.6,2.6,'#e5d6ae');well(-44.5,2.9,3.6,2.6,'#e5d6ae')
    for(const x of [-50.5,-47.5,-44.5,-41.5]){
       beam([x,Y+3.9,6.2],[x,CEIL,6.2],.012,BARK);box(x,Y+3.8,6.2,.6,.18,.34,WOOD[2])
       for(let k=0;k<5;k++)cone([x-.2+k*.1,Y+3.75,6.2],[x-.28+k*.14,Y+3.1+.2*rnd(k+x),6.25],.05,LEAF[k%3][1+k%2])
       put('round',x,Y+3.95,6.2,.3,.16,.2,LEAF[0][2])
    }
    // acoustic cloud panels
    for(const [x,z,r] of [[-49,1.2,1.5],[-45.2,1.4,1.4],[-43,5,1.3],[-50.5,5,1.2]])put('round',x,CEIL-.3,z,r,.2,r*.7,CREAM)
    // east wall booths: banquettes, tables, stools
    for(let b=0;b<2;b++){
       const z0=.4+b*1.65,z1=z0+1.5,zc=(z0+z1)/2
       box(-40.65,Y+.25,zc,.7,.5,1.5,TEAL);box(-40.34,Y+.85,zc,.14,1.2,1.5,WOOD[b%3]);put('half',-40.34,Y+1.4,zc,.15,.3,1.5,WOOD[b%3],0,0,Math.PI/2)
       for(const z of [z0-.02,z1+.02])box(-41.25,Y+.7,z,2.1,1.4,.07,WOOD[(b+1)%3])
       put('post',-41.4,Y+.38,zc,.45,.76,.45,CREAM);put('post',-41.4,Y+.76,zc,.5,.04,.5,WOOD[1]);box(-41.4,Y+.9,zc,.04,.18,.04,ORG,0,0,0,true)
       for(const s of [-.35,.35])put('post',-42.15,Y+.24,zc+s,.2,.48,.2,[ORG,LIME][b])
       box(-40.85,Y+.52,zc,.65,.08,1.45,'#2f726f')
       lantern(-41.2,Y+3.0,zc,AMBER,.14)
    }
    // serving line: front lip, colour-coded stations, rails and lit heat bars, hood, menu signs
    rect(-50.4,6.68,-40.4,7.1,Y,.95,WOOD[1]);rect(-50.45,6.66,-40.35,7.1,Y+.95,.06,CREAM)
    const st=[['Soup','#e0a14a',-50.4],['Hot','#e0563c',-47.9],['Greens','#5fa65a',-45.4],['Bakes','#e8a8a8',-42.9]]
    for(const [name,c,x0] of st){
       rect(x0,6.64,x0+2.4,6.72,Y+.2,.7,c)
       for(let k=0;k<3;k++)put('post',x0+.5+k*.7,Y+1.66,8.6+.2*(k%2),.28,.08,.28,['#cfd8d0','#e8dcc0','#b8c9c0'][k])
       box(x0+1.2,Y+2.6,7.5,.06,.5,.05,'#3a3a3a')
       beam([x0+1.2,Y+2.85,7.5],[x0+1.2,CEIL,7.5],.012,BARK)
       sign(name,x0+1.2,Y+2.4,7.45,1.5,.45,c==='#e8a8a8'?'#6a3a44':'#2b2e55',0,'#fff1c4')
    }
    for(let x=-50.3;x<=-40.5;x+=2.45){box(x,Y+2.1,6.85,.04,.8,.04,'#cfd8d0');box(x+1.2,Y+2.52,6.85,2.4,.04,.05,'#cfd8d0');box(x+1.2,Y+2.48,6.85,2.4,.03,.05,AMBERL,0,0,0,true)}
    box(-45.4,Y+3.15,9.7,10,.5,2.8,'#9db2b0');box(-45.4,Y+3.65,9.7,3.2,1.3,1.4,'#8aa09e');box(-45.4,Y+2.88,9.7,9.6,.04,2.5,'#ffe1a8',0,0,0,true)
    for(let k=0;k<4;k++)beam([-48.5+2*k,Y+4.3,9.7],[-48.5+2*k,CEIL,9.7],.05,'#8aa09e')
    // micro-kitchen on the island's north face: fridges, cupboards, sink, snack shelf
    rect(-50.4,11.55,-45.3,12.35,Y,.92,WOOD[0]);rect(-50.45,11.52,-45.25,12.38,Y+.92,.05,CREAM)
    for(let k=0;k<2;k++)rect(-50.4+k*.85,11.55,-49.6+k*.85,12.35,Y+.92,1.4,['#cfd8d0','#b8cfc9'][k])
    for(let k=0;k<5;k++)box(-50.2+k*1.0,Y+.5,12.36,.9,.8,.03,['#3f8a86','#e8dcc0','#f08a3c','#e8dcc0','#3f8a86'][k])
    box(-47.9,Y+1.02,11.95,.9,.05,.5,'#8aa09e');put('post',-47.9,Y+1.04,11.95,.18,.02,.18,'#233');beam([-47.9,Y+1.0,12.2],[-47.9,Y+1.4,12.2],.025,'#cfd8d0');box(-47.9,Y+1.4,12.05,.04,.04,.3,'#cfd8d0')
    box(-46.6,Y+1.15,11.9,.5,.3,.4,'#3a3a3a');box(-46.6,Y+1.18,12.1,.35,.2,.02,'#7fe6ff',0,0,0,true)
    for(let k=0;k<3;k++){rect(-48.8+k*1.3,11.52,-47.7+k*1.3,11.6,Y+1.9,.05,WOOD[1]);for(let q=0;q<4;q++)put('post',-48.6+k*1.3+q*.26,Y+2.05,11.54,.1,.22,.1,[ORG,TEAL,'#ffd27a',LIME][(q+k)%4])}
    sign('Micro kitchen',-48,Y+2.72,12.45,2.3,.5,'#2b5c5a',Math.PI,'#fff1c4')
    // coffee bar against the island's north face, with a queue rail and stools
    rect(-44.7,11.55,-40.5,12.45,Y,1.0,WOOD[1]);rect(-44.75,11.5,-40.45,12.52,Y+1.0,.06,'#fff2cd')
    box(-43.6,Y+1.32,12.0,.9,.52,.5,'#b8c9c0');box(-43.6,Y+1.62,12.0,.7,.1,.4,'#8aa09e');put('post',-42.6,Y+1.18,12.0,.22,.24,.22,'#3a3a3a');put('post',-42.1,Y+1.15,12.0,.16,.18,.16,'#b8c9c0')
    for(let k=0;k<5;k++)put('post',-41.4+k*.18,Y+1.1,12.3,.07,.1,.07,[CREAM,ORG,TEAL,CREAM,ORG][k])
    for(const x of [-44.2,-41.4])lantern(x,Y+2.9,12.9,AMBER,.17)
    sign('Coffee',-42.6,Y+3.0,12.55,1.5,.45,'#4a2e1d',Math.PI,'#ffd27a')
    for(let k=0;k<4;k++){put('post',-44.1+k*.9,Y+.38,13.05,.24,.76,.24,[ORG,TEAL][k%2]);put('post',-44.1+k*.9,Y+.78,13.05,.26,.05,.26,WOOD[1])}
    // hydration station: timber tower, three lit taps, cup stack, tiny planter crown
    rect(-52.3,12.6,-51.0,13.9,Y,1.15,WOOD[0]);rect(-52.3,12.6,-51.0,13.9,Y+1.15,.06,CREAM)
    for(let k=0;k<3;k++){box(-52.1+k*.45,Y+.75,12.58,.2,.4,.05,'#cfd8d0');box(-52.1+k*.45,Y+.9,12.55,.08,.08,.06,['#7fe6ff','#8ff0c8','#ffd27a'][k],0,0,0,true)}
    for(let k=0;k<4;k++)put('post',-51.4,Y+1.3+k*.05,13.3,.09,.05,.09,IVORY)
    bush(-51.65,Y+1.22,13.3,.35,1,null,1);sign('Water',-51.65,Y+2.3,13.5,1.3,.4,'#1d5d7a',-Math.PI/2*0,'#bff5ff')
    beam([-51.65,Y+2.1,12.62],[-51.65,CEIL,12.62],.012,BARK)
    // high bar with stools
    rect(-50.3,14.0,-45.5,14.7,Y+1.0,.07,WOOD[1]);for(const x of [-50.1,-48,-45.7])rect(x-.05,14.2,x+.05,14.5,Y,1.0,'#8aa09e')
    for(let k=0;k<6;k++)for(const z of [13.55,15.15]){put('post',-49.9+k*.85,Y+.38,z,.16,.76,.16,'#8aa09e');put('post',-49.9+k*.85,Y+.78,z,.24,.06,.24,[ORG,TEAL,'#ffd27a'][k%3])}
    for(let k=0;k<3;k++)lantern(-49+k*1.8,Y+2.7,14.35,[AMBER,'#ffd27a',AMBER][k],.15)
    // tray return and sorting bins by the east exit
    rect(-43.3,14.8,-40.6,15.3,Y,.9,'#8aa09e');rect(-43.3,14.8,-40.6,15.3,Y+.9,.04,CREAM)
    for(let k=0;k<3;k++){
       const x=-42.85+k*.9
       box(x,Y+.4,15.75,.7,.8,.7,['#4a9a5a','#4d86c4','#9aa4a4'][k])
       // The return is approached from the north. Give the bins different openings.
       // a cream lid rim and a label plate on the north face tell the three streams apart from the approach
       box(x,Y+.812,15.75,.64,.012,.64,CREAM)
       sign(['Scraps','Cups','Cutlery'][k],x,Y+.55,16.11,.6,.2,['#2f6b3a','#2d5f9a','#4f5a5a'][k],Math.PI,'#fff1c4')
       if(k===1)put('post',x,Y+.82,15.75,.18,.016,.18,INK)
       else box(x,Y+.82,15.75,.52,.016,k===0?.38:.13,INK)
    }
    // Full-depth shelves support the trays, leaving empty bays to return more.
    for(let j=0;j<4;j++){
       const h=Y+1.2+j*.4
       box(-41.95,h,15.05,2.7,.04,.46,'#cfd8d0')
       for(let k=0;k<6;k++){
          if((j+k)%3===0)continue
          const x=-43.075+k*.45
          box(x,h+.045,15.08,.4,.05,.34,['#5d6a68','#6f7c79','#4f5a5a'][k%3]);box(x+.08,h+.075,15.1,.12,.012,.1,'#b98a5a')
       }
    }
    for(const x of [-43.3,-40.6])box(x,Y+1.6,15.05,.05,1.5,.5,'#8aa09e')
    sign('Used trays',-41.95,Y+3.1,15.1,1.6,.42,'#3a3f3f',Math.PI,'#fff1c4')
    beam([-41.95,Y+2.95,15.1],[-41.95,CEIL,15.1],.012,BARK)
    // clean trays start the line at its west end, far from the used-tray rack and bins at the east exit
    box(-50.85,Y+.45,6.9,.55,.9,.42,'#cfd8d0');box(-50.85,Y+.92,6.9,.6,.04,.46,CREAM)
    for(let k=0;k<5;k++)box(-50.85,Y+.97+k*.03,6.9,.5,.025,.38,[CREAM,'#f7e7bf'][k%2])
    beam([-51.12,Y+.94,6.7],[-51.12,Y+2.0,6.7],.015,'#cfd8d0');beam([-50.58,Y+.94,6.7],[-50.58,Y+2.0,6.7],.015,'#cfd8d0')
    sign('Clean trays',-50.85,Y+2.05,6.7,1.1,.3,'#2b5c5a',0,'#fff1c4')
    // lantern trees, planter dividers (the thread)
    planter(-43.4,13.3,-42.6,14.0,.4,WOOD[2])
    tree(-41.2,13.55,.8,0,2.5,Y+.4,4);planter(-41.7,13.2,-40.7,14.2,.4,WOOD[2])
    planter(-52.4,7.1,-51.5,9.4,.45,WOOD[2]);tree(-51.95,8.2,.9,1,2.5,Y+.45,1);for(let i=0;i<3;i++)bush(-51.95,Y+.45,7.4+i*.8,.4,i%3,null,i)
    planter(-52.4,9.8,-51.2,11.3,.45,WOOD[2]);for(let i=0;i<3;i++)bush(-51.8,Y+.45,10.0+i*.5,.42,(i+1)%3,'#ffd27a',i)
    // aisle runner + crew staff figures
    rect(-51.5,5.9,-41.4,6.45,Y,.012,'#e8a870')
    fig(-47.9,5.95,1.57,ORG);fig(-45.3,5.95,1.57,'#55c4b3');fig(-43.2,13.3,1.57,'#c8527a');fig(-46.6,14.8,-1.57,AMBER,1)
    // night
    group('night1')
    for(let x=-50.3;x<=-40.5;x+=2.45)box(x+1.2,Y+1.07,6.8,2.2,.02,.06,'#ffb15c',0,0,0,true)
    for(let i=0;i<4;i++)for(let j=0;j<2;j++)box(-51.9+2.85*i+.7,Y+.8,.9+j*3.4+.4,.3,.02,.3,'#ffc58a',0,0,0,true)
    box(-51.65,Y+.88,12.58,.7,.02,.04,'#7fe6ff',0,0,0,true);box(-47.9,Y+.0+1.0,12.7,2.5,.02,.05,'#ffd27a',0,0,0,true)
 }

 hush();play();cafe()
}
