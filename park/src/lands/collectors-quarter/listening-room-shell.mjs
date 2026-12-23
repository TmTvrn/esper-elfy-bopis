// The fixed parts of the Listening Room: warm floor and soffit, the north wall gallery, and the warm light, moths and drum pup.
import * as T from 'three'
import {V,cos,sin} from '../../core/scene-context.mjs'
import {randomAt} from '../../core/random.mjs'
export function buildRoomShell(kit){
 const {put,FL,tau,GX,GZ,pt,face,join,radial,turned,pool,WOOD,PI}=kit
 for(let i=0;i<20;i++){
  const x=-18.79+i*.58,y=FL+.012
  for(let z=60.2,j=0;z<79.8;j++){
   const t=Math.min(79.8,z+(j?3.5+randomAt(i+j)*1.3:1+3*randomAt(i)))
   const c=WOOD[(i*3+j*4+(i>>2))%5]
   const row=(u,k)=>[pt([x,y,u],'#652e38',k),pt([x+.009,y,u],'#f5ac70',k),
    pt([x+.023,y,u],c,k),pt([x+.45,y,u],c,k*.89),pt([x+.577,y,u],c,k*.76),pt([x+.58,y,u],'#6e3844',k)]
   const k=.68+.29*randomAt(i+j*4)
   join(row(z,.67*k),row(z+.012,k),false)
   join(row(z+.012,k),row(t,k*.76),false)
   for(let s=0;s<5;s++){
    const xx=x+.06+.44*randomAt(27*i+13*j+s),p=z+.11*(t-z)*s
    face(pt([xx,y+.002,p],'#622d39',1,0),pt([xx+.012,y+.002,p+.17*(t-z)],'#763337',1,.28),pt([xx+.015,y+.002,p+.48*(t-z)],'#ffbd83',1,0))
   }
   z=t
  }
 }
 for(const [x,z,r] of [[-11.88,66.9,.53],[-11.45,68.45,.49],[-10.8,67.6,.46],[-9.5,68.2,.55],[-8.28,69,.32],[-9.2,71.8,.52],[-16.1,68.35,.49],[-15.6,71.7,.46],[-12.3,74.6,.58],[-10.4,76,.64],[-8.55,73.2,.49],[-14.3,63.5,.46]]){
  const y=FL+.017
  pool(x,y,z,2.1*r,1.94*r,'#ffb449',.64)
  for(let i=0;i<10;i++){
   const a=i*tau/10
   const petal=(s,w,opacity)=>pt(radial(x,y+.001,z,r*s,a+w),'#ffe595',1,opacity)
   face(petal(.15,0,.42),petal(.58,-.24,.78),petal(.96,-.13,.58),petal(.98,.11,.58))
   face(petal(.15,0,.42),petal(.98,.11,.58),petal(.58,.24,.78))
  }
 }
 for(const [x,z,w,d] of [[GX,GZ,2.55,2.45],[-10.5,65,1.62,.98],[-9.7,70,1.22,1.02],[-8.2,70,.96,.78],[-13,70,2.55,1.58],[-15.7,76.8,1.6,1.3],[-11,73.6,1.72,1.72],[-17.0,62.35,1.2,1.1],[-13.4,62.35,1.2,1.1],[-9.8,62.35,1.2,1.1]]){
  pool(x,FL+.019,z,w,d,'#220f32',.87)
 }
 // ---- Walnut soffit at the entrance.
 put('box',-13,8.7,60.75,11.6,.3,.9,'#8c5a3a')
 put('box',-13,8.52,60.75,11.6,.03,.88,'#ffbd5c',0,0,0,true)
 for(let i=0;i<14;i++)put('stone',-18.5+i*.85,8.43,60.75+(i%2?.18:-.18),.065,.07,.065,'#ffe3a0',0,0,0,true)
 // The amber resonator hangs below the converging strips, its fluted
 // sound holes opening onto a luminous disc just behind the pierced face.
 turned(GX,0,GZ,48,[[0,8.972,'#ffd84d'],[2.06,8.972,'#ffc434'],[2.13,8.932,'#ff943d'],[2.21,8.985,'#a64042'],[2.26,9.08,'#6a2846'],[2.28,9.18,'#431c36']])
 turned(GX,0,GZ,48,[[2.07,8.93,'#ffba44',.022],[2.16,8.958,'#d45a36',.028],[2.22,9.02,'#7c2c44',.018]])
 for(const [ri,ro,n,y] of [[.24,.7,22,8.848],[.77,1.34,38,8.888],[1.42,2.08,56,8.928]]){
  turned(GX,y,GZ,n,[[ri-.08,.052,'#621f36'],[ri-.042,-.028,'#ff9e2b'],[ri,-.002,'#ffdf6e'],[ri+.014,.024,'#862e1b']])
  for(let i=0;i<n;i++){
   const k=.86+.15*sin(i*.72)
   const edge=[[0,0],[.5,0],[1,0],[1,.5],[1,1],[.5,1],[0,1],[0,.5]]
   const ring=(hole,depth)=>edge.map(([u,v],j)=>{
    const t=j*PI/4-3*PI/4
    if(hole){u=.5+cos(t)*.42;v=.5+sin(t)*.31}
    return pt(radial(GX,y+depth,GZ,ri+u*(ro-ri),(i+v)*tau/n),depth?'#ffb020':hole?'#9c3b1c':j<3?'#cc6026':'#ffa844',k)
   })
   const rim=ring(true,0)
   join(ring(false,0),rim)
   join(rim,ring(true,.032))
  }
 }
 turned(GX,0,GZ,24,[[0,8.818,'#fff6bc'],[.13,8.828,'#ffad38'],[.21,8.856,'#96381c'],[.24,8.882,'#5f2030']])
 pool(GX,8.812,GZ,2.15,2.15,'#ffbc3b',.34,24)
 // Pleated absorbers fold out to the former batten line, with amber footlights and rising warm cove wash.
 for(let i=0;i<20;i++){
  const z=64.1+i*.7,h=8.58+.38*randomAt(i)
  const peak=pt([-18.40,h,z-.06],'#ff9d58'),foot=pt([-18.40,6.24,z+.04],'#ffc24e')
  for(const s of [-1,1]){
   const base=pt([-18.76,6.17,z+s*.35],'#6e243a')
   const tip=pt([-18.76,h-.33+s*.14,z+s*.35],s===1?'#782a38':'#eb7c36')
   const mid=pt([-18.44,7.14,z],s===1?'#783344':'#c85932')
   face(base,tip,peak,mid)
   face(base,mid,foot)
   face(tip,peak,pt([-18.8,h+.05,z],'#4e213c'))
  }
  // Soft vertical amber backlight wash rising up each pleat
  face(pt([-18.42,6.26,z-.16],'#ffb842',1,.58),pt([-18.42,6.26,z+.16],'#ffb842',1,.58),pt([-18.42,7.55,z+.24],'#ff8832',1,0),pt([-18.42,7.55,z-.24],'#ff8832',1,0))
  pool(-18.32,FL+.018,z,.64,.48,'#ffa438',.88)
  put('box',-18.54,6.22,z,.14,.055,.16,'#5a2a3e')
  put('stone',-18.48,6.27,z,.082,.038,.11,'#ffe272',0,0,0,true)
 }
 put('box',-18.61,6.15,70.775,.39,.16,14.05,'#622845')
 // Layered strips of punched felt follow the rails north. Each cell has a
 // tapered octagonal aperture with 3D cutout depth and a glowing coral-gold hem.
 for(const [idx,X] of [-18.19,-16.84,-15.87,-13.24,-12.36,-10.71,-9.84,-8.98,-7.69].entries()){
  const indigo=idx%3===0
  for(let j=0;j<32;j++){
   const z=62.9+j*.5
   if(Math.hypot(X-GX,Math.max(0,Math.abs(z+.25-GZ)-.25))<2.38)continue
   const p=(u,v,c,off=0,dx=0)=>{
    const Z=z+.5*u,t=Z*1.66+idx*.72
    // Lift the scallops into a shallow pocket above the suspended turntable.
    const relief=Math.max(0,Math.min(1,(1.68-Math.abs(Z-68.7))*2,(1.86-Math.abs(X+10))*2))
    const low=(8.63+.18*sin(t)+.065*cos(2*t)+.055*sin(Z*.91))*(1-relief)+9.12*relief
    return pt([X+dx+.2*sin(t*.53)+v*.095,low+(9.18-low)*v+off,Z],c,.85+.14*cos(t))
   }
   const shade=indigo?'#5c4c96':'#a63a64',top=indigo?'#312154':'#521b42',holeIn=indigo?'#20143c':'#38102d'
   const border=[[0,0],[.5,0],[1,0],[1,.5],[1,1],[.5,1],[0,1],[0,.5]]
   const ring=border.map(([u,v])=>p(u,v,v===1?top:shade))
   const hole=border.map((_,k)=>{
    const a=k*PI/4-3*PI/4
    return p(.5+.275*cos(a)*(1-.42*sin(a)),.49+.315*sin(a),k<3?shade:top)
   })
   const holeBack=border.map((_,k)=>{
    const a=k*PI/4-3*PI/4
    return p(.5+.275*cos(a)*(1-.42*sin(a)),.49+.315*sin(a),holeIn,0,.048)
   })
   join(ring,hole)
   join(hole,holeBack)
   // Sequenced cells sit inside the punched felt. Leave the tail of each wave dark.
   if(z>=66.9&&z<72.4&&idx!==2&&(idx<4||z>=70.4)){
    const step=(j+idx*2)%10
    if(step<7){
     const hue=['#ff9633','#ff692a','#ffc02a','#355aff','#46baff','#18e2cf','#7fff91'][step]
     const lens=(r,d)=>holeBack.map((_,k)=>{
      const a=k*PI/4-3*PI/4
      return p(.5+r*.275*cos(a)*(1-.42*sin(a)),.49+r*.315*sin(a),r===1?hue:k<4?'#fff9a9':hue,0,d)
     })
     const rim=lens(.74,.025)
     join(lens(1,.048),rim)
     for(let k=1;k<7;k++)face(rim[0],rim[k],rim[k+1])
    }
   }
   // Two-plane faceted peach-to-gold piping along the undulating lower crest
   face(p(0,0,'#f6766a'),p(1,0,'#f6766a'),p(1,0,'#ffb876',-.018,.012),p(0,0,'#ffb876',-.018,.012))
   face(p(0,0,'#ffb876',-.018,.012),p(1,0,'#ffb876',-.018,.012),p(1,0,'#ffe098',-.026,.042),p(0,0,'#ffe098',-.026,.042))
  }
 }
 // Warm recessed brass ceiling spotlights with soft halo rings between the wave baffles
 for(const x of [-17.24,-11.76,-8.24])for(let z=64;z<78.8;z+=2.45){
  put('post',x,8.986,z,.124,.064,.124,'#8b4836')
  put('band',x,8.952,z,.108,.108,.12,'#e29b4a',PI/2)
  put('post',x,8.944,z,.088,.02,.088,'#ffe39b',0,0,0,true)
  pool(x,8.938,z,.38,.38,'#ffd06e',.32,12)
 }

 // =====================================================================================================
 // Listening shells at the front glass: three ribbed cocoons open to the entrance, one per hero product.
}

export function buildNorthWallGallery(kit){
 const {put,Y1,tau,AQUA,pt,face,PI}=kit
 // North Wall Acoustic Gallery (above L2/W, y 8.24..9.08, z 79.76):
 //   Glowcurl wheel echo (Studio #113, carved copper-gold resonator medallion) flanked by a warm backlit
 //   Acoustic Frequency Equalizer panel and a graduated brass Chime-Pipe rack. Clear of all L2/W shelving.
 // =====================================================================================================
 {
  const x=-14.4,y=Y1+2.66,z=79.78
  put('post',x,y,z,.51,.09,.51,'#53263d',PI/2)
  put('band',x,y,z-.05,.49,.49,.26,'#e49c42',0,0,0)
  put('post',x,y,z-.03,.45,.07,.45,'#6e4126',PI/2);put('post',x,y,z-.06,.41,.04,.41,'#3d1e2b',PI/2)
  for(let k=0;k<14;k++){const a=k*tau/14;put('round',x+cos(a)*.34,y+sin(a)*.34,z-.1,.068,.056,.032,'#3fb8b2',0,0,a)}
  for(let k=0;k<12;k++){const a=k*tau/12+.2;put('round',x+cos(a)*.22,y+sin(a)*.22,z-.11,.042,.052,.032,'#a8c43a',0,0,a)}
  for(let k=0;k<10;k++){const a=k*tau/10;put('spire',x+cos(a)*.08,y+sin(a)*.08,z-.12,.022,.11,.022,'#f0be4a',0,0,a-PI/2)}
  put('seed',x,y,z-.12,.058,.058,.034,'#ffe47e',0,0,0,true)
  face(pt([x-.64,y-.64,z-.01],'#ffaa38',1,0),pt([x+.64,y-.64,z-.01],'#ffaa38',1,0),pt([x+.64,y+.64,z-.01],'#ffd468',1,.35),pt([x-.64,y+.64,z-.01],'#ffd468',1,.35))
  // Framed Acoustic Frequency Equalizer display (right of Glowcurl wheel)
  const ex=-12.55,ey=Y1+2.58,ez=79.76
  put('box',ex,ey,ez,1.58,.64,.06,'#321d46')
  put('box',ex,ey,ez-.025,1.46,.52,.025,'#19122c')
  for(const dy of [-.3,.3])put('box',ex,ey+dy,ez-.035,1.6,.042,.045,'#d99342')
  for(const dx of [-.78,.78])put('box',ex+dx,ey,ez-.035,.042,.64,.045,'#d99342')
  const eqH=[.16,.38,.26,.44,.22,.14,.34,.46,.28,.19,.41,.31,.18,.29]
  eqH.forEach((hh,i)=>{
   const bx=ex-.62+i*.095
   put('box',bx,ey-.22+hh/2,ez-.046,.056,hh,.018,i%5===2?AQUA:i%4===0?'#ffb842':'#ffe86e',0,0,0,true)
  })
  put('box',ex,ey-.23,ez-.046,1.38,.018,.016,'#ff9e4a',0,0,0,true)
  // Backlit Brass Chime-Pipe acoustic rack (left of Glowcurl wheel)
  const cx=-16.45,cy=Y1+2.58,cz=79.76
  put('box',cx,cy,cz,1.38,.62,.06,'#3a1d44')
  put('box',cx,cy,cz-.024,1.26,.5,.02,'#241232')
  for(const dy of [-.29,.29])put('box',cx,cy+dy,cz-.035,1.4,.038,.045,'#c87b3e')
  for(let i=0;i<9;i++){
   const px=cx-.52+i*.13,ph=.22+.24*(.5+.5*sin(i*.9+.4))
   put('post',px,cy+.22-ph/2,cz-.052,.024,ph,.024,i%3===0?'#48c4ba':i%2?'#f0b24a':'#d9783e')
   put('seed',px,cy+.22-ph,cz-.052,.028,.02,.028,'#ffe694',0,0,0,true)
  }
  face(pt([cx-.66,cy-.28,cz-.038],'#ff9c38',1,.32),pt([cx+.66,cy-.28,cz-.038],'#ff9c38',1,.32),pt([cx+.66,cy+.28,cz-.038],'#ffd878',1,.14),pt([cx-.66,cy+.28,cz-.038],'#ffd878',1,.14))
 }

 // =====================================================================================================
}

export function buildRoomLight(kit){
 const {put,group,beam,frame,G1,Y1,FL,LIME,YEL,AQUA,CORAL,GX,GZ,baked,lightWash,turned,wire,gold,pool,PI}=kit
 //   Over the Pulse Garden : three glowing amber ceiling rings round the medallion, a golden floor wash on the rug.
 //   Hum-moths             : seven ceiling mobiles on threads (z 64.4 to 75.4, 8.3 to 8.9 m up, above head and cart height), each its own colour, antennae and wing cut.
 //   Drum-pup              : a three-eyed headphone pup minding the west end of the Rift plinth counter.
 // =====================================================================================================
 {
  group('sound1')
  const WG='#ffc44a'
  for(const [r,y,c] of [[1.15,9.1,'#ffd36a'],[1.85,9.12,WG],[2.55,9.14,'#ff9f3a']])put('band',GX,y,GZ,r*2,r*2,.1,c,PI/2,0,0,true)
  pool(GX,FL+.03,GZ,3.6,3.6,'#ffc25a',.3,28)
  pool(GX,FL+.035,GZ,2.2,2.2,'#ff8f5a',.22,24)
  pool(-10.5,FL+.03,66.2,1.2,.9,'#ffd06e',.3,16)
  const MC=[['#ff6c4a','#b33828','#ffd0b0'],['#4de0bc','#1e7c72','#d8fff4'],['#ffd43a','#c8841c','#fff6b0'],['#b88aff','#6a3fc0','#e8d8ff'],['#ff5fb8','#a8206c','#ffc0e4'],['#47e4ff','#1a7bb0','#d4f6ff'],['#d2eb36','#7c9a18','#f6ffb0']]
  const moths=[[-12.3,64.4,8.55],[-16.6,65.2,8.85],[-11.4,69.5,8.4],[-9.0,67.6,8.7],[-13.1,73.6,8.5],[-16.4,71.3,8.8],[-9.9,75.4,8.35]]
  moths.forEach(([x,z,y],i)=>{
   const [c,lo,hi]=MC[i],ang=i*1.37
   beam([x,9.2,z],[x,y+.09,z],.004,'#f2d9a0')
   put('post',x,y+.085,z,.03,.012,.03,'#e8a846')
   turned(x,y,z,8,[[0,-.075,lo],[.065,-.03,c],[.075,.025,c],[.04,.075,hi],[0,.085,hi]],ang)
   // two wing pairs, a different cut for each moth (rounded, pointed, notched)
   const wl=.16+.03*(i%3),ww=.1+.025*(i%2)
   for(const s of [-1,1]){
    put('stone',x+s*.12*cos(ang),y+.03,z+s*.12*sin(ang),wl,.012,ww,i%2?hi:c,0,-ang,s*.55)
    put('stone',x+s*.1*cos(ang),y-.02,z+s*.1*sin(ang),wl*.7,.012,ww*.7,lo,0,-ang,s*.9)
   }
   // one glass eye on the near face, a pair of fork antennae in brass
   const ex=x+.07*sin(ang),ez=z-.07*cos(ang)
   put('round',ex,y+.03,ez,.028,.03,.02,'#1b0e26')
   put('stone',ex+.004*sin(ang),y+.04,ez-.012*cos(ang),.008,.008,.008,'#fffbe0',0,0,0,true)
   const fk=d=>[x+d*cos(ang),y+.085+Math.abs(d)*.6,z+d*sin(ang)]
   wire([[x,y+.08,z],fk(-.03),fk(-.06)],.006,gold)
   wire([[x,y+.08,z],fk(.03),fk(.06)],.006,gold)
   put('seed',...fk(-.06),.016,.016,.016,i%2?AQUA:CORAL,0,0,0,true)
   put('seed',...fk(.06),.016,.016,.016,i%2?CORAL:AQUA,0,0,0,true)
   pool(x,y+.03,z,.0001,.0001,'#ffd06e',0,3)
  })
  // Drum-pup: a rose faceted body with three eyes, an aqua headphone arc and a mallet in each stub hand
  {
   const f=frame(-10.5,Y1,65.0,-PI/2),u=-.76,v=.22,h=.592
   turned(...f.at(u,h+.03,v),10,[[0,-.03,'#7a1e5a'],[.1,0,'#ff5fb8'],[.115,.07,'#ff5fb8'],[.09,.15,'#ffa3d6'],[.04,.19,'#ffd0ea'],[0,.2,'#ffd0ea']])
   for(const [du,dh,r] of [[-.045,.12,.03],[.045,.12,.03],[0,.17,.024]]){
    f.part('round',u+du,h+.03+dh,v+.1-dh*.25,r,r*1.1,.02,'#1b0e26')
    f.part('stone',u+du+.006,h+.03+dh+.01,v+.12-dh*.25,.009,.009,.009,'#fffbe0',0,0,true)
   }
   wire([f.at(u-.1,h+.11,v),f.at(u-.09,h+.2,v),f.at(u,h+.25,v),f.at(u+.09,h+.2,v),f.at(u+.1,h+.11,v)],.011,['#2ce6ff','#1a9bd0','#bff6ff','#1a9bd0'])
   for(const s of [-1,1]){
    f.part('seed',u+s*.11,h+.11,v,.05,.06,.05,AQUA,0,0,true)
    f.part('seed',u+s*.12,h+.04,v+.08,.04,.04,.04,'#ff9fcf')
    wire([f.at(u+s*.13,h+.04,v+.1),f.at(u+s*.15,h+.1,v+.2)],.006,gold)
    f.part('seed',u+s*.15,h+.1,v+.2,.03,.03,.03,s<0?LIME:YEL,0,0,true)
   }
   f.part('stone',u,h+.01,v+.12,.1,.03,.05,'#7a1e5a')   // little feet
  }
 }
 // Publish two batches. Alpha is per vertex, so all the soft-edged washes
 // share a single transparent draw. Pack the linear colours as UNORM8.
 for(const [name,vertices,transparent] of [['Listening Room · carving',baked,false],['Listening Room · light pools',lightWash,true]]){
  const g=new T.BufferGeometry(),xyz=new Float32Array(vertices.length*3),rgba=new Uint8Array(vertices.length*4)
  vertices.forEach(([x,y,z,r,g,b,a],i)=>{
   xyz.set([x,y,-z],i*3)
   rgba.set([r,g,b,a].map(k=>Math.min(255,Math.round(k*255))),i*4)
  })
  g.setAttribute('position',new T.BufferAttribute(xyz,3))
  g.setAttribute('color',new T.BufferAttribute(rgba,4,true))
  const m=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent,depthWrite:!transparent})
  m.forceSinglePass=true
  const mesh=new T.Mesh(g,m)
  mesh.name=name
  G1.add(mesh)
 }

 // ---- Night lamps for the two displays above (group night1).
 {
  const mk=rgb=>{
   const cv=document.createElement('canvas');cv.width=cv.height=128
   const a=cv.getContext('2d'),g=a.createRadialGradient(64,64,0,64,64,64)
   g.addColorStop(0,`rgba(${rgb},0.8)`);g.addColorStop(.5,`rgba(${rgb},0.3)`);g.addColorStop(1,`rgba(${rgb},0)`)
   a.fillStyle=g;a.fillRect(0,0,128,128)
   const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace
   return new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-2})
  }
  const N=group('night1'),disc=new T.CircleGeometry(1,24)
  const pool=(x,z,r,rgb)=>{const m=new T.Mesh(disc,mk(rgb));m.position.copy(V(x,FL+.03,z));m.rotation.x=-PI/2;m.scale.setScalar(r);N.add(m)}
  pool(-11.0,73.6,2.4,'110,130,255');pool(-11.0,73.6,1.5,'200,255,40');pool(-8.55,71.7,1.7,'60,255,60')
  const l=new T.PointLight('#a8b8ff',7,6,2);l.position.copy(V(-11.0,FL+1.6,72.8));N.add(l)
  const l2=new T.PointLight('#8aff7a',4,4,2);l2.position.copy(V(-9.0,FL+1.3,71.7));N.add(l2)
 }
 group('sound1')

 // ---- Night (guide section 12): warm pools under the shells and stations, coral and teal under the Pulse Garden, a glow along each bloom pad,
 // three soft lamps. Shown with the Night button only (group night1).
 {
  const pm={}
  const pmat=rgb=>pm[rgb]??=(()=>{
   const cv=document.createElement('canvas');cv.width=cv.height=128
   const a=cv.getContext('2d'),g=a.createRadialGradient(64,64,0,64,64,64)
   g.addColorStop(0,`rgba(${rgb},0.8)`);g.addColorStop(.5,`rgba(${rgb},0.3)`);g.addColorStop(1,`rgba(${rgb},0)`)
   a.fillStyle=g;a.fillRect(0,0,128,128)
   const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace
   return new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-2})
  })()
  const disc=new T.CircleGeometry(1,24)
  const N=group('night1')
  const pool=(x,z,r,rgb)=>{const m=new T.Mesh(disc,pmat(rgb));m.position.copy(V(x,FL+.03,z));m.rotation.x=-PI/2;m.scale.setScalar(r);N.add(m)}
  const lamp=(x,y,z,col,pw,range)=>{const l=new T.PointLight(col,pw,range,2);l.position.copy(V(x,y,z));N.add(l)}
  pool(GX,GZ,3.4,'255,120,90');pool(GX,GZ,2.2,'110,230,230')
  for(const [x,rgb] of [[-17.0,'255,95,184'],[-13.4,'182,255,31'],[-9.8,'42,107,255']])pool(x,61.5,1.9,rgb)
  for(const [x,z] of [[-15.2,60.9],[-16.0,63.2],[-16.8,65.5],[-17.1,67.8],[-16.8,70.1],[-16.4,72.4],[-16.3,74.7]])pool(x,z,.8,'255,200,140')
  pool(-10.5,63.4,1.8,'182,255,31');pool(-9.7,68.6,1.7,'80,140,255');pool(-15.7,75.6,2.0,'255,110,190')
  pool(-10.9,76.4,2.4,'170,120,255');pool(-10.9,76.4,1.4,'60,230,200');pool(-8.2,68.9,1.3,'80,140,255')
  lamp(-10.9,8.3,75.6,'#c8b0ff',8,6)
  lamp(-13,8.4,63.5,'#ffbd6a',9,8);lamp(-13,8.4,73,'#ffbd6a',9,8);lamp(GX,FL+2.0,GZ,'#ff8a6a',7,6);lamp(-15.7,8.3,75.2,'#ffc0e0',8,6)
 }
 group('sound1')

 // =====================================================================================================
}
