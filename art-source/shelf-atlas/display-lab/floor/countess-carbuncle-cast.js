// Countess Carbuncle, Gallery 694. Garnets grow from the skin and crown.
// The stone pinched in the raised hand casts three red sparks.
import {v,up,front,right,ring,sculpt} from './cast-loft.js'

const {sin,cos,PI,abs,sqrt,max}=Math
const pear=0xbcc49a,mint=0x98b59a,sage=0x6e907a,shade=0x394f46
const velvet=0x083034,fold=0x051820,deep=0x040d16,teal=0x0e5353
const bronze=0x855025,gold=0xe6ad52,silk=0xffdc88,cream=0xfff4ce
const wine=0x490424,ruby=0xb4053b,cherry=0xf50546,rose=0xff85a2
const kohl=0x14101f,liner=0x11353b,jade=0x498d7e

export function countessCarbuncleCast(){
  const {loft,sweep,vertex,finish}=sculpt()
  const light=({x,y,z})=>.63-.17*x+.36*y+.21*z
  const shine=({x,y,z})=>max(0,-.49*x+.54*y+.68*z)**18
  const skin=(p,n,c)=>vertex(p,c,light(n),.104*shine(n))
  const cloth=(p,n,c,i,j)=>vertex(p,c,light(n)*(j%2?.34:1.29),.032*shine(n))
  const gilt=(p,n,c,i,j)=>vertex(p,j%2?gold:silk,light(n),.42*shine(n))

  // Facets alternate dark and bright across each garnet. Keep a small
  // second table on the larger crystals for a hard white reflection.
  function jewel(base,n,h,r,large=false,shank=.51){
    n=n.clone().normalize()
    const u=(abs(n.x)>.91?up:right).clone().cross(n).normalize()
    const w=n.clone().cross(u)
    const at=(d,x=0,y=0)=>base.clone().addScaledVector(n,d*h)
      .addScaledVector(u,x*r).addScaledVector(w,y*r)
    const facets=large?7:5
    const rows=large?[[.04,.76],[.39,1],[.72,.88]]:[[0,.83],[.52,.97]]
    loft([[vertex(at(-shank),wine)],
      ...rows.map(([d,k],i)=>ring(facets,(a,j)=>{
        const b=a+.21*i+.21*sin(.042*base.x)
        const c=[wine,ruby,cherry,0x630422,ruby,0xf13967,wine][(j+i*3)%7]
        const facet=large&&j===0&&i===2
        return vertex(at(d+.12*sin(j*3.6),cos(b)*k,sin(b)*k),facet?rose:c,
          facet?1.24:j%3===0?.28:1,facet?.14:0)
      })),[vertex(at(1),large?0x820332:cherry)]])
  }

  // A broad, smooth face narrowing under the jaw. Trace the features
  // over its actual depths so the lids still wrap in three-quarter view.
  const skull=[[686,13,0,9,0,shade],[701,23,77,21,78,shade],
    [717,26,116,22,108,sage],[737,23,140,27,124,mint],[757,25,158,18,126,pear],
    [790,21,174,14,125,mint],[832,20,163,11,115,mint],
    [868,18,120,5,98,mint],[893,15,77,3,73,sage],[905,12,0,1,0,shade]]
  loft(skull.map(([y,x,r,z,d,c])=>r?ring(22,a=>{
    const n=v(sin(a),(y-792)/104,cos(a)).normalize()
    return skin(v(x+sin(a)*r,y,z+cos(a)*d),n,c)
  }):[vertex(v(x,y,z),c)]))
  const face=(x,y,d)=>{
    const k=skull.findIndex(row=>row[0]>=y),a=skull[k-1],b=skull[k]
    const at=i=>a[i]+(b[i]-a[i])*(y-a[0])/(b[0]-a[0])
    return v(x,y,d+at(3)+at(4)*sqrt(max(0,1-((x-at(1))/at(2))**2)))
  }

  for(const s of [-1,1]){
    // The slit and the golden iris share a cross-section with the lower
    // lid, dark liner and high arch of the jade eye shadow.
    const eye=(t,h,d)=>face(22+76*s+t*52,807+h+t*s*6+3*s,d)
    loft([-1,-.88,-.67,-.38,-.15,-.094,.038,.102,.151,.41,.71,.9,1].map(t=>{
      const k=sqrt(1-t*t)
      if(!k)return [vertex(eye(t,3,4),liner)]
      const iris=abs(t)<.11?kohl:abs(t)>.74?0xaa5c20:silk
      return [[-30,-16,sage],[-25,6,mint],[-21,10,pear],[-17,11,shade],[-14,12,iris===silk?gold:iris],
        [6,16,iris],[8,19,kohl],[11,23,liner],[18,25,jade],
        [28,22,0x63a48c],[37,16,shade],[44,12,mint],[43,-14,shade]].map(([h,d,c])=>
        vertex(eye(t,h*k,d*(.43+.57*k)),c,.95-.13*t,h===18&&t===-.38?.1:h===6&&t===-.15?.31:0)).reverse()
    }))
    const spark=eye(-.108,4,20)
    loft([[vertex(spark.clone().add(v(0,0,-9)),kohl)],
      ring(5,a=>vertex(spark.clone().add(v(4*cos(a),3*sin(a),1)),cream)),
      [vertex(spark.clone().add(v(0,0,3)),cream)]])
    sweep([[eye(.47*s,10,3),0,shade],[eye(.72*s,6,20),5,liner],
      [eye(1*s,5,13),4,kohl],[eye(1.28*s,16,5),0,liner]],4,front,skin)
  }
  // Two pores in the bridge and a thin, asymmetric smile.
  for(const [x,y] of [[25,833],[29,804]]){
    loft([[vertex(face(x,y,-22),shade)],
      ...[[11,2,mint],[8,6,sage],[6,5,kohl]].map(([r,d,c])=>ring(7,a=>
        vertex(face(x+r*cos(a),y+r*sin(a)*1.12,d),c))),
      [vertex(face(x,y,3),kohl)]])
  }
  loft(Array.from({length:13},(_,i)=>{
    const t=(i-6)/6,w=1-t*t,x=31+t*52,y=758+8*t*t+t*4+2*sin(t*5)
    if(!w)return [vertex(face(x,y,2),liner)]
    const bow=4*cos(t*8)
    return [[-13,-8,sage],[-10,3,liner],[-6,9,0x28545b],[-2,11,kohl],
      [3,10,liner],[11-bow,6,0x154146],[12,-6,sage]].map(([h,d,c])=>
      vertex(face(x,y+h*w,d),c,1,h===-6&&i===7?.16:0)).reverse()
  }))

  // Seven prisms fan out from the scalp. Smaller stones continue
  // down one cheek and onto the opposite temple.
  for(let i=-3;i<=3;i++){
    const a=i*.378
    jewel(v(18+144*sin(a),785+100*cos(a),9+14*cos(a)),v(sin(a),cos(a),.09),
      112-12*abs(i),37-4*abs(i),true)
  }
  jewel(face(135,770,-1),v(.57,-.11,.82),20,19,true)
  jewel(face(-135,774,-2),v(-.75,0,.62),14,10)
  jewel(face(-123,754,-2),v(-.63,-.25,.67),10,8)

  // The velvet skirt falls wider on the Countess's left. Alternate
  // the pinched and rounded parts of each row to suggest quilting.
  const skirt=[[79,-35,0,0],[91,-46,137,108],[126,-43,179,129],
    [166,-38,182,135],[203,-39,175,130],[246,-45,209,140],
    [304,-49,219,147],[355,-48,226,143],[419,-39,204,139],
    [454,-32,164,123],[482,-22,129,110],[517,-16,121,103],[563,3,0,0]]
  loft(skirt.map(([y,x,r,d],i)=>r?ring(24,(a,j)=>{
    const foldIn=(i+j)%2===0
    const k=foldIn?.938:1.017
    const n=v(sin(a),(y-335)/320,cos(a)).normalize()
    const twist=.054*cos(i*3.1)
    const p=v(x+sin(a+twist)*r*k,y+8*sin(3*a+.4*i),-12+d*k*cos(a+twist))
    return vertex(p,foldIn?deep:(j%3?velvet:teal),light(n),.034*shine(n))
  }):[vertex(v(x,y,-12),deep)]))

  // Hanging swags pool at the front, drawn up to a single point
  // under the garnets. Repeat the folds on the back of the gown.
  for(const s of [-1,1])for(let i=0;i<3;i++){
    const pleat=(x,y,z)=>v(x,y,s*z-11)
    sweep([[pleat(-197,368-18*i,33),0,fold],[pleat(-173,357-19*i,92),24,fold,19],
      [pleat(-124,316-24*i,129),19,velvet,31],[pleat(-29,266-39*i,141),19,velvet,34],
      [pleat(61,258-53*i,117),21,velvet,32],[pleat(111-i*9,316-68*i,61-i*4),19,fold,28],
      [pleat(106,371-79*i,12),0,deep]],6,front,cloth)
  }

  for(let i=0;i<5;i++){
    const a=-.64-i*.36
    const gather=(r,y)=>v(-39+r*sin(a)+.09*(y-120),y,-9+r*.74*cos(a))
    sweep([[gather(129,317),0,deep],[gather(189,260),25,fold,24],
      [gather(193,183),36,velvet,47],[gather(195,122+9*sin(i)),30,velvet,41],
      [gather(171,94+7*sin(i)),18,velvet,34],[gather(138,95),0,deep]],7,
      v(sin(a),0,cos(a)),cloth)
  }

  // The teardrop on the left hip has a narrow rolled gold binding.
  const cameo=(u,h,d)=>{
    const y=328+h,i=skirt.findIndex(row=>row[0]>=y)
    const lo=skirt[i-1],hi=skirt[i]
    const at=k=>lo[k]+(hi[k]-lo[k])*(y-lo[0])/(hi[0]-lo[0])
    const a=-.902+.006*u+.122*sin(.031*h)
    return v(at(1)+(at(2)+10+d)*sin(a),y,-12+(at(3)+17+d)*cos(a))
  }
  const outline=[[14,-95],[41,-67],[55,-14],[51,43],[28,96],[-6,129],
    [-42,73],[-57,18],[-55,-27],[-23,-71]]
  loft([[vertex(cameo(0,0,-53),shade)],
    ...[[1.18,-29,fold],[1.08,1,fold],[1,4,gold],[.94,7,silk],[.9,6,sage],[.73,11,mint]]
      .map(([k,d,c])=>outline.map(([x,y],j)=>vertex(cameo(x*k,y*k,d),c,.8+.21*cos(j*3.3)))),
    [vertex(cameo(0,0,32),pear)]])
  for(const [u,h,r] of [[0,-9,35],[-18,54,14],[10,71,12],[30,30,9],[-19,-51,11],[12,-65,10]]){
    jewel(cameo(u,h,r>25?20:10),v(-.68,0,.73),r*.93,r,r>25,3)
  }

  // The lower bodice and the raised, hammered gold neckline wrap the
  // shoulders in one scoop. The skin continues up behind the chin.
  loft([[524,0,0,shade],[567,141,93,sage],[602,181,125,mint],[641,169,116,mint],
    [673,133,96,sage],[699,86,74,sage],[739,87,76,shade],[752,0,0,shade]]
    .map(([y,r,d,c])=>r?ring(18,a=>skin(v(13+r*sin(a),y,11+d*cos(a)
      +(y===602||y===641?9*abs(sin(3*a))*max(0,cos(a)):0)),
      v(sin(a),(y-607)/117,cos(a)).normalize(),c)):[vertex(v(13,y,11),c)]))
  const neckline=a=>643-98*max(0,cos(a))**2
  loft([[vertex(v(-22,448,-12),fold)],
    ...[[0,126,111,456,deep],[0,164,137,486,velvet],[0,192,147,528,velvet],
      [1,195,146,-5,fold],[1,198,148,0,bronze],[1,201,148,5,gold],
      [1,192,140,30,silk],[1,187,136,34,gold],[1,152,98,29,bronze]]
      .map(([neck,w,d,h,c],i)=>ring(22,(a,j)=>{
        const y=h+(neck?neckline(a):0)
        const k=(i<4&&j%2)?.97:1
        const p=v(8+w*k*sin(a),y,2+d*k*cos(a))
        return vertex(p,(i===5||i===6)&&j%3===1?gold:c,.8-.17*sin(a)+.13*cos(a)+.33*cos(4.5*j+i))
      })),[vertex(v(10,565,11),deep)]])

  for(const s of [-1,1]){
    // Short gathered sleeves rise to gold-bound shoulder windows.
    const cuff=s<0?v(-293,616,44):v(284,511,32)
    const elbow=s<0?v(-251,579,16):v(231,508,9)
    const upper=v(145*s,614,24)
    sweep([[v(94*s,621,5),0,deep],[upper,62,velvet],[v(202*s,s<0?609:568,12),66,velvet],
      [elbow,63,fold],[cuff,0,deep]],11,front,cloth)

    const shoulder=(x,y,d)=>v(151*s+x,654+.76*y+.65*d,66-.65*y+.76*d)
    loft([[vertex(shoulder(0,0,-52),shade)],
      ...[[1,0,bronze],[.966,7,silk],[.88,9,sage]]
        .map(([k,d,c])=>ring(10,t=>vertex(shoulder(47*cos(t)*k,61*sin(t)*k,d),c))),
      [vertex(shoulder(0,0,26),mint)]])
    for(const [x,y,r] of [[-6,5,22],[21,-13,10],[7,-30,8]]){
      jewel(shoulder(x*s,y,18),v(.1*s,.57,.81),r,r,r>16)
    }

    // Open fluted cuffs and a thin cord of contrasting satin.
    const direction=s<0?v(-.11,.86,.53):v(-.29,.82,.52)
    direction.normalize()
    const u=right.clone().cross(direction).normalize(),w=direction.clone().cross(u)
    const rim=(d,r,a)=>cuff.clone().addScaledVector(direction,d)
      .addScaledVector(u,r*cos(a)).addScaledVector(w,r*sin(a))
    loft([[vertex(rim(-98,0,0),deep)],
      ...[[-67,54,fold],[-44,81,velvet],[-5,84,velvet],[13,71,fold],
        [16,64,gold],[20,59,silk],[14,50,bronze]].map(([d,r,c],i)=>
        ring(12,(a,j)=>{
          const n=u.clone().multiplyScalar(cos(a)).addScaledVector(w,sin(a))
          const p=rim(d,r*(i<4&&j%2?.91:1),a)
          return i<4?cloth(p,n,c,i,j):gilt(p,n,c,i,j)
        })),[vertex(rim(-33,0,0),deep)]])
  }

  for(const [x,y,z,r] of [[90,664,88,13],[109,652,98,9],[-8,591,130,13],[6,598,131,6]]){
    jewel(v(x,y,z),front,r*1.15,r)
  }

  // Ruby veins trace the exposed forearms to two different gestures.
  sweep([[v(-288,577,22),0,shade],[v(-299,626,52),53,sage],
    [v(-305,665,73),42,mint],[v(-303,716,89),31,sage],
    [v(-302,760,105),27,mint],[v(-294,784,107),0,sage]],10,front,skin)
  sweep([[v(294,481,18),0,shade],[v(279,531,48),51,sage],
    [v(270,567,65),39,mint],[v(261,603,88),25,sage],
    [v(255,633,104),26,mint],[v(268,648,109),0,sage]],10,front,skin)
  for(const [x,y,z,r] of [[-306,648,102,15],[-332,658,90,9],[-285,669,104,11],
    [-302,683,107,8],[273,549,96,16],[299,554,82,12],[259,564,99,9],[280,574,102,8]]){
    jewel(v(x,y,z),front,r*1.16,r)
  }
  const palm=(x,y,z,a)=>{
    loft([[vertex(v(x,y-44,z),sage)],
      ...[[-27,27,16],[-6,34,24],[18,31,19],[28,18,13]].map(([h,w,d])=>
        ring(8,b=>skin(v(x+w*sin(b)+a*h,y+h,z+d*cos(b)),
          v(sin(b),.02*h,cos(b)).normalize(),mint))),[vertex(v(x,y+36,z+3),sage)]])
  }
  palm(-296,777,111,.32)
  palm(252,633,107,-.31)
  function finger(points){
    sweep(points.map(([x,y,z,r],j)=>[v(x,y,z),r,j===4?jade:j===1?sage:mint]),5,front,skin)
  }
  finger([[-304,756,113,0],[-280,756,119,13],[-261,756,124,11],[-242,760,127,9],[-225,771,130,0]])
  finger([[-302,778,120,0],[-292,794,130,13],[-265,814,138,12],[-240,809,137,10],[-222,792,134,0]])
  finger([[-309,790,110,0],[-285,811,109,13],[-259,825,111,11],[-228,818,115,8],[-211,807,120,0]])
  finger([[-312,779,95,0],[-304,801,93,10],[-280,816,91,9],[-260,814,89,7],[-245,806,89,0]])
  finger([[256,615,108,0],[233,623,117,12],[210,642,118,10],[199,658,114,7],[194,665,113,0]])
  finger([[254,628,108,0],[231,650,105,12],[213,678,100,10],[198,692,99,8],[188,697,95,0]])
  finger([[261,625,101,0],[252,656,100,13],[244,688,100,12],[232,706,96,9],[223,717,96,0]])
  finger([[272,620,111,0],[279,645,113,10],[295,668,115,9],[307,682,110,7],[317,687,107,0]])
  jewel(v(267,646,127),front,15,16,true)

  // A thin gold chain and a dark, polished lens in its oval setting.
  const pendant=v(-43,445,151)
  for(const [s,path] of [[-1,[[-123,689,63],[-99,654,121],[-71,598,148],[-56,553,156]]],
    [1,[[54,553,137],[39,530,148],[14,500,151],[-14,482,151]]]]){
    sweep([...path.map(([x,y,z],i)=>[v(x,y,z),i?3:0,gold]),
      [v(-39+s*4,466,154),3,gold],[v(-42+s*2,451,150),0,bronze]],5,front,gilt)
  }
  const lens=(x,y,d)=>v(x+.22*y,y,d+.093*x).add(pendant)
  loft([[vertex(lens(0,0,-24),bronze)],
    ...[[1,-7,bronze],[1,4,gold],[.89,9,silk],[.78,7,bronze],[.72,5,fold]]
      .map(([k,d,c])=>ring(12,(a,j)=>vertex(lens(30*k*cos(a),36*k*sin(a),d),c,
        .83+.23*sin(a)+.19*cos(j*3.3),j===4&&k<.75?.54:0))),
    [vertex(lens(0,0,10),0x3c4851)]])

  const gem=v(-221,781,131)
  jewel(gem,front,20,24,true)
  for(const [x,y,z] of [[-75,702,125],[-105,681,129],[-135,666,119]]){
    const tip=v(x,y,z)
    const start=gem.clone().add(v(0,0,8+z*.04))
    const mix=t=>start.clone().lerp(tip,t)
    sweep([[start,0,ruby],[mix(.17),2.3,cherry],[mix(.87),1.9,rose],
      [tip,0,cherry]],3,front,(p,n,c)=>vertex(p,c))
    loft([[vertex(tip.clone().add(v(0,0,-4)),ruby)],
      ring(8,(a,i)=>vertex(tip.clone().add(v(cos(a),sin(a),0).multiplyScalar(i%2?4:14)),rose)),
      [vertex(tip.clone().add(v(0,0,4)),cream)]])
  }

  // Pointed satin shoes, stockings and two small block heels.
  for(const s of [-1,1]){
    const x=91*s,z=s<0?23:-39
    sweep([[v(x,44,z+13),0,sage],[v(x,61,z),34,mint],
      [v(x,93,z-10),39,sage],[v(x-7,162,z-11),0,shade]],8,front,skin)
    const shoe=(u,h,d)=>v(x+u+s*.13*d,h,z+d)
    loft([[vertex(shoe(0,24,-43),bronze)],
      ...[[-31,32,23,24],[-3,35,28,32],[37,26,22,29],[71,14,13,23],[92,9,9,14]]
        .map(([d,h,r,w],i)=>ring(7,(a,j)=>vertex(shoe(w*cos(a),h+r*sin(a),d),
          j>3?bronze:j===2?silk:gold,.75+.27*sin(a),j===2&&i===3?.52:0))),
      [vertex(shoe(0,0,111),gold)]])
    loft([[vertex(shoe(0,0,-18),bronze)],
      ...[[0,12],[26,18]].map(([h,r])=>ring(5,a=>vertex(shoe(r*sin(a),h,-18+r*cos(a)),gold))),
      [vertex(shoe(0,34,-17),bronze)]])
  }
  return finish(.72359,1,.32331)
}
