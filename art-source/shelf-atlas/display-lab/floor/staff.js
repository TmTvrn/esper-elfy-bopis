// Freight and crew wing. Positive Z runs from the clock-in hall to the truck.
// Keep the two store openings and the central cart lane clear on every pass.
const pi = Math.PI, side = pi / 2
const ink = '#211d47', dark = '#342b58', skin = '#ffe7bb', paper = '#fff6d8', wood = '#d18d54'
const red = '#ce3d48', peach = '#ff7963', gold = '#ffbb41', teal = '#127378', mint = '#79e0bc'
const violet = '#7146ac', blue = '#2873a2', ice = '#9fddf1', night = '#282044'

const washDepth=4, washGate=2.16
const rooms=[
  {name:'Sun',x:-47.75,i:-1,c:red},
  {name:'Moon',x:-43.25,i:1,c:violet}
]

export const staffStops = [
  { name: 'Crew lockers', x:-38.3, z:4.65, yaw:0, pitch:-.13 },
  ...rooms.map(({name,x})=>({name:name+' washroom',x,z:washDepth-.4,yaw:0,pitch:-.16})),
  { name: 'Break room', x:-44.55, z:7.65, yaw:pi, pitch:.105 },
  { name: 'Dispatch office', x:-41.35, z:19.8, yaw:side, pitch:-.08 },
  { name: 'Picking', x:-34.55, z:8.15, yaw:-side, pitch:-.16 },
  { name: 'Packing', x:-34.55, z:16.1, yaw:side, pitch:-.16 },
  { name: 'Pallet stock', x:-45.85, z:25.2, yaw:pi, pitch:.13 },
  { name: 'Receiving', x:-35.574, z:31.29, yaw:-1.412, pitch:.173 },
  { name: 'Shipping dock', x:-38.9, z:40.6, yaw:pi, pitch:.08 },
  { name: 'Parcel Express', x:-47.3, z:47.4, yaw:pi+.84, pitch:.09 },
]

export function staff({ box, ball, put, solid, label, prop=()=>{} }) {
  const rod = (x,y,z,w,h,c,rx=0,rz=0) => put('rod',x,y,z,w,h,w,c,rx,0,rz)
  const oval = (x,y,z,w,h,d,c) => put('bead',x,y,z,w,h,d,c)
  const block = (area,x,z,w,d,h=2) => solid(area,x-w/2,x+w/2,z-d/2,z+d/2,0,h)
  const plate = (text,x,y,z,ry,w,h,bg=ink,fg=paper) => label(text,x,y,z,ry,w,h,bg,fg)

  // Centered kit boxes and corner-based collision bounds share one definition.
  function wall(x,z,X,Z,color=teal) {
    const along = x !== X, w = along ? X-x : .18, d = along ? .18 : Z-z
    const a = (x+X)/2, b = (z+Z)/2
    block('Crew wall',a,b,w,d,4.9)
    box(a,2.45,b,w,4.9,d,skin)
    for (const [y,h,c] of [[.5,1,color],[1.02,.085,gold],[.085,.17,ink],[4.57,.64,ink]]) {
      box(a,y,b,along?w:.2,h,along?.2:d,c)
    }
  }
  function gate(x,z,w,ry,name,color=teal,post='Crew gate post') {
    const across = Math.abs(Math.sin(ry)) > .5
    const foot=post==='Crew entry post'?.3:.29
    for (const i of [-1,1]) {
      const a=x+(across?0:i*w/2), b=z+(across?i*w/2:0)
      block(post,a,b,foot,foot,3.06)
      box(a,1.53,b,.26,3.06,.26,color)
      box(a,.16,b,foot,.32,foot,ink)
      box(a,2.84,b,.31,.15,.31,gold)
    }
    const dx=across?.18:w/2+.19,dz=across?w/2+.19:.18
    solid('Crew lintel',x-dx,x+dx,z-dz,z+dz,2.8375,4.9)
    box(x,3.95,z,across?.24:w,1.9,across?w:.24,skin)
    box(x,3.25,z,across?.33:w+.36,.76,across?w+.36:.33,color)
    box(x,2.88,z,across?.36:w+.38,.085,across?w+.38:.36,gold)
    plate(name,x+.18*Math.sin(ry),3.26,z+.18*Math.cos(ry),ry,w+.12,.65,color)
  }

  box(-40,-.1,23,20,.2,46,'#ecbd8c')
  // Reserve the back corner through the crew roof for the freight car.
  box(-40,5.01,21.3,20,.22,42.6,ink)
  box(-41.825,5.01,44.3,16.35,.22,3.4,ink)
  box(-31.825,5.01,45.9,3.65,.22,.2,ink)
  wall(-50,0,-50,46)
  // The jambs sit outside the three-metre crew walk.
  wall(-50,0,-35.85,0)
  wall(-32.55,0,-30,0)
  gate(-34.2,0,3.3,pi,'CREW ONLY',teal,'Crew entry post')
  plate('STAFF EXIT',-34.2,3.26,.18,0,3.42,.65,teal)
  for(const x of [-35.85,-32.55]){
    put('bulb',x,2.24,-.16,.094,.83,.07,mint)
  }
  box(-34.2,.008,2.34,2.58,.012,4.68,teal)
  wall(-50,46,-46,46)
  wall(-36.5,46,-30,46)
  // Each washroom opens directly onto the same hall as the lockers.
  for (const x of [-45.5,-41]) wall(x,0,x,washDepth)
  for (const {x,c,name} of rooms) {
    wall(x-2.25,washDepth,x-washGate/2,washDepth,c)
    wall(x+washGate/2,washDepth,x+2.25,washDepth,c)
    gate(x,washDepth,washGate,0,name.toUpperCase()+'  /  WC',c,'Washroom post')
    for(const k of [-1,1]){
      const u=x+k*washGate/2
      // Recessed sliding panels leave the whole turning space free.
      box(u+k*.57,1.4,washDepth-.11,1.01,2.8,.04,c)
      box(u+k*.19,1.22,washDepth-.15,.055,.52,.045,gold)
      for(const j of [-1,0,1])put('gem',u+k*.63,1.53+j*.41,washDepth-.145,.24,.3,.043,paper)
    }
  }
  wall(-50,6.4,-45.8,6.4,red)
  wall(-43.3,6.4,-40,6.4,red)
  gate(-44.55,6.4,2.5,pi,'BREAK ROOM',red)
  wall(-50,15.4,-40,15.4,violet)
  wall(-40,6.4,-40,9,red)
  wall(-40,11.3,-40,18.6,violet)
  wall(-40,21,-40,23.8,violet)
  gate(-40,10.15,2.3,side,'BREAK ROOM',red)
  gate(-40,19.8,2.4,side,'DISPATCH',violet)
  wall(-50,23.8,-36,23.8,blue)
  wall(-32.4,23.8,-30,23.8,blue)
  gate(-34.2,23.8,3.6,pi,'STOCK  +  FREIGHT',blue)
  plate('CREW  +  PACKING',-34.2,3.26,23.98,0,3.72,.65,blue)

  // Floor inlays, luminous station beams and a dotted trolley lane.
  for (const z of [2,5,9,14,19,23.5,26,31,36,41,45]) {
    // The last metre of the receiving beam is recessed into the roof.
    // This leaves a full stroke for the high point of the rolling stone.
    const end=z===45?-33.7:z===31?-31.05:-30.05
    box((end-49.95)/2,4.74,z,end+49.95,.24,.26,teal)
    if(z===31)box(-30.55,4.86,z,1,.08,.26,teal)
    for (const x of [-47.5,-42.5,-37.5,-32.5]) {
      if(z===45 && x===-32.5) continue
      // Keep the receiving lamp over the workstation, clear of the
      // balance above the wall sign even from the low cart view.
      const lightX=z===31&&x===-32.5?x-.74:x
      box(lightX,4.54,z,3.5,.2,.51,dark)
      put('bulb',lightX,4.45,z,3.36,.21,.43,paper)
    }
  }
  box(-34.2,.008,22.7,2.58,.012,36,teal)
  // The front band follows the narrowest part of the locker hall.
  box(-40,.015,5.2,19.8,.012,1.92,teal)
  box(-40,.015,40.7,19.8,.012,2.36,teal)
  for (let z=6.5;z<40;z+=1.5) {
    for(const x of [-35.35,-33.05]) box(x,.022,z,.084,.01,1.02,gold)
  }
  for (const z of [5.2,40.7]) for (let x=-49;x<-30;x+=1.1) rod(x,.026,z,.12,.012,mint)

  function seat(x,z,c) {
    block('Stool',x,z,.56,.56,.59)
    rod(x,.05,z,.54,.08,ink)
    rod(x,.26,z,.14,.37,gold)
    rod(x,.48,z,.62,.12,c)
    oval(x,.54,z,.62,.16,.62,c)
  }
  function plant(x,z) {
    block('Punchleaf',x,z,.77,.77,1.18)
    rod(x,.26,z,.66,.52,red)
    rod(x,.5,z,.72,.12,peach)
    for(let i=0;i<7;i++) {
      const angle=i*.9
      put('bead',x+.18*Math.sin(angle),.82+.12*(i%3),z+.18*Math.cos(angle),.29,.84,.25,i%2?mint:teal,.49,angle)
    }
    put('gem',x,1.6,z,.29,.53,.29,gold)
  }
  // The sunrise and bedtime mosaics face the two open doorways.
  for (const {x,i,c} of rooms) {
    const day=i<0, sky=day?'#ff966d':'#38255d', glow=day?gold:ice
    const t=x+i*1.12, s=x-i*1.14
    box(x,.006,2,4.27,.012,3.74,c)
    for(let a=-4;a<=4;a++) for(let b=0;b<8;b++){
      const tile=(a+b)%2 ? paper : day?'#ffd6a1':'#d1cbff'
      box(x+a*.465,.015,.385+b*.46,.446,.01,.441,tile)
    }
    // Enamel border and a smiling sun or a sleeping crescent above the tank.
    box(x,2.02,.126,4.27,1.92,.048,sky)
    for(const y of [1.09,2.96])box(x,y,.168,4.28,.067,.044,gold)
    for(let k=-5;k<=5;k++)put('gem',x+k*.382,2.8,.17,.128,.143,.05,paper)
    const face=(u,y,z,w,color)=>rod(u,y,z,w,.042,color,side)
    if(day){
      for(let k=0;k<12;k++){
        const a=k*pi/6
        put('gem',t+.596*Math.sin(a),2.04+.596*Math.cos(a),.19,.122,.248,.067,gold,0,0,-a)
      }
    }else{
      for(const [u,y] of [[-.58,2.45],[.56,2.46],[-.63,1.73],[.52,1.84]]){
        for(const [w,h] of [[.21,.065],[.058,.26]])put('gem',t+u,y,.222,w,h,.045,paper)
      }
    }
    face(t,2.04,.195,.932,day?gold:ice)
    if(!day)face(t+.174,2.205,.245,.702,sky)
    const fx=day?t:t-.135, fy=day?2.04:1.91
    for(const k of [-1,1]){
      if(day)oval(fx+k*.159,fy+.063,.242,.081,.149,.044,ink)
      else box(fx+k*.115,fy+.035,.238,.103,.035,.029,ink,0,0,k*.28)
      face(fx+k*(day?.262:.181),fy-.044,.259,day?.113:.081,day?red:peach)
      box(fx+k*.042,fy-.107,.251,.102,.033,.024,ink,0,0,k*.39)
    }
    // A wall rail, brackets and a roll of paper beside the bowl.
    block('Washroom rail',x+i*2.026,.94,.24,1.22,1.02)
    for(const v of [.39,1.46])box(x+i*2.066,.91,v,.168,.111,.096,gold)
    box(x+i*1.996,.91,.93,.08,.085,1.14,ink)
    rod(x+i*2.024,.658,1.28,.18,.2,paper,0,side)
    box(x+i*1.997,.545,1.37,.15,.209,.019,paper)
    block('Washroom stall',t,.78,1.04,1.33,1.08)
    box(t,.69,.36,.82,.91,.42,paper)
    box(t,1.16,.37,.86,.07,.47,skin)
    rod(t,1.205,.37,.12,.03,gold)
    oval(t,.34,.94,.74,.68,.91,paper)
    oval(t,.6,.95,.8,.18,.99,paper)
    oval(t,.66,.95,.55,.085,.69,ink)
    oval(t,.681,.95,.48,.06,.59,ice)
    block('Sink',s,.64,1.27,1.02,1.05)
    box(s,.54,.56,1.22,.91,.83,c)
    box(s,.96,.6,1.32,.12,.95,paper)
    oval(s,1.02,.7,.87,.055,.57,teal)
    rod(s,1.16,.32,.085,.32,gold)
    box(s,1.31,.5,.093,.071,.4,gold)
    rod(s,1.93,.177,1.12,.09,gold,side)
    rod(s,1.93,.23,.97,.073,ice,side)
    box(s,1.94,.273,.12,.72,.022,paper,0,0,-.64)
    prop('dispenser',s+i*.54,1.02,.405,.15,.29,.15,-i*.22)
    box(x,1.325,.165,.58,.66,.022,c)
    prop('dryer',x,1.065,.286,.456,.52,.286)
    block('Washroom bin',x,.42,.422,.434,.54)
    prop('bin',x,.02,.42,.422,.52,.434)
    box(x,3.14,.24,4.08,.18,.25,ink)
    put('bulb',x,3.05,.25,3.9,.14,.22,paper)
  }
  // Each locker has a vent, personal color, handle and an enamel pin.
  block('Crew lockers',-38.35,.72,4.82,1.25,2.6)
  box(-38.35,1.28,.66,4.84,2.56,1.06,ink)
  for (let n=0;n<8;n++) {
    const x=-40.45+n*.6
    box(x,1.3,1.2,.558,2.33,.085,[teal,blue,violet,red][n%4])
    for (let k=0;k<3;k++) box(x,2.19-k*.09,1.25,.32,.034,.038,ink)
    box(x+.155,1.22,1.28,.055,.33,.096,gold)
    put('gem',x-.09,1.73,1.27,.19,.24,.086,[mint,gold,paper][n%3])
  }
  plate('CREW   /   LOCKERS',-38.35,2.84,1.2,0,4,.59)
  block('Locker bench',-38.4,2.42,2.88,.56,.55)
  for (const x of [-39.45,-37.35]) box(x,.24,2.42,.17,.45,.52,ink)
  box(-38.4,.51,2.42,2.88,.14,.56,wood)
  plant(-31,1.04)

  // Comet Café. A curved banquette and little tables face the vending cabinet.
  box(-45,.005,10.93,9.69,.009,8.66,'#f6c3ae')
  block('Banquette',-49.05,10.68,1.28,6,1.5)
  box(-49.04,.27,10.68,1.17,.54,6,teal)
  for(const z of [8.68,10.68,12.68]) {
    box(-49.56,1,z,.42,1.05,1.97,red)
    oval(-49.04,.61,z,1.39,.34,2.56,peach)
    box(-49.7,2.6,z,.27,1.8,1.82,ink)
    rod(-49.52,2.58,z,.96,.11,gold,0,side)
    oval(-49.44,2.59,z,.16,.85,.85,[mint,ice,peach][Math.round(z)%3])
    for (const dz of [-.57,.56]) ball(-49.43,2.74+dz*.62,z+dz,.12,paper)
  }
  for(const z of [9.1,12.36]) {
    const x=-47.37
    block('Café table',x,z,1.48,1.48,1)
    rod(x,.47,z,.19,.9,red)
    rod(x,.91,z,1.54,.13,teal)
    rod(x,.988,z,1.54,.037,paper)
    if (z<10) {
      prop('mug',x-.25,1.0065,z+.21,.245,.196,.181,side+.6)
      rod(x+.15,1.03,z-.15,.48,.044,ice)
      for(const k of [-1,0,1]) oval(x+.15+k*.12,1.11,z-.15,.16,.17,.21,k?gold:peach)
    } else {
      prop('chips',x-.23,1.0065,z-.14,.354,.429,.19,pi-.49)
      prop('can',x+.21,1.0065,z+.16,.154,.269,.154,pi-.25)
    }
    seat(x+1.15,z,teal)
  }
  // Leave a floor-to-ceiling recess for the fridge beside the five cabinets.
  block('Galley',-44.16,14.67,6.9,1.14,2.6)
  box(-44.925,.51,14.65,5.34,1.02,1,teal)
  box(-44.925,1.04,14.67,5.37,.12,1.14,paper)
  for(let i=0;i<5;i++) {
    const x=-47.045+1.06*i
    box(x,2.24,14.97,1.035,.95,.67,red)
    box(x,1.92,14.62,.39,.072,.054,gold)
    box(x,.57,14.124,1,.78,.054,blue)
    box(x,.84,14.079,.32,.065,.045,gold)
  }
  box(-44.925,1.421,15.257,5.34,.642,.082,teal)
  put('bulb',-44.925,1.737,14.725,5.15,.054,.105,paper)
  prop('fridge',-41.49,.0095,14.67,1.345,2.56,1.075,pi)
  prop('toaster',-46.85,1.1,14.635,.635,.4,.45,pi+.14)
  prop('kettle',-44.23,1.1,14.615,.58,.525,.456,pi-.36)
  box(-45.555,1.124,14.59,.974,.048,.576,red)
  for(const k of [-1,1]) prop('mug',-45.555+k*.201,1.148,14.58,.245,.196,.181,pi+k*.25)
  prop('drink',-43.235,1.1,14.625,.135,.258,.135,pi-.17)
  prop('bottle',-42.895,1.1,14.774,.19,.425,.19,pi)
  plate('COMET   CAFÉ',-44.925,2.327,14.613,pi,2.69,.43,red)
  rod(-44.7,3.45,15.2,.95,.14,ink,side)
  rod(-44.7,3.45,15.1,.82,.08,paper,side)
  box(-44.66,3.56,15.037,.04,.29,.04,ink,0,0,-.43)
  box(-44.82,3.45,15.03,.26,.045,.047,red)
  block('Vend',-40.78,12.86,1.22,2.01,2.8)
  box(-40.625,1.4,12.86,.908,2.8,2,red)
  box(-41.096,1.56,12.86,.048,1.49,1.76,night)
  for(const k of [-1,1]) box(-41.225,1.4,12.86+k*.94,.302,2.8,.12,red)
  box(-41.225,2.54,12.86,.302,.52,1.825,red)
  plate('FIZZ',-41.389,2.54,12.86,-side,1.76,.4,red)
  box(-41.225,.44,12.86,.302,.88,1.825,red)
  box(-41.374,.48,12.86,.028,.26,1.32,ink)
  for(let i=0;i<3;i++) {
    const y=.93+i*.46
    box(-41.255,y,12.86,.27,.045,1.73,gold)
    const [id,w,h,d]=[['can',.154,.269,.154],['bottle',.166,.372,.166],['chips',.283,.347,.152]][i]
    for(let j=-2;j<=2;j++) if (j!==i-1) prop(id,-41.25,y+.0225,12.86+j*.32,w,h,d,-side)
  }
  plant(-40.93,7.54)

  // The dispatcher's desk overlooks a board of deliveries in progress.
  block('Dispatch desk',-45.6,19.8,1.65,4.6,1.3)
  box(-45.6,.5,19.8,1.28,1,4.5,teal)
  box(-45.6,1,19.8,1.66,.13,4.6,wood)
  for (const z of [19.15,20.45]) {
    box(-45.35,1.32,z,.17,.64,.17,ink)
    box(-45.35,1.77,z,.15,.85,1.19,dark)
    box(-45.43,1.77,z,.04,.74,1.08,ice)
    box(-45.24,1.75,z,.085,.15,.24,teal)
  }
  prop('keyboard',-45.99,1.065,19.8,.827,.065,.293,-side)
  prop('mouse',-46.028,1.065,20.511,.109,.068,.186,-side-.135)
  prop('printer',-45.58,1.065,21.545,.847,.56,.714,-side)
  prop('paper',-45.42,1.065,18.12,.502,.142,.373,side+.086)
  prop('mug',-46.03,1.065,18.832,.245,.196,.181,-side-.52)
  seat(-47.22,19.86,violet)
  box(-47.55,1.03,19.86,.17,.85,.79,violet)
  box(-49.82,2.22,19.8,.18,2.54,4.99,ink)
  plate('ROUTE   BOARD',-49.704,3.11,19.8,side,4.37,.5)
  for(let i=0;i<3;i++) for(let j=0;j<6;j++) {
    const z=17.91+j*.75, y=1.36+i*.53
    box(-49.69,y,z,.065,.43,.63,[peach,skin,ice,gold][(i+j)%4],0,0,.025*(j%3-1))
    ball(-49.64,y+.12,z,.094,red)
  }
  block('Files',-44.22,23,6,1.22,2.4)
  box(-44.22,1.19,23,6,2.38,1.17,violet)
  for(let j=0;j<5;j++) for(let k=0;k<4;k++) {
    const x=-46.59+1.18*j, y=.34+k*.56
    box(x,y,22.38,1.1,.49,.09,dark)
    box(x,y,22.32,.39,.13,.05,gold)
  }
  plant(-48.77,16.44)

  // Keep the color of each load visible from both aisles. The tag sits
  // on the side of the carton, below the shipping tape.
  function parcel(x,y,z,w,h,d,color) {
    prop('box',x,y,z,w,h,d)
    for (const k of [-1,1]) {
      box(x+k*(w/2+.007),y+h*.62,z+d*.195,.014,.235,.33,color)
      box(x+k*(w/2+.018),y+h*.62,z+d*.195,.008,.098,.218,paper)
    }
  }

  // The fork openings in the SimReady pallet run along its local Z.
  // A quarter turn presents the 1.016 m end to the rack aisle.
  function load(x,y,z,across,tint,high){
    const dx=across?1.15:.946,dz=across?.946:1.15
    const height=high?.918:.77
    if(y<.05)block(across?'Floor pallet':'Outbound pallet',x,z,across?1.219:1.016,across?1.016:1.219,y+.15+height)
    prop('pallet',x,y,z,1.016,.15,1.219,across?side:0)
    for(const s of [-1,1]){
      parcel(x,y+.15,z+s*dz*.25,dx,high?.915:.766,dz*.47,tint)
      box(x+s*dx*.32,y+.15+height/2,z,.035,height,dz,tint)
    }
  }

  // Floor pallets take the hand jack. The walk-behind stacker serves
  // both raised decks. Adjacent rows have 3.64 m between their guards.
  for (const [r,c] of [teal,red,blue].entries()) {
    const x=-49.07+5.04*r,letter='ABC'[r]
    const center=31.88,zAt=i=>center+1.43*(i-4)
    // Model the open floor bays separately from the upper decks.
    solid('Pallet rack',x-.7,x+.7,center-5.83,center+5.83,1.32,4.41)
    for(let i=0;i<=8;i++){
      const z=zAt(i)
      for(const k of [-1,1]){
        const a=x+k*.626
        block('Rack upright',a,z,.148,.148,1.32)
        box(a,2.15,z,.126,4.3,.126,c)
        box(a,.167,z,.148,.334,.148,ink)
        for(const y of [.119,.268])box(a,y,z,.15,.047,.15,gold)
      }
    }
    for(const y of [1.38,2.78,4.18]){
      box(x,y,center,1.393,.12,11.58,gold)
      for(const k of [-1,1])box(x+k*.694,y,center,.014,.082,11.57,ink)
    }
    for(let i=0;i<8;i++){
      const z=zAt(i+.5)
      for(let j=0;j<3;j++){
        if((r+i+j)%3===0)continue
        load(x,[0,1.44,2.84][j],z,true,[violet,teal,c][(i+j)%3],(i+j+r)%2)
      }
      // Bay numbers remain visible when a receiving slot is empty.
      for(const k of [-1,1]){
        if(!r&&k===-1)continue
        plate(letter+'0'+(i+1),x+k*.705,1.38,z,k*side,.371,.105,ink,paper)
      }
    }
    for(const k of [-1,1]){
      const z=center+k*5.82,angle=k>0?0:pi
      box(x,3.953,z,1.4,.848,.072,ink)
      plate('RACK  '+letter,x,4.043,z+k*.04,angle,1.342,.501,c)
      plate('↑  STACKER',x,3.702,z+k*.04,angle,1.236,.181,ink,mint)
      for(const s of [-1,1])box(x+s*.629,3.704,z+k*.038,.044,.175,.039,gold)
    }
  }

  block('Receiving station',-31.36,31.5,2.22,8.66,2.46)
  box(-31.21,.59,31.5,1.98,1.18,8.6,blue)
  box(-31.32,1.18,31.5,2.18,.15,8.64,gold)
  // The apron doubles as storage for parcel labels and the scanner kit.
  box(-32.225,.12,31.5,.056,.19,8.55,ink)
  for(const k of [-1,1]){
    for(let j=0;j<3;j++){
      const z=31.5+k*(1.29+1.09*j)
      box(-32.228,.646,z,.071,.763,1.045,ink)
      box(-32.267,.646,z,.031,.695,.984,teal)
      box(-32.302,.84,z,.073,.074,.436,gold)
      box(-32.289,.54,z,.029,.148,.341,paper)
    }
    for(let j=0;j<3;j++)box(-32.216,.538+.11*j,31.5+k*(.502+.044*j),.038,.062,.236,mint,-k*.36)
  }
  const seal=31.5
  for(const [x,d,c] of [[-32.25,.571,ink],[-32.29,.461,gold],[-32.33,.365,teal]])
    box(x,.635,seal,.053,d,d,c,pi/4)
  put('gem',-32.379,.635,seal,.164,.398,.261,mint)
  for (const k of [-1,1]) for(const j of [-1,1]) parcel(-31.32,1.255,31.5+2.64*k+.64*j,1.34,.94,1.17,k>0?teal:red)
  box(-31.23,1.64,31.5,.16,.86,.26,ink)
  box(-31.23,2.06,31.5,.16,.78,1.52,ink)
  for (let i=0;i<4;i++) box(-31.33,1.85+i*.14,31.5,.046,.055,1.23-.16*(i%3),i===2?peach:mint)
  prop('scanner',-31.902,1.255,30.563,.349,.438,.353,-side+.22)
  prop('keyboard',-31.99,1.255,31.5,.827,.065,.293,-side)
  prop('mouse',-32.017,1.255,32.163,.109,.068,.186,-side-.1)
  prop('paper',-31.427,1.255,32.538,.5,.093,.376,-side+.12)
  plate('RECEIVING',-30.15,3.215,31.5,-side,5.72,.86,blue)

  // Park both tools to the west of the through lane. Forks point away
  // from the shipping cross aisle. Leave space behind each tiller.
  const parkX=-37.04
  function bay(z,d,color){
    box(parkX,.007,z,1.468,.014,d,color)
    for(const k of [-1,1]){
      box(parkX+k*.714,.016,z,.043,.013,d,gold)
      box(parkX+k*.456,.021,z+d/2-.28,.217,.011,.081,mint,0,k*.49)
    }
    box(parkX,.016,z-d/2,1.466,.013,.049,gold)
  }
  const jackZ=37.78
  bay(jackZ,2.153,teal)
  block('Pallet jack',parkX,jackZ,.68,1.6,1.18)
  prop('jack',parkX,0,jackZ,.68,1.18,1.6)

  // Twin telescoping rails and a narrow carriage. The lowered forks
  // slide below a pallet deck, the nested mast extends to the 2.84 m row.
  const sz=33.85, mastZ=sz+.229
  bay(sz,2.448,blue)
  block('Stacker',parkX,sz,.932,2.19,2.268)
  for(const k of [-1,1]){
    const u=parkX+k*.355
    box(u,1.059,mastZ,.115,2.118,.157,ink)
    box(u-k*.083,1.202,mastZ,.063,1.827,.086,gold)
    box(u-k*.135,1.191,mastZ-.064,.045,1.778,.052,ice)
    box(u,1.104,mastZ+.084,.064,1.947,.013,red)
    const fork=parkX+k*.222
    box(fork,.054,sz-.48,.144,.04,1.164,dark)
    box(fork,.076,sz-.48,.154,.024,1.168,gold)
    box(fork,.303,sz+.145,.151,.56,.096,red)
    put('rod',fork,.039,sz-.963,.076,.147,.076,ink,0,0,side)
    put('rod',u,.119,sz+.629,.236,.147,.236,ink,0,0,side)
  }
  for(const y of [.363,.572,2.044])box(parkX,y,mastZ-.042,.792,.083,.182,ink)
  box(parkX,2.106,mastZ,.886,.064,.189,gold)
  put('bulb',parkX,2.201,mastZ,.132,.13,.132,peach)
  box(parkX,.452,sz+.528,.824,.68,.633,red)
  box(parkX,.189,sz+.528,.831,.108,.651,dark)
  box(parkX,.807,sz+.528,.878,.077,.648,gold)
  plate('STACKER',parkX,.559,sz+.851,0,.729,.196,ink,mint)
  for(const k of [-1,1]){
    plate('STACKER',parkX+k*.418,.559,sz+.528,k*side,.586,.163,ink,mint)
    for(let j=-1;j<=1;j++)box(parkX+k*.418,.342,sz+.528+j*.122,.019,.113,.051,gold,-.46)
  }
  rod(parkX,.852,sz+.852,.072,.699,ink,.425)
  box(parkX,1.171,sz+.995,.457,.112,.126,ink)
  for(const k of [-1,1])box(parkX+k*.192,1.131,sz+.995,.068,.166,.113,gold)
  put('bulb',parkX,1.209,sz+1.053,.084,.073,.071,red)

  // Mark the old parking area as part of the turn into the lift. Paint
  // stays below the step threshold, clear of the cross aisle and shutters.
  const turnX=-31.91,turnZ=37.619
  box(turnX,.007,turnZ,2.988,.014,3.068,dark)
  for(let i=-4;i<=4;i++)
    box(turnX+i*.296,.019,turnZ,.112,.009,2.881,gold,0,.142)
  for(const k of [-1,1]){
    box(turnX+k*1.477,.019,turnZ,.036,.009,3.072,gold)
    box(turnX,.019,turnZ+k*1.517,2.988,.009,.036,gold)
  }
  box(-30.154,1.761,37.434,.008,.926,2.672,ink)
  plate('LIFT  TURN',-30.165,1.917,37.434,-side,2.584,.457,ink,paper)
  plate('KEEP  CLEAR',-30.165,1.498,37.434,-side,2.584,.321,ink,gold)

  // Level threshold from warehouse to truck apron, framed by signal lamps.
  for (const [x,c] of [[-46,red],[-36.5,teal]]) {
    box(x,2.24,45.92,.42,4.48,.42,ink)
    block('Bay post',x,45.92,.42,.42,4.48)
    for (let j=0;j<6;j++) box(x,.29+j*.65,45.91,.45,.3,.45,gold)
    ball(x,4.12,45.65,.38,c===red?peach:mint)
    for(const k of [-1,1]) {
      const a=x+(x < -40 ? .36 : -.36)
      rod(a,.55,46+k*.48,.32,1.1,gold)
      rod(a,.87,46+k*.48,.34,.22,ink)
      block('Dock guard',a,46+k*.48,.34,.34,1.11)
    }
  }
  // Separate the two trolley streams and keep the apron turn unobstructed.
  for(const x of [-45.23,-41.25,-37.27]){
    for(let j=0;j<6;j++)box(x,.014,42.62+j*.94,.083,.014,.66,x===-41.25?paper:gold)
  }
  for(const k of [-1,1]){
    const x=-41.25+k*1.99
    for(const z of [43.5,47.8])for(const j of [-1,1])
      box(x+j*.235,.017,z,.624,.015,.14,k<0?mint:gold,0,k*j*.61)
  }
  box(-41.25,4.56,46,9.55,.82,.37,ink)
  plate('03    /    SHIPPING',-41.25,4.55,45.78,pi,6.42,.64,ink,gold)
  // Each marked shipping pocket holds two standard loads, forks north.
  for (const x of [-48.15,-35.1]) {
    box(x,.005,44,2.54,.01,2.56,dark)
    for(const k of [-1,1]){
      const u=x+.609*k
      box(u,.012,43.171,1.048,.011,.063,gold)
      load(u,.012,44.122,false,k<0?teal:red,true)
    }
  }
  // Midnight loading apron. Far buildings are shallow silhouettes on a
  // starry cyclorama rather than a false exit behind the truck.
  box(-40,-.1,52,20,.2,12,'#575277')
  for(const [x,z,d] of [[-30,52,12],[-50,47.5,3],[-50,56.5,3]]) {
    box(x,3.4,z,.23,6.8,d,night)
    block('Apron wall',x,z,.23,d,6.8)
    box(x,1,z,.27,2,d,teal)
    box(x,1.95,z,.3,.15,d,gold)
  }

  // West freight tunnel. A straight reverse puts the lift beside the
  // receiving aisle. The shutter marks the edge of the playable world.
  box(-57.5,-.1,52,15,.2,6,'#575277')
  box(-57.5,6.85,52,15,.2,6,night)
  for(const k of [-1,1]){
    const z=52+k*3.1
    block('Freight tunnel wall',-57.5,z,15,.2,6.8)
    box(-57.5,3.4,z,15,6.8,.2,night)
    box(-57.5,1,z,15,2,.21,teal)
    box(-57.5,1.98,z,15,.09,.22,gold)
    box(-57.5,.008,52+k*2.67,15,.016,.117,gold)
    for(let i=0;i<7;i++){
      const x=-51.28-i*2
      box(x,.01,52+k*2.45,.99,.016,.136,paper)
      box(x,2.02,52+k*2.97,.26,4.04,.105,ink)
      put('bulb',x,2.13,52+k*2.89,.15,.94,.125,mint)
    }
  }
  for(let j=0;j<4;j++){
    const x=-50.45-j*4.45
    box(x,6.38,52,.45,.7,6,violet)
    put('bulb',x,5.97,52,.32,.19,3.6,paper)
  }
  box(-50,5.65,52,.27,1.02,6,teal)
  plate('WEST  /  FREIGHT',-49.85,5.64,52,side,5.44,.84,teal,paper)
  block('Freight shutter',-65.1,52,.2,6.4,6.8)
  box(-65.1,3.4,52,.2,6.4,6.8,ink)
  for(let j=0;j<17;j++)box(-64.976,.16+j*.309,52,.046,.28,5.96,j%2?blue:teal)
  plate('PARCEL EXPRESS',-64.93,3.12,52,side,5.13,.91,ink,gold)
  for(const k of [-1,1])ball(-64.94,2.35,52+k*.32,.27,peach)
  box(-40,3.4,58,20,6.8,.2,night)
  block('Freight skyline',-40,58,20,.24,6.8)
  box(-40,6.85,52,20,.2,12,night)
  for(let i=0;i<14;i++) {
    const x=-49.12+1.4*i, h=1.7+(i*7%11)*.19
    box(x,h/2,57.75,1.36,h,.35,i%2?dark:blue)
    put('spire',x,h+.37,57.75,1.32,.8,.38,teal)
    for(let j=0;j<3;j++) box(x,h-.35-j*.47,57.54,.71,.18,.085,j===i%3?gold:ice)
    put('gem',x,5.15+.39*(i%4),57.45,.17,.41,.1,paper)
  }
  for(const z of [49.5,54.55]) {
    box(-40,.008,z,13,.016,.17,gold)
    box(-40,6.11,z,19.95,.28,.39,violet)
    for (const x of [-46,-40,-34]) put('bulb',x,5.92,z,2.71,.24,.41,paper)
  }
  for (const x of [-46.48,-33.52]) box(x,.008,52,.17,.014,5.15,gold)
  // The Parcel Express rides on chunky cog tires. A three-pane bubble cab
  // and brass parcel wings repeat the wheel's station trim at truck scale.
  // Include the nose grille, axle gems, lift guides and roof beacon.
  block('Parcel Express',-39.89,52,12.44,4.66,4.78)
  oval(-40.1,.022,52,13.45,.045,5.12,'#332c51')
  box(-40.17,1.21,52,11.24,.71,3.21,ink)
  box(-40.17,1.62,52,11.54,.31,3.48,gold)
  box(-37.98,3.03,52,7.43,2.71,3.47,teal)
  box(-37.98,4.43,52,7.71,.22,3.64,gold)
  box(-37.98,4.6,52,7.35,.17,3.37,red)
  for (const x of [-41.6,-34.36]) {
    box(x,3,52,.22,2.78,3.53,ink)
    for (const k of [-1,1]) box(x,3,52+1.78*k,.19,2.82,.115,gold)
  }
  box(-34.21,3,52,.14,2.62,3.13,dark)
  for (let i=0;i<8;i++) box(-34.106,1.93+.3*i,52,.073,.257,3.03,skin)
  box(-34.02,1.45,52,.31,.37,3.7,red)
  // A lowered rear tail lift gives the side-parked van a level transfer
  // surface. The leaf stays below the 5 cm step limit. The lift is scenery.
  box(-32.82,.016,52,2.08,.032,2.94,ink)
  for(let j=0;j<10;j++)box(-33.74+j*.204,.036,52,.19,.008,2.81,'#9899bd')
  box(-31.82,.037,52,.09,.01,2.94,gold)
  for(const k of [-1,1]){
    const z=52+k*1.51
    box(-33.82,.89,z,.17,1.78,.16,ink)
    block('Lift guide',-33.82,z,.17,.16,1.78)
    box(-33.716,1.1,z,.052,1.33,.082,gold)
    box(-32.82,.038,52+k*1.435,2.08,.01,.068,gold)
    for(let j=0;j<4;j++)box(-33.4+j*.44,.039,52+k*1.19,.232,.012,.098,ink,0,k*.55)
  }
  plate('TAIL LIFT',-33.995,2.48,52,side,1.98,.48,ink,gold)
  // Rounded nose, split windscreen and sun visor.
  box(-43.64,2.24,52,3.31,2.04,3.35,red)
  oval(-45.02,2,52,2.01,1.5,3.46,peach)
  box(-43.71,3.24,52,3.13,1.54,3.22,ink)
  box(-45.306,3.27,52,.136,1.17,2.89,ice,0,0,-.11)
  box(-45.4,3.28,52,.13,1.28,.14,ink,0,0,-.11)
  oval(-43.73,4.04,52,4.19,.65,3.79,red)
  box(-43.95,3.973,52,3.83,.175,3.65,gold)
  box(-45.86,1.28,52,.44,.44,3.66,ink)
  for (let i=0;i<3;i++) box(-46.037,1.79+i*.17,52,.103,.088,1.55,dark)
  for(const i of [-1,1]) {
    const z=52+i*1.76, ry=i>0?0:pi
    box(-43.69,3.25,52+i*1.64,2.69,1.12,.1,ice)
    box(-43.37,3.23,52+i*1.71,.127,1.19,.085,ink)
    box(-44.42,3.29,52+i*1.7,.18,.77,.052,paper,0,0,-.52)
    box(-43.59,2.16,52+i*1.69,2.37,.74,.05,peach)
    box(-42.81,2.32,52+i*1.753,.39,.083,.08,ink)
    oval(-45.23,3.08,52+i*1.94,.36,.54,.32,gold)
    box(-45.12,2.86,52+i*1.77,.12,.1,.47,ink)
    ball(-45.7,1.93,52+i*1.04,.53,paper)
    ball(-33.83,1.49,52+i*1.38,.23,peach)
    for (const x of [-44.21,-39.93,-35.72]) {
      rod(x,.886,z,1.66,.58,ink,side)
      for(let j=0;j<11;j++) {
        const a=j*2*pi/11
        box(x+.795*Math.sin(a),.887+.795*Math.cos(a),z,.29,.17,.59,dark,0,0,-a)
      }
      rod(x,.886,z+i*.318,1.11,.08,red,side)
      rod(x,.886,z+i*.374,.8,.091,gold,side)
      rod(x,.886,z+i*.437,.54,.084,teal,side)
      put('gem',x,.886,z+i*.491,.33,.48,.14,skin)
    }
    // Printed parcel insignia with literal projecting wings.
    box(-37.98,3.11,z,3.55,1.78,.112,ink)
    plate('BOPIS',-37.98,3.43,z+i*.063,ry,3.39,.91,ink,gold)
    plate('PARCEL EXPRESS',-37.98,2.61,z+i*.064,ry,3.22,.52,ink,paper)
    for(const k of [-1,1]) for(let n=0;n<3;n++) {
      box(-37.98+k*(2.37+n*.1),2.79+n*.39,z+i*.017,.96+n*.28,.216,.131,n===1?paper:gold,0,0,k*.26)
    }
    for(let k=0;k<7;k++) ball(-40.91+k*.98,4.36,z+i*.098,.141,paper)
  }
  rod(-43.66,4.35,52,.48,.23,ink)
  put('bulb',-43.66,4.55,52,.37,.44,.37,gold)
  for(const j of [-1,1]) {
    rod(-42.02,3.09,52+j*1.24,.24,2.87,dark)
    rod(-42.02,4.48,52+j*1.24,.31,.18,gold)
  }
}
