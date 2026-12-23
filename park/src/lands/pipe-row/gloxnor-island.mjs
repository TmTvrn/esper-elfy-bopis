// The Gloxnor creature island in the Goo Sluice.
import {PI,L} from './goo-plates.mjs'
import {cos,sin,ctx} from '../../core/scene-context.mjs'
import * as T from 'three'

// Gloxnor shares the theatre tank and its pipework. Bake colour by facet so the underside
// of the hand stays legible against the dark vault, even without local lights.
export function gloxnor(group){
  const pos=[],rgb=[]
  const plum=0x8a2fae, bruise=0x61207f, shadow=0x35104c, lime=0xa8ff20, acid=0x75d70e, gold=0xffb541
  const lav=0xbd62d8, deep=0x1c0628, ivory=0xfff0aa, limeHi=0xf3ff8e, emDeep=0x329e1c
  // Sections run down, toward the viewer, or across the room. The last
  // two dimensions are radii in the section plane.
  function shell(rows,axis='y',n=8){
    let prev
    for(const [x,y,z,w,d,c] of rows){
      const ring=Array.from({length:n},(_,j)=>{
        const a=2*PI*(j+.5)/n,u=w*cos(a),v=d*sin(a)
        return axis==='y'?[x+u,y,z+v]:axis==='z'?[x+u,y+v,z]:[x,y+u,z+v]
      })
      if(prev) for(let j=0;j<n;j++){
        const k=(j+1)%n,a=2*PI*k/n
        const brightness=.69+.23*(axis==='z'?sin(a):-sin(a))-.12*cos(a)
        const col=new T.Color(c).multiplyScalar(brightness)
        for(const p of [prev[j],prev[k],ring[k],ring[k],ring[j],prev[j]]){
          pos.push(p[0]-34,p[1],-18-p[2]);rgb.push(col.r,col.g,col.b)
        }
      }
      prev=ring
    }
  }
  const part=(shape,x,y,z,w,h,d,c,roll=0,lit=false)=>ctx.put(shape,...L(x,y,z),w,h,d,c,0,0,roll,lit)
  const lump=(...args)=>part('round',...args)
  // Translucent-look lime drip bead with a bright specular catchlight pip at the teardrop crown.
  const beadPip=(x,y,z,r)=>{
    part('seed',x,y,z,r*.88,r*1.28,r*.88,0xdcff30,0,true)
    part('seed',x-.02,y+r*.32,z-r*.72,r*.34,r*.44,r*.24,0xfcffc6,0,true)
  }
  function leak(x,y,z,h,r){
    const end=y-h
    shell([[x,y,z,r*1.8,r],[x,y-h*.19,z,r*.64,r*.55,lime],
      [x,end+r*1.4,z,r*.33,r*.32,acid],[x,end+r*.65,z,r*.7,r*.68,lime],
      [x,end+r*.23,z,r*.53,r*.51,lime],[x,end,z,0,0,acid]],'y',7)
    // Specular translucent-lime catchlight on the terminal hanging bead
    part('seed',x-.018,end+r*.62,z-r*.62,r*.28,r*.42,r*.20,0xfbffbe,0,true)
  }
  // Broken laminated slag. Distort the shared stone template before computing
  // facet normals, then bake a cool skylight and a green bounce from the vat.
  const stone=new T.IcosahedronGeometry(1,1).attributes.position
  const yaw=.47, co=cos(yaw), si=sin(yaw)
  const skull=(u,y,d)=>[-3.37+co*u+si*d,y,6.56+si*u-co*d]
  function crust(center,w,h,d,c,roll=0,face=false,rough=.08){
    const [x,y,z]=center, corners=[], colour=new T.Color(c)
    for(let j=0;j<stone.count;j++){
      const a=stone.getX(j), b=stone.getY(j), e=stone.getZ(j)
      const r=1+rough*sin(7*a+11*b+4*e+x*24+y)
      const u=(w*a*cos(roll)-h*b*sin(roll))*r,v=(w*a*sin(roll)+h*b*cos(roll))*r
      corners.push(new T.Vector3(x+(face?co*u-si*d*e*r:u),y+v,z+(face?si*u+co*d*e*r:d*e*r)))
      if(corners.length!==3)continue
      const n=T.Triangle.getNormal(...corners,new T.Vector3())
      const sky=Math.max(0,n.y*.78-n.z*.54-n.x*.3)
      const lip=Math.max(0,n.x*.72+n.y*.55+n.z*.42)**5
      const bounce=Math.max(0,-n.y)**3
      for(const p of corners){
        const k=.32+sky*.78+.14*(p.y-y)/h
        pos.push(p.x-34,p.y,-18-p.z)
        rgb.push(colour.r*k+.16*lip,colour.g*k+.035*lip+.035*bounce,colour.b*k+.22*lip+.008*bounce)
      }
      corners.length=0
    }
  }
  const carve=(u,y,d,w,h,l,c,a=0,r)=>crust(skull(u,y,d),w,h,l,c,a,true,r)
  crust([-4.13,2.83,8.14],1.76,1.79,1.98,bruise)
  crust([-3.88,3.74,7.96],1.47,1.32,1.59,plum)
  // Mountain of shoulders broken by seams of trapped slime.
  for(let i=0;i<7;i++){
    const a=(i-3)*.41
    crust([-3.87+1.42*sin(a),3.56+1.07*cos(a),7.35+.15*sin(7*a)],.53,.49,.83,i%2?plum:bruise,-a)
  }
  // The raised elbow loads onto the shoulder. Keep the underside above
  // 3.4 m inside the aisle and recess the fingertips to show the wrist.
  shell([[-3.55,3.42,8.16,1.11,1.28],[-2.76,3.97,8.12,1.24,1.32,bruise],
    [-2.14,4.51,8.04,1.01,1.26,plum],[-1.41,4.56,7.72,.85,1.08,bruise],
    [-.75,4.67,7.04,.77,1.04,plum],[.18,4.81,6.46,.62,.74,bruise]],'x')
  crust([-1.93,4.63,7.86],.92,.91,1.22,plum)
  crust([-.94,4.73,7.16],.83,.78,1.01,plum)
  crust([.06,4.64,6.4],1.31,.67,1.06,bruise,-.08)
  for(let i=0;i<4;i++){
    const x=-.99+.75*i,z=5.11+.19*i+.14*cos(i*2),y=4.04+.16*sin(i*2.4),root=x*.72
    shell([[root,4.64,6.62,.38,.44],[root,4.67,6.11,.43,.46,bruise],
      [x,4.56,z+.33,.39,.44,plum],[x,4.37,z,.33,.42,shadow],
      [x,y+.12,z-.12,.28,.27,bruise],[x,y,z-.14,.18,.14,deep]],'z')
    crust([x,4.52,z+.16],.39,.43,.44,plum,-.16)
    crust([x,y+.17,z-.11],.32,.32,.34,bruise)
    const tip=Math.max(3.36,y-.7)
    crust([x,y+.4,z-.12],.4,.37,.42,i%2?plum:bruise,0,false,.05)
    shell([[x,y+.14,z-.36,.17,.14,0xc4621c],[x,y+.02,z-.52,.255,.22,0xffa62c],
      [x-.02,(y+tip)/2-.1,z-.55,.15,.14,0xffbc48],[x-.05,tip,z-.5,0,0,0xffe08a]],'y',5)
    if(i===3)continue
    // A taut slime string sags from fang to fang, in front of the webbed palm.
    shell(Array.from({length:7},(_,j)=>{const t=j/6,bow=Math.sin(PI*t),r=.12-.075*bow
      return [x+.75*t,y+.1-.36*bow,z-.5+.15*t,r,r*.6,j%3?lime:acid]}),'x',6)
    leak(x+.3,y-.24,z-.44,.3+.12*(i%2),.085)
    // The scalloped lower web thins into a liquid pendant.
    const web=[]
    for(let j=0;j<=10;j++){
      const t=j/10,bow=Math.sin(PI*t)
      web.push([x+.75*t,4.43-.29*bow,z+.12+.15*t,.3-.15*bow,.2-.08*bow,j<3?acid:lime])
    }
    shell(web,'x',7)
    leak(x+.375,4.2,z+.05,[.78,.95,.6][i],.19)
    leak(x+.13,4.3,z-.14,[.3,.42,.24][i],.1)
  }
  crust([-1.07,4.28,6.34],.54,.43,.56,plum,.36)
  shell([[-1.08,4.45,6.3,.36,.39],[-1.43,4.14,6.01,.34,.34,bruise],
    [-1.56,3.86,5.9,.23,.24,shadow],[-1.54,3.62,5.94,.14,.13,deep],[-1.39,3.51,6.04,0,0,shadow]])
  leak(-1.23,4.23,5.89,.70,.084)

  // Tilt the entire skull toward the arriving cart, including its bite.
  carve(0,3.68,.08,1.15,1.2,1.11,bruise)
  carve(0,4.12,.5,.87,.86,.77,plum)
  carve(0,2.91,1.01,.73,.37,.34,deep)
  carve(0,2.66,1.04,.75,.32,.41,bruise)
  carve(0,3.19,1.06,.63,.25,.37,plum)
  for(const s of [-1,1]){
    carve(.75*s,3.27,.63,.37,.73,.43,bruise,-s*.23)
    carve(.68*s,3.43,.96,.42,.21,.36,plum,s*.51)
    carve(.417*s,3.62,1.07,.42,.29,.29,deep,s*.39)
    lump(...skull(s*.391,3.616,1.34),.255,.142,.09,0xff6a00,s*.4,true)
    lump(...skull(s*.369,3.617,1.406),.112,.076,.052,0xffd23a,s*.4,true)
    carve(.455*s,3.89,1.107,.54,.22,.36,plum,s*.43)
    carve(.33*s,4.27,.98,.39,.59,.34,plum,-s*.34)
    for(let j=0;j<3;j++){
      carve((.58+.2*j)*s,4.46-.26*j,.55,.31,.45,.44,j%2?bruise:plum,s*.49,.14)
      carve((.33+.176*j)*s,2.61+.035*j,1.08-.07*j,.23,.26,.24,plum,-s*.26)
    }
    // Two irregular rows of blunt ochre incisors with worn edges.
    for(let j=0;j<4;j++){
      const u=s*(.083+j*.159),bite=2.949-.26*u*u+.021*sin(21*u)
      for(const side of [-1,1]){
        const x=u+(side<0?.021:0),z=1.45-.59*x*x+(side<0?-.03:0)
        shell([[...skull(x,bite+.205*side,z-.107),.077,.067],
          [...skull(x,bite+.145*side,z-.029),.086,.093,0xb58338],
          [...skull(x,bite+.043*side,z),.083,.088,side>0?0xffda68:0xe8b94b],
          [...skull(x,bite+.012*side,z),.058,.064,ivory],
          [...skull(x,bite+.006*side,z),0,0,0xe0ae4b]],'y',7)
      }
    }
  }
  carve(0,3.52,1.18,.205,.34,.218,bruise)
  carve(0,3.37,1.36,.279,.154,.183,plum)
  for(const s of [-1,1])carve(.103*s,3.354,1.52,.057,.073,.035,deep,s*.44)
  // Pointed ears break the skull into a clear cat-fiend silhouette.
  for(const s of [-1,1]) shell([[...skull(.82*s,4.35,.5),.34,.24,bruise],[...skull(1.12*s,4.78,.55),.24,.17,plum],
    [...skull(1.42*s,5.3,.6),0,0,lav]],'y',5)
  // Scalp seam divides around the sockets. Jaw drool rejoins the reservoir.
  for(const s of [-1,1]){
    shell([[...skull(0,4.95,.38),.23,.16],[...skull(.46*s,4.91,.83),.21,.19,lime],
      [...skull(.82*s,4.54,1),.14,.13,acid],[...skull(.97*s,4.22,.93),.12,.12,emDeep],
      [...skull(.95*s,3.92,.97),.088,.105,lime]],'y')
    leak(...skull(.95*s,3.99,.97),s<0?1.18:.71,.089)
  }
  for(const [u,y,d,h,r] of [[-.6,4.55,1.12,.66,.13],[-.24,4.62,1.2,.34,.11],[.36,4.66,1.18,.5,.12],[.72,4.28,1.2,.3,.1]]){
    shell([[...skull(u*.55,4.98,.55),.2,.12],[...skull(u*.9,4.83,.98),.17,.12,lime],[...skull(u,y,d),.13,.1,acid]],'y',7)
    leak(...skull(u,y+.04,d+.03),h,r)
  }
  shell([[-.55,5.42,6.95,.2,.16],[-.7,5.3,6.25,.34,.14,lime],[-.82,4.95,5.82,.26,.1,acid]],'z',7)
  leak(-.82,5.02,5.8,.95,.14);leak(-1.5,5.25,6.1,1.1,.15);leak(.45,4.9,5.75,.6,.11)
  shell([[-3.33,5.11,7.12,.21,.17],[-3.25,5.02,6.19,.29,.16,lime],
    [-2.93,4.68,5.45,.18,.15,acid],[-2.78,4.23,5.27,.08,.086,lime]],'z')
  leak(-2.78,4.3,5.27,.46,.067)
  shell([[-3.15,2.63,5.1,.08,.08],[-2.81,2.57,5.19,.102,.155,lime],
    [-2.45,2.59,5.39,.11,.12,acid]],'x')
  leak(-2.782,2.637,5.11,1.24,.17)
  leak(-3.25,2.72,4.5,.8,.14);leak(-3.95,2.82,4.6,.62,.12)
  leak(-2.479,2.632,5.342,.754,.13)
  // Weight on the rail, with the flood splitting over individual knuckles (flush bevels stay strictly below grin sightline).
  shell([[-4.61,3.34,7.04,.841,.853],[-4.34,2.77,6.36,.809,.707,plum],
    [-3.92,2.169,5.57,.844,.602,bruise],[-3.541,2.031,4.93,.756,.473,plum],
    [-3.48,1.89,4.72,.67,.351,shadow]],'z')
  for(let i=0;i<4;i++){
    const x=-3.926+.362*i
    shell([[x,2.41,4.99,.14,.19],[x+.03,2.26,4.78,.25,.36,plum],
      [x+.09,2.01,4.61,.236,.302,bruise],[x+.12,1.61,4.56,.19,.21,shadow]])
    // Flush blue dorsal knuckle bevel + dark inter-finger shadow crevice for clean 4-knuckle read
    shell([[x+.01,2.39,4.88,.11,.08],[x+.04,2.24,4.66,.13,.09,lav],[x+.08,1.98,4.50,.10,.07,plum]],'z',5)
    if(i<3) shell([[x+.19,2.24,4.76,.042,.12],[x+.23,1.98,4.58,.040,.11,deep],[x+.26,1.66,4.54,.034,.08,deep]],'y',4)
    shell([[x-.924,3.75,6.92,.165,.12],[x-.93,3.422,6.47,.191,.085,lime],
      [x-.425,2.627,5.54,.106,.088,acid],[x-.114,2.51,4.94,.166,.059,lime],
      [x-.074,2.21,4.49,.075,.085,acid],[x-.032,1.65,4.44,.054,.052,lime]],'z',6)
    part('seed',x-.07,2.18,4.40,.028,.075,.022,0xf6ff9e,0,true)
  }
  // Flat lime curtain that thins into a bead; width runs across the aisle, thickness along it.
  const sheet=(x,y,z,w,len,th=.07,ax=0)=>{
    const end=y-len
    shell([[x,y,z,w,th*.55,lime],[x,y-len*.35,z,w*.9,th,acid],[x+ax*.5,y-len*.72,z,w*.72,th*1.2,lime],
      [x+ax,end+.13,z,w*.46,th*1.5,acid],[x+ax,end,z,0,0,lime]],'y',8)
    beadPip(x+ax-w*.35,end+.1,z-th,.038);beadPip(x+ax+w*.4,end+.18,z-th,.032)
  }
  // Residue settles only on the tank skin, the pan and the rim ledge, never on the dry lane.
  const splat=(x,z,r,y=1.345)=>{lump(x,y,z,r,.022,r*.78,0x9dec16,0,true);lump(x+r*.2,y+.012,z-r*.1,r*.5,.02,r*.38,0xd4ff3c,0,true)}
  // Upper arm: the forearm runs back along the west wall over the tubs to a knobbed elbow.
  shell([[-4.95,3.0,10.75,.5,.55,bruise],[-4.92,3.2,9.7,.68,.72,plum],[-4.82,3.34,8.7,.8,.84,bruise],
    [-4.62,3.36,7.95,.92,.92,plum]],'z',8)
  shell([[-4.93,3.63,10.6,.13,.1,lav],[-4.9,3.9,9.7,.2,.14,lav],[-4.78,4.08,8.7,.22,.15,lav],[-4.6,4.14,8.0,.2,.14,plum]],'z',5)
  lump(-4.98,3.0,10.9,.58,.54,.54,0x55206e)
  for(let i=0;i<4;i++){
    const z=8.3+i*.78
    part('stone',-4.9+.03*i,3.72+.08*(i%2)+.1*i*.4-.02*i,z,.14,.36,.14,i%2?0x74309a:lav)
  }
  // Slime ropes and sheets sliding off the arm onto the tank
  sheet(-4.4,2.6,9.75,.2,1.15,.08)
  sheet(-5.1,2.55,10.1,.16,1.0,.07)
  leak(-4.75,2.56,8.4,.95,.09)
  splat(-4.4,9.75,.38);splat(-5.1,10.1,.3);splat(-4.75,8.4,.3)
  // The rail hand digs claws into the goo, each finger its own hook
  for(let i=0;i<4;i++){
    const x=-3.926+.362*i+.1
    shell([[x,1.78,4.55,.14,.19,0xc4621c],[x+.01,1.6,4.44,.19,.2,0xffa62c],[x+.01,1.32,4.3,.11,.12,0xffbc48],[x,1.06,4.24,0,0,0xffe08a]],'y',5)
  }
  for(const x of [-3.72,-3.36,-3.0]) sheet(x,2.0,4.4,.15,.62,.06)
  splat(-3.5,4.2,.42);splat(-3.0,4.35,.3)
  // Fold the west falls around the pipe lips, neck them down, then
  // fan them into the foam. Keep the two falls beside Quiver Glop narrow.
  for(const [i,z] of [9.9,11.9,13.6,15,16.15,17.1].entries()){
    const w=i===1||i===2?.158:.32-.023*i
    const flow=[[4.41,-3.04,.94],[4.23,-2.91,1.08],[3.93,-2.79,.93],
      [3.54,-2.73,.74],[2.26,-2.72,.57],[1.62,-2.71,.72],[1.42,-2.7,1.12],[1.33,-2.69,1.74]]
    for(let j=0;j<4;j++){
      const f=(j-1.5)*.51
      shell(flow.map(([y,x,r],k)=>[x+.05*sin(i+j*2+k*.71),y,z+w*f*r,
        w*.47*r,w*.42*r,[emDeep,acid,lime,emDeep][j]]),'y',7)
    }
    leak(-2.79,3.98,z-w*.87,.48+.55*sin(i)**2,.06)
    splat(-2.72,z,w*1.72)
  }
  // Pipes shed wide sheets into the west tank
  sheet(-3.64,2.55,9.2,.3,1.2,.1)
  for(let i=0;i<3;i++) sheet(-3.0,2.85,11.5+i*2.4-.4,.25,1.5,.09)
  splat(-3.64,9.0,.5);for(let i=0;i<3;i++) splat(-3.0,11.1+i*2.4,.42)
  // Bubbling tubs: big glossy bubbles with specular pips
  for(let i=0;i<40;i++){
    const z=2.5+i*.37+.12*sin(i*3.1),x=-2.95-.5*((i*7)%5)-.12*sin(i*1.3),r=.09+.09*sin(i*2.3)**2
    const c=[0xa6f028,0x7fdc1a,0xc8ff3a,0x66c81e][i%4]
    lump(x,1.34+r*.5,z,r,r*.8,r,c,0,true)
    part('seed',x-r*.28,1.34+r*.95,z-r*.55,r*.3,r*.34,r*.2,0xf7ffc0,0,true)
  }
  // Pouring return: pipe mouth with a hand valve and a thicker, brighter stream
  lump(2.54,5.02,5.66,.58,.3,.24,0xa8ff20,0,true)
  sheet(2.54,4.78,4.52,.4,.9,.14)
  part('post',2.54,5.82,7.0,.07,.34,.07,0xffb541)
  part('post',2.54,6.02,7.0,.4,.045,.4,0xd4382a)
  part('post',2.54,6.06,7.0,.09,.06,.09,0xffb541)
  part('box',2.54,6.04,7.0,.7,.04,.06,0xd4382a)
  part('box',2.54,6.04,7.0,.06,.04,.7,0xd4382a)
  splat(2.54,4.2,.52,3.87)
  // Bold flat chevrons painted on the grating, pointing along the walk (replace the old tube ones)
  for(let i=0;i<5;i++) for(const s of [-1,1]){
    const z0=3+i*3.3, dx=-s*.9, dz=1.15, n=Math.hypot(dx,dz), th=Math.atan2(-dx,-dz)
    ctx.put('box',...L(s*.46,.052,z0+.55),.3,.03,n,0xff9a24,0,th,0)
    ctx.put('box',...L(s*.46,.056,z0+.55),.12,.03,n*.92,0xffc45a,0,th,0)
  }
  // Return spout, with a bright multi-tone specular crest and a deep copper catch pan.
  shell([[2.54,4.96,5.72,.38,.23],[2.53,4.92,5.19,.443,.29,acid],
    [2.52,4.69,4.65,.434,.284,lime],[2.51,4.39,4.37,.373,.211,lime],
    [2.5,3.83,4.31,.364,.134,acid]],'z',10)
  // Glossy chartreuse-white outer specular ribbon & deep emerald inner-curve shadow band on the pouring waterfall
  shell([[2.46,5.08,5.68,.11,.05],[2.45,5.05,5.12,.14,.06,limeHi],
    [2.44,4.79,4.54,.13,.06,0xf8ffb6],[2.43,4.42,4.24,.10,.05,limeHi],
    [2.42,3.86,4.19,.09,.04,lime]],'z',5)
  shell([[2.62,4.82,5.68,.12,.06],[2.60,4.75,5.20,.14,.07,emDeep],
    [2.58,4.50,4.72,.13,.06,emDeep],[2.56,3.86,4.42,.11,.05,emDeep]],'z',5)
  shell([[2.54,3.84,4.78,.69,.69],[2.54,3.68,4.78,.71,.71,0xf46a23],
    [2.54,3.49,4.78,.381,.381,0x983221],[2.54,3.49,4.78,0,0,0x76221b]],'y',12)
  // Crisp beveled copper catch-pan lip highlight + glowing pooled lime top meniscus
  shell([[2.54,3.86,4.78,.73,.73],[2.54,3.79,4.78,.75,.75,0xff8b38],[2.54,3.74,4.78,.72,.72,0xc84b1e]],'y',12)
  leak(2.37,3.87,4.103,.448,.079)
  beadPip(2.37,3.62,4.07,.044)
  for(let i=0;i<11;i++){
    const z=4.31+i*1.18
    shell([[-2.69,1.63,z,.062,.24],[-2.46,1.681,z,.073,.196,lime],
      [-2.31,1.52,z,.102,.147,acid],[-2.235,1.35,z,.072,.111,lime]],'x')
    leak(-2.226,1.43,z,.32+.42*sin(i*2.1)**2,.105)
  }
  for(let i=0;i<8;i++){
    const z=2.25+1.94*i
    part('box',-2.176,1.05,z,.139,.92,.147,0x42374c,.251)
    for(let j=0;j<6;j++){
      const r=.087+.099*sin(j*2+i)**2,t=z+.21+j*.296,h=.82+.29*sin(i+j*4)**2
      lump(-2.203,h,t,.082,r,r,j%2?0xb6ec0a:0x8bcd08,0,true)
      lump(-2.137,h+r*.47,t-r*.16,.024,r*.22,r*.29,0xfaff94,0,true)
    }
  }
  const mesh=new T.BufferGeometry()
  mesh.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  mesh.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  group.add(new T.Mesh(mesh,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})))
}
