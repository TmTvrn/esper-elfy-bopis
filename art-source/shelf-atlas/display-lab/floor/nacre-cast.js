// Nacre, Gallery 734. The scallop, fins and dress have a common opal
// sheen. Glints are painted directly into the shell and pearl vertices.
import {v,front,ring,sculpt} from './cast-loft.js'

const {PI,sin,cos}=Math
const porcelain=0xffeed9,blush=0xf4b8c7,lilac=0xb8a4ca,pink=0xe89ec2
const mint=0x9ed5ce,foam=0xcdfff3,opal=0xdbc8e2,iris=0x7e659f,pearl=0xfffafa
const leather=0x534057,shade=0x33263e,plum=0x746177,ink=0x261f37
const silver=0xc5acc1,copper=0xbe8261,bronze=0x815354,silk=0xffdfaf
const light=v(-.52,.71,.47),glint=v(-.33,.48,.81)
const point=(x,y,z)=>v(x,630-y,z)

export function nacreCast(){
  const {vertex,sweep,loft,finish}=sculpt()
  function paint(p,n,c){
    const gloss=Math.max(0,n.dot(glint))**19
    const edge=Math.max(0,-n.dot(glint))**8
    return vertex(p,c,.75+.37*n.dot(light)+.12*n.z,.21*gloss+.09*edge)
  }
  const run=(n,...rows)=>sweep(rows.map(([x,y,z,...r])=>[point(x,y,z),...r]),n,front,paint)

  // The foot webs and the crest each have a continuous skin. One column
  // crosses the back from root to lip, curls over and returns on the face.
  function web(ribs,depth,standing=false){
    const stations=[]
    for(let i=0;i<=(ribs.length-1)*4;i++){
      const j=Math.min(Math.floor(i/4),ribs.length-2),f=i/4-j
      const [x,y,z,u,v,w]=ribs[j].map((a,k)=>a+(ribs[j+1][k]-a)*f)
      const crown=sin(f*PI)
      const base=point(x,y,z),edge=point(u,v,w)
      const from=(t,h)=>{
        const p=base.clone().lerp(edge,t*(1+crown*.072))
        if(standing&&p.y<0)p.y=0
        p.z+=depth*(h+6*crown*(.4+.6*t))
        return p
      }
      const band=(t,h,c)=>vertex(from(t,h),c,.36+.46*crown+.06*cos(i),
        f===.25?.1+(h>0&&t>.46&&t<.8?.21:0):0)
      const row=[band(0,-2,iris),band(.26,-4,lilac),band(.57,-5,mint),band(.86,-4,blush),
        band(1,-2,silk),band(1,1,porcelain),band(.92,2,blush),band(.75,3,pink),
        band(.64+.025*sin(i),4,opal),band(.53,4,mint),band(.39,4,lilac),band(.22,4,blush),
        band(.09,3,porcelain),band(0,2,iris)]
      if(!i)stations.push([vertex(from(.43,0),silk)])
      stations.push(row)
      if(i===(ribs.length-1)*4)stations.push([vertex(from(.48,0),silk)])
    }
    loft(stations)
  }
  web([[213,134,22,168,136,7],[217,122,23,156,116,3],[222,109,25,149,87,-5],
    [229,96,27,162,55,-12],[238,87,27,185,29,-16],[248,81,28,215,14,-21],
    [259,77,26,247,10,-25],[270,75,23,274,18,-29],[279,76,18,294,31,-30],
    [287,79,13,309,48,-29],[294,83,10,314,56,-27],[299,90,6,316,68,-26]],1)
  web([[246,532,14,306,602,27],[243,534,19,291,626,43],[238,534,23,253,630,55],
    [233,533,23,220,629,51],[229,532,21,213,594,38],[225,529,18,213,578,19]],.86,true)
  web([[194,434,-77,155,483,-81],[193,432,-81,133,481,-100],[193,428,-85,131,456,-116],
    [194,424,-91,134,430,-122],[194,420,-94,151,414,-119],
    [195,415,-92,169,404,-105],[196,412,-87,182,407,-91]],.89)

  // Crown seam, inclined mask, and raised lip around a pair of glass eyes.
  const face=(x,y,z)=>point(261+.945*x-.328*y,110-.328*x-.945*y,23+z-.22*x)
  loft([[-31,7,0,0,bronze],[-26,5,25,25,blush],[-16,3,41,36,porcelain],
    [-8,1,47,40,blush],[1,0,46,41,porcelain],[11,0,43,39,opal],[19,0,39,34,porcelain],
    [27,-1,31,27,blush],[32,-1,19,17,lilac],[35,-2,0,0,iris]].map(([y,x,w,d,c])=>
    w?ring(16,a=>paint(face(x+w*sin(a),y,d*cos(a)),v(sin(a),y/31,cos(a)).normalize(),c)):
      [vertex(face(x,y,0),c)]))
  run(7,[211,134,25,0,bronze],[217,121,30,3,copper],[223,108,35,3,silk],
    [230,96,38,3,copper],[239,87,39,3,silk],[248,81,37,3,bronze],
    [259,77,31,3,silk],[270,75,28,3,copper],[279,76,25,3,silk],
    [288,79,20,3,bronze],[295,83,17,3,copper],[300,91,13,0,bronze])
  for(const [x,y,z] of [[217,121,31],[223,108,36],[230,96,39],[239,87,40],[248,81,38],
    [259,77,32],[270,75,29],[279,76,26],[288,79,21],[295,83,18]])
    runGlint(point(x,y,z),3.4)
  for(const [x,y,z,width,slope] of [[-20,-1,37,12,.44],[31,1,31,10,-.48]]){
    const eye=(u,h,d)=>face(x+u,y+h,z+d+slope*u)
    loft([[-12,0,ink],[-6,1.5,blush],[1,1.29,porcelain],[4,1.07,bronze],
      [5,.91,ink],[4,.75,shade],[7,.7,iris],[10,.54,opal],[11,0,porcelain]]
      .map(([d,r,c])=>r?ring(12,(a,j)=>{
        const u=cos(a)*width*r,h=sin(a)*width*r*.89-u*.12
        const color=d===7?(j===4?pearl:j>6?blush:iris):c
        return vertex(eye(u,h,d),color,.86+.24*sin(a),d===10&&j===4?.92:0)
      }):[vertex(eye(0,0,d),c)]))
    runGlint(eye(-2.7,3.8,10.6),1.95)
    runGlint(eye(2,-4.3,10),.78)
  }
  function runGlint(p,r){
    loft([[vertex(p.clone().add(v(0,0,-r)),porcelain)],
      ring(6,t=>vertex(p.clone().add(v(r*cos(t),r*sin(t),0)),pearl)),
      [vertex(p.clone().add(v(0,0,r)),0xffffff)]])
  }
  const line=(r,c,...path)=>sweep(path.map(([x,y,z],i)=>[face(x,y,z),i&&i<path.length-1?r:0,c]),5,front,paint)
  line(1.3,shade,[-6,-16,34],[0,-16,37],[8,-18,35],[15,-15,35],
    [20,-16,32],[25,-14,30],[29,-15,29],[32,-13,26],[34,-12,22])
  line(1.4,porcelain,[-3,31,12],[4,24,32],[9,13,39],[12,1,41],[13,-7,36])
  line(1.35,copper,[12,30,11],[15,24,28],[17,13,36],[17,4,39],[18,-5,35])
  line(1.45,porcelain,[-31,14,23],[-25,15,32],[-12,13,39],[-2,9,40],[6,0,41],[7,-2,38])
  line(1.45,porcelain,[24,19,23],[28,15,30],[33,12,27],[39,8,19],[40,4,13])

  // Neck, fitted leather tunic and two high cuffs. The forward hem falls to
  // a long point between the rows of pearlescent scales.
  run(10,[255,120,19,0,blush],[261,135,15,19,lilac,17],[264,147,12,14,blush,14],
    [266,156,8,17,porcelain,21],[271,167,5,17,blush,22],[274,189,9,0,porcelain])
  loft([[408,291,0,0,shade],[376,291,36,27,leather],[331,288,52,39,leather],
    [305,285,55,42,plum],[282,287,47,39,shade],[244,284,32,29,leather],
    [221,280,29,26,leather],[202,279,32,30,plum],[178,272,43,27,leather],
    [164,267,35,27,plum],[157,265,0,0,shade]].map(([y,x,w,d,c],i)=>w?
      ring(16,a=>{
        const hem=Math.max(0,cos(a))**6
        const p=point(x+w*sin(a),y+(i===1?44*hem:i===2?18*hem:0)-sin(a)*5,d*cos(a))
        const edge=Math.abs(sin(a)-.38)<.04&&cos(a)>0
        return paint(p,v(sin(a),i>7?.36:-.14,cos(a)),edge?shade:c)
      }):[vertex(point(x,y,0),c)]))
  run(6,[229,173,7,0,shade],[245,163,16,5,leather],[257,160,24,5,plum],
    [273,168,29,4,leather],[287,181,29,4,plum],[295,197,25,3,leather],[293,204,21,0,ink])
  run(6,[308,187,1,0,shade],[298,169,9,4,leather],[287,160,14,5,plum],
    [290,169,22,3,leather],[294,182,25,3,plum],[295,193,22,0,shade])

  run(10,[284,361,0,0,plum],[283,397,5,24,shade],[258,460,-3,16,leather],
    [245,476,-3,15,plum],[239,509,10,11,leather],[236,532,16,11,plum],[235,540,20,0,shade])
  run(10,[289,359,-10,0,shade],[278,411,-30,24,shade],[251,432,-52,22,plum],
    [216,425,-74,13,leather],[191,422,-88,11,shade],[185,421,-92,0,ink])
  run(10,[239,521,14,0,leather],[238,523,14,13,shade],[237,530,16,13,plum],
    [236,534,17,12,shade],[236,537,17,0,leather])
  run(10,[202,424,-81,0,leather],[200,423,-82,13,shade],[194,422,-86,12,plum],
    [189,421,-89,12,shade],[188,420,-91,0,ink])

  // Fine fingers cradle a continuous strand. Each bead has a cool upper
  // highlight and a warm reflection under its equator.
  const strand=a=>point(427+81*cos(a),120+61*sin(a),50+45*sin(a)+16*cos(a))
  loft(ring(48,a=>ring(5,t=>{
    const outward=v(cos(a),-sin(a),0)
    const dir=strand(a+.01).sub(strand(a-.01)).normalize()
    const u=dir.clone().cross(outward).normalize(),w=u.clone().cross(dir)
    return vertex(strand(a).addScaledVector(w,1.15*cos(t)).addScaledVector(u,1.15*sin(t)),
      cos(t)>.1?porcelain:opal)
  })),true)
  function bead(p,r,n){
    loft([[-1,0,blush],[-.86,.51,silk],[-.54,.84,blush],[-.12,.99,lilac],
      [.32,.95,opal],[.66,.75,foam],[.9,.44,porcelain],[1,0,pearl]].map(([y,t,c])=>t?
      ring(n,a=>{
        const normal=v(t*sin(a),y,t*cos(a))
        const gleam=Math.max(0,normal.dot(glint))**20
        return vertex(p.clone().addScaledVector(normal,r),c,.61+.34*normal.dot(light),gleam)
      }):[vertex(p.clone().add(v(0,r*y,0)),c)]))
  }
  for(const [a,r] of [[-151,2.7],[-131,3.5],[-112,4.4],[-89,6.8],[-60,9],[-34,11],[0,14],[34,18],[99,29]]){
    const center=strand(a*PI/180)
    bead(center,r,r<7?6:r<16?8:12)
    if(r>=6)runGlint(center.clone().addScaledVector(glint,r),r*.21)
  }

  // Broad layered scales point along the moving arms and part around the
  // central apron. Each bends away from its root before turning at the tip.
  function scale(x,y,z,u,h,w,r,bow){
    const root=point(x,y,z),tip=point(u,h,w)
    const side=v(h-y,u-x,0).normalize()
    const profile=[[0,0,iris],[.17,.63,lilac],[.4,1,porcelain],[.6,.88,mint],
      [.77,.64,pink],[.9,.38,opal],[1,0,porcelain]]
    sweep(profile.map(([f,k,c])=>{
      const p=root.clone().lerp(tip,f).addScaledVector(side,bow*4*f*(1-f))
      p.z+=r*.42*sin(f*PI)
      return [p,k*r*.4,c,k*r]
    }),6,front,(p,n,c,i,j)=>vertex(p,j===2?blush:c,.63+.26*n.dot(light)+.17*n.z,
      j===0?(i===4?.32:.09):0))
  }
  run(8,[258,178,4,0,iris],[233,182,17,17,blush],[201,198,26,14,lilac],
    [171,218,31,11,blush],[158,225,34,10,opal],[149,227,36,0,iris])
  run(8,[154,218,35,0,blush],[162,231,38,11,lilac],[179,250,44,12,blush],
    [199,269,50,9,opal],[223,283,60,7,porcelain],[231,287,62,0,blush])
  scale(191,205,33,146,229,46,10,4)
  scale(212,195,36,162,208,49,11,5)
  scale(229,181,31,186,192,49,12,7)
  scale(245,169,25,208,177,44,10,4)
  scale(252,170,28,221,196,43,12,4)
  scale(256,177,29,239,202,43,9,5)
  scale(263,181,16,251,213,35,9,2)
  scale(173,231,42,169,261,50,9,-5)
  scale(185,244,49,189,272,56,9,-4)
  scale(200,257,55,207,284,60,8,-4)
  scale(214,270,61,221,292,68,7,-3)

  run(8,[283,174,-5,0,blush],[296,179,-9,13,lilac],[312,198,-14,12,opal],
    [330,220,-9,11,blush],[336,229,-7,0,lilac])
  run(8,[333,232,-9,0,iris],[333,216,-7,11,blush],[334,185,3,10,lilac],
    [340,152,19,8,opal],[344,128,33,6,blush],[346,120,36,0,porcelain])
  scale(314,193,-4,335,231,-1,10,-4)
  scale(305,184,1,327,212,-1,9,-3)
  scale(291,165,3,318,189,5,9,-3)
  scale(336,182,10,330,232,3,10,-3)
  scale(339,165,16,346,210,13,10,2)
  scale(341,143,23,334,192,23,10,1)
  scale(343,129,32,330,164,30,7,-2)

  // Continue the overlapping scales around the backs of the shoulders.
  scale(247,172,1,213,174,-11,13,4)
  scale(228,182,7,186,192,1,13,5)
  scale(203,196,14,163,216,11,12,3)
  scale(174,231,32,180,267,25,10,-5)
  scale(194,259,39,211,286,32,10,-4)
  scale(301,176,-11,324,205,-30,10,-3)
  scale(332,179,-4,329,221,-27,9,3)
  scale(341,150,17,345,194,-9,9,3)
  scale(263,298,-26,235,350,-39,16,3)
  scale(289,311,-32,276,378,-46,24,-5)
  scale(304,299,-26,329,358,-39,18,-3)

  // Tapered fingers with lacquer-blue tips.
  run(8,[339,138,28,0,blush],[343,126,35,8,opal],[354,119,38,9,porcelain,11],
    [366,119,40,8,blush],[377,121,39,0,porcelain])
  run(8,[215,283,60,0,iris],[224,281,64,8,blush],[234,275,67,9,porcelain,10],
    [243,268,70,8,blush],[248,264,69,0,opal])
  for(const [a,b,c,d,e] of [
    [[351,118,34],[367,108,33],[380,96,29],[391,91,25],[399,90,23]],
    [[359,119,36],[379,109,41],[401,99,43],[418,96,44],[433,99,42]],
    [[362,121,40],[383,117,45],[404,114,48],[420,119,49],[435,128,48]],
    [[357,121,43],[376,122,48],[397,126,53],[410,133,54],[420,143,53]],
    [[230,273,66],[239,263,65],[248,254,61],[260,254,57],[271,259,51]],
    [[234,274,69],[247,268,66],[257,267,63],[268,271,61],[277,278,59]],
    [[231,280,67],[245,277,70],[253,279,68],[263,286,66],[269,294,60]]
  ])run(6,[...a,0,blush],[...b,5.6,porcelain],[...c,4.1,opal],[...d,3.2,lilac],
    ...[.15,.52].map(f=>[...d.map((x,i)=>x+f*(e[i]-x)),3.1-f,ink]),[...e,0,iris])

  for(const blade of [
    [284,389,14,235,474,29,17,5],[275,377,22,231,450,34,19,0],
    [269,354,24,228,424,40,21,1],[260,329,24,211,397,44,22,3],
    [264,310,28,209,359,41,15,3],[261,297,27,218,332,43,13,3],
    [301,377,-15,278,457,-13,15,7],[317,366,-14,304,442,3,15,3],
    [322,340,-9,326,420,6,13,5],[324,320,-6,340,396,8,12,5],
    [274,314,-26,240,402,-48,19,4],[299,325,-25,306,431,-42,17,-6]
  ])scale(...blade)

  // The belt rises over the far hip. The collector's knife slides through a
  // keeper alongside the buckle, clear of the hand resting on the waist.
  loft([[296,0,0,shade],[295,57,45,bronze],[291,57,46,plum],[281,55,46,leather],
    [278,54,44,silver],[276,0,0,shade]].map(([y,w,d,c])=>w?
      ring(16,a=>paint(point(285+w*sin(a),y-5*sin(a),d*cos(a)),v(sin(a),0,cos(a)),c)):
      [vertex(point(285,y,0),c)]))
  for(const [x,y,z] of [[284,287,47],[329,280,26],[242,290,30]]){
    run(6,[x,y-14,z-8,0,bronze],[x,y-10,z,4,silver,5],[x,y+8,z,4,bronze,5],
      [x,y+13,z-5,0,silver])
  }
  for(const dy of [-8,8])run(5,[294,286+dy,44,0,bronze],[299,286+dy,47,2.4,silk],
    [315,284+dy,40,2.4,silver],[319,284+dy,36,0,copper])
  for(const [x,y,z] of [[300,286,47],[315,284,40]])
    run(5,[x,y-11,z-3,0,copper],[x,y-8,z,2.4,silk],[x+1,y+8,z,2.4,silver],
      [x+1,y+11,z-3,0,bronze])
  run(8,[284,277,42,0,leather],[284,285,48,5,plum],[285,305,52,6,bronze],
    [285,311,54,7,silver,10],[283,330,56,6,lilac,9],[277,346,58,4,foam,7],
    [269,355,59,3,opal,4],[259,362,59,0,porcelain])
  run(6,[269,308,51,0,bronze],[276,309,54,8,silver,4],[292,309,54,8,silk,4],
    [298,306,49,0,bronze])

  // A narrow opening and its crossed cord run from collar to waist.
  const eyelets=[[207,276,28,255,19],[219,281,28,260,21],[231,284,30,262,23],
    [243,285,31,264,24],[255,286,35,266,29],[267,287,40,268,34],[277,287,44,268,38]]
  for(const [i,[y,x,z,u,w]] of eyelets.entries()){
    for(const [a,d] of [[x,z],[u,w]]){
      run(6,[a,y,d-8,0,leather],[a,y,d,3.5,silver],[a,y,d+2,2.1,bronze],[a,y,d+3,0,ink])
    }
    if(!i)continue
    const [b,h,k,s,t]=eyelets[i-1]
    for(const [x1,y1,z1,x2,y2,z2] of [[x,y,z,s,b,t],[u,y,w,h,b,k]])
      run(4,[x1+(x1-x2)*.083,y1+.72,z1+.4,0,shade],[x1,y1,z1+2,1.25,silk],[(x1+x2)/2,(y1+y2)/2,(z1+z2)/2+6,1.15,copper],
        [x2,y2,z2+2,1.25,silver],[x2+(x2-x1)*.083,y2-.72,z2+.5,0,ink])
  }

  // A mesh pouch of dark stones hangs from the belt. Two opposing spirals
  // close over the same contour so the crossing cords wrap around the back.
  run(7,[328,276,20,0,bronze],[329,283,28,4,silver],[331,291,35,4,copper],
    [332,298,40,4,silk],[333,305,42,0,bronze])
  const pouch=[[289,330,33,0],[300,332,39,6],[315,336,45,11],[331,338,50,19],
    [344,339,51,22],[355,338,52,17],[363,337,51,9],[365,337,50,0]]
  loft([...pouch].reverse().map(([y,x,z,r])=>r?
    ring(10,a=>paint(point(x+r*sin(a),y,z+r*cos(a)),v(sin(a),0,cos(a)),y>330?shade:leather)):
    [vertex(point(x,y,z),shade)]))
  for(const dir of [-1,1])for(let i=0;i<5;i++){
    sweep(pouch.map(([y,x,z,r],j)=>{
      const t=2*PI*i/5+dir*(.1+j*.63)
      return [point(x+(r+1)*sin(t),y,z+(r+1)*cos(t)),r?1.65:0,j%2?silver:silk]
    }),4,front,paint)
  }
  return finish(.56959746,1,.37171545)
}
