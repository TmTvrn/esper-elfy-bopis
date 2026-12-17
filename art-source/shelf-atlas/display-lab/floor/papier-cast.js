// Papier, Gallery 751. Two ribbed lanterns balance on the gold tassel.
// Light passes from the mouth to the last petal along a thin wick.
import {v,ring,up,front,sculpt} from './cast-loft.js'

const {sin,cos,max,PI}=Math
const black=0x211315,lacquer=0x391c18,coal=0x1a1319,ink=0x160d12
const brass=0xb4772d,gilt=0xffcc64,reed=0x995224,bronze=0x6b3518,tea=0xba6a32
const paper=0xffdd9b,ivory=0xffedbe,apricot=0xf7a553,tangerine=0xed7519
const cream=0xffdbad,umber=0x70381d,vermilion=0xd02613,seal=0xa8241d
const red=0x93202b,ruby=0xc72733,wine=0x671322,claret=0x510e1b,jade=0x869663
const flame=0xff6403,amber=0xffaa00,sun=0xffeb46,fire=0xff3500,white=0xffffd5

export function papierCast(){
  const {loft,vertex,sweep,finish}=sculpt()
  const q=(x,y,z)=>v(x+.34*(x-263)/(1+((x-263)/182)**2),630-y,z).applyAxisAngle(up,.161)
  const glow=(p,n,c,i,j)=>vertex(p,c,.8+.27*n.y-.27*n.x+.22*n.z+.1*sin(4*i+2*j),
    .17*max(0,.54*n.y-.5*n.x+.67*n.z)**11)
  const line=(rows,n=5,normal=front)=>sweep(rows.map(([x,y,z,r,c,w=r])=>[q(x,y,z),r,c,w]),n,normal,glow)

  // Rings deepen in colour at each cane hoop. The first and last
  // bands are the lip of the lacquer foot and the folded paper neck.
  const body=(y,r,a)=>q(266-.235*(y-350)+r*sin(a),y+r*(.198*sin(a)+.09*cos(a)),r*cos(a))
  const hoops=[[493,45,amber],[469,85,apricot],[437,107,tangerine],
    [398,121,tangerine],[355,126,apricot],[314,122,tangerine],[274,106,apricot],
    [236,77,tangerine],[209,38,tea]]
  const rib=(map,n,y,r,c,shade=1)=>ring(n,(a,i)=>vertex(map(y,r,a),c,
    shade*(.81+.24*cos(a)-.18*sin(a)+.09*sin(i*6.81+y*.41))))
  function cage(spec,map,n){
    const out=[[vertex(map(spec[0][0]+8,0,0),umber)]]
    for(const [i,[y,r,c]] of spec.entries()){
      if(i===0||i===spec.length-1)out.push(rib(map,n,y,r,c))
      else out.push(rib(map,n,y+4,r-1,c),rib(map,n,y+1,r+1,reed),rib(map,n,y-3,r,c))
    }
    out.push([vertex(map(spec.at(-1)[0]-10,0,0),tea)])
    loft(out)
  }
  cage(hoops,body,12)
  function cap(map,spec,n=10){
    loft(spec.map(([y,r,c])=>r?rib(map,n,y,r,c):[vertex(map(y,0,0),c)]))
  }
  cap(body,[[542,0,bronze],[532,15,brass],[527,18,gilt],[512,16,bronze],
    [508,45,ink],[504,48,lacquer],[490,48,black],[487,43,brass],[477,0,bronze]])

  // Overlapping repairs and a pale paper slip, tucked under the rope.
  for(const [a,y,c,w,h] of [[-.72,306,seal,.19,22],[-.73,411,seal,.18,21],[-.13,419,ivory,.135,35]]){
    const patch=(u,t,d)=>{
      const r=126-((y+t*h-353)/17)**2
      return body(y+t*h,r+d+(c===ivory?6:0),a+u*w-t*.048)
    }
    loft([[vertex(patch(0,0,-19),umber)],...[-7,5].map(d=>
      [[1,1],[1,-1],[0,-1],[-1,-1],[-1,1],[0,1]]
        .map(([u,t])=>vertex(patch(u,t,d),c,.86-.21*t+.16*u))),[vertex(patch(0,0,7),c)]])
    if(c===seal)for(const u of [-1,1])for(const t of [-.5,.5]){
      sweep([[patch(u-.31,t,-4),0,umber],[patch(u-.2,t,6),1.6,brass],
        [patch(u+.17,t,6),1.6,apricot],[patch(u+.26,t,-8),0,bronze]],3,up)
    }
  }

  // The waist knot has a pair of loops and two short tassels. The
  // alternating black and ochre strands wind right around the back.
  loft(ring(20,(a,i)=>ring(4,(t,j)=>vertex(body(371+9*sin(t),128+8*cos(t),a),
    (i+j)%2?black:i%3?brass:bronze,.86+.28*cos(a)-.27*sin(t)))),true)
  for(const s of [-1,1]){
    loft(ring(9,(t,i)=>ring(4,(a,j)=>{
      const x=303+s*24+(22+6*cos(a))*cos(t),y=393-(14+6*cos(a))*sin(t)+s*7*cos(t)
      return vertex(q(x,y,125-6*sin(a)-.33*(x-303)),(i+j)%2?bronze:black,1.3)
    })),true)
    const x=292+s*12
    line([[304+s,380,114,0,ink],[303+s*10,396,129,6,bronze],
      [x+6,421,126,5,black],[x,442,121,5,brass],[x,447,120,9,gilt],
      [x,453,118,7,bronze],[x-4,476,116,12,black],[x-4,479,115,0,reed]],4)
  }
  line([[301,373,116,0,ink],[303,383,128,9,brass],[303,397,131,10,bronze],
    [302,408,119,0,ink]])

  // A silk bib drapes over the shoulder. Its gilt flower follows the
  // curvature of the lantern, with the knot at the centre of the bloom.
  const bib=(a,t,d)=>q(295-20*t+(60+73*t+d)*sin(a),
    204+77*t+(9+7*t)*sin(a)+14*t*cos(a*2-1),11+(60+73*t+d)*cos(a))
  const silk=[[vertex(q(221,237,17),claret)]]
  for(let i=0;i<=8;i++){
    const a=-.55+i*.262
    silk.push([[.64,-14,claret],[0,-9,ink],[.05,0,wine],[.57,5,red],
      [.96,4,wine],[1,3,brass],[1,-11,claret]].map(([t,d,c])=>vertex(bib(a,t,d),c,.91+.23*cos(a))))
  }
  silk.push([vertex(q(368,258,-18),claret)])
  loft(silk)
  for(let i=0;i<7;i++){
    const a=i*2*PI/7
    const p=(f,d)=>bib(.45+.235*f*cos(a),.62+.31*f*sin(a),d)
    sweep([[p(.02,1),0,reed],[p(.35,6),2.7,gilt,4],[p(.77,5),2,brass,4.5],[p(1,0),0,gilt]],3)
  }
  for(const side of [-1,1]){
    const shoot=(a,t,d)=>bib(.45+a*side,t,d)
    sweep([[shoot(.15,.78,-3),0,reed],[shoot(.26,.77,5),2.4,gilt],
      [shoot(.34,.68,6),2,brass],[shoot(.51,.64,5),2.2,gilt],
      [shoot(.62,.78,4),2.4,brass],[shoot(.7,.77,-3),0,gilt]],4)
  }
  line([[255,208,27,0,black],[255,208,53,10,bronze],
    [254,207,62,12,jade],[253,207,72,8,jade],[251,205,76,0,ivory]],5,up)
  cap(body,[[230,0,black],[217,55,ink],[210,57,lacquer],[206,56,coal],[197,0,ink]])

  // A smaller lantern tips the other way. The painted rings sit on
  // the curve of the paper, framing two red stamps and the fire hole.
  const head=(x,y,z)=>q(292+x+.295*y,132+y-.295*x,9+z)
  const globe=(y,r,a)=>head(r*sin(a),y,r*cos(a))
  cage([[73,43,tea],[56,72,apricot],[30,94,paper],[0,102,cream],
    [-30,94,paper],[-55,76,cream],[-71,52,apricot]],globe,10)
  function sealRing(a,y,d,rows,n=8){
    const point=(x,h,z)=>head((d+z)*sin(a)+x*cos(a),y-h,(d+z)*cos(a)-x*sin(a))
    loft(rows.map(([w,z,c])=>w?ring(n,t=>vertex(point(w*cos(t),w*sin(t),z),c,
      .97+.22*sin(t)-.09*cos(t))):[vertex(point(0,0,z),c)]))
  }
  for(const a of [-.12,.83]){
    sealRing(a,-13,100,[[0,-34,umber],[28,-5,ink],[27,0,lacquer],
      [21,2,paper],[14,3,cream],[12,4,seal],[0,7,vermilion]])
  }
  sealRing(.35,-22,96,[[0,-8,umber],[7,4,coal],[0,6,black]],7)
  sealRing(.36,30,94,[[0,-26,black],[34,-6,ink],[33,6,lacquer],[31,10,coal],
    [27,9,ink],[25,8,fire],[18,8,amber],[0,9,white]],9)

  // Lacquer and braided red cords fall past the raised fan, sweeping
  // behind the belly. The ends split at different heights.
  cap(globe,[[-53,0,umber],[-64,65,black],[-69,67,lacquer],[-84,66,ink],
    [-87,61,lacquer],[-87,27,black],[-99,26,ink],[-101,27,brass],
    [-105,24,ink],[-106,0,coal]],8)
  line([[258,40,12,0,black],[246,28,21,13,claret],[220,20,17,15,red],
    [190,36,9,14,ruby],[171,84,-8,12,red],[158,164,-28,13,wine],
    [135,260,-45,16,red],[118,361,-46,17,wine],[103,420,-41,0,ruby]],7)
  line([[222,22,7,0,wine],[228,15,24,10,red],[238,14,23,12,ruby],
    [243,20,16,10,red],[242,31,4,0,claret]],5)
  for(let i=-1;i<=2;i++){
    const x=i*12
    line([[243+i*2,34,16,0,claret],[229+x*.3,19,9+x*.46,7,red],
      [193+x*.37,28,19+x,6,ruby],[171+x*.65,74,-1+x,6,wine],
      [147+x,179,-25+x,8,ruby],[127+x,280,-42+x,9,wine],
      [98+1.5*x,359,-47+x,8,red],[87+1.91*x,420-i*6,-38+x,6,ruby],
      [91+2*x,438-i*6,-36+x,0,wine]],3)
  }

  // The bell sleeves have paper folds on both sides. Four exposed
  // bamboo ribs carry each pleated fan. A flowering twig crosses them.
  function fan(s,x,y,z){
    const left=s<0
    line([[277+s*14,227,-4,0,tea],[289+60*s,219,5,17,umber],
      [287+74*s,left?229:240,12,15,jade],[270+96*s,left?246:262,19,21,apricot],
      [269+115*s,left?241:304,left?37:1,27,paper,36],
      [x-3*s,y+(left?-2:3),z+8,0,tea]],6)
    const at=(a,r,h)=>q(x+s*r*sin(a),y-r*cos(a),z+h+.17*r*cos(a)+s*.16*r*sin(a))
    const leaf=[[vertex(at(-.26,69,0),tea)]]
    for(let i=0;i<=16;i++){
      const a=-.21+i*.127,k=i%2?1:-1
      const span=left?136:116,heat=!left&&i>6&&i<14
      leaf.push([[42,-4,tea],[span,-7,heat?umber:paper],[span,5,heat?tea:cream],[42,4,paper]]
        .map(([r,h,c])=>vertex(at(a,r,h+k*r*.053),c,.85+k*.21)))
    }
    leaf.push([vertex(at(1.9,70,0),tea)])
    loft(left?leaf.reverse():leaf)
    for(let i=0;i<4;i++){
      const a=-.153+i*.61
      sweep([[at(a,-7,i),0,bronze],[at(a,5,i),5,brass],[at(a,42,i),4,reed],
        [at(a,49,i),0,brass]],3,front,glow)
    }
    line([[x,y,z-15,0,bronze],[x,y,z-6,12,brass],[x,y,z+6,10,gilt],[x,y,z+13,0,tea]],6,up)
    const branch=[]
    for(let i=0;i<7;i++){
      const a=.02+.24*i,r=left?85+22*cos(4*a):74+7*sin(6*a)
      branch.push([at(a,r,i===0||i===6?0:10),i===0||i===6?0:2,red])
      if(i&&i<6)sweep([[at(a,r,-7),0,wine],[at(a,r,9),8,seal],[at(a,r,15),0,ruby]],4,up)
    }
    sweep(branch,3,up)
  }
  fan(-1,141,218,68)
  fan(1,418,352,-39)

  // Flame petals ride a shallow arc that turns toward the viewer.
  const points=[[345,156,98,0],[367,156,112,5],[389,151,125,7],
    [417,159,137,10],[451,171,147,13],[494,184,155,17],[548,200,160,23]]
  line([[323,149,77,0,sun],...points.map(([x,y,z],i)=>[x,y,z,i===points.length-1?0:1.25,amber])],4)
  for(const [x,y,z,r] of points.slice(1)){
    const petal=(u,t,d)=>q(x+r*u,y-r*(t+.36*u),z+r*d)
    loft([[vertex(petal(-1.52,-.3,0),fire)],...[
      [-.85,-.18,.53],[-.24,.08,.81],[.59,.09,.73],[1.12,.38,.41]
    ].map(([u,h,w])=>ring(5,a=>vertex(petal(u,h+w*cos(a),.59*w*sin(a)),
      sin(a)>.9?sun:sin(a)>.3?amber:cos(a)>.25?fire:flame))),[vertex(petal(1.46,1.1,0),fire)]])
  }

  // The tassel fans out to give the little lamp a flat footprint.
  const tail=(y,r,a)=>q(208-.23*(y-530)+r*sin(a),y,r*cos(a))
  cap(tail,[[630,0,reed],[630,21,brass],[621,25,brass],[586,22,gilt],
    [551,12,brass],[529,10,bronze],[519,0,reed]],8)
  for(let i=0;i<8;i++){
    const a=i*2*PI/8,x=202+14*sin(a),z=13*cos(a)
    line([[202+i,525,0,0,reed],[x,536,z,5,gilt],
      [x+5*sin(a)-10,573,z+10*cos(a),8,brass],
      [x+21*sin(a)-20,607,z+21*cos(a),7,i%2?gilt:tea],
      [x+27*sin(a)-25,625+i%4,z+24*cos(a),0,brass]],4)
  }
  return finish(.73708,1,.43953)
}
