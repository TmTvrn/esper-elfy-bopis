// A moon phase wheel reads like the outsized lens in 019. Carry the
// planetary instrument into the open-front cartons below it (011, 134).
const blue='#19134c',ink='#100e2c',grape='#543481',peri='#7665cd',tint='#7efffa'
const gold='#ffc44a',bronze='#af561e',milk='#ffedbf',blush='#fc6091'
const {PI,sin,cos}=Math

export function starclock({box,put,ball,logo,label,figure,art,rotor}){
  const disc=(x,y,v,r,t,c)=>put('rod',x,y,v,2*r,t,2*r,c,PI/2)
  const gem=(x,y,v,w,h,c)=>put('gem',x,y,v,w,h,.041,c)
  const band=(x,y,w,c)=>box(x,y,.335,w,.066,.646,c)
  function star(x,y,d,c){
    gem(x,y,.079,d,d*.26,c)
    gem(x,y,.086,d*.36,d*1.45,c)
  }
  box(0,1.355,.024,5.93,2.71,.048,blue)
  for(const side of [-1,1]){
    box(side*2.934,1.359,.303,.061,2.717,.593,grape)
    box(side*2.934,1.359,.614,.058,2.711,.033,gold)
  }
  band(0,.08,5.941,ink)
  for(const [x,y,d] of [[-2.77,2.47,.16],[-1.29,2.27,.24],[-.3,2.31,.155],
    [.63,2.56,.133],[1.42,2.14,.152],[2.68,2.34,.194],[.74,1.35,.113],[1.5,1.12,.148]])
    star(x,y,d,d>.16?gold:milk)
  // Raised dial, brass teeth and a rotating teaching aid. Keep the tips of
  // the clock hands inside the scale and clear of the detachable pieces.
  const cx=-1.98,cy=1.715
  disc(cx,cy,.145,.917,.178,bronze)
  disc(cx,cy,.238,.879,.018,gold)
  disc(cx,cy,.264,.838,.056,ink)
  for(let i=0;i<24;i++){
    const a=PI*i/12
    const x=cx+sin(a)*.752,y=cy+cos(a)*.752
    if(i%3===0){
      disc(x,y,.31,.084,.036,i%6?tint:milk)
      if(i%6)disc(x+.028,y+.019,.339,.061,.024,ink)
      else gem(x,y,.351,.092,.146,blush)
    }else box(x,y,.315,.022,.079,.048,gold,0,0,-a)
  }
  rotor('orrery',cx,cy,.44,.68,-.211)
  label('MOON DIAL',cx,.768,.646,0,1.7,.132,blue,milk)
  // The crest spans the joint between the two halves. Quills, eyes and
  // staffs stay legible against dark wells and a pale cutout respectively.
  logo('starclock',.743,2.22,.561,3.236,.93)
  figure('eclipse_heart_3d',-.73,1.16,.354,.585,.08)
  figure('unborn_sun_3d',1.98,1.48,.297,.524,.05)
  disc(.319,1.239,.113,.513,.06,peri)
  disc(.319,1.239,.155,.47,.032,ink)
  for(let i=0;i<5;i++)box(.319,.78+i*.033,.337,.94-i*.068,.033,.565,i%2?grape:gold)
  figure('madame_perigee_3d',.319,.945,.352,.763,-.18)
  disc(1.084,1.339,.076,.365,.035,gold)
  disc(1.084,1.339,.116,.321,.041,milk)
  figure('lamplighter_3d',1.074,.777,.354,.905,-.35)
  figure('vesper_maw_3d',2.523,.741,.345,.573,-.34)
  // The pointer on the high shelf aims at the brass socket in this arch.
  box(1.835,.764,.336,.686,.097,.569,bronze)
  figure('lintel_ajar',1.835,.813,.338,.595,.089)
  for(const [x,t] of [[.328,'THE ORRERY'],[2.131,'ECLIPSE KIT']]){
    label(t,x,.765,.648,0,1.434,.11,blue,gold)
  }
  band(0,.686,5.927,grape)
  box(0,.715,.647,5.911,.028,.023,gold)
  // Tall window cartons alternate with boxed moon bases. Each is a
  // separate purchase, either a one-figure kit or a landscape add-on.
  const set=['011-02','madame_perigee_3d','unborn_sun_3d','011-01','eclipse_heart_3d',
    'vesper_maw_3d','011-03','lintel_ajar','lamplighter_3d','madame_perigee_3d']
  for(const [i,id] of set.entries()){
    const x=(i-4.5)*.577,v=.611-(i%3)*.041
    if(id.startsWith('011')){
      box(x,.377,v-.182,.553,.519,.362,ink)
      art(id,x,.377,v,0,.537,.504)
    }else{
      box(x,.378,v-.413,.548,.51,.036,grape)
      for(const s of [-1,1])box(x+s*.264,.365,v-.202,.022,.49,.419,i%2?peri:bronze)
      box(x,.139,v-.206,.546,.046,.414,blue)
      box(x,.592,v-.202,.548,.081,.416,ink)
      logo('starclock',x,.579,v+.019,.407,.121)
      figure(id,x,.162,v-.211,.371,0)
    }
  }
}
