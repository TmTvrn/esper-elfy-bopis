// Art Room (#45) seat: art-garden. Called once from boh.mjs before ctx.finish(). Coordinates: x, height, north (plan metres).
// Decisions carried here (coordination/art-room/applied/garden.md):
//   062-068 Stillgrove atrium: glass-roofed High Orchard (A4) with stone shelving, focused downlights, light shafts.
//   001-061 Mudberry Garden Club tactile letter playground on the Attic plaza beside A4, next to the Ravine Club trail wall.
//   Salvaged character elements (Pod Guard, Rootlight, Drifting Terrace, Archways), Glowcurl wall ornament,
//   and a mascot candidate at the Star Post (Studio 032 character; renamed Scarfling because Sunpogo is now reserved for the drink).
// Planting layers follow guide §5 (landform, canopy, middle, ground, edge, hero, air), the lighting §12 (base, path, feature,
// accent, landmark) and the reveals §2 (squeeze at the west threshold, then the atrium opens under the glass).
import * as T from 'three'
import {V,ctx,cos,sin,tau} from '../../core/scene-context.mjs'
import {daypack} from './trail-camp.mjs'
import {randomAt} from '../../core/random.mjs'

const FY=12.08                       // Attic floor finish

const STONE=['#e6d8bb','#d6c39f','#c8b189','#ddcba8'], BRASS='#d9a93c', DKGREEN='#1f4d3b', LEAF='#2f7d57', LEAF2='#4e9a4f', COPPER='#bb6a3b', AMBER='#ffb845'
const MOSS=['#8fb23a','#6f9a2f','#a5c443'], BEAD=['#f5c92e','#ea6fa0','#6ec6ea','#ffffff','#ff8a3c']
const CLAY=['#8fb035','#e0566a','#3d5fd0','#f0962a','#8a56c0','#35b8b0','#a8c940','#f06a5a']   // Mudberry lettering, left to right
const BRICK=['#e0a96a','#c9854a','#d9b47c','#b8693a','#ecc48b']

// Orientation from two plan-space directions (local X, local Y); the third axis follows the right-hand rule.
function orient(ax,ay){
 const X=V(...ax).normalize(),Y=V(...ay).normalize(),Z=new T.Vector3().crossVectors(X,Y).normalize()
 Y.crossVectors(Z,X)
 return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(X,Y,Z))
}
const add=(name,m)=>ctx.groups[name].add(m)
// Translucent light volume between two plan points; a is the wide end.
function shaft(name,a,b,r1,r2,c,op){
 const A=V(...a),B=V(...b),d=A.clone().sub(B),m=new T.Mesh(new T.CylinderGeometry(r1,r2,d.length(),20,1,true),
   new T.MeshBasicMaterial({color:c,transparent:true,opacity:op,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}))
 m.position.copy(A.clone().add(B).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());add(name,m)
}
let poolMat
function pool(){
 if(poolMat)return poolMat
 const cv=document.createElement('canvas');cv.width=cv.height=128
 const a=cv.getContext('2d'),g=a.createRadialGradient(64,64,0,64,64,64)
 g.addColorStop(0,'rgba(255,200,120,0.8)');g.addColorStop(.5,'rgba(255,170,90,0.3)');g.addColorStop(1,'rgba(255,140,60,0)')
 a.fillStyle=g;a.fillRect(0,0,128,128)
 const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace
 return poolMat=new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-2})
}
const disc=new T.CircleGeometry(1,24)
let shadowMatCache
function contactShadowMat(){
 if(shadowMatCache)return shadowMatCache
 const cv=document.createElement('canvas');cv.width=cv.height=64
 const a=cv.getContext('2d'),g=a.createRadialGradient(32,32,2,32,32,31)
 g.addColorStop(0,'rgba(11,31,26,0.44)');g.addColorStop(.52,'rgba(11,31,26,0.22)');g.addColorStop(1,'rgba(11,31,26,0)')
 a.fillStyle=g;a.fillRect(0,0,64,64)
 const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace
 return shadowMatCache=new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2})
}
// Build a single batched mesh of soft painted floor contact shadows in garden2.
function addContactShadows(quads){
 const pos=[],uv=[]
 for(const [x,z,rx,rz,y=FY+.009] of quads){
   const a=[x-rx,y,-(z-rz)],b=[x+rx,y,-(z-rz)],c=[x+rx,y,-(z+rz)],d=[x-rx,y,-(z+rz)]
   pos.push(...a,...b,...c,...a,...c,...d)
   uv.push(0,0,1,0,1,1,0,0,1,1,0,1)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 add('garden2',new T.Mesh(g,contactShadowMat()))
}
// Build a single batched mesh of soft diagonal skylight sunlight bars across the green atrium floor.
function addSunDapples(slats){
 const pos=[]
 for(const [x0,x1,z,w,skew,y=FY+.014] of slats){
   const a=[x0,y,-(z-w/2)],b=[x1,y,-(z-w/2+skew)],c=[x1,y,-(z+w/2+skew)],d=[x0,y,-(z+w/2)]
   pos.push(...a,...b,...c,...a,...c,...d)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 add('garden2',new T.Mesh(g,new T.MeshBasicMaterial({color:'#ffe48c',transparent:true,opacity:.14,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2})))
}
// Warm pool on the floor (flat) or the wall (facing west when wall is set).
function glow(x,y,z,r,wall){
 const m=new T.Mesh(disc,pool());m.position.copy(V(x,y,z));m.scale.setScalar(r)
 if(wall)m.rotation.y=-Math.PI/2;else m.rotation.x=-Math.PI/2
 add('night2',m)
}
function spot(from,to,power,angle,range,color='#ffc98a'){
 const s=new T.SpotLight(color,power,range,angle,.6,2);s.position.copy(V(...from));s.target.position.copy(V(...to));add('night2',s);add('night2',s.target)
}
// Downlight can with a cone of light (night only) falling on a target.
function can(x,y,z,tx,ty,tz,power,r=.55){
 const {put,beam}=ctx
 put('round',x,y,z,.11,.13,.11,BRASS);put('seed',x,y-.1,z,.07,.05,.07,'#fff1c4',0,0,0,true)
 const A=V(x,y-.1,z),B=V(tx,ty,tz),d=A.clone().sub(B)
 const m=new T.Mesh(new T.CylinderGeometry(.06,r,d.length(),16,1,true),new T.MeshBasicMaterial({color:'#ffd9a0',transparent:true,opacity:.1,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}))
 m.position.copy(A.clone().add(B).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());add('night2',m)
 spot([x,y-.1,z],[tx,ty,tz],22,.5,9)
}
const blk=(x,y0,z,w,h,d,c,ry=0)=>ctx.put('box',x,y0+h/2,z,w,h,d,c,0,ry,0)
// A looped scroll leaf (Stillgrove bonsai, Mudberry pot plant): a flat ribbon loop on a stalk, with amber beads on the rim.
function scrollPlant(x,y,z,s,c1,c2,beads=true,turn=0){
 const {tube,put,beam}=ctx
 tube([[x,y,z],[x+.05*s*cos(turn),y+.55*s,z+.05*s*sin(turn)],[x-.05*s,y+1.1*s,z]],.035*s,'#a4742f',false,true)
 for(let k=0;k<3;k++){
   const a=turn+k*tau/3+.4,top=y+(.85+.2*k)*s
   const cx=x+cos(a)*.35*s,cz=z+sin(a)*.35*s
   const pts=[[x,top-.1*s,z],[x+cos(a)*.35*s,top+.1*s,z+sin(a)*.35*s],[x+cos(a)*.7*s,top+.5*s,z+sin(a)*.7*s],[x+cos(a)*.45*s,top+.75*s,z+sin(a)*.45*s],[x+cos(a+.5)*.15*s,top+.45*s,z+sin(a+.5)*.15*s],[x+cos(a)*.35*s,top+.2*s,z+sin(a)*.35*s]]
   tube(pts,.055*s,k%2?c1:c2,false,true)
   if(beads)for(const p of [2,3])put('seed',...pts[p],.05*s,.05*s,.05*s,AMBER,0,0,0,true)
 }
}

// One lit batch for all ridged alien leaf blades, split-rind lantern husks and closed ribbed pods,
// paired with one unlit emissive batch for the faceted golden-amber inner seed cores.
function orchard(){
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


export default function build(){
 const {put,box,pad,beam,tube,sign,group}=ctx
 const Y=FY
 group('garden2');group('night2');group('garden2')

 // =====================================================================================
 // 1. STILLGROVE ATRIUM  (Studio 068, High Orchard A4: x 26–35.5, z 35–52, glass lantern x 26–33, z 37–47)
 // =====================================================================================
 // --- Landform: a pale stone wall curves along the east side behind the Ravine Club / garden-bench run (A4/W, x 34.55–35.15),
 // rising and dipping like the rim in the reference, with stepped warm sandstone coping, course reveals and bay pilasters.
 const wallHgt=k=>3.35+.38*sin(k*.45)+(k>15?-.2:0)
 for(let k=0;k<22;k++){
   const z=37.6+k*.55,hgt=wallHgt(k)
   for(let c=0;c<5;c++){
     const y0=c*.74,top=Math.min(.74,hgt-y0);if(top<=.05)break
     blk(35.33,Y+y0,z+(c%2)*.28,.34,top,.56,STONE[(k+c)%4])
     if(c>0&&y0<hgt-.08)blk(35.155,Y+y0-.012,z+.27,.036,.024,.56,'#9c7e5a')
   }
   // Stepped warm sandstone coping cornice (max top 15.95 m, cleanly clear of the Y+4.24 ceiling brass rail).
   blk(35.22,Y+hgt-.03,z+.27,.40,.04,.56,'#9b7b57')
   blk(35.18,Y+hgt+.01,z+.27,.48,.085,.56,'#ebddc2')
   blk(35.24,Y+hgt+.095,z+.27,.32,.042,.56,'#f6ebd5')
 }
 // Four stepped sandstone pilasters framing the shelving bays and cleanly flanking the Ravine Club panel (z 41.0..46.0).
 for(const [pz,full] of [[37.75,true],[40.85,false],[46.25,false],[49.40,true]]){
   const k=(pz-37.6)/.55,hgt=wallHgt(k),yBase=full?0:2.12,span=hgt-.28-yBase
   if(full){
     blk(35.10,Y,pz,.34,.22,.44,'#c9b18a')
     blk(35.12,Y+.22,pz,.30,.08,.40,'#9d7e5a')
   }
   const segs=Math.max(2,Math.round(span/.55)),sh=span/segs
   for(let s=0;s<segs;s++){
     const sy=yBase+s*sh
     blk(35.14,Y+sy,pz,.26,sh-.024,.36,STONE[s%2?1:0])
     blk(35.12,Y+sy+sh-.024,pz,.28,.024,.37,'#9a7a56')
   }
   // Subtle recessed vertical flute on the aisle-facing face
   blk(35.005,Y+yBase+.08,pz,.024,Math.max(.2,span-.16),.11,'#b89972')
   // Three-tier stepped sandstone corbel capital + gleaming brass collar fillet
   blk(35.12,Y+hgt-.28,pz,.30,.07,.40,'#d4be98')
   blk(35.10,Y+hgt-.21,pz,.34,.026,.43,BRASS)
   blk(35.09,Y+hgt-.184,pz,.36,.08,.46,'#e7d7b8')
   blk(35.07,Y+hgt-.104,pz,.40,.08,.50,'#f2e6ce')
 }
 // Stone shelving: two bays flank the Ravine Club panel. Stepped sandstone ledges with corbels and brass fascia trim
 // hold boxed stock (green cartons with orange facets, the reference packaging) under the downlights.
 for(const [z0,z1] of [[37.9,40.7],[46.4,49.3]])for(const [t,yy] of [[0,2.3],[1,2.95]]){
   const zc=(z0+z1)/2,len=z1-z0
   blk(34.85,Y+yy,zc,.55,.1,len,STONE[1+t])
   blk(34.88,Y+yy-.03,zc,.48,.03,len-.04,'#967856')
   blk(34.57,Y+yy+.032,zc,.024,.032,len,BRASS)
   for(const cz of [z0+.18,zc,z1-.18]){
     blk(34.96,Y+yy-.12,cz,.34,.09,.10,'#cdb58e')
     blk(35.04,Y+yy-.20,cz,.20,.08,.09,'#ab8e68')
   }
   if(t===0)for(let z=z0+.25;z<z1-.1;z+=.42){   // the upper shelf carries potted sprout toys instead (orchard())
     const j=Math.floor(z*3)
     blk(34.85,Y+yy+.1,z,.3,.26+.08*randomAt(j),.3,j%3?LEAF:DKGREEN)
     put('tri',34.7,Y+yy+.24,z,.14,.12,.3,COPPER,0,0,0)
   }
 }
 // Ravine Club panel: stepped sandstone layers (burnt orange) with recessed shadow fillets, a cobalt river falling down
 // the wall into the pack run, and pierced spires.
 for(let j=0;j<4;j++){
   const z0=41.0+randomAt(j+3)*.5,z1=46.0-randomAt(j+9)*.5
   blk(34.86-j*.01,Y+2.25+j*.33,(z0+z1)/2,.3,.36,z1-z0,['#c0561f','#d9702a','#e88a3c','#c25a22'][j])
   blk(34.84-j*.01,Y+2.23+j*.33,(z0+z1)/2,.31,.026,z1-z0+.02,'#7a3716')
 }
 sign('Ravine Club',34.645,Y+2.95,43.5,3.2,.5,'#7a3716',-Math.PI/2,'#ffd9a0') // before the ledges, which used to cut the letters in half
 for(const rz of [41.96,45.04])put('post',34.635,Y+2.95,rz,.032,.022,.032,BRASS,0,0,Math.PI/2)
 tube([[34.63,Y+3.5,45.6],[34.63,Y+3.1,45.3],[34.63,Y+2.65,45.5],[34.63,Y+2.24,45.1],[34.6,Y+2.12,44.4]],.045,'#2f7bff',false,true) // the river passes beside the name
 for(const z of [41.5,42.4,45.6])put('spire',34.7,Y+3.78,z,.08,.34,.08,'#9a6a4a')
 // Ravine Club camp: orange canvas tent and a Canyon Daypack (#134 line) on a plinth, at the south end of the trail wall, beside the threshold.
 // Open the fly toward the aisle. Two canvas slopes frame a seed lantern inside.
 {
   const x=33.15,z=36.9,h=1.6,r=.91
   box(x,Y+.035,z,1.89,.07,1.6,'#753729')
   put('tri',x,Y+.06,z-.77,1.82,h-.06,.05,'#9a4626')
   for(const side of [-1,1]){
     box(x+side*r/2,Y+h/2,z,Math.hypot(r,h),.07,1.6,side<0?'#e5833a':'#bf5426',0,0,-side*Math.atan2(h,r))
     beam([x,Y+h,z+.77],[x+side*r,Y+.035,z+.77],.03,'#ffe6a6')
     put('round',x+side*.32,Y+.19,z+.18,.19,.13,.44,'#587049')
     // Taut corner guy-ropes & wooden tent stakes
     for(const dz of [-.72,.72]){
       beam([x+side*r*.88,Y+.28,z+dz],[x+side*1.08,Y+.02,z+dz],.008,'#e8cfa0')
       beam([x+side*1.09,Y,z+dz],[x+side*1.05,Y+.14,z+dz],.014,'#6e3d24')
     }
   }
   beam([x,Y+h,z-.78],[x,Y+h,z+.78],.035,'#592c28')
   for(const dz of [-.79,.79])put('seed',x,Y+h,z+dz,.045,.045,.045,BRASS)
   beam([x,Y+h,z+.38],[x,Y+1.13,z+.38],.014,BRASS)
   put('stone',x,Y+1.02,z+.38,.12,.18,.12,AMBER,0,0,0,true)
 }
 // polish3: the pack is now the #134 Ravine Club daypack (the same builder the outdoor seat uses in the nook): canyon-orange body, rust lower pocket,
 // olive base and straps, strata ridges, a cobalt river that is also the zipper from a dark arch to the pull. Turned north-west (yaw -3PI/4) so the
 // tent beside it does not hide the river from the camp row or the atrium; its name plate is on the plinth's north face.
 // (It used to be a navy box pack with an orange flap that matched nothing in Products #134.)
 blk(34.75,Y,37.0,.8,.45,.8,STONE[2])
 daypack(34.78,Y+.45,37.0,.92,'#e8731f','#9c3a20','#6b6b2f',-3*Math.PI/4)
 sign('Canyon Daypack',34.75,Y+.22,37.42,.7,.16,'#2a1a3d',Math.PI,'#ffe9a8')

 // --- Focused lighting (§12 feature layer): a track of small brass downlights on the glazed lantern edge and wall,
 // each aimed at one piece of stone or stock. By day they read as brass cans; the Night button shows the cones and pools.
 // N18a: mount the wall-wash cans on a ceiling-hung brass rail above the undulating stone cap (max y 15.96) and Ravine Club spires (top 16.03).
 beam([34.98,Y+4.24,38.0],[34.98,Y+4.24,48.9],.03,BRASS)
 for(const z of [38.2,41.2,45.7,48.7])beam([34.98,18.34,z],[34.98,Y+4.24,z],.014,BRASS)
 for(let i=0;i<8;i++){
   const z=38.2+i*1.5
   beam([34.98,Y+4.24,z],[34.98,Y+4.10,z],.016,BRASS)
   can(34.98,Y+4.10,z,35.13,Y+1.9,z,26,.5)
   glow(35.14,Y+2.4,z,.85,true)
 }
 for(const [x,z,tx,tz] of [[33.7,40,32.5,40.4],[33.7,44,32.9,44],[33.7,47,33.2,49.6]])can(x,18.05,z,tx,Y+.6,tz,30,.8)
 // Brass track beams carrying the cans, hung cleanly from the lid2 soffit (y 18.30).
 beam([33.6,18.2,37.2],[33.6,18.2,47.3],.04,BRASS)
 for(const z of [37.6,40.8,44.0,47.0])beam([33.6,18.34,z],[33.6,18.2,z],.018,BRASS)
 for(const z of [40,44,47])beam([33.6,18.2,z],[33.7,18.05,z],.02,BRASS)
 // --- Daylight (§12 base layer): two slanted shafts from the lantern, falling south-west to north-east like the sun.
 shaft('garden2',[28.3,19.4,39.5],[31.2,Y+.05,42.2],1.1,1.5,'#fff0b8',.055)
 shaft('garden2',[30.8,19.4,43.5],[33.4,Y+.05,46.1],1.0,1.4,'#fff0b8',.045)
 // --- Hero plant at the threshold: the giant yellow flower rising from the "Stem & Soil" stone with a soil cutaway.
 {
   const bx=24.55,bz=38.4
   put('stone',bx,Y+.55,bz,2.5,.64,1.5,STONE[0],0,.3,0)
   put('stone',bx+.9,Y+.3,bz+.8,.9,.6,.8,STONE[1],0,.9,0);put('stone',bx-1.0,Y+.28,bz-.5,.8,.55,.7,STONE[2])
   sign('Stem & Soil',bx-.58,Y+.78,bz-.72,2.0,.52,'#e6d8bb',-Math.PI/4,'#2a1d18')
   box(bx-.56,Y+.36,bz-.73,1.7,.34,.05,'#b4562a');box(bx-.56,Y+.36,bz-.77,1.78,.4,.04,BRASS)
   for(let r=0;r<7;r++){const a=-2.3+r*.34;tube([[bx-.56+cos(a)*.06,Y+.4,bz-.76],[bx-.56+cos(a)*.3,Y+.3,bz-.78],[bx-.56+cos(a)*.6,Y+.22,bz-.77+sin(a)*.04]],.012,'#f2b36a',false,true)}
   const stem=[[bx+.1,Y+.98,bz+.1],[bx+.3,Y+2.0,bz+.0],[bx+.1,Y+3.0,bz-.2],[bx-.3,Y+3.7,bz-.5]]
   tube(stem,.06,'#3a8b4a',false,true)
   // N18a: lift and tuck the threshold leaves above 2.25 m cart/guest headroom (min y 14.46 m) while keeping them anchored into the stem spline.
   for(const [ox,oy,oz,s,a] of [[.25,2.42,-.07,.9,0.25],[.23,2.56,-.10,1.1,2.85]])
     tube([[bx+ox,Y+oy,bz+oz],[bx+ox+cos(a)*.45,Y+oy+.18*s,bz+oz+sin(a)*.45],[bx+ox+cos(a)*.82,Y+oy+.08*s,bz+oz+sin(a)*.82+.12]],.04,DKGREEN,false,true)
   // blossom: a ring of petals facing south-west, black centre
   const c=[bx-.3,Y+3.7,bz-.5],n=[-.55,.2,-.8]
   const ux=[-n[2],0,n[0]],q=(a,r)=>[c[0]+ux[0]*cos(a)*r,c[1]+sin(a)*r*.9,c[2]+ux[2]*cos(a)*r]
   for(let p=0;p<9;p++){const a=p*tau/9,pos=q(a,.52);put('round',...pos,.58,.2,.26,p%2?'#f7cf2a':'#f2bf1a',orient([pos[0]-c[0],pos[1]-c[1],pos[2]-c[2]],n))}
   put('round',...c,.24,.24,.24,'#241a1a')
   put('seed',...c,.12,.12,.12,'#ffb845',0,0,0,true)
 }
 orchard()
 // --- Canopy (§5 layer 2): copper seed lanterns on cords from the skylight frame mullions (x 28.33, 30.67; y 19.79–20.10),
 // staggered in the open bays between the four arched boughs (z 37.6, 40.3, 43.0, 45.7) so zero cords float and no fruit/signs are obscured.
 {
   const m1=26+7/3, m2=26+14/3
   const lanterns=[[m1,17.05,38.85,.36],[m2,17.40,39.20,.34],[m1,17.30,41.55,.38],[m2,16.85,41.85,.35],[m1,17.00,44.20,.37],[m2,17.35,44.55,.36],[m1,17.20,46.85,.35]]
   lanterns.filter((_,i)=>i%2===1).forEach(([x,y,z,s],i)=>{
     put('post',x,19.78,z,.055,.04,.055,BRASS)
     beam([x,19.86,z],[x,y+s,z],.012,'#5a4a2a')
     // Stepped brass finial + sculpted copper calyx collar + dual-tone luminous amber seed core.
     put('seed',x,y+s*1.02,z,s*.14,s*.16,s*.14,BRASS)
     put('flute',x,y+s*.76,z,s*.63,s*.57,s*.63,'#8e4a28',0,i)
     put('post',x,y+s*.52,z,s*.58,s*.09,s*.58,BRASS)
     // A glowing amber faceted lamp in a brass cage: reads as a lantern, distinct from the husked pods.
     put('stone',x,y-s*.24,z,s*.84,s*1.3,s*.84,'#ffae2a',0,i,0,true)
     put('seed',x,y-s*.20,z,s*.58,s*.98,s*.58,'#fff08c',0,0,0,true)
     put('post',x,y-s*.92,z,s*.36,s*.07,s*.36,BRASS)
     put('seed',x,y-s*1.0,z,s*.1,s*.14,s*.1,BRASS)
     for(let k=0;k<4;k++){const a=i+k*tau/4+.4;beam([x+cos(a)*s*.30,y+s*.5,z+sin(a)*s*.30],[x+cos(a)*s*.4,y-s*.88,z+sin(a)*s*.4],.012,BRASS)}
   })
 }
 // --- Terrace stage and display islands in the north bay (z 49–52): Drifting Terrace garden, Pod Guard, Rootlight.
 // Drifting Terrace (057): a stepped brick terrace under Glowcurl with a looped bonsai, downlit.
 for(const [w,d,h,y0,c] of [[2.7,1.5,.35,0,'#e8b07a'],[2.2,1.15,.35,.35,'#d99a62'],[1.7,.8,.3,.7,'#e8b07a']])
   blk(28.15,Y+y0,50.7,w,h,d,c)
 box(28.15,Y+.03,50.7,2.85,.07,1.65,BRASS)
 put('flute',28.15,Y+1.15,50.7,.34,.26,.34,'#a8552d');scrollPlant(28.15,Y+1.25,50.7,.9,LEAF2,LEAF,true,.8)
 for(const [dx,c] of [[-.7,'#b02e4f'],[-.4,'#f08a2c'],[-.1,'#f3b22a']])put('round',28.15+dx,Y+.5,50.18,.16,.2,.16,c)
 // Glowcurl (113): oversized carved wall ornament, standing alone on the north wall with one small hanging tag.
 {
   const x=28.15,y=Y+3.35,z=51.68
   put('post',x,y,z,1.05,.1,1.05,'#6e4126',Math.PI/2);put('post',x,y,z-.06,.95,.06,.95,'#4a2a1a',Math.PI/2)
   for(let k=0;k<14;k++){const a=k*tau/14;put('round',x+cos(a)*.78,y+sin(a)*.78,z-.12,.14,.12,.05,'#3fa6a3',0,0,a)}
   for(let k=0;k<12;k++){const a=k*tau/12+.2;put('round',x+cos(a)*.5,y+sin(a)*.5,z-.13,.09,.11,.05,'#9aa83a',0,0,a)}
   for(let k=0;k<10;k++){const a=k*tau/10;put('spire',x+cos(a)*.17,y+sin(a)*.17,z-.14,.04,.22,.04,'#e0b040',0,0,a-Math.PI/2)}
   put('seed',x,y,z-.14,.1,.1,.06,'#ffd56a',0,0,0,true)
   box(x,y-1.3,z-.07,.38,.26,.04,'#e9dbb5');beam([x,y-.98,z-.05],[x,y-1.17,z-.06],.008,'#5a4a2a')
 }
 // Pod Guard (054): the armoured eye with a red crest and a spring arm tossing a seed, on seed duty before three clay pots.
 {
   const px=32.95,pz=50.5
   blk(px,Y,pz,1.6,.5,1.0,STONE[2]);box(px,Y+.52,pz,1.64,.05,1.04,BRASS)
   put('round',px-.35,Y+1.0,pz,.5,.45,.45,'#a86a2f');put('seed',px-.35,Y+1.0,pz-.32,.26,.26,.1,'#f4c542');put('seed',px-.35,Y+1.0,pz-.4,.12,.12,.06,'#241a1a')
   put('tri',px-.5,Y+1.5,pz,1.1,.9,.14,'#d0283c',0,0,-.25)
   for(const [dx,h] of [[.15,.3],[.45,.3],[.75,.3]])put('flute',px+dx,Y+.52+h/2,pz-.15,.14,h,.14,'#b5603a')
   tube([[px-.05,Y+.85,pz],[px+.15,Y+1.0,pz-.1],[px+.3,Y+1.15,pz-.2]],.03,BRASS,false,true);put('seed',px+.35,Y+1.2,pz-.22,.09,.09,.09,'#a02d5a')
 }
 // Rootlight (056): a tall leaf-shaped glass case, soil line, glowing magenta flower above and amber roots below.
 {
   const rx=34.55,rz=50.5
   blk(rx,Y,rz,1.1,.6,.8,STONE[1]);box(rx,Y+.62,rz,1.14,.05,.84,BRASS);put('post',rx,Y+.69,rz,.22,.12,.22,BRASS)
   put('round',rx,Y+1.9,rz,.62,1.2,.38,'#2f6c4f');put('round',rx,Y+1.9,rz-.12,.5,1.08,.3,'#101a1a')
   put('seed',rx,Y+1.35,rz-.2,.34,.3,.1,'#4a3020');put('seed',rx,Y+2.3,rz-.2,.32,.3,.08,'#e23c9a',0,0,0,true)
   for(let k=0;k<5;k++)beam([rx,Y+1.35,rz-.22],[rx+(k-2)*.14,Y+.95,rz-.22],.012,AMBER,true)
 }
 // --- Middle layer (§5 layer 3): mossy boulders and leaf shrubs that edge the north bay and hold the walk's line.
 for(const [x,z,s] of [[26.6,49.8,.7],[26.4,47.8,.5],[30.2,51.4,.5],[35.2,51.2,.6]]){
   put('stone',x,Y+s*.4,z,s*1.3,s*.8,s,STONE[3]);put('round',x,Y+s*.7,z,s*1.1,s*.35,s*.9,MOSS[0])
 }
 // Ground cover (layer 4): layered olive-lime stepping pads running along the east aisle + batched floor contact shadows & sun dapples.
 {
   const shadows=[
     // Field-kit table (A4/I) soft belly AO + 6 leg contact shadows (4 corners + 2 mid-span)
     [30.75,45.88,.64,3.18],
     [30.36,48.82,.17,.17],[31.14,48.82,.17,.17],
     [30.36,45.88,.16,.16],[31.14,45.88,.16,.16],
     [30.36,42.94,.17,.17],[31.14,42.94,.17,.17],
     // Atrium furniture & display plinths
     [33.15,36.9,1.12,.96],[34.75,37.0,.56,.56],
     [28.15,50.7,1.56,.95],[32.95,50.5,.96,.66],[34.55,50.5,.72,.56],
     // East shelf base contact AO run
     [34.48,39.5,.28,1.2],[34.48,41.5,.28,1.2],[34.48,43.5,.28,1.2],[34.48,45.5,.28,1.2],[34.48,47.5,.28,1.2]
   ]
   for(let k=0;k<16;k++){
     const mx=33.75+randomAt(k)*.5,mz=38.2+k*.7,rx=.22+.12*randomAt(k+2),rz=.19+.06*randomAt(k+5)
     put('post',mx,Y+.018,mz,rx,.024,rz,'#506f27')
     put('post',mx,Y+.036,mz,rx*.88,.020,rz*.88,MOSS[k%3])
     put('post',mx,Y+.048,mz,rx*.68,.008,rz*.68,'#b3d650')
     shadows.push([mx,mz,rx*1.28,rz*1.28])
   }
   addContactShadows(shadows)
   // Soft diagonal skylight sun-dapple bars across the green atrium aisle (echoing 06.png).
   addSunDapples([
     [31.55,33.55,41.0,.56,.52],[31.45,33.60,42.5,.62,.54],[31.50,33.65,44.1,.60,.56],
     [31.45,33.60,45.7,.64,.55],[31.55,33.55,47.3,.66,.54],[31.50,33.45,48.9,.68,.52],
     [28.95,29.95,43.0,.52,.38],[28.90,29.95,45.4,.56,.40],[28.95,29.95,47.6,.54,.38]
   ])
 }
 // Brass floor inlay (§12 path layer, §2 reveal): a thin curved line leads from the threshold, round the island, to the north bay.
 tube([[26.1,Y+.03,40.8],[27.5,Y+.03,42.2],[29.0,Y+.03,41.6],[30.6,Y+.03,40.7],[32.4,Y+.03,41.8],[33.0,Y+.03,44.8],[32.7,Y+.03,48.2],[31.6,Y+.03,49.7]],.025,BRASS,false,true)
 // Brass-green hanging planter loops (canopy) tied to the lantern edge, plus the right-hand arrangement's potted looped plants on the wall ledges.
 scrollPlant(34.85,Y+3.05,39.9,.5,LEAF2,LEAF,true,2.4);scrollPlant(34.85,Y+3.05,47.8,.5,LEAF2,LEAF,true,.6)
 // Air layer (§5 layer 7): pollen-like motes drifting in the shafts.
 for(let k=0;k<26;k++)put('seed',26.5+randomAt(k+50)*8,Y+1.2+randomAt(k+80)*5.2,37.5+randomAt(k+30)*13,.035,.035,.035,'#fff2b8',0,0,0,true)

 // =====================================================================================
 // 2. MUDBERRY GARDEN CLUB  (Studio 061, tactile climb-through play)  x 14.4–23.8, z 40.4–47.2 on the Attic plaza,
 //    directly west of A4 and its Ravine Club trail wall; a 2 m walk stays clear at x 23.8–25.9 into the atrium threshold.
 // =====================================================================================
 const X0=14.4,X1=23.8,Z0=40.4,Z1=47.2
 // Landform: a gently raised mud bed (two plates) with a mud-brick rim; bricks colour-cycle in the reference sandstone tones.
 pad([X0,Z0,X1-X0,Z1-Z0],Y,.07,'#5b4a32');pad([X0+.3,Z0+.3,X1-X0-.6,Z1-Z0-.6],Y+.07,.05,'#6d5a3b')
 for(let k=0;k<4;k++)for(let m=0;m<4;m++){
   const x=X0+.5+randomAt(k*9+m)*(X1-X0-1),z=Z0+.5+randomAt(k*5+m+7)*(Z1-Z0-1)
   put('round',x,Y+.14,z,.7+.4*randomAt(k+m),.05,.55,MOSS[(k+m)%3])
 }
 const rim=(x,z,i,ry=0)=>put('box',x,Y+(ry?.212:.22),z,.56,.44,.5,BRICK[i%5],0,ry+.03*randomAt(i),0)
 for(let x=X0+.28,i=0;x<X1;x+=.58,i++){
   rim(x,Z1-.25,i)                                   // north edge
   if(x<15.4||x>17.4)rim(x,Z0+.25,i+3)               // south edge, with a children's gate at x 15.4-17.4
 }
 for(let z=Z0+.28,i=0;z<Z1-.3;z+=.58,i++){rim(X0+.25,z,i+7,Math.PI/2);if(z<41||z>44.2)rim(X1-.25,z,i+2,Math.PI/2)}   // west, and east with a wide 3 m gate
 // Letters M U D B E R R Y: clay strokes, two antenna stalks with bead tips, standing on brick footings.
 const GLY={
   M:[[0,0,0,1],[0,1,.5,.45],[.5,.45,1,1],[1,1,1,0]],
   U:[[0,1,0,.18],[0,.18,.28,0],[.28,0,.72,0],[.72,0,1,.18],[1,.18,1,1]],
   D:[[0,0,0,1],[0,1,.55,1],[.55,1,1,.72],[1,.72,1,.3],[1,.3,.55,0],[.55,0,0,0]],
   B:[[0,0,0,1],[0,1,.68,1],[.68,1,.95,.78],[.95,.78,.7,.53],[.7,.53,0,.53],[.7,.53,1,.28],[1,.28,.68,0],[.68,0,0,0]],
   E:[[0,0,0,1],[0,1,1,1],[0,.5,.8,.5],[0,0,1,0]],
   R:[[0,0,0,1],[0,1,.7,1],[.7,1,1,.8],[1,.8,.7,.55],[.7,.55,0,.55],[.4,.55,1,0]],
   Y:[[0,1,.5,.5],[1,1,.5,.5],[.5,.5,.5,0]]
 }
 const LW=1.0,LH=2.1,LZ=45.6,LY=Y+.45
 'MUDBERRY'.split('').forEach((ch,i)=>{
   const cx=15.25+i*1.12,col=CLAY[i],pt=(u,v)=>[cx-LW/2+u*LW,LY+.1+v*LH,LZ]
   blk(cx,Y,LZ,LW+.11,.45,.8,BRICK[(i*2)%5])
   for(const [a,b,c,d] of GLY[ch]){
     beam(pt(a,b),pt(c,d),.15,col);put('round',...pt(c,d),.17,.17,.17,col)
   }
   put('round',...pt(GLY[ch][0][0],GLY[ch][0][1]),.17,.17,.17,col)
   // grip bumps (tactile): tiny pale knobs on the front face of each stroke's mid-point
   for(const [a,b,c,d] of GLY[ch])for(const t of [.3,.7]){const [x,y,z]=pt(a+(c-a)*t,b+(d-b)*t);put('seed',x,y,z-.15,.045,.045,.03,'#ffffff')}
   // antennae with bead tips on the two highest vertices
   const tops=GLY[ch].flatMap(s=>[[s[0],s[1]],[s[2],s[3]]]).sort((p,q)=>q[1]-p[1]).filter((p,k,arr)=>arr.findIndex(o=>o[0]===p[0]&&o[1]===p[1])===k).slice(0,2)
   tops.forEach(([u,v],k)=>{const p=pt(u,v),dx=(k?1:-1)*.12;beam(p,[p[0]+dx,p[1]+.42,p[2]],.025,col);put('seed',p[0]+dx,p[1]+.46,p[2],.075,.075,.075,BEAD[(i+k)%5])})
 })
 // Cream "Garden Club" strip with branded product and price cards (price lines left blank for Steven to set).
 blk(18.6,Y+.07,Z0+.62,7.6,.34,.62,'#f4e7c3');put('round',14.85,Y+.24,Z0+.62,.4,.34,.34,'#f4e7c3');put('round',22.35,Y+.24,Z0+.62,.4,.34,.34,'#f4e7c3')
 sign('Garden Club',18.6,Y+.27,Z0+.3,7.0,.34,'#f4e7c3',0,'#e0566a')
 // Wordmark banner hung between two tall stalks, ABOVE the letters (polish3: it used to sit at letter-top height and cover the antennae
 // and the clay strokes; the letters are the sign, the banner is only the name tag over them). Letter beads top out at Y+3.3.
 for(const x of [14.65,23.45]){beam([x,Y+.45,LZ+.6],[x,Y+5.5,LZ+.6],.06,'#6aa24a');put('seed',x,Y+5.6,LZ+.6,.14,.14,.14,'#f5c92e')}
 sign('Mudberry Garden Club',19.05,Y+4.95,LZ+.55,8.5,.95,'#2c3a1c',0,'#ffe9a8')
 // Product table: Clay Letter Bed stock with a standing card and three blank price tags.
 blk(22.9,Y,Z0+1.3,1.5,.78,.8,'#f4e7c3')
 for(let k=0;k<3;k++)blk(22.5+k*.4,Y+.78,Z0+1.3,.3,.2,.22,CLAY[k+1])
 sign('Clay Letter Bed',22.9,Y+.5,Z0+.89,1.3,.34,'#2c3a1c',0,'#ffe9a8')   // polish3: fascia on the table front instead of a card standing up in the letters' sightline
 for(let k=0;k<3;k++){beam([22.5+k*.4,Y+.98,Z0+1.1],[22.5+k*.4,Y+1.12,Z0+1.1],.01,'#222');box(22.5+k*.4,Y+1.16,Z0+1.1,.22,.1,.02,'#fff1c4',0,0,0,true)}
 // Play: ball pit (clay ring, berry balls), crawl-through worm tunnel, step stones and grip mats.
 {
   const bx=16.6,bz=43.0
   for(let k=0;k<12;k++){const a=k*tau/12;put('round',bx+cos(a)*1.4,Y+.35,bz+sin(a)*1.4,.55,.5,.55,CLAY[(k+4)%8])}
   put('post',bx,Y+.13,bz,1.35,.05,1.35,'#4a3a8a')
   for(let k=0;k<44;k++){const a=randomAt(k)*tau,r=Math.sqrt(randomAt(k+60))*1.1;put('seed',bx+cos(a)*r,Y+.3+randomAt(k+90)*.12,bz+sin(a)*r,.13,.13,.13,CLAY[k%8])}
 }
 {
   // tunnel path: a gentle S from (18.7,41.5) to (22.3,43.2); coloured half-arch rings with a dark mouth at each end
   const path=[[18.7,41.4],[19.6,41.7],[20.6,42.5],[21.6,43.0],[22.4,43.3]]
   for(let s=0;s<path.length;s++){
     const [x,z]=path[s],n=path[Math.min(s+1,path.length-1)],p=path[Math.max(s-1,0)],ang=Math.atan2(n[1]-p[1],n[0]-p[0])
     put('half',x,Y+.08,z,1.35,1.25,.55,CLAY[(s*2+5)%8],0,-ang+Math.PI/2,0)
     put('half',x,Y+.09,z,1.0,.95,.62,'#241a30',0,-ang+Math.PI/2,0)
   }
 }
 for(let k=0;k<7;k++){const x=17.4+k*.52,z=44.0+.35*sin(k*1.6);blk(x,Y+.07,z,.4,.18+.07*(k%3),.4,BRICK[k%5],k*.4)}
 for(const [x,z,c] of [[15.3,41.8,CLAY[0]],[19.0,44.2,CLAY[3]],[22.8,44.9,CLAY[5]]]){
   blk(x,Y+.07,z,1.1,.05,.7,c)
   for(let i=0;i<5;i++)for(let j=0;j<3;j++)put('seed',x-.45+i*.225,Y+.14,z-.25+j*.25,.045,.03,.045,'#ffffff')
 }
 // Archways robot (058): a golden dome rover on little wheels, trundling along the tunnel mouth.
 {
   const rx=19.0,rz=40.95
   put('dome',rx,Y+.2,rz,.42,.34,.42,'#d9a437');put('seed',rx,Y+.42,rz-.15,.07,.07,.06,'#3ad2d8',0,0,0,true)
   for(const s of [-1,1])put('post',rx+s*.3,Y+.13,rz,.12,.08,.12,'#2d2a3a',0,0,Math.PI/2)
 }
 // Archways green forms with teal orbs (058): lime tendrils with a glass orb, replacing trees along the north and west edges.
 // N18a: tuck the north-east tendril inside Mudberry's east rim (x 23.65 < X1 23.8) so it seats on the mud pad and keeps the 2 m walkway clear.
 for(const [x,z,h,s] of [[14.9,46.4,2.6,1],[23.65,46.85,2.2,-1],[14.9,41.0,1.8,1],[23.4,40.9,2.0,-1]]){
   tube([[x,Y+.1,z],[x+s*.15,Y+h*.35,z],[x-s*.1,Y+h*.7,z+.05],[x+s*.25,Y+h*.95,z+.05],[x+s*.55,Y+h*.85,z]],.09,'#b4d62e',false,true)
   put('seed',x+s*.02,Y+h*.5,z-.12,.17,.17,.17,'#27c4c9',0,0,0,true)
 }
 // Hero plant (§5 layer 6): a big terracotta pot with a looped scroll plant, amber beads on the rim, at the east gate.
 put('flute',23.1,Y+.4,46.3,.5,.8,.5,'#b5683d');scrollPlant(23.1,Y+.78,46.3,2.0,LEAF2,LEAF,true,1.2)
 // Canopy (layer 2): berry pods on cords anchored into the Attic roof soffit (y 19.67) over the play yard,
 // lifted and held south of the Mudberry Garden Club banner (z 46.15, y 16.55–17.51) for clear cart and standing sightlines.
 for(let i=0;i<8;i++){
   const x=15.2+i*1.15,z=41.4+2.8*randomAt(i+11),y=17.6+randomAt(i+3)*.75,s=.26+.1*randomAt(i+8)
   beam([x,19.70,z],[x,y+s,z],.012,'#5a4a2a');put('seed',x,y,z,s,s*1.1,s,CLAY[(i+3)%8])
   for(let k=0;k<3;k++)put('seed',x+cos(k*2.1)*s*.8,y+s*.4,z+sin(k*2.1)*s*.8,.07,.07,.07,BEAD[(i+k)%5])
 }
 // Air: pollen beads. Night: a warm base pool for the yard and a feature light on the letters.
 for(let k=0;k<18;k++)put('seed',14.6+randomAt(k+130)*9,Y+.9+randomAt(k+150)*3.5,40.6+randomAt(k+170)*6.4,.04,.04,.04,BEAD[k%5],0,0,0,true)
 glow(19.1,Y+.1,43.6,4.6,false)
 spot([19,Y+5.2,38.6],[19.05,Y+1.3,45.6],70,.65,14,'#ffd9a8')

 // =====================================================================================
 // 3. SCARFLING, a park mascot CANDIDATE (Studio 032, "no final mascot selection yet"). Star Post, north-east corner dais.
 //    Renamed from "Sunpogo" (Products 70-72: Sunpogo is reserved for the drink). Same sculpture, working name only.
 //    Teal-blue crescent body, translucent ribbon curls with a pink star, three yellow eyes, coral "o" mouth, coral knit scarf.
 //    Leaves out the perfume bottle (decision: leave the perfume out).
 // =====================================================================================
 {
   group('mascot0')
   const ox=-9.6,oz=14.7,fa=-.74,fx=cos(fa),fz=sin(fa),rx=sin(fa),rz=-cos(fa),ry=Math.atan2(rz,rx)
   const L=(lx,ly,lz)=>[ox+rx*lx+fx*lz,.08+ly,oz+rz*lx+fz*lz]
   put('post',ox,.14,oz,1.1,.12,1.1,'#2b2160');put('post',ox,.24,oz,1.0,.07,1.0,'#ff6fb5')
   // crescent body: blobs along a U-arc, tapering to the horns
   for(let k=0;k<9;k++){const t=-1+k/4,s=.5-.2*Math.abs(t)*.7+.0;put('round',...L(t*.7,1.0+.72*t*t,0),s*.85,s*1.0,s*.75,k%2?'#7fe0d6':'#6fd6d0')}
   put('round',...L(0,.82,.0),.58,.5,.52,'#a8efe4')
   // eyes: three yellow, pupils black and slightly offset
   for(const dx of [-.3,0,.3])put('seed',...L(dx,1.02,.5),.14,.14,.08,'#f7c21e',0,ry,0),put('seed',...L(dx+.02,1.0,.57),.055,.055,.035,'#1a1020',0,ry,0)
   put('band',...L(0,.78,.56),.07,.07,.07,'#ff7a72',0,ry,0)
   // scarf: coral knit collar with ribs
   put('flute',...L(0,.46,0),.62,.34,.62,'#ff8a80');for(const y of [.35,.46,.57])put('post',...L(0,y,0),.64,.02,.64,'#e65c58')
   // arm nub (no perfume)
   beam(L(.55,.5,.1),L(.85,.7,.2),.05,'#6fd6d0');put('seed',...L(.88,.72,.2),.07,.07,.07,'#6fd6d0')
   // ribbon curls: translucent cyan tubes spiralling from the horns, pink star and an orange hair clip
   tube([L(-.62,1.55,0),L(-.78,1.95,.0),L(-.55,2.3,0),L(-.25,2.1,0),L(-.4,1.85,0)],.05,'#bfe9f2',false,true)
   tube([L(.62,1.55,0),L(.8,1.9,0),L(.55,2.35,0),L(.2,2.2,0),L(.35,1.95,0)],.05,'#bfe9f2',false,true)
   const st=L(-.78,2.1,.04);for(let k=0;k<2;k++)put('box',...st,.2,.06,.04,'#f2559f',0,ry,k*.785+.4);put('round',...L(.82,1.75,.04),.13,.05,.05,'#ff8a2c',0,ry,0)
   // Candidate placard: a clear sign so nobody reads this as the chosen mascot.
   const pl=L(0,.4,1.35);beam([pl[0],.08,pl[2]],[pl[0],.3,pl[2]],.03,'#2b2160')
   sign(ctx.P.streets?'Scarfling':'Scarfling · candidate',...pl,1.6,.3,'#2b2160',Math.atan2(fx,-fz),'#ffe9a8')
 }
}
