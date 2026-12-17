// Two shallow demonstration shelves. Each sample sits over the cartons
// from its own reference aisle, with the fronts clear of the shelf lip.
const pi=Math.PI, ivory='#fff1c5', gold='#ffb52c', lemon='#ffe975'
const ink='#1a1038', violet='#52267f', lilac='#a769ed', ruby='#ee3048'

function packs({box,art},series,ids,bottom,h,colors){
  const dx=5.73/ids.length
  for(const [i,id] of ids.entries()){
    const x=(i+.5-ids.length/2)*dx,y=bottom+h/2,z=.57-.018*((3*i+id)%4)
    box(x,y,z-.216,dx-.012,h,.432,colors[i%colors.length])
    art(series+'-'+String(id).padStart(2,'0'),x,y,z+.009,0,dx-.032,h-.017)
  }
}

export function treasureGame(kit){
  const {put,box,ball,label,figure,logo}=kit
  const wine='#411448',pearl='#ffcb95',amethyst='#8239cc',teal='#17d8c7',pool='#126881'
  const face=(x,y,z,d,c)=>put('rod',x,y,z,d,.027,d,c,pi/2)
  const coin=(x,y,z,d,h,c)=>put('rod',x,y,z,d,h,d,c)
  const spark=(x,y,z,d)=>{
    put('gem',x,y,z,d*.33,d,.027,lemon)
    put('gem',x,y,z+.001,d*.81,d*.22,.031,ivory)
    ball(x,y,z+.015,d*.18,ivory)
  }
  box(0,1.36,.023,5.91,2.72,.046,ink)
  box(0,.056,.325,5.91,.112,.637,wine)
  box(0,.091,.64,5.9,.027,.023,gold)
  const colors=['#ae2551',pool,'#f48531',violet,'#385ba6','#de614a',wine]
  packs(kit,'047',[5,4,3,6,14,2,1],.112,.241,colors)
  packs(kit,'047',[4,3,6,1,2,9,8],.355,.241,colors.slice(1))
  box(0,.642,.323,5.91,.092,.636,violet)
  box(0,.652,.641,5.9,.03,.026,gold)
  for(const s of [-1,1]){
    box(s*2.915,1.395,.311,.08,2.565,.59,wine)
    box(s*2.916,1.4,.616,.034,2.55,.027,gold)
  }

  // A cut-paper skyline steps down toward the fold of the board.
  for(const [i,c] of [wine,violet,amethyst,'#c958a0','#ff8866'].entries())
    box(-.083,2.54-i*.293,.055,3.59,.294,.017,c)
  for(let i=0;i<11;i++){
    const x=-1.61+.308*i,h=.19+.063*((i*7)%5)+.12*Math.abs(x)
    box(x,1.164+h/2,.083,.318,h,.034,i%3?ink:violet)
    if(i%3===1){
      put('spire',x,1.289+h,.08,.359,.283,.133,ink)
      box(x,1.069+h,.108,.042,.103,.025,lemon)
    }else{
      for(const s of [-1,1])box(x+s*.112,1.19+h,.084,.091,.079,.039,i%3?ink:violet)
    }
  }
  for(const [x,y,d] of [[-1.48,2.56,.15],[-1.29,1.835,.115],[-.866,1.737,.083],
    [-.546,2.615,.092],[.61,2.567,.155],[.889,1.813,.099],[1.346,2.543,.116]])spark(x,y,.142,d)
  logo('vaultgame',-.094,2.253,.303,3.026,.923)

  // Lucky Sevenfold stands on the take-home game. The bright moon and
  // long pennants behind the hat separate its points from the scenery.
  const keeper=-2.289
  box(keeper,1.639,.051,1.177,1.895,.009,violet)
  for(const [d,z,c] of [[1.144,.056,gold],[1.081,.061,pearl],[.927,.066,ivory]])
    put('rod',keeper,1.981,z,d,.006,d,c,pi/2)
  for(const s of [-1,1]){
    const x=keeper+.526*s
    box(x,1.833,.188,.085,1.652,.053,amethyst)
    put('gem',x,2.469,.226,.176,.355,.117,gold)
    put('gem',x,2.474,.265,.105,.249,.101,ruby)
  }
  box(keeper,.903,.346,1.155,.43,.538,wine)
  box(keeper,.913,.359,1.143,.356,.541,amethyst)
  logo('vaultgame',keeper,.916,.643,1.103,.347)
  box(keeper,1.113,.354,1.157,.04,.546,gold)
  figure('lucky_sevenfold',keeper,1.133,.367,1.117,-.295)

  // Twelve stone blocks frame the living gate. The blue inner ring is
  // cut off at the sill, like a keyhole seen through the outer masonry.
  const gate=2.156
  box(gate,1.4,.085,1.394,1.418,.07,pool)
  for(const [d,z,c] of [[1.36,.102,pool],[1.212,.136,teal],[1.112,.16,ink]])
    face(gate,1.923,z,d,c)
  box(gate,1.579,.138,1.213,.693,.028,teal)
  box(gate,1.578,.163,1.11,.701,.029,ink)
  for(let i=0;i<12;i++){
    const a=(i+.5)*pi/12
    box(gate+.642*Math.cos(a),1.92+.642*Math.sin(a),.213,.191,.158,.186,
      i%2?amethyst:lilac,0,0,a)
  }
  put('gem',gate,2.514,.32,.322,.392,.22,gold)
  put('gem',gate,2.506,.407,.198,.277,.12,ruby)
  for(const s of [-1,1]){
    const x=gate+s*.639
    for(let i=0;i<5;i++)box(x,1.02+.196*i,.203,.193,.185,.212,i%2?amethyst:violet)
    box(x,1.89,.223,.239,.086,.252,gold)
  }
  figure('gatemaw',gate,1.3185,.433,1.09,-.027)
  for(let i=0;i<3;i++){
    const z=.635-.057*i
    box(gate,1.018+.121*i,z/2+.037,1.249-.15*i,.117,z-.074,violet)
    box(gate,1.059+.121*i,z,1.251-.15*i,.033,.022,lilac)
  }
  box(gate,.821,.334,1.368,.266,.557,wine)
  label('THE VAULT',gate,.828,.62,0,1.049,.184,wine,lemon)
  for(const s of [-1,1]){
    for(let i=0;i<3;i++){
      const x=gate+s*(.41+.079*i),n=4-i
      for(let j=0;j<n;j++)coin(x,1.093+.032*j,.553,.107,.031,j%2?gold:lemon)
    }
    spark(gate+.477*s,2.19,.338,.14)
  }

  // The board tips up toward the back. Transform its tiles and the
  // anchors of the horizontal pawn stands from the same flat coordinates.
  const pitch=-.716,cos=Math.cos(pitch),sin=Math.sin(pitch)
  const xy=(v,t)=>[1.025+v*cos-t*sin,.311+v*sin+t*cos]
  const tile=(x,v,t,w,h,d,c)=>box(x,...xy(v,t),w,h,d,c,pitch)
  box(-.107,.848,.204,3.168,.319,.236,ink)
  // Recesses at either end leave flat pockets for the dice and chest.
  tile(-.107,.21,0,3.164,.42,.074,gold)
  tile(-.107,.203,.041,3.085,.391,.03,ink)
  tile(-.005,-.21,0,2.064,.42,.074,gold)
  tile(-.005,-.197,.041,2.03,.409,.03,ink)
  for(let i=0;i<15;i++)for(let j=0;j<4;j++){
    if(j<2 && (i<3||i>12))continue
    tile(-1.52+i*.202,(j-1.5)*.192,.058,.197,.186,.016,(i+j)%2?violet:wine)
  }
  const route=[1,1,1,0,-1,-1,0,1,1,0,-1,-1,0,1,1]
  const pawns=new Map([
    [1,['hourgourd',.357]],[4,['hivelancer',.31]],[7,['voidwell',.398]],
    [10,['gildgrin',.31]],[13,['hexblight_totem',.43]]
  ])
  for(const [i,j] of route.entries()){
    const x=-1.51+i*.204,v=j*.165
    if(i<route.length-1)tile(x+.102,(j+route[i+1])*.0825,.07,.154,.058,.014,gold)
    const [y,z]=xy(v,.081)
    put('rod',x,y,z,.177,.025,.177,gold,pitch+pi/2)
    const pawn=pawns.get(i)
    if(pawn){
      // Hivelancer spreads six legs over the board. Lift the wider coin
      // above the rear tile and support the feet of both editions.
      const wide=pawn[0]==='hivelancer',rise=wide ? .083 : 0
      coin(x,y+.047+rise/2,z,.104,.098+rise,ink)
      coin(x,y+.108+rise,z,wide ? .393 : .233,.036,pool)
      coin(x,y+.135+rise,z,wide ? .38 : .22,.02,teal)
      figure(pawn[0],x,y+.145+rise,z,pawn[1])
    }else{
      put('rod',x,...xy(v,.099),.135,.014,.135,i%3?pearl:teal,pitch+pi/2)
    }
  }

  // A pair of chunky dice and the open miniature treasure chest.
  function die(x,z,a,pips,c){
    const w=.203,dx=Math.cos(a),dz=Math.sin(a)
    box(x,.792,z,w,w,w,c,0,a)
    for(const [u,v] of pips){
      ball(x+u*.055*dx+.101*dz,.792+v*.055,z-u*.055*dz+.101*dx,.041,ivory)
    }
    ball(x,.895,z,.045,ivory)
  }
  die(-1.551,.489,-.243,[[-1,-1],[1,1],[0,0]],ruby)
  die(-1.29,.49,.232,[[-1,-1],[1,-1],[-1,1],[1,1],[0,0]],pool)
  const chest=1.276
  box(chest,.788,.485,.43,.197,.272,'#a83837')
  box(chest,.896,.484,.45,.032,.287,gold)
  box(chest,1.004,.361,.439,.208,.075,'#aa4933',-.298)
  for(const s of [-1,1]){
    box(chest+s*.156,.789,.489,.045,.195,.28,gold)
    box(chest+s*.156,1.007,.363,.045,.214,.091,gold,-.298)
    put('gem',chest+s*.18,.982,.569,.058,.101,.054,s>0?teal:ruby)
  }
  // The pop-up piece from Roll for a Wish comes packed in a little
  // hinged chest. Its three colored rings match the winning tile.
  coin(chest,.925,.515,.336,.026,ink)
  coin(chest,.947,.515,.304,.018,gold)
  coin(chest,.965,.515,.274,.018,'#e14282')
  figure('midas_jinn_3d',chest,.974,.53,.373,.211)
  box(chest,.811,.633,.493,.135,.026,gold)
  label('THE GILT WRAITH',chest,.811,.65,0,.472,.104,wine,ivory)
}

export function retroShow(kit){
  const {put,box,ball,figure,label,logo}=kit
  const blue='#144ae6',night='#101644',cobalt='#112485',sky='#208aff',ice='#66fbff'
  const coral='#ff4135',pink='#fb2189',orange='#ff761c',silver='#bfd8ff'
  const disc=(x,y,z,d,t,c)=>put('rod',x,y,z,d,t,d,c,pi/2)
  const text=(s,x,y,z,w,h,c,f)=>label(s,x,y,z,0,w,h,c,f)
  function star(x,y,z,r,c){
    disc(x,y,z,1.045*r,.029,c)
    for(let i=0;i<5;i++){
      const a=i*pi*.4
      put('spire',x-.655*r*Math.sin(a),y+.655*r*Math.cos(a),z,.668*r,.796*r,.057,c,0,0,a)
    }
    ball(x,y,z+.028,.39*r,ivory)
  }
  const lamps=(x,y,z,w,n,d,c)=>{
    for(let i=0;i<n;i++)ball(x+w*(i/(n-1)-.5),y,z,d,c)
  }
  box(0,1.363,.022,5.916,2.726,.044,night)
  box(0,.051,.321,5.916,.102,.632,cobalt)
  box(0,.074,.638,5.915,.024,.022,ice)
  packs(kit,'030',[8,9,8,1,2,3,1,2,3,1,2,3,9,8],.102,.527,[pink,night,cobalt,blue])
  box(0,.674,.323,5.916,.09,.63,cobalt)
  box(0,.686,.637,5.91,.029,.023,ice)
  for(const s of [-1,1]){
    box(2.917*s,1.405,.27,.081,2.61,.471,blue)
    box(2.918*s,1.676,.508,.045,1.969,.024,sky)
    for(let i=0;i<10;i++)ball(s*2.918,.824+.195*i,.531,.057,i%3?lemon:ivory)
  }

  // The on-air sign bridges the contestants. Bright chevrons radiate
  // out of the dark center of the television set behind their podiums.
  const center=-.337
  box(center,1.705,.067,2.091,1.967,.043,cobalt)
  for(const side of [-1,1]){
    for(let i=0;i<4;i++){
      const x=center+side*(.999-i*.139)
      box(x,1.376,.112,.071,1.246,.063,[blue,sky,blue,violet][i])
      box(x-.142*side,2.123,.112,.071,.423,.064,[blue,sky,blue,violet][i],0,0,side*pi/4)
    }
    star(center+.86*side,1.873,.198,.077,lemon)
  }
  box(center-.056,2.316,.216,1.915,.501,.21,blue)
  logo('replay',center-.056,2.315,.411,2.009,.769)
  for(const [i,x] of [center-.499,center+.493].entries()){
    const c=i?sky:coral,glow=i?ice:lemon,side=i?1:-1
    box(x,.883,.323,.9,.329,.508,blue)
    box(x,.888,.564,.803,.318,.104,c)
    box(x,.89,.62,.681,.233,.021,night)
    text(i?'07200':'09800',x,.891,.636,.635,.216,night,glow)
    box(x,1.055,.332,.917,.061,.57,gold)
    box(x,1.095,.338,.898,.041,.565,c)
    // The buzzers sit on opposite edges, leaving both contestants clear.
    const key=x+side*.322
    put('rod',key,1.135,.523,.19,.047,.19,night)
    put('bulb',key,1.166,.523,.166,.118,.166,glow)
    if(i){
      put('rod',x-.079,1.161,.319,.438,.091,.425,sky)
      figure('little_tubbs_3d',x-.079,1.2065,.397,.505,-.089)
    }else figure('lucky_bull_3d',x+.047,1.116,.332,.698,.04)
  }

  // A tabletop prize machine. Each reel has a curved ivory drum with
  // a different molded icon and a brass divider.
  const reel=-2.142
  box(reel,1.701,.071,1.456,1.961,.043,blue)
  box(reel,2.045,.201,1.331,.838,.288,orange)
  box(reel,2.063,.239,1.292,.704,.287,coral)
  box(reel,2.042,.354,1.211,.584,.153,night)
  for(let i=-1;i<=1;i++){
    const x=reel+i*.389
    put('rod',x,2.043,.303,.532,.344,.532,ivory,0,0,pi/2)
    for(const side of [-1,1])box(x+side*.174,2.043,.43,.024,.492,.176,gold)
  }
  const seven=reel+.39
  box(seven,2.145,.572,.214,.059,.038,coral)
  box(seven+.033,2.031,.574,.076,.267,.038,coral,0,0,-.42)
  star(reel,2.043,.57,.152,orange)
  for(const s of [-1,1]){
    const x=reel-.393
    box(x+.028*s,2.073,.573,.021,.188,.027,'#166857',0,0,s*.298)
    put('bead',x+.059*s,1.996,.577,.14,.14,.104,ruby)
    ball(x+.059*s-.026,2.019,.623,.036,ivory)
    put('spire',reel+s*.657,2.042,.462,.143,.13,.085,lemon,0,0,s*pi/2)
  }
  box(reel,2.493,.28,1.243,.239,.372,night)
  text('BONUS',reel,2.492,.472,1.053,.206,night,lemon)
  lamps(reel,2.629,.389,1.062,8,.061,ivory)
  lamps(reel,1.682,.429,1.137,9,.058,lemon)

  // A portable version of the machine. The same cherries, star and
  // seven sit on the little ivory drums. A gold token waits in the tray.
  function pocketPrize(x){
    const y=1.0855,z=.369
    box(x,y+.034,z,.354,.068,.249,orange)
    box(x,y+.022,z+.127,.323,.018,.014,gold)
    box(x,y+.214,z,.333,.298,.195,coral)
    box(x,y+.252,z+.094,.312,.181,.041,night)
    for(let i=-1;i<=1;i++){
      const u=x+i*.093
      put('rod',u,y+.252,z+.111,.136,.083,.136,ivory,0,0,pi/2)
      if(i===0)star(u,y+.252,z+.182,.036,orange)
      if(i===1){
        box(u,y+.278,z+.178,.057,.017,.018,ruby)
        box(u+.006,y+.246,z+.179,.018,.069,.017,ruby,0,0,-.379)
      }
      if(i===-1)for(const s of [-1,1]){
        box(u+s*.008,y+.262,z+.182,.007,.038,.013,'#166857',0,0,s*.339)
        ball(u+s*.016,y+.237,z+.182,.033,ruby)
      }
    }
    for(const s of [-1,1])box(x+s*.143,y+.25,z+.143,.016,.168,.071,gold)
    box(x,y+.115,z+.099,.204,.062,.029,night)
    box(x,y+.073,z+.136,.236,.028,.093,blue)
    put('rod',x+.022,y+.103,z+.139,.08,.026,.081,gold)
    box(x,y+.393,z,.288,.077,.174,cobalt)
    lamps(x,y+.398,z+.086,.218,5,.031,lemon)
    disc(x+.18,y+.22,z,.086,.114,gold)
    box(x+.201,y+.283,z,.027,.166,.036,silver,0,0,-.227)
    ball(x+.222,y+.368,z,.067,pink)
  }

  // Two miniature prizes in an open-front box below the reels.
  box(reel,.867,.349,1.378,.293,.531,pink)
  box(reel,1.004,.358,1.395,.055,.553,ice)
  logo('replay',reel,.871,.63,.866,.29)
  for(const side of [-1,1]){
    const x=reel+side*.315
    disc(x,1.304,.116,.591,.044,sky)
    disc(x,1.304,.148,.535,.031,ice)
    put('rod',x,1.058,.373,.414,.055,.411,night)
    if(side<0)figure('grin_sack',x,1.0855,.368,.474,.076)
    else pocketPrize(x)
    box(reel+side*.65,1.323,.309,.044,.626,.399,pink)
    star(reel+side*.565,.875,.617,.066,lemon)
  }

  // Anubis presents the round from a raised stage in a bank of bulbs.
  // A pale spotlight keeps his dark ears and microphone in silhouette.
  const host=1.247
  box(host,1.524,.081,1.162,1.607,.054,sky)
  for(const [r,z,c] of [[1.248,.104,blue],[1.127,.125,orange],[1.05,.149,lemon],[.89,.17,ivory]])
    disc(host,2.056,z,r,.024,c)
  for(let i=0;i<17;i++){
    const a=-.386+(.772+pi)*i/16
    ball(host+.589*Math.cos(a),2.056+.589*Math.sin(a),.183,.053,ivory)
  }
  for(const [y,w,h,c] of [[.798,1.095,.157,blue],[.899,1.022,.046,ice],[.958,.899,.072,cobalt]])
    put('rod',host,y,.327,w,h,.56,c)
  lamps(host,.8,.591,.659,6,.058,lemon)
  figure('anubis_3d',host,.994,.401,1.436,.017)

  // Vesper turns the striped bonus wheel. Its pointer, upright stand
  // and ball-ended handle read in profile from the aisle end.
  const wheel=2.436,base=2.337,cy=2.191
  box(base,1.655,.092,1.022,1.816,.09,cobalt)
  box(wheel,1.448,.175,.081,1.395,.154,sky)
  disc(wheel,cy,.217,.872,.118,orange)
  disc(wheel,cy,.296,.792,.066,night)
  for(let i=0;i<12;i++){
    const a=i*pi/6,x=Math.sin(a),y=Math.cos(a)
    put('spire',wheel+.19*x,cy-.19*y,.344,.191,.359,.064,
      [pink,blue,lemon,sky][i%4],0,0,a)
    ball(wheel+.403*x,cy-.403*y,.356,.043,ivory)
  }
  disc(wheel,cy,.391,.19,.086,gold)
  star(wheel,cy,.443,.088,ivory)
  disc(wheel+.259,cy-.067,.428,.061,.163,silver)
  put('bead',wheel+.259,cy-.067,.512,.115,.115,.115,coral)
  put('spire',wheel,2.604,.382,.163,.186,.097,ruby,0,0,pi)
  box(base,.813,.345,1.016,.189,.544,blue)
  box(base,.91,.342,1.034,.043,.564,ice)
  text('SPIN',base,.81,.628,.864,.153,blue,ivory)
  const cohost=2.067
  put('rod',cohost,1.374,.165,.513,.06,.871,ice,pi/2)
  figure('madame_vesper_3d',cohost,.932,.382,.808,-.042)
}
