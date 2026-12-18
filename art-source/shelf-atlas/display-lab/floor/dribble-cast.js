// Dribble, Gallery 695. The wax at the shoulder turns into clear
// toffee along the arm, ending in one giant hooked finger.
import {v,up,front,ring,sculpt} from './cast-loft.js'

const {cos,sin,max}=Math
const skin=0xe3a562,wax=0xfac47c,peach=0xdf8e57,rind=0xac5527,
  honey=0xffcd57,amber=0xdc7316,caramel=0xb15418,tea=0x853212,
  butter=0xffe2a8,shine=0xfff8dd,glacier=0xeeeef2,
  tooth=0xe39860,clay=0x8f3d21,mouth=0x532216,tongue=0xcc582b,
  glass=0xb7c4cd,steel=0x8996a5,slate=0x666579,
  brick=0x8a3427,russet=0x9b4430,hide=0x5e2319,saddle=0x6c2a1e,
  chestnut=0x803521,stitch=0xc87944,brass=0xd58750,copper=0xb26038,
  felt=0x997b61,sand=0xc9ad8e,knit=0x705747,bark=0x573e30,
  wick=0x3b231b,char=0x241818

export function dribbleCast(){
  const {loft,vertex,sweep,finish}=sculpt()
  const q=(x,y,z)=>v(x,620+.095*z-y,z).applyAxisAngle(up,-.342)
  function soft(p,n,c,i,j){
    const spec=max(0,.89*n.z-.34*n.x+.284*n.y)**25
    return vertex(p,c,.74+.29*n.y+.29*n.z-.21*n.x+.17*sin(4*i+j*2.36),.69*spec)
  }
  function dry(p,n,c,i,j){
    return vertex(p,c,.76+.24*n.y+.23*n.z-.15*n.x+.37*sin(3.41*j+i*4.12))
  }
  const line=(path,n=8,paint=soft)=>sweep(path.map(([x,y,z,r,c,w=r])=>[q(x,y,z),r,c,w]),n,front,paint)
  const seam=(path,r,c,d,n=5)=>line(path.map(([x,y,z],j)=>[x,y,z,j&&j<path.length-1?r:0,j%2?c:d]),n,dry)
  function rivet(x,y,z,r){
    line([[x,y,z-23,0,hide],[x,y,z-5,r,bark],[x,y,z,r,brass],
      [x-1,y-1,z+4,0,butter]],8)
  }

  // Wool cuffs are folded twice. A copper loop runs around each
  // speckled slipper from the heel to a button on the outer edge.
  for(const s of [-1,1]){
    const left=s<0,x=left?238:388,y=left?574:561,z=left?1:-76
    const dx=left?1:.45,t=left?0:13
    const sole=[[vertex(q(x+5,620+.095*z-t,z),bark)]]
    for(const [j,[l,r,d,c]] of [[0,32,52,knit],[7,38,61,felt],[25,42,66,sand],
      [43,40,62,sand],[57,32,45,felt],[64,24,31,knit]].entries()){
      sole.push(ring(12,(a,i)=>{
        const u=sin(a),f=cos(a),Z=z+d*f+18
        const X=x+f*(left?17:32)+r*u
        return vertex(q(X,620+.095*Z-t-l+max(0,j-2)*3*f,Z),
          (i+j*3)%7===2?felt:c,.82+.24*f-.12*u+.28*cos(i*3.34+j*5))
      }))
    }
    sole.push([vertex(q(x+3,y-23,z),felt)])
    loft(sole)
    line([[x+56*dx,y-145,z+4,0,rind],[x+47*dx,y-115,z+2,34,wax],
      [x+35*dx,y-86,z,34,skin],[x+18*dx,y-53,z-2,25,peach],
      [x,y+6,z,0,rind]],8)
    const sock=[[vertex(q(x,y+22,z),bark)]]
    for(let j=0;j<6;j++){
      sock.push(ring(14,(a,i)=>{
        const f=cos(a),u=sin(a),r=30+4*(j%2)+3*cos(i*3.14)
        return vertex(q(x+r*u+j*5*dx,y-13*j+.33*dx*r*u,z+r*f),
          j%2?i%2?sand:felt:knit,.74+.29*f-.22*u+.16*cos(i*2.53))
      }))
    }
    sock.push([vertex(q(x+32*dx,y-58,z),knit)])
    loft(sock)
    const a=x-31,b=y+4
    seam([[x-5,y-7,z-13],[x-28,y-8,z+2],[a,b,z+34],[x-14,y-7,z+47],
      [x+13,y-12,z+51],[x+40,y-10,z+36],[x+49,y-1,z+9],[x+16,y+11,z-14]],4,copper,brass)
    rivet(a,b,z+35,7)
    for(const j of [0,1]){
      const Y=y-12-j*28,X=x+(4+11*j)*dx
      seam([[X-25,Y-14,z-6],[X-27,Y-9,z+16],[X-15,Y-4,z+29],
        [X+6,Y+3,z+31],[X+25,Y+8,z+19],[X+31,Y+18,z+4]],2.6,felt,sand,4)
    }

    // Turned hems flare above the knees, then disappear beneath the apron.
    const rows=[[vertex(q(x+48*dx,y-134,z),hide)]]
    for(const [j,[l,w,r,d,c]] of [[95,38,47,44,saddle],[111,46,50,46,brick],
      [117,48,59,51,chestnut],[133,55,68,61,russet],[152,66,60,59,brick],
      [194,73,65,66,hide],[228,74,41,39,chestnut]].entries()){
      rows.push(ring(13,(a,i)=>{
        const f=cos(a),u=sin(a),k=sin(i*4.336+j)*.072+1
        return vertex(q(x+w*dx+k*r*u,y-l+u*17*dx+5*f+j*1.4*cos(i*2),
          z+k*d*f-s*j*1.2),j<=1&&i%4===1?stitch:c,.76+.19*f-.11*u+.31*cos(i*5.71+j*3.2))
      }))
    }
    rows.push([vertex(q(x+72*dx,y-220,z),saddle)])
    loft(rows)
  }

  // Apron pulled tight at the front, leaving one side open to the navel.
  const body=[[vertex(q(371,454,-34),hide)]]
  for(const [x,y,z,d,c,r] of [[371,435,-34,85,saddle,109],
    [383,399,-34,94,brick,120],[397,378,-25,107,skin,123],
    [413,310,-18,119,wax,105],[421,264,-11,105,wax,91],
    [421,224,-2,77,skin,76],[418,180,14,56,peach,55]]){
    body.push(ring(15,a=>{
      const u=sin(a),f=cos(a)
      return vertex(q(x+r*u,y,z+d*f),c,.73+.21*f-.18*u+.13*cos(6*a))
    }))
  }
  body.push([vertex(q(420,151,23),clay)])
  loft(body)
  const belly=[[vertex(q(436,404,54),rind)]]
  for(const [x,y,z,r,c] of [[439,415,65,32,peach],[437,398,68,57,skin],
    [431,365,73,67,wax],[423,338,70,63,wax],[410,314,55,53,skin],[422,292,34,39,wax]]){
    belly.push(ring(14,a=>{
      const u=sin(a),f=cos(a)
      return vertex(q(x+r*u,y,z+.94*r*f),c,.77+.27*f-.17*u+.082*sin(4*a))
    }))
  }
  belly.push([vertex(q(439,289,34),skin)])
  loft(belly)
  seam([[389,369,91],[405,376,127],[417,380,130],[426,381,131],[448,376,108]],2.7,rind,skin)
  line([[410,386,109,0,skin],[420,383,132,5,peach],[421,384,135,0,rind]],6)
  const apron=[[vertex(q(342,377,36),hide)]]
  for(const [j,[x,y,z,r,d]] of [[320,385,55,65,43],[321,380,62,71,51],
    [339,344,65,66,51],[357,317,67,50,40],[390,282,50,46,28]].entries()){
    apron.push(ring(16,(a,i)=>{
      const f=cos(a),u=sin(a),flute=i%2?1.06:.94
      return vertex(q(x+r*u*flute,y+23*u+6*f+sin(i*4.7)*3,z+d*f*flute),
        j===0?hide:i%7===0?chestnut:brick,.82+.2*f-.14*u+.31*cos(i*4+j*5.2))
    }))
  }
  apron.push([vertex(q(394,294,63),saddle)])
  loft(apron)
  const bib=[[vertex(q(372,306,87),hide)]]
  for(const [i,[x,y,z,r,c]] of [[351,316,94,49,saddle],[354,310,99,52,stitch],
    [358,304,101,52,brick],[379,264,94,47,russet],[382,258,92,47,saddle]].entries()){
    bib.push(ring(10,(a,j)=>{
      const u=sin(a),f=cos(a)
      return vertex(q(x+r*u,y+5*u,z+19*f-4*u),j%3?c:chestnut,
        .75+.23*f-.1*u+.32*sin(j*4.16+i*5.6))
    }))
  }
  bib.push([vertex(q(384,253,92),saddle)])
  loft(bib)
  for(const [x,y,z] of [[323,299,122],[397,305,117],[348,266,114],[413,273,113]])rivet(x,y,z,10)
  for(const path of [
    [[340,297,61],[360,259,99],[380,219,80],[387,190,18],[378,193,-45],
      [361,241,-93],[343,285,-121],[332,328,-124],[337,361,-127],[321,385,-68]],
    [[392,311,74],[417,274,88],[443,242,83],[488,233,49],[507,245,8],[492,252,-62],
      [475,278,-99],[463,302,-127],[451,357,-137],[442,381,-146],[420,408,-97]]
  ])line(path.map(([x,y,z],i)=>[x,y,z,i&&i<path.length-1?8:0,i%3?brick:hide,15]),6,dry)
  seam([[450,243,63],[464,247,87],[450,267,97],[431,258,94],[445,241,92],[458,240,69]],3,copper,brass,4)
  const shorts=[[vertex(q(382,447,-37),hide)]]
  for(const [j,[x,y,r,d,c]] of [[372,444,73,72,hide],[379,424,114,98,saddle],
    [387,405,127,112,brick],[396,389,130,138,hide],[398,383,124,130,russet],
    [398,381,124,128,stitch],[398,385,106,108,hide]].entries()){
    shorts.push(ring(20,(a,i)=>{
      const f=cos(a),u=sin(a),k=1+.026*cos(i*4.12+j*.58)
      return vertex(q(x+r*k*u,y+20*f+5*u,-18+d*f*k+(f>0?9*f:0)),
        c,.72+.31*f-.17*u+.28*cos(j*4.26+i*5.1))
    }))
  }
  shorts.push([vertex(q(383,377,-25),hide)])
  loft(shorts)

  // Double rows of weathered stitching and rolled pocket edges.
  seam([[303,293,76],[314,307,111],[335,313,121],[367,317,121],
    [399,316,111],[414,299,93],[395,280,79]],2.3,stitch,copper)
  seam([[328,254,79],[338,264,108],[360,260,115],[395,261,114],
    [418,263,107],[427,281,93],[412,302,80]],2,stitch,copper)
  for(const s of [-1,1]){
    seam([[345+19*s,290,71],[345+23*s,324,109],[335+31*s,358+7*s,114],
      [321+46*s,384+14*s,111],[316+62*s,384+21*s,69]],2.2,stitch,saddle)
  }
  seam([[271,351,46],[265,358,82],[283,371,104],[308,386,117],[349,396,113],
    [376,398,83],[388,378,46]],3,copper,saddle)
  line([[474,402,-56,0,hide],[469,417,-60,26,russet],
    [442,448,-65,52,saddle],[426,463,-69,52,brick],
    [414,475,-71,45,saddle],[409,481,-78,0,hide]],8,dry)

  // One raised elbow, then the long arm that runs out into a hook.
  line([[464,242,4,0,rind],[499,258,2,36,skin],[530,278,14,33,wax],
    [541,305,42,31,peach],[526,321,72,27,skin],[507,324,102,24,wax],
    [476,329,116,0,rind]],10)
  for(const [j,[a,b,c,x,y,z]] of [[495,304,104,461,284,111],
    [472,319,125,431,306,133],[477,344,132,445,357,138],[497,359,127,469,390,113]].entries()){
    line([[527,307,60+7*j,0,skin],[514,315+6*j,103,16,wax],
      [a,b,c,11,skin],[(x+a)/2,(y+b)/2,(z+c)/2+5,9,peach],[x,y,z,0,rind]],7)
  }
  line([[384,253,3,0,skin],[345,247,2,32,wax],[307,241,18,24,peach],
    [282,241,37,25,skin],[245,219,56,20,wax],[220,200,66,24,skin],
    [199,198,69,23,wax],[167,209,75,17,skin],[126,222,80,14,honey],
    [100,220,81,18,peach],[77,200,78,19,amber],[63,161,75,23,caramel],
    [58,105,66,27,amber],[73,66,57,26,caramel],[94,43,51,23,honey],
    [137,31,45,22,caramel],[170,43,40,18,caramel],[190,62,40,13,honey],
    [196,87,43,7,amber],[188,112,44,0,honey]],13,
    (p,n,c,i,j)=>{
      const glint=i>6&&j===2
      return soft(p,n,glint?butter:i>8&&j%4===1?tea:i>8&&j%4===0?caramel:c,i,j)
    })
  line([[62,186,69,0,tea],[55,156,89,17,amber],[76,130,106,16,caramel],
    [92,127,111,14,amber],[103,136,111,8,honey],[97,152,113,0,amber]],9)
  seam([[59,137,79],[62,94,92],[82,60,81],[108,43,75],[143,36,65],
    [169,50,58],[192,83,41]],2.4,butter,shine,4)

  // An asymmetric wick above a sloping crown. The face is drawn in
  // a frame tilted twenty degrees toward the heavy arm.
  const face=(x,y,z)=>q(423+.938*x+.347*y,133-.347*x+.938*y,z)
  const stroke=(path,n=8,paint=soft)=>sweep(path.map(([x,y,z,r,c,w=r])=>[face(x,y,z),r,c,w]),n,front,paint)
  const head=[[vertex(face(-4,54,8),rind)]]
  for(const [j,[x,y,z,r,d,c]] of [[-4,70,11,79,61,rind],[-7,64,14,106,72,peach],
    [-8,51,14,117,81,skin],[-6,30,15,121,80,peach],[0,11,13,118,81,wax],
    [13,-16,14,104,79,wax],[21,-35,14,93,71,skin],[30,-54,10,74,64,wax],
    [43,-68,6,54,49,wax],[58,-71,5,34,32,peach],[78,-68,2,16,23,caramel]].entries()){
    head.push(ring(22,(a,i)=>{
      const u=sin(a),f=cos(a),s=3*cos(7*a+.2*j)
      const k=j<5?0:j>7?1:(j-5)/2
      const drips=j<2?7*(i%2?1:-1):0
      const p=face(x+(r+s)*u,y+drips-12*u*k+s,z+(d+s)*f)
      const shine=max(0,.93*f-.19*u+.135*sin(i+j*.31))**16
      return vertex(p,c,.68+.26*f-.18*u+.029*j+.09*sin(i+j),.188*shine)
    }))
  }
  head.push([vertex(face(82,-69,5),rind)])
  loft(head)
  line([[466,73,-1,0,caramel],[485,53,-3,16,tea],[498,31,-8,14,wick],
    [513,22,-10,13,char],[531,24,-14,12,wick],[544,36,-18,7,wick],[547,53,-22,0,char]],9,dry)

  // The smaller eye has almost melted shut. Rings of peach wax
  // rise around both milky lenses.
  for(const [s,x,y,z,w,h] of [[-1,-84,21,67,19,9],[1,59,-4,81,29,24]]){
    const lens=[[vertex(face(x-s*11,y,z-26),clay)]]
    for(const [j,[t,d,c]] of [[1.47,-7,skin],[1.28,10,peach],[1.06,13,rind],
      [.92,11,slate],[.78,14,steel],[.49,19,glass]].entries()){
      lens.push(ring(14,(a,i)=>{
        const u=cos(a),f=sin(a),X=w*t*u,Y=h*t*f
        const glint=j>3&&i===2
        return vertex(face(x+X,y-Y,z+d-s*.43*X+.07*Y),glint?glacier:c,.86+.18*f-.11*u)
      }))
    }
    lens.push([vertex(face(x,y,z+23),glass)])
    loft(lens)
    stroke([[x-17,y-7,z-18,0,skin],[x-5,y-h-4,z,7,peach],
      [x+15,y-h+1,z-s*5,6,wax],[x+28,y-1,z-s*19,0,peach]],6)
  }
  stroke([[-114,6,22,0,caramel],[-101,17,49,16,peach],[-86,20,59,21,skin],
    [-71,16,75,17,wax],[-51,8,72,0,skin]],8)
  stroke([[-118,28,14,0,rind],[-109,28,45,9,skin],[-94,32,69,8,peach],
    [-76,29,75,8,wax],[-62,24,72,10,skin],[-52,18,68,0,peach]],8)
  const smile=[[vertex(face(-1,35,55),clay)]]
  for(const [j,[k,d,c]] of [[1.09,84,rind],[1,94,peach],[.91,96,clay],[.8,95,mouth]].entries()){
    smile.push(ring(20,a=>{
      const u=cos(a),f=sin(a)
      const X=65*k*u-5,Y=32-23*k*f-6*u*u
      return vertex(face(X,Y,d-.003*X*X+8),f<-.23&&j===1?skin:c,.89+.19*f-.1*u)
    }))
  }
  smile.push([vertex(face(-3,37,102),mouth)])
  loft(smile)
  stroke([[-70,27,60,0,rind],[-56,18,83,12,skin],[-25,3,94,17,wax],
    [-4,-6,102,26,wax,25],[13,6,103,15,wax],[44,13,92,8,peach],
    [65,17,72,0,rind]],9)
  for(const [x,y] of [[-21,-9],[-13,-20],[-3,-8]]){
    stroke([[x,y,96,0,skin],[x,y,119,6,wax],[x,y,124,4,clay],[x,y,126,0,mouth]],6)
  }
  for(let j=0;j<7;j++){
    const x=-48+13*j,z=105-x*x*.006,y=11+x*x*.003
    stroke([[x,y-6,z-4,0,clay],[x,y,z,7,tooth],[x,y+8+j%3,z+2,6,butter],[x,y+11+j%3,z+1,0,tooth]],5)
  }
  stroke([[5,29,83,0,mouth],[18,37,107,15,clay,15],[25,47,122,19,tongue,20],
    [21,66,126,16,tongue,13],[16,79,118,0,peach]],9)
  stroke([[-64,23,69,0,clay],[-49,42,96,9,peach],[-19,57,104,10,skin],
    [9,61,98,7,peach],[42,47,79,0,clay]],7)

  for(const [x,y,z,r] of [[-90,32,68,5],[72,22,67,8],[-84,12,72,5],[44,-25,65,8]]){
    stroke([[x-30,y+7,z-28,0,caramel],[x-16,y,z-1,r,peach],
      [x,y,z+10,r,wax],[x+17,y+1,z+1,r,skin],[x+27,y+5,z-24,0,rind]],6)
  }
  stroke([[-2,29,76,0,clay],[16,32,111,3,clay],[18,47,132,2,rind],
    [12,63,141,2.2,peach],[12,72,123,0,tongue]],5)
  // Every droplet keeps a slender neck and a bright lower rim.
  function bead(x,y,z,r,h){
    line([[x,y-18,z-5,0,rind],[x,y,z,r*.84,amber],[x+1,y+h*.34,z+1,r*.32,honey],
      [x,y+h-r,z+2,r*.64,caramel],[x,y+h,z+2,r,skin],
      [x,y+h+r*.64,z+2,r*.78,butter],[x,y+h+r,z+2,0,honey]],6,
      (p,n,c,i,j)=>soft(p,n,i>1&&j===0?shine:c,i,j))
  }
  for(const row of [[47,162,78,5,60],[65,186,81,5,59],[96,132,116,7,41],
    [103,227,82,8,59],[134,222,81,4,41],[170,205,75,4,19],[202,207,74,6,59],
    [236,215,65,4,32],[266,238,49,5,48],[277,244,42,4,60],[301,241,38,4,51],
    [317,377,111,4,25],[342,196,52,5,27],[361,189,61,6,42],[496,154,12,4,45],
    [519,134,14,5,50],[545,39,-19,7,34],[541,305,44,4,40]])bead(...row)

  return finish(.976653,1,.406262)
}
