// Atlas 017. The track climbs over a working model of the field station.
// Beyond it, a blue ice cave shelters the matching window-box figures.
const night='#102348',lake='#1e538c',ice='#65d4ff',glass='#2e96db',white='#f4fbff'
const light='#b8f8ff',tangerine='#ff6b17',lamp='#ffe86e',rubber='#191b31'
const half=Math.PI/2,skater='frost_puff',cloud='thunderbud'

function expedition({box,put,ball,art,figure,logo,label}){
  const disc=(x,y,z,d,c)=>put('rod',x,y,z,d,.045,d,c,half)
  const tag=(s,x,y,w,h,bg,fg)=>label(s,x,y,1.565,0,w,h,bg,fg)
  const snow=(x,y,z,d)=>put('bulb',x,y,z,d,d*.58,d*.785,white)
  box(0,2.357,.079,6.117,4.708,.081,night)
  box(0,.102,.781,6.108,.202,1.458,night)
  // Snow-capped silhouettes with a second, nearer ridge on the left.
  for(const [x,w,h] of [[-2.516,1.031,2.885],[-1.966,1.772,2.163],[-.948,1.443,2.61],
    [.121,1.331,2.357],[2.618,.827,2.57]]){
    put('spire',x,1.84+h*.5,.226,w,h,.291,lake)
    put('spire',x,1.84+h*.851,.252,w*.341,h*.308,.302,white)
  }
  logo('frost',-.996,4.186,.886,3.609,1.093)

  // The cab, orange cargo bed, and both sets of treads share a slope.
  const slope=.152,c=Math.cos(slope),s=Math.sin(slope)
  function truck(x,y,z,w,h,d,tint,a=0){
    box(-1.62+x*c-y*s,2.09+y*c+x*s,z,w,h,d,tint,0,0,slope+a)
  }
  truck(0,-.085,.797,2.838,.193,1.428,ice)
  truck(0,-.027,.826,2.761,.099,1.392,white)
  truck(.022,.472,.82,2.372,.187,.912,rubber)
  truck(-.648,.768,.825,1.164,.474,.892,tangerine)
  for(const x of [-1.049,-.591,-.165])truck(x,.796,.81,.074,.507,.959,night)
  truck(.413,.893,.814,.989,.914,.85,white)
  truck(.868,1.018,.798,.22,.61,.883,white,.286)
  truck(.944,.729,.811,.593,.319,.844,white)
  truck(.443,1.117,1.251,.741,.328,.051,night)
  truck(.472,1.119,1.289,.058,.339,.061,white)
  truck(.951,1.108,.815,.082,.387,.703,lake,.286)
  truck(.414,1.363,.808,1.007,.068,.891,rubber)
  truck(1.228,.583,.806,.17,.175,.917,rubber)
  for(const v of [.531,1.064]){
    truck(.651,1.457,v,.177,.117,.186,tangerine)
    truck(1.257,.796,v,.119,.142,.201,lamp)
  }
  for(let i=0;i<3;i++)truck(1.249,.684+.074*i,.808,.061,.039,.285,rubber)
  for(const x of [-.692,.665]){
    truck(x,.223,1.128,1.089,.402,.446,rubber)
    for(let j=-1;j<=1;j++){
      const t=x+j*.376,u=-1.62+t*c-.223*s,y=2.09+.223*c+t*s
      disc(u,y,1.365,.343,lake)
      disc(u,y,1.396,.226,ice)
      disc(u,y,1.425,.102,rubber)
    }
    for(let j=-3;j<=3;j++)truck(x+j*.156,.035,1.178,.103,.065,.438,night)
  }
  logo('frost',-1.291,2.886,1.28,.707,.228)

  // An uneven faceted arch with a broken line of icicles on its inside.
  const cx=1.487
  for(let i=0;i<=14;i++){
    const a=Math.PI*i/14,x=cx+1.276*Math.cos(a),y=2.143+2.047*Math.sin(a)
    const rot=Math.atan2(1.276*Math.sin(a),2.047*Math.cos(a))
    box(x,y,.433,.427,.555,.49,i%3?glass:ice,0,0,rot)
    put('gem',x,y,.711,.461,.807,.31,i%2?ice:light,0,0,rot)
    if(i>=4&&i<=10)put('spire',x,y-.241,.625,.167,.408+.226*(i%3),.122,ice,Math.PI)
    if(i%2)ball(x,y,.872,.079,white)
  }
  for(let i=0;i<13;i++)snow(.096+.228*i,1.939+.048*Math.sin(i*1.74),1.279,.378)
  figure(cloud,.987,1.963,.97,1.574,.049)
  figure(skater,2.208,1.922,1.202,1.294,-.101)
  for(const [x,y] of [[.551,3.114],[1.816,3.446],[2.145,2.814],[2.609,2.484]]){
    put('gem',x,y,1.066,.054,.273,.049,white)
    put('gem',x,y,1.066,.049,.188,.047,white,0,0,half)
  }

  function row(x,w,y,h,ids){
    const dx=w/ids.length
    box(x,y-.056,.798,w,.11,1.481,white)
    for(const [i,n] of ids.entries()){
      const u=x+dx*(i+.5-ids.length/2)
      box(u,y+h/2,1.096,dx-.018,h,.732,lake)
      art('017-0'+n,u,y+h/2,1.471,0,dx-.038,h-.017)
      box(u,y-.055,1.546,.183,.052,.021,i%2?tangerine:lake)
    }
  }
  row(-1.526,2.963,.256,.663,[1,1,2,3])
  row(-2.298,1.418,1.038,.669,[3,4])
  row(1.492,2.976,.256,.663,[4,5,6,7])

  // Lightbox field station under the snowcat, including its toy-sized
  // orange entry ladder and a guide on the landing pad.
  box(-.811,1.428,.475,1.542,1.001,.116,lake)
  box(-.819,1.006,.975,1.526,.153,1.152,white)
  for(const x of [-1.399,-.606])box(x,1.23,.798,.077,.294,.212,night)
  box(-1.006,1.558,.815,1.048,.467,.487,white)
  box(-1.006,1.807,.823,1.119,.059,.539,tangerine)
  for(let j=0;j<3;j++)box(-1.174+j*.243,1.579,1.068,.169,.174,.059,lake)
  box(-1.398,1.496,1.063,.185,.339,.056,tangerine)
  for(let j=0;j<4;j++)box(-1.398,1.096+j*.068,1.304-j*.068,.246,.061,.115,night)
  figure(skater,-.376,1.084,1.277,.658,.235)
  box(-1.53,1.785,.787,2.95,.141,1.455,ice)
  tag('RESEARCH STATION',-1.317,1.785,1.904,.127,white,night)
  for(let j=0;j<9;j++)snow(-2.781+j*.301,1.883+.043*j,.711,.415)

  // Alternating inserts distinguish the releases even at shelf distance.
  box(1.49,.981,.785,2.988,.123,1.492,white)
  for(let i=0;i<4;i++){
    const x=.376+i*.742,col=i<2?light:ice
    box(x,1.42,.784,.722,.747,.088,lake)
    for(const k of [-1,1])box(x+k*.332,1.421,1.129,.059,.744,.676,col)
    box(x,1.093,1.147,.725,.096,.714,white)
    box(x,1.722,1.147,.726,.134,.714,col)
    logo('frost',x,1.722,1.524,.451,.136)
    figure(i<2?cloud:skater,x,1.142,1.153,.497,.078*(1.5-i))
  }
  box(1.49,1.859,.798,3.012,.135,1.467,white)
  tag('FRIENDS  EXPLORE  TOGETHER',1.49,1.853,2.612,.133,night,ice)
}

export const frostWall={name:'Frostbound',key:'frost',ref:17,dept:30,level:0,x:-6.4,z:45.98,width:6.18,build:expedition}
