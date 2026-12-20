import {Facets,V,sin,cos,tau,ink,cream,gold,aqua,pink,violet,steel,rng,palette,group,ticks,finish,line,hoop,arch,face,sign,print,model,cinema,rack,showcase,block} from './kit.mjs'

export function tree(b,x,y,z,h,c='#1c9985'){
  b.drum(x,y,z,h*.09,h*.055,h*.72,'#673943',7)
  for(let i=0;i<8;i++){
    const a=i*tau/8
    const p=t=>V(x+cos(a)*t*h*.39,y+h*(.69+.16*sin(t*4)+.09*i/8),z+sin(a)*t*h*.39)
    b.line(p,t=>h*(.017+.092*sin(t*Math.PI)),i%2?c:'#68c99e',5,4)
    b.ball(...p(.84).toArray(),.15,.31,.15,i%2?pink:gold,5,3)
  }
  b.ball(x,y+h*.88,z,h*.15,h*.2,h*.15,c,6,4)
}
export function person(g,x,z,kind=0,color=pink,scale=1){
  const actor=group(g,x,0,z),b=new Facets()
  actor.scale.setScalar(scale)
  const suit=kind===2
  for(const k of [-1,1]){
    b.ball(k*.15,.16,0,.13,.18,.23,ink,6,4)
    b.drum(k*.15,.23,0,.085,.11,.4,steel,5)
    line(b,[[k*.25,.97,0],[k*.37,.8,.07],[k*.37,.75,.21]],.077,color)
    b.ball(k*.37,.75,.21,.11,.1,.1,cream,6,4)
  }
  b.drum(0,.48,0,suit?.62:.33,.23,.62,color,9)
  b.drum(0,.61,0,suit?.56:.32,suit?.51:.31,.06,gold,9)
  b.drum(0,1.04,0,.28,.33,.08,ink,9)
  face(b,0,1.39,0,suit?.69:.4,kind===1?aqua:color)
  if(kind===1){
    b.box(0,.95,.23,.26,.18,.04,cream)
    b.drum(0,1.59,0,.46,.37,.12,'#ff842d',10)
  }else{
    for(const k of [-1,1])line(b,[[.13*k,1.6,0],[.29*k,1.81,.02],[.19*k,1.96,.05]],.045,gold)
    b.ball(0,1.69,0,.09,.15,.12,aqua,6,4)
  }
  if(suit){
    hoop(b,0,1.46,0,.83,.58,.058,gold)
    b.box(0,1.01,.4,.35,.1,.12,ink)
    for(let i=-2;i<=2;i++)b.drum(i*.18,1.83,0,.14,.02,.65-.1*Math.abs(i),gold,5)
  }
  finish(actor,b,'Park resident')
  return actor
}
export function cart(g,x,z,c=gold,goods=true){
  const m=group(g,x,0,z),b=new Facets()
  b.box(0,.32,0,.87,.23,1.34,ink);b.box(0,.2,0,.73,.065,1.16,aqua)
  b.box(0,.55,0,.86,.35,1.25,c)
  for(const k of [-1,1])line(b,[[k*.36,.54,-.46],[k*.36,1,-.71]],.052,steel)
  b.box(0,1,-.71,.87,.1,.11,ink)
  if(goods)for(let i=0;i<3;i++)b.box((i-1)*.24,.85,.06,.21,.4+i*.09,.65,palette[(i+2)%6])
  finish(m,b,'Hover trolley');return m
}
function theatre(g,b){
  const wine='#710d26',red='#b42142'
  for(let i=-12;i<=12;i++){
    const h=5.7+.32*cos(i*4)
    b.drum(i*.62,0,-7.1,.49,.33,h,i%2?wine:'#420c24',8)
  }
  for(const k of [-1,1]){
    line(b,[[k*1.7,6.8,-.25],[k*4.9,6.1,-.3],[k*6,3.7,0],[k*6.4,.35,.25]],1.19,wine)
    for(let i=0;i<4;i++){
      const x=k*(3+i*.85),y=5.8-i*.76
      b.ball(x,y,.88,.68,.33,.21,gold,8,4);b.ball(x,y,1.09,.13,.3,.09,ink,5,4)
    }
    for(let i=0;i<7;i++){
      const a=i*.181
      b.drum(k*4.45*sin(a),5.98-2.55*(1-cos(a))-(i%2?.82:.48),.17,.03,.35,i%2?.95:.58,cream,6)
    }
    b.box(6.85*k,2.1,4.1,2.2,4.2,.3,wine)
    for(const i of [0,1])print(g,['Sillfang','Tanglegrin','Tarbelly','Goop-Gasp'][i+(k>0?2:0)],6.85*k,1.16+i*1.98,4.28,1.88,1.88)
    block(g,k*6.1,0,3,2.4)
    block(g,k*6.85,4.1,2.2,.3)
  }
  b.ball(0,6.6,0,1.3,1.1,1.2,wine,10,6)
  for(const i of [-1,0,1]){
    b.ball(i*.54,6.7+.4*(1-Math.abs(i)),1.08,.27,.31,.12,gold,6,4)
    b.ball(i*.54,6.7+.4*(1-Math.abs(i)),1.19,.07,.17,.07,ink,5,4)
  }
  b.drum(0,0,0,4.9,4.8,.74,wine,36,.62);b.drum(0,.74,0,4.93,4.93,.12,gold,36,.62)
  for(let i=0;i<=24;i++){
    let a=i*Math.PI/24;b.ball(4.85*cos(a),.48,3.07*sin(a),.09,.09,.09,cream,7,4)
  }
  const mab=model(g,'mab',0,.87,0,3.6,3.82)
  ticks.push(t=>{mab.rotation.y=.58*sin(t*1.32);mab.position.y=.89+.18*(1+sin(t*2.64))})
  block(g,0,0,9.7,6.1)
  print(g,'vendor-milktooth-ring',-4.9,1.7,2.56,1.75,1.75)
  sign(g,'MAB   /   THE SIX GRINS',0,.53,3.23,4.4,.55,gold)
}
function goo(g,b){
  const slime='#affc23',iron='#152935'
  for(let j=0;j<5;j++){
    let z=8-j*2.74
    arch(b,z,6.42,6.6,iron,.73)
    arch(b,z+.42,6.42,6.6,j%2?'#aa5027':'#426270',.48)
    for(const k of [-1,1]){
      b.box(5.5*k,.52,z,1.85,1,2.75,iron)
      b.box(5.5*k,1.06,z,1.58,.13,2.75,slime)
      b.box(5.5*k,1.11,z,1.93,.23,.18,steel)
      b.ball(k*4.5,4.83,z,.4,.18,.28,cream,7,3)
      for(let i=0;i<3;i++){
        const x=k*(3.3+rng()*1.7)
        const len=.3+rng()*1.8
        b.drum(x,5.3-len,z,.052,.33,len,slime,6)
        b.ball(x,5.3-len,z,.12,.2,.14,slime,6,4)
      }
    }
  }
  for(const k of [-1,1]){
    block(g,5.6*k,2,2.25,14)
    const flow=group(g,5.5*k,1.18,0),f=new Facets()
    for(let i=0;i<21;i++)f.ball(rng()-.5,0,-4+rng()*11,.21,.14,.25,i%2?cream:'#43c844',5,3)
    finish(flow,f,'Flow')
    ticks.push(t=>flow.position.z=sin(t*.74))
  }
  b.ball(4.73,3.44,3,2.13,2.38,2,iron,12,7)
  for(const i of [-1,1]){
    b.ball(4.49+i*.57,3.8,4.82,.23,.19,.25,gold,8,5)
    line(b,[[4.1+i*.36,4.9,4.3],[4.53+i*.55,4.22,4.8]],.11,slime)
  }
  line(b,[[4,4,3],[3,5.2,4],[1.6,4.72,4]],.65,iron)
  for(let i=0;i<4;i++)b.line(t=>V(1.7-.85*t,4.9-t*t*.88,3.47+i*.37),.19,iron,5)
  for(let i=0;i<12;i++)for(const k of [-1,1])line(b,[[0,.09,i-3],[.72*k,.09,i-2.57]],.06,gold)
  model(g,'gloop',-5.45,1.16,2,2.5,2.2)
  print(g,'vendor-gunkworks-kit',-5.49,2.5,5.69,2,2)
}
function mech(g,b){
  const blue='#2244aa',hot='#ffba19'
  arch(b,1,4.9,5,blue,.84)
  for(const k of [-1,1]){
    line(b,[[4.5*k,3.9,.8],[6.4*k,5.8,.84],[3*k,6.8,1]],.51,hot)
    b.ball(6.4*k,5.8,.8,.74,.74,.74,blue,7,5)
    for(let j=0;j<4;j++){
      b.box(4.82*k,.68+j*.98,1.75,1.42,.62,.48,hot)
      b.box(4.82*k,.68+j*.98,2.01,1.06,.08,.03,ink)
    }
    block(g,4.85*k,1,2,2.4)
  }
  b.ball(0,5.71,1,2.51,1.72,1.02,hot)
  for(let i=-1;i<=1;i++){
    b.ball(i*1.28,5.86,1.97,.56,.55,.32,ink)
    b.ball(i*1.28,5.86,2.25,.33,.34,.12,pink)
  }
  model(g,'gamepad',0,2.82,2,3.9,1.66)
  const h=group(g,-3.14,1.83,4.24),f=new Facets()
  b.drum(-3.14,0,4.24,1.08,.93,.59,steel,8)
  block(g,-3.14,4.24,2,2)
  face(f,0,0,0,.89,aqua)
  for(let i=-4;i<=4;i++)f.drum(0,i*.21,0,1.08,1.08,.02,aqua,14)
  h.add(f.mesh('Signal projection',.55))
  ticks.push(t=>{h.rotation.y=sin(t)*1.03;h.position.y=1.84+.25*sin(t*1.9)})
}
function ride(g,b,r){
  if(r.id==='R1'){
    for(const x of [-4,0,4]){
      const c=palette[1+x/4]
      for(const i of [-1,1]){
        hoop(b,x+i,.76,0,.69,.69,.137,ink)
        hoop(b,x+i,.76,0,.5,.5,.04,c)
      }
      line(b,[[x-1,.76,0],[x+.2,.76,0],[x-.3,1.64,0],[x-1,.76,0],[x+1,1.43,0],[x+1,.76,0]],.103,c)
      b.box(x-.3,1.74,0,.65,.17,.35,ink)
      b.box(x+1,1.59,0,.1,.15,1.2,c)
    }
  }else if(r.id==='R2'){
    for(const [x,c] of [[-3,gold],[3,aqua]]){
      b.box(x,.92,0,3,1,3.7,c);b.box(x,1.53,.96,2.8,.39,1.5,c)
      b.box(x,1.1,1.9,1.31,.36,.19,ink)
      for(const i of [-1,1]){
        b.ball(x+i,1.25,1.9,.28,.24,.12,cream)
        for(const j of [-1,1])b.ball(x+i*1.51,.63,j*1.27,.4,.61,.65,ink,8,6)
        line(b,[[x+i*1.29,1.37,.72],[x+i*1.29,2.57,0],[x+i*1.29,2.57,-1.44],[x+i*1.29,1.3,-1.44]],.11,steel)
      }
      b.box(x,2.53,-.53,2.54,.14,1.86,c)
    }
    model(g,'claw',0,3.4,-2,4,3.4)
  }else{
    const m=group(g,0,4,1),f=new Facets()
    f.ball(0,0,0,3.31,.57,1.37,'#ef6631',10,6)
    f.ball(0,.35,0,1.13,.76,1.14,aqua)
    for(const i of [-1,1])hoop(f,2.74*i,-.31,.61,.91,.79,.18,aqua,.3)
    finish(m,f,'Banking skiff')
    ticks.push(t=>{m.rotation.z=sin(t*.91)*.16;m.position.y=4.31+.37*sin(t)})
    print(g,'vendor-glidebay',0,1.55,0,5,2.42)
  }
  block(g,0,0,11,4)
}
function creature(b,x,c){
  face(b,x,1.46,.4,1.03,c)
  for(const i of [-1,1])b.drum(x+.48*i,2,.4,.24,.035,1.17,c,5)
  b.drum(x,0,.4,.84,.66,1.28,c,7)
}
function accents(g,b,r){
  const id=r.id,c=r.accent
  if(id==='S3')goo(g,b)
  if(id==='L1')theatre(g,b)
  if(id==='G1')mech(g,b)
  if(id.startsWith('R'))ride(g,b,r)
  if(id==='SD'){
    sign(g,'BONE & STONE    /    DIG KITS',0,3.96,-7,8,.92,c)
    for(let i=0;i<9;i++){
      const x=(i-4)*1.31
      b.box(x,.93,-6,1.23,1.84,1,i%2?steel:'#bd632f')
      b.ball(x,1.24,-5.5,.42,.44,.08,c,6,4)
    }
    block(g,0,-6,12,1)

    b.ball(3.7,2,0,2.6,1.44,1.24,'#a26533')
    line(b,[[4,2,0],[2,3.6,0],[-1,5,0],[-4,5.7,0]],.73,c)
    face(b,-4,5.38,0,1.4,c)
    for(let i=0;i<8;i++)b.drum(2.6-i*.83,4.01+i*.34,0,.48,.01,.85,'#f26338',5)
    for(const x of [2.6,4.85])for(const z of [-.6,.65])b.drum(x,0,z,.48,.4,1.74,'#a26533',7)
    block(g,3.7,0,5.2,2.6)
  }
  if(id==='A2'||id==='S7'||id==='S5'||id==='A4'){
    for(const k of [-1,1]){
      for(let j=0;j<8;j++){
        const x=k*(4.7+rng()*1.87),z=rng()*9-3
        if(id==='A4')tree(b,x,0,z,3+rng()*3)
        else if(id==='S5')b.ball(x,1,z,1.61,1+rng()*3,1.5,j%2?'#82442c':'#442942',6,4)
        else b.drum(x,0,z,.8,.06,1.5+rng()*4.72,[c,'#638cf5','#ab65fd'][j%3],5)
      }
      block(g,5.7*k,1.5,3.1,11)
    }
    if(id==='S5'){
      b.ball(0,5.91,0,7.62,1.62,3.37,'#6e4337',10,5)
      sign(g,'MATT’S   •   GARAGE',0,4.45,2.23,5,.83,gold)
    }
    if(id==='S7')for(let i=0;i<6;i++)hoop(b,0,2,i*1.9-3,6.28,4.4,.122,i%2?aqua:'#538fef')
    if(id==='A4')sign(g,'STAND-IN    /    RECAST',0,3.65,1.8,4,.56,gold)
  }
  if(id==='S8'||id==='L3')for(let i=0;i<3;i++){
    const x=3.64*(i-1)
    hoop(b,x,3,0,2.12,2.28,.18,i%2?c:pink)
    const bead=group(g),f=new Facets()
    f.ball(0,0,0,.45,.32,.45,aqua)
    finish(bead,f,'Run')
    ticks.push(t=>bead.position.set(x+cos(i+t*2)*2.12,3+sin(i+t*2)*2.28,0))
  }
  if(id==='SHOW'||id==='A3'||id==='L5'){
    for(let i=0;i<3;i++){
      const actor=group(g,(i-1)*3.67,0,0),f=new Facets()
      creature(f,0,palette[i]);finish(actor,f,'Show unit')
      if(id==='SHOW')ticks.push(t=>actor.rotation.y=sin(t*2+i)*.62)
      block(g,actor.position.x,0,2.1,2.5)
    }
  }
  if(id==='L6'||id==='S4'){
    for(let i=0;i<7;i++)arch(b,i*1.6-3,5.7,5.84,i%2?pink:gold,.133)
    for(let i=0;i<3;i++)print(g,'vinyl0'+(i+(id==='L6'?1:4)),0,4.81,6-3*i,7,1.41)
  }
  if(id==='GX'){
    for(const x of [-4.6,4.6]){
      b.box(x,.95,0,1.86,1.9,1.83,ink)
      b.box(x,2,0,1.76,1.35,1.57,r.base)
      b.box(x,2,.81,1.53,1.02,.03,aqua)
      for(let i=0;i<4;i++)b.ball(x-.6+i*.4,1.42,1,.14,.13,.14,palette[i],6,4)
      block(g,x,0,2,2)
    }
    sign(g,'E   •   ECHO RECALL',0,3.37,0,5.3,.82,gold)
  }
  if(id==='L1'){
    // Return wings screen the stage from the adjacent aisle.
    for(const k of [-1,1]){
      b.box(k*6.93,2.93,8.2,4.37,5.86,.41,r.base)
      block(g,k*6.93,8.2,4.37,.41)
    }
    sign(g,'SHOW    /    BYPASS →',0,4.98,8.47,6.29,.63,gold)
  }
  const hero={S2:'crayons',A1:'compact',S6:'fort',L2:'harp',L3:'windup',S8:'rail',A4:'hatch',GX:'gamepad',S4:'skycity',L5:'ollo',SHOW:'drums'}[id]
  if(hero){
    const m=model(g,hero,0,.56,id==='SHOW'?2:0,4,2.89)
    ticks.push(t=>m.rotation.y=sin(.82*t)*.6)
    b.drum(0,0,id==='SHOW'?2:0,2.35,2.17,.56,r.base,18)
    block(g,0,id==='SHOW'?2:0,4.7,4.7)
  }
  const art={S5:'gearbench',L2:'patchbay-mini-synth',S6:'first-play',A1:'orbitloom-kit',G1:'core-pulse-duet',A4:'terrain-camp',S7:'sipzip-line',L4:'foodline'}[id]
  if(art)print(g,'vendor-'+art,5,2.2,3.11,3.56,3.45)
  if(id==='S7'||id==='L4'||id==='S8')cinema(g,({S7:'sipzip',L4:'moonmilk',S8:'blueberry'})[id],0,4.93,-4.79,5)
}
export function district(g,b,r){
  const {id,base,accent:c}=r
  b.box(0,.013,0,18.4,.026,16.4,base)
  for(let i=0;i<=8;i++)b.box(0,.036,8-i*2,18,.014,.04,steel)
  for(const s of [-1,1]){
    b.box(s*8.95,.046,0,.137,.028,16,c)
    b.box(8.66*s,2.83,-7.75,1,5.66,.46,ink)
  }
  b.box(0,2.84,-7.82,16.75,5.68,.34,base)
  block(g,0,-7.82,18,.47)
  const side=group(g,-1.13,0,0)
  side.rotation.y=Math.PI/2;side.userData={side:true,deck:r.level}
  const f=new Facets();rack(side,f,r);finish(side,f,r.name+" package rack")
  showcase(g,b,r)
  if(r.logo)print(g,r.id,0,5.35,-7.36,8.05,2.3)
  sign(g,r.id+'   /   '+r.name.toUpperCase(),0,6.52,8.02,9.75,.89,c)
  for(const s of [-1,1]){
    line(b,[[4.7*s,6.93,8],[4.7*s,7.78,8]],.043,gold)
    b.drum(7.97*s,0,7.88,.44,.34,1.34,ink,8)
    b.drum(7.97*s,1.3,7.88,.44,.44,.14,c,8)
  }
  accents(g,b,r)
}
