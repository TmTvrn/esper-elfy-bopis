// Three island crests, one on each floor. Keep these in local coordinates
// with the racks. Both approaches get a scene, even on the back of a sign.
const pi=Math.PI,half=pi/2, sides=[-1,1]
const cream='#fff2cc',ink='#221837',gold='#ffba42',red='#df354b',blue='#1855b4',
  wine='#972557',lilac='#be96fa',mint='#6bffe0',sky='#80dbff'

// Skypost. The control tower receives a wax-sealed letter from a flying
// post office. Keep the moving blimp free between the two
// faces of the striped wing, including 75 mm of motion in both directions.
export function airMail({box,disk,bead,logo}){
  const x=-1.468
  for(const s of sides){
    const z=s*.947
    // Hang each face of the wing by its own brackets under the crossbar.
    for(const k of sides){
      box(k*.983,4.878,(z+.139)/2,.061,.061,Math.abs(z-.139)+.045,blue)
      disk(k*.983,4.675,z,.045,.421,.045,gold)
      for(let i=0;i<3;i++){
        const u=k*(1.373-i*.066),y=4.647-i*.166,w=.813-i*.073
        box(u,y,z,w,.146,.075,[cream,red,blue][i],0,0,k*.267)
        box(u,y-.059,z,.92*w,.042,.093,gold,0,0,k*.267)
      }
    }
    box(0,4.448,z,2.248,.387,.067,'#123165')
    logo('sky',0,4.486,z+s*.059,2.684,.766,s<0?pi:0)
    // The same red and white stamp border appears on the runway edge.
    const v=-.227+s*.195
    box(x,2.672,v,.68,.483,.079,blue)
    box(x,2.672,v+s*.047,.62,.411,.027,cream)
    for(const k of sides)box(x+k*.141,2.74,v+s*.075,.343,.036,.024,red,0,0,k*.582)
    disk(x,2.638,v+s*.097,.143,.047,.143,red,half)
    disk(x,2.638,v+s*.133,.066,.038,.066,gold,half)
  }
  // A three-lobed bank of clouds lifts the envelope above the tower.
  for(const s of sides)for(let j=-1;j<=1;j++){
    const h=j?.136:.223
    bead(x+j*.211,2.359,-.227+s*.183,.333,h,.266,cream)
  }
  for(let i=0;i<17;i++){
    const u=.371+(i-8)*.166
    box(u,1.149,1.048,.098,.052,.008,i%2?red:blue,0,0,.226)
  }
}

// Two Player. The giant dark pad sits over a banded sunset cut into pixel
// steps. On the return side two streams of pixels meet to power one heart.
export function twoPlayer({box,disk,ball,logo}){
  const x=-.108
  const bands=['#ef5068','#ff704b','#ff883b','#ff9b36',gold,'#ffcf54','#ffe275','#ffec99',cream,cream]
  for(const [j,w] of [2.328,2.798,3.25,3.41,3.41,3.41,3.25,2.978,2.609,2.078].entries()){
    const y=2.018+j*.203
    box(x,y,-.681,w,.203,.177,ink)
    box(x,y,-.577,w-.123,.203,.036,j%2?mint:lilac)
    box(x,y,-.548,w-.232,.201,.039,bands[j])
  }
  // Crown the ends of the sign with the two players' joystick grips.
  for(const k of sides){
    const c=k<0?'#fe486c':mint
    // The mounts seat 4 mm into the pad's back shell.
    disk(x+k*.778,2.974,-.356,.346,.368,.346,wine,half)
    const u=x+k*1.425
    box(u,3.838,-.671,.144,.764,.169,ink,0,0,-k*.293)
    box(u,3.838,-.566,.081,.755,.053,c,0,0,-k*.293)
    ball(u+k*.123,4.242,-.671,.379,c)
    for(const s of sides){
      ball(u+k*.083,4.315,-.671+s*.151,.119,cream)
      for(let i=0;i<3;i++)box(u-k*(.069+.112*i),3.827+.11*i,-.671+s*.106,.136,.155,.062,c)
    }
  }
  box(x,4.202,-.667,2.116,.364,.169,ink)
  for(const k of sides)logo('two-player',x,4.309,-.667+k*.153,2.802,.824,k<0?pi:0)
  // Ground the health meter in the bezel. A D-pad and two matching
  // buttons repeat the physical controls on the other side of the board.
  for(const k of sides){
    const u=x+k*1.056,c=k<0?'#fb537b':mint
    disk(u,2.692,-.815,.668,.132,.668,lilac,half)
    disk(u,2.692,-.895,.575,.054,.575,wine,half)
    if(k<0){
      for(const i of sides)disk(u+i*.116,2.692+i*.071,-.966,.182,.129,.182,gold,half)
    }else{
      for(const a of [0,half])box(u,2.692,-.963,.456,.145,.124,mint,0,0,a)
    }
    for(let j=0;j<3;j++){
      box(u-k*.171*j,3.13+.153*j,-.801,.174,.166,.059,c)
      box(u-k*.171*j,3.155+.153*j,-.837,.104,.044,.024,cream)
    }
    for(let i=0;i<6;i++)box(x+k*(.103+.187*i),2.238,-.799,.166,.111,.062,i<5?c:wine)
  }
  const heart=[1,3,5,7,9,9,9]
  for(const [i,width] of heart.entries()){
    const y=2.56+i*.142
    box(x,y,-.814,.142*width,.143,.102,i<2?red:i<4?'#fe465d':'#ff6b8e')
  }
  for(const k of sides)box(x+k*.284,3.554,-.814,.426,.143,.102,'#ff6b8e')
  box(x+.284,3.412,-.879,.274,.127,.046,cream)
  box(x+.427,3.269,-.879,.131,.128,.046,cream)
}

// Afterlight. Folded pages turn the flat book into an open pop-up. On
// each approach the castle cuts a silhouette against the ceiling, with
// the lantern to one side echoing the crescent on the lettering.
export function paperCastle({box,bead,disk,put,ball,logo}){
  const cx=-.472
  for(const face of sides){
    const z=face===1?.82:-1.104
    logo('theater',cx,3.937,z,2.741,.851,face<0?pi:0)
    for(let k=-3;k<=3;k++){
      const x=cx+k*.359
      bead(x,3.791,z-face*.15,.508,.429,.161,k%2?'#c43861':wine)
      ball(x,3.598,z-face*.097,.079,gold)
    }
    // A bookmark hanging from the gutter with a brass diamond bead.
    box(cx,4.304,z-face*.386,.148,.354,.074,red)
    put('gem',cx,4.188,z-face*.321,.149,.163,.055,gold)
  }
  for(const s of sides){
    const x=cx+s*.596
    for(const [dy,w,h,d,a,color] of [
      [0,1.319,.146,1.473,.221,wine],
      [.074,1.318,.041,1.436,.221,gold],
      [.189,1.263,.193,1.328,.225,cream],
      [.326,1.233,.041,1.29,.363,gold],
      [.35,1.239,.038,1.266,.363,cream]
    ])box(x,4.237+dy,-.097,w,h,d,color,0,0,a*s)
    for(const k of sides)box(x,4.427,-.097+k*.669,1.265,.022,.015,'#ca7038',0,0,.225*s)
  }
  // The inner keep and two wing towers key into one cutout. The roof
  // tips taper inward, leaving negative space around the flags.
  box(cx,4.817,-.125,1.579,.503,.211,'#66307e')
  for(const s of [-1,0,1]){
    const x=cx+s*.692,y=s?5.102:5.303,d=s?.396:.499,roof=s?.36:.449
    disk(x,(4.537+y)/2,-.121,d,y-4.537,d,s?'#564492':'#3c327c')
    for(const k of sides){
      for(const u of s?[0]:[-.084,.084]){
        const z=-.121+k*d*.49
        box(x+u,y-.189,z,.075,.181,.036,cream)
        disk(x+u,y-.101,z,.075,.031,.075,cream,half)
      }
    }
    disk(x,y,-.121,d+.047,.082,d+.047,gold)
    put('spire',x,y+roof/2,-.121,d+.118,roof,d+.118,s?'#e94d73':'#932357')
    ball(x,y+roof,-.121,.094,gold)
    if(s){
      box(x+s*.104,y+roof-.086,-.121,.201,.113,.037,mint)
      box(x+s*.235,y+roof-.106,-.12,.089,.108,.042,sky,0,0,-s*.231)
    }
  }
  // Stand the open brass ring at the rear edge of the lantern. Centering
  // it through the lamp would catch the floating model's antenna and feet.
  const r=.688,segments=26,hoop=-.789
  disk(1.47,3.777,hoop,.102,.469,.102,gold)
  for(let i=0;i<segments;i++){
    const a=(i+.5)*pi*2/segments,x=1.47+r*Math.sin(a),y=4.665+r*Math.cos(a)
    box(x,y,hoop,2*r*Math.tan(pi/segments)+.009,.068,.099,gold,0,0,-a)
    if(i%2===0)ball(x,y,hoop,.108,cream)
  }
  put('gem',1.47,5.474,hoop,.241,.283,.157,mint)
}
