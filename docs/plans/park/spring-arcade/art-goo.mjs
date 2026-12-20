// Art Room (#45) seat: art-goo. Called once from boh.mjs before ctx.finish(). Coordinates: x, height, north (plan metres).
// Studio #12 Quiver Glop and #14 Galltank (keep), #80 black goo "Nightsilk" (rework). All in the Goo Sluice, S3 (x -40..-28, z 18..42).
// The sluice is built in theatre.mjs at plan (-34,0,18): local sluice x/z + (-34, +18) = plan. Authored in sluice-local metres via L().
import * as T from 'three'
import {V,ctx,cos,sin} from './model.mjs'

const L=(x,y,z)=>[x-34,y,z+18]

// A small sky/softbox cube map so glossy black and chrome have something to reflect. Dark, with bright strips,
// so the goo stays black and only the edges and crests flash.
function sky(){
  const faces=[]
  for(let f=0;f<6;f++){
    const c=document.createElement('canvas');c.width=c.height=96
    const a=c.getContext('2d')
    if(f===2){a.fillStyle='#b9d6e0';a.fillRect(0,0,96,96);a.fillStyle='#ffffff';a.fillRect(20,20,56,56)}
    else if(f===3){a.fillStyle='#171126';a.fillRect(0,0,96,96)}
    else{
      const g=a.createLinearGradient(0,0,0,96)
      g.addColorStop(0,'#5a8aa0');g.addColorStop(.48,'#e9dcc0');g.addColorStop(.52,'#1b2a35');g.addColorStop(1,'#0a0f18')
      a.fillStyle=g;a.fillRect(0,0,96,96)
      a.fillStyle='#ffffff';a.fillRect(10+(f*13)%40,14,16,44)
      a.fillStyle='#46e0cf';a.fillRect(62,22,10,30)
    }
    faces.push(c)
  }
  const t=new T.CubeTexture(faces);t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true
  return t
}

export default function build(){
  const {put,group}=ctx
  const G=group('goo0')
  const env=sky()
  const std=(color,o={})=>new T.MeshStandardMaterial({color,envMap:env,roughness:.12,metalness:0,envMapIntensity:1,...o})
  const gooM=std(0x05060a,{roughness:.07,envMapIntensity:1.15})
  const chromeM=std(0xe4edf0,{roughness:.05,metalness:1,envMapIntensity:1.5})
  const pinkM=std(0xff4f98,{roughness:.1,envMapIntensity:.7})
  const pinkLtM=std(0xffb2d3,{roughness:.1,envMapIntensity:.5})
  const eyeM=std(0xfff3fa,{roughness:.05,envMapIntensity:.9})
  const glassM=new T.MeshStandardMaterial({color:0xd3ecd2,transparent:true,opacity:.34,roughness:.05,envMap:env,envMapIntensity:1.2,depthWrite:false})
  const greenM=std(0x86e22a,{roughness:.2,envMapIntensity:.4})

  const sph=new T.SphereGeometry(1,20,14), cyl=new T.CylinderGeometry(1,1,1,28), cube=new T.BoxGeometry(1,1,1)
  const dome=new T.SphereGeometry(1,16,8,0,Math.PI*2,0,Math.PI/2)
  // Mesh in plan coordinates (same mirror as ctx.put).
  const M=(geo,mat,x,y,z,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0)=>{
    const m=new T.Mesh(geo,mat);m.position.copy(V(x,y,z));m.scale.set(sx,sy,sz);m.rotation.set(rx,ry,rz);G.add(m);return m
  }
  // A smooth tapering tube along a plan-space path, with rounded ends: reads as poured, glossy ooze.
  function ooze(pts,r0,r1,mat,segs=32){
    const cv=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)))
    const fr=cv.computeFrenetFrames(segs,false), ring=14, pos=[], idx=[]
    for(let i=0;i<=segs;i++){
      const p=cv.getPointAt(i/segs), r=r0+(r1-r0)*i/segs
      for(let j=0;j<ring;j++){
        const a=j/ring*Math.PI*2, n=fr.normals[i].clone().multiplyScalar(cos(a)).addScaledVector(fr.binormals[i],sin(a))
        pos.push(p.x+n.x*r,p.y+n.y*r,-(p.z+n.z*r))
        if(i<segs){const k=i*ring+j,k2=i*ring+(j+1)%ring;idx.push(k,k2,k+ring,k2,k2+ring,k+ring)}
      }
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals()
    const m=new T.Mesh(g,mat);m.material=mat.clone();m.material.side=T.DoubleSide;G.add(m)
    for(const [i,r] of [[0,r0],[1,r1]]){const p=cv.getPointAt(i);M(sph,mat,p.x,p.y,p.z,r,r,r)}
  }
  const glint=(x,y,z,w,h,d,c,ry=0,rz=0)=>put('seed',x,y,z,w,h,d,c,0,ry,rz,true)
  const CHROME='#f2fbfb', TEAL='#4fe6d4'

  // ======================================================================================================
  // #80 BLACK GOO "Nightsilk": the rework. A second channel on the dry east bank, across the grating from the
  // green tank; the same overhead pipes weep it into a curbed trough that runs into a round glossy pool.
  // Walk clearance: curb x 2.3..3.6 leaves 1.25 m to the shelf runs (plan x -29.0 = local 5.0) and the plates bridge it.
  // ======================================================================================================
  const iron=0x14202e, steel=0x426575, rust=0xbd5738
  const cx=2.95, y0=.4
  // Curb: low iron plinth with a chrome lip, lipped in teal at night.
  const [px,,pz]=L(cx,0,8.75)
  put('box',px,.19,pz,1.3,.38,13.0,iron)                         // plinth z 2.25..15.25
  for(const s of [-1,1]){
    put('box',px+s*.6,.4,pz,.1,.06,13.0,0x2c4256)
    M(cube,chromeM,px+s*.6,.44,pz,.05,.025,13.0)               // chrome lip
  }
  for(const z of [2.3,15.2]){const [,,q]=L(0,0,z);put('box',px,.4,q,1.3,.06,.1,0x2c4256);M(cube,chromeM,px,.44,q,1.2,.025,.05)}
  // The goo surface: a long glossy slab, then rolling mounds so it reads as poured, not flat paint.
  M(cube,gooM,px,.405,pz,1.04,.06,12.9)
  for(let i=0;i<32;i++){
    const z=2.5+i*.41, x=cx+.08*sin(i*1.9), r=.3+.07*sin(i*3.1)**2
    const [X,,Z]=L(x,0,z)
    M(sph,gooM,X,y0+.01,Z,r*1.15,.11+.08*sin(i*2.3)**2,r*1.1)
  }
  // Crest: one wave stands up in the middle of the run and curls towards the aisle.
  {
    const c=[[2.6,.4,7.0],[2.62,.72,7.0],[2.82,1.04,7.0],[3.15,1.16,7.0],[3.42,.98,7.0],[3.5,.7,7.0]].map(p=>L(...p))
    ooze(c,.28,.12,gooM,26)
    const c2=[[2.7,.4,7.55],[2.74,.62,7.55],[2.95,.84,7.55],[3.2,.88,7.55],[3.35,.72,7.55]].map(p=>L(...p))
    ooze(c2,.2,.1,gooM,18)
    const [a,,b]=L(2.95,0,7.0)
    glint(a-.1,1.19,b-.05,.3,.018,.025,CHROME,0,.2)                 // chrome streak along the crest
    glint(a+.18,1.2,b+.0,.3,.025,.05,TEAL,0,-.2)                    // the teal sheen in the swirl
    M(sph,chromeM,a-.24,.56,b-.28,.07,.07,.07)
  }
  // Teal sheen on the surface: sparse lit slivers only.
  for(const [x,z,w] of [[2.75,3.4,.34],[3.3,5.0,.26],[2.85,9.6,.38],[3.25,12.2,.3],[2.8,14.2,.3]]){
    const [X,,Z]=L(x,0,z);glint(X,.468,Z,w,.012,.05,TEAL,.5)
  }
  // Crossing plates: three steel plates with amber guides bridge the trough to the shelf runs.
  for(const z of [4.3,9.9,13.6]){
    const [X,,Z]=L(cx,0,z)
    put('box',X,.425,Z,1.8,.05,.9,steel)
    put('box',X,.455,Z-.36,1.8,.012,.06,rust);put('box',X,.455,Z+.36,1.8,.012,.06,rust)
    for(let i=-2;i<=2;i++)put('box',X+i*.36,.455,Z,.1,.012,.7,0x1c2e3e)
  }
  // Weep from the overhead pipe (x 3.45, underside 4.29): a lump at each collar, a strand, a bead, a falling drop, a ring below.
  {
    const strands=[[3.45,2.9,2.6],[3.45,5.0,3.1],[3.45,8.1,2.3],[3.45,11.4,3.4],[3.45,12.6,2.0],[3.45,14.8,2.8]]
    for(const [x,z0,hang] of strands){
      const [X,,Z]=L(x,0,z0)
      M(sph,gooM,X,4.22,Z,.3,.14,.36)                                   // sagging lump under the pipe
      const top=4.15, bead=hang
      ooze([[X,top,Z],[X+.01,(top+bead)/2,Z],[X,bead+.12,Z]],.085,.042,gooM,10)
      M(sph,gooM,X,bead,Z,.1,.17,.1)                                    // teardrop bead
      glint(X-.03,bead+.04,Z-.08,.025,.07,.02,CHROME)
      const fall=bead-.55-.15*sin(z0)
      M(sph,gooM,X,fall,Z,.055,.09,.055)                                // frozen mid-fall drop
      M(new T.TorusGeometry(1,.14,6,24),gooM,X,.447,Z,.17,.17,.17,Math.PI/2)   // landing ripple
    }
    // One long strand reaches the surface at the crest.
    const [X,,Z]=L(3.3,0,8.8)
    ooze([[X,4.2,Z],[X-.02,3.2,Z],[X,2.2,Z],[X+.01,1.0,Z],[X,.5,Z]],.07,.05,gooM,22)
  }
  // Pool: a round glossy sump at the end of the trough, with a chrome rim and swirl.
  {
    // Sized to leave 1.2 m to the Mutation Station display on the east wall (plan x -29.0, z 33..36).
    const [X,,Z]=L(2.93,0,16.3)
    put('post',X,.19,Z,1.7,.38,1.7,iron)
    M(cyl,gooM,X,.41,Z,.76,.045,.76)
    M(new T.TorusGeometry(1,.035,8,40),chromeM,X,.44,Z,.8,.8,.8,Math.PI/2)
    for(const [r,a0,arc] of [[.6,.3,2.6],[.42,2.9,2.4],[.25,5.0,3.0]]){
      const m=M(new T.TorusGeometry(r,.022,6,28,arc),chromeM,X,.452,Z,1,1,1,Math.PI/2,0,a0);m.rotation.order='XYZ'
    }
    // The rising tongue: a standing wave of black goo with a chrome drop hanging off its crown.
    const t=[[2.9,.4,16.3],[2.8,.9,16.3],[2.93,1.35,16.3],[3.2,1.6,16.3],[3.4,1.5,16.3]].map(p=>L(...p))
    ooze(t,.34,.15,gooM,36)
    const [a,,b]=L(3.38,0,16.3)
    ooze([[a,1.5,b],[a,1.3,b],[a,1.12,b]],.07,.04,gooM,6)
    M(sph,chromeM,a,.98,b,.12,.2,.12)                                   // liquid chrome drop
    glint(a-.04,1.04,b-.1,.025,.08,.02,CHROME)
    glint(X-.1,1.58,Z-.3,.2,.018,.025,CHROME,0,.4)
  }
  // Header plate on a short brass post at the head of the trough, facing the entrance.
  {
    const [X,,Z]=L(3.0,0,2.05)
    put('post',X-.62,.45,Z,.05,.9,.05,0xb0743d);put('post',X+.62,.45,Z,.05,.9,.05,0xb0743d)
    ctx.sign('NIGHTSILK',X,.84,Z,1.2,.26,'#05070c',0,'#dff7f5')
  }

  // ======================================================================================================
  // #12 QUIVER GLOP (keep, goo area only): a pink jelly comma rising from a hooped bucket on the green tank brim.
  // ======================================================================================================
  {
    const [X,,Z]=L(-4.35,0,12.8)
    // Bucket: tapered wood body, two iron hoops, pink pool in the mouth.
    put('post',X,1.5,Z,.64,.36,.64,0x8a5a36)
    for(const y of [1.38,1.62])put('post',X,y,Z,.68,.05,.68,0x5b6b7a)
    M(cyl,pinkM,X,1.69,Z,.27,.03,.27)
    // The tail climbs out of the bucket and hooks over between the two green falls; the head faces the walk (+x).
    const tail=[[-4.35,1.75,12.8],[-4.3,2.2,13.0],[-4.3,2.7,13.2],[-4.3,3.15,13.1],[-4.3,3.42,12.75],[-4.3,3.3,12.45]].map(p=>L(...p))
    ooze(tail,.17,.27,pinkM,40)
    const [hx,hy,hz]=L(-4.3,3.2,12.45)
    M(sph,pinkM,hx,hy,hz,.38,.4,.38)
    M(sph,eyeM,hx+.31,hy+.12,hz-.13,.13,.13,.13);M(sph,eyeM,hx+.28,hy+.13,hz+.15,.11,.11,.11)
    put('seed',hx+.43,hy+.12,hz-.13,.05,.065,.05,'#7a1040');put('seed',hx+.38,hy+.13,hz+.15,.042,.055,.042,'#7a1040')
    M(sph,pinkLtM,hx+.1,hy+.33,hz,.13,.05,.11)                             // gloss on the crown
    glint(hx+.2,hy+.27,hz-.24,.07,.045,.035,CHROME)
    // Drips and a wobble bead keep it "quivering".
    for(const [dz,dy,r] of [[-.35,2.75,.055],[-.5,2.35,.045],[.3,2.0,.05]]){
      const [dx,,dzz]=L(-4.3,0,12.8+dz);M(sph,pinkM,dx,dy,dzz,r,r*1.6,r)
    }
    // Little name stake, facing the walk.
    const [sx,,sz]=L(-3.55,0,12.8)
    put('post',sx,1.6,sz,.05,.6,.05,0xb0743d)
    ctx.sign('QUIVER GLOP',sx+.05,1.9,sz,.95,.21,'#ff4f98',Math.PI/2,'#fff3fa')
  }

  // ======================================================================================================
  // #14 GALLTANK (keep, Gloop display toy): copper tortoise tank with a glass dome of green goo, four taps and a
  // brass neck that pours into a beaker. Stands in the 1 m pocket between the W and I runs (plan x -29..-28.15, z 25.5..26.5).
  // ======================================================================================================
  {
    const cx=-28.58, cz=25.97, brass=0xb0743d, cop=0xb86a3c, gilt=0xffbc53, lime=0x86e22a
    // legs and feet
    for(const sx of [-1,1])for(const sz of [-1,1]){
      put('box',cx+sx*.17,.13,cz+sz*.2,.07,.28,.07,brass,.0,0,sx*.25)
      put('box',cx+sx*.19,.025,cz+sz*.2,.15,.05,.12,brass)
    }
    put('post',cx,.3,cz,.5,.14,.62,cop)                                 // belly band
    put('post',cx,.4,cz,.54,.06,.66,0x7e4426)                           // rivet course
    put('post',cx,.46,cz,.46,.12,.58,cop)
    // glass dome over a goo reservoir
    put('post',cx,.5,cz,.4,.1,.5,lime,0,0,0,false)
    M(dome,glassM,cx,.48,cz,.23,.3,.29)
    M(dome,greenM,cx,.46,cz,.21,.1,.27)
    for(const [dx,dz,r] of [[-.05,-.08,.02],[.06,.05,.026],[0,.11,.018]])M(sph,pinkLtM,cx+dx,.58,cz+dz,r,r,r)
    glint(cx-.05,.7,cz-.05,.06,.015,.03,CHROME)
    // four taps on the aisle side, each with a lime drip
    for(let i=0;i<4;i++){
      const z=cz-.2+i*.133
      put('post',cx-.3,.3,z,.045,.06,.045,gilt,0,0,Math.PI/2)
      put('post',cx-.34,.26,z,.04,.06,.04,gilt)
      put('seed',cx-.34,.2,z,.018,.035,.018,'#86e22a',0,0,0,true)
    }
    // neck: rises at the north end, elbows west, pours into a beaker
    const nx=cx-.02, nz=cz+.33, bright=0xd9a441
    put('post',nx,.56,nz,.13,.62,.13,bright)
    put('post',nx,.88,nz,.17,.06,.17,gilt)
    put('post',nx-.1,.95,nz+.02,.13,.24,.13,bright,0,0,1.25)
    put('post',nx-.21,.93,nz+.02,.19,.07,.19,gilt)
    M(sph,greenM,nx-.21,.58,nz+.02,.03,.34,.03)                         // the stream
    // beaker on the floor
    const bx=nx-.2
    M(new T.CylinderGeometry(1,.9,1,16,1,true),glassM,bx,.12,nz+.02,.09,.24,.09)
    M(cyl,greenM,bx,.07,nz+.02,.08,.12,.08)
    // wall-mounted header on the east wall behind it, facing west
    ctx.sign('GALLTANK',-28.17,1.22,cz,.9,.2,'#0f2a3a',-Math.PI/2,'#c8ff5a')
  }
  // ======================================================================================================
  // Products #155 ASPHALT JELLY (keep the colourful product and logo; preserve the clear case lid, the asphalt-textured
  // base and the yellow clasp). #156 logo / #157 scene are references only (the logo is reused; the scene's people and
  // web furniture are not). Placed in the goo area: the open carry case on a low plinth in the 1 m pocket between the
  // S3/I and S3/E runs, and the five-pad gel "course" laid flat on the floor in front of those runs.
  // ======================================================================================================
  {
    group('goo0')
    const rr=i=>{const v=sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)}
    const pads=[['#9a3cff',-29.55,27.3],['#1fc8ff',-29.85,28.4],['#8cf01f',-29.55,29.5],['#ffa21a',-29.85,30.6],['#ff2d9c',-29.55,31.7]]
    const gel=new Map(pads.map(([c])=>[c,new T.MeshStandardMaterial({color:c,transparent:true,opacity:.86,roughness:.06,envMap:env,envMapIntensity:.8,depthWrite:false})]))
    pads.forEach(([c,x,z],i)=>{
      const m=gel.get(c)
      M(sph,m,x,.028,z,.34,.03,.3)
      for(let k=0;k<5;k++){const a=k*1.2566+i*.7+.3,d=.27+.05*rr(i*5+k);M(sph,m,x+cos(a)*d,.026,z+sin(a)*d,.15+.03*rr(k+i),.026,.14+.03*rr(k*3+i))}
    })
    // violet pad: its south lip curls up into the light (peeling and rerouting)
    M(sph,gel.get('#9a3cff'),-29.55,.12,26.86,.3,.025,.16,-.95)
    // dashed yellow lane markers follow the S bend, seen through the gel
    for(let i=0;i<4;i++)for(let k=0;k<3;k++){
      const [,x0,z0]=pads[i],[,x1,z1]=pads[i+1],t=(k+.5)/3+.0
      put('box',x0+(x1-x0)*t,.06,z0+(z1-z0)*t,.06,.012,.2,'#ffd51a',0,Math.atan2(x1-x0,z1-z0),0)
    }
    // case: charcoal speckled base with five splat-shaped wells and a yellow clasp, on a low plinth
    const cx=-28.7, cz=30.0
    put('box',cx,.27,cz,.5,.54,1.0,0x14202e)
    put('box',cx,.545,cz,.54,.02,1.04,0x426575)
    put('box',cx,.615,cz,.36,.12,.9,0x3b3b44)
    for(let i=0;i<70;i++)put('box',cx+(rr(i)-.5)*.34,.677,cz+(rr(i+99)-.5)*.88,.014,.008,.014,i%3?0x5a5a62:0xb0743d)
    for(let i=0;i<5;i++){
      const z=cz-.36+i*.18
      put('stone',cx,.676,z,.24,.022,.15,0x121216);put('stone',cx+.02,.676,z+.04,.16,.022,.1,0x121216);put('stone',cx-.02,.676,z-.045,.15,.022,.09,0x121216)
    }
    put('box',cx-.18,.62,cz,.045,.09,.16,0xffc61a)                          // yellow clasp
    put('box',cx-.2,.62,cz,.02,.05,.1,0xe0a000)
    // clear hinged lid, fully raised on the east edge
    const lid=new T.MeshStandardMaterial({color:0xdff3f8,transparent:true,opacity:.3,roughness:.05,envMap:env,envMapIntensity:1.2,depthWrite:false,side:T.DoubleSide})
    M(cube,lid,cx+.2,.8,cz,.02,.36,.92,0,0,-.2)
    M(cube,lid,cx+.2,.99,cz,.04,.03,.94,0,0,-.2)                            // top rim
    M(cube,lid,cx+.17,.62,cz,.05,.03,.94)                                   // hinge rim
    // logo header on the east wall: black asphalt-aggregate ASPHALT over five-colour gel JELLY
    const cv=document.createElement('canvas');cv.width=512;cv.height=300
    const a=cv.getContext('2d');a.textAlign='center';a.textBaseline='middle'
    a.fillStyle='#141418';a.fillRect(0,0,512,300)
    a.font='bold 112px Impact, "Arial Black", sans-serif';a.lineJoin='round'
    a.lineWidth=14;a.strokeStyle='#08080a';a.strokeText('ASPHALT',256,84,490);a.fillStyle='#3c3c42';a.fillText('ASPHALT',256,84,490)
    a.fillStyle='#ffc61a';for(const x of [92,236,436])a.fillRect(x-6,28,14,110)
    a.font='bold 150px "Arial Rounded MT Bold", "Arial Black", sans-serif'
    'JELLY'.split('').forEach((ch,i)=>{
      const c=['#ff2d9c','#ffa21a','#8cf01f','#1fc8ff','#9a3cff'][i],x=64+i*96
      a.lineWidth=12;a.strokeStyle='#0a0a0c';a.strokeText(ch,x,214);a.fillStyle=c;a.fillText(ch,x,214)
      a.fillStyle='rgba(255,255,255,.45)';a.fillRect(x-30,178,36,10)
    })
    const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
    const lg=new T.Mesh(new T.PlaneGeometry(1.5,.88),new T.MeshBasicMaterial({map:tex}))
    lg.position.copy(V(-28.17,2.7,30.0));lg.rotation.y=-Math.PI/2;G.add(lg)
  }
  // Night: a teal edge line along the black goo curb, nothing else.
  {
    const gn=group('night0')
    const [X,,Z]=L(cx,0,8.75)
    for(const s of [-1,1])put('box',X+s*.63,.43,Z,.025,.02,13.0,0x2fd0c0,0,0,0,true)
    group('goo0')
  }
}
