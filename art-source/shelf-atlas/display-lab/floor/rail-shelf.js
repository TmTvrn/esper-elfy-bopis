// The glass railway in 016 becomes a gravity-defying demo on its way
// through the shop. Lurklimb lights the way for the Mountain Mail.
// The engine, sealed post van and lamp guide have matching cartons.
const ink='#101f48',dark='#102046',jade='#145365',teal='#218988',azure='#289cc7'
const red='#da2536',cherry='#8a2133',gold='#ffae2e',sun='#ffe76c',paper='#fff7d4'
const ice='#bdf7ff',iron='#474868'
const {sin,cos,PI}=Math

export function railRally({put,box,label,figure,logo,ball,art}){
  const disc=(x,y,z,d,c)=>put('rod',x,y,z,d,.018,d,c,PI/2)
  const plank=(x,y,w,h,c)=>box(x,y,.339,w,h,.623,c)
  const ringX=1.812,ringY=1.649
  box(0,1.35,.022,5.938,2.7,.044,jade)
  box(-1.023,1.667,.067,3.82,1.984,.045,ink)
  plank(0,.071,5.922,.142,ink)
  plank(0,.684,5.928,.098,red)
  box(0,.672,.647,5.92,.031,.019,gold)

  // The die-cast railway's original circular rail has a brass axle.
  // Bold ties, bolted into the fascia, accent the original thin track.
  disc(ringX,ringY,.091,2.088,red)
  disc(ringX,ringY,.139,2.035,gold)
  disc(ringX,ringY,.181,1.998,dark)
  for(let i=0;i<32;i++){
    const a=PI*i/16,s=sin(a),c=cos(a)
    box(ringX+s*.933,ringY+c*.933,.217,.076,.118,.036,i%4?iron:gold,0,0,-a)
    if(i%4===0)ball(ringX+s*.945,ringY+c*.945,.257,.043,paper)
  }
  for(let i=0;i<6;i++)box(ringX,ringY,.223,.037,1.783,.029,jade,0,0,PI*i/6)
  figure('ouroboros_engine_rail_3d',ringX,ringY-.914,.305,1.828)
  disc(ringX,ringY,.372,.358,cherry)
  disc(ringX,ringY,.397,.313,red)
  put('gem',ringX,ringY,.426,.184,.238,.045,sun)
  figure('ouroboros_engine_3d',ringX,ringY,.491,.687,0,{radius:.842,speed:.91})
  label('LOOP  THE  LOOP',ringX,.662,.666,0,1.425,.145,ink,paper)

  // Left of the loop a model viaduct crosses five layered peaks.
  for(const [x,y,w,c] of [[-2.573,1.242,.79,jade],[-1.972,1.791,.834,teal],
    [-1.461,1.558,.724,azure],[-.681,1.757,1.13,jade],[.422,1.491,.651,teal]]){
    put('spire',x,(y+.728)/2,.136,w,y-.728,.086,c)
    put('spire',x,y-.107,.159,.23*w/(y-.728),.232,.057,ice)
  }
  // Pin lights crown the pass ahead of Lurklimb's high lamp.
  for(const [x,y,r] of [[-.211,1.733,.086],[.328,1.547,.065],[.452,1.718,.139],
    [.631,1.59,.081],[-2.526,1.699,.084],[-2.735,1.601,.047],[-2.296,1.78,.052]]){
    put('gem',x,y,.145,.36*r,r,.024,ice)
    put('gem',x,y,.15,.83*r,.24*r,.025,sun)
  }
  logo('rally',-1.035,2.236,.248,3.434,.853)
  for(let i=0;i<4;i++){
    const x=-2.821+1.125*i
    box(x,.878,.392,.142,.299,.264,cherry)
    for(const s of [-1,1])box(x+s*.141,.943,.448,.068,.41,.135,red,0,0,s*-.962)
    box(x,.777,.387,.24,.086,.355,gold)
    box(x,1.082,.413,.235,.094,.33,red)
  }
  box(-1.128,1.133,.401,3.579,.079,.422,iron)
  for(let j=0;j<21;j++)box(-2.777+.164*j,1.186,.415,.087,.041,.375,j%4?red:gold)
  box(-1.126,1.217,.417,3.599,.026,.302,iron)
  figure('ouroboros_engine_3d',-1.466,1.231,.437,.694,-.113)
  figure('lantern_jackal',.063,1.231,.418,.57,-.213)
  label('MOUNTAIN   MAIL',-2.153,.674,.66,0,1.397,.146,ink,paper)

  // The envelope on the van echoes the wax seal below the clock.
  // The boxed van has the same axle spacing.
  function letter(x,y,z){
    box(x,y,z,.194,.111,.015,paper)
    for(const s of [-1,1])box(x+s*.047,y+.022,z+.009,.108,.011,.005,jade,0,0,s*.554)
    disc(x,y-.009,z+.016,.05,red)
    put('gem',x,y-.009,z+.028,.018,.03,.005,sun)
  }
  function wagon(x,y,z,mail){
    for(const s of [-1,1]){
      disc(x+s*.134,y+.061,z+.119,.122,ink)
      disc(x+s*.134,y+.061,z+.138,.077,gold)
      disc(x+s*.134,y+.061,z+.154,.035,cherry)
    }
    box(x,y+.092,z,.453,.049,.226,cherry)
    box(x,y+.121,z,.438,.018,.242,gold)
    if(mail){
      box(x,y+.208,z,.408,.157,.21,teal)
      for(const s of [-1,1]){
        box(x+s*.169,y+.208,z+.111,.031,.158,.018,red)
        box(x+s*.14,y+.208,z+.111,.012,.158,.018,sun)
      }
      box(x,y+.284,z,.461,.037,.242,red)
      box(x,y+.31,z,.415,.024,.21,gold)
      letter(x,y+.204,z+.116)
    }else{
      for(const s of [-1,1]){
        const u=x+s*.101,h=s<0?.18:.131
        box(u,y+.13+h/2,z,.179,h,.196,s<0?red:azure)
        box(u,y+.13+h/2,z,.034,h+.003,.201,s<0?paper:sun)
        box(u,y+.13+h*.6,z+.102,.18,.023,.006,s<0?paper:sun)
      }
    }
  }
  wagon(-2.61,1.231,.417,false)
  wagon(-2.098,1.231,.417,true)
  for(const x of [-2.353,-1.88])box(x,1.315,.417,.13,.028,.052,iron)

  // Brass wing clock. The hands at 10:10 point along two ranks
  // of enamel feathers. A lamp on the finial signals a clear line.
  const post=-.668,face=1.583
  box(post,1.267,.388,.332,.072,.192,cherry)
  box(post,1.31,.388,.282,.024,.204,gold)
  box(post,1.407,.39,.115,.186,.127,teal)
  letter(post,1.375,.469)
  for(const s of [-1,1]){
    for(let i=0;i<3;i++){
      const a=.45-i*.181,w=.366-i*.053,x=post+s*(.077+w*.377),y=face+.091-i*.073
      box(x,y,.388,w,.064,.067,cherry,0,0,s*a)
      box(x,y,.425,w-.016,.046,.013,i===1?red:gold,0,0,s*a)
      box(x+s*(w/2-.045)*cos(a),y+(w/2-.045)*sin(a),.436,.036,.046,.01,paper,0,0,s*a)
    }
  }
  ball(post,face+.191,.399,.067,'#72ffce')
  for(const [z,d,c] of [[.439,.356,red],[.456,.33,gold],[.473,.292,ink],[.49,.266,paper]])
    disc(post,face,z,d,c)
  for(let i=0;i<12;i++){
    const a=PI*i/6
    box(post+.112*sin(a),face+.112*cos(a),.502,.013,i%3?.016:.029,.008,i%3?teal:red,0,0,-a)
  }
  box(post-.03,face+.018,.514,.079,.021,.012,ink,0,0,-.545)
  box(post+.042,face+.024,.513,.106,.015,.012,ink,0,0,.524)
  disc(post,face,.526,.037,red)

  // The explorer's carton rides with the Adventure Club lantern.
  const stock=['016-07','016-03','van','lantern_jackal','016-02','016-01',
    'ouroboros_engine_3d','076-08','meridian_ask','088-02']
  for(const [i,id] of stock.entries()){
    const x=(i-4.5)*.581,z=.614-(i%3)*.045
    if(id==='van'||id.includes('_')){
      box(x,.389,z-.409,.559,.483,.035,azure)
      for(const s of [-1,1]){
        box(x+s*.261,.39,z-.283,.031,.471,.248,red)
        box(x,.39+s*.21,z-.205,.554,.064,.429,ink)
      }
      if(id==='van')wagon(x,.213,z-.169,true)
      else figure(id,x,.213,z-.143,id==='ouroboros_engine_3d'?.434:.349)
      logo('rally',x,.596,z+.023,.341,.106)
    }else{
      box(x,.388,z-.196,.558,.472,.391,cherry)
      art(id,x,.388,z+.004,0,.535,.447)
    }
  }
}
