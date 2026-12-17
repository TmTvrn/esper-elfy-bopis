// Rime, Gallery 738. A court of frozen blossoms looks out through
// blue ice. Over the outstretched hand a comb of six icicles rises.
import {v,ring,up,front,sculpt} from './cast-loft.js'

const {cos,sin,max}=Math
const ice=0x90c9e9,flint=0x7194b9,blue=0x375775,sky=0xa8d5f7,shard=0xddfaff
const aqua=0x41b1cb,turquoise=0x28788e,pine=0x225773,sea=0x64c7da
const down=0xe3e4ef,lining=0x716e80,satin=0xadb3c0,wool=0xbec3cd,snow=0xfffdfa
const ink=0x161d30,iron=0x4d5362,metal=0x9498a0,silver=0xced8e2
const rose=0xf091bb,petal=0xffd1e4,lemon=0xffcc64,cream=0xfff6b8

export function rimeCast(){
  const {vertex,loft,sweep,finish}=sculpt()
  const q=(x,y,z)=>v(x,634-y,z).applyAxisAngle(up,.064)
  const sheen=(p,n,c)=>vertex(p,c,.71+.34*n.y-.24*n.x+.2*n.z,
    .43*max(0,-.52*n.x+.53*n.y+.67*n.z)**8)
  const strand=(rows,n=5,u=front)=>sweep(rows.map(([x,y,z,r,c,w=r])=>
    [q(x,y,z),r,c,w]),n,u,sheen)
  function lathe(rows,n=10){
    loft(rows.map(([x,y,z,w,d,c,k=0,t=0])=>w?ring(n,(a,j)=>{
      const twist=c===ice||c===aqua||c===flint
      const normal=v(sin(a),t,cos(a)).normalize()
      return sheen(q(x+w*sin(a),y+k*sin(a),z+d*cos(a)),normal,
        twist&&j%4===3?sky:c)
    }):[vertex(q(x,y,z),c)]))
  }

  // The lower body is a single twisted icicle. Stagger the facets on
  // the shoulders of each turn, from the tip back up to the waist.
  const column=[[vertex(q(301,634,12),turquoise)]]
  for(const [i,[x,y,z,w,d]] of [[301,634,12,4,6],[301,612,14,17,20],
    [302,575,12,26,27],[302,545,11,32,32],[305,509,10,39,39],
    [311,471,7,47,39],[314,422,3,52,47],[321,363,0,52,40],
    [332,325,0,37,35]].entries()){
    const tint=[ice,turquoise,aqua,sea,sky,blue,aqua,shard,aqua,turquoise]
    column.push(ring(10,(a,j)=>{
      const t=a+i*.32
      return vertex(q(x+w*sin(t),y+(i?9*sin(t*3):0),z+d*cos(t)),
        tint[(j+i*2)%10],.86+.23*cos(t)-.18*sin(t))
    }))
  }
  column.push([vertex(q(334,291,-4),pine)])
  loft(column)

  strand([[282,560,4,0,pine],[282,547,35,1.1,ice],
    [297,519,50,1.1,shard],[329,491,46,1.2,sky],[344,463,8,0,ice]],4)
  strand([[301,611,10,0,sea],[309,593,35,1,shard],
    [323,568,31,1,sky],[328,542,1,0,blue]],4)
  // The long coat opens on a diagonal. Its two hanging points have
  // separate turned hems, wider at the front and narrower in back.
  function panel(rows){
    const section=[[-1,-4,lining],[-.98,5,down],[-.79,8,wool],[-.36,6,satin],
      [.02,12,down],[.48,10,satin],[.9,6,wool],[1,2,snow],
      [.98,-6,lining],[.34,-11,metal],[-.32,-10,lining],[-.89,-9,iron]]
    loft(rows.map(([x,y,z,w,t,k=0])=>w?section.map(([u,d,c])=>
      vertex(q(x+w*u,y+k*u,z+d+t*u+(z<-26?u*u*37:0)),c,.94-.17*u+.09*cos(5*u+y*.061))):
      [vertex(q(x,y,z),silver)]))
  }
  panel([[262,579,-36],[263,560,-36,46,-6,-15],[288,513,-44,86,3,-19],
    [303,431,-45,86,-1,-21],[313,350,-47,76,6,-6],
    [331,296,-34,44,4,-3],[330,259,-21]])
  panel([[245,616,-3],[236,589,-7,11,9,11],[227,536,-8,28,24,11],
    [232,475,0,43,38,-16],[267,405,27,58,42,-26],
    [294,346,27,52,30,-20],[303,306,12,37,25,12],[318,272,2]])
  panel([[351,598,-9],[356,568,-8,8,-7,-6],[367,532,-5,18,-21,-2],
    [376,461,7,22,-32,-13],[372,403,14,28,-34,-13],
    [366,357,14,24,-28,4],[350,303,4,30,-23,-5],[336,268,2]])

  panel([[212,458,1],[225,420,7,6,13,-9],[253,371,22,15,30,-13],
    [285,326,27,26,27,8],[312,307,32,25,20,13],[318,295,28]])
  // A high-waisted jacket with eight hematite frog clasps.
  lathe([[346,380,3,0,0,lining],[337,371,3,23,50,satin],
    [328,337,-1,58,49,wool],[325,303,0,54,46,satin,9],
    [332,280,0,44,39,wool,4],[334,257,0,41,38,satin],
    [332,229,0,56,47,down],[328,201,0,65,47,satin],
    [318,169,-7,66,37,wool],[314,149,-11,0,0,lining]],12)
  for(let i=0;i<8;i++){
    const x=356-i*.89,y=246+i*17.6,z=[42,37,38,42,47,49,49,54][i]
    strand([[x-16,y,z-13,0,ink],[x-12,y,z+3,3.8,iron],
      [x-8,y,z+5,2.2,silver],[x+7,y,z+5,2.5,ink],
      [x+11,y,z+2,4,metal],[x+14,y,z-18,0,ink]],4,up)
  }
  lathe([[349,241,36,0,0,blue],[348,229,39,24,16,flint],
    [347,208,37,41,28,ice],[341,185,32,36,21,sky],
    [337,159,28,0,0,blue]],10)

  // The pale edges of each five-petal bloom rise above the blue ice.
  function bloom(x,y,z,r,yellow=false,t=0){
    const at=(a,w,d)=>q(x+r*w*cos(a),y-r*w*sin(a),z+r*(d+t*w*cos(a)))
    loft([[vertex(at(0,0,-1.45),blue)],ring(15,(a,i)=>vertex(
      at(a+.21,i%3?1:.52,.035),yellow?lemon:rose)),
      ring(15,(a,i)=>vertex(at(a+.21,i%3?.78:.25,.21),yellow?cream:petal)),
      [vertex(at(0,0,.43),yellow?lemon:rose)]])
  }
  bloom(332,201,63,15,false,.31)
  bloom(370,198,60,13,false,-.63)
  bloom(358,221,60,11,true,-.21)

  // The cuffed arm on the right returns to the fur collar. Keep the
  // outside of the bend round, even where it sits behind the cape.
  strand([[366,177,1,0,pine],[373,198,5,19,flint],
    [384,245,4,14,ice],[401,290,1,0,blue]],7)
  strand([[402,293,3,0,flint],[397,276,7,16,ice],[401,251,13,20,ice],
    [417,218,22,13,sky],[423,196,26,9,flint],[425,181,28,0,ice]],8)
  bloom(404,274,22,10,true)
  bloom(411,246,33,12)
  strand([[418,213,24,0,ink],[420,214,24,12,silver],
    [422,210,25,13,iron],[424,193,26,13,metal],[425,190,26,12,ink],
    [425,187,26,0,iron]],7)
  strand([[425,202,26,0,blue],[424,188,30,10,flint],
    [413,170,36,11,ice],[405,159,37,9,sky],[391,154,38,0,flint]],7)
  for(let i=0;i<3;i++){
    const y=149+i*6,z=41+i*2
    strand([[415,169+i*2,29,0,blue],[408,y+5,z,4,ice],
      [396,y,z+4,3.5,sky],[384,y+7,z+4,3,ice],[375,y+11,z-1,0,blue]],4)
  }

  // The open hand holds the icicles just above its palm. A fine
  // wisp of frost threads the tapered bases together.
  strand([[296,172,-4,0,pine],[282,198,1,20,flint],[263,232,7,18,ice],
    [244,265,17,13,blue],[222,285,21,20,ice],[193,310,25,14,sky],
    [164,329,26,10,flint],[147,337,28,0,blue]],8)
  bloom(226,282,40,13)
  bloom(201,306,39,11,true)
  strand([[176,323,24,0,ink],[173,325,26,12,metal],[169,327,26,14,iron],
    [151,338,28,13,metal],[149,339,28,12,ink],[147,341,29,0,iron]],7)
  strand([[165,331,27,0,blue],[148,340,28,10,flint,11],
    [130,346,28,15,ice,12],[109,350,28,12,flint,9],[97,350,29,0,sky]],7)
  for(let i=0;i<3;i++){
    const x=78+i*12,y=343+i*6,z=19+i*9
    strand([[135,y-7,z-i*3,0,blue],[121,y-2,z-2,5,flint],
      [x+12,y-1,z,4,ice],[x+1,y-6,z,3,sky],[x-13,y-17,z-1,0,shard]],4)
  }
  strand([[151,343,30,0,pine],[137,334,39,6,ice],[117,331,40,5,sky],
    [104,327,38,3,flint],[91,322,39,0,shard]],5)
  strand([[138,342,32,0,sky],[129,326,30,1.3,shard],[111,314,30,1,ice],
    [90,311,31,1,sky],[86,312,31,0,ice]],4)
  for(let i=0;i<6;i++){
    const x=87+i*13.2,y=277-6*i-i*i,z=31-i*.17,r=3.4+.24*i
    lathe([[x,318,z,0,0,ice],[x,309,z,1,1,shard],
      [x,y+17,z,r,r,ice],[x,y+12,z,r,r,shard],[x,y,z,0,0,sky]],5)
    if(i>=3)strand([[x-14,311,30,0,ice],[x-7,309,30,1,sky],[x+1,309,z,0,ice]],4)
  }

  // A broad white mantle wraps around the neck, then billows over
  // the shoulder. The plump hem turns back against the lining.
  const mantle=[[vertex(q(313,225,-26),lining)]]
  for(const [x,y,w,d,k,h,c] of [[309,225,93,60,-12,60,lining],
    [308,219,101,69,-14,58,satin],[310,208,99,69,-12,51,down],
    [315,179,79,57,-9,21,wool],[315,148,51,46,-7,-1,snow],
    [314,138,38,33,-6,-3,satin]]){
    mantle.push(ring(18,(a,j)=>vertex(q(x+w*sin(a),y+k*sin(a)-h*cos(a)+3*cos(a*5),
      -11+d*cos(a)),c,.89-.19*sin(a)+.08*cos(a)+.13*cos(j*13.1))))
  }
  mantle.push([vertex(q(314,141,-5),lining)])
  loft(mantle)
  lathe([[312,176,0,0,0,pine],[314,154,0,18,21,flint],
    [315,119,0,13,14,ice],[312,94,-4,0,0,blue]],7)
  strand([[341,162,25,0,ink],[341,162,52,14,iron],
    [341,162,57,10,ink],[341,162,61,6,silver],[341,162,63,0,sky]],8,up)

  // Pull one end of the mantle around the near arm and pin it at
  // the throat with the same bright steel as the front fasteners.
  strand([[348,161,45,0,lining],[319,164,39,16,down,19],
    [288,169,34,22,wool,28],[259,183,23,19,down,30],
    [232,210,15,19,wool,27],[219,228,4,12,down,18],
    [218,248,-21,0,lining]],8)
  // The whole mane forms a second comb behind the jeweled mask.
  for(const [i,[x,y,z]] of [[177,136,-26],[152,216,-17],[178,276,-27],
    [185,235,-20],[212,304,-32],[229,363,-34],[242,334,-59],
    [269,296,-63],[301,289,-65],[349,237,-57]].entries()){
    const u=270+4.7*i,h=i*2+18
    strand([[u+26,h+17,-19,0,blue],[u+6,h,-23,10,ice],
      [u-12,h+12,-41,13,blue],[u*.64+x*.36,h+39,-53,14,ice],
      [u*.34+x*.66,y*.52,-51,13,blue],[x+5,y*.68,z-23,10,sky],
      [x-2,y*.84,z-8,5,ice],[x,y,z,0,shard]],5)
  }
  for(let i=0;i<3;i++){
    const x=231-13*i
    strand([[279,28+i,-12,0,flint],[267,31+i*6,-1,6,sky],
      [x,78+i*8,1,8,flint],[x-24,132+i*18,-6,6,ice],
      [x-25,212+i*32,-12,0,shard]],5)
  }
  lathe([[328,116,19,0,0,pine],[321,110,12,20,27,sky,-5,-.4],
    [308,96,6,41,41,flint,-6,-.3],[302,74,1,52,50,ice,-7],
    [298,48,-4,50,45,flint,-6,.21],[296,25,-8,39,37,sky,-6,.41],
    [296,12,-10,23,26,ice,-1,.67],[292,6,-8,0,0,sky]],13)
  bloom(282,39,39,15,false,.29)
  bloom(323,31,27,13,true,-.55)
  for(const s of [-1,1]){
    const left=s<0
    const at=(u,t,z)=>left?q(299+u,75-t+.12*u,52+z-.04*u):
      q(342+.52*u,65-t-.38*u,32+z-.67*u)
    loft([[vertex(at(0,0,-21),pine)],...[[24,10,-4,sky],
      [22,8,0,pine],[15,6,1,blue],[8,5,2,aqua]].map(([w,h,d,c])=>
      ring(8,a=>vertex(at(w*cos(a),h*sin(a),d),c))),
      [vertex(at(0,0,5),shard)]])
    strand([[left?283:338,91,14,0,blue],[left?266:349,91,8,9,ice,5],
      [left?250:356,left?86:70,5,6,sky,4],[left?232:363,left?79:49,-12,0,shard]],5)
  }
  strand([[311,104,33,0,pine],[324,101,43,1.2,blue],
    [335,100,36,1.1,flint],[341,102,24,0,flint]],4)
  strand([[298,36,15,0,blue],[315,50,40,4,flint],
    [326,73,47,3.4,ice],[331,85,48,4,shard],[331,88,37,0,sky]],5)
  strand([[269,41,-3,0,blue],[264,44,17,1.6,shard],
    [254,67,21,1.5,sky],[245,91,9,1.4,ice],[243,109,1,0,sky]],5)
  return finish(.53816,1,.30177)
}
