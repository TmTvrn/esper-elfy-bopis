// Art Room (#45) seat: art-garden. Called once from boh.mjs before ctx.finish(). Coordinates: x, height, north (plan metres).
// Decisions carried here (coordination/art-room/applied/garden.md):
//   062-068 Stillgrove atrium: glass-roofed High Orchard (A4) with stone shelving, focused downlights, light shafts.
//   001-061 Mudberry Garden Club tactile letter playground on the Attic plaza beside A4, next to the Ravine Club trail wall.
//   Salvaged character elements (Pod Guard, Rootlight, Drifting Terrace, Archways), Glowcurl wall ornament,
//   and a mascot candidate at the Star Post (Studio 032 character; renamed Scarfling because Sunpogo is now reserved for the drink).
// Planting layers follow guide §5 (landform, canopy, middle, ground, edge, hero, air), the lighting §12 (base, path, feature,
// accent, landmark) and the reveals §2 (squeeze at the west threshold, then the atrium opens under the glass).
import * as T from 'three'
import {V,ctx,cos,sin,tau} from './model.mjs'
import {daypack} from './art-outdoor.mjs'

const FY=12.08                       // Attic floor finish
const rnd=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)}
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

// One batch for all folded leaf blades and copper shell panels. The keel of each
// blade rises above the margins so the underside reads clearly from the aisle.
function orchard(){
 const {beam,put,box}=ctx,positions=[],colors=[]
 function face(a,b,c,tint){
   const col=new T.Color(tint)
   for(const [x,y,z] of [a,b,c]){
     positions.push(x,y,-z)
     colors.push(col.r,col.g,col.b)
   }
 }
 const greens=[['#184936','#28624b'],['#276751','#41845b'],['#458746','#80b650'],['#18423f','#2a645d']]
 function leaf(x,y,z,a,L,drop,tone){
   const point=(u,v,h)=>[x+L*(u*cos(a)-v*sin(a)),y+h*L-u*drop,z+L*(u*sin(a)+v*cos(a))]
   const root=point(0,0,0),mid=point(.43,0,.24),tip=point(1,0,-.04)
   for(const side of [-1,1]){
     const p=point(.34,.25*side,.09),q=point(.68,.19*side,.045)
     const [dark,light]=greens[tone]
     face(root,p,mid,dark)
     face(mid,p,q,side>0?dark:light)
     face(mid,q,tip,side>0?light:dark)
   }
 }
 for(let j=0;j<4;j++)for(const side of [-1,1]){
   const z=37.6+2.7*j,x=30+side*2.69
   for(let n=0;n<3;n++){
     const u=x+side*(n-1)*.71,h=17.62-n*.36,v=z+.42*(n-1)
     beam([x,17.32,z],[u,h,v],.074,DKGREEN)
     for(let k=0;k<7;k++){
       const m=100*j+10*n+k+side
       leaf(u,h,v,k*tau/7+j*.71+n,1.13+rnd(m)*.82,.31+.86*rnd(m+32),[0,1,3,2,1,0,3][(k+j+n)%7])
     }
   }
 }
 // Three split panels, opening toward the north aisle. The darker lower
 // facets fold back into the husk, framing the illuminated kernel.
 for(const [x,y,z,s,angle] of [
   [33.83,15.98,45.95,.78,0],[32.28,16.14,44.65,.43,.12],
   [28.22,16.05,45.18,.55,-.53],[32.53,15.97,42.27,.54,.06],
   [28.52,15.8,42.43,.46,-.42],[31.83,15.72,39.7,.43,-.1],
   [28.7,16.12,39.5,.55,-.6],[30.31,15.41,37.8,.39,-.32]
 ]){
   const stem=[x,y+s,z],join=[x+.16,y+s+.29,z-.12]
   beam(stem,join,.043,'#a75827')
   beam(join,[x>30?32.68:27.52,17.39,z-.14],.049,'#965229')
   put('stone',x,y-.14*s,z,.55*s,.88*s,.54*s,'#ffb327',0,angle)
   put('stone',x,y-.12*s,z,.49*s,.78*s,.48*s,'#ffce43',0,angle+.38,0,true)
   for(let k=0;k<3;k++){
     const a=angle+tau*k/3
     const point=(r,h,t)=>[x+s*r*cos(a+t),y+s*h,z+s*r*sin(a+t)]
     const spine=point(.85,.46,0),tip=point(1.14,-.6,0),fold=point(.75,-.28,0),base=point(.22,-1.12,0)
     for(const side of [-1,1]){
       const edge=point(.62,.45,.8*side),lip=point(.81,.14,.72*side)
       face(stem,spine,edge,side>0?'#ff9554':'#df632d')
       face(edge,spine,lip,'#f4793a')
       face(spine,lip,tip,side>0?'#d35128':'#ff8740')
       face(tip,lip,fold,'#913e20')
       face(fold,lip,base,side>0?'#ba4921':'#83331c')
     }
   }
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geometry.computeVertexNormals()
 add('garden2',new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true,roughness:.9})))

 // Fit lids and lift handles around the three existing garden kit cartons.
 const top=FY+1,x=30.453
 for(const z of [47.738,48.158,48.578]){
   box(x,top+.348,z,.307,.106,.405,'#efa532')
   box(x,top+.285,z,.31,.031,.407,'#55312a')
   box(x,top+.282,z+.21,.078,.103,.022,'#ffe1a0')
   put('stone',x,top+.277,z+.226,.018,.018,.012,'#815036')
   for(const dir of [-1,1]){
     box(x+dir*.083,top+.435,z,.032,.08,.047,'#653529')
     box(x+dir*.155,top+.286,z,.018,.098,.061,BRASS)
   }
   box(x,top+.47,z,.193,.03,.047,'#57362d')
 }
 function sprout(u,h,v,r,color,beads){
   const p=(dx,dy)=>[u+dx*r,h+dy*r,v+dx*r*.38]
   beam(p(0,0),p(0,.82),r*.125,color)
   for(const d of [-1,0,1]){
     const end=p(.43*d,d?.74:1)
     beam(p(0,.32),p(.21*d,.65),r*.12,color)
     beam(p(.21*d,.65),end,r*.12,color)
     put('round',...end,r*.16,r*.16,r*.16,beads?BEAD[d+1]:color)
   }
 }
 box(30.9,top+.017,48.655,.5,.034,.349,'#bb7862')
 for(const dir of [-1,1]){
   box(30.9+dir*.24,top+.04,48.655,.024,.074,.356,'#ffdbac')
   box(30.9,top+.04,48.655+dir*.166,.49,.074,.023,'#efb780')
   sprout(30.9+dir*.105,top+.032,48.65,.142,dir>0?'#ed7343':'#9ead48',false)
 }
 // A narrow display ledge in front of the stone courses.
 for(const z of [40.13,42.17,46.61]){
   box(34.46,FY+2.22,z,.48,.073,1.68,'#ecbd86')
   for(let j=0;j<3;j++){
     const v=z+(j-1)*.48
     box(34.45,FY+2.35,v,.31,.19,.39,'#c66437')
     box(34.45,FY+2.439,v,.34,.052,.418,'#ef8748')
     if(j===1)scrollPlant(34.45,FY+2.45,v,.45,'#c2dc46','#8eb934',false,1.4)
     else sprout(34.45,FY+2.45,v,.38,j?'#edb432':'#6abac9',true)
   }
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
 // rising and dipping like the rim in the reference, with a rolled cap stone. Stone courses alternate in tone.
 for(let k=0;k<22;k++){
   const z=37.6+k*.55,hgt=3.35+.38*sin(k*.45)+(k>15?-.2:0)
   for(let c=0;c<5;c++){
     const y0=c*.74,top=Math.min(.74,hgt-y0);if(top<=.05)break
     blk(35.33,Y+y0,z+(c%2)*.28,.34,top,.56,STONE[(k+c)%4])
   }
   put('round',35.2,Y+hgt+.04,z+.27,.28,.12,.34,STONE[0])
 }
 // Stone shelving: two bays flank the Ravine Club panel. Pale ledges stand proud of the wall and hold boxed stock
 // (green cartons with orange facets, the reference packaging) under the downlights.
 for(const [z0,z1] of [[37.9,40.7],[46.4,49.3]])for(const [t,yy] of [[0,2.3],[1,2.95]]){
   blk(34.85,Y+yy,(z0+z1)/2,.55,.1,z1-z0,STONE[1+t])
   for(let z=z0+.25;z<z1-.1;z+=.42){
     const j=Math.floor(z*3)
     blk(34.85,Y+yy+.1,z,.3,.26+.08*rnd(j),.3,j%3?LEAF:DKGREEN)
     put('tri',34.7,Y+yy+.24,z,.14,.12,.3,COPPER,0,0,0)
   }
 }
 // Ravine Club panel: stepped sandstone layers (burnt orange), a cobalt river falling down the wall into the pack run, pierced spires.
 for(let j=0;j<4;j++){
   const z0=41.0+rnd(j+3)*.5,z1=46.0-rnd(j+9)*.5
   blk(34.86-j*.01,Y+2.25+j*.33,(z0+z1)/2,.3,.36,z1-z0,['#c0561f','#d9702a','#e88a3c','#c25a22'][j])
 }
 sign('Ravine Club',34.69,Y+2.95,43.5,3.2,.5,'#7a3716',-Math.PI/2,'#ffd9a0')
 tube([[34.66,Y+3.5,44.9],[34.66,Y+3.1,44.4],[34.66,Y+2.65,44.9],[34.66,Y+2.2,44.2],[34.62,Y+2.12,43.6]],.045,'#2f7bff',false,true)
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
   }
   beam([x,Y+h,z-.78],[x,Y+h,z+.78],.035,'#592c28')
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
   put('stone',bx,Y+.55,bz,2.5,1.2,1.5,STONE[0],0,.3,0)
   put('stone',bx+.9,Y+.3,bz+.8,.9,.6,.8,STONE[1],0,.9,0);put('stone',bx-1.0,Y+.28,bz-.5,.8,.55,.7,STONE[2])
   sign('Stem & Soil',bx-.58,Y+.78,bz-.72,2.0,.52,'#e6d8bb',-Math.PI/4,'#2a1d18')
   box(bx-.56,Y+.36,bz-.73,1.7,.34,.05,'#b4562a');box(bx-.56,Y+.36,bz-.77,1.78,.4,.04,BRASS)
   for(let r=0;r<7;r++){const a=-2.3+r*.34;tube([[bx-.56+cos(a)*.06,Y+.4,bz-.76],[bx-.56+cos(a)*.3,Y+.3,bz-.78],[bx-.56+cos(a)*.6,Y+.22,bz-.77+sin(a)*.04]],.012,'#f2b36a',false,true)}
   const stem=[[bx+.1,Y+1.15,bz+.1],[bx+.3,Y+2.0,bz+.0],[bx+.1,Y+3.0,bz-.2],[bx-.3,Y+3.7,bz-.5]]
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
     // Copper husks split to expose the same amber seed as the camp lantern.
     put('stone',x,y-s*.25,z,s*.63,s*1.14,s*.63,'#ffbd58',0,i,0,true)
     put('flute',x,y+s*.76,z,s*.63,s*.57,s*.63,'#8e4a28',0,i)
     for(let k=0;k<4;k++){
       const a=i+k*tau/4,dx=cos(a),dz=sin(a)
       put('stone',x+dx*s*.67,y,z+dz*s*.67,s*.32,s*.94,s*.53,COPPER,0,a,.27)
       put('seed',x+dx*s*.87,y-s*.76,z+dz*s*.87,.045,.078,.045,AMBER,0,0,0,true)
     }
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
   const px=31.7,pz=50.5
   blk(px,Y,pz,1.6,.5,1.0,STONE[2]);box(px,Y+.52,pz,1.64,.05,1.04,BRASS)
   put('round',px-.35,Y+1.0,pz,.5,.45,.45,'#a86a2f');put('seed',px-.35,Y+1.0,pz-.32,.26,.26,.1,'#f4c542');put('seed',px-.35,Y+1.0,pz-.4,.12,.12,.06,'#241a1a')
   put('tri',px-.5,Y+1.5,pz,.9,.75,.12,'#c92a3d',0,0,-.25)
   for(const [dx,h] of [[.15,.3],[.45,.3],[.75,.3]])put('flute',px+dx,Y+.52+h/2,pz-.15,.14,h,.14,'#b5603a')
   tube([[px-.05,Y+.85,pz],[px+.15,Y+1.0,pz-.1],[px+.3,Y+1.15,pz-.2]],.03,BRASS,false,true);put('seed',px+.35,Y+1.2,pz-.22,.09,.09,.09,'#a02d5a')
 }
 // Rootlight (056): a tall leaf-shaped glass case, soil line, glowing magenta flower above and amber roots below.
 {
   const rx=34.0,rz=50.5
   blk(rx,Y,rz,1.1,.6,.8,STONE[1]);box(rx,Y+.62,rz,1.14,.05,.84,BRASS);put('post',rx,Y+.69,rz,.22,.12,.22,BRASS)
   put('round',rx,Y+1.9,rz,.62,1.2,.38,'#2f6c4f');put('round',rx,Y+1.9,rz-.12,.5,1.08,.3,'#101a1a')
   put('seed',rx,Y+1.35,rz-.2,.34,.3,.1,'#4a3020');put('seed',rx,Y+2.3,rz-.2,.32,.3,.08,'#e23c9a',0,0,0,true)
   for(let k=0;k<5;k++)beam([rx,Y+1.35,rz-.22],[rx+(k-2)*.14,Y+.95,rz-.22],.012,AMBER,true)
 }
 // --- Middle layer (§5 layer 3): mossy boulders and leaf shrubs that edge the north bay and hold the walk's line.
 for(const [x,z,s] of [[26.6,49.8,.7],[26.4,47.8,.5],[30.2,51.4,.5],[35.2,51.2,.6]]){
   put('stone',x,Y+s*.4,z,s*1.3,s*.8,s,STONE[3]);put('round',x,Y+s*.7,z,s*1.1,s*.35,s*.9,MOSS[0])
 }
 // Ground cover (layer 4): moss runs along the stone wall's base and the east aisle.
 for(let k=0;k<16;k++)put('round',33.75+rnd(k)*.5,Y+.03,38.2+k*.7,.22+.14*rnd(k+2),.05,.2,MOSS[k%3])
 // Brass floor inlay (§12 path layer, §2 reveal): a thin curved line leads from the threshold, round the island, to the north bay.
 tube([[26.1,Y+.03,40.8],[27.5,Y+.03,42.2],[29.0,Y+.03,41.6],[30.6,Y+.03,40.7],[32.4,Y+.03,41.8],[33.0,Y+.03,44.8],[32.7,Y+.03,48.2],[31.6,Y+.03,49.7]],.025,BRASS,false,true)
 // Brass-green hanging planter loops (canopy) tied to the lantern edge, plus the right-hand arrangement's potted looped plants on the wall ledges.
 scrollPlant(34.85,Y+3.05,39.9,.5,LEAF2,LEAF,true,2.4);scrollPlant(34.85,Y+3.05,47.8,.5,LEAF2,LEAF,true,.6)
 // Air layer (§5 layer 7): pollen-like motes drifting in the shafts.
 for(let k=0;k<26;k++)put('seed',26.5+rnd(k+50)*8,Y+1.2+rnd(k+80)*5.2,37.5+rnd(k+30)*13,.035,.035,.035,'#fff2b8',0,0,0,true)

 // =====================================================================================
 // 2. MUDBERRY GARDEN CLUB  (Studio 061, tactile climb-through play)  x 14.4–23.8, z 40.4–47.2 on the Attic plaza,
 //    directly west of A4 and its Ravine Club trail wall; a 2 m walk stays clear at x 23.8–25.9 into the atrium threshold.
 // =====================================================================================
 const X0=14.4,X1=23.8,Z0=40.4,Z1=47.2
 // Landform: a gently raised mud bed (two plates) with a mud-brick rim; bricks colour-cycle in the reference sandstone tones.
 pad([X0,Z0,X1-X0,Z1-Z0],Y,.07,'#5b4a32');pad([X0+.3,Z0+.3,X1-X0-.6,Z1-Z0-.6],Y+.07,.05,'#6d5a3b')
 for(let k=0;k<4;k++)for(let m=0;m<4;m++){
   const x=X0+.5+rnd(k*9+m)*(X1-X0-1),z=Z0+.5+rnd(k*5+m+7)*(Z1-Z0-1)
   put('round',x,Y+.14,z,.7+.4*rnd(k+m),.05,.55,MOSS[(k+m)%3])
 }
 const rim=(x,z,i,ry=0)=>put('box',x,Y+.22,z,.56,.44,.5,BRICK[i%5],0,ry+.03*rnd(i),0)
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
   blk(cx,Y,LZ,LW+.25,.45,.8,BRICK[(i*2)%5])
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
   for(let k=0;k<44;k++){const a=rnd(k)*tau,r=Math.sqrt(rnd(k+60))*1.1;put('seed',bx+cos(a)*r,Y+.3+rnd(k+90)*.12,bz+sin(a)*r,.13,.13,.13,CLAY[k%8])}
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
   const x=15.2+i*1.15,z=41.4+2.8*rnd(i+11),y=17.6+rnd(i+3)*.75,s=.26+.1*rnd(i+8)
   beam([x,19.70,z],[x,y+s,z],.012,'#5a4a2a');put('seed',x,y,z,s,s*1.1,s,CLAY[(i+3)%8])
   for(let k=0;k<3;k++)put('seed',x+cos(k*2.1)*s*.8,y+s*.4,z+sin(k*2.1)*s*.8,.07,.07,.07,BEAD[(i+k)%5])
 }
 // Air: pollen beads. Night: a warm base pool for the yard and a feature light on the letters.
 for(let k=0;k<18;k++)put('seed',14.6+rnd(k+130)*9,Y+.9+rnd(k+150)*3.5,40.6+rnd(k+170)*6.4,.04,.04,.04,BEAD[k%5],0,0,0,true)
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
   sign('Scarfling · candidate',...pl,1.6,.3,'#2b2160',Math.atan2(fx,-fz),'#ffe9a8')
 }
}
