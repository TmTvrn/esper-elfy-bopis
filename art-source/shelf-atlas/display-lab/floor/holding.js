// A view toward the open crew hall, in the same direction as the pickup
// room study. Keep both side entrances and the through lane to freight open.
const pi = Math.PI, side = pi/2, lane = -34.2
const ink='#18274d', slate='#3b5379', steel='#a5bed3', mist='#e2eff1', cream='#fff3d7'
const teal='#126d75', pool='#109c98', mint='#79edcf', aqua='#8fdfed', blue='#3465a0'
const violet='#5854ae', lilac='#aea0eb', red='#d93e51', orange='#ff783e', gold='#ffcd4a'
const wood='#e7a060'

export const holdingStop = { name:'Pickup room', x:lane, z:19.67, yaw:0, pitch:-.063 }

export function holding({ put, box, ball, label, solid, prop=()=>{} }) {
  const block = (area,x,z,w,d,h) => solid(area,x-w/2,x+w/2,z-d/2,z+d/2,0,h)
  const lamp = (x,y,z,w,h,d,c) => put('bulb',x,y,z,w,h,d,c)
  function plate(text,x,y,z,ry,w,h,bg=ink,fg=cream,rim=ink) {
    box(x,y,z,w+.07,h+.07,.05,rim,0,ry)
    label(text,x+.033*Math.sin(ry),y,z+.033*Math.cos(ry),ry,w,h,bg,fg)
  }

  // Continue the existing dashed cart lane through an apron of pale tiles.
  // Follow the mint arrows through the arch, then turn along the crew hall.
  for (const s of [-1,1]) {
    const x = lane+s*1.95
    box(x,.002,13.2,1.31,.004,12.56,steel)
    for (let i=0;i<10;i++) box(x,.005,7.55+i*1.253,1.287,.004,1.234,mist)
  }
  for (const z of [8.42,13.86,17.56]) {
    box(lane,.02,z+.24,.26,.009,.79,mint)
    for (const s of [-1,1]) for (const dz of [0,-.42])
      box(lane+s*.24,.021,z+dz,.655,.01,.148,mint,0,-s*.645)
  }
  // The public counter is through the opening to the right. Put the sign
  // straight ahead on the locker wall, above the plant and clear of the lamps.
  box(lane,2.184,.144,3.926,.826,.102,ink)
  box(lane,1.797,.206,3.926,.083,.047,gold)
  label('PICKUP COUNTER',lane-.363,2.219,.206,0,3.011,.59,ink,cream)
  box(lane+1.461,2.219,.218,.563,.119,.046,gold)
  for (const s of [-1,1])
    box(lane+1.635,2.219+s*.099,.22,.316,.119,.048,gold,0,0,-s*.733)
  box(lane,.031,5.26,.26,.01,1.334,mint)
  box(lane+.574,.032,4.7,1.247,.011,.26,mint)
  for (const s of [-1,1])
    box(lane+1.093,.034,4.7+s*.208,.637,.012,.148,mint,0,s*.76)

  // Retracted sliding doors. The windows and kick plates belong to the
  // stationary leaves, so the opening stays the width of the cart lane.
  const entry = 7.016
  for (const s of [-1,1]) {
    const x=lane+s*2.106
    block('Pickup room door',x,entry,1.267,.499,3.48)
    box(x,1.386,entry,1.267,2.772,.194,ink)
    box(x,1.386,entry,1.17,2.692,.225,teal)
    box(x,1.947,entry,1.17,1.56,.249,pool)
    for (const f of [-1,1]) {
      const at = (z) => entry+f*z
      box(x,.241,at(.116),1.099,.359,.054,steel)
      box(x,1.059,at(.136),1.027,.131,.12,gold)
      box(x,1.992,at(.147),.951,1.169,.06,ink)
      box(x,1.992,at(.183),.846,1.062,.021,aqua)
      // The same two snowy peaks as the windows in the aisle illustration.
      box(x-.11,1.84,at(.204),.418,.418,.019,violet,0,0,pi/4)
      box(x-.11,2.054,at(.216),.117,.117,.019,cream,0,0,pi/4)
      box(x+.16,1.756,at(.223),.35,.35,.019,slate,0,0,pi/4)
      box(x,1.589,at(.236),.845,.248,.019,slate)
      lamp(x+.205,2.285,at(.20),.208,.208,.033,gold)
    }
  }
  box(lane,3.133,entry,5.593,.844,.33,ink)
  box(lane,3.587,entry,5.704,.106,.381,pool)
  box(lane,2.734,entry,5.595,.075,.366,gold)
  for (const s of [-1,1]) {
    box(lane+s*2.394,4.26,entry,.094,1.291,.094,ink)
    for (const f of [-1,1]) {
      for (let i=0;i<3;i++)
        box(lane+s*(2.013+i*.085),2.983+i*.144,entry+f*.18,.691,.083,.043,[orange,gold,mint][i])
    }
  }
  label('PICKUP ROOM',lane,3.146,entry-.18,pi,3.245,.584,ink,cream)
  label('↑  CURBSIDE',lane,3.146,entry+.18,0,3.125,.591,ink,cream)
  // Double-sided enamel crest. Reverse the letter positions on the hall
  // side so the name reads left to right from either approach.
  box(lane,3.961,entry,2.694,.717,.233,ink)
  for (const f of [-1,1]) {
    for (const [i,ch] of [...'BOPIS'].entries()) {
      const x=lane+f*(i-2)*.44, h=3.955+.066*Math.cos((i-2)*1.14)
      label(ch,x,h,entry+f*.13,f>0?0:pi,.416,.566,ink,[orange,gold,mint,aqua,lilac][i])
    }
    for (const s of [-1,1])
      put('gem',lane+s*1.216,3.958,entry+f*.137,.135,.272,.103,gold)
  }

  // Parcel tickets are distinct from the permanent yellow shelf addresses.
  // The goods and their codes match staging/model.js at the Ready step.
  function ticket(id,x,y,z,s,w) {
    box(x,y,z,.038,.667*w,w,cream)
    label(id,x+.026*s,y+.078*w,z,s*side,.934*w,.429*w,cream,ink)
    for(let i=-4;i<=4;i++)
      box(x+.023*s,y-.211*w,z+i*.078*w,.009,.134*w,(i%3 ? .031 : .055)*w,ink)
  }

  // Two reach-ins on a shared plinth. Printed magnets identify the contents
  // of the closed doors. Each header has a different cold-storage pictogram.
  const coldX=-37.291, coldZ=13.156
  block('Chilled and frozen',coldX,coldZ,1.649,3.554,3.18)
  box(coldX,.089,coldZ,1.612,.178,3.54,ink)
  box(coldX-.716,1.604,coldZ,.138,3.101,3.54,slate)
  for (const k of [-1,1]) {
    const z=coldZ+k*.873, frozen=k<0
    const color=frozen?violet:teal, edge=frozen?lilac:mint
    prop('fridge',coldX,.179,z,1.588,2.384,1.34,side)
    box(coldX,2.862,z,1.472,.593,1.719,color)
    box(coldX,3.175,z,1.518,.075,1.741,edge)
    box(coldX,2.578,z,1.511,.073,1.738,ink)
    label(frozen?'FROZEN':'CHILLED',coldX+.746,2.89,z,side,1.585,.412,color,cream)
    lamp(coldX+.754,2.637,z,.053,.052,1.418,mist)
    plate(frozen?'F01':'C01',coldX+.675,2.21,z,side,.852,.347,gold,ink)
    ticket(frozen?'B04':'B03',coldX+.679,1.52,z,1,.697)
    lamp(coldX+.714,1.768,z,.093,.105,.105,color)
    put('rod',coldX+.683,.905,z,.582,.043,.582,color,0,0,side)
    if (frozen) {
      for (let j=0;j<3;j++)
        box(coldX+.713,.905,z,.033,.434,.044,mist,j*pi/3)
    } else {
      for (const angle of [0,side])
        put('gem',coldX+.715,.905,z,.065,.457,.094,mist,angle)
    }
    box(coldX+.694,.418,z,.069,.32,1.386,steel)
    for(let j=-1;j<=1;j++) box(coldX+.733,.421+j*.079,z,.024,.035,1.244,ink)
  }
  for (const z of [coldZ-1.716,coldZ,coldZ+1.716])
    box(coldX,1.365,z,1.435,2.39,.116,steel)

  // Two facing-out racks, one for pick setup, one for staged orders. The
  // five deck heights are fractions of the shelf asset's bounding box.
  const rackX=-31.37, rackH=2.635, rackBase=.093
  const decks=[.022,.27,.498,.74,.966].map(t=>rackBase+t*rackH)
  const pick=9.318, dry=13.076, span=3.616
  for (const z of [pick,dry]) {
    block(z===pick?'Picking':'Dry storage',rackX,z,1.487,span+.109,3.24)
    box(rackX,.046,z,1.324,.092,span+.056,ink)
    box(rackX+.674,1.427,z,.119,2.703,span+.048,slate)
    prop('shelf',rackX,rackBase,z,span,rackH,1.25,-side)
    box(rackX,2.994,z,1.429,.539,span+.096,teal)
    box(rackX,3.241,z,1.475,.062,span+.119,mint)
    box(rackX,2.726,z,1.479,.074,span+.119,ink)
    if (z===dry) label('DRY STORAGE',rackX-.728,2.993,z,-side,3.383,.452,teal,cream)
    else for(let j=-2;j<=2;j++) box(rackX-.727,2.982,z+.66*j,.058,.113,.594,[orange,gold,mint,aqua,lilac][j+2])
    lamp(rackX-.745,2.672,z,.042,.056,3.442,mist)
    for (const h of decks) box(rackX-.632,h-.042,z,.061,.073,span,steel)
  }
  // A winged parcel repeats the truck insignia on the rack end above
  // the cart. The side panel also conceals the backs of the shelf tags.
  const end=dry+span/2+.022
  box(rackX,1.393,end,1.287,2.624,.042,ink)
  box(rackX,1.39,end+.028,1.174,2.519,.034,slate)
  for (const [i,tint] of [orange,gold,mint].entries())
    box(rackX,1.895+i*.126,end+.061,1.18,.102,.033,tint)
  for(const [d,z,c] of [[.957,.082,ink],[.871,.105,gold],[.792,.125,teal]])
    put('rod',rackX,2.01,end+z,d,.044,d,c,side)
  box(rackX,2,end+.18,.467,.364,.125,wood)
  box(rackX,2,end+.209,.079,.37,.089,cream)
  box(rackX,2.047,end+.215,.472,.057,.094,cream)
  for (const s of [-1,1]) for(let j=0;j<3;j++) {
    box(rackX+s*(.312+j*.039),1.954+j*.084,end+.216,.152+j*.034,.056,.065,cream,0,0,s*.209)
  }
  // Totes on the picking side have a single large number. The addressed
  // side uses a separate letter for each storage type and each package.
  for (let j=0;j<4;j++) {
    const z=pick+(j%2 ? .763 : -.763), y=decks[j<2 ? 2 : 1]
    prop('tote',-31.571,y,z,1.009,.451,.668,-side)
    plate('0'+(j+1),-31.914,y+.244,z,-side,.404,.213,cream,ink,blue)
  }
  const aisleX=rackX-.696
  // Place the close-up header just below the top deck, in the picker's
  // field of view from the cart lane.
  plate('PICKING',aisleX,2.369,pick-.572,-side,2.253,.433,teal,cream)
  for (const s of [-1,1]) prop('box',-31.556,decks[0],pick+s*.981,.833,.455,.647,-side)
  prop('box',-31.556,decks[3],pick+1.122,.833,.455,.647,-side)
  for (const [id,bag,z,n] of [['A01','B05',dry-.831,2],['A03','B01',dry+.846,2],['A02','B02',dry+.846,1]]) {
    const base=decks[n]
    prop('bag',-31.759,base,z,.525,.498,.355,-side)
    ticket(bag,-31.944,base+.226,z,-1,.365)
    plate(id,aisleX,base-.053,z,-side,.707,.222,gold,ink)
  }
  for (const [z,n] of [[dry-.831,1],[dry+.846,3],[dry-.831,3]])
    prop('tote',-31.571,decks[n],z,1.02,.433,.648,-side)

  // The loose L01 label goes directly on the striped ride-on car carton.
  // Keep it on the bottom deck so the whole width is visible at a glance.
  const car=dry-.537, y=decks[0]
  prop('box',-31.523,y,car,1.889,.51,.813,-side)
  box(-31.936,y+.255,car,.03,.497,1.88,gold)
  box(-31.958,y+.256,car,.021,.307,1.879,orange)
  for (const k of [-1,1]) box(-31.977,y+.257,car+k*.875,.025,.513,.046,cream)
  box(-31.973,y+.212,car-.247,.038,.162,1.025,red)
  box(-31.973,y+.34,car-.317,.043,.173,.588,red)
  for (const s of [-1,1]) {
    box(-31.997,y+.352,car-.317+s*.134,.034,.108,.205,aqua)
    const z=car-.244+s*.315
    put('rod',-32.005,y+.138,z,.19,.044,.19,ink,0,0,side)
    put('rod',-32.032,y+.138,z,.089,.025,.089,steel,0,0,side)
  }
  ticket('L01',-31.992,y+.246,car+.571,-1,.42)
  box(aisleX+.064,y+.281,dry+1.152,.107,.562,.835,ink)
  plate('X01',aisleX,y+.356,dry+1.152,-side,.732,.235,gold,ink)
  plate('OVERSIZE',aisleX,y+.1,dry+1.152,-side,.732,.122)

  // Packing bench. A roll of fresh tickets feeds out of the printer next
  // to the tabletop reader. The two steps on the backboard echo the desk.
  const benchX=-36.926, benchZ=16.424
  block('Packing',benchX,benchZ,1.704,2.805,2.931)
  box(benchX-.048,.506,benchZ,1.418,1.012,2.691,slate)
  box(benchX,.08,benchZ,1.528,.16,2.729,ink)
  box(benchX,1.033,benchZ,1.641,.146,2.792,wood)
  box(benchX,.953,benchZ,1.619,.057,2.77,ink)
  plate('PACKING',benchX+.68,.611,benchZ,side,2.129,.415)
  for (const [i,tint] of [orange,gold,mint].entries())
    box(benchX-.048,.457+i*.127,benchZ+1.36,1.291,.084,.041,tint)
  const board=benchZ-.436
  box(benchX-.739,2.006,board,.139,1.803,1.823,teal)
  box(benchX-.739,2.905,board,.178,.085,1.854,mint)
  box(benchX-.651,1.811,board,.061,1.384,1.761,ink)
  label('STAGING',benchX-.65,2.708,board,side,1.563,.301,teal,cream)
  for (const i of [0,1]) {
    const h=2.206-i*.495
    box(benchX-.599,h,board,.057,.454,1.695,slate)
    label(i?'2  LABEL':'1  LOCATION',benchX-.56,h,board+.299,side,1.056,.192,slate,cream)
    if (!i) plate('A03',benchX-.525,h,board-.521,side,.484,.243,gold,ink)
    else ticket('B01',benchX-.53,h,board-.521,1,.493)
  }
  // Short printer, two feed rollers and a curl over the lip.
  const px=benchX+.027, pz=benchZ+.783
  box(px,1.323,pz,.592,.433,.624,ink)
  box(px,1.503,pz,.551,.119,.586,blue)
  box(px+.283,1.405,pz,.058,.094,.47,teal)
  for(const h of [1.254,1.339])put('rod',px+.299,h,pz,.072,.471,.072,steel,side)
  box(px+.351,1.289,pz,.113,.023,.348,cream)
  box(px+.396,1.219,pz,.024,.153,.35,cream)
  for(let i=-4;i<=4;i++) box(px+.411,1.221,pz+i*.031,.014,.081,i%3?.014:.023,ink)
  ball(px+.31,1.489,pz+.197,.056,mint)
  prop('scanner',benchX+.125,1.106,benchZ-.496,.521,.493,.816,side-.127)

  // The flight board is a static copy of Ready. It names holding addresses,
  // never car bays. The staging test checks each row against the study.
  const queueZ=17.34
  box(-30.201,2.135,queueZ,.101,2.11,3.92,ink)
  box(-30.267,3.166,queueZ,.061,.071,4.022,mint)
  box(-30.26,1.119,queueZ,.061,.068,3.98,gold)
  label('READY FOR PICKUP',-30.269,2.851,queueZ,-side,3.09,.377,ink,mint)
  const queue=[
    ['4472','RILL',['A03']],
    ['4473','PIP',['A02','C01','F01']],
    ['4474','MORO',['A01','X01']]
  ]
  queue.forEach(([number,name,slots],i)=>{
    const y=2.366-.435*i
    box(-30.266,y,queueZ,.046,.399,3.746,slate)
    label(number,-30.297,y,queueZ-1.447,-side,.666,.256,slate,gold)
    label(name,-30.297,y,queueZ-.676,-side,.711,.247,slate,cream)
    slots.forEach((slot,j)=>{
      const bg=({C:teal,F:violet,X:red})[slot[0]]||ink
      label(slot,-30.3,y,queueZ+.121+.663*j,-side,.594,.291,bg,cream)
    })
  })

  // Park the carryout cart just inside the tile border, turned out toward
  // the aisle. The removable bin sits on the upper tray between the rails.
  const cartX=-32.127, cartZ=16.254, turn=-.315, cartH=1.392
  const seat=.64*cartH, c=Math.cos(turn), s=Math.sin(turn)
  const pt=(u,v)=>[cartX+c*u+s*v,cartZ+c*v-s*u]
  block('Carryout',cartX,cartZ,1.5,1.342,cartH)
  prop('cart',cartX,.008,cartZ,1.239,cartH,.909,turn)
  // The cart handle offsets the mesh centre from the midpoint of the axles.
  for(const u of [-.473,.314])for(const v of [-.262,.262]){
    const [x,z]=pt(u,v)
    put('rod',x,.01,z,.257,.005,.171,'#a5adbb',0,turn)
    put('rod',x,.013,z,.159,.004,.106,'#6a7891',0,turn)
  }
  const [tx,tz]=pt(-.062,0)
  prop('tote',tx,.008+seat,tz,.824,.403,.521,turn)
  for(const f of [-1,1]) {
    const [x,z]=pt(-.058,f*.432)
    box(x,seat-.046,z,1.083,.103,.072,orange,0,turn)
    box(x,seat-.126,z,1.083,.059,.064,gold,0,turn)
    const [u,v]=pt(-.058,f*.464)
    plate('CARRYOUT',u,seat-.122,v,f>0 ? turn : turn+pi,.923,.208,ink,cream,orange)
  }
}
