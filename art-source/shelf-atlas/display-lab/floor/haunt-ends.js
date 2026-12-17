const {PI,sin,cos}=Math
const night='#161127',cream='#fff2ce',gold='#ffb43c'

// The lower shelf carries the boxed sets. Recess every other spine.
function stock({box,art,put},ids,c,edge){
  box(0,.038,.27,1.78,.076,.5,night)
  box(0,.063,.524,1.781,.016,.015,edge)
  const pitch=1.692/ids.length
  for(const [i,id] of ids.entries()){
    const x=(i+.5-ids.length/2)*pitch,z=.496-.027*(i%2)
    box(x,.25,z-.17,pitch-.011,.344,.329,c)
    art(id,x,.25,z,0,pitch-.025,.327)
    box(x,.031,.523,.102,.029,.012,cream)
  }
  box(0,.46,.272,1.782,.072,.508,c)
  box(0,.474,.528,1.782,.019,.009,edge)
  box(0,1.301,.027,1.76,1.61,.027,night)
  const disc=(x,y,z,d,c)=>put('rod',x,y,z,d,.012,d,c,PI/2)
  const pad=(x,y,z,w,h,d,c)=>put('rod',x,y,z,w,h,d,c)
  return {disc,pad}
}

// 009. The shadow theatre opens at midnight. A second, smiling cake
// doubles as a turntable for the tiny sugar bride and her party guests.
export function midnightEnd(kit){
  const {box,ball,put,figure,logo}=kit
  const violet='#692682',plum='#35144e',icing='#bb79ef',berry='#b42060'
  const mint='#58e6d9',fire='#ff7416',lemon='#ffe785'
  const {disc,pad}=stock(kit,['009-01','009-02','009-03','009-04','009-05'],plum,gold)
  function candle(x,y,z,w,h){
    pad(x,y+h/2,z,w,h,w,berry)
    for(let i=0;i<3;i++)pad(x,y+h*(.19+i*.33),z,w*1.035,h*.126,w*1.035,icing)
    pad(x,y+h,z,w*1.1,w*.196,w*1.1,cream)
    put('bulb',x,y+h+w*.77,z,w*.87,w*1.3,w*.87,fire)
    put('spire',x+w*.079,y+h+w*1.335,z,w*.681,w*1.221,w*.68,fire,0,0,-.204)
    put('bulb',x,y+h+w*.665,z+w*.312,w*.5,w*.978,w*.354,lemon)
  }

  // Almost twelve. The clock hands and the doll share a silhouette.
  for(const [z,d,c] of [[.048,.821,violet],[.061,.776,gold],[.074,.741,plum]])
    disc(0,1.29,z,d,c)
  for(let i=0;i<12;i++){
    const a=i*PI/6
    put('gem',.333*sin(a),1.29+.333*cos(a),.089,.029,i%3?.047:.075,.021,i%3?gold:mint,0,0,-a)
  }
  box(0,1.44,.098,.016,.3,.014,cream)
  box(-.048,1.415,.104,.024,.266,.016,gold,0,0,.367)

  // The cake stand has a scalloped sugar grin. Follow the curve of
  // the icing so the front stays inside the shelf lip.
  for(const [y,w,h,d,c] of [
    [.52,.79,.048,.47,gold],[.56,.723,.039,.434,berry],
    [.704,.714,.263,.42,violet],[.834,.756,.066,.45,icing],
    [.874,.715,.03,.435,plum],[.9,.75,.025,.448,gold]
  ])pad(0,y,.283,w,h,d,c)
  put('bead',0,.685,.488,.393,.133,.036,night)
  for(let i=-3;i<=3;i++){
    const h=i%2?.046:.074
    put('bead',.048*i,.718-h*.38+.002*i*i,.508-i*i*.001,.043,h,.024,cream)
  }
  for(let i=-5;i<=5;i++){
    const a=i*.262
    put('bead',.353*sin(a),.816,.283+.211*cos(a),.083,i%3?.063:.105,.044,icing,0,a)
  }
  for(const s of [-1,1]){
    ball(s*.203,.756,.461,.047,gold)
    candle(s*.297,.913,.354,.042,.154)
  }
  figure('widow_cake_3d',0,.913,.317,.595)

  // A pair of little lantern boxes have removable display lids.
  for(const s of [-1,1]){
    const x=s*.625,left=s<0,y=left?1.069:.952,c=left?mint:gold
    box(x,(.496+y)/2,.111,.47,y-.496,.107,violet)
    box(x,(.496+y)/2,.17,.401,y-.527,.022,left?'#9755bd':'#7442ae')
    for(const t of [-1,1]){
      box(x+t*.229,(.496+y)/2,.271,.022,y-.496,.394,plum)
      box(x+t*.229,(.496+y)/2,.474,.014,y-.496,.016,c)
    }
    for(const h of [.522,y]){
      box(x,h,.274,.496,.055,.439,plum)
      box(x,h+.011,.497,.496,.015,.011,c)
      put('gem',x,h,.511,.062,.046,.018,gold)
    }
    const cy=y+.274
    disc(x,cy,.055,.509,c)
    disc(x,cy,.068,.482,left?icing:violet)
    figure(left?'stripe_grinner':'bell_crawler',x,.551,.338,left?.452:.379,left?.113:-.083)
    figure(left?'star_gloom':'wax_wailer',x,y+.028,.302,left?.464:.505,-s*.084)
    const u=s*.762
    pad(u,1.68,.195,.188,.047,.275,violet)
    pad(u,1.708,.201,.178,.014,.269,gold)
    candle(u,1.715,.239,.095,.197)
    for(const [dx,h] of [[-.206,1.637],[.069,1.532],[-.126,1.442]]){
      const px=x+s*dx
      put('gem',px,h,.095,.04,.083,.015,lemon)
      put('gem',px,h,.095,.066,.026,.018,lemon)
    }
  }
  box(0,1.903,.171,1.206,.344,.278,plum)
  for(const h of [1.725,2.075])box(0,h,.172,1.229,.023,.294,gold)
  logo('witching',0,1.908,.341,1.304,.398)
}

// Phase Splitter, the 1P piece. Keening Slab's six resonators (216)
// split into floating banks around a core like the Redline diamond (102).
function phaseSplitter({put,box},x,y){
  const cyan='#45f8ff',marine='#143da7',aqua='#067db5',ink='#111438'
  // The clear-blue pulse trail supports the core above the plate.
  for(const [i,w] of [.164,.103,.052].entries()){
    box(x,y+.014+i*.027,.219,w,.028,.094,marine)
    box(x,y+.014+i*.027,.27,w*.78,.017,.012,cyan)
  }
  put('gem',x,y+.202,.234,.193,.286,.157,cyan)
  put('gem',x,y+.202,.261,.148,.238,.156,marine)
  put('gem',x,y+.202,.276,.116,.196,.15,ink)
  // A live waveform in the visor. Its high point faces the boss.
  box(x,y+.204,.316,.103,.063,.052,ink)
  for(const [i,h] of [.024,.049,.031,.081,.042].entries()){
    box(x+(i-2)*.019,y+.204,.334,.013,h,.043,i===3?cream:gold)
  }
  for(const s of [-1,1]){
    const A=.271*s,X=x+.128*s,Y=y+.203+.033*s
    // The pair pivot on the same pin behind the diamond.
    box(x+.066*s,y+.194+.019*s,.197,.151,.026,.022,aqua,0,0,.28)
    box(X,Y,.226,.081,.223,.081,marine,0,0,A)
    box(X,Y,.265,.079,.209,.027,cyan,0,0,A)
    for(let k=-1;k<=1;k++){
      const u=X-.066*k*sin(A),v=Y+.066*k*cos(A)
      put('rod',u,v,.284,.063,.021,.063,ink,PI/2)
      put('rod',u,v,.295,.048,.014,.048,aqua,PI/2)
      put('gem',u,v,.307,.034,.034,.028,k===s?gold:cream)
    }
    // Stepped sparks peel away from the ends of the speakers.
    for(let k=0;k<2;k++)
      box(X-s*(.049+.026*k),Y+.127+.014*k,.222,.017,.023-.009*k,.019,k?cream:cyan)
  }
}

// 030. A Pocket Arcade cabinet with the game spilling out of the screen.
// The score strip stays behind the figures, the controls in front.
export function glitchEnd(kit){
  const {box,put,ball,label,figure,logo}=kit
  const pink='#ff328b',blue='#1955e6',cyan='#33f5ff',red='#fb1634'
  const purple='#5720ae',ink='#100b29',indigo='#272064'
  const {pad}=stock(kit,['030-01','030-02','030-03','030-01','030-02','030-03'],indigo,cyan)
  function line(x,y,u,v,z,c){
    box((x+u)/2,(y+v)/2,z,Math.hypot(u-x,v-y),.012,.012,c,0,0,Math.atan2(v-y,u-x))
  }
  // Purple perspective grid rising behind the consoles. Its central
  // vanishing point marks the red figure's spawn.
  box(0,1.198,.053,1.631,1.074,.022,ink)
  box(0,.817,.071,1.615,.358,.012,indigo)
  for(let i=-5;i<=5;i++)line(i*.048,.99,i*.157,.657,.086,purple)
  for(const y of [.707,.79,.858,.909,.952,.99])
    box(0,y,.096,1.609,.011,.012,y===.99?cyan:blue)
  for(const s of [-1,1]){
    const c=s<0?cyan:pink
    box(s*.847,1.216,.137,.078,1.105,.218,indigo)
    box(s*.847,1.216,.254,.027,1.105,.017,c)
    for(let i=0;i<3;i++){
      const x=s*(.82-i*.056),y=1.705+.05*i
      box(x,y,.183,.134,.163,.297,purple)
      box(x,y+.068,.34,.134,.021,.013,c)
    }
    // Two pixel hearts let the players know they're still in.
    for(const [i,w] of [1,3,5,5].entries())
      box(s*.736,1.876+i*.036,.118,w*.036,.036,.041,c)
    for(const t of [-1,1])box(s*.736+t*.052,2.02,.118,.068,.036,.041,c)
    for(const [x,y] of [[.729,1.539],[.424,1.454],[.486,1.58],[.775,1.237],[.449,1.267]]){
      box(x*s,y,.086,.023,.023,.024,c)
      box((x-.038)*s,y-.039,.086,.017,.017,.024,blue)
    }
  }
  box(0,1.919,.18,1.177,.372,.293,indigo)
  for(const s of [-1,1])box(s*.58,1.917,.335,.015,.356,.013,s<0?cyan:pink)
  logo('arcadewall',0,1.922,.34,1.107,.374)
  box(0,1.671,.149,1.185,.093,.134,indigo)
  box(0,1.671,.221,1.151,.066,.015,ink)
  for(let i=0;i<14;i++)
    box((i-6.5)*.081,1.671,.236,.071,.043,.018,i>8?'#402262':i>6?gold:red)
  figure('redline_lurker',0,.922,.314,.804)

  // Stagger the two co-op players above the joystick and buttons.
  box(0,.582,.278,1.763,.172,.48,indigo)
  box(0,.578,.521,1.734,.101,.015,ink)
  label('REDLINE',0,.578,.532,0,.448,.078,ink,cream)
  for(const s of [-1,1]){
    const x=.602*s,left=s<0,c=left?cyan:pink,h=left?.808:.758
    for(let i=0;i<5;i++)box(s*(.788-i*.104),.579,.526,.062,.069,.014,c,0,0,-.362)
    box(x,(.668+h)/2,.214,.387,h-.668,.244,purple)
    box(x,h-.0175,left?.214:.248,.397,.035,left?.261:.31,c)
    if(left)phaseSplitter(kit,x,h)
    // The six cones are on the diagonal of the imported slab.
    else figure('keening_slab',x,h,.246,.458,-.88)
    const y=left?1.315:1.367
    label(left?'1P':'2P',x,y,.185,0,.186,.091,indigo,c)
    for(let i=0;i<3;i++)box(x,y-.061-.013*i,.183,.076-.03*i,.014,.021,c)
  }
  pad(-.426,.681,.428,.178,.026,.152,ink)
  pad(-.426,.7,.428,.116,.014,.102,blue)
  pad(-.426,.757,.428,.036,.139,.036,cream)
  put('bead',-.426,.831,.428,.129,.129,.129,red)
  ball(-.444,.857,.48,.021,cream)
  for(const [i,c] of [gold,pink,cyan].entries()){
    const x=.298+.144*i,z=.444-.021*(i%2)
    pad(x,.68,z,.135,.024,.135,ink)
    pad(x,.703,z,.101,.028,.101,c)
  }
}
