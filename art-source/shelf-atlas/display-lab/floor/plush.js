import { liloon } from './liloon.js'
import { stitchKit } from './stitch-kits.js'

// Attic islands. Atlas 124 sets the rounded footprint and colour bands.
// Atlas 134 supplies the Moon Buddies, rover showcase and rocket cartons.
const pi=Math.PI, tau=pi*2, {sin,cos}=Math
const ink='#172148', ocean='#0c576a', mint='#72ffe7', milk='#ffeed3', gold='#ffb72f'
const silver='#c1d6ec', cherry='#f14349', rose='#ff779f', lime='#93e340', sky='#3caaff'
const floor=10.8

// Coordinates relative to the base of a toy. The local face is +Z.
function toy(put,x,y,z,a=0,s=1) {
  return (shape,u,v,w,width,height,depth,color,rx=0,rz=0) =>
    put(shape,x+s*(u*cos(a)+w*sin(a)),y+s*v,z+s*(w*cos(a)-u*sin(a)),
      width*s,height*s,depth*s,color,rx,a,rz)
}

// A Soft Studio pincushion in its first spin. A curled strand of fleece
// climbs out of the top, long before it grows into the loop on the wall.
function spindle(p,c,phase) {
  const tilt=(phase-1)*.255,teal='#0f7170',plum='#562254'
  const thread=[rose,teal,gold][phase]
  p('bead',0,.345,0,.886,.611,.587,c,0,tilt)
  for(const k of [-1,1]){
    p('rod',0,.34+k*.284,0,.747,.112,.529,plum)
    p('rod',0,.34+k*.266,0,.769,.064,.558,thread)
    for(const a of [-.746,.746])p('box',k*.335,.339+k*.024,.194,.124,.032,.027,milk,0,a)
  }
  p('rod',0,.346,.246,.501,.128,.501,plum,pi/2)
  p('rod',0,.346,.312,.411,.066,.411,gold,pi/2)
  p('rod',0,.346,.338,.336,.052,.336,ink,pi/2)
  p('gem',0,.346,.381,.223,.306,.066,mint,0,-.36)
  for(const k of [-1,1])p('bulb',k*.018,.346+k*.051,.403,.076,.079,.057,ink)
  p('box',0,.346,.433,.023,.11,.023,gold,0,-.34)
  p('bulb',-.053,.414,.418,.052,.042,.022,milk)
  // Three loose pins and a tuft of spun yarn silhouette against the air.
  for(let i=0;i<3;i++){
    const x=-.032-i*.128,y=.916-i*.086
    p('rod',x*.77,y-.113,0,.035,.273,.035,plum,0,.26*i)
    p('bulb',x,y,0,.15,.15,.15,[gold,rose,teal][i])
  }
  for(let i=0;i<3;i++){
    p('bulb',.117+i*.106,.786-.057*Math.abs(i-1),.037,.226,.236,.233,milk)
  }
}

function softIsland({box,put,solid,logo,figure}) {
  const x=-4.88, front=30.47, back=32.46, middle=(front+back)/2
  solid('Moon Buddies',x-1.41,x+1.41,front-.58,back+.58,floor,floor+2.74)
  for(const end of [front,back]) {
    solid('Moon Buddies',x-1.07,x+1.07,end-1.27,end+1.27,floor,floor+2.74)
    solid('Moon Buddies',x-.61,x+.61,end-1.44,end+1.44,floor,floor+2.74)
  }
  function tray(y,r,h,c) {
    box(x,floor+y,middle,2*r,h,back-front,c)
    for(const z of [front,back]) put('rod',x,floor+y+.001,z,2*r,h,2*r,c)
  }
  tray(.14,1.28,.28,ocean)
  tray(1.19,.77,2.08,ink)
  const colors=['#ad1e54','#ed3873',rose,sky]
  for(const [i,c] of colors.entries()) {
    const bottom=.29+i*.61, y=floor+bottom
    tray(bottom-.041,1.42,.115,milk)
    tray(bottom-.031,1.425,.06,gold)
    tray(bottom-.037,1.43,.023,i%2?mint:rose)
    for(const side of [-1,1]) {
      const center=side===1?back:front
      for(let j=-3;j<=3;j++) {
        const a=(side===1?0:pi)+pi*j/7, r=1.114+.028*cos(i+j)
        if(side<0 && Math.abs(j)<2){
          if(i===2)continue // The sign occupies this part of the curved shelf.
          if(i===3){
            figure(j===0?'four_phases_3d':'orbitot',x+r*sin(a),y+.024,center+r*cos(a),.526,a,'plush')
            continue
          }
        }
        liloon(toy(put,x+r*sin(a),y+.0175,center+r*cos(a),a+.086*sin(j*i),.46),c,[2,1,1,0][i])
      }
      for(let j=0;j<4;j++) {
        const z=front+.24+j*.5
        liloon(toy(put,x+side*1.114,y+.0165,z,side*pi/2+.08*cos(j),.455),c,i%3)
      }
    }
  }
  tray(2.151,.773,.068,ocean)
  // The little pilots stand in front of the sample. A spring of launch
  // vapour lifts the big crescent clear of their domes.
  for(let j=0;j<4;j++){
    const w=.778-j*.104
    put('bead',x,floor+2.296+j*.149,front-j*.095,w,.255,w,j%2?mint:milk)
  }
  liloon(toy(put,x,floor+2.851,front-.285,pi,1.058),lime,2,true)
  // Carry packs on a short two-sided raised rack inside the ring of plush.
  for(const k of [-1,1]) {
    for(let j=0;j<4;j++) {
      const z=front+.604+j*.306
      box(x+k*.31,floor+2.52,z,.31,.68,.293,ocean)
      box(x+k*.47,floor+2.528,z,.018,.585,.284,colors[j])
      put('rod',x+k*.49,floor+2.55,z,.232,.056,.232,milk,0,0,pi/2)
      put('gem',x+k*.524,floor+2.55,z,.06,.209,.182,colors[j])
      box(x+k*.31,floor+2.929,z,.055,.139,.19,gold)
    }
    logo('moonport',x+k*1.457,floor+2.127,middle,k*pi/2,1.852,.618)
  }
  mobile(put,x,floor+4.05,middle)
  // A passenger waits on a tiny landing pad at the other end.
  put('rod',x,floor+2.214,back,.766,.059,.766,gold)
  figure('orbitot',x,floor+2.244,back,.727,.31)
  // Keep this badge below the moving gondolas and the overhead train.
  box(x,floor+1.79,front-1.111,1.445,.511,.198,ocean)
  logo('moonport',x,floor+1.8,front-1.23,pi,1.862,.619)
}

function mobile(put,x,y,z) {
  // The spoke wheel is a lamp-studded flying saucer with three little
  // gondolas tangent to the outer edge. Each has an individual passenger.
  const hub=toy(put,x,y,z)
  hub('bead',0,.085,0,2.52,.77,2.52,silver)
  hub('rod',0,.094,0,2.55,.143,2.55,ocean)
  hub('rod',0,.532,0,1.15,.63,1.15,milk)
  hub('bead',0,.814,0,1.23,.58,1.23,sky)
  hub('rod',0,2.23,0,.037,2.81,.037,gold)
  for(let j=0;j<24;j++) {
    const a=j*tau/24
    hub('bulb',1.27*sin(a),.094,1.27*cos(a),.111,.111,.111,[rose,mint,gold][j%3])
    if(j%2===0) hub('rod',.588*sin(a),.554,.588*cos(a),.172,.17,.172,ink)
  }
  for(let i=0;i<3;i++) {
    const a=pi+.26+i*tau/3, c=[lime,sky,rose][i]
    const dx=1.294*sin(a), dz=1.294*cos(a)
    const craft=toy(put,x+dx,y+.41,z+dz,a)
    craft('rod',0,1.61,0,.018,3.26,.018,gold)
    craft('bead',0,0,0,1.73,.747,.84,c,0,.153)
    craft('bead',0,0,0,1.831,.129,.916,milk,0,.153)
    craft('spire',-.672,.237,0,.47,.926,.23,c,0,.51)
    craft('rod',-.82,-.139,0,.428,.363,.428,gold,0,pi/2)
    craft('gem',-1.045,-.139,0,.484,.237,.237,mint)
    liloon(toy(put,x+dx,y+.682,z+dz,a+.65,.508),[sky,rose,lime][i],i)
  }
}

// Red-tipped enamel samples and matching boxes all face the same aisle.
function rocket(p) {
  p('rod',0,.51,0,.371,.695,.371,milk)
  p('spire',0,1.012,0,.379,.369,.379,cherry)
  p('rod',0,.261,0,.393,.066,.393,gold)
  p('rod',0,.63,.174,.19,.045,.19,ocean,pi/2)
  p('bulb',-.02,.656,.201,.057,.057,.026,mint)
  for(const side of [-1,1]) p('gem',side*.195,.232,0,.174,.551,.114,cherry,0,side*.43)
}

function rover(put,x,y,z) {
  const p=toy(put,x,y,z,pi+.28)
  p('box',0,.306,0,1.23,.204,.56,silver)
  p('bead',-.16,.503,0,.905,.439,.585,milk)
  p('bead',.025,.54,0,.493,.441,.594,ocean)
  p('rod',-.476,.793,0,.047,.513,.047,ink)
  p('bead',-.485,1.024,0,.442,.099,.442,silver,0,-.53)
  p('bulb',-.408,1.149,0,.103,.103,.103,cherry)
  for(const k of [-1,1]) {
    p('bulb',.601,.38,k*.19,.142,.142,.142,mint)
    for(const dx of [-.5,0,.5]) {
      p('rod',dx,.201,k*.34,.407,.213,.407,ink,pi/2)
      p('rod',dx,.201,k*.453,.261,.051,.261,silver,pi/2)
      p('rod',dx,.201,k*.484,.125,.044,.125,gold,pi/2)
    }
  }
}

function starline({put,box,solid,ball,label,art,figure,logo}) {
  const x=4.88,z=30.47
  const round=(dy,d,h,c)=>put('rod',x,floor+dy,z,d,h,d,c)
  solid('Lunar Rover',x-1.31,x+1.31,z-.81,z+.81,floor,floor+2.48)
  solid('Lunar Rover',x-.83,x+.83,z-1.31,z+1.31,floor,floor+2.48)
  round(.13,2.49,.26,ocean)
  round(.663,2.562,.845,milk)
  for(const [y,d,h,c] of [[.266,2.61,.066,gold],[1.079,2.61,.089,cherry],
      [1.136,2.624,.046,gold],[1.194,2.374,.078,ink],[2.506,2.355,.069,milk],[2.558,2.385,.056,gold]]) round(y,d,h,c)
  for(let i=0;i<24;i++) {
    const a=i*tau/24
    ball(x+1.246*sin(a),floor+.159,z+1.246*cos(a),.084,mint)
    if (i%6===3) put('rod',x+1.107*sin(a),floor+1.869,z+1.107*cos(a),.043,1.29,.043,silver)
  }
  label('LUNAR ROVER',x,floor+.733,z-1.294,pi,1.32,.281,milk,ink)
  label('LITTLE ROVERS  •  BIG TOMORROWS',x,floor+.478,z-1.294,pi,1.31,.14,milk,ocean)
  rover(put,x,floor+1.233,z)

  // The aisle approaches at an angle. Turn the front marquee towards it
  // and hold it above the glass, clear of the dish and the moon behind.
  const view=pi+.641
  const sign=toy(put,x,floor+3.012,z,view)
  for(const s of [-1,1]){
    sign('rod',s*.932,-.119,.469,.076,.858,.076,ocean)
    sign('bulb',s*1.24,0,.722,.154,.154,.154,gold)
  }
  sign('box',0,0,.593,2.462,.625,.187,ink)
  sign('box',0,-.326,.597,2.402,.039,.193,gold)
  logo('star',x+.713*sin(view),floor+3.024,z+.713*cos(view),view,2.633,.841)

  // Eddy Spiral mixes a real miniature spiral. The low sample bench
  // lets shoppers look down into it, with the smaller casts on the rim.
  const stir='galaxy_stirrer',cx=2.354,cz=29.784
  solid('Starline',cx-1.094,cx+1.094,cz-.699,cz+.699,floor,floor+2.511)
  solid('Starline',cx-.717,cx+.717,cz-1.096,cz+1.096,floor,floor+2.511)
  const bench=toy(put,cx,floor,cz)
  for(const [h,d,t,c] of [[.089,2.031,.178,ocean],[.316,2.069,.284,milk],[.473,2.19,.062,gold],
    [.522,2.153,.036,ink],[.644,1.239,.211,ocean],[.761,1.33,.045,mint]])
    bench('rod',0,h,0,d,t,d,c)
  figure(stir,cx,floor+.784,cz,1.759,pi+.102)
  for(let j=-2;j<=2;j++){
    const a=pi+.487*j,u=cx+.883*sin(a),v=cz+.883*cos(a)
    put('rod',u,floor+.569,v,.396,.064,.396,j%2?rose:sky)
    // Turn the starry fins toward the Starline approach.
    figure(j===2?'nebulurk':stir,u,floor+.601,v,.381,j===2?a-.824:a+.06)
  }
  label('EDDY SPIRAL',cx,floor+.33,cz-1.045,pi,1.226,.219,milk,ocean)
  for(let i=0;i<12;i++){
    const a=i*pi/6
    ball(cx+1.051*sin(a),floor+.116,cz+1.051*cos(a),.067,i%2?rose:mint)
  }

  // A stepped endcap brings the launch kits into the gap between the
  // showcases. The large red nose cone mirrors the sample in study 011.
  const end=2.973
  solid('Starline',2.612,3.333,31.153,33.861,floor,floor+2.516)
  box(end,floor+.854,32.509,.705,1.707,2.684,ink)
  for(let i=0;i<2;i++){
    const y=floor+.453+i*.811
    box(end,y,31.281,.668,.758,.244,cherry)
    art('134-06',end,y,31.149,pi,.613,.711)
    box(end,y-.369,31.289,.699,.041,.296,gold)
  }
  box(end,floor+1.729,32.521,.719,.091,2.717,milk)
  put('rod',end,floor+1.827,31.603,.722,.104,.722,gold)
  rocket(toy(put,end,floor+1.884,31.604,pi+.283,1.339))
  for(let j=0;j<3;j++){
    const v=32.306+j*.543
    rocket(toy(put,end,floor+1.784,v,-pi/2,.783))
    for(let i=0;i<3;i++){
      const y=floor+.318+i*.543
      box(2.628,y,v,.118,.506,.524,ocean)
      art(['011-07','011-03','134-01'][i],2.559,y,v,-pi/2,.493,.481)
    }
  }

  // Freestanding gondola behind the cylindrical showcase.
  solid('Starline',x-1.626,x+1.626,31.943,33.866,floor,floor+2.41)
  box(x,floor+.565,32.9,3.24,1.13,1.91,ocean)
  box(x,floor+1.711,32.9,3.19,1.22,.38,ink)
  for(const y of [.14,.63,1.138]) box(x,floor+y,32.9,3.259,.076,1.934,gold)
  for(const side of [-1,1]) {
    const a=side<0?pi:0
    for(let j=-3;j<=3;j++) {
      const xx=x+j*.451
      for(let tier=0;tier<2;tier++) {
        const y=floor+.404+.5*tier
        box(xx,y,32.9+side*.942,.422,.433,.162,cherry)
        if(Math.abs(j)===2){
          box(xx,y,32.9+side*1.03,.37,.391,.019,ocean)
          if(tier) rocket(toy(put,xx,y-.16,32.9+side*1.045,a,.25))
          else roverCarton(put,xx,y,32.9+side*1.05,a)
        }else{
          const id=tier?'134-06':j===0?'011-01':j<0?'011-02':'134-01'
          art(id,xx,y,32.9+side*1.035,a,.389,.41)
        }
      }
      rocket(toy(put,xx,floor+1.176,32.9+side*.53,a,.714))
    }
    label('ROCKET HIGHER',x,floor+2.166,32.9+side*.201,a,2.935,.28,ink,milk)
    if(side>0)logo('star',x,floor+2.927,32.9+side*.211,a,3.383,1.081)
  }
  box(x,floor+2.854,32.9,3.45,1.072,.36,ink)
  // Suspended crater globe and an orbiting, suited-up Moon Buddy.
  const globe=toy(put,x,floor+4.447,z)
  globe('rod',0,1.923,0,.02,2.536,.02,gold)
  globe('bead',0,0,0,1.71,1.71,1.71,silver)
  for(let j=0;j<12;j++) {
    const a=j*pi/6,b=.596*sin(j*8)
    globe('bead',.793*cos(b)*sin(a),.793*sin(b),.793*cos(a)*cos(b),.298,.295,.289,'#87a1bd')
  }
  globe('rod',0,0,0,2.473,.051,2.473,gold,.15,-.335)
  // From the approach these hang either side of the globe. The slogan
  // rides toward the aisle so it cannot disappear behind the craters.
  globe('rod',-1.744,1.501,.455,.018,3.504,.018,gold)
  liloon(toy(put,x-1.744,floor+3.625,z+.455,pi+.28,.804),milk,2,true)
  const a=pi+1.02, u=x+1.54, v=z-1.4
  put('rod',u,floor+6.19,v,.015,2.968,.015,gold)
  box(u,floor+4.29,v,.861,.861,.861,cherry,0,a)
  for(const [k,line] of ['MORE PLAY','LESS GRAVITY'].entries()) {
    label(line,u+.435*sin(a),floor+4.406-.23*k,v+.435*cos(a),a,.776,.211,milk,ocean)
  }
}

function roverCarton(put,x,y,z,a) {
  const p=toy(put,x,y,z,a)
  p('box',0,-.148,0,.357,.077,.022,milk)
  p('box',0,-.036,0,.277,.129,.038,silver)
  p('gem',-.048,.074,0,.13,.115,.048,gold)
  for(const u of [-.103,0,.103]) p('rod',u,-.092,.015,.076,.05,.076,ink,pi/2)
}

// Atlas 025. Face the craft kits west towards Plush Theater and use the
// reverse side for the two matching rows of Patchwork Pals cartons.
function softStudio({put,box,ball,solid,label,art,logo,figure}) {
  const x=22.68,z=21.98, berry='#aa3555', peach='#ffa29d', wood='#d27a49'
  const yarn=[ocean,mint,gold,'#ff8051',rose,'#9c60d6','#eb4c7a',cherry]
  solid('Soft Studio',x-1.07,x+1.07,z-.99,z+.99,floor,floor+2.94)
  box(x,floor+.848,z,1.52,1.59,1.87,berry)
  for(const h of [.108,.909,1.616,2.218]) {
    box(x,floor+h,z,2.116,.083,1.978,milk)
    box(x,floor+h-.018,z,2.135,.041,1.994,wood)
  }
  for(const sign of [-1,1]) {
    const a=sign*pi/2
    const row=(items,start,h)=>{
      const step=1.854/items.length
      for(const [index,project] of items.entries()) {
        const w=Math.min(h*.852,step-.08), u=(index-(items.length-1)/2)*step
        const y=floor+start+h/2, zz=z-sign*u
        // Recess the tray so the raised felt stays behind the shelf lip.
        box(x+sign*.871,y,zz,.218,h,w+.04,peach)
        stitchKit({put,art},project,x+sign*.98,y,zz,a,w,h-.017)
      }
    }
    if(sign<0) {
      row(['loom','curl'],.15,.705)
      row(['tuft','zip','tuft'],.951,.61)
    } else {
      row(['zip','loom','zip'],.15,.705)
      row(['curl','tuft','curl'],.951,.61)
    }
    // Palettes follow the two pink, white and apricot rows in the study.
    for(const [i,colors] of [[wood,'#fbaaee',mint],[milk,'#ff9145','#be826b',peach]].entries()) {
      const h=floor+(i?2.26:1.658)
      for(const [j,c] of colors.entries()) {
        const zz=z+(j-(colors.length-1)/2)*1.822/colors.length
        if(i && j===1){
          figure('patchgrowl',x+sign*.754,h,zz,.481,a+.136)
          continue
        }
        spindle(toy(put,x+sign*.754,h,zz,a+.078*sin(j),i?.432:.469),c,(j+i)%3)
      }
    }
    // Side pegs carry the workshop's own packets of thread and trims.
    const face=sign>0?0:pi
    for(let j=-3;j<=3;j++) {
      const xx=x+j*.265, tint=yarn[j+3], zz=z+sign*.974
      put('rod',xx,floor+1.54,zz,.031,.187,.031,gold,pi/2)
      box(xx,floor+1.26,zz,.189,.563,.043,tint)
      art?.('025-13',xx,floor+1.26,zz+sign*.024,face,.177,.538)
      for(let k=0;k<2;k++) {
        const y=floor+.313+k*.355
        put('rod',xx,y,zz,.189,.231,.189,yarn[(j+4+k)%8])
        for(const d of [-.121,.121]) put('rod',xx,y+d,zz,.224,.038,.224,milk)
      }
    }
    label('PATCHWORK PALS',x,floor+2.208,z+sign*1.008,face,1.76,.19,berry,milk)
  }
  // A suspended wooden bobbin winds in alternating raised ranks. The
  // paper belly band stays visible from the adjoining aisle in both directions.
  const wheel=(y,d,h,c)=>put('rod',x,floor+y,z,d,h,d,c)
  wheel(4.315,1.737,2.69,milk)
  wheel(6.689,.032,2.04,gold)
  for(const y of [2.989,5.638]) {
    wheel(y,2.078,.15,wood)
    wheel(y+.017,2.094,.048,gold)
  }
  for(let i=0;i<32;i++) {
    const y=3.086+i*.079
    if(y>3.88&&y<4.77) continue
    wheel(y,1.837+.041*sin(i*4),.077,yarn[Math.floor(i/4)])
  }
  for(const sign of [-1,1]) {
    logo('patchwork',x+sign*.942,floor+4.491,z,sign*pi/2,2.024,.643)
    label('MAKE IT   •   LOVE IT',x+sign*.884,floor+4.034,z,sign*pi/2,1.483,.188,milk,berry)
    figure('patchgrowl',x+sign*.783,floor+5.714,z,.814,sign*pi/2-.123)
    for(let k=-2;k<=2;k++) ball(x+k*.246,floor+2.902,z+sign*.765,.078,milk)
  }
}

export function addPlush(api) {
  softIsland(api)
  starline(api)
  softStudio(api)
}
