// Glim, Gallery 746. Nine lights run down the silk between the
// hooked claws. A waist of ginkgo fans separates the glowing segments.
import {v,up,front,ring,sculpt} from './cast-loft.js'

const {sin,cos,max}=Math
const jade=0xb3ac62,pear=0xdcd481,dim=0x8c7c41,wax=0xe8d99b,
  lemon=0xfff345,light=0xffffab,white=0xfffdf2,shine=0xfff283,
  silk=0xf2dfbe,cap=0xcfb094,cream=0xfff3de,oat=0xb39067,
  acorn=0xb86d2c,brown=0x75411e,clay=0xd5964a,tan=0x9f5724,
  olive=0x777024,sage=0x928735,leaf=0xb4a74c,moss=0x514c1b,
  peach=0xf1ab70,pink=0xffc497,amber=0xdf931b,brass=0xb57512,
  petal=0xf7c63e,eye=0x2a2119,ink=0x14130e,glow=0xf4ea35

export function glimCast(){
  const {sweep,vertex,loft,finish}=sculpt()
  const q=(x,y,z)=>v(x,627-y+.11*z,z).applyAxisAngle(up,-.238)
  const line=(rows,n=8,paint=glaze)=>sweep(rows.map(([x,y,z,r,c,w=r])=>
    [q(x,y,z),r,c,w]),n,front,paint)
  function glaze(p,n,c,i,j){
    const spec=max(0,.54*n.y+.8*n.z-.27*n.x)**18
    return vertex(p,c,.83+.16*n.z+.13*n.y-.15*n.x+.13*cos(i*3.86+j*4.46),spec*.42)
  }
  function thread(path,r,c,d=c,n=5){
    line(path.map(([x,y,z],i)=>[x,y,z,i&&i<path.length-1?r:0,i%2?c:d]),n)
  }
  function stud(x,y,z,r,c,d){
    line([[x,y,z-r,0,d],[x,y,z-r*.52,r*.86,d],[x,y,z,r,c],
      [x,y,z+r*.75,r*.69,c],[x-1,y-1,z+r,0,d]],7)
  }

  // Horizontal courses in the abdomen. Bright spots line up like
  // little lamps in the translucent skin of each segment.
  const belly=[[vertex(q(216,580,-87),dim)]]
  for(const [i,[x,y,r,c]] of [[212,559,70,dim],[209,542,81,pear],[207,526,80,dim],
    [207,517,95,jade],[202,501,98,pear],[202,487,96,jade],[202,482,89,dim],
    [199,473,98,jade],[199,458,104,pear],[200,442,102,jade],[201,434,91,dim],
    [199,425,100,wax],[199,411,106,pear],[200,399,96,dim],[204,388,111,jade],
    [211,375,117,pear],[213,353,110,jade],[217,343,104,dim],
    [221,326,110,pear],[223,304,109,jade],[225,285,103,dim],
    [229,269,110,pear],[232,246,109,jade],[236,230,102,dim],
    [241,209,109,pear],[247,188,88,wax],[247,172,73,dim]].entries()){
    belly.push(ring(20,(a,j)=>{
      const u=sin(a),f=cos(a),ripple=2*sin(a*4+i*.23)
      const bright=c===pear&&(j===0||j===9||j===16)
      const p=q(x+(r+ripple)*u,y-7*u+6*f-3*sin(a*2),
        -78+i*.88+(.94*r+ripple)*f)
      return vertex(p,bright?glow:c,.87+.17*f-.14*u+.14*sin(i*3.56+j*2.29),
        bright?.24:max(0,cos(a+.67))**15*.16)
    }))
  }
  belly.push([vertex(q(242,149,-61),dim)])
  loft(belly)

  // The wrap slopes upwards in front. Rotate the gathers at each
  // successive layer. The first two courses give a flat standing ring.
  const wrap=[[vertex(q(207,617,-90),brown)]]
  for(const [i,[y,r,c]] of [[617,60,cap],[613,66,oat],[600,75,silk],
    [589,81,cap],[574,86,silk],[561,90,cap],[547,94,silk],[539,91,cream],
    [542,84,oat],[563,77,cap]].entries()){
    wrap.push(ring(17,(a,j)=>{
      const u=sin(a),f=cos(a),k=i<2?0:3*sin(a*7+i*.75)
      const z=-90+(r+k)*f
      return vertex(q(207+(r+k)*u,y+(i<2?.11*(z+90):9*f-10*u+k),z),
        j===i?cream:c,.91-.21*u+.13*f+.13*sin(i*5+j*2.95))
    }))
  }
  wrap.push([vertex(q(208,594,-89),oat)])
  loft(wrap)
  for(const s of [-1,1]){
    thread([[232+s,615,-35],[245+9*s,608,-22],[246-10*s,594,-12],
      [243+12*s,580,-10],[242-12*s,568,-6],[241+s,559,-14]],3,olive,sage)
    thread([[240+s,567,-16],[242,567,-6],[247+20*s,551,-5],[243+31*s,554,-11],
      [243+28*s,565,-12],[243+15*s,571,-3],[240+s,573,-10]],3,olive,sage)
  }
  stud(241,566,-3,6,moss,olive)

  // A belt of individually fluted, fan-shaped leaves.
  loft(ring(18,(a,j)=>ring(5,b=>{
    const r=106+6*cos(b)
    return vertex(q(201+r*sin(a),397+6*sin(b)-7*sin(a),-68+r*cos(a)),
      j%2?brass:amber,.9+.21*cos(a))
  })),true)
  for(let i=0;i<18;i++){
    const a=i*Math.PI/9,u=sin(a),f=cos(a)
    const h=390+4*sin(i*3.45)-11*u+9*f
    const p=(s,y,d)=>q(201+u*d+f*s,h+y,-68+f*d-u*s)
    const fan=[[vertex(p(0,-9,93),brass)]]
    for(const [l,w,d,c] of [[6,7,108,amber],[20,14,117,petal],[32,21,123,petal]]){
      fan.push(ring(8,(b,j)=>{
        const k=sin(b)
        return vertex(p(k*w,l-5*k*k,d+4*cos(b)),j%2?c:amber,.86-.2*u+.2*f+.09*j)
      }))
    }
    fan.push([vertex(p(0,33,120),amber)])
    loft(fan.reverse())
  }

  // Sloping bands of raw silk leave six openings for the claws.
  for(const [i,[x,y,r]] of [[213,359,117],[221,302,113],[229,244,113]].entries()){
    const rows=[[vertex(q(x,y+21,-64),oat)]]
    for(const [l,w,c] of [[25,-7,oat],[22,2,silk],[10,7,cap],[3,8,silk],
      [-8,7,cap],[-21,6,silk],[-29,5,cream],[-33,1,cap],[-27,-6,oat]]){
      rows.push(ring(18,(a,j)=>{
        const k=4*sin(a*7+i*.67),u=sin(a),f=cos(a)
        return vertex(q(x+(r+w+k)*u,y+l-8*u+9*f+k*1.4,-63+(.97*r+w+k)*f),
          j%4===0&&l===3?silk:c,.84+.17*f-.1*u+.19*sin(j*4+i*5.1))
      }))
    }
    rows.push([vertex(q(x,y-17,-64),oat)])
    loft(rows)
  }
  for(const [i,[x,y,z]] of [[305,236,24],[305,270,23],[306,303,22],
    [303,336,21],[295,366,25]].entries()){
    thread([[x-3,y-27,z-15],[x,y-10,z],[x,y+8,z+4],[x-3,y+25,z-12]],3,cream,silk)
    for(const s of [-1,1]){
      const u=s*13
      thread([[x+s,y+2,z-9],[x+u*.5,y-4,z+2],[x+u,y-5,z-u*.51+3],
        [x+u*1.22,y+3,z-u*.55+2],[x+u*.54,y+4,z-u*.21+3],
        [x+s,y,z+3-i*.2]],2.5,silk,cream)
    }
  }

  // Gathered folds bunch at the arm openings, then cross the
  // wider gaps on the left flank in two layers.
  for(const [i,[x,y,z]] of [[222,255,56],[216,315,55],[206,369,54]].entries()){
    thread([[x-109,y-5,z-112],[x-102,y+9,z-63],[x-78,y+10,z-29],
      [x-36,y+8,z-7],[x,y+8,z],[x+36,y+7,z-1],
      [x+78,y-6,z-21],[x+94,y-18,z-58]],5,silk,cap)
    thread([[x-102,y-46,z-88],[x-93,y-22,z-47],[x-76,y-6,z-28],
      [x-47,y+1,z-6],[x-21,y+4,z+2],[x+6,y+5,z-3],
      [x+26,y-3,z-12-i]],3.5,silk,cream)
  }

  // Breathing holes along the left and right flanks.
  for(const s of [-1,1]){
    for(const [x,y,z,r] of [[211,535,-78,82],[203,509,-76,98],[199,468,-72,102],
      [208,377,-65,116],[214,345,-62,119],[221,302,-62,118],
      [228,255,-63,118],[235,221,-58,112]]){
      const u=x+.74*r*s,w=z+r*.67
      line([[u-18*s,y,w-17,0,dim],[u-4*s,y,w-5,9,oat],
        [u,y,w,8,clay],[u+2*s,y,w+1,6,brown],[u+4*s,y,w+2,0,eye]],7)
    }
  }

  // Back of the hood, a fluted acorn cap and the folded cloth over it.
  function crown(rows,n,fabric=false,face=false){
    loft(rows.map(([x,y,z,r,c,h=0,k=0],i)=>r?ring(n,(a,j)=>{
      const u=sin(a),f=cos(a),l=sin(8*a+(.35*i))*(fabric?7:2)
      const p=q(x+(r+l)*u,y+u*h+f*k+l,z+f*(r*.88+l))
      const spec=max(0,.8*f-.6*u)**23
      if(face){
        const gleam=max(0,1-((i-4)/2.4)**2)*max(0,cos(a+.26),cos(a-.97))**13
        return vertex(p,gleam>.4?glow:c,.75+.14*f-.18*u+.07*sin(j*3.12)
          +gleam*.75,spec*.19+.12*gleam)
      }
      return vertex(p,fabric&&j%3===0?cream:c,.83+.2*f-.1*u+.22*sin(i*4.1+j*3.22),
        spec*(fabric?.05:.24))
    }):[vertex(q(x,y,z),c)]))
  }
  crown([[242,131,-22,0,tan],[251,107,-19,112,brown,-39,4],
    [249,100,-15,126,clay,-39,-4],[248,96,-15,128,clay,-39,-5],
    [246,83,-15,126,acorn,-39,-8],[240,67,-17,111,tan,-33,-8],
    [232,47,-23,91,acorn,-19,-8],[222,31,-34,60,clay,-11,0],[216,30,-46,0,tan]],20)
  crown([[234,138,-43,0,oat],[233,123,-46,115,oat,-35,-61],
    [230,115,-52,137,cap,-39,-61],[228,104,-56,146,cream,-40,-53],
    [226,92,-56,145,silk,-39,-48],[223,77,-58,136,cap,-31,-41],
    [220,56,-57,119,silk,-23,-33],[218,37,-57,102,silk,-17,-24],
    [216,24,-53,82,cap,-13,-15],[214,14,-49,52,silk,-6,-3],
    [216,9,-53,28,silk,-4,1],[221,7,-50,0,cream]],22,true)

  // A pale piping follows the acorn shell above the eyes.
  thread([[132,149,4],[151,131,56],[175,118,81],[211,103,93],
    [248,91,98],[287,81,93],[327,73,76],[354,73,48],[369,77,11],[366,79,-17]],
    3.1,clay,acorn,6)
  for(const a of [-1.16,-.62,.08,.74,1.22]){
    const s=sin(a),f=cos(a)
    thread([[211+59*s,35,-38+45*f],[232+87*s,46-19*s,-28+80*f],
      [240+110*s,65-31*s,-14+98*f],[246+126*s,82-39*s,-16+112*f],
      [247+125*s,94-37*s,-15+114*f],[246+111*s,100-39*s,-17+96*f]],1.8,tan,clay)
  }

  // The bonnet strings tie behind her left cheek.
  line([[160,170,-117,0,sage],[129,180,-98,17,olive],[97,199,-84,15,sage],
    [71,215,-67,13,leaf],[47,238,-57,7,sage],[40,253,-56,5,leaf],
    [43,276,-59,0,olive]],7)
  thread([[165,164,-115],[131,178,-88],[88,149,-79],[69,152,-65],
    [65,167,-52],[78,182,-47],[103,181,-43],[145,183,-57],[164,173,-52]],6,olive,sage)
  line([[136,165,-69,0,olive],[134,187,-59,10,sage],[127,223,-52,8,moss],
    [116,257,-42,6,sage],[108,269,-36,0,olive]],6)
  stud(134,182,-51,16,olive,moss)

  // A broad tilted head, with two cheek lights and a double row
  // of tiny freckles at the outer corners of the eyes.
  crown([[266,189,-8,0,dim],[261,184,-8,58,jade,-8,10],
    [261,176,-6,86,pear,-16,11],[259,165,-4,102,pear,-24,10],
    [258,151,-3,110,pear,-29,10],[256,142,-4,112,wax,-34,5],
    [255,128,-4,114,wax,-36,1],[244,105,-14,105,dim,-32,-5],
    [235,79,-18,78,wax,-21,-4],[229,60,-31,0,dim]],24,false,true)
  for(const [x,y,z,r] of [[231,131,92,22],[342,101,63,16]]){
    line([[x,y,z-33,0,jade],[x,y,z-10,r*1.16,dim],
      [x,y,z-4,r*1.06,brown],[x,y,z+2,r,eye],[x,y,z+10,r*.79,ink],
      [x,y,z+15,r*.36,eye],[x,y,z+16,0,olive]],11,
      (p,n,c,i)=>vertex(p,n.y<-.5&&i===4?olive:c,.85+.17*n.y))
    stud(x-4,y-9,z+11,4,white,cream)
    line([[x-19,y,z-12,0,jade],[x-15,y-10,z-3,3,wax],
      [x-8,y-14,z-2,3,pear],[x+4,y-17,z-3,4,jade],[x+15,y-14,z-16,0,dim]],5)
  }
  for(const [x,y,z] of [[182,144,70],[194,140,73],[189,158,78],[204,155,82],
    [358,98,36],[363,112,31],[355,116,45]]){
    stud(x,y,z,5.3,eye,olive)
  }
  for(const s of [-1,1]){
    const x=302+6*s
    line([[x,155,78,0,tan],[x,146,89,8,peach],[x+3*s,130,98,5,pink],
      [x+10*s,114,100,5,wax],[x+17*s,108,97,4,pink],[x+24*s,113,96,0,peach]],7)
    stud(x,145,96,9,pink,peach)
    stud(x-1,157,91,7,wax,peach)
  }

  // The two upper claws meet around the silk. The other four curl down.
  line([[151,224,-18,0,dim],[173,224,13,29,jade],[204,228,43,27,pear],
    [234,226,73,26,wax],[259,218,92,24,pear],[276,207,104,19,pink],
    [289,191,112,14,wax],[307,186,118,10,pink],[318,194,118,6,peach],
    [320,205,119,0,wax]],10)
  line([[313,205,-40,0,dim],[332,205,-5,29,jade],[354,207,26,27,pear],
    [362,205,59,25,wax],[355,191,82,23,pear],[344,184,100,17,pink],
    [333,184,115,11,wax],[326,192,120,7,pink],[322,202,120,0,peach]],9)
  for(const [x,y,z,r] of [[219,292,70,31],[211,352,73,33],
    [338,279,3,24],[332,341,4,24]]){
    line([[x-50,y,z-62,0,dim],[x-32,y+2,z-35,r*.93,pear],
      [x-10,y,z-4,r,jade],[x+7,y-1,z+16,r*.85,pear],
      [x+18,y-5,z+24,r*.6,wax],[x+29,y-3,z+30,13,pink],
      [x+39,y+7,z+32,9,peach],[x+43,y+19,z+31,5,peach],
      [x+42,y+28,z+29,0,wax]],9,(p,n,c,i,j)=>glaze(p,n,i===3&&n.y<-.3?glow:c,i,j))
  }

  // Nine warm beads catch the light in the open loop.
  const beads=[[363,233,158,7],[394,246,188,10],[454,251,205,11],
    [517,261,194,12],[568,289,167,14],[571,337,130,15],
    [524,376,95,17],[455,398,65,18],[387,398,46,15]]
  thread([[299,148,78],[307,164,98],[322,201,120],[340,222,139],...beads.slice(0,4),
    [546,271,181],beads[4],[576,312,150],beads[5],[552,359,113],beads[6],
    [493,390,78],beads[7],[421,402,55],beads[8],[370,389,38],[362,376,33],
    [361,366,29],[366,352,21]],2.3,shine,light,6)
  for(const [x,y,z,r] of beads){
    const orb=[[vertex(q(x,y+r,z),amber)]]
    for(const [i,[h,k,c]] of [[.81,.59,petal],[.37,.93,lemon],[0,1,light],
      [-.42,.91,glow],[-.74,.67,lemon],[-.9,.41,light]].entries()){
      orb.push(ring(10,(a,j)=>vertex(q(x+r*k*sin(a),y+r*h,z+r*k*cos(a)),
        i===4&&j===9?white:c,.94+.09*cos(a),max(0,cos(a))**7*.25)))
    }
    orb.push([vertex(q(x,y-r,z),lemon)])
    loft(orb)
    line([[x,y,z,0,lemon],[x-r*.42,y-r*.44,z+r*.71,r*.18,light],
      [x-r*.44,y-r*.51,z+r*.84,0,white]],5)
  }
  return finish(.682028,1,.758812)
}
