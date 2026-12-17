// Pith, Gallery 760. A lime wedge pitches six seeds in a fan of
// droplets. The cut rind is repeated on the jacket and sandals.
import {v,front,up,ring,sculpt} from './cast-loft.js'

const {sin,cos,PI,max,abs}=Math
const rind=0x789c12,zest=0xbdb408,lime=0xc4d00c,lemon=0xefdf08,pulp=0xe7cb08
const juice=0xa4b406,fizz=0xfcff75,oil=0xe3e51d,glow=0xfff89b,shine=0xffffee
const core=0xffe7b3,pip=0xeac477,pith=0xfff2cd,seed=0xf8d293,meal=0xbe8936
const leaf=0x597511,forest=0x1e4009,shoot=0x9ab623,green=0x688a0a,olive=0x67733b
const moss=0x4b561e,pea=0x979346,sage=0xacb064,lawn=0xb8c169
const thread=0xd6a559,knot=0xb97737,butter=0xffdaa0,hide=0x7d3815,coffee=0x43200f
const jam=0xff9a29,copper=0xad510c,peel=0xd6790c,orange=0xda6d09,spice=0x894306

export function pithCast(){
  const {loft,vertex,sweep,finish}=sculpt()
  const q=(x,y,z)=>v(x,631-y,z).applyAxisAngle(up,.057)
  const gloss=n=>max(0,-.42*n.x+.66*n.y+.62*n.z)**9
  const wet=(p,n,c)=>vertex(p,c,.63+.33*n.y-.19*n.x+.22*n.z,.47*gloss(n))
  const dry=(p,n,c,i,j)=>vertex(p,c,.79+.18*n.z+.21*n.y-.24*n.x+.11*cos(i*9.14+j*7.83))
  const line=(rows,n=6,u=front,paint=wet)=>sweep(rows.map(([x,y,z,r,c,w=r])=>
    [q(x,y,z),r,c,w]),n,u,paint)
  function lathe(rows,n=10,paint=wet){
    loft(rows.map(([x,y,z,w,d,c,k=0,t=0],i)=>w?ring(n,(a,j)=>
      paint(q(x+w*sin(a),y+k*sin(a),z+d*cos(a)),v(sin(a),t,cos(a)).normalize(),c,i,j)):
      [vertex(q(x,y,z),c)]))
  }

  // Breeches gathered above each knee. The alternating ribs are
  // sewn to a narrow cuff, with separate loops and loose ends.
  for(const side of [-1,1]){
    const left=side<0,x=left?156:268,y=left?508:501,z=left?5:-29
    const hip=x+9*side,foot=x-(left?51:37),pad=left?6:-41
    const cloth=[[vertex(q(x,y+13,z),moss)]]
    for(const [i,[u,h,w,d,c]] of [[x,y,33,37,moss],[x,y-9,44,48,pea],
      [x+4,y-24,58,60,olive],[x+15,y-47,69,66,sage],
      [x+21,y-73,65,59,pea],[x+21,y-106,43,42,moss]].entries()){
      cloth.push(ring(18,(a,j)=>{
        const r=j%2?1:.88
        return vertex(q(u+w*r*sin(a),h+9*sin(a+.72*side),z+d*cos(a)*r),
          j%2?c:olive,.71+.15*cos(a)-.17*sin(a)+.17*sin(j*4.2+i*.8))
      }))
    }
    cloth.push([vertex(q(hip,y-128,z),olive)])
    loft(cloth)
    lathe([[x,y+8,z,0,0,moss],[x,y+6,z,36,36,pea,2],
      [x,y-1,z,42,42,moss,-2],[x+3,y-6,z,40,42,sage,-2],
      [x+5,y-12,z,32,32,olive,-3],[x,y-17,z,0,0,pea]],10,dry)
    lathe([[x+2,y,z,0,0,knot],[x+2,y-3,z,43,43,knot],
      [x+2,y-5,z,45,44,butter],[x+2,y-10,z,43,43,thread],
      [x+2,y-11,z,0,0,hide]],12,dry)
    const u=x+8,h=y-6,b=z+46
    for(const s of [-1,1]){
      line([[u+s,h-1,b-10,0,knot],[u+5*s,h-3,b,3,thread],
        [u+16*s,h-9,b-2,3.5,core],[u+25*s,h-6,b-4,3,butter],
        [u+22*s,h+3,b-3,3,thread],[u+9*s,h+5,b,3,butter],
        [u-s,h+2,b-3,0,knot]],5,front,dry)
      line([[u+s,h-5,b-5,0,knot],[u+3*s,h+1,b+2,3.7,core],
        [u+9*s,h+9,b+4,3,thread],[u+12*s,h+21,b+3,2.8,butter],
        [u+16*s,h+26,b+6,0,thread]],5,front,dry)
    }

    // Vary the thickness along each jelly shin, keeping the heel
    // inside the peel cup. Three translucent toes peek over the welt.
    line([[x+6,y-49,z,0,rind],[x,y-20,z,26,lime],
      [x-6,y+5,z,29,juice],[x-16,y+21,z,24,lemon],
      [x-24,y+35,z,31,lime],[foot+6,560,pad,23,juice],
      [foot,580,pad,24,oil],[foot+3,604,pad+2,22,lime],
      [foot+8,616,pad,0,juice]],9)
    for(let i=-1;i<=1;i++){
      const a=foot+17+i*18
      lathe([[a,620,pad+19,0,0,green],[a,608,pad+26,11,15,lime],
        [a,599,pad+27,12,14,lemon,-2,.4],[a-4,589,pad+16,11,12,lime],
        [a-15,580,pad+5,0,0,juice]],8)
    }
    const X=foot+7
    lathe([[X,631,pad,0,0,moss],[X,631,pad,32,27,green],
      [X,626,pad,43,37,leaf],[X,620,pad,46,40,rind],
      [X,608,pad,47,42,zest,1],[X,605,pad,46,42,core,1],
      [X,602,pad,40,38,pith,1],[X,607,pad,38,35,green],
      [X,611,pad,0,0,rind]],14)
    line([[X-39,610,pad+3,0,thread],[X-33,600,pad+23,5.5,butter],
      [X-21,589,pad+30,6,core],[X+5,583,pad+27,6,thread],
      [X+29,586,pad+21,6,butter],[X+39,596,pad+13,5,thread],
      [X+40,610,pad+6,0,knot]],7,front,dry)
    line([[X+4,582,pad+9,0,meal],[X+7,578,pad+23,8,pip,11],
      [X+12,583,pad+30,8,core,11],[X+19,594,pad+32,5,pip],
      [X+25,598,pad+27,0,meal]],7)
  }

  // Burnished peel jacket. The lower edge flares and drops at the
  // two front points. Bring the seam forward under the crossed cords.
  const vest=[[vertex(q(216,424,3),hide)]]
  for(const [i,[x,y,w,d,k,c]] of [[220,435,98,69,.96,hide],[220,441,113,78,1,core],
    [220,433,116,80,.95,jam],[221,407,104,76,.65,peel],[225,364,90,71,.31,copper],
    [223,330,84,66,.01,orange],[214,300,86,59,-.12,spice],
    [217,274,83,47,0,copper],[213,255,65,45,0,hide]].entries()){
    vest.push(ring(28,(a,j)=>{
      const flare=8*cos(6*a+.52)*k
      return vertex(q(x+(w+flare)*sin(a),y+(17*k-21)*sin(a)+k*(9*cos(3*a-1)+flare)+(i>=5?(i-5)*7*max(0,cos(a+.44)):0),
        (d+flare)*cos(a)),c,.75+.23*cos(a)-.22*sin(a)+.19*sin(i*8.2+4*j))
    }))
  }
  vest.push([vertex(q(220,246,4),spice)])
  loft(vest)
  line([[184,448,61,0,spice],[191,426,85,3,jam,5],[207,378,73,3,copper,5],
    [224,346,67,3,jam,5],[248,318,61,4,peel],
    [258,278,39,0,spice]],6,front,dry)

  // A pair of little lined eyelets for each row of lacing. The two
  // ends run diagonally in opposite directions through the holes.
  const rows=[[276,290,43],[282,319,53],[287,347,59],
    [290,376,59],[292,405,61],[293,432,67]]
  const eyelet=(i,s)=>{
    const [x,y,z]=rows[i]
    return [x+17*s,y+6*s,z-11*s]
  }
  for(let i=0;i<rows.length;i++)for(const s of [-1,1]){
    const [x,y,z]=eyelet(i,s)
    const grommet=(w,d,c)=>ring(8,a=>
      vertex(q(x+w*cos(a),y-w*sin(a),z+d-w*.67*cos(a)),c,.91+.29*sin(a)))
    loft([[vertex(q(x,y,z-23),spice)],grommet(9,-1,hide),
      grommet(8,4,jam),grommet(6,6,core),grommet(5,6,coffee),
      [vertex(q(x,y,z+2),hide)]])
    if(i===rows.length-1)continue
    const [u,h,d]=eyelet(i+1,-s),k=s>0?16:11
    line([[x,y,z-2,0,thread],[x,y,z+7,3.7,core],
      [(x+u)*.5,(h+y)*.5,(z+d)*.5+k,3.7,butter],
      [u,h,d+7,3.7,thread],[u,h,d-3,0,knot]],5,front,dry)
  }

  // The green rind wraps all the way around the back of the wedge.
  // Follow the straight cut edge with an arc. Smaller rings on the
  // front change from peel to white pith to the juicy pulp.
  const cut=(x,h,z)=>q(212+1.033*x-.279*h,248-.305*x-.911*h,z)
  const rindRows=[
    [-115,42,38,61,green],[-106,81,78,43,rind],[-85,116,125,11,green],
    [-62,139,158,-8,rind],[-46,154,179,-15,lime],[-28,166,191,-13,zest],
    [-12,170,190,-8,rind],[7,172,186,-4,zest],[21,171,180,-2,lime],
    [32,166,173,-1,zest],[38,164,171,0,core],[41,151,159,3,pith],
    [38,146,153,7,meal],[39,140,148,9,juice],[45,117,121,19,pulp],
    [51,77,79,36,lemon],[59,36,39,54,pulp]]
  const wedge=[[vertex(cut(0,77,-118),leaf)]]
  for(const [i,[z,w,h,b,c]] of rindRows.entries()){
    const row=[]
    for(let j=0;j<46;j++){
      const a=j*PI/34,x=j<=34?cos(a):(j-40)/6,t=j<=34?sin(a):0
      const bump=sin(i*3.7+j*2.84)*cos(i*1.43-j*1.27)
      const k=i<10?bump:0
      const p=cut(x*(w+3.1*k),b+(h+3.4*k)*t,z+2.4*k)
      row.push(vertex(p,c,.78+.12*t+.2*cos(j*.57+i*.19)-.13*x+.36*bump,
        .1*max(0,t-x*.25)**4))
      // A few raised oil pockets break the rough edge of the peel.
      if(i>2&&i<10&&j<34&&(j+i)%4===0){
        const n=p.clone().sub(cut(0,62,-5)).normalize()
        const U=n.clone().cross(front).normalize(),V=n.clone().cross(U)
        const at=(a,d,h)=>p.clone().addScaledVector(n,h)
          .addScaledVector(U,d*cos(a)).addScaledVector(V,d*sin(a))
        const r=2.8+.8*sin(j*6.14+i)
        loft([[vertex(at(0,0,-7),green)],
          ring(5,a=>vertex(at(a,r,.55),j%2?zest:rind)),
          [vertex(at(0,0,.77*r),j%3?lemon:oil)]])
      }
    }
    wedge.push(row)
  }
  wedge.push([vertex(cut(0,69,60),lemon)])
  loft(wedge)

  // Fan the little juice sacs around a star of pith. Each sac
  // narrows where it meets the core and swells against the rind.
  for(let i=0;i<18;i++){
    const a=(i+.6)*PI/18.2,x=132*cos(a),h=11+140*sin(a)
    const fruit=(t,z)=>cut(x*t,58+(h-58)*t,z)
    sweep([[fruit(.08,45),0,rind],[fruit(.32,55),11,lemon,8],
      [fruit(.61,55),15,pulp,14],[fruit(.83,51),16,juice,15],
      [fruit(.94,48),13,oil,12],[fruit(1.01,40),0,pith]],7,front,wet)
  }
  function flesh(x,h,z,w,d,r){
    loft([[vertex(cut(x,h,z-r),rind)],...[
      [-.71,.72,juice],[0,1,lemon],[.66,.8,lime],[.88,.5,oil]
    ].map(([t,k,c],i)=>ring(8,a=>vertex(cut(x+w*k*cos(a),h+d*k*sin(a),z+r*t),
      c,.74+.23*sin(a)-.16*cos(a)+.16*sin(i*4.1+x),.15*max(0,sin(a)-.48*cos(a))**6))),
      [vertex(cut(x,h,z+r),lemon)]])
  }
  for(const s of [-1,1]){
    flesh(91*s,28,52,34,22,20)
    flesh(116*s,14,47,24,18,17)
    flesh(90*s,7,48,28,17,21)
    flesh(61*s,7,52,26,22,22)
    flesh(37*s,4,54,26,20,21)
    flesh(19*s,3,58,26,20,19)
    const eye=(u,t,z)=>cut(60*s+u,47+t,79+z-u*s*.13)
    const iris=[[vertex(eye(0,12,-27),forest)]]
    for(const [z,k,c] of [[-17,.92,rind],[-6,1,green],[3,.96,leaf],
      [9,.81,forest],[13,.59,green],[16,.38,shoot]]){
      iris.push(ring(14,a=>{
        const u=38*cos(a)*k,h=sin(a)*(sin(a)<0?13:24)*k
        return vertex(eye(u,11+h,z),c,.85+.31*sin(a)-.22*cos(a),
          .11*max(0,sin(a)-.38*cos(a))**8)
      }))
    }
    iris.push([vertex(eye(0,11,17),green)])
    loft(iris)
    sweep([[eye(-15*s,11,9),0,meal],[eye(-8*s,15,16),6,seed,7],
      [eye(s,14,19),6,pith,7],[eye(14*s,8,17),4,pip,4],
      [eye(19*s,7,13),0,butter]],7,front,wet)
    sweep([[eye(-23,19,4),0,rind],[eye(-18,23,11),3.5,shine],
      [eye(-10,24,12),3,glow],[eye(-5,25,7),0,rind]],5,front,wet)
    sweep([[eye(-44,1,-17),0,juice],[eye(-34,5,-2),7,lime],
      [eye(-14,2,10),5,zest],[eye(12,2,10),5,lime],
      [eye(32,3,1),7,lemon],[eye(44,4,-16),0,rind]],7,front,wet)
  }
  sweep([[cut(-46,10,54),0,spice],[cut(-33,13,77),2.6,hide,3],
    [cut(-11,13,81),4.4,coffee,5],[cut(15,13,80),3.6,coffee,4],
    [cut(32,16,75),2,hide],[cut(45,20,63),0,spice]],6,front,wet)
  sweep([[cut(7,25,71),0,meal],[cut(8,19,83),7,core,9],
    [cut(8,9,84),6,butter,8],[cut(10,6,79),0,thread]],7,front,wet)
  const centre=[[vertex(cut(0,62,46),pulp)]]
  for(const [z,w,c] of [[68,1.04,seed],[78,.95,pith],[83,.35,core]]){
    centre.push(ring(16,(a,i)=>{
      const r=i%2?8:i===4?34:24
      return vertex(cut(w*r*cos(a),62+w*r*sin(a),z),c,.89+.18*sin(a))
    }))
  }
  centre.push([vertex(cut(0,62,89),glow)])
  loft(centre)
  lathe([[212,325,3,0,0,leaf],[216,311,15,44,42,rind],
    [215,283,21,62,55,lime],[207,255,16,65,53,juice],[210,240,-9,0,0,leaf]],11)

  // A cut stalk carries a folded leaf, with a pale vein running
  // all the way from the petiole to its pointed tip.
  line([[264,125,-11,0,moss],[280,87,-18,19,forest],
    [289,67,-20,11,leaf],[301,29,-22,10,forest],
    [305,20,-21,11,shoot],[307,17,-21,7,pith],[307,15,-21,0,leaf]],9)
  line([[293,51,-22,0,forest],[311,43,-18,5,leaf],
    [325,44,-12,4,rind],[343,51,-10,0,forest]],6)
  const blade=[[vertex(q(318,46,-12),forest)]]
  const veins=[[vertex(q(321,44,-11),green)]]
  for(const [x,y,z,h,k] of [[330,43,-12,6,2],[346,42,-9,17,4],[369,45,-6,30,7],
    [392,51,-3,37,9],[413,65,0,31,10],[432,85,3,23,8],
    [442,101,6,13,5],[448,114,8,5,2]]){
    blade.push([[-1,0,leaf],[-.73,.57,forest],[-.41,.89,leaf],[0,1.28,shoot],
      [.36,.89,green],[.68,.42,forest],[1,-.07,green],
      [.51,-.52,forest],[0,-.76,moss],[-.71,-.43,leaf]]
      .map(([t,r,c],i)=>vertex(q(x,y+h*t,z+k*r),c,.85-.2*t+.11*sin(x*2.1+i))))
    veins.push(ring(4,a=>vertex(q(x,y-1.6*cos(a),z+k*1.27+1.6*sin(a)),
      sin(a)>0?lawn:leaf)))
  }
  blade.push([vertex(q(453,127,8),forest)])
  veins.push([vertex(q(451,121,8),green)])
  loft(blade)
  loft(veins)

  for(const [u,y,z] of [[347,42,-7],[368,45,3],[393,51,9],[414,65,10]]){
    for(const s of [-1,1]){
      const w=u<350?12:u<400?24:17
      line([[u-8,y+s,z-9,0,leaf],[u,y,z+1,1.2,lawn],
        [u+10,y+s*w*.6+2,z,1,shoot],[u+17,y+s*w+6,z-6,0,leaf]],4)
    }
  }
  // A folded lip follows the scoop of the neck, picking up the pale
  // cut edge of the rind. Two tucked cords start the diagonal seam.
  line([[150,276,4,0,hide],[154,288,35,6,spice],
    [163,304,59,7,peel],[183,315,70,6,jam],
    [211,315,69,6,copper],[240,302,63,7,jam],
    [257,274,52,6,peel],[276,266,28,0,hide]],6,front,dry)
  line([[165,301,35,0,thread],[184,310,72,2,core],
    [208,310,74,2,thread],[237,298,69,2,butter],
    [258,267,40,0,hide]],5,front,dry)
  // Rolled shoulders. One hand turns in to the mouth as the other
  // flings the juice. Leave the individual knuckles plump and round.
  line([[177,272,-4,0,hide],[161,297,9,37,spice],
    [151,318,20,39,peel],[149,323,23,36,jam],
    [147,327,25,33,core],[147,334,30,0,spice]],10,front,dry)
  line([[157,300,11,0,leaf],[150,318,29,27,juice],
    [137,345,44,24,lemon],[132,368,60,20,zest],[137,381,71,0,leaf]],9)
  line([[123,377,42,0,leaf],[133,371,64,21,juice],
    [142,355,78,24,pulp],[147,338,85,21,lime],
    [154,315,99,18,lemon],[161,306,103,0,juice]],9)
  for(let i=0;i<3;i++){
    const x=139+12*i,z=87+10*i,y=283-6*i
    line([[147,345,z-19,0,juice],[x,323,z,11,rind],
      [x-3,303,z+3,14,lemon],[x+2,y+5,z+7,13,lime],
      [x+12,y,z+12,11,oil],[x+18,y+4,z+15,8,fizz],
      [x+21,y+11,z+10,0,juice]],7)
  }
  line([[159,323,81,0,green],[166,314,88,12,juice],
    [181,307,89,10,lime],[190,298,90,9,fizz],[190,293,88,0,oil]],7)
  line([[255,299,5,0,hide],[269,294,12,43,peel],
    [286,288,21,43,jam],[295,285,26,42,hide],
    [301,283,29,40,peel],[307,281,32,36,core],
    [317,278,37,0,copper]],11,front,dry)
  line([[279,294,17,0,green],[299,290,34,28,oil],
    [315,288,42,32,pulp],[333,278,49,28,lemon],
    [357,270,62,27,lime],[373,264,71,23,juice],
    [384,262,78,19,oil],[389,260,79,0,lime]],10)
  line([[343,275,57,0,rind],[361,268,69,21,pulp],
    [373,251,73,17,lime],[388,235,77,16,lemon],
    [402,225,79,17,oil],[412,227,78,13,juice],[422,229,75,0,lemon]],9)
  line([[352,270,58,0,rind],[378,261,70,20,lemon],
    [397,258,74,15,juice],[411,256,73,17,lemon],
    [425,259,74,15,lime],[435,263,72,9,oil],[439,267,68,0,juice]],9)
  line([[347,261,53,0,leaf],[363,270,67,22,lemon],
    [371,287,78,14,lime],[377,304,85,17,lemon],
    [379,314,90,14,oil],[380,322,89,10,juice],[382,324,86,0,pulp]],9)
  for(const [x,y,z,r] of [[309,288,58,14],[325,288,68,13],[338,273,71,11],
    [358,282,79,13],[376,263,87,12],[373,251,83,9],[400,256,82,11],
    [135,358,90,11],[148,350,97,12],[156,334,102,11],
    [121,545,24,13],[133,534,29,14],[232,549,-19,13],[243,533,-11,14]]){
    lathe([[x,y+r,z,0,0,juice],[x,y+r*.52,z,r*.83,r*.81,lime],
      [x,y,z,r,r,lemon],[x,y-.64*r,z,r*.8,r*.81,oil,0,.51],
      [x,y-r,z,0,0,fizz]],7)
  }

  // Pale glints along the wet knuckles and the top of each shin.
  for(const [x,y,z] of [[396,219,89],[417,251,88],[378,306,105],[325,276,77],
    [157,275,103],[134,355,99],[132,529,40],[234,540,-12]]){
    line([[x-7,y+6,z-12,0,lime],[x-4,y,z,2.3,glow],
      [x+2,y-2,z+2,3,shine],[x+9,y-1,z-11,0,oil]],5)
  }
  // Each seed rides inside a different droplet. Draw the glass all
  // the way back to the fingers in a continuous taper.
  function splash(base,tip,r){
    const a=q(...base),b=q(...tip)
    const axis=b.clone().sub(a).normalize()
    const V=axis.clone().cross(front).normalize(),U=V.clone().cross(axis)
    const at=(x,u,t)=>b.clone().addScaledVector(axis,x*r)
      .addScaledVector(U,u*r).addScaledVector(V,t*r)
    const drop=[[vertex(a,juice)]]
    for(const [i,[x,w,c]] of [[-2.22,.07,pith],[-1.65,.23,shoot],
      [-.76,.61,green],[-.38,.85,juice],[.28,.96,lime],
      [.73,.79,oil],[1.04,.46,fizz]].entries()){
      drop.push(ring(10,(t,j)=>{
        const n=U.clone().multiplyScalar(cos(t)).addScaledVector(V,sin(t))
        return vertex(at(x,w*cos(t),w*sin(t)),j===3||j===7?fizz:c,
          .81+.14*n.z-.24*n.x+.19*n.y+.13*sin(i*1.76+j),.32*gloss(n))
      }))
    }
    drop.push([vertex(at(1.23,0,0),glow)])
    loft(drop)
    const pipRows=[[vertex(at(-.62,.33,0),meal)]]
    for(const [x,u,w,c] of [[-.35,.8,.12,seed],[.07,.93,.3,core],
      [.5,.88,.31,pip],[.74,.78,.22,seed]]){
      pipRows.push(ring(7,t=>vertex(at(x,u+.12*cos(t),w*sin(t)),c,
        .88+.25*cos(t)+.18*sin(t))))
    }
    pipRows.push([vertex(at(.92,.34,0),meal)])
    loft(pipRows)
    sweep([[at(-.62,.24,-.47),0,green],[at(-.38,.58,-.75),r*.07,glow],
      [at(.12,.74,-.72),r*.086,shine],[at(.65,.56,-.64),r*.049,glow],
      [at(.86,.12,-.4),0,oil]],5,front,wet)
  }
  splash([393,230,78],[483,188,94],14)
  splash([388,253,75],[509,227,81],16)
  splash([421,263,76],[522,280,68],19)
  splash([386,267,74],[496,345,89],27)
  splash([368,272,79],[443,413,108],34)
  splash([379,302,86],[390,424,92],20)
  return finish(.67977,1,.34901)
}
