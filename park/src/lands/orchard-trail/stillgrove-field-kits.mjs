// The garden field-kit table of the High Orchard: botanical cases, the stocked props on the tabletop and the ledges by the stone courses.
import * as T from 'three'
import {ctx,cos,sin} from '../../core/scene-context.mjs'
import {randomAt} from '../../core/random.mjs'
import {FY,add,scrollPlant,BRASS,DKGREEN,BEAD} from './stillgrove-kit.mjs'
import {tau} from '../../core/math.mjs'

// One lit batch for all ridged alien leaf blades, split-rind lantern husks and closed ribbed pods,
// paired with one unlit emissive batch for the faceted golden-amber inner seed cores.
export function buildFieldKits(){
 const {beam,put,box}=ctx,positions=[],colors=[],glowPos=[],glowCol=[]
 let hueShift=0,satShift=0
 function pushFace(arrP,arrC,a,b,c,tint){
   const col=new T.Color(tint)
   if(hueShift)col.offsetHSL(hueShift,satShift,0)
   for(const [x,y,z] of [a,b,c]){
     arrP.push(x,y,-z)
     arrC.push(col.r,col.g,col.b)
   }
 }
 const face=(a,b,c,tint)=>pushFace(positions,colors,a,b,c,tint)
 const gface=(a,b,c,tint)=>pushFace(glowPos,glowCol,a,b,c,tint)

 // Deep emerald-to-olive-to-sunlit-sage 4-stop palettes: [base, shade, lit, ridge].
 const greens=[
   ['#1f6a45','#2f8a57','#52ad66','#8cd37a'],
   ['#2a7a4a','#3f9a58','#68be66','#a6e27a'],
   ['#3f8a3f','#5fa84a','#8acb5a','#c1ec78'],
   ['#1f6760','#2f8878','#4fae8a','#86d4a4']
 ]
 // Sculpted midrib-ridged alien leaf blade: raised central spine keel arches over bevelled margins
 // with 4-tone color graduation from dark bough base to sunlit olive-sage ridge.
 function leaf(x,y,z,a,L,drop,tone){
   const point=(u,v,h)=>[x+L*(u*cos(a)-v*sin(a)),y+h*L-u*drop,z+L*(u*sin(a)+v*cos(a))]
   const [base,shade,lit,ridge]=greens[tone]
   const root=point(0,0,0),m1=point(.28,0,.21),m2=point(.56,0,.25),m3=point(.81,0,.13),tip=point(1,0,-.05)
   for(const side of [-1,1]){
     const e1=point(.26,.24*side,.08),e2=point(.54,.27*side,.065),e3=point(.79,.16*side,.008)
     face(root,e1,m1,side>0?shade:base)
     face(m1,e1,e2,side>0?lit:shade)
     face(m1,e2,m2,side>0?ridge:lit)
     face(m2,e2,e3,side>0?lit:shade)
     face(m2,e3,m3,side>0?ridge:lit)
     face(m3,e3,tip,side>0?lit:shade)
   }
 }
 // Main lateral bough leaf clusters (maintaining full >= 3.4 m headroom above floor).
 for(let j=0;j<4;j++)for(const side of [-1,1]){
   const z=37.6+2.7*j,x=30+side*2.69
   for(let n=0;n<3;n++){
     const u=x+side*(n-1)*.71,h=17.62-n*.36,v=z+.42*(n-1)
     beam([x,17.32,z],[u,h,v],.074,DKGREEN)
     for(let k=0;k<5;k++){
       const m=100*j+10*n+k+side
       leaf(u,h,v,k*tau/5+j*.71+n,1.3+randomAt(m)*.75,.30+.82*randomAt(m+32),[0,2,3,1,2][(k+j+n)%5])
     }
   }
   // Upper skylight-framing leaf sprays arching cleanly along the skylight flanks while leaving
   // the central glass strip (x 29.0..31.0) open to the sky and mullions.
   const hx=30+side*1.78,hy=17.96
   beam([x,17.42,z],[hx,hy,z],.055,'#255442')
   for(let k=0;k<4;k++){
     const m=300*j+17*k+(side>0?5:1)
     const ang=(side>0?Math.PI:0)+(k-1.5)*.62+randomAt(m)*.22
     leaf(hx,hy,z+(k-1.5)*.34,ang,.98+randomAt(m+7)*.54,.22+.36*randomAt(m+19),[1,2,0,2][(k+j)%4])
   }
 }

 // Sculpted 6-fluted faceted golden-amber almond seed core in the shared unlit emissive batch.
 function seedCore(x,y,z,s,angle){
   const top=[x,y+s*.54,z],bot=[x,y-s*.76,z]
   const ring=(r,h,t)=>[x+s*r*cos(angle+t),y+s*h,z+s*r*sin(angle+t)]
   const hiC=['#fff18d','#ffe154','#ffd034','#f9b522','#ffd845','#ffea74']
   const midC=['#ffe462','#ffca2f','#f6a61c','#ea8d16','#f9b826','#ffd94a']
   const loC=['#f7b528','#eb9319','#d97814','#e48617','#f2a31e','#ffca3b']
   for(let k=0;k<6;k++){
     const t0=k*tau/6,t1=(k+1)*tau/6
     const u0=ring(.24,.22,t0),u1=ring(.24,.22,t1)
     const m0=ring(.36,-.12,t0),m1=ring(.36,-.12,t1)
     const l0=ring(.22,-.46,t0),l1=ring(.22,-.46,t1)
     gface(top,u0,u1,hiC[k])
     gface(u0,m0,m1,midC[k]);gface(u0,m1,u1,hiC[k])
     gface(m0,l0,l1,loC[k]);gface(m0,l1,m1,midC[k])
     gface(l0,bot,l1,loC[(k+1)%6])
   }
   put('seed',x,y-s*.80,z,.042*s,.052*s,.042*s,'#fff5b8',0,0,0,true)
 }

 // Sculpted copper calyx collar + twisted vine tendrils anchoring cleanly to the bough stem.
 function calyxAndTendril(x,y,z,s,angle,join,bough){
   const stem=[x,y+s*.92,z]
   const mid=[(join[0]+bough[0])*.5,Math.max(join[1],bough[1])-.06,(join[2]+bough[2])*.5]
   beam(stem,join,.042,'#9c4e24')
   beam(join,mid,.047,'#854320')
   beam(mid,bough,.052,'#6e3a1e')
   // Stepped copper calyx bell + gleaming brass collar ring + 3 bronze sepal spurs.
   put('flute',x,y+s*.84,z,s*.25,s*.24,s*.25,'#8f4522',Math.PI,angle,0)
   put('post',x,y+s*.95,z,s*.16,s*.055,s*.16,BRASS)
   put('post',x,y+s*.74,z,s*.28,s*.048,s*.28,'#c86634')
   for(let k=0;k<3;k++){
     const a=angle+tau*k/3
     beam([x+s*.18*cos(a),y+s*.78,z+s*.18*sin(a)],[x+s*.42*cos(a),y+s*.56,z+s*.42*sin(a)],.028*s,'#b35428')
   }
   // Twisted vine tendril curling neatly from the stem junction without dropping into the aisle.
   const dir=x>30?1:-1
   const t0=[join[0],join[1]-.04,join[2]]
   const t1=[t0[0]+dir*.16*s,t0[1]-.08*s,t0[2]+.18*s]
   const t2=[t1[0]-dir*.06*s,t1[1]+.14*s,t1[2]+.16*s]
   const t3=[t2[0]-dir*.18*s,t2[1]+.10*s,t2[2]-.06*s]
   beam(t0,t1,.018,'#607638');beam(t1,t2,.015,'#728940');beam(t2,t3,.012,'#859a4a')
 }

 // Seven hero split-rind lantern fruits. Each is its own design: a different size, tilt and husk hue (peach, coral,
 // terracotta, ochre) hanging on its own vine, framing the glowing faceted seed. All are raised to y >= 16.0 so none crosses the
 // Ravine Club sign (x 34.7, y 14.5-15.6), the shelf sprouts or the aisle sightline down to the far wall.
 for(const [x,y,z,s,angle,hue,sat] of [
   [33.20,16.80,46.30,.60,0,0,0],[32.00,16.45,43.90,.44,.3,.035,.05],
   [27.95,16.50,46.20,.56,-.5,-.012,0],[32.70,16.55,41.10,.44,.1,-.02,.04],
   [28.20,16.40,43.30,.44,-.4,.05,.06],[28.85,16.60,39.70,.40,-.6,.02,0],
   [32.55,16.55,38.60,.38,.5,-.03,.03]
 ]){
   hueShift=hue;satShift=sat
   const join=[x+(x>30?.16:-.16),y+s+.28,z-.12]
   const bough=[x>30?32.68:27.52,17.39,z-.14]
   calyxAndTendril(x,y,z,s,angle,join,bough)
   seedCore(x,y,z,s*1.12,angle)
   const crown=[x,y+s*.82,z]
   for(let k=0;k<3;k++){
     const a=angle+tau*k/3
     const point=(r,h,t)=>[x+s*r*cos(a+t),y+s*h,z+s*r*sin(a+t)]
     const shoulder=point(.62,.62,0),spine=point(.90,.28,0),tip=point(1.12,-.54,0)
     const innerMid=point(.58,.14,0),fold=point(.72,-.32,0),base=point(.20,-1.08,0)
     for(const side of [-1,1]){
       const eTop=point(.54,.54,.78*side),eMid=point(.84,.12,.72*side),eLow=point(.66,-.44,.50*side)
       // Outer sunlit coral/peach/terracotta facets
       face(crown,shoulder,eTop,side>0?'#ffb070':'#ee7a3c')
       face(shoulder,spine,eTop,side>0?'#ff9c58':'#e2662f')
       face(eTop,spine,eMid,side>0?'#fa8444':'#d65a2a')
       face(spine,tip,eMid,side>0?'#e86432':'#f78e4a')
       face(eMid,tip,eLow,side>0?'#c64d22':'#e06431')
       face(tip,eLow,base,side>0?'#a93e1c':'#c9501f')
       // Recessed warm mahogany inner husk cavity + golden rim catchlight
       face(crown,eTop,innerMid,side>0?'#8d3319':'#6f2512')
       face(innerMid,eTop,eMid,'#a23e1e')
       face(innerMid,eMid,fold,side>0?'#7b2b15':'#93361a')
       face(fold,eMid,eLow,'#b84d25')
       face(fold,eLow,base,side>0?'#832f17':'#6c2411')
     }
   }
 }
 hueShift=0;satShift=0

 // Five closed faceted ribbed lantern buds, small and set well down the aisle so they read as depth and rhythm (y >= 16.8 m).
 for(const [x,y,z,s,angle] of [
   [31.20,16.95,41.90,.30,.2],[29.00,16.85,44.60,.30,.4],
   [27.60,17.00,41.50,.28,-.3],[32.00,16.95,39.30,.26,.1],[29.40,16.90,38.60,.26,-.2]
 ]){
   const stem=[x,y+s*.88,z],bough=[x>30?32.45:27.65,17.45,z-.12]
   beam(stem,bough,.028,'#8f4a22')
   put('flute',x,y+s*.82,z,s*.22,s*.22,s*.22,'#884220',Math.PI,angle)
   put('post',x,y+s*.90,z,s*.14,s*.045,s*.14,BRASS)
   const top=[x,y+s*.78,z],bot=[x,y-s*.86,z]
   const pt=(r,h,t)=>[x+s*r*cos(angle+t),y+s*h,z+s*r*sin(angle+t)]
   const cols=['#f78d4e','#e46b31','#cb5224','#b3411b','#d85e2a','#f07c3d']
   for(let k=0;k<6;k++){
     const t0=k*tau/6,t1=(k+1)*tau/6
     const u0=pt(.36,.40,t0),u1=pt(.36,.40,t1)
     const m0=pt(.52,-.02,t0),m1=pt(.52,-.02,t1)
     const l0=pt(.34,-.52,t0+.26),l1=pt(.34,-.52,t1+.26)
     face(top,u0,u1,cols[k])
     face(u0,m0,m1,cols[(k+1)%6]);face(u0,m1,u1,cols[k])
     face(m0,l0,m1,cols[(k+2)%6]);face(m1,l0,l1,cols[(k+3)%6])
     face(l0,bot,l1,cols[(k+4)%6])
   }
 }

 // Potted sprout toys along the upper stone shelves (the creature-toy row from the reference): each pot and sprout pair
 // has its own pot hue, stalk colour and bead colours, spaced clear of the two hanging planters.
 {
   const potC=['#c8643a','#e0894a','#b5503a','#d9a04a'],stalk=['#6abac9','#edb432','#ea6fa0','#8fb23a','#ff8a3c','#b58cf0']
   let n=0
   for(const [z0,z1] of [[37.9,40.7],[46.4,49.3]])for(let z=z0+.25;z<z1-.1;z+=.42,n++){
     if(Math.abs(z-39.9)<.3||Math.abs(z-47.8)<.3)continue
     const yy=FY+3.0
     box(34.84,yy+.075,z,.26,.15,.26,potC[n%4]);box(34.84,yy+.155,z,.30,.03,.30,'#6a3a24')
     sprout(34.84,yy+.17,z,.30+.06*randomAt(n+4),stalk[n%6],n%3!==2)
   }
 }

 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geometry.computeVertexNormals()
 add('garden2',new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true,roughness:.86})))

 const glowGeo=new T.BufferGeometry()
 glowGeo.setAttribute('position',new T.Float32BufferAttribute(glowPos,3))
 glowGeo.setAttribute('color',new T.Float32BufferAttribute(glowCol,3))
 add('garden2',new T.Mesh(glowGeo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})))

 // --- Warm timber field-kit table joinery on A4/I (footprint strictly preserved: x 30.30..31.20, z 42.88..48.88) ---
 const top=FY+1,tx=30.75
 // Chamfered honey-oak tabletop border rails, lower walnut reveal & brass corner brackets.
 for(const tz of [48.888,42.872]){
   box(tx,top-.038,tz,.932,.064,.032,'#d49552')
   box(tx,top-.003,tz,.936,.014,.036,'#ebba77')
   box(tx,top-.078,tz,.89,.022,.024,'#603824')
 }
 for(const sx of [30.292,31.208]){
   box(sx,top-.038,45.88,.030,.064,6.02,'#c78846')
   box(sx,top-.003,45.88,.034,.014,6.03,'#e4b16e')
   box(sx,top-.078,45.88,.022,.022,5.96,'#603824')
 }
 // Lower shelf warm timber edge band along both sides and ends.
 for(const tz of [48.83,42.93])box(tx,FY+.38,tz,.82,.042,.026,'#b3773f')
 for(const sx of [30.35,31.15])box(sx,FY+.38,45.88,.026,.042,5.88,'#a36b38')
 // Corner joinery: brass L-plates, tenon collars, angled oak knee braces & brass foot sabots.
 for(const sx of [30.36,31.14]){
   const dx=sx<tx?1:-1
   for(const tz of [42.94,48.82]){
     const dz=tz<45.88?1:-1
     // Brass tabletop corner guard + dowel pins
     box(sx-dx*.064,top-.036,tz-dz*.064,.055,.070,.055,BRASS)
     put('post',sx-dx*.068,top-.025,tz-dz*.018,.009,.018,.009,'#ffe49e',0,0,Math.PI/2)
     // Upper mortise collar & brass leg sabot at floor
     box(sx,FY+.865,tz,.094,.045,.094,'#b97c43')
     box(sx,FY+.38,tz,.094,.048,.094,'#a86d39')
     box(sx,FY+.048,tz,.092,.092,.092,BRASS)
     box(sx,FY+.008,tz,.098,.016,.098,'#6a4a24')
     // Angled under-apron timber knee braces
     beam([sx,FY+.73,tz],[sx+dx*.16,FY+.89,tz],.019,'#965e32')
     beam([sx,FY+.73,tz],[sx,FY+.89,tz+dz*.18],.019,'#965e32')
   }
   // Mid-span timber support legs at z 45.88 under the 6 m table
   box(sx,FY+.45,45.88,.076,.90,.076,'#9b6a5d')
   box(sx,FY+.048,45.88,.090,.092,.090,BRASS)
   box(sx,FY+.38,45.88,.092,.048,.092,'#a86d39')
 }
 // Subtle timber cross-stretchers & brass tie rod beneath the lower shelf at both ends.
 for(const tz of [48.82,42.94]){
   box(tx,FY+.22,tz,.72,.038,.044,'#a96f3b')
   beam([30.38,FY+.185,tz],[31.12,FY+.185,tz],.010,BRASS)
 }

 // --- Richly detailed botanical field-kit cases (around the three garden kit cartons at x 30.453) ---
 const x=30.453
 for(const z of [47.738,48.158,48.578]){
   // Warm amber-ochre lid, dark gasket seam & recessed cream inventory tag on top
   box(x,top+.348,z,.307,.106,.405,'#efa532')
   box(x,top+.398,z,.292,.014,.388,'#f8bd4f')
   box(x,top+.285,z,.312,.031,.409,'#55312a')
   box(x,top+.407,z,.105,.006,.135,'#f7ebd0')
   box(x,top+.411,z,.042,.004,.048,'#548c4c')
   // Sculpted brass clasp escutcheon, keyhole latch & toggle bar on the north face
   box(x,top+.282,z+.21,.086,.108,.020,BRASS)
   box(x,top+.284,z+.218,.066,.086,.014,'#ffe5aa')
   put('stone',x,top+.280,z+.228,.018,.018,.012,'#6e3e26')
   box(x,top+.326,z+.224,.044,.014,.012,'#c9912e')
   // Saddle-leather harness straps wrapping lid & flanks + stitched tan stripe & brass buckles
   for(const dz of [-.115,.115]){
     box(x,top+.404,z+dz,.314,.012,.032,'#6c3822')
     box(x,top+.409,z+dz,.308,.006,.014,'#9a5834')
     for(const dir of [-1,1]){
       box(x+dir*.156,top+.275,z+dz,.012,.255,.032,'#6c3822')
       box(x+dir*.161,top+.285,z+dz,.014,.042,.042,BRASS)
       box(x+dir*.164,top+.285,z+dz,.010,.020,.022,'#582f1e')
     }
   }
   // Four brass corner bumper guards on lid corners
   for(const dx of [-1,1])for(const dz of [-1,1])
     box(x+dx*.148,top+.394,z+dz*.196,.028,.028,.028,BRASS)
   // Contoured leather lift handle with brass D-ring anchor loops
   for(const dir of [-1,1]){
     box(x+dir*.085,top+.432,z,.028,.068,.044,'#5e3022')
     box(x+dir*.085,top+.412,z,.038,.024,.054,BRASS)
     box(x+dir*.156,top+.286,z,.018,.098,.056,BRASS)
   }
   box(x,top+.468,z,.198,.030,.044,'#552d20')
   box(x,top+.476,z,.128,.018,.048,'#85482e')
 }

 // Sculpted multi-lobed alien botanical sprouts (used in the foreground tray and wall ledges).
 function sprout(u,h,v,r,color,beads){
   const p=(dx,dy)=>[u+dx*r,h+dy*r,v+dx*r*.38]
   beam(p(0,0),p(0,.84),r*.13,color)
   put('round',...p(0,.04),r*.18,r*.08,r*.18,'#6a4632')
   for(const d of [-1,0,1]){
     const end=p(.45*d,d?.76:1.02)
     beam(p(0,.32),p(.22*d,.66),r*.125,color)
     beam(p(.22*d,.66),end,r*.115,color)
     put('round',...end,r*.165,r*.165,r*.165,beads?BEAD[d+1]:color)
     if(!beads)put('seed',end[0],end[1]+r*.05,end[2],r*.07,r*.07,r*.07,'#ffe0a3')
   }
 }
 // Foreground botanical specimen tray (x 30.65..31.15, z 48.48..48.83): birch/sandstone rim, soil bed, pebbles & twin sprouts.
 box(30.9,top+.017,48.655,.50,.034,.349,'#b5745b')
 box(30.9,top+.034,48.655,.45,.008,.302,'#8d523e')
 for(const dir of [-1,1]){
   box(30.9+dir*.24,top+.042,48.655,.026,.076,.358,'#fce0b6')
   box(30.9,top+.042,48.655+dir*.168,.496,.076,.024,'#edb984')
   box(30.9+dir*.24,top+.080,48.655,.028,.010,.360,'#fff0d4')
   sprout(30.9+dir*.108,top+.035,48.652,.148,dir>0?'#ed7343':'#90a642',false)
 }
 for(const [dx,dz,c] of [[-.15,.08,'#e6d4b3'],[.02,-.07,'#d7bc92'],[.16,.07,'#859a3e'],[-.04,.09,'#df7b4d']])
   put('stone',30.9+dx,top+.044,48.655+dz,.024,.016,.022,c)

 // --- Stocked botanical field-kit props on the open east half of the tabletop (x 30.70..31.10, z 47.36..48.44) ---
 // 1. Accordion-folded botanical trail map with colored river, grove contours & brass compass star.
 {
   const mx=30.92,mz=48.14
   box(mx-.072,top+.010,mz,.082,.008,.275,'#f4e5c0',0,.06,.05)
   box(mx,top+.013,mz,.086,.008,.275,'#e7d2a3',0,.06,-.06)
   box(mx+.074,top+.011,mz,.082,.008,.275,'#f1dfb5',0,.06,.04)
   // Printed map markings: winding cobalt creek, sage orchard patches, coral camp mark & compass pin
   beam([mx-.08,top+.018,mz-.09],[mx-.01,top+.020,mz-.02],.008,'#3a7fe0')
   beam([mx-.01,top+.020,mz-.02],[mx+.06,top+.018,mz+.07],.008,'#3a7fe0')
   box(mx+.055,top+.017,mz-.055,.055,.005,.065,'#68a852',0,.2,0)
   box(mx-.055,top+.017,mz+.055,.048,.005,.055,'#88b84c',0,-.15,0)
   put('tri',mx+.02,top+.019,mz+.015,.028,.024,.008,'#e06238',Math.PI/2,0,0)
   put('post',mx-.07,top+.019,mz-.095,.016,.004,.016,BRASS)
 }
 // 2. Turned-walnut & brass botanical magnifying lens resting across the north-west map corner.
 {
   const lx=30.84,lz=48.32
   put('band',lx,top+.026,lz,.062,.062,.16,BRASS,Math.PI/2)
   put('post',lx,top+.022,lz,.056,.007,.056,'#c6f5ee',0,0,0,true)
   beam([lx-.052,top+.022,lz+.038],[lx-.145,top+.020,lz+.105],.015,'#5a3120')
   beam([lx-.046,top+.022,lz+.034],[lx-.070,top+.022,lz+.051],.019,BRASS)
   put('seed',lx-.148,top+.020,lz+.108,.016,.016,.016,BRASS)
 }
 // 3. Oak field vial rack with three cork-stoppered botanical specimen vials.
 {
   const vx=30.97,vz=47.74
   box(vx,top+.012,vz,.115,.022,.225,'#8b522e')
   box(vx,top+.076,vz,.105,.014,.215,'#a6673d')
   for(const dz of [-.098,.098])box(vx,top+.046,vz+dz,.095,.066,.018,'#784426')
   for(const [i,c] of ['#ffb845','#ff7252','#6ad87b'].entries()){
     const pz=vz+(i-1)*.062
     put('post',vx,top+.068,pz,.020,.095,.020,'#bcece6')
     put('seed',vx,top+.052,pz,.014,.024,.014,c,0,0,0,true)
     put('post',vx,top+.122,pz,.016,.022,.016,'#c9935c')
   }
 }
 // 4. Clothbound botanical field journal with brass corner clips, leather clasp & brass pencil.
 {
   const jx=30.80,jz=47.50
   box(jx,top+.015,jz,.162,.028,.215,'#245847',0,.14,0)
   box(jx+.005,top+.015,jz,.148,.020,.198,'#f5ebd0',0,.14,0)
   box(jx+.076,top+.018,jz,.024,.014,.044,'#6c3822',0,.14,0)
   box(jx+.084,top+.022,jz,.012,.012,.020,BRASS,0,.14,0)
   box(jx-.068,top+.030,jz-.085,.026,.006,.026,BRASS,0,.14,0)
   box(jx-.068,top+.030,jz+.085,.026,.006,.026,BRASS,0,.14,0)
   beam([jx-.095,top+.010,jz-.07],[jx-.078,top+.010,jz+.08],.007,BRASS)
 }
 // 5. Open brass pocket specimen tin cradling a glowing seed kernel and tiny pressed leaves.
 {
   const tx2=31.02,tz2=47.44
   box(tx2,top+.016,tz2,.118,.030,.128,BRASS,0,-.18,0)
   box(tx2,top+.028,tz2,.102,.008,.112,'#1d4436',0,-.18,0)
   box(tx2+.055,top+.066,tz2-.02,.010,.092,.124,'#c99733',0,-.18,-.38)
   put('seed',tx2,top+.040,tz2,.022,.016,.026,'#ffe058',0,0,0,true)
   for(const d of [-1,1])put('stone',tx2+d*.028,top+.036,tz2+.022,.022,.008,.014,'#8eb942',0,d*.6,0)
 }

 // --- Narrow botanical display ledges in front of the east stone courses ---
 for(const z of [40.13,46.61]){   // the z 42.17 ledge stood directly in front of the Ravine Club sign, so it is gone
   box(34.46,FY+2.22,z,.48,.073,1.68,'#efca96')
   box(34.44,FY+2.256,z,.50,.016,1.70,'#fae0b6')
   box(34.48,FY+2.174,z,.42,.024,1.64,'#9e704b')
   for(const dz of [-.66,0,.66]){
     box(34.56,FY+2.10,z+dz,.28,.12,.09,'#c8ab83')
     box(34.62,FY+2.01,z+dz,.18,.08,.08,'#a88a64')
   }
   for(let j=0;j<3;j++){
     const v=z+(j-1)*.48
     box(34.45,FY+2.272,v,.26,.032,.34,'#9d4a26')
     box(34.45,FY+2.362,v,.31,.175,.39,'#c86538')
     box(34.45,FY+2.452,v,.345,.048,.424,'#f18a4a')
     box(34.45,FY+2.474,v,.28,.010,.36,'#4d2f20')
     if(j===1)scrollPlant(34.45,FY+2.46,v,.46,'#c2dc46','#8eb934',false,1.4)
     else sprout(34.45,FY+2.46,v,.38,j?'#edb432':'#6abac9',true)
   }
 }
 // Framed blush-pink botanical relief tablet on the north ledge beside the foreground scroll plant (echoing 06.png).
 {
   const px=34.48,py=FY+2.54,pz=47.34
   box(px,py,pz,.07,.44,.42,'#f2bab9',0,0,-.10)
   box(px-.028,py,pz,.03,.34,.32,'#d48d92',0,0,-.10)
   for(const dz of [-.075,.075])put('half',px-.042,py-.08,pz+dz,.14,.22,.03,'#fae0dc',0,Math.PI/2,0)
 }
}
