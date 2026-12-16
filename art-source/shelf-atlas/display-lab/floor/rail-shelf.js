// The glass railway in 016 becomes a gravity-defying demo on its way
// through the shop. The route map, conductor and little engine are all
// toys that can also be picked up in the cartons underneath the bridge.
const ink='#101f48',dark='#102046',jade='#145365',teal='#218988',azure='#289cc7'
const red='#da2536',cherry='#8a2133',gold='#ffae2e',sun='#ffe76c',paper='#fff7d4'
const ice='#bdf7ff',iron='#474868'
const {sin,cos,PI}=Math

export function railRally({put,box,label,figure,logo,ball,art}){
  const disc=(x,y,z,d,c)=>put('rod',x,y,z,d,.018,d,c,PI/2)
  const plank=(x,y,w,h,c)=>box(x,y,.339,w,h,.623,c)
  const ringX=1.812,ringY=1.619
  box(0,1.35,.022,5.938,2.7,.044,jade)
  box(-1.023,1.667,.067,3.82,1.984,.045,ink)
  plank(0,.071,5.922,.142,ink)
  plank(0,.684,5.928,.098,red)
  box(0,.672,.647,5.92,.031,.019,gold)

  // The die-cast railway's original circular rail has a brass axle.
  // Bold ties, bolted into the fascia, accent the original thin track.
  disc(ringX,ringY,.091,2.126,red)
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

  // Left of the loop a model viaduct crosses three layered peaks.
  for(const [x,y,w,c] of [[-2.593,1.242,.807,jade],[-1.972,1.791,.834,teal],
    [-1.461,1.558,.724,azure],[-.681,1.757,1.13,jade],[.047,1.616,.93,teal]]){
    put('spire',x,(y+.728)/2,.172,w,y-.728,.146,c)
    put('spire',x,y-.107,.187,.23*w/(y-.728),.232,.072,ice)
  }
  logo('rally',-1.035,2.172,.499,3.58,.978)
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
  figure('ouroboros_engine_3d',-1.466,1.229,.437,.694,-.113)
  for(const x of [-2.61,-2.098]){
    box(x,1.345,.412,.436,.157,.223,red)
    box(x,1.428,.415,.449,.048,.246,gold)
    for(const s of [-1,1])disc(x+.126*s,1.285,.548,.117,ink)
    for(let i=0;i<3;i++)box(x+(i-1)*.118,1.517,.42,.094,.154,.168,[teal,red,sun][i])
  }
  figure('meridian_ask',-.749,1.231,.448,.598,.173)
  figure('lantern_jackal',-.117,1.231,.389,.628,-.213)
  label('MOUNTAIN   MAIL',-1.825,.674,.66,0,1.506,.146,ink,paper)
  // A wide engine box and two smaller figures break up the track kits.
  const stock=['016-07','016-03','meridian_ask','lantern_jackal','016-02','016-01',
    'ouroboros_engine_3d','076-08','016-04','088-02']
  for(const [i,id] of stock.entries()){
    const x=(i-4.5)*.581,z=.614-(i%3)*.045
    if(id.includes('_')){
      box(x,.389,z-.409,.559,.483,.035,azure)
      for(const s of [-1,1]){
        box(x+s*.261,.39,z-.198,.031,.471,.417,red)
        box(x,.39+s*.21,z-.205,.554,.064,.429,ink)
      }
      figure(id,x,.213,z-.217,id==='ouroboros_engine_3d'?.434:.349)
      logo('rally',x,.596,z+.023,.341,.106)
    }else{
      box(x,.388,z-.196,.558,.472,.391,cherry)
      art(id,x,.388,z+.004,0,.535,.447)
    }
  }
}
