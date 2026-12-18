// Lode Bristle • Gallery 537. The stance is drawn from the front of the
// Relay Knights podium. Turn it back into the axes of the smaller carton.
import {v,up,ring,sculpt} from './cast-loft.js'

const {sin,cos,PI,max}=Math
const ox=0x70213a,red=0xc14132,rust=0x9e3229,clay=0xe66e54
const coal=0x201528,iron=0x332937,metal=0x574854,silver=0xa49b9d,steel=0x645862
const ivory=0xffebb8,navy=0x111029,blue=0x2648de,sky=0x629bff,ice=0xc2fcff

export function lodeBristleCast(){
  const {vertex,loft,sweep,finish}=sculpt()
  const axis=(x,y,z)=>v(x,y,z).applyAxisAngle(up,-.753)
  const point=(x,y,z)=>axis(x-320,632-y,z)
  const depth=axis(0,0,1)
  function stroke(path,n=7,dir=depth,gloss=.12){
    sweep(path.map(([x,y,z,r,c,w])=>[point(x,y,z),r,c,w]),n,dir,(p,N,c,i,j)=>{
      const light=.77+.33*N.y-.13*N.x+.19*N.z+.09*cos(i*2.48+j*3.66)
      const rim=max(0,N.y*.63-N.x*.67+N.z*.38)**9
      return vertex(p,c,light,gloss*rim)
    })
  }

  // The hips and shoulders pull in opposite directions. The near arm
  // reaches to the red pole. The far elbow rises above the blue one.
  stroke([[210,396,-85,0,ox],[204,372,-91,28,rust,39],[216,331,-86,31,ox,40],
    [222,279,-81,55,red,63],[227,238,-74,79,rust,79],[250,188,-69,92,red,84],
    [271,153,-56,74,rust,75],[273,127,-51,41,clay,46],[275,108,-41,0,red]],11)
  stroke([[248,205,-63,0,ox],[221,204,-21,43,rust],[189,209,2,39,red],
    [153,221,-6,27,rust],[108,257,-34,24,red],[55,282,-44,17,clay],
    [32,295,-44,19,red],[39,324,-41,24,clay],[56,361,-29,20,red],
    [69,405,-16,18,rust],[91,449,13,0,red]],8)
  stroke([[282,194,-94,0,ox],[313,179,-121,28,rust],[354,154,-115,27,red],
    [388,135,-113,20,clay],[411,116,-110,16,red],[442,139,-99,26,red],
    [484,162,-77,20,rust],[530,189,-34,21,clay],[557,218,12,0,red]],8)
  for(const line of [
    [[200,212,14],[170,215,32],[142,230,16],[117,251,-9]],
    [[105,265,-29],[60,293,-20],[51,318,-15],[61,362,-6]],
    [[207,211,2],[198,245,-2],[224,264,-15],[259,271,-29]],
    [[398,127,-102],[434,136,-71],[466,148,-62],[490,169,-70]]
  ])stroke(line.map((p,i)=>[...p,i===0||i===3?0:5,i===1?clay:red]),5)
  for(const [p,q] of [[[54,392,-28],[87,444,8]],[[490,167,-73],[552,201,-12]]]){
    const cuff=[[0,0,iron],[.11,33,coal],[.18,41,metal],[.25,43,iron],
      [.67,43,coal],[.75,41,metal],[.83,35,coal],[1,0,iron]]
    stroke(cuff.map(([t,r,c])=>[...p.map((x,i)=>x+(q[i]-x)*t),r,c]),10,depth,.31)
  }

  // Bent shins and splayed, metal-capped toes. Each sole has a flat
  // contact area on the shelf, shared by both moulded scales.
  stroke([[216,352,-92,0,ox],[194,378,-60,34,rust],[167,401,-34,27,red],
    [140,444,-19,23,rust],[153,493,-16,21,ox],[110,519,-33,16,red],
    [66,551,-41,20,rust],[67,589,-32,21,red],[73,613,-23,0,ox]])
  stroke([[196,359,-101,0,ox],[219,382,-127,26,ox],[265,404,-142,29,rust],
    [317,446,-118,24,red],[324,476,-124,19,rust],[295,502,-141,20,red],
    [279,531,-155,16,rust],[307,567,-157,16,red],[334,592,-128,0,ox]])
  for(const [x,y,z] of [[65,578,-34],[305,563,-146]]){
    for(const s of [-1,1]){
      const toe=x+(x<100?9:36)+s*28,d=z+(x<100?20:41)+s*15
      stroke([[x+s*3,y-22,z,0,ox],[x+s*8,y+6,z,18,rust],[toe,608,d-8,17,red],
        [toe,620,d,0,rust]],6)
      loft([[632,0,coal],[632,21,iron],[626,21,steel],[609,17,silver],[605,11,metal],[601,0,steel]]
        .map(([h,r,c])=>r?ring(7,a=>vertex(point(toe+sin(a)*r,h,d+1.12*r*cos(a)),
          c,.81+.55*cos(a+.49))):[vertex(point(toe,h,d),c)]))
    }
  }

  // Raised hardware. The chain links rotate about their long axis.
  function link(x,y,z,w,h,t,tilt,turn){
    loft(ring(10,a=>ring(5,b=>{
      const u=(w+t*cos(b))*cos(a),l=(h+t*cos(b))*sin(a)
      const u1=u*cos(turn)+t*sin(b)*sin(turn)
      return vertex(point(x+u1*cos(tilt)-l*sin(tilt),y-u1*sin(tilt)-l*cos(tilt),
        z+u*sin(turn)-t*sin(b)*cos(turn)),cos(b)>.36?silver:steel,.75+.43*sin(a-.53)+.25*cos(b))
    })),true)
  }
  link(267,286,-5,20,22,5,.03,.42)
  for(const band of [
    [[157,235,-91],[147,206,-40],[178,177,-6],[205,192,29],[253,271,2],[268,286,-9]],
    [[186,269,-88],[176,293,-61],[192,301,-28],[244,293,0],[268,284,-4]],
    [[194,307,-84],[185,325,-64],[211,325,-31],[242,313,-14],[268,286,-5]],
    [[261,289,-8],[288,270,-7],[325,219,-40],[317,194,-69]],
    [[265,282,-5],[292,301,-29],[281,305,-72]],
    [[155,209,-51],[179,190,-129],[236,215,-166],[294,240,-121],[308,227,-81]],
    [[171,280,-53],[184,288,-121],[227,292,-136],[269,294,-115],[281,300,-62]],
    [[182,318,-56],[189,311,-119],[227,315,-123],[256,315,-102],[261,307,-77]]
  ])stroke(band.map((p,i)=>[...p,!i||i===band.length-1?0:7,iron,11]),6,depth,.22)
  for(let i=0;i<4;i++)link(148-13*i,266+30*i,-73,10,21,4.6,-.405,i%2?.17:1.15)

  // A straight, sloping jaw under a visor. Each enamel tooth projects
  // through the dark recess, with its own rolled edge and dark sidewall.
  const box=[[1,.69],[.76,1],[-.76,1],[-1,.69],[-1,-.69],[-.76,-1],[.76,-1],[1,-.69]]
  function face(path,rows){
    loft(rows.map(([x,h,z,w,d,c],j)=>{
      const emit=([u,t])=>{
        const a=x+w*u,b=h+d*t
        const p=point(327+a,206+.327*a-b,z-.61*a-.0012*a*a)
        return vertex(p,c,.84-.26*u+.17*t+.105*cos(j*3.43))
      }
      return w?path.map(emit):[emit([0,0])]
    }))
  }
  face(box,[[-23,11,-73,0,0,ox],[-31,13,-2,80,61,rust],[-13,9,39,68,49,red],
    [-2,-2,75,54,39,ox],[0,-2,87,53,36,coal],[0,0,93,0,0,coal]])
  face([[-1,-.53],[.55,-.63],[1,-.4],[.29,.48],[-.44,.71],[-.79,.49]],[
    [-41,54,-117,0,0,ox],[-38,43,-34,80,51,rust],[-33,47,27,89,34,red],
    [-17,39,79,90,22,rust],[-9,34,113,97,12,red],[-8,38,119,92,8,clay],
    [-6,36,126,0,0,red]])
  face(box,[[-3,-31,40,0,0,ox],[-1,-34,84,59,10,rust],[-1,-31,100,61,8,clay],
    [2,-31,111,55,5,rust],[2,-35,116,0,0,red]])
  face(box,[[-51,0,45,0,0,ox],[-54,-3,86,9,35,rust],[-52,-1,103,6,32,red],[-52,-2,106,0,0,clay]])
  for(let i=0;i<5;i++){
    const x=-34+18*i
    face(box,[[x,-10,72,0,0,coal],[x,-11,90,8.9,14,iron],
      [x,-12,98,8.7,13,steel],[x,-12,101,7.1,11,silver],[x-2,-8,104,0,0,ivory]])
  }
  for(const x of [13,39]){
    face(ring(8,a=>[cos(a),sin(a)]),[[x,13,84,0,0,navy],[x,13,94,12,9,navy],
      [x,13,98,8,7,blue],[x,13,102,4,4,sky],[x,13,105,0,0,ice]])
  }

  // A horseshoe of curved quills follows the crown down to the neck.
  for(let i=0;i<16;i++){
    const t=i/15,a=t*1.63
    const x=321-140*sin(a),y=139+96*(1-cos(a))
    const z=-1-49*t, length=116+19*sin(i*4.51)
    const dx=-length*(sin(a)+.36),dy=-length*cos(a)
    for(let j=0;j<(i<11?2:1);j++){
      const u=x-24*j+4*cos(i*5.2),h=y+j*14,d=z+24*j
      const arc=(t,r,c)=>[u+dx*t*(.2+.8*t)+4*sin(PI*t),
        h+10+(dy-10)*t*(1.8-.8*t)-8*sin(PI*t),d-17*t*t,r,c]
      stroke([[u+15,h+24,d-24,0,ox],arc(0,13,iron),arc(.22,11,navy),
        arc(.43,8,coal),arc(.65,5,navy),arc(.84,2,blue),arc(1,0,sky)],4,depth,.24)
    }
  }

  // Squared magnets, one red and one blue. Each hand folds behind its
  // bar and hooks the thumb over the front edge of the steel.
  function magnet(p,q,c){
    const end=point(...q),start=point(...p)
    const dir=end.clone().sub(start).normalize()
    const u=dir.clone().cross(depth).normalize()
    const t=dir.clone().cross(u)
    loft([[0,0,iron],[.03,22,steel],[.08,24,silver],[.56,24,steel],[.71,24,silver],[.75,24,steel],
      [.755,24,c],[.99,24,c],[1,22,c],[1.001,0,c]].map(([r,w,tint])=>{
      const center=start.clone().lerp(end,r)
      return w?box.map(([a,b])=>vertex(center.clone().addScaledVector(u,w*a).addScaledVector(t,w*b),
        tint,.68+.66*u.y*a-.48*b)):[vertex(center,tint)]
    }))
  }
  magnet([102,505,0],[238,451,56],0xfb2149)
  magnet([584,229,34],[510,319,72],0x335efc)
  for(const [wrist,palm,fingers] of [
    [[71,422,-19],[102,474,-5],[
      [[100,445,10],[136,429,14],[174,430,28],[189,445,51]],
      [[100,454,19],[111,485,47],[141,512,64],[172,501,66]],
      [[88,466,8],[99,499,13],[132,534,30],[157,519,39]]]],
    [[518,181,-37],[553,220,2],[
      [[572,214,12],[599,230,43],[606,267,74],[582,297,90]],
      [[541,217,13],[514,229,45],[507,242,64],[513,268,83]],
      [[575,215,-1],[605,229,13],[615,254,36],[594,280,52]]]]
  ]){
    stroke([[...wrist,0,ox],[...wrist.map((x,i)=>x+(palm[i]-x)*.37),23,red],
      [...palm,31,rust],[palm[0]+5,palm[1]+26,palm[2],0,ox]])
    for(const [a,b,c,d] of fingers){
      const midpoint=c.map((x,i)=>(x+d[i])/2)
      stroke([[...palm.map((x,i)=>x*.48+a[i]*.22+wrist[i]*.3),0,ox],[...a,16,red],[...b,16,clay],[...c,15,red],
        [...midpoint,14,rust],[...d,0,ox]],6)
      stroke([[...c,0,coal],[...midpoint,15,metal],[...d,14,silver],
        [...d.map((x,i)=>x+(x-c[i])*.11),0,steel]],7,depth,.55)
    }
  }

  // Two sprays of filings curl away from their pole shoes. A blue glint
  // runs along the tips, leaving an open, irregular gap between the fans.
  for(let i=-6;i<=6;i++){
    const t=i/6,u=Math.abs(i%2)
    stroke([[223,455+t*11,58,0,navy],[241,449+t*15,60+u*8,4,coal],
      [282,440+t*31,80+u*17,4,navy],[317+23*t,433+t*51,102+u*22,3,iron],
      [344+36*t,420+t*72,108+u*20,3,navy],[367+50*t,398+t*85,113+u*26,2,blue],
      [382+56*t+9*sin(7*i),373+t*94+7*cos(2*i),104+u*27,0,sky]],4)
    stroke([[521,299+t*13,70,0,navy],[507,316+t*16,76+u*7,4,navy],
      [478+15*t,335+t*28,87+u*14,4,coal],[443-19*t,351+t*48,105+u*20,3,iron],
      [409-24*t,361+t*63,109+u*19,3,navy],[386-30*t,360+t*74,113+u*24,2,blue],
      [365-37*t+9*sin(8*i),347+t*82+10*cos(9*i),116+u*17,0,sky]],4)
  }
  return finish(.61751152,1,.78237251)
}
