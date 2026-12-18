// Brittle, Gallery 747. A spun-sugar dancer plucks five caramel
// strings. One of the strings has started to drip onto the pleats.
import {v,front,up,ring,sculpt} from './cast-loft.js'

const {sin,cos,max,abs,PI}=Math
const toffee=0x9e4006,sugar=0xe38805,honey=0xf8aa20,gold=0xffce39,
  light=0xffe7a2,crust=0x813008,burn=0x611b07,coffee=0x310e09,
  linen=0xf3d9b2,silk=0xfff3dc,fold=0xae7e62,biscuit=0xd9ae80,
  brass=0xb67724,tin=0x74421b,red=0xac1832,ruby=0x751027,
  wine=0x4c0f20,pink=0xfa9282,cream=0xfff6d7

export function brittleCast(){
  const {vertex,loft,sweep,finish}=sculpt()
  const q=(x,y,z)=>v(x,631-y,z).applyAxisAngle(up,.139)
  function paint(p,n,c,i,j){
    const shine=max(0,-.42*n.x+.54*n.y+.74*n.z)**14
    const glaze=c===toffee||c===sugar||c===honey||c===crust
    const color=glaze&&abs(n.z)<.36?c===crust?sugar:gold:c
    return vertex(p,color,.8+.17*n.z-.19*n.x+.21*n.y+.21*sin(j*2.92+i*3.4),
      (glaze?.62:.17)*shine)
  }
  const line=(rows,n=7)=>sweep(rows.map(([x,y,z,r,c,w=r])=>
    [q(x,y,z),r,c,w]),n,front,paint)
  function ruff(x,y,z,w,h,s,n=18){
    const rows=[[vertex(q(x+s*h*.4,y+h,z),fold)]]
    for(const [i,[k,r,c]] of [[.83,1,linen],[.71,1.04,silk],[-.31,.52,biscuit],[-.74,.46,linen]].entries()){
      rows.push(ring(n,(a,j)=>{
        const u=sin(a),f=cos(a),knot=j%2?.83:1
        return vertex(q(x+knot*r*w*u+s*k*h,y+k*h-s*u*w*r+2*cos(a*4),
          z+knot*r*w*f),j%2?fold:c,(j%2?.76:.9)+.17*f-.11*u+.1*cos(i*3.22+j))
      }))
    }
    rows.push([vertex(q(x-s*h,y-h,z),biscuit)])
    loft(h<0?rows.reverse():rows)
  }

  // The two brass tips anchor a pair of narrow sugar legs. Cream
  // ribbons twist from the knees down opposite sides of the calves.
  for(const s of [-1,1]){
    const left=s<0,x=left?171:336,z=left?-48:47
    const k=left?263:309,h=left?410:455
    const X=y=>x+(k-x)*(631-y)/(631-h)
    const Z=y=>z*(y-350)/281
    const at=(y,r,c)=>[X(y),y,Z(y),r,c]
    const tip=[[vertex(q(x,631,z),tin)]]
    for(const [y,r,c] of [[631,3.4,tin],[605,10,brass],[603,12,light],[598,9,brass]]){
      tip.push(ring(7,(a,j)=>vertex(q(X(y)+r*sin(a),y,Z(y)+r*cos(a)),
        j%3?c:tin,.85+.27*cos(a))))
    }
    tip.push([vertex(q(X(593),593,Z(593)),tin)])
    loft(tip)
    line([at(612,0,crust),at(599,9,sugar),at(582,12,toffee),at(562,9,sugar),
      at(540,8,crust),at((h+520)/2,13,sugar),at(h+18,10,toffee),at(h,14,honey),
      [k-5,h-15,Z(h)-3,12,toffee],[left?288:292,353,z*.29,17,sugar],
      [305+s,322,0,0,crust]],7)
    const t=left?542:567
    ruff(X(t),t,Z(t),18,13,left?.39:-.14,10)
    ruff(X(h+17),h+17,Z(h+17),21,16,left?.41:-.22,10)
    for(const y of [t-8,h+29]){
      line([at(y-9,0,fold),at(y-4,15,ruby),at(y-1,16,pink),
        at(y+4,15,red),at(y+10,0,wine)],8)
    }
    const wraps=[[vertex(q(X(h+82),h+82,Z(h+82)),fold)]]
    for(const [i,[d,r,k,c]] of [[71,16,12,linen],[64,18,12,silk],
      [47,19,7,biscuit],[36,17,4,linen],[29,15,1,fold]].entries()){
      wraps.push(ring(9,(a,j)=>{
        const y=h+d+k*s*sin(a)
        const w=r+2*cos(4*a+.91*i)
        return vertex(q(X(y)+w*sin(a),y,Z(y)+w*cos(a)),
          j%3===i%3?biscuit:c,.87+.17*cos(a)+.25*sin(4*a+.91*i))
      }))
    }
    wraps.push([vertex(q(X(h+19),h+19,Z(h+19)),biscuit)])
    loft(wraps)
  }

  // A full fluted skirt with a tilted hem and a crimson knot on the
  // hip. The narrow return below the hem keeps the folds visible inside.
  const dress=[[vertex(q(300,365,1),fold)]]
  for(const [i,[x,y,w,d,h,c]] of [[307,366,83,73,29,fold],[311,367,101,87,34,biscuit],
    [313,365,107,93,35,linen],[315,356,106,91,34,silk],
    [324,327,79,66,22,linen],[337,300,39,37,11,biscuit],[342,282,27,28,7,fold]].entries()){
    dress.push(ring(32,(a,j)=>{
      const t=sin(a),f=cos(a),pleat=j%2?.88:1
      const u=5*sin(a*5+i*.19)
      return vertex(q(x+w*t*pleat,y+h*t+h*.42*f+u,d*f*pleat),
        j%2?i<3?fold:biscuit:c,(j%2?.67:.93)+.18*f-.1*t+.13*sin(j*1.63+i))
    }))
  }
  dress.push([vertex(q(341,273,0),ruby)])
  loft(dress)
  const sash=[[vertex(q(340,311,0),wine)]]
  for(const [i,[x,y,r,h,c]] of [[338,303,39,10,ruby],[339,299,40,11,red],
    [340,296,37,9,wine],[342,286,34,4,ruby],[343,280,33,0,red],
    [343,274,35,4,wine],[344,264,36,8,ruby],[344,260,37,9,pink]].entries()){
    sash.push(ring(12,(a,j)=>paint(q(x+r*sin(a),y+h*sin(a)+4*sin(3*a+.55*i),
      r*cos(a)),v(sin(a),0,cos(a)),c,i,j)))
  }
  sash.push([vertex(q(344,245,1),red)])
  loft(sash)
  line([[348,279,7,0,wine],[368,297,14,10,red],[379,318,26,15,ruby,11],
    [389,350,42,11,red,18],[390,379,54,0,wine]],6)
  line([[363,292,6,0,wine],[371,304,12,11,ruby],[394,325,16,9,red,21],
    [412,341,18,6,pink,16],[415,349,22,0,wine]],6)
  line([[349,232,0,0,toffee],[344,249,0,28,sugar],
    [344,275,0,26,toffee],[337,302,1,0,wine]],9)
  line([[314,180,-14,0,crust],[322,194,-4,11,honey],
    [336,214,0,14,toffee],[342,242,0,0,sugar]],8)
  ruff(343,237,0,52,36,-.09,24)
  ruff(332,204,-1,39,-16,-.34,22)
  // Candy-striped tie at the chin.
  line([[305,211,-2,0,wine],[319,214,19,3,red],[337,212,24,3,silk],
    [354,204,16,3,ruby],[363,198,-3,0,pink]],5)
  for(const s of [-1,1]){
    line([[337+s,212,11,0,wine],[339+6*s,212,25,3,red],
      [345+18*s,207,29,3,silk],[347+25*s,213,31,3,red],
      [344+16*s,219,35,3,ruby],[341+4*s,213,29,0,silk]],5)
    line([[339+s,208,21,0,wine],[341+3*s,215,28,3,silk],
      [346+7*s,234,37,3,red],[354+9*s,251,46,2.2,pink],
      [355+12*s,269,48,0,ruby]],5)
  }

  // Glass arms with wound joints. Both hands are actively pulling
  // the sugar into fine strands between the two groups of fingers.
  const left=[[326,215,1,0,crust],[300,224,1,13,sugar],[272,230,13,9,toffee],
    [234,244,20,12,sugar],[204,253,26,9,crust],[166,263,33,11,sugar],
    [111,274,51,8,toffee],[93,284,56,0,honey]]
  const right=[[350,215,1,0,sugar],[370,179,5,10,crust],[390,154,13,9,sugar],
    [415,111,22,9,toffee],[448,78,35,12,honey],
    [483,42,51,9,toffee],[501,31,56,0,crust]]
  line(left,9)
  line(right,9)
  for(const [x,y,z,u,h] of [[274,229,12,1,-.27],[204,253,26,1,-.28],
    [108,275,51,1,-.36],[374,175,6,.58,-.84],[415,111,22,.59,-.83],[488,37,51,.7,-.69]]){
    line([[-16,0,crust],[-10,13,sugar],[-7,16,gold],[-4,13,toffee],
      [0,16,honey],[4,13,toffee],[7,16,gold],[10,13,sugar],[16,0,crust]]
      .map(([d,r,c])=>[x+u*d,y+h*d,z,r,c]),6)
  }
  line([[115,266,43,0,toffee],[105,277,53,10,honey],[91,300,64,13,toffee],
    [82,313,73,12,sugar],[71,322,77,0,gold]],8)
  line([[482,46,41,0,toffee],[490,37,52,12,sugar],[509,43,65,15,toffee],
    [526,48,70,9,honey],[541,50,76,0,gold]],8)
  const fingers=[
    [[90,299],[70,314],[47,335],[45,365],[56,389]],
    [[89,296],[78,316],[69,341],[76,367],[96,390]],
    [[94,297],[84,316],[77,340],[92,359],[127,378]],
    [[95,295],[104,312],[115,330],[123,344],[133,350]],
    [[83,305],[86,323],[96,344],[116,350],[150,356]],
    [[489,41],[506,66],[514,81],[527,96],[535,108]],
    [[494,36],[519,59],[530,64],[536,87],[531,106]],
    [[498,39],[533,47],[550,58],[554,85],[543,108]],
    [[503,42],[539,45],[556,55],[568,80],[553,125]],
    [[507,41],[538,36],[568,54],[584,73],[591,102]]]
  for(const [i,path] of fingers.entries()){
    const z=58+i%5*4
    line(path.map(([x,y],j)=>[x,y,z+8*j,[0,7,5,4,0][j],
      [toffee,sugar,honey,sugar,gold][j]]),6)
  }

  // Five bowed strings separate in both depth and height. The lowest
  // carries a clear bead at the place the curve starts to turn upward.
  line([[104,348,95,0,toffee],[117,350,99,5,honey],
    [133,354,105,5,sugar],[149,358,110,3,gold],[165,359,116,0,light]],6)
  line([[527,92,86,0,toffee],[532,100,94,5,sugar],[536,103,99,6,honey],
    [540,106,104,5,gold],[547,104,107,0,sugar]],6)
  const paths=[]
  for(let i=0;i<5;i++){
    const rows=[]
    for(let j=0;j<=12;j++){
      const t=j/12,u=1-t
      const x=(119+3*i)*u**3+3*278*t*u*u+3*(477+9*i)*t*t*u+(531+3*i)*t**3
      const y=(347+2*i)*u**3+3*(316+12*i)*t*u*u+3*(264+32*i)*t*t*u+(101+i)*t**3
      const z=99+1.6*i+4*t*u*(26+7*i)
      rows.push([x,y,z,j===0||j===12?0:i===4?2.5:1.9,j%2?honey:gold])
    }
    paths.push(rows)
    line(rows,3)
  }
  const [x,y,z]=paths[4][8]
  line([[x+7,y-9,z-1,0,sugar],[x,y,z,5,honey],[x-1,y+14,z,4,sugar],
    [x,y+30,z,9,honey],[x,y+38,z,8,gold],[x+1,y+44,z,0,light]],7)

  // The biscuit head has a fluted edge, little bubbles for eyes
  // and a smile scored directly into the caramel.
  const at=(u,h,d)=>q(285+u,134-h-.23*u,5+d)
  const head=[[vertex(at(0,0,-46),crust)]]
  for(const [i,[w,h,z,c]] of [[53,41,-37,toffee],[67,52,-20,sugar],[75,57,-6,honey],
    [76,59,9,crust],[72,54,21,sugar],[61,48,32,toffee],[39,31,43,toffee]].entries()){
    head.push(ring(32,(a,j)=>{
      const s=cos(a),t=sin(a),r=i===6?1:j%2?.935:1
      return paint(at(r*w*s,r*h*t,z),v(s,t,(i-2)*.35).normalize(),
        i===3&&j%2?toffee:c,i,j)
    }))
  }
  head.push([vertex(at(0,0,48),toffee)])
  loft(head)
  for(const [x,y,z,r] of [[259,146,46,21],[330,121,37,17]]){
    const eye=[[vertex(q(x,y,z-24),crust)]]
    for(const [k,d,c] of [[1,1,toffee],[.93,6,honey],[.79,10,sugar],
      [.55,14,brass],[.26,17,coffee]]){
      eye.push(ring(10,(a,j)=>vertex(q(x+r*k*cos(a)+d*.35,y-r*k*sin(a),z+d),
        j===2&&k===.55?cream:c,.8+.36*sin(a)+.2*cos(a*3.01))))
    }
    eye.push([vertex(q(x+6,y,z+18),coffee)])
    loft(eye)
    line([[x-6,y-7,z,0,honey],[x-3,y-9,z+14,4,cream],[x+1,y-8,z+16,0,light]],6)
  }
  line([[296,128,41,0,crust],[299,137,53,5,toffee],
    [303,146,57,7,sugar],[310,148,54,0,honey]],7)
  line([[223,150,12,0,toffee],[233,164,34,3,coffee],[252,172,41,2.7,coffee],
    [281,175,43,2.6,coffee],[307,170,42,2.5,coffee],
    [333,157,36,3,coffee],[352,137,28,2,burn],[355,124,7,0,crust]],5)

  // Tiny trapped bubbles in the brittle catch the light.
  for(const [x,y,z,r] of [[248,124,42,3],[254,117,46,2],[273,105,49,4],
    [277,111,51,3],[307,105,51,3],[289,153,49,2],[316,157,42,3]]){
    line([[x,y,z-14,0,crust],[x,y,z+1,r,sugar],[x-1,y-1,z+4,0,light]],5)
  }
  // Elliptical loops gather in the centre of the spun-sugar crest.
  // Wind each one about a different axis to fill out the back as well.
  for(let i=0;i<21;i++){
    const a=i*2.39,r=88+20*sin(3.62*i),h=41+10*sin(4.71*i)
    const x=228+24*cos(a),y=94+23*sin(a),k=.56*sin(i*1.32)
    loft(ring(14,(b,j)=>{
      const u=r*cos(b),f=-h*sin(b)
      const X=x+u*cos(k)+f*sin(k),Y=y-u*sin(k)+f*cos(k)
      const Z=(i%4===0?8:-29)+32*sin(b*2+a)+19*cos(i*2.7+b)
      return ring(3,c=>{
        const d=(i%3===0?3.55:i%3===1?2.6:1.58)*cos(c)
        return vertex(q(X+d*cos(b+k),Y-d*sin(b+k),Z-3*sin(c)),
          j%3?i%2?honey:sugar:light,.77+.19*cos(b)+.22*cos(c))
      })
    }),true)
  }
  return finish(.7687,1,.43263)
}
