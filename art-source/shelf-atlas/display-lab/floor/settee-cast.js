// Settee Snarl, Gallery 119. The sapphire back is tufted along diagonals.
// Two pearl buttons have woken up under gilded eyebrows. The teeth are
// bullion fringe and the pink embroidered cushion is unfurling for supper.
import {sculpt,v,front,up,right,ring} from './cast-loft.js'

const {PI,sin,cos,abs}=Math
const sky=0x77bae1,blue=0x407aad,navy=0x233664,blush=0xf77896,ruby=0xba395e
const wine=0x841f4d,plum=0x4c173b,voidRose=0x290f2c
const cream=0xffefc5,gold=0xf5b544,brass=0xce732d,bronze=0x904721,white=0xfff8f2

export function setteeCast(){
  const {loft,sweep,vertex,finish}=sculpt()
  function gild(q,N,c){
    const l=.68+.35*N.y-.32*N.x+.28*N.z
    const sheen=Math.max(0,.51*N.y-.59*N.x+.605*N.z)**13
    return vertex(q,c,l+sheen*.33,sheen*.46)
  }
  function curve(path,n=7,axis=front){
    sweep(path.map(([x,y,z,r,c,w])=>[v(x,y,z),r,c,w]),n,axis,gild)
  }
  function bead(x,y,z,r,c=gold,n=5){
    curve([[x,y-r,z,0,bronze],[x,y-r*.36,z,r*.92,c],
      [x,y+r*.48,z,r*.88,c],[x,y+r,z,0,white]],n)
  }

  // Each ring travels across the buttoned velvet and back along the
  // polished rear. The edge rolls out at the shoulders, then turns in.
  const profile=[[332,256],[412,257],[489,253],[557,259],[603,274],[652,298],
    [704,312],[751,298],[788,264],[804,215],[827,181],[859,161],[884,138],[903,96],[911,44]]
  const rows=profile.map(([h,w],j)=>{
    const pts=[]
    for(const side of [1,-1]){
      const step=side===1?24:15
      for(let i=0;i<=step;i++){
        const u=side*(2*i/step-1),x=u*w
        const d=cos(PI*x/61)*cos(PI*(h-603)/51)
        const fold=(1-u*u)*(.5-.5*d)
        const z=side===1?-87+35*fold:-196+25*u*u-7*fold
        const tint=side===1?(d>.6?blue:sky):(d>.63?navy:blue)
        pts.push(vertex(v(x,h,z),tint,.82+.22*fold-.12*u-.28*Math.max(d,0)))
      }
    }
    return pts
  })
  loft([[vertex(v(0,331,-136),blue)],...rows,[vertex(v(0,921,-136),sky)]])
  for(const s of [-1,1]){
    // Floral frame moulding on both sides of the throne.
    for(const z of [-171,-96]){
      curve([[s*243,304,z,0,bronze],...profile.map(([y,w])=>[s*w,y,z,27,gold]),
        [s*17,910,z,18,brass],[s*2,904,z,0,bronze]],6)
    }
    for(const [i,[h,w]] of profile.entries())if(i>4&&i%2===1)bead(s*w,h,-70,11,cream,5)
    for(const [i,h] of [552,603,654,705,756,807,858].entries()){
      for(let j=0;j<3;j++){
        const x=61*((i%2?0:1)+j*2)
        if((!x&&s<0)||x>(h>785?152:261)||Math.hypot(x-123,h-692)<75)continue
        curve([[s*x,h,-95,0,bronze],[s*x,h,-73,11,bronze],
          [s*x,h,-65,11,gold],[s*x,h,-58,0,cream]],5,up)
      }
    }
  }

  // A central upholstered spine and two gold flourishes at the back.
  for(const s of [-1,1]){
    curve([[213,432,-159,0],[234,542,-180,13],[256,663,-184,14],
      [239,727,-185,13],[206,744,-192,11],[174,731,-196,10],
      [161,698,-201,8],[170,672,-201,7],[197,671,-199,0]]
      .map(([x,y,z,r])=>[s*x,y,z,r,gold]),6)
    for(const h of [468,536,604,672,740,808]){
      curve([[s*33,h,-141,0,navy],[s*33,h,-201,13,navy],
        [s*33,h,-208,11,brass],[s*33,h,-213,0,gold]],5,up)
    }
  }
  // The center shell has seven flutes gathered around a single pearl.
  for(let i=-3;i<=3;i++){
    const x=i*23,h=1000-abs(i)**1.6*9
    curve([[i*2,847,-97,0,bronze],[x*.52,898,-80,20,brass],
      [x*1.17,h-30,-89,25,gold],[x*1.27,h-10,-96,17,brass],[x*1.28,h,-104,0,cream]],7)
  }
  bead(0,864,-52,36,brass,9)
  bead(0,864,-29,24,white,8)

  for(const s of [-1,1]){
    // Graduated eye sockets. The lower lid is a row of small pearls.
    const x=s*123
    const socket=[[-92,0,bronze],[-70,74,bronze],[-36,73,brass],[-27,65,gold],
      [-29,56,bronze],[-19,54,cream],[-3,45,white],[12,26,cream],[18,0,white]]
    loft(socket.map(([z,r,c])=>!r?[vertex(v(x,692,z),c)]:ring(14,a=>
      vertex(v(x+r*cos(a),692+r*sin(a),z),c,.8+.21*sin(a)-.14*cos(a)))))
    for(let j=-2;j<=2;j++)bead(x+68*sin(j*.49),692-68*cos(j*.49),-29,11,gold,5)
    // A carved S curl with a crest at the outer corner and a sharp
    // downward point over the inner edge of the eye.
    curve([[190,727,-26,0],[195,743,14,18],[175,758,21,23],[142,754,26,33],
      [106,732,28,34],[70,707,29,26],[42,700,31,18],[26,713,26,11],[37,727,17,0]]
      .map(([a,y,z,r],i)=>[s*a,y,z,r,i%3===1?brass:gold]),9)
    curve([[182,757,28,0],[154,774,43,7],[122,762,48,9],[77,729,54,7],[53,711,46,0]]
      .map(([a,y,z,r])=>[s*a,y,z,r,cream]),5)
  }

  // Seat box and a shadowed, deep mouth behind the two cushion lips.
  const box=(y,w,z,h,c)=>ring(20,a=>{
    const rounded=n=>Math.sign(n)*abs(n)**.53
    return vertex(v(w*rounded(sin(a)),y,z+h*rounded(cos(a))),c,.8+.24*cos(a)-.15*sin(a))
  })
  loft([[vertex(v(0,220,-12),plum)],box(239,244,-15,153,bronze),
    box(262,282,-9,184,gold),box(286,292,-9,189,brass),box(303,289,-9,182,gold),
    box(322,273,-10,172,ruby),box(361,245,-27,129,plum),box(404,236,-45,99,voidRose),
    box(483,222,-45,81,plum),[vertex(v(0,532,-42),plum)]])
  for(let j=-3;j<=3;j++){
    const x=j*66,y=330+6*sin(j),z=98-4*j*j
    curve([[x,y,-111,0,wine],[x,y,-68,43,ruby,57],[x,y,54,48,blush,61],
      [x,y,z+29,44,ruby,51],[x,y,z+59,31,blush,43],[x,y,z+70,0,ruby]],9,up)
    bead(j*69,274,180,11,cream)
  }
  const lip=x=>552-102*(abs(x)/247)**1.72
  const span=Array.from({length:17},(_,i)=>(i-8)*30)
  const border=(r,c,delta,z)=>span.map((x,i)=>[x,lip(x)+delta,z-.00079*x*x,!i||i===16?0:r,c])
  curve(border(65,ruby,0,64).map(([x,y,z,r,c],i)=>[x,y,z,r?99:0,i%2?c:blush,r?55:0]),10)
  curve(border(11,gold,49,102),5)
  curve(border(11,gold,-29,148),6)
  for(let j=-8;j<=8;j++){
    const x=j*26,y=lip(x)-30,z=146-.00079*x*x,h=j%2?38:56
    curve([[x,y+7,z,0,bronze],[x,y,z,11,gold],[x+3,y-h,z+6,7,brass],[x+3,y-h-6,z+8,0,cream]],4)
  }
  // A matching shell carved into the upper lip and seat apron.
  for(const [y,z] of [[244,167],[611,96]]){
    for(let i=-2;i<=2;i++)curve([[i*2,y-23,z,0,bronze],[i*12,y,z+19,17,brass],
      [i*24,y+21-i*i*4,z+11,14,gold],[i*28,y+42-i*i*7,z-3,0,cream]],5)
    bead(0,y-9,z+29,16,cream)
  }

  for(const s of [-1,1]){
    // Tall brocade sides and a rolled pillow returning into a gold scroll.
    const x=s*266
    curve([[x,247,0,0,wine],[x,286,0,149,ruby,39],[x,354,0,164,blush,55],
      [x,451,-6,151,ruby,43],[x,506,-9,141,wine,61],[x,529,-10,0,sky]],10)
    curve([[x,519,-167,0,navy],[x,522,-122,66,blue],[x,516,69,69,sky],
      [x,510,146,73,sky],[x,507,169,60,blue],[x,509,173,0,navy]],11,up)
    const scroll=[[193,274,175,0],[244,286,173,25],[265,323,173,31],[257,407,174,24],
      [235,484,179,24],[246,524,180,23],[279,535,181,20],[302,514,184,16],
      [294,486,186,16],[270,485,192,13],[269,504,195,0]]
    curve(scroll.map(([a,y,z,r],i)=>[s*a,y,z,r,i%3===2?brass:gold]),8)
    for(const [a,y,z] of scroll.slice(1,4))bead(s*a,y,z+22,10,cream)
    curve([[s*309,511,-59,0,bronze],[s*331,499,-66,16,gold],[s*351,447,-62,7,bronze],
      [s*352,427,-61,14,gold],[s*353,407,-60,9,brass],[s*355,359,-61,29,gold],
      [s*355,355,-61,0,bronze]],7)
    // Gold passementerie follows the curved sides below each bolster.
    for(const [a,y,z,r] of [[312,310,-23,15],[318,363,-23,16],[310,420,-23,15]]){
      curve([[s*(a-25),y,z,0,brass],[s*a,y,z,r,gold],[s*(a+6),y,z,r*.68,bronze],
        [s*(a+8),y,z,0,cream]],6,up)
    }
    for(const i of [-1,1]){
      const X=s*306
      curve([[X-s*42,315,i*73,0,brass],[X,335,i*71,8,brass],
        [X+s*8,374,i*71-13,13,gold],[X,417,i*71-22,9,gold],[X-s*30,449,i*71-23,0,bronze]],6)
    }
    // Cabriole legs. All twelve gilt toes bear on the same plane.
    for(const z of [-124,117]){
      const a=z>0?1:-1
      curve([[s*218,275,z,0,bronze],[s*249,247,z,43,gold],[s*269,206,z,37,brass],
        [s*249,163,z,29,gold],[s*234,123,z,24,brass],[s*239,81,z,20,gold],
        [s*261,52,z+11*a,33,gold],[s*269,34,z+22*a,31,brass],[s*269,21,z+24*a,0,bronze]],7)
      for(let i=-1;i<=1;i++){
        const X=s*267+i*29,Z=z+37*a
        curve([[X,0,Z,0,bronze],[X,0,Z,19,brass,16],[X,25,Z,27,gold,18],
          [X,47,Z-8*a,19,gold,16],[X,56,Z-13*a,0,bronze]],7)
      }
    }
  }

  // A split tongue curls out in front of the seat. Narrow gold piping
  // follows its bevel and a sprig of embroidery curls across the velvet.
  const tongue=[[0,381,6,0,0],[0,398,58,74,33],[0,405,115,92,39],[6,399,168,94,38],
    [17,379,215,86,34],[33,341,251,81,31],[48,288,270,79,27],[63,251,280,72,24],
    [72,232,285,49,18],[77,223,287,0,0]]
  sweep(tongue.map(([x,y,z,r,w])=>[v(x,y,z),r,ruby,w]),20,right,(q,N,c,i,j)=>{
    const mid=j===5
    if(mid){q.y-=i<5?12:0;q.z-=i>=5?12:0}
    return vertex(q,mid?wine:j===0||j===10?gold:(j===3||j===7)?blush:c,.9+.23*N.y+.19*N.z)
  })
  const twig=[[22,369,243],[43,340,271],[53,307,289],[66,273,300],[74,250,296]]
  curve(twig.map(([x,y,z],i)=>[x,y,z,i&&i<4?5:0,gold]),6)
  for(const s of [-1,1]){
    for(const [x,y,z] of [[52,314,286],[63,283,296],[72,255,294]]){
      curve([[x+s,y,z-11,0,brass],[x+s*14,y+3,z+6,5,gold],
        [x+s*28,y+10,z+6,7,gold],[x+s*34,y+19,z-4,0,cream]],5)
    }
  }
  return finish(.764,1,.503)
}
