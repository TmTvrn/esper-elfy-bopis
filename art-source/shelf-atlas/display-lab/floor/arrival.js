// From the forecourt the shop faces -Z. Positive X is screen left.
const pi = Math.PI, half = pi / 2, { sin, cos } = Math
const ink = '#221940', plum = '#4d325e', violet = '#674593', vermilion = '#e24a52'
const petrol = '#105563', jade = '#18b7b0', mint = '#85ffe5'
const gold = '#ffb630', bronze = '#c66c3c', cream = '#fff2c1', white = '#fffbd9'
const candy = ['#ff6454', '#ffcf45', '#54dfae', '#71afff', '#ff7cb9']

export const arrivalStops = [
  { name:'The grand entrance', x:0, z:-23.2, yaw:pi, pitch:.36 },
  { name:'Starfall Pass', x:12, z:-16.7, yaw:-half, pitch:.38 },
  { name:'The pickup arcade', x:-7.5, z:-12.2, yaw:pi-.12, pitch:.1 },
]

// Round-ended extrusions give the wordmark the same silhouette in profile.
// Each letter has a dark molded rim and a narrow cream pinstripe.
function wordmark({ box, put }) {
  const loop = Array.from({ length:21 }, (_, i) => [1.59*cos(i*pi/10),1.99*sin(i*pi/10)])
  const letters = [
    [[[-1.38,-1.97],[-1.38,1.97],[.5,1.97],[1.03,1.82],[1.34,1.42],[1.36,.92],[1.14,.45],[.51,.09],[-1.29,.09]],
     [[.51,.09],[1.19,-.18],[1.53,-.66],[1.53,-1.16],[1.29,-1.66],[.64,-1.97],[-1.38,-1.97]]],
    [loop],
    [[[-1.29,-1.96],[-1.29,1.97],[.39,1.97],[1.04,1.79],[1.44,1.34],[1.51,.75],[1.33,.14],[.92,-.24],[.39,-.39],[-1.28,-.39]]],
    [[[-.71,1.97],[.71,1.97]],[[0,1.97],[0,-1.97]],[[-.71,-1.97],[.71,-1.97]]],
    [[[1.28,1.56],[.68,1.91],[0,2],[-.76,1.9],[-1.29,1.54],[-1.45,1.06],[-1.31,.55],[-.78,.24],[.61,-.13],[1.21,-.41],[1.47,-.89],[1.39,-1.45],[.88,-1.87],[.14,-2.02],[-.69,-1.94],[-1.44,-1.53]]],
  ]
  for (const [i,paths] of letters.entries()) {
    const cx = [8.65,3.77,-1.06,-5.03,-8.92][i], a = [.095,-.055,.068,-.087,.08][i]
    for (const [diameter,depth,z,tint] of [[1.57,1.04,-1.92,ink],[1.28,.29,-2.56,cream],[1.08,.3,-2.84,candy[i]]]) {
      for (const path of paths) {
        let last
        for (const [k,[u,v]] of path.entries()) {
          const x = cx - u*cos(a) - v*sin(a), y = 19.27 - u*sin(a) + v*cos(a) + (i%2 ? .13 : 0)
          // Offset overlapping joins by a few mm to avoid coplanar faces.
          const front = z - k*.004
          put('rod',x,y,front-.009,diameter,depth,diameter,tint,-half)
          if (last) {
            const dx=x-last.x, dy=y-last.y
            box(x-dx/2,y-dy/2,front,Math.hypot(dx,dy),diameter,depth,tint,0,0,Math.atan2(dy,dx))
          }
          last = {x,y}
        }
      }
    }
  }
}

function storefront(api) {
  const {box,ball,put,solid,label} = api
  // Cornices leave the three rows of windows clear.
  for (const y of [5.3,10.7,16.05,18.42]) {
    box(0,y,-.74,60,.4,.64,plum)
    box(0,y+.16,-.82,60,.13,.78,gold)
    for (let x=-27; x<=27; x++) ball(x,y-.06,-1.08,.12,cream)
  }
  for (const sign of [-1,1]) {
    const x = 28.65*sign, color = sign < 0 ? vermilion : jade
    solid('Lantern turret',x-1.14,x+1.14,-1.96,0,0,19)
    put('rod',x,9,-.66,2.35,18,2.35,petrol)
    for (const y of [.45,4.9,10.3,15.66,18.22]) {
      put('rod',x,y,-.66,2.85,.48,2.85,plum)
      put('rod',x,y+.2,-.66,2.94,.13,2.94,gold)
    }
    put('rod',x,19.78,-.66,2.09,2.53,2.09,ink)
    for(let i=-2;i<=2;i++) put('bulb',x+sin(i*.61),19.86,-.66-cos(i*.61),.38,1.96,.38,cream)
    put('spire',x,22.9,-.66,3.94,4.17,3.94,color)
    put('spire',x,24.15,-.66,2.49,4.17,2.49,plum)
    ball(x,26.35,-.66,.54,gold)
    put('gem',x,27.12,-.66,.89,1.26,.89,mint)
    // Repeating candy-striped scalloped awnings along the ground floor.
    for(let i=0;i<30;i++) {
      const xx=sign*(3.62+i*.802), c=i%2?cream:color
      box(xx,4.6,-1.14,.802,.18,1.58,c,-.4)
      put('bead',xx,4.22,-1.86,.82,.48,.23,c)
    }
    // The station's winged wheel crest and folded tails.
    for (let j=0;j<3;j++) {
      const w=8.5-1.28*j
      box(sign*(12.3+w/2),18.45-j*.54,-1.06,w,.53,.6,j===1?bronze:gold,0,0,.18*sign)
    }
    for (const [d,z,c] of [[3.38,-1.37,ink],[2.97,-1.59,gold],[2.62,-1.8,petrol],[.94,-2.04,cream]]) {
      put('rod',sign*12.62,18.87,z,d,.41,d,c,-half)
    }
    for(let j=0;j<8;j++) {
      const a=j*pi/4
      ball(sign*12.62+1.01*sin(a),18.87+1.01*cos(a),-2.07,.28,candy[j%5])
    }

    // A pair of cloisonné comets sail around the sides of the station.
    // These sections have blank wall behind them on the middle floor.
    const center=sign*19.92
    for(const [d,z,c] of [[4.69,-.61,plum],[4.4,-.84,gold],[4.12,-.97,ink]]) {
      put('rod',center,8,z,d,.23,d,c,-half)
    }
    for(let j=-2;j<=2;j++) {
      const length=5.6-Math.abs(j)*.93
      box(center+sign*(length/2+1.57),8+j*.5,-.67,length,.37,.23,candy[j+2],0,0,.16*sign)
    }
    for(let j=0;j<12;j++) {
      const a=j*pi/6
      ball(center+1.91*cos(a),8+1.91*sin(a),-1.1,.17,white)
    }
    if(sign<0) {
      put('gem',center,8,-1.25,1.34,3.3,.84,gold,0,0,-.23)
      put('gem',center,8,-1.25,3.21,1.21,.84,cream,0,0,-.23)
      ball(center,8,-1.66,.64,white)
    } else {
      put('bead',center,8,-1.12,2.31,2.31,1.22,jade)
      put('rod',center,8,-1.09,3.56,.24,2.18,gold,.12,0,.38)
      ball(center-.41,8.54,-1.61,.34,mint)
    }
    // Ribbed edge strips and raised brass dado along the opaque lower walls.
    const start=sign>0?6.61:15.41
    for(const [y,h,c] of [[.48,.87,plum],[.92,.08,gold],[1.09,.08,gold]]) {
      box(sign*(start+27.52)/2,y,-.55,27.52-start,h,.1,c)
    }
    for(let j=0;j<3;j++) box(sign*(26.93-j*.33),10.52,-.57,.13,14.9,.28,gold)
  }
  for (const [w,h,z,c] of [[24.8,6.96,-.56,ink],[24.32,6.62,-.92,gold],[23.97,6.24,-1.12,plum]]) {
    box(0,19.33,z,w,h,.62,c)
  }
  for (let i=-19;i<=19;i++) {
    ball(i*.59,22.35,-1.53,.2,white)
    ball(i*.59,16.33,-1.53,.2,white)
  }
  wordmark(api)

  // A fluted proscenium with a warm, lit underside and a clear central path.
  for (const x of [-2.73,2.73]) {
    solid('Entrance pier',x-.5,x+.5,-3.76,-2.78)
    put('rod',x,2,-3.28,.59,4,.59,petrol)
    for(const [y,d,h,c] of [[.31,.99,.62,plum],[.66,.85,.14,gold],[3.26,.78,.13,gold],[3.52,.97,.39,vermilion]]) {
      put('rod',x,y,-3.28,d,h,d,c)
    }
    put('bulb',x,1.98,-3.56,.095,2.41,.095,cream)
    box(x,2.01,-.49,.94,4.02,.57,petrol)
    box(x,2.01,-.8,.19,4.02,.12,gold)
  }
  box(0,3.94,-2.02,7.04,.42,3.68,plum)
  box(0,4.37,-3.81,7.15,1.26,.31,vermilion)
  for (const y of [3.77,4.96]) box(0,y,-3.82,7.29,.12,.49,gold)
  label('THE WONDER WHEEL',0,4.36,-3.993,pi,6.55,.85,vermilion,cream)
  for (let k=-9;k<=9;k++) {
    ball(k*.376,3.68,-3.75,.155,white)
    if (k%2===0) ball(k*.32,3.73,-1.73,.21,cream)
  }
  for(let i=-4;i<=4;i++) box(i*.73,4.85,-2,.72,.17,3.53,i%2?vermilion:cream,-.29)
}

export function arrival(api) {
  storefront(api)
  court(api)
  starfall(api)
}
// Lacquered runabouts, bell cabs and parcel carriers share a tire mold.
// Leave each windscreen open so the customer is visible from either side.
function motor({box,put,ball,solid},x,z,paint,face,model,driver) {
  const color=candy[paint], hood=face*1.27
  const oval=(dx,y,dz,w,h,d,c)=>put('bead',x+dx,y,z+dz,w,h,d,c)
  solid('Motor',x-1.23,x+1.23,z-2.17,z+2.17,0,model===2?2.75:2.32)
  put('rod',x,.023,z,3.09,.02,4.9,'#241d3b')
  box(x,.56,z,1.93,.41,3.56,ink)
  oval(0,.87,0,2.37,1.21,4.22,color)
  box(x,.91,z,2.01,.4,2.77,color)
  oval(0,.87,hood,2.19,.75,1.74,color)
  oval(0,1.15,-.28*face,1.88,.59,1.87,ink)
  for(const side of [-1,1]) {
    for (const end of [-1,1]) {
      const axle=z+end*1.23
      for(const [off,d,w,c] of [[.97,.99,.51,ink],[1.24,.68,.065,cream],[1.28,.51,.08,petrol],[1.33,.23,.09,gold]]) {
        put('rod',x+side*off,.55,axle,d,w,d,c,0,0,-side*half)
      }
      for(let j=0;j<8;j++) {
        const a=j*pi/4
        box(x+.98*side,.55+.478*cos(a),axle+.478*sin(a),.49,.103,.204,'#352745',a)
      }
    }
    ball(x+.64*side,1.04,z+face*1.93,.29,white)
    ball(x+.63*side,.91,z-face*1.81,.22,'#ff4561')
    oval(.93*side,1.25,-1.2*face,.26,1.1,1.18,color)
    box(x+1.06*side,1.03,z,.065,.13,1.99,gold)
    if(model!==0) put('rod',x+.82*side,1.77,z+.48*face,.077,1.15,.077,gold)
  }
  oval(0,.61,face*1.96,2.06,.21,.32,cream)
  box(x,.89,z+face*2.13,.77,.28,.1,ink)
  for(let j=-2;j<=2;j++) box(x+j*.143,.89,z+face*2.19,.04,.23,.04,gold)
  if(model===2) {
    box(x,1.77,z-1.18*face,1.98,1.61,1.61,petrol)
    box(x,1.85,z-1.18*face,2.01,.18,1.65,gold)
    box(x,1.77,z-1.18*face,.22,1.63,1.66,gold)
  }
  if(model) {
    oval(0,2.34,-.14*face,2.34,.48,2.09,model===2?gold:color)
    put('gem',x,2.67,z-.14*face,.39,.49,.39,cream)
  }
  if(!driver) return
  const skin=candy[(paint+2)%5], count=model===1?3:1
  oval(0,1.63,-.07*face,1.17,.94,.87,skin)
  oval(0,1.38,.14*face,1.46,.25,.97,gold)
  for(let j=0;j<count;j++) {
    const dx=(j-(count-1)/2)*.31, y=1.76+.085*cos(j*pi)
    oval(dx,y,.332*face,.31,.38,.17,ink)
    ball(x+dx+.035,y+.052,z+.406*face,.09,cream)
  }
  for(const sign of [-1,1]) put('gem',x+.44*sign,2.04,z-.09*face,.24,.63,.24,skin,0,0,-sign*.55)
}

function court(api) {
  const {box,put,ball,solid,label}=api
  box(-24,-.1,-15.5,108,.19,31,'#494667')
  box(-24,.002,-1.53,108,.016,3.06,'#bc927d')
  // Widen the sidewalk around the west turret on the annex route.
  box(-28.5,.002,-3.46,6,.016,.8,'#bc927d')
  for(const [x,w,z] of [[-54.75,46.5,-3.12],[-28.5,6,-3.86],[2.25,55.5,-3.12]])
    box(x,.01,z,w,.04,.14,cream)
  for(let i=-77;i<30;i++) box(i,.013,-1.53,.022,.004,3.02,'#9d7476')
  // The annex has a continuous walk behind each row. Far-side
  // visitors join the central crossing without walking in the aisle.
  box(-40.385,.002,-28.5,75.23,.016,1.9,'#bc927d')
  box(-40.385,.01,-27.55,75.23,.04,.1,cream)
  // The double gold guide continues straight through the open doors.
  box(0,.015,-15.5,5.54,.008,31,petrol)
  for(const sign of [-1,1]) {
    box(sign*2.52,.021,-15.5,.11,.008,31,gold)
    for(let i=0;i<15;i++) {
      box(sign*2.04,.027,-1.1-i*2,.38,.009,.38,cream,0,pi/4)
      box(sign*2.04,.034,-1.1-i*2,.19,.007,.19,vermilion,0,pi/4)
    }
  }
  // Street medallion with the same brass hub and milk glass as the indoor ride.
  for (const [i,diam] of [4.52,4.29,4.01,3.35].entries()) {
    put('rod',0,.036+i*.005,-14.05,diam,.005,diam,[gold,ink,vermilion,petrol][i])
  }
  for(let i=0;i<12;i++) {
    const a=i*pi/6
    box(.89*sin(a),.058,-14.05+.89*cos(a),.065,.007,1.48,cream,0,a)
    put('rod',1.85*sin(a),.054,-14.05+1.85*cos(a),.27,.009,.27,cream)
  }
  put('rod',0,.064,-14.05,.83,.009,.83,gold)
  for(const z of [-12,-19.8]) for(let x=-76;x<29;x+=2) if(Math.abs(x)>3) box(x,.007,z,1.03,.018,.105,'#d59b6b')
  // Repeat a bank at 4 m pitch. Separate spans leave room for paths
  // and special-purpose stalls without painting lines across them.
  for(const [z,first,count] of [
    [-6.84,-76,6],[-24.55,-76,6],
    [-6.84,-48,4],[-6.84,-28,4],[-6.84,20,3],
    [-24.55,-48,11],[-24.55,8,6]
  ]) {
    for(let i=0;i<count;i++) {
      const x=first+4*i
      for(const side of [-1,1]) box(x+1.93*side,.006,z,.087,.014,5.75,'#ead6bf')
      box(x,.006,z+(z>-10?2.85:-2.85),3.88,.014,.09,'#ead6bf')
    }
  }
  for(const [i,x] of [-6.7,-11].entries()) {
    box(x,.007,-6.84,4.1,.015,6.38,i?plum:petrol)
    for(const s of [-1,1]) box(x+1.94*s,.018,-6.84,.11,.006,6.18,cream)
    box(x,.018,-9.89,3.95,.006,.11,gold)
    box(x,.018,-3.81,3.95,.006,.11,gold)
    const d=i?'06':'03'
    // Cantilever the header so the driver and the front plate stay visible.
    const post=x-1.16
    solid('Pickup post',post-.19,post+.19,-3.64,-3.2)
    put('rod',post,1.47,-3.4,.14,2.94,.14,ink)
    put('rod',post,.27,-3.4,.39,.54,.39,gold)
    box(post+.21,2.115,-3.4,.72,.116,.13,gold,0,0,.63)
    box(x,2.73,-3.4,2.55,1,.18,ink)
    label('PICKUP  '+d,x,2.73,-3.516,pi,2.39,.81,gold,ink)
    label(d,x,2.73,-3.284,0,2.38,.81,petrol,cream)
    for(const s of [-1,1]) ball(x+.93*s,3.3,-3.4,.23,cream)
  }
  for(const [x,z,paint,face,model,driver] of [
    [-68,-6.84,3,1,1,false],[-60,-24.55,0,-1,0,false],
    [-6.7,-6.92,1,1,1,true],
    [-11,-6.92,0,-1,1,true],[-20,-6.84,4,1,0,true],[-28,-6.84,2,-1,2,true],
    [-44,-6.84,1,1,2,false],[-40,-6.84,3,-1,1,false],
    [20,-6.84,3,1,1,true],[24,-6.84,0,-1,0,false],
    [-44,-24.55,2,1,0,true],[-32,-24.55,4,1,1,false],[-16,-24.55,1,-1,0,false],
    [-8,-24.55,3,1,1,true],[12,-24.55,4,1,0,true],[20,-24.55,2,1,2,true]
  ]) motor(api,x,z,paint,face,model,driver)

  circulation(api)
  airship(api)
  perimeter(api)
  for(const [z,row] of [[-7.8,[-3.6,3.4]],[-29.9,[-72,-52,-46,-26,-4,4,26]]]) for(const x of row) {
    solid('Station lamp',x-.34,x+.34,z-.34,z+.34)
    put('rod',x,.35,z,.65,.7,.65,plum)
    put('rod',x,2.17,z,.17,3.45,.17,petrol)
    put('rod',x,3.62,z,.58,.17,.58,gold)
    put('bulb',x,4.16,z,.78,1.06,.78,white)
    put('spire',x,4.93,z,1.07,.65,1.07,vermilion)
    ball(x,5.33,z,.18,gold)
  }
}

// Beyond the east rail, the little railway crosses a curtain of falling stars.
function starfall({box,put,ball}) {
  const indigo='#423467', iris='#8963b4', ice='#97e5f6', pool='#217ca7'
  // Vertical flutes in the cliffs carry the silhouette beyond the roofline.
  for (const [i,[z,h]] of [[-40,24],[-33,30],[-27,23],[-22,32],[-17,38],[-13,30],[-5,26],[1,32],[9,21],[16,33],[24,29],[30,22],[38,26],[45,31]].entries()) {
    const x=47+(i%3)*2, col=i%2 ? plum : indigo
    put('rod',x,h*.25-2,z,17,h*.5+4,14,col)
    put('spire',x,h*.71,z,18,h*.58,15,i%2 ? violet : iris)
    put('spire',x,h*.948,z,5.23,h*.145,4.9,i%3?ice:cream)
    for(const side of [-1,1]) {
      const a=h*(.4+.08*sin(z*side)), xx=x-8, zz=z+side*2.27
      put('rod',xx,a/2-2,zz,6,a+4,5,side<0 ? violet : indigo)
      put('rod',xx,a,zz,6.26,.41,5.25,iris)
      put('spire',xx,a+1.4,zz,4.2,3.1,4.2,plum)
      put('gem',xx,a+3.1,zz,1.15,2.6,1.15,candy[i%5])
    }
  }
  // Raised spring, water ribbons, foam, and a translucent-looking splash pool.
  put('rod',39,10,-17,8,22,10,indigo)
  put('rod',38,21,-17,7.5,1.17,9,iris)
  put('rod',38,21.6,-17,7.63,.38,8.85,jade)
  put('rod',36,-.18,-17,11,.56,20,pool)
  put('rod',36,.11,-17,10,.12,18,jade)
  for(let i=-6;i<=6;i++) {
    const z=-17+i*.5, x=34.95+i*i*.034, height=21.8-Math.abs(i)*.107
    put('rod',x,height/2,z,1.3,height,.94,[ice,'#4fbddd',jade,mint][(i+6)%4])
    put('bead',x-.6,.28,z,3.6,1.3+.64*cos(i*2),1.94,ice)
    for(let k=0;k<3;k++) {
      const y=1.57+(7*k+(i+6)*4.95)%18
      put('bulb',x-.67,y,z,.086,.97+.54*sin(i+k),.086,white)
      ball(x-1.8+.4*cos(k+i),1+.8*sin(i*4+k),z,.3+.16*cos(k+i),mint)
    }
  }
  for(const [z,y,s] of [[-17,25.3,1],[-19.6,24,.44],[-15,27.2,.33]]) {
    put('gem',36,y,z,1.88*s,5.02*s,1.88*s,gold)
    put('gem',36,y,z,1.33*s,1.47*s,4.4*s,cream)
    ball(35.14,y,z,1.07*s,white)
  }

  // Two portals with receding rings of amber bulbs. Each concentric arch
  // is a round disk on a rectangular base, facing the raised forecourt.
  for(const z of [-27,-7]) {
    box(36.7,4.1,z,8.1,8.6,10.1,indigo)
    for(const [x,w,c] of [[32.6,8.6,plum],[32.44,7.79,bronze],[32.25,7.39,ink],[32.13,4.51,petrol],[32.02,3.98,ink],[31.89,1.75,gold]]) {
      put('rod',x,3.27,z,w,.22,w,c,0,0,half)
      box(x-.01,1.63,z,.22,3.27,w,c)
    }
    for(let k=-8;k<=8;k++) {
      const a=k*pi/16
      box(32.34,3.27+4.24*cos(a),z+4.24*sin(a),.68,.82,.7,k%4?iris:gold,a)
      ball(32.01,3.27+3.38*cos(a),z+3.38*sin(a),.2,cream)
    }
    for(const s of [-1,1]) {
      for(const y of [.7,1.45,2.2,2.95]) ball(32,y,z+3.38*s,.2,cream)
      box(31.1,.23,z+.82*s,2.13,.11,.12,bronze,0,s*.26)
    }
  }
  // The viaduct's central span is open to the falls behind it.
  for(const [y,w,h,c] of [[8.1,2.3,.73,plum],[8.47,2.45,.14,gold],[8.62,2.05,.16,ink]]) {
    box(32.8,y,-17,w,h,34,c)
  }
  for(let j=-9;j<=9;j++) {
    const a=j*pi/18
    box(32.68,2.42+5.64*cos(a),-17+5.64*sin(a),1.66,.69,1.02,plum,a)
    ball(31.82,2.42+5.64*cos(a),-17+5.64*sin(a),.27,gold)
  }
  for(const z of [-22.64,-11.36]) box(32.68,1.29,z,1.66,2.55,.71,plum)
  for(let i=0;i<5;i++) {
    const z=-24.5+3.81*i, c=candy[i]
    box(32.8,9.13,z,1.81,.4,3.78,ink)
    for(const offset of [-1.12,0,1.12]) {
      put('rod',31.86,9.13,z+offset,.86,.24,.86,vermilion,0,0,half)
      put('rod',31.73,9.13,z+offset,.57,.14,.57,gold,0,0,half)
    }
    if(i===0) {
      put('rod',32.8,9.99,z-.45,1.38,3.16,1.38,vermilion,-half)
      put('spire',32.8,10.82,z-1.21,1.08,1.27,1.08,ink,pi)
      ball(32.8,10.03,z-2.05,.82,white)
      for(let k=0;k<6;k++) {
        const size=.75+.3*k
        put('bead',32.8,12.1+k*.96,z-1.2+k*k*.26,size,size,size*1.26,cream)
      }
    }
    const length=i?3.46:1.47, mid=i?z:z+1.08
    box(32.8,10.05,mid,1.85,1.83,length,c)
    box(32.8,11.03,mid,2.13,.29,length+.23,petrol)
    for(let j=0;j<(i?3:1);j++) put('bulb',31.85,10.31,i?mid+j-1:mid,.24,.94,.77,cream)
  }
}

// Low brass rails follow the deck edge, including the two new extensions.
// Keep the same gaps in the rendered rail and the collision model.
function perimeter({solid,box,put,ball,label}) {
  function rail(x,z,X,Z) {
    const length=Math.hypot(X-x,Z-z), n=Math.ceil(length/2)
    solid('Terrace rail',x-.14,X+.14,z-.14,Z+.14)
    for(const [y,h,c] of [[.24,.48,plum],[.52,.1,bronze],[1.06,.08,gold]])
      box((x+X)/2,y,(z+Z)/2,X-x||.24,h,Z-z||.24,c)
    for(let i=0;i<n;i++){
      const u=x+(X-x)*i/n,v=z+(Z-z)*i/n
      put('rod',u,.71,v,.135,.88,.135,petrol)
      ball(u,1.14,v,.176,cream)
    }
  }
  rail(-78,0,-50,0)
  rail(-78,-31,-6,-31)
  rail(6,-31,30,-31)
  rail(30,-31,30,0)
  rail(-78,-31,-78,-20)
  rail(-78,-12,-78,0)
  rail(-6,-41,6,-41)
  for(const x of [-6,6])rail(x,-41,x,-31)

  // Outbound and inbound lanes end at a striped transit portal.
  box(-81,-.1,-16,6,.19,8,'#494667')
  for(const z of [-20,-12]){
    rail(-84,z,-78,z)
    box(-83,2.75,z,.95,5.5,.62,plum)
    solid('Tunnel pier',-83.5,-82.5,z-.31,z+.31)
    for(const y of [1.5,3,4.5])ball(-82.51,y,z,.25,cream)
  }
  box(-83,5.4,-16,1,.98,8.6,petrol)
  label('ORBIT   /   07',-82.47,5.4,-16,half,5,.78,petrol,cream)
  box(-84,2.65,-16,.1,5.3,8,ink)
  solid('Road limit',-84.1,-83.95,-20,-12)
  for(let x=-82;x<=-75;x+=2)box(x,.007,-16,1.15,.014,.12,cream)
  for(const k of [-1,1]){
    const z=-16+k*1.9
    box(-79,.009,z,2.5,.018,.18,gold)
    for(const side of [-1,1])box(-79+k*.92,.01,z+side*.33,1,.019,.18,gold,0,k*side*.7)
  }
}

function circulation({solid,box,put,label,ball}) {
  // Zebra bars flank the wheel inlay. Keep the brass spokes exposed.
  for(const z of [-10,-10.95,-16.95,-17.9,-18.85,-19.8,-20.75,-21.7])
    box(0,.03,z,3.5,.012,.53,cream)
  for(const k of [-1,1]){
    box(k*3.37,.015,-16,.25,.016,7.1,cream)
    // Corner guards separate the approach to the crossing from cars.
    for(const z of [-9.25,-22.52]){
      const x=k*2.55
      solid('Walk guard',x-.16,x+.16,z-.16,z+.16)
      put('rod',x,.44,z,.29,.88,.29,ink)
      put('rod',x,.68,z,.31,.14,.31,gold)
      ball(x,.93,z,.33,mint)
    }
  }
  // Four staff stalls feed a single front walk, clear of the truck route.
  box(-42,.001,-6.84,15.92,.01,5.82,plum)
  box(-32.8,.022,-5.6,2.4,.01,8.42,petrol)
  box(-34.2,.026,-1.43,2.4,.01,2.86,petrol)
  for(const k of [-1,1])box(-32.8+k*1.12,.03,-6.38,.083,.01,6.86,gold)
  for(const x of [-48,-44,-40,-36]){
    box(x,.021,-9.52,3.74,.012,.24,gold)
    box(x,.24,-3.53,2.44,.48,.26,ink)
    solid('Crew stop',x-1.22,x+1.22,-3.66,-3.4)
    label('CREW',x,.25,-3.68,pi,1.61,.39,plum,cream)
    label('CREW',x,.25,-3.38,0,1.61,.39,plum,cream)
  }

  // Two 4 m wide stalls share a flush 3.2 m transfer aisle. The gold
  // guide leads onto the front sidewalk before turning toward the entry.
  const blue='#2557ad'
  for(const x of [6,13.2]){
    box(x,.004,-6.84,4,.016,5.84,blue)
    for(const k of [-1,1])box(x+k*1.95,.018,-6.84,.1,.01,5.84,white)
    box(x,.018,-9.71,4,.01,.1,white)
    solid('Access sign',x-.12,x+.12,-3.61,-3.37)
    put('rod',x,1.14,-3.49,.13,2.28,.13,petrol)
    box(x,2.28,-3.49,2.34,.83,.13,blue)
    label('ACCESS',x,2.28,-3.58,pi,2.2,.68,blue,white)
    // Painted wheelchair in local coordinates viewed from the drive.
    for(const [d,c,y] of [[1.88,white,.018],[1.42,blue,.028]])
      put('rod',x+.32,y,-7.43,d,.008,d,c)
    put('rod',x+.35,.035,-5.19,.58,.008,.58,white)
    for(const [dx,dz,w,d,a] of [[.25,-6.28,.25,1.44,.14],[-.13,-6.19,.9,.22,0],
      [-.42,-6.93,1.43,.23,0],[-1.15,-7.42,.25,1.23,.43],[-1.48,-7.93,.51,.23,0]])
      box(x+dx,.042,dz,w,.01,d,white,0,a)
  }
  box(9.6,.019,-5.64,3.18,.01,8.25,petrol)
  for(let i=0;i<7;i++)box(9.6,.031,-4.31-i*.82,2.77,.01,.13,cream,0,.32)
  box(6.18,.026,-1.52,9.96,.01,1.54,petrol)
  for(let x=3.4;x<=9.6;x+=1.2)for(const k of [-1,1])
    box(x,.036,-1.52+k*.18,.54,.008,.1,gold,0,-k*.74)

  // Return carts from the sidewalk. A closed rail backs onto the drive.
  for(const k of [-1,1]){
    const x=17.5+k*1.37
    solid('Cart rail',x-.08,x+.08,-9.6,-4)
    box(x,.84,-6.8,.13,.16,5.6,petrol)
    for(const z of [-9.54,-4.06])put('rod',x,.47,z,.16,.94,.16,gold)
  }
  solid('Cart return',16.13,18.87,-9.62,-6.58)
  box(17.5,.84,-9.54,2.74,.16,.16,petrol)
  put('rod',17.5,1.24,-9.54,.13,2.48,.13,petrol)
  box(17.5,2.35,-9.54,2.31,.75,.15,ink)
  for(const k of [-1,1])label('CARTS',17.5,2.35,-9.54+k*.09,k>0?0:pi,2.16,.59,ink,cream)
  for(const z of [-8.7,-8,-7.3]){
    box(17.5,.67,z,1.02,.56,1.24,jade)
    box(17.5,.93,z,1.05,.12,1.26,petrol)
    box(17.5,.96,z,.9,.08,1.1,ink)
    box(17.5,1.11,z+.62,1.13,.13,.15,gold)
    for(const k of [-1,1]){
      box(17.5+.46*k,.71,z+.59,.08,.84,.08,petrol)
      for(const axle of [-.43,.45])put('rod',17.5+k*.41,.2,z+axle,.4,.14,.4,ink,0,0,half)
    }
  }
}

// Luna Line's lantern beetle. The moored gondola is a scenic destination,
// with clear standing space on the platform and no boarding interaction.
function airship({box,put,ball,label,solid}) {
  const z=-37.6
  box(0,-.1,-36,12,.19,10,plum)
  box(0,.015,-33,5.54,.008,4,petrol)
  for(const k of [-1,1])box(k*2.52,.021,-33,.11,.008,4,gold)
  for(const [d,y,c] of [[10,.03,gold],[9.67,.04,ink],[9.21,.05,petrol]])
    put('rod',0,y,z,d,.01,d*.65,c)
  solid('Luna Line',-4.38,4.38,z-2.08,z+2.08,0,10)
  put('bead',0,1.08,z,8.61,1.87,4.1,vermilion)
  put('bead',0,1.63,z,8.72,.59,4.23,gold)
  put('bead',0,2.17,z,8.26,2.09,3.98,ink)
  put('bead',0,3.16,z,8.19,.7,3.95,jade)
  box(0,1.38,z+1.88,2.67,2.73,.48,petrol)
  for(const k of [-1,1]){
    box(k*.58,1.36,z+2.13,1.11,2.61,.08,bronze)
    put('bulb',k*.58,1.82,z+2.18,.87,1.27,.13,mint)
    for(let i=0;i<3;i++){
      const a=k*(.46+i*.36)
      put('bead',4.08*sin(a),2.28,z+1.96*cos(a),1.08,1.04,.31,cream,0,a)
      put('bead',4.13*sin(a),2.28,z+2.02*cos(a),.87,.85,.33,jade,0,a)
    }
    for(const side of [-1,1])
      put('rod',k*2.41,4.48,z+side*.96,.14,4,.14,gold,0,0,-k*.26)
    // Swept fins and two curling feelers with lantern tips.
    for(let i=0;i<3;i++)
      put('gem',k*(3.38+i*.36),7.85-i*.67,z,3.4,1.06,2.3,[gold,vermilion,plum][i],0,0,k*.54)
    for(let i=0;i<=10;i++)
      ball(k*(1.08+.134*i),8.89+.28*i-.011*i*i,z+.13*i,.24,plum)
    ball(k*2.42,10.59,z+1.3,.66,cream)
  }
  box(0,3,z+2.11,3.21,.65,.24,ink)
  label('LUNA  LINE',0,3,z+2.25,0,3,.56,ink,cream)
  // Individually inflated lobes taper into gold collars at each pole.
  for(let i=0;i<12;i++){
    const a=i*pi/6
    put('bead',2.42*sin(a),7.19,z+1.45*cos(a),2.53,5.28,2.38,i%2?vermilion:'#ff8866',0,a)
  }
  for(const k of [-1,1]){
    put('rod',0,7.19+2.29*k,z,3.58,.42,3.33,gold)
    put('bead',0,7.19+2.5*k,z,3.24,.75,3.2,petrol)
    const x=k*1.16
    put('bead',x,7.22,z+2.27,1.69,1.95,.94,cream)
    put('bead',x,7.22,z+2.57,1.21,1.53,.83,ink)
    ball(x-.17,7.52,z+2.94,.36,white)
  }
  put('gem',0,6.37,z+2.47,.94,1.15,.97,gold)
}
