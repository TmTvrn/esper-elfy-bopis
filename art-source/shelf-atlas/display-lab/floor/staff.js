// Freight and crew wing. Positive Z runs from the clock-in hall to the truck.
// Keep the two store openings and the central cart lane clear on every pass.
const pi = Math.PI, side = pi / 2
const ink = '#211d47', dark = '#342b58', skin = '#ffe7bb', paper = '#fff6d8', wood = '#d18d54'
const red = '#ce3d48', peach = '#ff7963', gold = '#ffbb41', teal = '#127378', mint = '#79e0bc'
const violet = '#7146ac', blue = '#2873a2', ice = '#9fddf1', night = '#282044'

export const staffStops = [
  { name: 'Crew lockers', x:-38.3, z:4.65, yaw:0, pitch:-.13 },
  { name: 'Sun washroom', x:-47.7, z:2.7, yaw:0, pitch:-.25 },
  { name: 'Moon washroom', x:-43.2, z:2.7, yaw:0, pitch:-.25 },
  { name: 'Break room', x:-44.55, z:7.65, yaw:pi, pitch:-.08 },
  { name: 'Dispatch office', x:-41.35, z:19.8, yaw:side, pitch:-.08 },
  { name: 'Picking', x:-34.55, z:8.15, yaw:-side, pitch:-.16 },
  { name: 'Packing', x:-34.55, z:16.1, yaw:side, pitch:-.16 },
  { name: 'Pallet stock', x:-45.85, z:25.2, yaw:pi, pitch:.13 },
  { name: 'Receiving', x:-34.55, z:31.4, yaw:-side, pitch:-.12 },
  { name: 'Shipping dock', x:-38.9, z:40.6, yaw:pi, pitch:.08 },
  { name: 'Parcel Express', x:-47.3, z:47.4, yaw:pi+.84, pitch:.09 },
]

export function staff({ box, ball, put, solid, label }) {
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
  function gate(x,z,w,ry,name,color=teal) {
    const across = Math.abs(Math.sin(ry)) > .5
    for (const i of [-1,1]) {
      const a=x+(across?0:i*w/2), b=z+(across?i*w/2:0)
      box(a,1.53,b,.26,3.06,.26,color)
      box(a,.16,b,.29,.32,.29,ink)
      box(a,2.84,b,.31,.15,.31,gold)
    }
    box(x,3.95,z,across?.24:w,1.9,across?w:.24,skin)
    box(x,3.25,z,across?.33:w+.36,.76,across?w+.36:.33,color)
    box(x,2.88,z,across?.36:w+.38,.085,across?w+.38:.36,gold)
    plate(name,x+.18*Math.sin(ry),3.26,z+.18*Math.cos(ry),ry,w+.12,.65,color)
  }

  box(-40,-.1,23,20,.2,46,'#ecbd8c')
  box(-40,5.01,23,20,.22,46,ink)
  wall(-50,0,-50,46)
  wall(-50,0,-30,0)
  wall(-50,46,-46,46)
  wall(-36.5,46,-30,46)
  // Each washroom opens directly onto the same hall as the lockers.
  for (const x of [-45.5,-41]) wall(x,0,x,3.1)
  for (const [x, tint, title] of [[-47.75,red,'SUN  /  WC'],[-43.25,violet,'MOON  /  WC']]) {
    wall(x-2.25,3.1,x-.94,3.1,tint)
    wall(x+.94,3.1,x+2.25,3.1,tint)
    gate(x,3.1,1.88,0,title,tint)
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
    box(-40,4.74,z,19.9,.24,.26,teal)
    for (const x of [-47.5,-42.5,-37.5,-32.5]) {
      box(x,4.54,z,3.5,.2,.51,dark)
      put('bulb',x,4.45,z,3.36,.21,.43,paper)
    }
  }
  box(-34.2,.008,22.7,2.58,.012,36,teal)
  for (const z of [4.7,40.7]) box(-40,.015,z,19.8,.012,2.36,teal)
  for (let z=6.5;z<40;z+=1.5) {
    for(const x of [-35.35,-33.05]) box(x,.022,z,.084,.01,1.02,gold)
  }
  for (const z of [4.7,40.7]) for (let x=-49;x<-30;x+=1.1) rod(x,.026,z,.12,.012,mint)

  // A reusable shipping carton, taped across the top and front.
  function parcel(x,y,z,w,h,d,color=wood) {
    box(x,y+h/2,z,w,h,d,color)
    box(x,y+h/2,z,w+.012,h+.012,d*.15,gold)
    box(x,y+h*.5,z,d*.14,h+.016,d+.014,skin)
  }

  function seat(x,z,c) {
    block('Stool',x,z,.56,.56,.59)
    rod(x,.05,z,.54,.08,ink)
    rod(x,.26,z,.14,.37,gold)
    rod(x,.48,z,.62,.12,c)
    oval(x,.54,z,.62,.16,.62,c)
  }
  function mug(x,y,z,c) {
    rod(x,y+.1,z,.18,.2,c)
    rod(x,y+.2,z,.135,.01,dark)
    oval(x+.105,y+.11,z,.105,.115,.058,c)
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
  // Twin sun and moon rooms have mirrored fittings and different tile colors.
  for (const [x,i,c] of [[-47.75,-1,red],[-43.25,1,violet]]) {
    box(x,.006,1.55,4.27,.012,2.87,c)
    for (let k=-4;k<=4;k++) {
      box(x+k*.45,1.68,.107,.42,.72,.032,k%2 ? c : paper)
      box(x+k*.45,.015,1.57,.34,.01,2.6,k%2 ? skin : paper)
    }
    const t=x+i*1.08, s=x-i*1.14
    block('Washroom stall',t,.78,1.04,1.33,1.08)
    box(t,.69,.36,.82,.91,.42,paper)
    box(t,1.16,.37,.86,.07,.47,skin)
    rod(t,1.205,.37,.12,.03,gold)
    oval(t,.34,.94,.74,.68,.91,paper)
    oval(t,.6,.95,.8,.18,.99,paper)
    oval(t,.66,.95,.55,.085,.69,ink)
    oval(t,.681,.95,.48,.06,.59,ice)
    box(t+i*.88,.86,.91,.12,.09,1.15,ink)
    block('Sink',s,.64,1.27,1.02,1.05)
    box(s,.54,.56,1.22,.91,.83,c)
    box(s,.96,.6,1.32,.12,.95,paper)
    oval(s,1.02,.7,.87,.055,.57,teal)
    rod(s,1.16,.32,.085,.32,gold)
    box(s,1.31,.5,.093,.071,.4,gold)
    rod(s,1.93,.177,1.12,.09,gold,side)
    rod(s,1.93,.23,.97,.073,ice,side)
    box(s,1.94,.273,.12,.72,.022,paper,0,0,-.64)
    box(x,1.16,.28,.44,.46,.29,dark)
    box(x,1.02,.45,.29,.105,.084,mint)
    box(x,2.78,.24,3.5,.18,.25,ink)
    put('bulb',x,2.69,.25,3.31,.14,.22,paper)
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
  plant(-35.17,1.04)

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
    mug(x-.28,1.01,z+.2,red)
    rod(x+.15,1.03,z-.15,.48,.044,ice)
    for(const k of [-1,0,1]) oval(x+.15+k*.12,1.11,z-.15,.16,.17,.21,k?gold:peach)
    seat(x+1.15,z,teal)
  }
  // Small fridge, countertop, coffee pot, clock and vending machine.
  block('Galley',-44.16,14.67,6.9,1.14,2.6)
  box(-44.16,.51,14.65,6.9,1.02,1,teal)
  box(-44.16,1.04,14.64,6.96,.12,1.14,paper)
  for(let i=0;i<5;i++) {
    const x=-46.96+1.12*i
    box(x,2.24,14.97,1.085,.95,.67,red)
    box(x,1.92,14.62,.39,.072,.054,gold)
    box(x,.57,14.124,1.05,.78,.054,blue)
  }
  box(-41.52,1.35,14.58,1.45,2.7,1.23,ink)
  for (const [y,h] of [[.97,1.8],[2.27,.69]]) {
    box(-41.52,y,13.943,1.38,h,.12,mint)
    box(-42.03,y,13.853,.08,h*.53,.084,ink)
  }
  box(-45.8,1.46,14.42,.89,.73,.54,dark)
  box(-45.8,1.74,14.26,.89,.18,.55,red)
  for (const x of [-46,-45.55,-44.3]) mug(x,1.11,14.1,paper)
  rod(-44.7,3.45,15.2,.95,.14,ink,side)
  rod(-44.7,3.45,15.1,.82,.08,paper,side)
  box(-44.66,3.56,15.037,.04,.29,.04,ink,0,0,-.43)
  box(-44.82,3.45,15.03,.26,.045,.047,red)
  block('Vend',-40.78,12.86,1.22,2.01,2.8)
  box(-40.72,1.4,12.86,1.17,2.8,2,red)
  box(-41.33,1.56,12.86,.09,1.49,1.76,night)
  plate('FIZZ',-41.37,2.54,12.86,-side,1.76,.4,red)
  for(let i=0;i<3;i++) {
    box(-41.43,.93+i*.46,12.86,.22,.045,1.69,gold)
    for(let j=0;j<5;j++) rod(-41.44,1.14+i*.46,12.24+j*.31,.225,.32,[mint,peach,gold][(i+j)%3])
  }
  box(-41.335,.48,12.86,.1,.26,1.32,ink)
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
    box(-45.98,1.1,z,.43,.065,.95,ink)
  }
  mug(-45.52,1.074,18,red)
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
  // Order runners collect blue totes on one side, then pack on the other.
  for (const z of [7.88,10.17,12.46]) {
    block('Pick cart',-31.5,z,1.35,1.92,1.5)
    for (const x of [-32.04,-30.96]) for (const off of [-.72,.72]) {
      rod(x,.18,z+off,.33,.18,ink,0,side)
      rod(x,.86,z+off,.082,1.27,teal)
    }
    for (const y of [.4,1.13]) {
      box(-31.5,y,z,1.27,.12,1.69,gold)
      for (const i of [-1,1]) {
        box(-31.5,y+.25,z+i*.39,1.11,.4,.72,blue)
        box(-31.5,y+.45,z+i*.39,1.15,.075,.76,teal)
        box(-32.07,y+.26,z+i*.39,.032,.16,.33,paper)
      }
    }
    rod(-31.5,1.58,z+.78,.117,1.18,red,0,side)
  }
  plate('PICK   /   01',-30.15,2.81,10.17,-side,4,.62,teal)
  block('Pack bench',-37.82,16.1,1.74,8,1.74)
  box(-37.84,.49,16.1,1.47,.98,7.8,red)
  box(-37.84,1.01,16.1,1.73,.15,8,ink)
  for(let i=0;i<22;i++) rod(-37.8,1.12,12.39+i*.24,.17,1.62,ice,0,side)
  for(let i=0;i<4;i++) parcel(-37.82,1.22,12.87+i*1.33,1.08,.57+.16*(i%2),.79,[teal,wood,violet,red][i])
  box(-37.84,1.13,18.9,1.59,.12,1.92,skin)
  rod(-37.84,1.26,18.9,.98,.17,blue)
  box(-38.35,1.63,18.9,.12,1.03,.15,dark)
  box(-38.25,2,18.9,.16,.49,.89,ink)
  plate('2.40',-38.144,2,18.9,side,.72,.32,ink,mint)
  for (const z of [14,18.2]) rod(-38.61,2.11,z,.09,2.13,dark)
  plate('PACK   /   02',-38.55,3,16.1,side,4.48,.64,red)
  // A reserve of color-coded paper rolls and a ribbon cutter on the wall.
  block('Paper',-30.96,18.3,1.7,5.85,2.76)
  box(-30.81,.5,18.3,1.36,1,5.81,teal)
  box(-30.91,1.03,18.3,1.59,.11,5.81,skin)
  for (let i=0;i<7;i++) {
    const z=16.12+i*.72
    rod(-30.86,1.85,z,.56,1.5,[gold,peach,mint,blue,violet][i%5])
    rod(-30.86,2.61,z,.18,.022,ink)
  }

  // Three freestanding pallet rows with side aisles and both ends open.
  for (const [r,c] of [teal,red,blue].entries()) {
    const x=-47.92+4.14*r
    block('Pallet rack',x,31.75,1.9,11.66,4.41)
    for (let i=0;i<=4;i++) {
      const z=26.03+2.86*i
      for (const j of [-1,1]) box(x+j*.87,2.15,z,.14,4.3,.14,c)
    }
    for (const y of [.2,1.57,2.94,4.31]) box(x,y,31.75,1.9,.19,11.62,gold)
    for (let i=0;i<4;i++) for (let j=0;j<3;j++) {
      if ((r*7+i*3+j)%11===0) continue
      const z=27.46+2.86*i, y=.32+1.37*j
      box(x,y+.07,z,1.68,.14,2.48,wood)
      for(const k of [-1,1]) {
        parcel(x,y+.15,z+k*.57,1.51,.78+.17*((i+j+r)%2),1.07,[wood,skin,c][(i+j+r)%3])
      }
    }
    for(const k of [-1,1]) plate('RACK  ' + 'ABC'[r],x,3.95,31.75+k*5.89,k>0?0:pi,1.96,.65,c)
  }

  block('Receiving station',-31.36,31.5,2.22,8.66,2.46)
  box(-31.21,.59,31.5,1.98,1.18,8.6,blue)
  box(-31.32,1.18,31.5,2.18,.15,8.64,gold)
  for (const k of [-1,1]) for(const j of [-1,1]) parcel(-31.32,1.27,31.5+2.64*k+.64*j,1.34,.94,1.17,k>0?teal:wood)
  box(-31.23,1.64,31.5,.16,.86,.26,ink)
  box(-31.23,2.06,31.5,.16,.78,1.52,ink)
  for (let i=0;i<4;i++) box(-31.33,1.85+i*.14,31.5,.046,.055,1.23-.16*(i%3),i===2?peach:mint)
  plate('RECEIVING',-30.15,3.31,31.5,-side,5.72,.86,blue)

  // Level threshold from warehouse to truck apron, framed by signal lamps.
  for (const [x,c] of [[-46,red],[-36.5,teal]]) {
    box(x,2.24,45.92,.42,4.48,.42,ink)
    block('Bay post',x,45.92,.42,.42,4.48)
    for (let j=0;j<6;j++) box(x,.29+j*.65,45.91,.45,.3,.45,gold)
    ball(x,4.12,45.65,.38,c===red?peach:mint)
    for(const k of [-1,1]) {
      const a=x+(x<-40?1:-1)
      rod(a,.55,46+k*1.07,.32,1.1,gold)
      rod(a,.87,46+k*1.07,.34,.22,ink)
      block('Dock guard',a,46+k*1.07,.34,.34,1.11)
    }
  }
  box(-41.25,4.56,46,9.55,.82,.37,ink)
  plate('03    /    SHIPPING',-41.25,4.55,45.78,pi,6.42,.64,ink,gold)
  for (const x of [-48.15,-33.11]) {
    block('Outbound pallet',x,44,2.54,2.56,1.6)
    box(x,.1,44,2.52,.2,2.52,wood)
    for (const i of [-1,1]) for(const j of [-1,1]) parcel(x+i*.601,.21,44+j*.601,1.11,.74,1.09,j>0?red:skin)
    parcel(x,.96,44,1.56,.67,1.57,teal)
  }
  // Midnight loading apron. Far buildings are shallow silhouettes on a
  // starry cyclorama rather than a false exit behind the truck.
  box(-40,-.1,52,20,.2,12,'#575277')
  for(const x of [-50,-30]) {
    box(x,3.4,52,.23,6.8,12,night)
    block('Apron wall',x,52,.23,12,6.8)
    box(x,1,52,.27,2,12,teal)
    box(x,1.95,52,.3,.15,12,gold)
  }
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
  block('Parcel Express',-40.05,52,12.09,4.41,4.68)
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
