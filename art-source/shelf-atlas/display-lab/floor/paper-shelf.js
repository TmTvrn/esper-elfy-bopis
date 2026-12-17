// Atlas 022, the little print shop. The press punches coloured shapes
// into a roll of cream paper. Fold City (021) supplies the coloured card.
const {PI,sin,cos}=Math
const ink='#192243',teal='#075762',jade='#00a08d',mint='#84e1cb'
const blue='#2558c0',sky='#58c5e7',violet='#8246bf',pink='#ee3472'
const red='#de3034',coral='#ff7050',gold='#ffb823',lemon='#ffe785'
const cream='#fff3d7',white='#fffdfa',wood='#d79b64'

export function paperWorks(kit){
  const {put,box,figure,logo,art,ball,label}=kit
  const disk=(x,y,z,d,c)=>put('rod',x,y,z,d,.014,d,c,PI/2)
  function rule(x,y,u,v,z,h,d,c){
    box((x+u)/2,(y+v)/2,z,Math.hypot(u-x,v-y)+.009,h,d,c,0,0,Math.atan2(v-y,u-x))
  }
  function leaf(x,y,z,h,a,c){
    put('gem',x,y,z,.55*h,h,.041,c,0,0,a)
  }
  function bloom(x,y,z,d,c){
    for(let i=0;i<5;i++){
      const a=i*2*PI/5
      disk(x+.267*d*sin(a),y+.267*d*cos(a),z,.47*d,c)
    }
    disk(x,y,z+.017,.32*d,lemon)
  }

  box(0,1.357,.021,5.887,2.71,.028,teal)
  for(const s of [-1,1]){
    box(s*2.918,1.404,.244,.061,2.605,.446,ink)
    box(s*2.918,1.406,.474,.038,2.582,.021,wood)
  }
  for(const h of [.117,1.028]){
    box(0,h-.057,.33,5.886,.114,.632,ink)
    box(0,h-.05,.649,5.893,.054,.016,wood)
    box(0,h-.019,.647,5.884,.016,.013,cream)
  }

  // A drawing set in an open paperboard tray. The six pencils are
  // staggered in pairs to show the sharpened wood and coloured leads.
  box(-2.49,.503,.178,.679,.759,.237,blue)
  box(-2.49,.503,.31,.636,.72,.037,cream)
  for(const [i,c] of [red,coral,gold,jade,blue,violet].entries()){
    const x=-2.736+i*.098,h=.642+.034*(i%2)
    put('rod',x,(h+.187)/2,.401,.087,h-.187,.087,c)
    put('spire',x,h+.071,.401,.089,.154,.089,wood)
    put('spire',x,h+.14,.401,.027,.052,.027,c)
  }
  box(-2.49,.201,.399,.674,.159,.346,blue)
  logo('paper',-2.49,.208,.582,.418,.136)

  // The long and narrow packages keep their original cover proportions.
  const stock=[
    ['143-02',.36,red],['022-01',.596,blue],['022-02',.56,jade],
    ['022-03',.762,pink],['022-08',.454,gold],
    ['021-01',.77,blue],['021-04',.584,coral]
  ]
  let left=-2.142
  for(const [i,[id,w,c]] of stock.entries()){
    const x=left+w/2,z=.571+.022*cos(i*2.54)
    box(x,.501,z-.217,w-.011,.747,.417,c)
    art(id,x,.508,z,0,w-.031,.679)
    box(x,.151,z+.004,w-.015,.055,.021,c)
    box(x,.057,.653,.176,.043,.012,cream)
    left+=w
  }

  // The pinecone kit has a folded window and a fall leaf insert.
  const nut=2.389
  box(nut,.502,.085,.878,.764,.053,gold)
  box(nut,.508,.123,.834,.709,.022,lemon)
  for(const s of [-1,1]){
    box(nut+s*.414,.519,.334,.043,.654,.447,coral)
    leaf(nut+s*.304,.642,.159,.214,-s*.526,s<0?jade:red)
  }
  box(nut,.218,.353,.878,.185,.503,teal)
  box(nut,.816,.353,.878,.139,.503,coral)
  logo('paper',nut,.818,.62,.398,.13)
  label('PINECONE  KIT',nut,.219,.617,0,.727,.119,teal,cream)
  figure('cone_tusker',nut+.026,.314,.356,.798,-.98)

  // Scrivener stands on a stack of sketchbooks in front of a sheet
  // torn from the top pad. The punch holes follow the margin rule.
  const author=-2.434
  box(author,1.874,.058,.867,1.488,.039,coral)
  box(author,1.874,.091,.812,1.431,.024,cream)
  for(let i=0;i<9;i++)box(author,1.287+.143*i,.113,.8,.009,.012,sky)
  box(author-.289,1.871,.119,.016,1.427,.011,pink)
  for(let i=0;i<5;i++)disk(author-.354,1.279+.292*i,.127,.052,teal)
  for(const [i,c] of [red,blue,gold].entries()){
    const h=1.029+.076*i,x=author+.026*(i%2)
    box(x,h+.04,.362,.767,.066,.519,white)
    box(x,h+.069,.361,.794,.019,.541,c)
    box(x-.362,h+.035,.36,.066,.072,.537,c)
  }
  figure('scrivener_3d',author,1.26,.394,1.174,.2)

  // A pair of rollers pinch the strip. The red flywheel turns in front
  // of the press frame, with its small crank reaching out into the aisle.
  box(-1.475,1.096,.316,.991,.134,.528,red)
  box(-1.475,1.164,.32,1.015,.043,.545,gold)
  box(-1.723,1.635,.204,.392,.923,.303,red)
  for(const y of [1.318,1.899]){
    box(-1.473,y,.127,.566,.293,.156,red)
    put('rod',-1.202,y,.298,.404,.362,.404,ink,PI/2)
    disk(-1.202,y,.493,.318,sky)
    disk(-1.202,y,.51,.227,blue)
    disk(-1.202,y,.527,.086,gold)
  }
  const hub=-1.638
  for(const [z,d,c] of [[.377,.561,ink],[.393,.512,coral],[.411,.421,teal]])
    disk(hub,1.599,z,d,c)
  for(let i=0;i<3;i++)box(hub,1.599,.433,.464,.052,.032,red,0,0,.24+i*PI/3)
  disk(hub,1.599,.452,.173,gold)
  disk(hub,1.599,.469,.111,ink)
  rule(hub,1.599,-1.807,1.773,.492,.063,.043,gold)
  put('rod',-1.807,1.773,.557,.097,.149,.097,ink,PI/2)
  disk(-1.807,1.773,.644,.078,coral)

  // The three paint colours of the tall roller in 022 reappear on
  // the press's top handle and in the successive paper punches.
  for(const x of [-1.885,-1.073])box(x,2.176,.215,.063,.349,.069,ink)
  for(const [i,c] of [red,gold,blue].entries())
    put('rod',-1.734+i*.256,2.324,.222,.211,.26,.211,c,0,0,PI/2)
  for(const x of [-1.885,-1.073])ball(x,2.324,.222,.104,cream)

  // The first part of the strip eases out of the machine. Tighten
  // the radius by one paper width over a complete turn of the curl.
  const strip=[]
  for(let i=0;i<=14;i++){
    const t=i/14
    strip.push([-1.205+1.486*t,1.608-.377*t*t*(3-2*t)])
  }
  for(let i=1;i<=36;i++){
    const t=i/36,r=.373-.211*t,a=2*PI*t
    strip.push([.281+r*sin(a),1.604-r*cos(a)])
  }
  for(let i=1;i<strip.length;i++){
    const [x,y]=strip[i-1],[u,v]=strip[i]
    const a=Math.atan2(v-y,u-x),w=Math.hypot(u-x,v-y)+.033
    box((x+u)/2,(y+v)/2,.307,w,.174,.118,cream,0,0,a)
  }
  const stamps=[red,gold,blue,jade,pink,violet,red,gold]
  for(const [j,i] of [2,5,8,11,15,20,26,33].entries()){
    const [x,y]=strip[i]
    bloom(x,y,.379,.121,stamps[j])
  }
  for(const [x,y,d,c] of [[-.766,1.789,.155,coral],[-.498,1.903,.244,gold],[-.178,1.765,.204,sky]]){
    bloom(x,y,.232,d,c)
    leaf(x+.073,y-.13,.207,d*.691,-.763,mint)
  }
  logo('paper',.006,2.38,.425,2.055,.672)

  // Layered paper hills and accordion-fold leaves rise behind the
  // forest miniatures. Each plinth is a stack of coloured card.
  disk(1.648,1.807,.047,1.484,mint)
  disk(2.343,1.968,.067,.974,lemon)
  const grove=[
    ['spore_abbot_3d',1.002,1.356,.544,.2,.354,coral],
    ['wickerwight',1.683,1.202,.906,-.35,.356,blue],
    ['weeping_palm_3d',2.46,1.278,.868,-.38,.373,gold]
  ]
  for(const [i,[id,x,h,size,a,z,c]] of grove.entries()){
    const w=i===0?.622:.743
    box(x,(1.028+h)/2,.343,w,h-1.028,.551,c)
    for(const s of [-1,1])box(x,h-.069+.033*s,.346,w+.015,.017,.564,cream)
    for(const s of [-1,1]){
      const u=x+.307*s
      leaf(u,h+.151,.093,.419,.231*s,jade)
      leaf(u+.02*s,h+.112,.109,.271,-.382*s,teal)
    }
    figure(id,x,h+.002,z,size,a)
  }

  // Two folds of living stationery from the press. The nested pages
  // and ink-tipped filament borrow Scrivenfang's anatomy (Gallery 257).
  // As the pages open, a drop falls from the nib alongside the grove.
  function inkFold(x,y,k,s,c,tint){
    const fold=(u,v,z,w,h,a,color)=>put('gem',x+s*k*u,y+k*v,z,k*w,k*h,.061,color,0,0,s*a)
    const stroke=[[.091,.132],[.203,.241],[.334,.224],[.419,.128],[.413,.055]]
    for(let i=1;i<stroke.length;i++){
      const [u,v]=stroke[i-1],[a,b]=stroke[i]
      rule(x+s*k*u,y+k*v,x+s*k*a,y+k*b,.126,k*.053,.031,ink)
      rule(x+s*k*u,y+k*v,x+s*k*a,y+k*b,.147,k*.017,.018,cream)
    }
    fold(.412,.037,.153,.106,.166,-.122,gold)
    fold(.412,.004,.181,.032,.081,-.122,ink)
    ball(x+s*k*.405,y-k*.104,.178,.059*k,ink)
    for(let j=0;j<3;j++){
      const v=.116*j-.157,z=.146+j*.051
      for(const dir of [-1,1]){
        const u=dir*(.126+.017*j)
        fold(u,v,z,.336,.139,dir*.36,ink)
        fold(u,v+.029,z+.018,.325,.133,dir*.36,dir<0?tint:c)
        fold(u,v+.049,z+.042,.247,.027,dir*.36,cream)
      }
    }
    fold(0,.046,.295,.378,.383,0,ink)
    for(const dir of [-1,1]){
      fold(.058*dir,.056,.344,.064,.122,-dir*.19,lemon)
      ball(x+s*k*.058*dir,y+k*.058,.374,.049*k,cream)
    }
    fold(0,.194,.345,.238,.115,0,tint)
  }
  inkFold(1.473,2.404,1.015,1,red,coral)
  inkFold(2.492,2.408,.823,-1,blue,sky)
}
