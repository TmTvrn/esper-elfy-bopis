// What the shift adds to the park: the line on the floor, the marker, your cart, and the things that come and go.
import * as T from 'three'
import {smooth} from './sim/routes.mjs'
import {TOTES,SKIN} from './work-tools.mjs'
import {drop} from './order-packs.mjs'
import {geometry,solid,lit,glass} from '../core/prop-kit.mjs'
import {SPECIES,TINTS,STRIDE,walkerMaterial} from '../people/travellers.mjs'
import {wireLight} from '../render/light.mjs'
const V=(x,y,z)=>new T.Vector3(x,y,-z)
const INK='#142039',CREAM='#fff8e8',GOLD='#ffda85',MINT='#a2f8e5',CORAL='#ff9f7a'
const mat=(color,o)=>new T.MeshStandardMaterial({color,roughness:.62,metalness:.05,...o})
const flat=(color,o)=>new T.MeshBasicMaterial({color,fog:false,toneMapped:false,...o})
// Paint for the floor. Park floors carry tiles and rugs up to a hand high, so depth is taken a little nearer the eye:
// the line lies on top of any of them, and walls still hide it.
const onFloor=(color,o)=>{const m=flat(color,{side:T.DoubleSide,...o});m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvec4 lifted=projectionMatrix*vec4(mvPosition.xyz*.92,1.);gl_Position.z=lifted.z/lifted.w*gl_Position.w;')};return m}
const onTop=(color,o)=>flat(color,{transparent:true,depthTest:false,depthWrite:false,...o})
function plate(text,w,h,{bg=CREAM,fg=INK,px=512,size=.62}={}){
 const c=document.createElement('canvas');c.width=px;c.height=Math.round(px*h/w);const x=c.getContext('2d')
 x.fillStyle=bg;x.fillRect(0,0,c.width,c.height);x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle'
 const words=String(text).split(' '),lines=[];let f=c.height*size
 const fit=n=>{lines.length=0;const per=Math.ceil(words.length/n);for(let i=0;i<words.length;i+=per)lines.push(words.slice(i,i+per).join(' '))}
 fit(c.height/c.width>.45&&words.length>1?Math.min(3,words.length):1);f=Math.min(f,c.height*.86/lines.length)
 x.font=`800 ${f}px system-ui`;const widest=Math.max(...lines.map(l=>x.measureText(l).width));if(widest>c.width*.9)f*=c.width*.9/widest
 x.font=`800 ${f}px system-ui`;lines.forEach((l,i)=>x.fillText(l,c.width/2,c.height/2+(i-(lines.length-1)/2)*f*1.12))
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
 return new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,toneMapped:false}))
}
const KIT={solid,glow:lit,glass}
/** A model from the park's kit, ready to move about. Its shape and paint are shared, so nothing here frees them. */
function piece(name){
 const g=new T.Group(),geo=geometry(name);for(const k of ['solid','glow','glass'])if(geo[k]){const m=new T.Mesh(geo[k],KIT[k]);m.userData.shared=true;g.add(m)}
 g.name=name;return g
}
/** One of the park's own travellers. walk(seconds, meters a second) moves the legs; pose names are the crowd's. */
const LEGS=['stand','carry','look']
function person(seed,pose='stand',crew){
 const g=new T.Group(),sp=SPECIES[seed%SPECIES.length].key,tint=new T.Color(crew?'#ffffff':TINTS[(seed*5+3)%TINTS.length])
 g.pose=p=>{
   if(g.now===p)return g;g.now=p;for(const m of [...g.children])if(m.userData.body){g.remove(m);m.dispose()}
   const name=crew?`crew_${crew}_${p}`:`guest_${sp}_adult_${p}`,geo=geometry(name),legs=LEGS.includes(p)
   for(const k of ['solid','glow','glass'])if(geo[k]){
     let q=geo[k],mt=KIT[k];if(k==='solid'&&legs){q=q.clone();g.gait=new T.InstancedBufferAttribute(new Float32Array(3),3);q.setAttribute('aGait',g.gait);mt=walkerMaterial}
     const m=new T.InstancedMesh(q,mt,1);m.setMatrixAt(0,new T.Matrix4());m.setColorAt(0,tint);m.userData.shared=true;m.userData.body=true;m.frustumCulled=false;g.add(m)
   }
   g.stride=STRIDE[name]||.6;return g
 }
 g.walk=(d,amount)=>{if(g.gait){g.gait.setXYZ(0,d/(2*g.stride)%1,amount,0);g.gait.needsUpdate=true}}
 return g.pose(pose)
}
const halo=()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),q=x.createRadialGradient(64,64,6,64,64,62);q.addColorStop(0,'rgba(255,224,150,.85)');q.addColorStop(.5,'rgba(255,206,110,.32)');q.addColorStop(1,'rgba(255,206,110,0)');x.fillStyle=q;x.fillRect(0,0,128,128);return new T.CanvasTexture(c)}
const ease=t=>t<0?0:t>1?1:t*t*(3-2*t)
const box=(w,h,d,m,x=0,y=0,z=0)=>{const q=new T.Mesh(new T.BoxGeometry(w,h,d),m);q.position.set(x,y,z);return q}
export class Stage{
 constructor(scene,cam,world,still,goods,cars){
   this.goods=goods;this.models=cars;this.kept=new Map();this.shown=new Map();this.scene=scene;this.cam=cam;this.world=world;this.still=still
   const r=this.root=new T.Group();r.name='shift';scene.add(r)
   this.hadParent=cam.parent;if(!cam.parent)scene.add(cam)
   // Way: dark ribbon with bright arrows, so it reads on any floor and without colour.
   this.ribbon=new T.Mesh(new T.BufferGeometry(),onFloor('#17c4ae',{transparent:true,opacity:.46,depthWrite:false}))
   const s=new T.Shape();s.moveTo(0,.2);s.lineTo(.17,-.06);s.lineTo(.17,-.2);s.lineTo(0,.04);s.lineTo(-.17,-.2);s.lineTo(-.17,-.06);s.closePath()
   const g=new T.ShapeGeometry(s);g.rotateX(-Math.PI/2) // points north, which is -z on screen
   this.arrows=new T.InstancedMesh(g,onFloor(CREAM,{transparent:true,depthWrite:false}),64)
   this.ribbon.renderOrder=2;this.arrows.renderOrder=3;this.ribbon.frustumCulled=this.arrows.frustumCulled=false
   // Marker: a ring where to stand, a pin over the thing, a frame on a shelf face.
   this.ring=new T.Mesh(new T.RingGeometry(.42,.56,40).rotateX(-Math.PI/2),onFloor(GOLD,{transparent:true,depthWrite:false}))
   this.pin=new T.Group();const cone=new T.Mesh(new T.ConeGeometry(.17,.34,4).rotateX(Math.PI),onTop(GOLD)),edge=new T.Mesh(new T.ConeGeometry(.225,.45,4).rotateX(Math.PI),onTop(INK));this.pin.add(edge,cone);edge.renderOrder=20;cone.renderOrder=21
   this.rim=new T.Group();for(let i=0;i<4;i++){const b=box(1,1,1,onTop(GOLD));b.renderOrder=22;this.rim.add(b)}
   // The product to take: its own model, lifted a finger's width towards the eye, with a gold edge and a soft glow behind.
   this.unit=new T.Group();this.edge=new T.MeshBasicMaterial({color:GOLD,side:T.BackSide,toneMapped:false,fog:false,transparent:true,opacity:1})
   this.glow=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:halo(),transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,fog:false}))
   this.beam=new T.Mesh(new T.RingGeometry(.86,1,48),onTop(MINT,{side:T.DoubleSide}));this.beam.visible=false;this.beam.renderOrder=24
   r.add(this.ribbon,this.arrows,this.ring,this.pin,this.rim,this.unit,this.glow,this.beam)
   this.cart=this.makeCart();r.add(this.cart)
   this.hold=new T.Group();cam.add(this.hold);this.things=new Map();this.flying=[];this.hands();this.table=new T.Group();r.add(this.table)
   for(const w of world.of('power'))if(!w.drawn){const q=piece('land_switch');q.position.copy(V(w.stand[0]+(w.x-w.stand[0])*.62,world.levels[w.l],w.stand[1]+(w.z-w.stand[1])*.62));q.rotation.y=Math.atan2(w.nx,-w.nz);q.level=w.l;q.key=w.key;r.add(q);(this.switches??=[]).push(q)}
   this.ledges=world.of('stage').filter(S=>!S.top).map(S=>{const q=piece('stage_shelf');q.position.copy(V(S.x+S.nx*.15,world.levels[S.l]+.92,S.z+S.nz*.15));q.rotation.y=Math.atan2(S.nx,-S.nz);q.level=S.l;r.add(q);return q})
   this.boards=this.board()
   this.bins=world.of('bin').map(b=>b.drawn||b.plan?null:this.bin(b));wireLight(r);wireLight(this.hold)
 }
 makeCart(){
   const g=piece('cart_pick');this.totes=TOTES.map((c,i)=>{
     const t=piece('tote_pick_'+i),n=plate(i+1,.125,.1,{size:.95,px:160,bg:CREAM});n.position.set(0,.335,.177);t.add(n)
     t.position.set(i%2?.14:-.14,.648,i<2?.19:-.19);t.items=[];t.units=[];g.add(t);return t})
   this.grips=[-.18,.18].map(x=>{const h=piece('hand_bar');h.position.set(x,1.0,.47);g.add(h);return h});return g
 }
 /** Two hands in view: the scanner on the right, whatever is carried on the left or between both. */
 hands(){
   const H=this.hold;this.gun=piece('hand_scan');this.palm=piece('hand_hold');this.left=piece('hand_side');this.right=piece('hand_side');this.right.scale.x=-1;this.load=new T.Group()
   H.add(this.gun,this.palm,this.left,this.right,this.load);this.bob=0
 }
 bin(b){
   const g=new T.Group(),m=mat('#2f8f86'),q=new T.Mesh(new T.CylinderGeometry(.27,.23,.92,20,1,true),mat('#2f8f86',{side:T.DoubleSide}));q.position.y=.46;g.add(q)
   const rim=new T.Mesh(new T.TorusGeometry(.275,.03,8,24).rotateX(Math.PI/2),mat(CREAM));rim.position.y=.92;g.add(rim)
   const heap=new T.Mesh(new T.SphereGeometry(.25,14,8,0,6.29,0,1.57),mat('#e8dcc4',{roughness:.95,flatShading:true}));g.add(heap);g.heap=heap
   const sign=plate('Trash',.3,.12,{bg:INK,fg:CREAM});sign.position.set(0,.62,.262);g.add(sign)
   g.position.copy(V(b.x,this.world.levels[b.l],b.z));this.root.add(g);return g
 }
 /** A few words over someone's head. */
 speak(who,text){
   if(who.said===text)return;who.said=text;if(who.words){who.remove(who.words);who.words.geometry.dispose();who.words.material.map.dispose();who.words.material.dispose();who.words=null}
   if(!text)return;const w=who.words=plate(text,Math.min(1.7,.32+text.length*.062),.24,{bg:CREAM,fg:INK});w.position.y=2.12;who.add(w)
 }
 /** The order board between the packing benches: to pick, on the shelves, and who is here. */
 board(){
   const L=this.world.of('bench'),b=L[0];if(!b)return []
   // One over the far edge of each bench, at reading height, so it is in view while the hands are packing.
   const face=[-1.22,0,1.22].map(()=>{const c=document.createElement('canvas');c.width=530;c.height=370;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return {c,t}})
   return L.map(b=>{
     const nx=b.stand[0]-b.x,nz=b.stand[1]-b.z,k=Math.hypot(nx,nz)||1,g=piece('orderboard')
     face.forEach(({t},i)=>{const f=new T.Mesh(new T.PlaneGeometry(1.06,.74),new T.MeshBasicMaterial({map:t,toneMapped:false}));f.position.set((i-1)*1.22,2.95,.128);g.add(f)})
     g.panels=face;g.scale.setScalar(.92);g.position.copy(V(b.stand[0]-nx/k*2.75,this.world.levels[b.l]-.1,b.stand[1]-nz/k*2.75));g.rotation.y=Math.atan2(nx,-nz);g.level=b.l;this.root.add(g);return g})
 }
 /** The clock-in machine says the time and what to do. */
 machine(p){
   if(!p)return;const c=document.createElement('canvas');c.width=512;c.height=336;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8
   const g=new T.Group(),f=new T.Mesh(new T.PlaneGeometry(.3,.197),new T.MeshBasicMaterial({map:t,toneMapped:false}));f.position.set(-.06,1.45,.075);g.add(f)
   g.position.copy(V(p[2],this.world.levels[p[1]]+.08+(p[5]||0),p[3]));g.rotation.y=p[4]||0;this.root.add(g);this.dial={c,t}
 }
 writeClock(s){
   if(!this.dial)return;const said=!s.clocked?'Clock in':s.t<20?s.t<.6?'You are in':s.want().text:s.closing?'Good night':'On shift',top=!s.clocked?'Good morning, crew 27':s.t<20?'Have a good one':'Crew 27',time=s.options.mode==='practice'?'5:30':s.clock(),text=time+said+top;if(text===this.dial.text)return;this.dial.text=text
   const {c,t}=this.dial,x=c.getContext('2d');x.fillStyle='#0d2c3a';x.fillRect(0,0,512,336);x.textAlign='center';x.textBaseline='middle';x.fillStyle=MINT;x.font='700 40px system-ui';x.fillText(top,256,40,480);x.fillStyle=CREAM;x.font=`800 ${time.length>5?72:128}px system-ui`;x.fillText(time,256,134,480)
   x.fillStyle=s.clocked?MINT:GOLD;x.fillRect(24,214,464,94);x.fillStyle=INK;x.font='800 60px system-ui';x.fillText(said,256,263,440);t.needsUpdate=true
 }
 writeBoard(s){
   this.writeClock(s)
   if(!this.boards.length)return
   const live=s.orders.filter(o=>!['done','missed','returned'].includes(o.state)).sort((a,b)=>a.due-b.due),due=o=>o.due<Infinity?s.clock(o.due):''
   const cols=[['To pick',MINT,live.filter(o=>!o.bay&&o.state!=='staged').map(o=>[o.guest,due(o)])],['On the shelf',GOLD,live.filter(o=>!o.bay&&o.state==='staged').map(o=>[o.guest,o.code])],['Here now',CORAL,live.filter(o=>o.bay).map(o=>[o.guest,o.counter?'Counter':'Bay '+o.bay.tag])]]
   const text=JSON.stringify(cols);if(text===this.boardText)return;this.boardText=text
   for(const g of this.boards.slice(0,1))g.panels.forEach(({c,t},i)=>{
     const x=c.getContext('2d'),[head,ink,rows]=cols[i];x.fillStyle='#101a30';x.fillRect(0,0,530,370);x.textBaseline='middle';x.textAlign='left';x.fillStyle=ink;x.font='800 50px system-ui';x.fillText(head,24,46)
     rows.slice(0,3).forEach(([a,b],j)=>{const y=138+j*88;x.fillStyle=j%2?'#1b2947':'#22335a';x.fillRect(12,y-39,506,78);x.fillStyle=CREAM;x.textAlign='left';x.font='800 48px system-ui';x.fillText(a,28,y,250);x.textAlign='right';x.font='700 44px system-ui';x.fillStyle=ink;x.fillText(b,502,y,225)});t.needsUpdate=true
   })
 }
 /** A guest's own vehicle, cut from the fleet in the guest lot, or a hover pod if the lot is empty. */
 vehicle(i){
   const g=new T.Group(),src=this.models[i%Math.max(1,this.models.length)]
   if(src)for(const q of src.parts){const m=new T.Mesh(q.geometry,q.material);m.userData.shared=true;g.add(m)}
   else{const hull=new T.Mesh(new T.SphereGeometry(1,28,16),mat(TOTES[i%4],{roughness:.3}));hull.scale.set(.98,.55,1.75);hull.position.y=.72;g.add(hull)}
   return g
 }
 spill(){
   const g=new T.Group(),s=new T.Shape(),n=28;for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,r=.62+.14*Math.sin(a*3+1)+.09*Math.sin(a*5);s[i?'lineTo':'moveTo'](r*Math.cos(a),r*Math.sin(a)*.8)}
   const p=new T.Mesh(new T.ShapeGeometry(s).rotateX(-Math.PI/2),mat('#7bd6e0',{roughness:.05,metalness:.1,polygonOffset:true,polygonOffsetFactor:-5,polygonOffsetUnits:-5}));p.position.y=.02;g.add(p)
   const c=new T.Mesh(new T.ConeGeometry(.17,.55,18),mat(CORAL));c.position.set(.75,.3,-.35);const b=new T.Mesh(new T.CylinderGeometry(.115,.135,.09,18),mat(CREAM));b.position.set(.75,.3,-.35);g.add(c,b);return g
 }
 cartons(k){
   const g=new T.Group();g.boxes=k.cartons.map((c,i)=>{const b=new T.Group(),m=mat('#cfa06a',{roughness:.9});b.add(box(.52,.4,.42,m,0,.2,0),box(.09,.004,.424,mat('#f3dfb0'),0,.402,0),box(.09,.11,.004,mat('#f3dfb0'),0,.345,.212));
     if(c.damaged){b.children[0].rotation.z=.06;b.add(box(.2,.17,.2,mat('#6b4d2f'),.2,.11,.16))}
     const n=plate(this.world.addresses.find(a=>a.key===c.key).name,.24,.13);n.position.set(-.1,.17,.213);b.add(n);b.position.set((i%2-.5)*.6,Math.floor(i/2)*.42,0);g.add(b);return b});return g
 }
 put(key,make){let q=this.things.get(key);if(!q){q=make();this.root.add(q);this.things.set(key,q)}q.seen=true;return q}
 /** shift state in, picture out. `eye` is the drawn position. */
 frame(s,g,eye,now){
   const lv=this.world.levels,t=now/1000,move=this.still?0:1
   // --- the way
   const show=!s.choice&&!s.busy&&!s.ride&&g.path?.length>1
   this.ribbon.visible=this.arrows.visible=!!show
   if(show){
     if(this.path!==g.path){this.path=g.path;this.way=g.path[0].length>2?g.path:smooth(this.world.nav[s.me.l],g.path);this.lay(s.me)}
     const L=this.length,gap=.95,n=Math.min(64,Math.floor((L-.7)/gap)),o=((t*1.1*move)%1)*gap,d=this.dummy??=new T.Object3D()
     let k=0;for(let i=0;i<n;i++){const p=this.along(.7+i*gap+o);if(!p)break;d.position.copy(V(p[0],p[2]+.045,p[1]));d.rotation.set(0,-p[3],0);const e=Math.min(1,(.7+i*gap+o)/1.6);d.scale.setScalar(.6+.4*e);d.updateMatrix();this.arrows.setMatrixAt(k++,d.matrix)}
     this.arrows.count=k;this.arrows.instanceMatrix.needsUpdate=true
   }
   // --- the marker
   const a=g.at,here=a&&a.l===s.me.l&&!s.ride,lift=!here&&g.link?.stops[s.me.l]&&!s.me.ramp?g.link.stops[s.me.l]:null,at=here?a.stand:lift
   this.ring.visible=this.pin.visible=!!at&&!s.choice&&!s.busy;this.rim.visible=!!(here&&g.line&&(a.nx||a.nz)&&!a.loose)
   if(at){
     const y=lv[s.me.l];this.ring.position.copy(V(at[0],y+.05,at[1]));this.ring.scale.setScalar(1+.08*Math.sin(t*4)*move)
     const x=here?a.x:at[0],z=here?a.z:at[1],top=here?Math.min(2.25,a.y+(a.h||.5)/2+.42):2.1
     this.pin.position.copy(V(x,y+top+.05*Math.sin(t*3)*move,z)).add(here&&(a.nx||a.nz)?V(a.nx*.16,0,a.nz*.16):V(0,0,0));this.pin.rotation.y=t*.9*move
   }
   if(this.rim.visible){
     const w=Math.max(.16,a.w)+.05,h=Math.max(.16,a.h)+.05,[T1,T2,T3,T4]=this.rim.children,e=.022
     T1.scale.set(w+e,e,e);T1.position.set(0,h/2,0);T2.scale.set(w+e,e,e);T2.position.set(0,-h/2,0);T3.scale.set(e,h,e);T3.position.set(w/2,0,0);T4.scale.set(e,h,e);T4.position.set(-w/2,0,0)
     this.rim.position.copy(V(a.x+a.nx*.04,lv[a.l]+a.y,a.z+a.nz*.04));this.rim.rotation.y=Math.atan2(a.nx,-a.nz)
   }
   this.product(s,g,here?a:null,eye,t,move)
   // --- the cart
   const c=s.cart,q=this.cart;q.visible=s.options.mode!=='4471'&&(c.l===s.me.l||c.held);for(const h of this.grips)h.visible=c.held&&!s.hand
   // At a shelf the cart stands beside you, so it never hides the product.
   const side=here&&g.line&&!g.line.label&&Math.hypot(a.stand[0]-s.me.x,a.stand[1]-s.me.z)<1.4?.95:0,since=Math.min(.1,t-(this.cartAt??t));this.cartAt=t
   this.aside=move?(this.aside||0)+(side-(this.aside||0))*(1-Math.exp(-7*since)):side
   if(c.held){const yw=eye.yaw+(s.me.swing||0)+this.aside;q.position.set(eye.x+Math.sin(yw)*.82,eye.y,-(eye.z+Math.cos(yw)*.82));q.rotation.y=-yw}
   else{q.position.copy(V(c.x,lv[c.l],c.z));q.rotation.y=-c.yaw}
   q.scale.setScalar(s.options.eye<1.3?.7:1) // a low cart for a low eye: you look over the handle and into the totes
   q.updateMatrixWorld(true);this.fillTotes(s,t,move)
   this.carry(s,eye,t,move)
   this.bench(s,t,move)
   // --- comings and goings
   for(const q of this.things.values())q.seen=false
   for(const c of s.cars)if(c.state!=='gone'){
     const b=c.bay,o=c.order,out=c.state==='out',gone=out?s.t-c.left:0,since=s.t-c.at,here=s.me.l===b.l
     const who=this.put('guest'+o.no,()=>person(o.no+c.hue));let gx,gz,face,step=0
     if(b.kind==='counter'){ // on foot: up to the far side of the counter, and away with the bag
       const by=b.beside,gate=by?[b.stand[0]+b.nx*6-b.nz*1.2,b.stand[1]+b.nz*6+b.nx*1.2]:[b.x-b.nx*8+b.nz*2,b.z-b.nz*8],at=by?[b.stand[0]-b.nz*1.2,b.stand[1]+b.nx*1.2]:[b.x-b.nx*1.55,b.z-b.nz*1.55],e=out?Math.min(1,Math.max(0,gone-.7)/4):1-Math.min(1,since/4)
       gx=at[0]+(gate[0]-at[0])*e;gz=at[1]+(gate[1]-at[1])*e;const moving=move&&e>0&&e<1,D=Math.hypot(gate[0]-at[0],gate[1]-at[1])
       face=moving?Math.atan2((gate[0]-at[0])*(out?1:-1),-(gate[1]-at[1])*(out?1:-1)):by?Math.atan2(b.stand[0]-at[0],at[1]-b.stand[1]):Math.atan2(b.nx,-b.nz);step=moving?e*D:0;who.visible=here&&(move?e<1:!out)
     }else{
       const dx=b.car[0]-b.stand[0],dz=b.car[1]-b.stand[1],side=Math.abs(dx)>=Math.abs(dz)?[Math.sign(dx),0]:[0,Math.sign(dz)]
       const p=this.put('car'+o.no,()=>this.vehicle(o.no)),e=out?Math.max(0,gone-2.6)/3:Math.max(0,1-since/2.6),off=move?18*Math.min(1,e)**2:0
       p.visible=here&&!(out&&e>=1);p.position.copy(V(b.car[0]+side[0]*off,lv[b.l]+.02*Math.sin(t*2+c.hue)*move,b.car[1]+side[1]*off));p.rotation.y=Math.atan2(-side[0],side[1])
       // The guest gets out and waits on the kerb side.
       gx=b.stand[0]+side[0]*.85-side[1]*1.15;gz=b.stand[1]+side[1]*.85-side[0]*1.15;face=Math.atan2(b.stand[0]-gx,-(b.stand[1]-gz));who.visible=here&&(out?gone<2.6:since>2.4);if(since<3&&!out)who.scale.setScalar(Math.max(.01,ease((since-2.4)/.4)))
     }
     // They see you coming, wave, tap a foot when it takes long, and thank you by what was in the bag.
     const near=Math.hypot(eye.x-gx,eye.z-gz),bag=s.hand?.order===o&&near<8,fed=!step&&!out&&since>70;if(bag&&!who.met)who.met=t
     const hello=who.met!=null&&t-who.met<2.4,item=s.by.get(o.lines.find(l=>l.got)?.key)?.name||'bag',mood=out?(c.left-c.at<=s.options.late?`My ${item}! Thank you`:`At last. My ${item}`):hello?`Hi! ${o.code}?`:fed&&near<9&&!bag?'Is mine nearly here?':''
     who.pose(out?'carry':hello?'wave':fed?'look':'stand');this.speak(who,mood)
     const hop=move&&(out&&gone<1.1?.09*Math.abs(Math.sin(gone*8.6)):hello?.03*Math.abs(Math.sin((t-who.met)*7)):fed?.016*Math.max(0,Math.sin(t*9)):0)
     who.walk(step,step?1:0);who.position.copy(V(gx,lv[b.l]+(hop||0),gz));who.rotation.y=face;if(who.words)who.words.rotation.y=Math.atan2(eye.x-gx,gz-eye.z)-face
   }
   // What is packed waits on its staging shelf with the guest's name on it.
   for(const o of s.orders)if(o.parts)o.parts.forEach((p,i)=>{
     if(p.at!=='shelf')return;const S=s.stage(p.temp),n=this.slots??=new Map(),key='parcel'+o.no+p.temp;if(!n.has(key)){const used=new Set([...n].filter(([k,v])=>v.t===p.temp&&this.things.has(k)).map(([,v])=>v.i));let i=0;while(used.has(i))i++;n.set(key,{t:p.temp,i})}
     const j=n.get(key).i%6,q=this.put(key,()=>this.parcel(p.temp,o)),u=(j%3-1)*.44,nx=S.nx||0,nz=S.nz||0
     q.visible=s.me.l===S.l;q.position.copy(V(S.x+nx*.13-nz*u,lv[S.l]+(S.top||.92)+Math.floor(j/3)*.245,S.z+nz*.13+nx*u));q.rotation.y=Math.atan2(nx,-nz)
   })
   if(s.display){
     const D=s.display,p=this.put('stand',()=>piece('flash_stand'));p.position.copy(V(D.x,lv[D.l],D.z));p.visible=s.me.l===D.l
     for(const a of s.shelves){const taken=a===s.target&&(s.race.phase!=='shelf');const q=this.put(a.key,()=>this.goods.pack(a));q.position.copy(V(a.x,lv[a.l]+1.03,a.z+.1));q.visible=s.me.l===a.l&&!taken&&this.unitKey!==a.key}
     // The guest who wants the last one: twelve seconds from the door to the shelf, then off with it.
     const w=this.put('shopper',()=>person(4)),F=s.shopperFrom,at=[s.target.x+.1,s.target.z-.62],k=Math.min(1,s.race.elapsed/12),won=s.race.shopperWon,b=won?Math.min(1,(s.race.elapsed-12.6)/9):0,e=won&&b>0?1-b:k
     w.pose(won?'carry':'stand');const D2=Math.hypot(at[0]-F[0],at[1]-F[1]),lead=s.race.phase!=='shelf'&&!won;if(lead)w.stop??=e;const f=lead?w.stop:e;w.walk(f*D2,move&&!lead&&f>0&&f<1?1:0)
     w.position.copy(V(F[0]+(at[0]-F[0])*f,lv[D.l],F[1]+(at[1]-F[1])*f));w.rotation.y=f>=1?Math.PI:Math.atan2((at[0]-F[0])*(b>0?-1:1),-(at[1]-F[1])*(b>0?-1:1));w.visible=s.me.l===D.l&&b<1
   }
   // The queue at a till that waits for you.
   for(const k of s.tasks)if(k.state==='open'&&k.type==='chore'&&k.site.word==='scan'&&/till$/i.test(k.site.note||'')){
     const S=k.site,gone=s.toy?.kind==='belt'?Math.floor(s.toy.got/5):0
     for(let i=gone;i<4;i++){const p=this.put('queue'+i,()=>person(i*3+2,i%2?'carry':'stand')),j=i-gone;p.position.copy(V(S.x-S.nx*1.35-S.nz*.85*j,lv[S.l],S.z-S.nz*1.35+S.nx*.85*j));p.rotation.y=j?Math.atan2(S.nz,S.nx):Math.atan2(S.nx,-S.nz);p.visible=s.me.l===S.l}
   }
   // The first face of the day: a crew host beyond the clock-in machine, who waves you in.
   if(!s.race&&(!s.clocked||s.t<60)){
     const S=s.site,h=this.host??=(()=>{const dx=S.x-s.me.x,dz=S.z-s.me.z,k=Math.hypot(dx,dz)||1,a=dx/k,b=dz/k,q=this.world.nav[S.l].stand(S.x+a*.15+b*1.05,S.z+b*.15-a*1.05,.8);return {at:q}})()
     if(h.at){const p=this.put('host',()=>person(5,'wave','host')),near=Math.hypot(eye.x-h.at[0],eye.z-h.at[1]),hi=!s.clocked||s.t<4;p.pose(hi?'wave':'stand');this.speak(p,!s.clocked?'Morning!':s.t<4?'Have a good one':'')
       p.position.copy(V(h.at[0],lv[S.l]+(hi?.02*Math.abs(Math.sin(t*4))*move:0),h.at[1]));p.rotation.y=Math.atan2(eye.x-h.at[0],-(eye.z-h.at[1]));if(p.words)p.words.rotation.y=Math.atan2(eye.x-h.at[0],h.at[1]-eye.z)-p.rotation.y;p.visible=s.me.l===S.l&&near>.7}
   }
   // After closing one cleaner keeps a small pool of light.
   if(s.cleaning){const d=s.cleaning,p=this.put('cleaner',()=>person(3,'mop','cleaner'));p.position.copy(V(d.stand[0],lv[d.l],d.stand[1]));p.rotation.y=.4+.25*Math.sin(t*.5)*move;p.visible=s.me.l===d.l}
   this.watch(s,eye,t,move)
   for(const k of s.tasks)if(k.state==='open'&&(k.type==='spill'||k.type==='guest'||k.type==='delivery')){
     const p=this.put('task'+k.id,()=>k.type==='spill'?this.spill():k.type==='guest'?person(k.id+2,'look'):this.cartons(k)),S=k.site
     p.visible=S.l===s.me.l
     if(k.type==='delivery'){p.position.copy(V(S.x+(S.nx||0)*.05-(S.nz||0)*1.1,lv[S.l],S.z+(S.nz||0)*.3+(S.nx||0)*1.1));p.rotation.y=Math.atan2(S.nx||0,-(S.nz||0));p.boxes.forEach((b,i)=>b.visible=i>=k.step)}
     else{
       // Beside the place to stand, so nobody is stood in.
       const nav=this.world.nav[S.l],o=k.spot??=nav.stand(S.x+1,S.z,1.6,(x,z)=>Math.hypot(x-S.stand[0],z-S.stand[1])>.85)||[S.x+1,S.z]
       p.position.copy(V(k.type==='spill'?S.x:o[0],lv[S.l],k.type==='spill'?S.z:o[1]));if(k.type==='guest')p.rotation.y=Math.atan2(eye.x-o[0],-(eye.z-o[1]))}
   }
   for(const [k,q] of this.things)if(!q.seen){this.root.remove(q);free(q);this.things.delete(k)}
   // The pin keeps about the same size on screen, so it never covers what it points at.
   if(this.pin.visible)this.pin.scale.setScalar(Math.min(1,Math.max(.24,Math.hypot(this.pin.position.x-eye.x,this.pin.position.y-eye.y-1.62,this.pin.position.z+eye.z)/6)))
   for(const q of this.ledges)q.visible=q.level===s.me.l
   for(const q of this.switches||[])q.visible=q.level===s.me.l||s.me.l==='0'&&q.level==='G'
   this.writeBoard(s);for(const g of this.boards)g.visible=g.level===s.me.l
   s.bins.forEach((b,i)=>{const g=this.bins[i];if(!g)return;const f=Math.min(1.25,b.fill);g.visible=b.l===s.me.l;g.heap.position.y=.25+.62*Math.min(1,f);g.heap.scale.y=f>.8?.5+(f-.8)*1.4:.3})
 }
 /** The product to take now, on its own shelf, at its own place. Stock on every other shelf follows the ledger. */
 product(s,g,a,eye,t,move){
   for(const [k,r] of s.ledger.rows){const n=r.front;if(this.shown.get(k)!==n){this.shown.set(k,n);this.goods.stock(k,n,r.shown)}if(this.kept.get(k)!==r.reserve){this.kept.set(k,r.reserve);this.goods.lane(s.by.get(k)?.lane?.cell,r.reserve)}}
   const key=a&&g.line&&(a.label||a.race||s.ledger.shelf(g.line.line.key)>0)?g.line.line.key:'',id=key&&key+(a.label||'')
   if(id!==this.unitId){
     this.unitId=id;this.unitKey=key;for(const m of [...this.unit.children])drop(m)
     if(key){
       const p=this.goods.copy(key),h=this.goods.copy(key),b=new T.Box3().setFromObject(p),c=b.getCenter(new T.Vector3()),z=b.getSize(new T.Vector3());this.unit.size=z
       h.traverse(m=>{if(m.isMesh){m.material=this.edge;if(m.isInstancedMesh)m.instanceColor=null;m.renderOrder=20;this.lift(m)}});p.traverse(m=>{if(m.isMesh){m.renderOrder=21;this.lift(m)}})
       const e=.02+Math.max(z.x,z.y)*.03;h.scale.set((z.x+e)/z.x,(z.y+e)/z.y,(z.z+e)/z.z);h.position.set(c.x-c.x*h.scale.x,c.y-c.y*h.scale.y,c.z-c.z*h.scale.z);this.unit.add(h,p)
     }
   }
   this.unit.visible=this.glow.visible=!!key
   if(key){
     const u=!a.label&&!a.race&&this.goods.next(key),y0=this.world.levels[a.l],z=this.unit.size;this.rim.visible=false
     if(u)this.unit.position.copy(V(u.x,u.y,u.z));else this.unit.position.copy(V(a.x+a.nx*.07,a.race?y0+1.03:y0+a.y-z.y/2,a.z+a.nz*.07+(a.race?.1:0)))
     // Stock control: the first pack of the open bin, at the size it is drawn there.
     const c=a.cell,k=c?c.h/z.y:1;this.unit.scale.setScalar(k);if(c)this.unit.position.copy(V(c.spots[0][0],y0+c.y,c.spots[0][1]))
     this.unit.rotation.y=a.loose?-eye.yaw:u?.turn??Math.atan2(a.nx,-a.nz);this.edge.opacity=.86+.14*Math.sin(t*3.2)*move
     this.glow.position.copy(this.unit.position);this.glow.position.y+=z.y*k/2;this.glow.quaternion.copy(this.cam.quaternion);this.glow.scale.setScalar(c?Math.max(c.w,c.h)*1.7+.08:Math.max(z.x,z.y)*2.1+.2);this.glow.material.opacity=(.42+.1*Math.sin(t*3.2)*move)*(c?.3:1)
     this.near=this.cam.position.distanceTo(this.glow.position);this.mid=this.glow.position.clone();this.glow.material.depthTest=this.near>3 // up close the light shows even past a rail
     this.pin.position.copy(this.unit.position);this.pin.position.y+=z.y*k+(c?.15:.34)+(c?.015:.04)*Math.sin(t*3)*move
   }
   if(this.pulse){const f=(t-this.pulse.t)/(move?.45:.7),b=this.beam;b.visible=f<1;if(f<1){b.position.copy(this.pulse.at);b.quaternion.copy(this.cam.quaternion);b.scale.setScalar(move?.08+.3*ease(f):.24);b.material.opacity=1-f}else this.pulse=null}
 }
 /** Draw a little nearer the eye than it stands, so neighbours on the shelf never bite into the outline. */
 lift(m){
   m.onBeforeRender=r=>{const d=Math.max(.3,this.near||3),n=this.cam.near,k=d<4?.1:.01;r.getContext().depthRange(0,(1-n/(d-k))/(1-n/d))};m.onAfterRender=r=>r.getContext().depthRange(0,1)
 }
 /** The scanner found it. */
 scanned(){if(this.mid)this.pulse={t:performance.now()/1000,at:this.mid.clone()}}
 parcel(temp,o){const g=piece('parcel_'+temp),n=plate(`${o.guest} ${o.code}`,.125,.08,{px:256,size:.8});n.position.set(-.085,.115,.1345);g.add(n);return g}
 fillTotes(s,t,move){
   s.cart.totes.forEach((o,i)=>{
     const T0=this.totes[i],packed=o?.state==='packed',want=!o?[]:packed?o.parts.filter(p=>p.at==='cart').map(p=>'box '+p.temp+o.no):o.lines.flatMap(l=>Array(l.got).fill(l.key)),have=T0.units
     if(want.join()!==have.join()){
       let k=0;while(k<have.length&&have[k]===want[k])k++
       while(T0.items.length>k){drop(T0.items.pop());have.pop()}
       for(;k<want.length;k++){
         const box=want[k].startsWith('box '),q=box?this.parcel(o.parts.filter(p=>p.at==='cart')[k].temp,o):this.goods.copy(want[k]),z=q.size||[.34,.24,.26],turned=z[1]>.34&&!box,f=box?.66:Math.min(1,.2/z[0],.27/(z[1]*(turned?.75:1)),.25/z[2],want.length>2?.15/z[0]:1)
         q.scale.setScalar(f);q.rest=box?[0,.04+k*.17,0]:[(k%2?.05:-.05)*(want.length>1),.02+Math.floor(k/4)*.09,(k%4<2?.05:-.07)*(want.length>1)];q.rotation.y=box?0:(k*.7)%1.2-.4;q.rotation.x=box?0:-.12
         q.position.set(...q.rest);if(this.fromHand&&t-this.fromHand.t<.6&&!box&&k===want.length-1){q.start=T0.worldToLocal(this.fromHand.at.clone());q.t0=t}
         T0.add(q);T0.items.push(q);have.push(want[k])
       }
     }
     // A short arc from the hand into the tote.
     for(const q of T0.items)if(q.start){const f=(t-q.t0)/(move?.38:.01);if(f>=1){q.position.set(...q.rest);q.start=null}else{const e=ease(f);q.position.set(q.start.x+(q.rest[0]-q.start.x)*e,q.start.y+(q.rest[1]-q.start.y)*e+.34*4*f*(1-f)*.6,q.start.z+(q.rest[2]-q.start.z)*e)}}
   })
 }
 carry(s,eye,t,move){
   const h=s.hand,id=h?h.type+(h.key||h.order?.code||'')+(h.n||'')+(h.more||[]).map(o=>o.code).join(''):'',H=this.hold
   if(this.held&&this.load.children.length&&this.held.startsWith('item'))this.fromHand={t:id===this.held?t:this.fromHand?.t??t,at:this.load.getWorldPosition(new T.Vector3())}
   if(id!==this.held){
     this.held=id;for(const m of [...this.load.children])drop(m);this.grabbed=t
     if(h){
       let q,z
       if(h.type==='item'){q=this.goods.copy(h.key);z=q.size;const k=Math.min(1,.4/Math.max(...z));q.scale.setScalar(k);z=z.map(v=>v*k)}
       else if(h.type==='order'){q=new T.Group();const put=(temp,o)=>{const b=this.parcel(temp,o);b.position.y=q.children.length*.245;b.rotation.y=q.children.length*.06;q.add(b)};for(const o of [...h.more||[]].reverse())put(o.parts[0].temp,o);const mine=h.order.parts.filter(p=>p.at==='hand');for(const p of mine)put(p.temp,h.order);if(!mine.length)put('ambient',h.order);z=[.34,.24*q.children.length,.26]}
       else if(h.type==='box'){q=piece('carton_open');const p=this.goods.copy(h.key),f=Math.min(.75,.24/Math.max(...p.size));p.scale.setScalar(f);p.position.y=.05;q.add(p);z=[.34,.24,.26]}
       else{q=piece('bag_litter');z=[.36,.4,.36]}
       this.load.add(q);this.load.size=z;wireLight(this.load)
     }
   }
   const v=Math.hypot(s.me.vx,s.me.vz);this.bob+=v*.035*move;const sway=Math.min(1,v/3)*move,bx=Math.sin(this.bob*2.4)*.008*sway,by=Math.abs(Math.cos(this.bob*2.4))*.011*sway,up=move?ease((t-(this.grabbed||0))/.22):1,both=h&&h.type!=='item',z=this.load.size||[.2,.2,.1]
   const busy=!!s.busy||!!s.ride;H.visible=!s.ride;H.position.set(bx,by-(busy&&!h?.12:0),0)
   this.gun.visible=!both&&!(s.cart.held&&!h);this.palm.visible=h?.type==='item';this.left.visible=this.right.visible=!!both
   const aim=this.pulse?.018:0;this.gun.position.set(.25,-.235+aim*.4,-.5+aim);this.gun.rotation.set(.1,.2,0)
   if(h?.type==='item'){const y=-.12-z[1]*.42,d=-.6-Math.max(0,Math.max(...z)-.2)*1.1;this.load.position.set(-.17,y-.12*(1-up),d);this.load.rotation.set(.08,.32,0);this.palm.position.set(-.17,y-.12*(1-up)-.002,d);this.palm.rotation.set(.1,.1,0)}
   if(both){const y=-.36-.1*(1-up)-(z[1]>.3?z[1]-.2:0);this.load.position.set(0,y,-.72);this.load.rotation.set(.2,0,0);for(const [q,x] of [[this.left,-1],[this.right,1]]){q.position.set(x*(z[0]/2+.004),y+.1,-.66);q.rotation.set(.14,0,0)}}
 }
 /** How far the box is after so many presses: things in, then tape, then the label. */
 packTo(q){const n=q.need-2;return q.got<=n?.56*q.got/n+.02:q.got===n+1?.76:1}
 /** Packing in plain view: things go in, the lid closes, tape runs across, the label lands. */
 bench(s,t,move){
   const B=s.toy?.kind==='pack'&&s.toy,pack=B?s.trip.find(o=>o.state==='carted'):null,G=this.table
   if(!pack){if(this.packing){for(const m of [...G.children])drop(m);this.packing=null}return}
   const b=s.closest('bench'),nx=b.stand[0]-b.x,nz=b.stand[1]-b.z,k=Math.hypot(nx,nz)||1,f=this.packGo=this.packGo==null||this.packing!==pack.no?0:move?this.packGo+Math.max(0,Math.min(.03,(this.packTo(B)-this.packGo)*.16)):this.packTo(B)
   if(this.packing!==pack.no){
     this.packing=pack.no;G.position.copy(V(b.x,this.world.levels[b.l]+(b.top||.97),b.z));G.rotation.y=Math.atan2(nx,-nz)
     const open=piece('carton_open'),temp=pack.lines.map(l=>s.by.get(l.key).temp).find(x=>x!=='ambient')||'ambient',shut=this.parcel(temp,pack),items=pack.lines.filter(l=>l.got).slice(0,3).map((l,i)=>{const q=this.goods.copy(l.key);q.scale.setScalar(Math.min(1,.2/Math.max(...q.size)));q.position.set(-.48+i*.02,0,.02);q.i=i;return q})
     shut.label=shut.children.at(-1);G.add(open,shut,...items);G.kit={open,shut,items};wireLight(G)
   }
   const {open,shut,items}=G.kit;open.visible=f<.58;shut.visible=!open.visible
   for(const q of items){const e=(f-.05-q.i*.14)/.2,u=ease(e);q.visible=open.visible;q.position.set((-.48+q.i*.3)*(1-u)+(-.06+q.i*.06)*u,.05*u+(move?.34*4*u*(1-u)*.6:0),.18*(1-u))}
   const L=shut.label,e=ease((f-.78)/.1);L.visible=f>.78;L.scale.setScalar(move?1.6-.6*e:1);L.position.z=.1345+(move?.14*(1-e):0)
   this.packAt=f
 }
 /** In the dark theatre somebody looks over the shelf at whoever stands still long enough. Once, and it never blocks the way. */
 watch(s,eye,t,move){
   const o=s.late,a=o&&s.by.get(o.lines[0].key);if(!a||s.me.l!==a.l||this.seenIt){if(this.peep)this.peep.visible=false;return}
   const d=Math.hypot(a.x-eye.x,a.z-eye.z),slow=Math.hypot(s.me.vx,s.me.vz)<.4;this.wait=d<4.5&&slow?(this.wait??t):null;if(this.wait==null||t-this.wait<4)return
   const p=this.peep??=(()=>{const g=piece('peeper');this.root.add(g);return g})(),f=t-this.wait-4,top=this.world.levels[a.l]+(a.top||2.2),y=move?ease(f/1.4)-ease((f-5)/.4):1
   p.visible=true;p.position.copy(V(a.x-a.nx*.45+a.nz*.9,top-.34+.5*y,a.z-a.nz*.45-a.nx*.9));p.rotation.y=Math.atan2(eye.x-p.position.x,-eye.z-p.position.z);p.scale.y=move&&Math.abs(f%2.7-1.9)<.07?.1:1;if(f>6)this.seenIt=true
 }
 lay(me){
   const P=this.way,y=this.world.levels[me.l],h=.11;this.cum=[0];for(let i=1;i<P.length;i++)this.cum.push(this.cum[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]))
   this.y0=y;this.length=Math.min(34,this.cum.at(-1));const pos=[],ix=[];let n=0
   for(let d=.7;d<=this.length;d+=.3){const p=this.along(d);if(!p)break;const c=Math.cos(p[3])*h,s=Math.sin(p[3])*h;pos.push(p[0]-c,p[2]+.03,-(p[1]+s),p[0]+c,p[2]+.03,-(p[1]-s));if(n)ix.push(n*2-2,n*2-1,n*2,n*2-1,n*2+1,n*2);n++}
   const g=this.ribbon.geometry;g.dispose();const q=this.ribbon.geometry=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(pos,3));q.setIndex(ix)
 }
 along(d){
   const C=this.cum,P=this.way;if(d>C.at(-1))return null;let i=1;while(i<C.length-1&&C[i]<d)i++
   const f=(d-C[i-1])/((C[i]-C[i-1])||1),a=P[i-1],b=P[i];return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,a.length>2?a[2]+(b[2]-a[2])*f:this.y0,Math.atan2(b[0]-a[0],b[1]-a[1])]
 }
 dispose(){this.goods.restore();for(const g of [this.unit,this.load,this.table,...this.totes.map(t=>({children:t.items}))])for(const m of [...g.children])drop(m);this.edge.dispose();this.scene.remove(this.root);this.cam.remove(this.hold);if(!this.hadParent)this.scene.remove(this.cam);free(this.root);free(this.hold)}
}
function free(o){o.traverse(q=>{if(!q.isMesh)return;if(q.userData.shared){q.dispose?.();return}q.geometry?.dispose();for(const m of [q.material].flat())if(m&&!q.userData.own){m.map?.dispose();m.dispose()}})}
