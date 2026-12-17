// The explorer's pack, tiny suspension bridge and lantern of 029,
// with Little Wild's leaf beetle and magnifier kits from 005.
const pine='#123b39',night='#0e2530',spruce='#126056',green='#268454'
const leaf='#6bc543',lime='#b4df38',wood='#843829',hide='#be5729'
const rust='#f35321',amber='#ffa827',gold='#ffdb4c',paper='#fff2bf'
const sky='#62dace',lagoon='#16788a',blue='#2467a2'
const {sin,cos,PI}=Math

export function expeditionEnd(kit){
  const {box,ball,put,art,logo,label,figure}=kit
  const oval=(x,y,z,w,h,d,c,a=0)=>put('bead',x,y,z,w,h,d,c,0,0,a)
  const round=(x,y,z,d,h,c)=>put('rod',x,y,z,d,h,d,c)
  const lens=(x,y,z,d,h,c)=>put('rod',x,y,z,d,h,d,c,PI/2)
  function cord(x,y,u,v,z,r,c){
    put('rod',(x+u)/2,(y+v)/2,z,r,Math.hypot(u-x,v-y)+.003,r,c,0,0,Math.atan2(x-u,v-y))
  }
  const sides=[-1,1]
  box(0,.038,.268,1.781,.074,.504,night)
  box(0,.057,.526,1.775,.019,.012,amber)
  // The box below each sample is sized to its original print.
  let edge=-.861
  for(const [id,w,c,z] of [
    ['005-04',.301,green,.488],['005-02',.364,spruce,.47],
    ['029-03',.666,wood,.495],['029-01',.391,pine,.478]
  ]){
    const x=edge+w/2
    box(x,.257,z-.177,w-.011,.362,.343,c)
    art(id,x,.257,z,0,w-.029,.336)
    edge+=w
  }
  box(0,.477,.268,1.78,.078,.504,pine)
  box(0,.49,.525,1.773,.024,.013,amber)

  // The pack opens into a little valley. The sleeping mat is held in
  // place by two webbing loops which continue down the outer pockets.
  box(0,1.256,.026,1.683,1.479,.024,pine)
  box(-.084,1.177,.041,1.193,.993,.006,sky)
  lens(-.157,1.213,.049,.847,.007,gold)
  for(const [x,h,c] of [[-.471,.56,spruce],[-.283,.391,green],[.151,.47,spruce],[.315,.605,green]]){
    put('spire',x,.705+h/2,.056,.382,h,.006,c)
  }
  put('rod',0,1.9,.222,.374,1.629,.369,spruce,0,0,PI/2)
  for(const s of sides){
    const x=s*.713
    oval(x,1.144,.143,.351,1.346,.249,spruce)
    box(x,1.232,.191,.136,1.18,.113,wood)
    box(x+s*.036,1.226,.252,.014,1.176,.017,amber)
    put('rod',x,1.9,.222,.397,.083,.392,hide,0,0,PI/2)
    box(x,1.824,.411,.107,.121,.032,gold)
    box(x,1.826,.432,.071,.088,.013,wood)
    oval(x,.73,.291,.339,.395,.429,green)
    oval(x,.806,.319,.351,.117,.422,leaf)
    ball(x,.777,.505,.043,paper)
  }
  logo('garden',0,1.899,.447,1.152,.374)

  // A shallow rope span crossing the brook. Only the far side has a
  // raised handrail, so all four feet read against the little boards.
  box(0,.584,.257,1.345,.133,.425,lagoon)
  for(let i=0;i<4;i++)oval(-.465+i*.301,.627,.417,.296,.124,.173,i%2?sky:blue)
  for(let i=-4;i<=4;i++){
    const x=i*.119-.027
    box(x,.775,.287,.113,.049,.418,i%2?hide:wood)
    box(x,.786,.493,.112,.025,.012,amber)
  }
  for(const x of [-.55,.498]){
    for(const z of [.093,.46]){
      round(x,.775,z,.055,z<.2?.47:.209,wood)
      round(x,z<.2?.965:.842,z,.068,.049,amber)
    }
  }
  cord(-.55,.978,-.035,.868,.093,.018,paper)
  cord(-.035,.868,.498,.978,.093,.018,paper)
  cord(-.55,.747,-.02,.576,.465,.024,amber)
  cord(-.02,.576,.498,.747,.465,.024,amber)
  box(0,.629,.491,.768,.146,.042,pine)
  label('MOPLURK',0,.629,.525,0,.703,.111,pine,paper)
  figure('ranger_gecko',-.155,.8,.303,.699,-.045)
  // Longsight scouts beside Moplurk at the end of the rope bridge.
  figure('longsight',.3,.8,.33,.3,-.3)

  // The enamel compass on the pack's left shoulder. A pair of small
  // binoculars pokes out of the pocket beneath it.
  const cx=-.708,cy=1.397
  lens(cx,cy,.293,.325,.074,wood)
  lens(cx,cy,.344,.302,.04,amber)
  lens(cx,cy,.375,.255,.025,paper)
  for(let i=0;i<8;i++){
    const a=i*PI/4
    box(cx+.104*sin(a),cy+.104*cos(a),.396,.013,i%2?.018:.032,.01,pine,0,0,-a)
  }
  for(const s of sides){
    put('gem',cx+s*.02,cy+s*.049,.406,.061,.126,.019,s>0?rust:lagoon,0,0,-.383)
    const x=cx+s*.082
    lens(x,1.061,.314,.143,.24,night)
    lens(x,1.061,.449,.154,.051,amber)
    lens(x,1.061,.477,.119,.021,blue)
    lens(x,1.061,.494,.087,.016,lagoon)
    ball(x-.019,1.082,.508,.027,paper)
  }
  ball(cx,cy,.429,.034,pine)
  box(cx,1.057,.403,.178,.043,.036,night)
  // Trail Tales' green lamp hangs from the opposite buckle.
  const lamp=.657
  cord(.713,1.792,lamp,1.689,.305,.023,amber)
  for(const s of sides){
    cord(lamp,1.696,lamp+s*.124,1.609,.305,.021,amber)
    cord(lamp+s*.124,1.609,lamp+s*.124,1.456,.305,.021,amber)
    round(lamp+s*.123,1.262,.311,.022,.318,pine)
  }
  for(const [y,d,h,c] of [[1.106,.306,.072,pine],[1.158,.327,.045,spruce],
    [1.189,.269,.021,gold],[1.39,.301,.035,gold],[1.43,.34,.058,pine],
    [1.484,.253,.056,green],[1.529,.107,.043,pine]]){
    round(lamp,y,.311,d,h,c)
  }
  put('bulb',lamp,1.293,.311,.222,.225,.222,paper)
  for(const s of sides)round(lamp+s*.078,1.288,.403,.013,.217,spruce)

  // A young colony from the Loop landing hovers over the valley.
  // Its three lenses are open but the hood has only started to curl.
  const u=.318
  oval(u,1.442,.329,.174,.146,.083,night)
  for(const [x,y,d] of [[u-.083,1.537,.055],[u-.011,1.577,.074],[u+.085,1.557,.059]]){
    cord(u,1.453,x,y,.339,.022,night)
    lens(x,y,.37,d+.019,.031,night)
    lens(x,y,.393,d,.022,gold)
    put('gem',x,y,.41,d*.453,d*.648,.021,night)
  }
  for(let i=-1;i<=1;i++)put('gem',u+i*.038,1.409,.386,.029,.059-.014*Math.abs(i),.017,gold)
  oval(u,1.466,.376,.245,.066,.058,lagoon)
  for(let i=-2;i<=2;i++)ball(u+i*.041,1.466,.403,.017,paper)
  cord(u-.112,1.467,u-.144,1.507,.355,.017,lagoon)
  cord(u-.144,1.507,u-.151,1.558,.355,.014,lagoon)
  ball(u-.151,1.56,.358,.027,gold)
  // The low right cluster moved up to the lamp to leave the bridge end to Longsight.
  for(const [x,y,k] of [[-.56,.885,-1],[.56,1.06,1],[.487,.979,1],[-.504,1.579,-1]]){
    for(let i=0;i<3;i++){
      const a=k*(.235+i*.523)
      oval(x+.073*sin(a),y+.073*cos(a),.177,.077,.189,.042,[leaf,green,lime][i],-a)
    }
  }
}
