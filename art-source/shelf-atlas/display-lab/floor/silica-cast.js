// Silica, Gallery 762. Three full chambers of sand, a fine stream
// through the waist and four little dunes balanced on an open palm.
import {front,up,v,ring,sculpt} from './cast-loft.js'

const {sin,cos,max,abs,PI}=Math
const glass=0x789889,rim=0x9addc8,pane=0x637471,deep=0x314b41,
  glint=0xc3f8e1,ice=0xf9ffff,skylight=0xc2d6e5,cool=0x52676c,
  dune=0xf6b35a,seed=0xd69345,fine=0xffd495,gleam=0xffedbf,dust=0xac662c,
  brass=0xa37339,dark=0x523011,bronze=0x745032,gold=0xd9a550,
  umber=0x402619,hide=0x915930,buff=0xbf9166,linen=0xe6b88a,
  cord=0x75402b,iris=0x2f1a19

export function silicaCast(){
  const {vertex,sweep,loft,finish}=sculpt()
  const q=(x,y,z)=>v(x,630-y,z).applyAxisAngle(up,-.16)
  const spec=n=>max(0,.73*n.z+.53*n.y-.43*n.x)**18
  function shine(p,n,c,i,j){
    const gain=.73+.18*n.z-.19*n.x+.22*n.y+.15*sin(i*2.8+j*3.4)
    return vertex(p,c,gain,.41*spec(n))
  }
  function tint(p,n,c,i,j){
    const edge=abs(n.z)<.21
    const h=c===pane||c===glass||c===cool
    const color=edge?(h?rim:c===dune?glass:deep):c
    return vertex(p,color,.76+.17*n.z-.16*n.x+.21*n.y+.11*cos(i*3.2+j*4.7),
      .51*spec(n)+(edge?.044:0))
  }
  const line=(rows,n=8,paint=shine)=>sweep(rows.map(([x,y,z,r,c,w=r])=>
    [q(x,y,z),r,c,w]),n,front,paint)
  function lathe(rows,n,paint=shine){
    loft(rows.map(([x,y,z,w,d,c,k=0,t=0,l=0],i)=>w?ring(n,(a,j)=>
      paint(q(x+w*sin(a),y+k*sin(a)+l*cos(a),z+d*cos(a)),v(sin(a),t,cos(a)).normalize(),c,i,j)):
      [vertex(q(x,y,z),c)]))
  }
  function pin(x,y,z,r){
    line([[x,y,z-r*1.7,0,dark],[x,y,z-1,r,bronze],
      [x,y,z+3,r*.73,gold],[x,y-1,z+5,0,gleam]],6)
  }
  function link(x,y,z,w,h,r,n=10){
    loft(ring(n,(a,i)=>ring(5,(b,j)=>
      vertex(q(x+(w+r*cos(b))*cos(a),y-(h+r*cos(b))*sin(a),z-r*sin(b)),
        j===1?dark:i%5===1?gold:brass,.76+.28*sin(a)+.17*cos(b)))),true)
  }

  // Flared soles sit level under the two tilted tubes. The knees,
  // ankle collars and woven gaiters follow the angle of each shin.
  for(const s of [-1,1]){
    const left=s<0,x=left?216:352,z=left?27:-26,a=left?.43:.14
    lathe([[x,630,z,0,0,dark],[x,630,z,34,35,bronze],
      [x,626,z,38,39,dark],[x,615,z,39,39,brass],[x,611,z,38,38,gold],
      [x+2,599,z,24,24,bronze],[x+3,596,z,21,21,gold],[x+6,592,z,0,0,brass]],12)
    const leg=(y,r,c)=>[x+a*(599-y),y,z*(y-390)/210,r,c]
    line([leg(608,0,deep),leg(598,18,glass),leg(580,16,cool),leg(557,16,dust),
      leg(538,16,dune),leg(531,16,fine),leg(526,16,pane),leg(512,16,glass),
      leg(498,17,deep),leg(469,17,glass),[337+42*s,423,0,17,pane],[337+31*s,400,0,0,deep]],9,tint)
    line([leg(527,0,dark),leg(516,19,bronze),leg(514,21,gold),leg(504,21,brass),
      leg(501,19,gold),leg(494,0,dark)],9)
    line([leg(584,0,dark),leg(574,24,hide),leg(571,26,linen),leg(556,26,buff),
      leg(548,24,hide),leg(546,24,linen),leg(540,0,bronze)],11)
    pin(x+39*a+5*s,559,z*(559-390)/210+25,6)
  }

  // Pleated leather apron with oval links at the waistband.
  const skirt=[[vertex(q(336,473,0),umber)]]
  for(const [i,[y,w,d,c]] of [[468,81,75,hide],[472,97,88,buff],
    [424,78,69,hide],[412,71,66,buff],[402,60,56,hide]].entries()){
    skirt.push(ring(36,(a,j)=>{
      const fold=j%3===0?-.11:j%3===1?.052:.04,k=1+fold
      return vertex(q(336+k*w*sin(a),y+(i<2?8:3)*sin(a-.32)+6*cos(a),
        k*d*cos(a)),j%3===0?hide:i===1&&j%3===1?linen:c,
        .77+.18*cos(a)-.12*sin(a)+2*fold+.1*sin(i*2.4+j*1.23))
    }))
  }
  skirt.push([vertex(q(336,381,0),bronze)])
  loft(skirt)
  lathe([[336,431,0,0,0,bronze],[336,422,0,83,78,dark,4,0,5],
    [336,419,0,84,79,brass,4,0,5],[336,406,0,82,76,bronze,4,0,6],
    [336,403,0,80,75,gold,4,0,6],[336,394,0,0,0,brass]],18)
  for(let i=0;i<10;i++){
    const a=(i-.2)*PI/5,t=sin(a),f=cos(a)
    const x=336+86*t,y=426+4*t+5*f,z=82*f
    loft(ring(8,b=>ring(4,d=>{
      const r=(10+4.4*cos(d))*cos(b)
      return vertex(q(x+t*r+f*4*sin(d),y-(14+3*cos(d))*sin(b),
        z+f*r-t*4*sin(d)),d===0?gold:bronze,.82+.27*sin(b))
    })),true)
  }
  // Both cones share one pinched waist. Bend the top edge of the sand
  // toward the viewer to show its elliptical surface through the glass.
  const body=[[vertex(q(336,424,0),bronze)]]
  for(const [i,[x,y,w,d,c,k=0,l=0]] of [
    [336,414,70,67,dust],[336,403,73,69,dune],[337,397,73,70,fine],
    [337,388,72,68,glass],[338,376,67,64,pane],[338,360,55,53,glass],
    [339,344,37,35,deep],[340,331,24,23,pane],[341,316,29,25,deep],
    [341,299,39,37,dust],[342,287,51,47,seed],[343,270,65,58,seed],
    [343,248,71,64,dune,1,12],[343,230,71,65,fine,1,12],
    [343,228,70,63,pane,1,9],[344,219,65,59,cool],[345,207,54,49,glass],
    [346,198,40,38,deep],[347,189,29,29,pane]].entries()){
    body.push(ring(20,(a,j)=>{
      const t=sin(a),f=cos(a),u=abs(f)
      const h=i===2||i===3?25*max(0,1-1.5*abs(t)):0
      const n=v(t,i>14?.66:i<7?.4:-.24,f).normalize()
      const tintColor=i>7&&i<12&&u<.79?(u<.56?deep:i<10?pane:i<11?bronze:dust):c
      return tint(q(x+w*t,y+k*t+l*f-h,d*f),n,tintColor,i,j)
    }))
  }
  body.push([vertex(q(347,179,0),glass)])
  loft(body)
  for(const s of [-1,1]){
    const pts=[[340,324,21],[340,339,31],[339,346,39],[339,358,55],[338,377,69],[337,391,61]]
    line(pts.map(([x,y,z],i)=>[x,y,s*z,i===0||i===5?0:3.4,i%2?dune:fine]),5)
    for(const u of [-1,1]){
      line([[340+u,328,18*s,0,umber],[340+10*u,337,32*s,5,hide,9],
        [340+31*u,352,36*s,5,buff,10],[340+53*u,369,37*s,6,hide,10],
        [340+68*u,384,28*s,6,buff,10],[340+73*u,400,13*s,5,hide,9],
        [340+69*u,409,8*s,0,umber]],6)
    }
  }
  lathe([[340,345,0,0,0,dark],[340,339,0,34,33,brass],[340,332,0,35,34,bronze],
    [341,322,0,34,32,gold],[341,315,0,0,0,dark]],11)
  for(const s of [-1,1])pin(340+s*9,331,33,6)
  lathe([[346,202,0,0,0,dark],[346,198,0,39,36,brass,8],
    [349,194,0,43,39,bronze,10],[352,181,0,42,39,brass,12],
    [354,177,0,39,38,gold,12],[358,165,0,0,0,dark]],14)
  for(let i=-1;i<2;i++)pin(348+i*22,192+i*5,i?32:39,4.5)

  // One arm is offered palm up. The other folds back across the
  // hourglass, leaving a small gap between elbow and wrist.
  line([[298,218,0,0,deep],[276,237,1,19,pane],[256,257,4,18,glass],
    [235,276,8,17,dune],[224,281,15,17,seed],[207,284,36,18,fine],
    [171,285,66,19,pane],[156,285,77,0,glass]],10,tint)
  line([[293,218,0,0,dark],[279,231,1,24,bronze],[276,234,1,25,gold],
    [269,242,3,23,brass],[264,248,4,22,bronze],[254,259,6,0,brass]],9)
  pin(271,236,23,6)
  line([[246,270,-3,0,bronze],[235,275,6,19,brass],[232,276,8.4,21,gold],
    [225,279,14,20,bronze],[222,280,16.4,21,gold],[210,285,26,0,dark]],9)
  line([[200,284,45,0,dark],[185,284,59,25,hide],[182,285,62,27,linen],
    [168,286,74,28,buff],[162,286,79,29,bronze],[158,286,82,27,gold],
    [151,286,87,0,dark]],10)
  pin(182,284,95,6)
  line([[172,286,67,0,deep],[157,286,84,17,glass,20],[139,287,96,23,glass,14],
    [117,286,103,22,rim,12],[99,281,109,0,deep]],8,tint)
  for(let i=0;i<4;i++){
    const x=88+i*6,z=85+i*13,y=262+6*i
    line([[148,287,z-9,0,deep],[125,290,z-6,8,glass],
      [x+11,284+i*3,z-2,8,rim],[x,277+i*5,z,8,glass],
      [x-3,y+3,z+2,8,rim],[x+1,y-7,z+2,0,ice]],6,tint)
  }
  line([[160,287,77,0,deep],[145,284,84,10,pane],[137,276,83,9,glass],
    [124,266,84,8,rim],[116,266,85,0,glint]],6,tint)
  line([[387,226,-4,0,deep],[409,250,-3,20,pane],[445,284,-3,18,glass],
    [467,309,-2,18,dune],[486,323,0,0,deep]],10,tint)
  line([[452,292,-2,0,bronze],[466,308,-3,23,brass],[473,315,3,23,gold],
    [480,320,9,19,bronze],[491,326,16,0,dark]],9)
  line([[482,318,0,0,deep],[476,311,14,20,dune],[464,286,37,19,glass],
    [445,258,57,17,rim],[429,242,65,0,deep]],10,tint)
  line([[473,303,23,0,dark],[466,286,35,23,hide],[462,282,39,25,buff],
    [447,260,53,24,hide],[443,255,56,24,brass],[436,248,59,23,gold],
    [428,244,64,0,dark]],10)
  pin(467,270,66,6)
  line([[451,260,53,0,deep],[437,251,64,17,glass],
    [423,243,67,19,rim],[410,239,69,16,glass],[397,237,65,0,pane]],8,tint)
  for(let i=0;i<4;i++){
    const x=392-6*sin(i*1.23),y=220+i*13
    line([[439,242+i*3,59,0,deep],[423,y+13,69,7,pane],[414,y+5,75,7,glass],
      [x+6,y,76,7,rim],[x-2,y-1,71,7,glass],[x-7,y+2,62,0,glint]],6,tint)
  }
  line([[439,252,60,0,deep],[432,260,68,9,pane],[422,263,75,9,glass],
    [408,262,74,8,rim],[400,258,65,0,ice]],6,tint)

  // Sand rises from the four fingertips in faceted, uneven spires.
  for(let i=0;i<4;i++){
    const x=87+i*27,y=114-i*18,z=98+i*3
    const A=104+17*i
    line([[A,286,z,0,dust],[A,274,z,4,seed],
      [x,206-i*3,z+1,11,dune],[x+1,188-i*4,z+2,10,dune],
      [x+2,y,z,1.6,fine],[x+1,y-12,z,.63,gleam],
      [x+2,y-16,z,1.7,gleam],[x+1,y-20,z,.64,fine],[x+2,y-25,z,1.1,dune],[x+1,y-30,z,0,gleam]],6,
    (p,n,c,j,k)=>vertex(p,c,.77+.25*n.y+.24*n.z-.23*n.x+.12*sin(j*2.8+k*3.14)))
  }

  // Round tilted chamber. Tilt the fill along with the cap to leave
  // the little frown sitting just above the top layer of sand.
  const head=[[vertex(q(378,195,4),umber)]]
  for(const [i,[y,w,d,c,k=0,l=0]] of [
    [189,35,34,dust,9],[178,57,53,seed,18],[169,71,65,dune,21,2],
    [163,75,70,fine,23,1],[160,76,71,glass,23,1],[142,81,75,pane,22,-9],
    [119,85,78,cool,21],[98,82,75,pane,22],[78,72,66,cool,21],
    [64,59,55,pane,17],[54,45,42,glass,12],[48,32,31,cool,10]].entries()){
    head.push(ring(24,(a,j)=>{
      const u=sin(a),f=cos(a),x=378-(y-119)*.285
      const n=v(u,(119-y)/67,f).normalize()
      return tint(q(x+w*u,y+k*u+l*f,4+d*f),n,c,i,j)
    }))
  }
  head.push([vertex(q(403,40,5),pane)])
  loft(head)
  // The eyes bulge out of a bright glass rim. A small dark bead sits
  // low and left of the centre of each bubble.
  for(const [x,y,z,k] of [[321,116,59,.78],[404,145,74,-.39]]){
    const eye=(u,h,d)=>q(x+u,y-h,z+d+k*u+.22*h)
    const lens=[[vertex(eye(0,0,-24),deep)]]
    for(const [r,d,c] of [[22,-3,pane],[21,3,glint],[18,6,rim],[16,7,deep],
      [13,10,pane],[9,12,glass]]){
      lens.push(ring(11,(a,i)=>vertex(eye(r*cos(a),r*sin(a),d),c,
        .76+.37*sin(a)+.14*sin(i*3.1))))
    }
    lens.push([vertex(eye(0,0,14),pane)])
    loft(lens)
    for(const [u,h,r,c] of [[-7,-6,5.5,iris],[-4,9,3.7,ice]]){
      sweep([[eye(u,h,4),0,c],[eye(u,h,13),r,c],[eye(u,h,17),0,c]],7)
    }
  }
  line([[349,138,62,0,bronze],[356,138,78,7,fine],[357,138,82,5,gold],
    [354,136,87,0,gleam]],7)
  line([[323,153,41,0,deep],[332,153,65,3,glint],[347,155,76,4,ice],
    [363,161,78,4,skylight],[376,171,74,3,glint],[380,178,60,0,deep]],6)
  // Skylight and its smaller reflection in the upper chamber.
  for(const [x,y,z,r] of [[379,89,78,11],[348,224,66,7]]){
    line([[x-3,y-r*1.4,z-11,0,glass],[x-2,y-r*.8,z,3,ice,r],
      [x,y+r*.6,z+2,3,skylight,r*.81],[x+1,y+r,z-6,0,glass]],4)
  }
  // Reflected strips run up the outside of the sphere. Each turns
  // away under the bottom of the chamber, leaving the face clear.
  for(const s of [-1,1]){
    line([[378+s*48,156+18*s,38,0,deep],[378+s*66,145+18*s,46,2,rim],
      [382+s*78,122+18*s,37,2.4,glint],[391+s*75,92+18*s,35,2,ice],
      [395+s*64,78+18*s,30,1.6,glint],[397+s*51,66+14*s,21,0,glass]],5)
    line([[342+s*43,280,16,0,pane],[343+s*60,266,27,2,rim],
      [344+s*66,243,25,2.5,glint],[344+s*62,221,24,2,ice],
      [344+s*44,207,18,0,deep]],5)
  }
  for(const s of [-1,1]){
    line([[337+50*s,402,39,0,deep],[337+61*s,398,42,2,glint],
      [338+59*s,377,37,2,rim],[339+49*s,364,32,2,ice],
      [340+27*s,350,26,0,pane]],5)
  }
  // The winding loop is soldered to a sloping brass lid. Three cords
  // thread through glass weights held between bronze crimps.
  lathe([[397,75,4,0,0,bronze],[402,66,3,55,51,dark,20],
    [403,61,3,57,52,gold,20],[407,52,3,55,51,bronze,19],
    [410,47,3,53,49,brass,19],[411,42,3,46,43,gold,17],
    [414,37,4,44,41,bronze,16],[416,32,5,31,30,brass,11],
    [421,28,6,0,0,dark]],19)
  link(432,30,13,20,19,5,14)
  pin(423,40,35,10)
  line([[416,26,0,0,dark],[417,32,12,9,gold],[421,37,26,10,brass],
    [424,41,36,9,bronze],[425,44,40,0,dark]],8)
  for(const [i,[x,y,z]] of [[470,157,-12],[501,172,3],[518,124,-16]].entries()){
    line([[412+i*4,44,-8,0,dark],[436,48,-6+i*6,7,cord],
      [447+10*i,58-2*i,z+6,7,hide],[x-12,78-i*4,z+7,6,cord],
      [x-3,105-i*8,z+4,6,umber],[x,y-16,z,5,hide],[x+2,y+16,z,5,cord],
      [x+5,y+28,z,4,hide],[x+4,y+33,z,0,dark]],6)
    line([[x-3,y-24,z,0,dark],[x-1,y-18,z,9,bronze],[x,y-15,z,10,gold],
      [x,y-13,z,8,deep],[x,y-6,z,12,glass],[x+1,y+4,z,13,rim],
      [x+2,y+12,z,9,glass],[x+2,y+14,z,9,brass],[x+2,y+18,z,8,gold],
      [x+2,y+21,z,0,dark]],8)
  }
  return finish(.621723,1,.308664)
}
