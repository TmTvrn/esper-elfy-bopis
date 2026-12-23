// Under the Pond (atlas/pond.md). All six guest washrooms share the petal boat
// and pearl trail. Station, Loop and Attic pick up different colours in the sail.
import {ctx,cos,sin,tau} from '../core/scene-context.mjs'
const pearl='#fff1d2',gold='#ffc778', plum='#54305e',jade='#2a8683',pink='#ff80ae'
const sail=['#ffbfd3','#ffe395','#e1c5ff']
import * as T from 'three'

// Batch the cut faces of each installation. Coordinates follow model.mjs.
const enamel=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
function facets(group){
 const positions=[],colors=[]
 function face(c,a,b,d,e){
   const tint=new T.Color(c)
   for(const [x,y,z] of e?[a,b,d,a,d,e]:[a,b,d]){
     positions.push(x,y,-z)
     colors.push(tint.r,tint.g,tint.b)
   }
 }
 face.finish=()=>{
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
   g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
   ctx.groups[group].add(new T.Mesh(g,enamel))
 }
 return face
}

// Petals meet along a folded keel, climbing higher at the prow.
function boat(face,x,y,z,r,l){
 const {put}=ctx,hero=r>.4
 const W=[0,.14,.235,.27],H=[0,.105,.23,.35]
 const point=(t,s,k,o=0)=>[x+r*t,y+r*(.45*t**4-.14*t+H[k]-.22),z+r*s*((1-t*t)*W[k]+o)]
 const tierC=[['#ffb46e','#ffd68a','#ffa166'],['#f77a9b','#ff97b0','#ef6d91'],['#dc5489','#f26ea0','#cf4a7e']]
 for(const s of [-1,1])for(let i=0;i<12;i++){
   const t=i/6-1,u=(i+1)/6-1
   for(let k=0;k<3;k++){
     const a=point(t,s,k),b=point(u,s,k),c=point(u,s,k+1),d=point(t,s,k+1)
     face(tierC[k][0],a,b,c)
     face(tierC[k][i%2?1:2],a,c,d)
   }
   const a=point(t,s,3),b=point(u,s,3)
   face(sail[l],a,b,[b[0],b[1]-.034*r,b[2]],[a[0],a[1]-.034*r,a[2]])
   if(hero){
     // Slim brass gunwale cap and V-profile lower keel spine.
     const ag=[a[0],a[1]+.012*r,a[2]],bg=[b[0],b[1]+.012*r,b[2]]
     face('#ffd97c',a,b,bg,ag)
     const k0=point(t,s,0,.020),k1=point(u,s,0,.020),kd0=point(t,0,0),kd1=point(u,0,0)
     kd0[1]-=.014*r;kd1[1]-=.014*r
     face(i%2?'#ffd270':'#d89438',kd0,kd1,k1,k0)
   }
 }
 if(hero){
   // Overlapping sculpted outer coral/peach petal fins and seam-aligned curved brass keel ribs.
   for(const s of [-1,1]){
     for(let p=0;p<5;p++){
       const tc=-.68+p*.34,tl=tc-.152,tr=tc+.152
       const baseL=point(tl,s,0,.018),baseR=point(tr,s,0,.018)
       const midL=point(tl*.94,s,1,.036),midR=point(tr*.94,s,1,.036)
       const tip=point(tc,s,3,.058)
       tip[1]+=.035*r
       face(p%2?'#ffa874':'#ffc27e',baseL,baseR,midR,midL)
       face(p%2?'#f7749c':'#ff8ead',midL,midR,tip)
     }
     for(const tc of [-.51,-.17,.17,.51]){
       const t=tc-.018,u=tc+.018
       for(let k=0;k<3;k++){
         const a=point(t,s,k,.022),b=point(u,s,k,.022),c=point(u,s,k+1,.022),d=point(t,s,k+1,.022)
         face(k===0?'#c9832c':k===1?'#eeb048':'#ffda7d',a,b,c,d)
       }
     }
   }
   // Curled golden prow scroll at the high end (t = -1) and finial bead at stern (t = 1).
   const prow=point(-1,0,3)
   put('round',prow[0]-.03*r,prow[1]+.03*r,z,.046*r,.046*r,.046*r,'#ffd372',0,0,0,true)
   put('round',prow[0]-.008*r,prow[1]+.078*r,z,.034*r,.034*r,.034*r,gold,0,0,0,true)
   put('round',prow[0]+.032*r,prow[1]+.072*r,z,.024*r,.024*r,.024*r,'#ffe59c',0,0,0,true)
   const stern=point(1,0,3)
   put('round',stern[0]+.015*r,stern[1]+.012*r,z,.038*r,.038*r,.038*r,gold,0,0,0,true)
   // Sculpted golden lotus-bird mast ornament on a stepped brass pedestal.
   put('post',x,y+.02*r,z,.12*r,.05*r,.12*r,'#c9842c')
   put('flute',x,y+.16*r,z,.092*r,.28*r,.092*r,'#e5a43e')
   put('round',x,y+.34*r,z,.108*r,.128*r,.108*r,'#ffd574',0,0,0,true)
   put('stone',x-.02*r,y+.45*r,z,.078*r,.088*r,.078*r,'#ffe699',0,0,.32,true)
   put('spire',x-.085*r,y+.475*r,z,.034*r,.085*r,.034*r,gold,0,0,1.25,true)
 }else{
   put('flute',x,y+.136*r,z,.094*r,.327*r,.094*r,gold)
   put('stone',x,y+.35*r,z,.119*r,.152*r,.119*r,gold,0,0,.27,true)
   for(const s of [-1,1])put('round',...point(s,s,3),.04*r,.04*r,.04*r,gold)
 }
}

export function washstand([x,z,w,d],y,l){
 const {box,put,beam}=ctx,face=facets('fit'+l)
 const side=x>0?1:-1,at=t=>z+(side===1?t:d-t)
 // Plum backsplash wall with recessed dark-plum border and stepped brass cap.
 box(x+w/2,y+1.23,at(.048),w,2.46,.092,plum)
 box(x+w/2,y+2.42,at(.098),w,.052,.016,'#3d2047')
 box(x+w/2,y+2.455,at(.110),w+.02,.028,.034,'#e3a23d')
 box(x+w/2,y+2.473,at(.116),w+.028,.014,.026,'#ffdc82')
 for(const ex of [x+.022,x+w-.022])box(ex,y+1.23,at(.098),.044,2.42,.016,'#3d2047')
 for(let j=0;j<4;j++){
   const cx=x+j+.5,h=j===0?.75:.85,top=y+h
   // Recess plumbing at the low station (j=0) for clear wheelchair/cart knee clearance.
   const depth=j===0?.15:.612
   box(cx,y+h/2,at(depth/2),.998,h,depth,'#163643')
   // Dark contact-shadow reveal beneath the counter overhang and wainscoting flutes.
   box(cx,top-.102,at(depth/2+.014),.998,.022,depth+.028,'#0d232d')
   const fluteH=h-.286,fluteY=y+.174+fluteH/2
   for(let i=-4;i<=4;i++){
     box(cx+i*.11,fluteY,at(depth),.074,fluteH,.030,i%2?'#2c4e60':'#365d70')
     box(cx+i*.11,fluteY,at(depth+.015),.030,fluteH-.02,.008,'#457084')
   }
   // Tiered brushed-brass kick-trim plinth strictly flush to each station's depth.
   box(cx,y+.089,at(depth/2+.018),.998,.012,depth+.036,'#59381d')
   box(cx,y+.125,at(depth/2+.017),.998,.062,depth+.034,'#df9c38')
   box(cx,y+.165,at(depth/2+.020),.998,.018,depth+.040,'#ffd778')
   // Subtle painted contact shadows on floor tiles (flush at y+.0855, zero physical step).
   box(cx,y+.0855,at(depth+.055),.998,.002,.09,'#7ab5a7')
   if(j===0)box(cx,y+.0852,at(.44),.998,.002,.52,'#8dc5b7')
   // Teal-jade counter slab with bright front bevel and backsplash cove trim.
   box(cx,top-.046,at(.426),.998,.092,.62,'#247367')
   box(cx,top-.009,at(.738),.998,.018,.014,'#349082')
   box(cx,top+.018,at(.108),.998,.036,.028,'#1b5750')
   box(cx,top+.039,at(.106),.998,.010,.018,'#e5a643')
   // Sculpted warm-ceramic basin bowl with recessed jade well & brass drain,
   // plus stepped riveted brass porthole mirror with graduated glass & specular streaks.
   const bowl=(t,r,H)=>[cx+.408*r*cos(t),top+H,at(.461+.253*r*sin(t))]
   const glass=(t,r,D)=>[cx+.43*r*cos(t),y+1.677+.551*r*sin(t),at(D)]
   for(let i=0;i<24;i++){
     const t=i*tau/24,u=(i+1)*tau/24,topHalf=i<12
     for(const [r,H,R,K,c] of [
       [1.02,.003,1,.038,'#bfa073'],
       [1,.038,.94,.052,'#f2dcb4'],
       [.94,.052,.84,.050,'#fff5de'],
       [.84,.050,.78,.032,'#e0ca9f'],
       [.78,.032,.64,.006,topHalf?'#348982':'#53b6a0']
     ])face(c,bowl(t,r,H),bowl(u,r,H),bowl(u,R,K),bowl(t,R,K))
     face(topHalf?'#7ad9c4':'#8ee5d1',bowl(t,.64,.006),bowl(u,.64,.006),bowl(0,0,.004))
     // Stepped brass porthole bezel with outer shadow halo & inner dark reveal.
     for(const [r,D,R,E,c] of [
       [1.055,.098,1.02,.098,'#3a1f45'],
       [1.02,.098,1.02,.154,'#784623'],
       [1.02,.154,.962,.168,topHalf?'#ffd377':'#d89236'],
       [.962,.168,.91,.156,topHalf?'#ffe69c':'#b87429'],
       [.91,.156,.91,.148,'#54331b']
     ])face(c,glass(t,r,D),glass(u,r,D),glass(u,R,E),glass(t,R,E))
     // Graduated mirror glass tint from sky-aqua top to deep slate-teal bottom.
     const gc=i>=2&&i<10?'#7ea8b6':i<12?'#6f98a8':i<20?'#5f8497':'#688ea0'
     face(gc,glass(t,.912,.148),glass(u,.912,.148),glass(0,0,.148))
   }
   // Two crisp diagonal specular bevel streaks across each mirror.
   face('#a9ccd6',...[2.4,3.8,14.4,15.8].map(i=>glass(i*tau/24,.902,.151)))
   face('#c7e3ea',...[4.3,5.1,16.3,17.1].map(i=>glass(i*tau/24,.902,.151)))
   // Twelve subtle brass porthole rivets around each stepped bezel.
   for(let i=0;i<12;i++){
     const t=i*tau/12
     put('round',...glass(t,.985,.170),.016,.016,.012,i<6?'#ffe390':'#e2a13e')
   }
   // Concentric brass drain ring & dark center.
   put('post',cx,top+.007,at(.46),.042,.005,.042,gold)
   put('post',cx,top+.009,at(.46),.024,.005,.024,'#245859')
   // Arched brass gooseneck tap with deck escutcheon, lever handle & aerator collar.
   put('post',cx,top+.012,at(.185),.048,.024,.048,'#c9842c')
   put('post',cx,top+.030,at(.185),.034,.016,.034,gold)
   beam([cx,top+.065,at(.185)],[cx-.068,top+.085,at(.195)],.014,'#ffe088')
   put('round',cx-.072,top+.087,at(.196),.016,.016,.016,gold)
   const tapPts=[
     [cx,top+.03,at(.185)],[cx,top+.21,at(.185)],[cx,top+.285,at(.225)],
     [cx,top+.295,at(.305)],[cx,top+.255,at(.372)],[cx,top+.192,at(.394)]
   ]
   for(let k=0;k<tapPts.length-1;k++)beam(tapPts[k],tapPts[k+1],.024,k<1?'#e3a23d':'#ffd272')
   for(let k=2;k<=4;k++)put('round',...tapPts[k],.025,.025,.025,'#ffd87d')
   put('post',cx,top+.188,at(.396),.028,.016,.028,'#c9842c')
   // Mini petal soap boat & sculpted ceramic soap pump.
   put('post',cx+.26,top+.012,at(.24),.062,.024,.062,'#c9842c')
   put('post',cx+.26,top+.032,at(.24),.044,.028,.044,gold)
   boat(face,cx+.26,top+.076,at(.24),.143,l)
   put('flute',cx-.31,top+.108,at(.219),.086,.216,.079,pearl)
   put('post',cx-.31,top+.216,at(.219),.052,.018,.052,'#e2c69c')
   put('post',cx-.31,top+.244,at(.219),.024,.062,.024,'#e3a23d')
   box(cx-.28,top+.278,at(.219),.096,.020,.026,'#ffd87d')
   // Graduated pearl crown arching each porthole and ascending garland toward the low basin.
   const crownScale=1+.08*(3-j)
   for(let i=-3;i<=3;i++){
     const r=(i===0?.066:.043-.006*Math.abs(i))*crownScale
     put('round',...glass(tau/4+i*.273,1.095,.188),r,r,r,i===0?'#fff8e6':pearl,0,0,0,true)
   }
   for(let i=1;i<=5;i++){
     const r=(.054-.006*i)*(j===0?1.08:1)
     put('round',cx-side*i*.117,y+2.28+.18*sin(i*.3)+(j===0?.018*i:0),at(.182),r,r,r,i%2?'#fff6de':pearl,0,0,0,true)
   }
 }
 face.finish()
}

// Pond has no door of its own. Guests walk in from the north aisle through the 3.2 m channel between the
// MEP riser (x 26.6 to 28.6) and the south-east freight lift (x 31.8 to 35), over the orange freight stage.
// Sign that channel at both approaches and on its walls, and close the 0.75 m crevice between the stair
// foot and the first stall, which otherwise reads as the doorway (the teal ST-P pad is only the stair landing).
function pondWayIn(y){
 const {box,sign}=ctx
 const ink='#54305e',gold='#ffc778',jade='#287875'
 sign('\u2190 WC',27.6,y+2.3,15.07,1.8,.4,ink,Math.PI,pearl)
 sign('WC \u2192',33.4,y+2.3,15.07,1.8,.4,ink,Math.PI,pearl)
 sign('WC \u2193',28.67,y+2.2,13.5,1.7,.4,ink,Math.PI/2,pearl)
 sign('WC \u2193',31.73,y+2.2,13.5,1.7,.4,ink,-Math.PI/2,pearl)
 for(const [px,rot] of [[27.6,0],[33.4,0]])box(px,y+2.3,15.045,1.9,.46,.02,gold,0,rot,0,true)
 // Closed end: a full-height panel in the stall colour, capped and skirted like the stall fronts.
 if(!ctx.P.streets||y>1){   // on the ground floor the lift housing closes the end
  box(26.42,y+1.15,11.3,.8,2.3,.1,jade)
  box(26.42,y+2.31,11.3,.84,.05,.14,ink)
  box(26.42,y+.06,11.3,.84,.12,.14,ink)
 }
}

// Reed is the same plan turned round: the way in is the 3.4 m channel (z 44.6 to 48) between the screen
// and the MEP2 riser / north-west lift, reached from the east. Nothing named it, and the channel ends in the
// plain east face of the family cubicle. Name the end of the channel, and the riser and screen along it.
function reedWayIn(y){
 const {box,sign}=ctx
 const ink='#54305e',gold='#ffc778'
 sign('\u2190 WC',-14.13,y+2.1,46.95,1.4,.42,ink,Math.PI/2,pearl)
 box(-14.15,y+2.1,46.95,.02,.5,1.5,gold,0,0,0,true)
 sign('\u2190 WC',-6.3,y+2.3,47.93,1.8,.4,ink,0,pearl)
 sign('WC \u2190',-11,y+2.3,44.62,1.8,.4,ink,Math.PI,pearl)
}

export function pondCeiling(x,y,z,l,reed){
 if(reed)reedWayIn(y);else pondWayIn(y)
 const {put,box,beam,D}=ctx,face=facets('details'+l)
 const [X,Z,W,H]=D.rooms[(reed?'REED':'WC')+l].b
 const nx=Math.round(W),nz=Math.round(H),dx=(W-.38)/nx,dz=(H-.38)/nz
 for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)
   box(X+.19+(i+.5)*dx,y+.081,Z+.19+(j+.5)*dz,dx-.010,.006,dz-.010,
       ['#a8dbcb','#b8e5d5','#b0ded0','#a4d8c9'][(i+3*j+i*j)%4])
 // Keep the latches proud of the door skin and the threshold clear.
 for(let {k,b:[a,b,w,d0],l:level} of D.items){
   if(k==='stall'&&level!=='0'&&b===42.25&&a<-13){w=a<-18.9?1.27:w;a=a<-18.9?-24.95+Math.round((a+25.7)/1.38)*1.3:a<-17?-18.45:-16.22}   // as in fittings.mjs
   const d=ctx.P.streets&&k==='stall'&&level==='0'&&a===26.8&&b===8.2?2.28:d0   // as in fittings.mjs
   if(level!==l||k!=='stall'||a<X||a>=X+W||b<Z||b>=Z+H)continue
   const u=a+w/2,v=b+d
   // Crisp sage-mint stall door leaf with inset bevel panel & dark-teal bottom rail.
   box(u,y+1.21,v+.006,w-.132,2.08,.013,'#7eae9e')
   box(u,y+1.52,v+.014,w-.26,1.08,.005,'#8bbba9')
   box(u,y+.21,v+.014,w-.134,.075,.010,'#245963')
   // Dark-teal vertical frame pilasters over divider edges (clear doorway) & headrail moulding.
   for(const px of [a+.035,a+w-.035]){
     box(px,y+1.15,v+.012,.072,2.30,.044,'#194354')
     box(px,y+.0855,v+.045,.12,.002,.08,'#7fb8aa')
   }
   box(u,y+2.285,v+.014,w,.075,.048,'#153948')
   box(u,y+2.244,v+.018,w-.13,.016,.016,'#e6a742')
   // Five-petal luminous lotus-crest badge with warm golden base bud.
   put('stone',u,y+1.66,v+.024,.062,.148,.016,'#ffa8c8',0,0,0,true)
   for(const s of [-1,1]){
     put('stone',u+s*.092,y+1.615,v+.022,.054,.128,.015,pink,0,0,-s*.56,true)
     put('stone',u+s*.152,y+1.565,v+.020,.042,.092,.014,'#e06291',0,0,-s*1.04,true)
   }
   put('round',u,y+1.545,v+.027,.028,.022,.014,'#ffe088',0,0,0,true)
   // Stepped dark-bronze & brushed-brass latch escutcheon.
   box(a+w-.23,y+1.16,v+.017,.126,.316,.016,'#40292b')
   box(a+w-.23,y+1.16,v+.029,.084,.236,.018,'#e3a23d')
   box(a+w-.23,y+1.14,v+.041,.042,.148,.014,'#ffdb7e')
   box(a+w-.23,y+1.245,v+.040,.034,.026,.010,'#6ce6d4',0,0,0,true)
 }
 // Radially graduated translucent-look aqua/teal ceiling pond.
 const waterRings=reed
   ?[['#3fd0cc','#34c3c3','#4adbd4'],['#26adc0','#1fa2b6','#2fbac6'],['#1a8fa8','#1e99b0','#16849d'],['#12708a','#167a94','#0f657e']]
   :[['#58e8df','#41d8d3','#6df0e4'],['#29c9c5','#1ebbc0','#3ad6cd'],['#17a4b0','#1eb2ba','#1496a5'],['#107e8f','#158c9b','#0e7284']]
 put('post',x,y+3.89,z,3.18,.12,2.54,plum)
 const pool=(i,r,h)=>[x+3*r*cos(i*tau/40),y+h,z+2.38*r*sin(i*tau/40)]
 const wave=(i,j)=>pool(i+j*.43,j===0?0:j===4?1:j*.25+.058*sin(i*2.3+j),3.802+(j>0&&j<4?.007*sin(i*.9+j*1.7):0))
 for(let i=0;i<40;i++){
   for(let j=0;j<4;j++){
     const a=wave(i,j),b=wave(i,j+1),c=wave(i+1,j+1),d=wave(i+1,j)
     const pal=waterRings[j]
     face(pal[(i+j)%3],a,b,c)
     if(j)face(pal[(2*i+j+1)%3],a,c,d)
   }
   // Multi-stepped beveled brass pond rim moulding with dark plum outer shadow.
   for(const [r,h,R,K,c] of [
     [1.075,3.875,1.042,3.875,'#3a1f45'],
     [1.042,3.875,1.048,3.795,'#d99636'],
     [1.048,3.795,1.036,3.708,i%4?'#ffd06c':'#ffe18c'],
     [1.036,3.708,.990,3.700,i%5?'#e6a53f':'#ffcb66'],
     [.990,3.700,.976,3.760,'#b06e28'],
     [.976,3.760,.974,3.805,'#6c4625']
   ])face(c,pool(i,r,h),pool(i+1,r,h),pool(i+1,R,K),pool(i,R,K))
   // Glowing pearl studs spaced along the beveled brass rim soffit.
   if(i%2===0){
     const [px,py,pz]=pool(i+.5,1.014,3.694),pr=i%4===0?.035:.025
     put('round',px,py,pz,pr,pr*.75,pr,i%4===0?'#fff7e0':pearl,0,0,0,true)
   }
   // Three layered concentric translucent-look aqua shimmer rings.
   for(const [r,wR,hR,c,mod,cut] of [
     [.33,.024,3.770,'#cdfef4',11,7],
     [.54,.022,3.776,'#98f7e6',13,9],
     [.78,.018,3.782,'#5de3d7',15,9]
   ])if((i+Math.floor(18*r))%mod<cut)
     face(c,pool(i,r,hR),pool(i+1,r,hR),pool(i+1,r+wR,hR),pool(i,r+wR,hR))
 }
 // Warm sunlit glow reflections on the water directly above the boat & lotus lanterns.
 const bx=x-.68,bz=z+.75
 for(const [gx,gz,rx,rz,gc] of [[bx,bz,1.02,.52,'#8ff8e8'],[x-1.95,z+1.55,.55,.46,'#b9fbee'],[x+.45,z+2.05,.55,.36,'#b9fbee']]){
   for(let j=0;j<10;j++){
     const t0=j*tau/10,t1=(j+1)*tau/10
     face(gc,[gx,y+3.786,gz],[gx+rx*cos(t0),y+3.786,gz+rz*sin(t0)],[gx+rx*cos(t1),y+3.786,gz+rz*sin(t1)])
   }
 }
 // Two-ring cupped emerald/jade lily pads with V-notches and painted water contact shadows.
 for(const [i,rad,r,big] of [[3,.755,.56,true],[12,.745,.55,true],[19,.755,.45,true],[25,.755,.48,true],[35,.745,.58,true],[6,.68,.26,false],[15,.67,.25,false],[32,.69,.27,false]]){
   const [u,h,v]=pool(i,rad,3.752)
   const su=u+(u-x)*.04,sv=v+(v-z)*.04
   const leaf=(t,sc=1,dh=0)=>[u+r*sc*cos(t*tau/13+i),h+dh,v+r*sc*.82*sin(t*tau/13+i)]
   const shad=t=>[su+r*1.04*cos(t*tau/13+i),y+3.790,sv+r*1.04*.82*sin(t*tau/13+i)]
   const cols=big?['#216b4c','#2e8b62','#3da36e','#4cb479']:['#277957','#34966a','#45ae77','#55be82']
   for(let j=1;j<13;j++){
     face('#0b5d6c',[su,y+3.790,sv],shad(j),shad(j+1))
     if(big){
       const m0=leaf(j,.56,-.012),m1=leaf(j+1,.56,-.012)
       face(cols[j%2],[u,h-.038,v],m0,m1)
       face(cols[2+(j%2)],m0,m1,leaf(j+1,1,0),leaf(j,1,0))
     }else{
       face(cols[j%3],[u,h-.024,v],leaf(j,1,0),leaf(j+1,1,0))
     }
   }
 }
 // Two big lotus-bell pendants on brass stems, hung low enough to read from the basins.
 for(const [u,v,h] of [[x-1.95,z+1.55,3.47],[x+.45,z+2.2,3.34]]){
   const top=y+h+.2
   put('post',u,y+3.775,v,.17,.05,.17,'#d99535')
   put('post',u,(y+3.78+top)/2,v,.028,y+3.78-top,.028,'#ffd06c')
   put('flute',u,top+.02,v,.11,.13,.11,'#e3a23d')
   put('round',u,top+.10,v,.075,.075,.075,'#ffd97a',0,0,0,true)
   // two rings of pointed petals opening downward round a warm lamp
   for(const [n,r0,r1,r2,y0,y1,y2,off,cols] of [
     [9,.09,.34,.43,.00,-.13,-.34,0,['#ff6fa6','#f4558f']],
     [9,.07,.27,.29,-.01,-.19,-.40,.5,['#ffb4cc','#ff94b8']]
   ])for(let j=0;j<n;j++){
     const at=(k,r,dy)=>{const t=(j+off+k)*tau/n;return [u+r*cos(t),top+dy,v+r*sin(t)]}
     const a=at(-.34,r0,y0),b=at(.34,r0,y0),c=at(.6,r1,y1),d=at(-.6,r1,y1),tip=at(0,r2,y2)
     face(cols[0],a,b,c);face(cols[0],a,c,d);face(cols[1],d,c,tip)
   }
   put('round',u,top-.25,v,.19,.16,.19,'#fff3c8',0,0,0,true)
   put('round',u,top-.42,v,.055,.055,.055,'#ffd97a',0,0,0,true)
 }
 // Floating sculpted petal-keel boat suspended by slim brass wires & anchor collars.
 const br=1.0,hy=y+3.03
 boat(face,bx,hy,bz,br,l)
 // the golden drop pilot, large enough to read from the floor
 put('flute',bx+.06,hy+.20,bz,.085,.22,.085,'#ffc23e',0,0,0,true)
 put('round',bx+.06,hy+.36,bz,.095,.095,.095,'#ffd45c',0,0,0,true)
 put('flute',bx+.06,hy+.47,bz,.032,.09,.032,'#ffd45c',0,0,0,true)
 // curled stern: a tapering petal scroll that turns the outline into the Pond's boat at a glance
 {let q=[bx-br*.96,hy+br*.66,bz]
  for(let i=1;i<=16;i++){
    const t=i/16,a=2.5-t*5.6,r=.36*(1-t*.72)
    const n=[bx-br*.96-.18+r*cos(a),hy+br*.66+.13+r*sin(a)*.9,bz]
    beam(q,n,.085*(1-t*.72),i%2?'#ff8ead':'#f7749c',true);q=n
  }
  put('round',q[0],q[1],q[2],.038,.038,.038,'#ffd97c',0,0,0,true)
 }
 for(const s of [-1,1]){
   put('post',bx+s*.7,(hy+.34+y+3.79)/2,bz,.009,y+3.79-hy-.34,.009,gold)
   put('round',bx+s*.7,y+3.78,bz,.022,.016,.022,'#ffd87d',0,0,0,true)
 }
 // Delicate cascading pearl-trail rising from the low accessible basin upward to the boat,
 // transitioning into a swirling aqua-and-pearl shimmer ribbon orbiting the floating hull.
 const [a,b]=D.items.find(i=>i.l===l&&i.k==='basins'&&(i.b[0]<0)===reed).b
 const dir=reed?1:-1
 for(let i=0;i<15;i++){
   const t=i/14,r=.090-.0042*i
   const px=a+.12+dir*(t*.86+.14*sin(t*Math.PI))
   const py=y+2.56+1.14*sin(t*1.48)
   const pz=b+(reed?.56:.19)+dir*t*t*1.32
   put('round',px,py,pz,r,r,r,i%3===0?'#fff9ea':pearl,0,0,0,true)
   if(i>2&&i%2===0){
     const sr=.018+.005*sin(i)
     put('round',px+dir*.09,py-.04,pz+dir*.05,sr,sr,sr,'#c6fff4',0,0,0,true)
   }
 }
 // Swirling pearl-and-aqua shimmer ribbon curving around the boat beneath the pond surface.
 const swirlPt=(k,dr=0)=>{
   const t=k/18,ang=1.50+t*4.50,rad=1.02+.22*sin(t*Math.PI)+dr
   return [bx+rad*1.32*cos(ang),y+3.74+.02*sin(t*Math.PI),bz+rad*.86*sin(ang)]
 }
 for(let k=0;k<18;k++){
   const a0=swirlPt(k,0),a1=swirlPt(k+1,0),b1=swirlPt(k+1,.13),b0=swirlPt(k,.13)
   face(k%2?'#effffb':'#bafdf0',a0,a1,b1,b0)
   if(k%2===0){
     const pr=.058-.0019*k
     const [sx,sy,sz]=swirlPt(k,.065)
     put('round',sx,sy-.012,sz,pr,pr,pr,k%4===0?'#fff7e2':'#d4fff6',0,0,0,true)
   }
 }
 face.finish()
}

// Two guest care suites beside the locker banks. The recessed leaves slide
// within the front wall. Keep a 1.5 m opening and a clear centre for a chair.
export function guestSuite([x,z,w,d],y,h,tag){
 const {box,put,pad,sign,beam}=ctx
 const aid=tag==='First aid',u=x+w/2,v=z+d/2
 const wall=aid?'#94caca':'#524671', edge=aid?'#175669':'#342b55'
 const accent=aid?'#b4f9da':'#f7c695'
 const end=z+d-.1
 pad([x,z,w,d],y,.012,aid?'#d3e7d8':'#766a91')
 for(const s of [-1,1]){
    const side=u+s*(w-.1)/2
    box(side,y+h/2,v,.1,h,d,wall)
    box(side-s*.065,y+.25,v,.05,.48,d,edge)
    const leaf=(w-1.5)/2
    box(u+s*(w-leaf)/2,y+1.11,z+.068,leaf,2.22,.124,aid?edge:'#5c4d86')
    box(u+s*.805,y+1.11,z+.018,.072,2.22,.034,accent,0,0,0,true)
    box(u+s*.88,y+1.04,z+.004,.03,.35,.028,gold)
 }
 box(u,y+h/2,end+.05,w,h,.1,wall)
 box(u,y+(h+2.22)/2,z+.07,w,h-2.22,.14,edge)
 sign(tag,u,y+2.585,z-.006,2.07,.437,edge,0,accent)
 box(u,y+h-.058,v,w,.115,d,edge)
 // Threshold cue: a lit lintel bar and a colour mat tell the two doors apart at a glance. The Calm
 // lamp is warm and sits inside the head so the room reads as lit and occupied-friendly, not shut.
 box(u,y+2.215,z-.012,1.5,.04,.03,accent,0,0,0,true)
 box(u,y+.011,z-.5,1.9,.012,.9,aid?'#2a9a92':'#a9703f')
 box(u,y+.019,z-.5,1.5,.008,.7,aid?'#b4f9da':'#f7c695',0,0,0,true)
 if(!aid)box(u,y+2.17,z+.55,1.3,.03,.9,'#f7c695',0,0,0,true)
 // Offset the rest surface from the door. A curtain stacks on the head side.
 if(aid&&ctx.P.streets){}   // the room is in park/front-aid.mjs
 else if(aid){
   box(x+.75,y+.291,v+.27,.72,.56,1.92,edge)
   box(x+.75,y+.622,v+.27,.89,.135,2.07,pearl)
   put('round',x+.75,y+.739,v+.967,.384,.104,.234,'#89c9c4')
   beam([x+1.46,y+2.39,v-1.12],[x+1.46,y+2.39,end-.1],.034,pearl)
   for(let i=0;i<6;i++)box(x+1.46,y+1.33,end-.18-i*.104,.113,2.08,.113,i%2?'#509fa7':jade,0,.42,0)
   box(x+w-.438,y+.45,v+.42,.62,.87,2.04,edge)
   box(x+w-.438,y+.91,v+.42,.65,.06,2.08,pearl)
   for(let j=0;j<3;j++)box(x+w-.41,y+1.15,v-.19+j*.39,.36,.41,.276,[jade,'#efb278',plum][j])
   for(const q of [-1,1])box(u+q*.69,y+2.87,v,.19,.046,2.9,pearl,0,0,0,true)
   box(u+.38,y+1.59,end-.064,1.27,.85,.116,edge)
   sign('Supplies',u+.38,y+1.59,end-.13,1.14,.29,edge,0,pearl)
 }else{
   // No moving lights or screens. A warm crescent echoes the arch of the seat.
   box(u,y+.256,end-.61,2.67,.47,.94,edge)
   box(u,y+.81,end-.282,2.72,.91,.25,'#8471a3')
   for(let j=-1;j<=1;j++){
     put('round',u+j*.84,y+.51,end-.695,.473,.128,.402,'#ad91b6')
     put('stone',u+j*.85,y+.822,end-.54,.339,.28,.15,j===0?'#efbc98':'#c8b9d7',.16,0,j*.16)
   }
   put('round',u,y+1.94,end-.077,.52,.52,.05,accent,0,0,0,true)
   put('round',u+.135,y+2.035,end-.138,.46,.46,.04,wall)
   for(const s of [-1,1])for(let j=0;j<7;j++){
     box(u+s*(w/2-.158),y+1.55,z+.77+j*.48,.108,2.11,.246,j%2?plum:'#705782')
   }
 }
}
