// Grand Idol Thrum. The stepped stones and bright turquoise inlay take
// their cues from the temple entrance in 037. A dial under the idol's
// jaw is flanked by the two players' pawns from the Game Night sign.
const pi=Math.PI,ink='#10152e',deep='#142943',petrol='#074853',jade='#058486'
const turquoise='#1edac5',light='#85fff2',amber='#ffae29',lemon='#fff08a'
const brass='#c87926',bronze='#803f26',clay='#b15134',red='#ff4e39',ivory='#fff4cf'

export function idolEnd({box,put,ball,label,art,logo,figure}){
  const disk=(x,y,z,r,t,c)=>put('rod',x,y,z,r*2,t,r*2,c,pi/2)
  function bar(x,y,X,Y,z,w,d,c){
    const dx=X-x,dy=Y-y
    box((x+X)/2,(y+Y)/2,z,Math.hypot(dx,dy)+w*.43,w,d,c,0,0,Math.atan2(dy,dx))
  }
  function rivet(x,y,z){
    disk(x,y,z,.036,.024,bronze)
    disk(x,y,z+.013,.024,.019,amber)
    box(x,y,z+.024,.029,.006,.006,bronze,0,0,pi/4)
  }
  function gear(x,y,z,r,n,c){
    disk(x,y,z,r*.91,.051,c)
    for(let i=0;i<n;i++){
      const a=2*pi*i/n
      box(x+r*.924*Math.cos(a),y+r*.924*Math.sin(a),z,r*.273,2.97*r/n,.045,c,0,0,a)
    }
    disk(x,y,z+.026,r*.717,.031,ink)
    disk(x,y,z+.045,r*.554,.018,petrol)
  }
  function pawn(x,y,c){
    const z=.421
    put('rod',x,y+.017,z,.131,.034,.131,c)
    put('spire',x,y+.079,z,.101,.111,.101,c)
    put('bead',x,y+.132,z,.084,.084,.084,c)
    ball(x-.013,y+.147,z+.034,.021,ivory)
  }

  box(0,1.256,.026,1.75,1.667,.027,ink)
  box(0,.039,.27,1.765,.078,.495,petrol)
  box(0,.058,.519,1.759,.016,.015,turquoise)
  // Two Relic Road expeditions bracket a stack of strategy games.
  for(const [id,x,y,w,h,z,c] of [
    ['037-01',-.56,.252,.59,.348,.479,bronze],
    ['037-02',.587,.252,.534,.348,.479,bronze],
    ['047-04',.028,.165,.568,.174,.462,clay],
    ['047-05',.028,.339,.568,.174,.486,jade]
  ]){
    box(x,y,z-.206,w-.006,h,.412,c)
    art(id,x,y,z+.008,0,w-.027,h-.017)
  }
  box(0,.52,.268,1.768,.188,.492,bronze)
  box(0,.522,.51,1.725,.161,.026,brass)
  label('GRAND IDOL THRUM',0,.522,.528,0,1.268,.143,deep,lemon)
  for(const s of [-1,1]){
    box(s*.75,.522,.514,.097,.097,.017,ink,0,0,pi/4)
    put('gem',s*.75,.522,.519,.084,.102,.028,light)
  }

  // The sun disk is nearly flush with the back. Keep the space in
  // front clear for the full depth of the idol's projecting brow.
  disk(0,1.307,.045,.513,.008,petrol)
  disk(0,1.307,.052,.463,.006,turquoise)
  disk(0,1.307,.058,.439,.006,deep)
  for(let i=0;i<19;i++){
    const a=pi*(i-1)/16
    box(.493*Math.cos(a),1.307+.493*Math.sin(a),.056,.072,.026,.011,i%3?jade:light,0,0,a)
  }
  for(const s of [-1,1]){
    // A pair of geared chain drums atop the stone piers. Each ear
    // and each crown loop has its own line up to the lintel.
    const post=.782*s,drum=.663*s
    for(let j=0;j<5;j++){
      const x=post-j*.014*s,y=.727+j*.219
      box(x,y,.098,.187,.209,.11,j%2?bronze:clay)
      box(x,y,.157,.137,.158,.017,petrol)
      box(x,y,.169,.067,.067,.018,turquoise,0,0,pi/4)
    }
    box(.76*s,1.816,.113,.226,.473,.141,petrol)
    box(.767*s,1.888,.197,.169,.281,.042,brass)
    box(.767*s,1.888,.224,.123,.239,.032,ink)
    put('gem',.767*s,1.891,.254,.102,.194,.068,light)
    box(.588*s,1.716,.198,.533,.087,.269,bronze)
    box(.588*s,1.716,.335,.535,.029,.018,amber)
    bar(.457*s,1.473,drum,1.581,.307,.024,.028,brass)
    for(let j=0;j<=5;j++){
      const t=j/5
      ball(s*(.457+.206*t),1.473+.108*t,.324,.033,lemon)
    }
    bar(.103*s,1.631,.258*s,1.778,.31,.027,.025,brass)
    for(let j=0;j<5;j++)ball(s*(.103+.031*j),1.631+.0294*j,.326,.034,amber)
    gear(drum,1.548,.304,.153,12,brass)
    rivet(drum,1.548,.373)
  }
  box(0,1.891,.094,1.348,.381,.098,petrol)
  box(0,2.085,.159,1.437,.042,.155,brass)
  box(0,1.724,.141,1.315,.051,.147,turquoise)
  logo('games',0,1.907,.404,1.322,.388)
  figure('idol_head_3d',0,1.048,.292,1.022)

  // The jewel is cut through both sides of the stone. Turning the
  // second hand halfway around points both thumbs at the puzzle.
  for(const s of [-1,1]){
    const x=.629*s
    box(x,.667,.272,.458,.106,.424,petrol)
    box(x,.697,.281,.478,.042,.451,amber)
    box(x,.644,.49,.401,.04,.023,jade)
    for(let i=-2;i<=2;i++)ball(x+.081*i,.644,.506,.03,i?light:lemon)
    figure('idol_hand_3d',.61*s,.718,.345,.596,(s<0?0:pi)-.477)
  }

  // Four enamel positions on the dial match the inlaid steps. The
  // front pointer is fixed on the warm orange of the idol's palm gems.
  const keys=[amber,turquoise,red,ivory]
  box(0,.783,.174,.783,.338,.241,petrol)
  box(0,.952,.176,.646,.088,.249,jade)
  box(0,1.016,.182,.513,.063,.261,brass)
  for(const s of [-1,1]){
    box(.29*s,.658,.371,.204,.088,.241,deep)
    box(.29*s,.705,.383,.201,.029,.235,jade)
    pawn(.29*s,.72,s<0?amber:red)
    for(let j=0;j<4;j++){
      const u=s*(.329-j*.026)
      box(u,.804+j*.052,.301,.113,.034,.039,keys[3-j])
    }
  }
  const y=.828
  gear(0,y,.357,.195,16,brass)
  for(let i=0;i<12;i++){
    const a=i*pi/6,u=.128*Math.sin(a),v=y+.128*Math.cos(a)
    if(i%3)ball(u,v,.423,.022,lemon)
    else box(u,v,.423,.052,.052,.032,keys[i/3],0,0,pi/4)
  }
  disk(0,y,.444,.085,.053,bronze)
  put('spire',0,y+.054,.468,.093,.126,.054,ivory)
  disk(0,y,.478,.059,.047,amber)
  put('gem',0,y,.502,.087,.089,.057,red)
}
