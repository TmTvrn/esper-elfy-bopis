// What the shift adds to the park: the line on the floor, the marker, your cart, and the things that come and go.
import * as T from 'three'
import {smooth} from './sim/nav.mjs'
const V=(x,y,z)=>new T.Vector3(x,y,-z)
const INK='#142039',CREAM='#fff8e8',GOLD='#ffda85',MINT='#a2f8e5',CORAL='#ff9f7a'
const TOTES=['#ffda85','#7fe0cd','#ff9f7a','#c9b2ff'], SKINS=['#7fcf9b','#e58f73','#8f9ee8','#d9b24a','#c886c8','#62b9c4']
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
const box=(w,h,d,m,x=0,y=0,z=0)=>{const q=new T.Mesh(new T.BoxGeometry(w,h,d),m);q.position.set(x,y,z);return q}
export class Stage{
 constructor(scene,cam,world,still){
   this.scene=scene;this.cam=cam;this.world=world;this.still=still
   const r=this.root=new T.Group();r.name='shift';scene.add(r)
   this.hadParent=cam.parent;if(!cam.parent)scene.add(cam)
   // Way: dark ribbon with bright arrows, so it reads on any floor and without colour.
   this.ribbon=new T.Mesh(new T.BufferGeometry(),onFloor(INK,{transparent:true,opacity:.66,depthWrite:false}))
   const s=new T.Shape();s.moveTo(0,.2);s.lineTo(.17,-.06);s.lineTo(.17,-.2);s.lineTo(0,.04);s.lineTo(-.17,-.2);s.lineTo(-.17,-.06);s.closePath()
   const g=new T.ShapeGeometry(s);g.rotateX(-Math.PI/2) // points north, which is -z on screen
   this.arrows=new T.InstancedMesh(g,onFloor(MINT,{transparent:true,depthWrite:false}),64)
   this.ribbon.renderOrder=2;this.arrows.renderOrder=3;this.ribbon.frustumCulled=this.arrows.frustumCulled=false
   // Marker: a ring where to stand, a pin over the thing, a frame on a shelf face.
   this.ring=new T.Mesh(new T.RingGeometry(.42,.56,40).rotateX(-Math.PI/2),onFloor(GOLD,{transparent:true,depthWrite:false}))
   this.pin=new T.Group();const cone=new T.Mesh(new T.ConeGeometry(.17,.34,4).rotateX(Math.PI),onTop(GOLD)),edge=new T.Mesh(new T.ConeGeometry(.225,.45,4).rotateX(Math.PI),onTop(INK));this.pin.add(edge,cone);edge.renderOrder=20;cone.renderOrder=21
   this.rim=new T.Group();for(let i=0;i<4;i++){const b=box(1,1,1,onTop(GOLD));b.renderOrder=22;this.rim.add(b)}
   this.unit=new T.Group()
   r.add(this.ribbon,this.arrows,this.ring,this.pin,this.rim,this.unit)
   this.cart=this.makeCart();r.add(this.cart)
   this.hold=new T.Group();cam.add(this.hold);this.things=new Map()
   this.boards=world.of('bench').slice(0,2).map(b=>this.board(b))
   this.bins=world.of('bin').map(b=>b.drawn||b.plan?null:this.bin(b))
 }
 makeCart(){
   const g=new T.Group(),steel=mat('#dfe5ea',{metalness:.35,roughness:.4}),dark=mat('#33425e');this.totes=[]
   for(const x of [-.27,.27])for(const z of [-.36,.36]){g.add(box(.035,.86,.035,steel,x,.53,z));const w=new T.Mesh(new T.CylinderGeometry(.07,.07,.045,16).rotateZ(Math.PI/2),dark);w.position.set(x,.07,z);g.add(w)}
   for(const y of [.2,.62])g.add(box(.58,.03,.78,steel,0,y,0))
   const bar=new T.Mesh(new T.CylinderGeometry(.022,.022,.56,12).rotateZ(Math.PI/2),mat(CORAL));bar.position.set(0,1.02,.44);g.add(bar)
   for(const x of [-.27,.27])g.add(box(.03,.03,.1,steel,x,1.0,.4),box(.03,.12,.03,steel,x,.96,.36))
   for(let i=0;i<4;i++){
     const t=new T.Group(),m=mat(TOTES[i]),w=.26,d=.35,h=.27
     t.add(box(w,.015,d,m,0,.01,0),box(w,h,.014,m,0,h/2,-d/2),box(w,h,.014,m,0,h/2,d/2),box(.014,h,d,m,-w/2,h/2,0),box(.014,h,d,m,w/2,h/2,0))
     const n=plate(i+1,.13,.13,{size:.85,px:128});n.position.set(0,h+.045,-.105);n.rotation.x=-.75;t.add(n)
     t.position.set(i%2?.14:-.14,.64,i<2?.19:-.19);t.items=[];g.add(t);this.totes.push(t)
   }
   return g
 }
 bin(b){
   const g=new T.Group(),m=mat('#2f8f86'),q=new T.Mesh(new T.CylinderGeometry(.27,.23,.92,20,1,true),mat('#2f8f86',{side:T.DoubleSide}));q.position.y=.46;g.add(q)
   const rim=new T.Mesh(new T.TorusGeometry(.275,.03,8,24).rotateX(Math.PI/2),mat(CREAM));rim.position.y=.92;g.add(rim)
   const heap=new T.Mesh(new T.SphereGeometry(.25,14,8,0,6.29,0,1.57),mat('#e8dcc4',{roughness:.95,flatShading:true}));g.add(heap);g.heap=heap
   const sign=plate('Litter',.3,.12,{bg:INK,fg:CREAM});sign.position.set(0,.62,.262);g.add(sign)
   g.position.copy(V(b.x,this.world.levels[b.l],b.z));this.root.add(g);return g
 }
 /** The order board over a packing bench: the same list the handheld has. */
 board(b){
   const g=new T.Group(),c=document.createElement('canvas');c.width=896;c.height=512;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
   const nx=b.stand[0]-b.x,nz=b.stand[1]-b.z,yaw=Math.atan2(nx,-nz);g.add(box(1.86,1.1,.07,mat(INK)));const f=new T.Mesh(new T.PlaneGeometry(1.75,1),new T.MeshBasicMaterial({map:t,toneMapped:false}));f.position.z=.037;g.add(f)
   for(const x of [-.7,.7])g.add(box(.03,.7,.03,mat('#dfe5ea',{metalness:.3}),x,.88,0))
   const m=Math.hypot(nx,nz)||1;g.scale.setScalar(.85);g.position.copy(V(b.x-nx/m*1.5,this.world.levels[b.l]+2.3,b.z-nz/m*1.5));g.rotation.y=yaw;g.canvas=c;g.map=t;g.level=b.l;this.root.add(g);return g
 }
 writeBoard(s){
   const rows=s.orders.filter(o=>!['done','missed'].includes(o.state)).sort((a,b)=>a.due-b.due).slice(0,5),W={waiting:'New',carted:'Picking',packed:'Packed',staged:'Ready',walking:'Going out'}
   const text=[s.clock(),...rows.map(o=>[o.guest,o.bay?'Bay '+o.bay.tag:s.clock(o.due),W[o.state],o.temp].join())].join('|');if(text===this.boardText)return;this.boardText=text
   for(const g of this.boards){
     const x=g.canvas.getContext('2d');x.fillStyle='#101a30';x.fillRect(0,0,896,512);x.fillStyle=MINT;x.font='700 40px system-ui';x.textBaseline='middle';x.fillText('Orders',36,50);x.textAlign='right';x.fillStyle=CREAM;x.fillText(s.clock(),860,50);x.textAlign='left'
     rows.forEach((o,i)=>{const y=124+i*78;x.fillStyle=o.bay?GOLD:i%2?'#1b2947':'#22335a';x.fillRect(24,y-34,848,68);x.fillStyle=o.bay?INK:CREAM;x.font='700 38px system-ui';x.fillText(o.guest,44,y);x.font='500 34px system-ui';x.fillText(W[o.state],280,y);x.fillText(o.temp,480,y);x.textAlign='right';x.fillText(o.bay?'Bay '+o.bay.tag:s.clock(o.due),852,y);x.textAlign='left'})
     g.map.needsUpdate=true
   }
 }
 alien(i){
   const g=new T.Group(),skin=mat(SKINS[i%SKINS.length]),body=new T.Mesh(new T.LatheGeometry([[0,0],[.3,.02],[.34,.25],[.24,.75],[.2,.95],[.27,1.12],[.25,1.32],[.12,1.45],[0,1.47]].map(p=>new T.Vector2(...p)),22),skin)
   g.add(body)
   for(const x of i%2?[-.13,.13]:[-.17,0,.17]){const e=new T.Mesh(new T.SphereGeometry(.075,14,10),mat(CREAM,{roughness:.25})),p=new T.Mesh(new T.SphereGeometry(.038,10,8),mat(INK,{roughness:.2})),s=new T.Mesh(new T.CylinderGeometry(.025,.035,.26,8),skin);s.position.set(x,1.5,.06);e.position.set(x*1.1,1.65,.08);p.position.set(x*1.1,1.65,.145);g.add(s,e,p)}
   for(const x of [-.31,.31]){const a=new T.Mesh(new T.CapsuleGeometry(.055,.42,4,10),skin);a.position.set(x,.78,.06);a.rotation.z=x>0?.35:-.35;g.add(a)}
   const sash=new T.Mesh(new T.TorusGeometry(.285,.035,8,24).rotateX(Math.PI/2),mat(TOTES[(i+2)%4]));sash.position.y=.52;g.add(sash)
   return g
 }
 pod(i,bay){
   const g=new T.Group(),paint=mat(TOTES[i%4],{roughness:.3,metalness:.2}),hull=new T.Mesh(new T.SphereGeometry(1,28,16),paint);hull.scale.set(1.75,.55,.98);hull.position.y=.72;g.add(hull)
   const skirt=new T.Mesh(new T.TorusGeometry(1,.13,10,36).rotateX(Math.PI/2),mat(INK));skirt.scale.set(1.72,1,.97);skirt.position.y=.5;g.add(skirt)
   const dome=new T.Mesh(new T.SphereGeometry(.72,22,12,0,6.29,0,1.6),new T.MeshStandardMaterial({color:'#cdeef2',transparent:true,opacity:.32,roughness:.08}));dome.position.set(-.1,1.02,0);g.add(dome)
   const who=this.alien(i);who.scale.setScalar(.62);who.position.set(-.1,.78,0);who.rotation.y=Math.PI/2;g.add(who)
   const n=plate(bay,.5,.4,{px:128});n.position.set(1.76,.95,0);n.rotation.y=Math.PI/2;g.add(n)
   return g
 }
 spill(){
   const g=new T.Group(),s=new T.Shape(),n=28;for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,r=.62+.14*Math.sin(a*3+1)+.09*Math.sin(a*5);s[i?'lineTo':'moveTo'](r*Math.cos(a),r*Math.sin(a)*.8)}
   const p=new T.Mesh(new T.ShapeGeometry(s).rotateX(-Math.PI/2),mat('#7bd6e0',{roughness:.05,metalness:.1,polygonOffset:true,polygonOffsetFactor:-5,polygonOffsetUnits:-5}));p.position.y=.02;g.add(p)
   const c=new T.Mesh(new T.ConeGeometry(.17,.55,18),mat(CORAL));c.position.set(.75,.3,-.35);const b=new T.Mesh(new T.CylinderGeometry(.115,.135,.09,18),mat(CREAM));b.position.set(.75,.3,-.35);g.add(c,b);return g
 }
 cartons(k){
   const g=new T.Group();g.boxes=k.cartons.map((c,i)=>{const b=new T.Group(),m=mat('#cfa06a',{roughness:.9});b.add(box(.52,.4,.42,m,0,.2,0),box(.525,.03,.09,mat('#efe2c6'),0,.395,0));
     if(c.damaged){b.children[0].rotation.z=.06;b.add(box(.2,.17,.2,mat('#6b4d2f'),.2,.11,.16))}
     const n=plate(this.world.addresses.find(a=>a.key===c.key).name,.3,.16);n.position.set(-.06,.22,.216);b.add(n);b.position.set((i%2-.5)*.6,Math.floor(i/2)*.42,0);g.add(b);return b});return g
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
   // The thing itself, pulled forward on its shelf, with its name. Gone when the shelf is empty.
   const key=here&&g.line&&(a.label||s.ledger.shelf(g.line.line.key)>0)?g.line.line.key:''
   if(key!==this.unitKey){this.unitKey=key;free(this.unit);this.unit.clear();if(key){const n=s.by.get(key).name,w=.24,h=.3,b=box(w,h,.13,mat(TOTES[key.length%4],{roughness:.4})),q=plate(n,w*.9,h*.55);q.position.z=.067;b.add(q);this.unit.add(b)}}
   this.unit.visible=!!key
   if(key){this.unit.position.copy(V(a.x+a.nx*.09,lv[a.l]+a.y,a.z+a.nz*.09));this.unit.rotation.y=a.loose?-eye.yaw:Math.atan2(a.nx,-a.nz)}
   // --- the cart
   const c=s.cart,q=this.cart;q.visible=c.l===s.me.l||c.held
   if(c.held){const yw=eye.yaw+(s.me.swing||0);q.position.set(eye.x+Math.sin(yw)*.82,eye.y,-(eye.z+Math.cos(yw)*.82));q.rotation.y=-yw}
   else{q.position.copy(V(c.x,lv[c.l],c.z));q.rotation.y=-c.yaw}
   s.cart.totes.forEach((o,i)=>{const t=this.totes[i],want=o?o.lines.reduce((n,l)=>n+l.got,0):0;while(t.items.length>want)t.remove(t.items.pop());while(t.items.length<want){const n=t.items.length,b=box(.1,.15,.12,mat([CREAM,CORAL,'#7fa8e8','#b8d977'][n%4]),n%2?.055:-.055,.1+Math.floor(n/4)*.1,n%4<2?-.02:.1);b.rotation.y=n*.7;t.add(b);t.items.push(b)}})
   // --- hands
   const h=s.hand,hk=h?h.type+(h.key||h.order?.code||''):'';if(hk!==this.held){this.held=hk;this.hold.clear();if(h){
     const name=h.key?s.by.get(h.key).name:h.order?`${h.order.guest} ${h.order.code}`:'Litter',m=h.type==='bag'?new T.Mesh(new T.SphereGeometry(.17,16,12),mat('#33425e',{roughness:.35})):h.type==='order'?box(.3,.26,.2,mat('#e7d3ab',{roughness:.9})):h.type==='box'?box(.34,.24,.24,mat('#cfa06a',{roughness:.9})):box(.17,.2,.09,mat(TOTES[h.order?.tote??0],{roughness:.4}))
     const n=plate(name,h.type==='item'?.155:.24,h.type==='item'?.12:.13);n.position.z=h.type==='item'?.047:h.type==='order'?.102:h.type==='bag'?.172:.122;if(h.type!=='bag')m.add(n);this.hold.add(m)
     this.hold.position.set(.4,-.2,-.78);this.hold.rotation.set(.12,-.28,.04)}}
   // --- comings and goings
   for(const q of this.things.values())q.seen=false
   for(const c of s.cars)if(c.state!=='gone'){
     const b=c.bay,p=this.put('car'+c.order.no,()=>this.pod(c.hue,b.tag)),dx=b.car[0]-b.stand[0],dz=b.car[1]-b.stand[1],m=Math.hypot(dx,dz)||1,side=Math.abs(dx)>=Math.abs(dz)?[Math.sign(dx),0]:[0,Math.sign(dz)]
     const e=c.state==='in'?Math.max(0,1-(s.t-c.at)/2.6):Math.min(1,(s.t-c.left)/3),off=move?18*e*e:0
     p.visible=!(c.state==='out'&&e>=1)&&(s.me.l==='0');p.position.copy(V(b.car[0]+side[0]*off,lv[b.l]+.05*Math.sin(t*2+c.hue)*move,b.car[1]+side[1]*off));p.rotation.y=Math.atan2(side[1],-side[0])
   }
   for(const k of s.tasks)if(k.state==='open'&&(k.type==='spill'||k.type==='guest'||k.type==='delivery')){
     const p=this.put('task'+k.id,()=>k.type==='spill'?this.spill():k.type==='guest'?this.alien(k.id):this.cartons(k)),S=k.site
     p.visible=S.l===s.me.l
     if(k.type==='delivery'){p.position.copy(V(S.x+(S.nx||0)*.05-(S.nz||0)*1.1,lv[S.l],S.z+(S.nz||0)*.3+(S.nx||0)*1.1));p.rotation.y=Math.atan2(S.nx||0,-(S.nz||0));p.boxes.forEach((b,i)=>b.visible=i>=k.step)}
     else{
       // Beside the place to stand, so nobody is stood in.
       const nav=this.world.nav[S.l],o=k.spot??=nav.stand(S.x+1,S.z,1.6,(x,z)=>Math.hypot(x-S.stand[0],z-S.stand[1])>.85)||[S.x+1,S.z]
       p.position.copy(V(k.type==='spill'?S.x:o[0],lv[S.l],k.type==='spill'?S.z:o[1]));if(k.type==='guest')p.rotation.y=Math.atan2(eye.x-o[0],-(eye.z-o[1]))}
   }
   for(const [k,q] of this.things)if(!q.seen){this.root.remove(q);free(q);this.things.delete(k)}
   this.writeBoard(s);for(const g of this.boards)g.visible=g.level===s.me.l
   s.bins.forEach((b,i)=>{const g=this.bins[i];if(!g)return;const f=Math.min(1.25,b.fill);g.visible=b.l===s.me.l;g.heap.position.y=.25+.62*Math.min(1,f);g.heap.scale.y=f>.8?.5+(f-.8)*1.4:.3})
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
 dispose(){this.scene.remove(this.root);this.cam.remove(this.hold);if(!this.hadParent)this.scene.remove(this.cam);free(this.root);free(this.hold)}
}
function free(o){o.traverse(q=>{q.geometry?.dispose();for(const m of [q.material].flat())if(m){m.map?.dispose();m.dispose()}})}
