// Veil, Gallery 754. Four curtains of light fall from the fingers.
// The same ripples cross the long train and the silver-edged gown.
import {Color} from 'three'
import {v,front,up,ring,sculpt} from './cast-loft.js'

const {sin,cos,PI,max,abs}=Math
const indigo=0x251651,nap=0x3c2a74,fold=0x161239,lining=0x145347,
  silver=0xc8bfcd,pearl=0xfef8ed,tin=0x76698d,shadow=0x312a45,
  plum=0x652787,pink=0xff73cd,magenta=0xca379a,blush=0xffb4df,
  iris=0x6737a6,amethyst=0xa85afb,lilac=0xd693ff,blue=0x4656a0,
  dusk=0x343673,glaze=0x9195df,ice=0xb8faff,teal=0x139caa,
  stream=0x2ffbed,sea=0x186775,fern=0x26725b,green=0x5efa93,
  mint=0xbdffd5,light=0xfcffff

export function veilCast(){
  const {vertex,loft,sweep,stitch,finish}=sculpt()
  const q=(x,y,z)=>v(x,632-y,z).applyAxisAngle(up,.056)
  const paint=(p,n,c,i,j)=>vertex(p,c,.68+.25*n.y-.21*n.x+.22*n.z+.12*cos(i*3.1+j*2.86),
    .27*max(0,-.48*n.x+.68*n.y+.55*n.z)**11)
  const line=(rows,n=6,axis=front)=>sweep(rows.map(([x,y,z,r,c,w=r])=>
    [q(x,y,z),r,c,w]),n,axis,paint)
  function round(x,y,z,r){
    loft([[vertex(q(x,y+r,z),shadow)],ring(7,a=>vertex(q(x+r*sin(a),y+.31*r,z+r*cos(a)),tin)),
      ring(7,a=>vertex(q(x+.89*r*sin(a),y-.39*r,z+.89*r*cos(a)),silver,.84-.3*sin(a))),
      [vertex(q(x,y-r,z),pearl)]])
  }
  // Twist a flattened oval through the guiding points, shifting the
  // bright band from edge to edge as each fold turns to the light.
  const tone=new Color(),tint=new Color()
  function silk(start,rows,end,colors,n=7,phase=0){
    const cloth=[[vertex(q(...start),colors[0][1])]]
    for(const [i,[x,y,z,w,d,a,k=0]] of rows.entries()){
      const [dark,bright,edge]=colors[Math.floor(i*colors.length/rows.length)]
      cloth.push(ring(n,t=>{
        const u=cos(t),h=sin(t),f=max(0,cos((i*.544+u*.48+phase)*PI))
        const X=x+w*u*cos(a)-d*h*sin(a)
        const Y=y+k*u,Z=z+d*h*cos(a)+w*u*sin(a)
        const rim=abs(u)>.89
        return vertex(q(X,Y,Z),tone.set(dark).lerp(tint.set(rim?edge:bright),
          .07+(rim?.92:.82)*f),.74+.18*abs(u)+.12*sin(t+i*.67),rim?.19*f:0)
      }))
    }
    cloth.push([vertex(q(...end),colors.at(-1)[2])])
    loft(cloth)
  }

  for(const s of [-1,1]){
    const near=s<0,x=near?315:351,z=near?28:-39
    line([[345+s*8,280,z-9,0,shadow],[338+s*14,346,z-5,18,indigo],
      [x+3,424,z,16,dusk],[x,462,z+2,19,blue],[x-1,503,z+3,15,dusk],
      [x,553,z,10,blue],[x,582,z,11,dusk],[x+4*s,605,z+4,0,indigo]],8)
    const a=near?-.58:1.02
    const foot=(u,h,d)=>q(x+u*cos(a)+d*sin(a),h,z-u*sin(a)+d*cos(a))
    const shoe=[[vertex(foot(0,632,23),shadow)]]
    for(const [i,[y,b,w,d,c]] of [[632,19,11,32,shadow],[626,24,16,48,tin],
      [622,24,17,51,silver],[618,24,18,51,pearl],
      [610,21,17,42,tin],[600,13,15,32,blue],[586,2,13,15,indigo]].entries()){
      shoe.push(ring(9,(a,j)=>{
        const t=sin(a),f=cos(a),k=f>0?1-f*.41:1
        return vertex(foot(t*k*w,y+(i>3?5*f:0),b+d*f),c,
          .77+.17*f-.24*t+.12*sin(a*2+i),j===8&&i===3?.35:0)
      }))
    }
    shoe.push([vertex(foot(0,578,1),dusk)])
    loft(shoe)
    for(const k of [-1,1]){
      sweep([[foot(k,608,31),0,dusk],[foot(6*k,598,34),2.2,indigo],
        [foot(16*k,595,36),2.5,nap],[foot(21*k,599,41),2.4,indigo],
        [foot(15*k,604,43),2.1,nap],[foot(k,602,38),0,fold]],5,up,paint)
    }
  }

  // The back panel of the gown is green inside and indigo outside.
  // Bring the front corners down to a point and turn up the collar.
  const gown=[]
  for(const [i,[x,y,z,w,d,a,k]] of [[316,559,-18,123,70,.637,1],
    [316,548,-18,121,69,.646,.98],[324,484,-15,107,66,.596,.83],
    [331,419,-12,91,60,.61,.6],[336,352,-8,78,55,.6,.42],
    [341,287,-4,67,49,.57,.25],[346,227,1,47,44,.74,.12],
    [352,183,-1,50,46,.55,.08],[354,141,0,56,44,.48,0],
    [356,121,-1,45,37,.38,0],[355,102,-3,40,36,.47,0],
    [354,84,-3,43,36,.65,0]].entries()){
    const row=[]
    for(let j=0;j<42;j++){
      const inner=j>20,u0=inner?41-j:j
      const t=u0===0?0:u0===1?.008:u0===19?.992:u0===20?1:(u0-1)/18
      const b=a+t*(PI-a)*2
      const f=sin(b),u=cos(b),r=cos(9*b+.39*i)
      const wisp=6*r*k-(inner?7:0),edge=u0<=1||u0>=19
      const c=i===0||i>=10||edge?(i+j)%2?silver:tin:inner?lining:
        j%2?indigo:r>0?nap:fold
      const h=y+k*(21*u-14*f+7*r)+(i>9?9*u-6*f:0)
      const gain=(inner?.57:.81)+.2*r-.11*f+.12*cos(j*2.3+i)
      row.push(vertex(q(x+(w+wisp)*f,h,z+(d+wisp)*u),c,gain))
    }
    gown.push(row)
  }
  loft(gown)
  for(const row of [gown[0],gown.at(-1)]){
    const face=row.slice(0,21),back=row.slice(21).reverse()
    if(row===gown[0])stitch(back,face)
    else stitch(face,back)
  }

  // The dancing train is divided into two pleats. The third flame of
  // light runs down the centre of the open gown, between the chains.
  const sky=[[plum,magenta,pink],[iris,amethyst,lilac],[dusk,amethyst,lilac],
    [sea,stream,mint],[lining,green,mint]]
  for(const s of [-1,1]){
    const x=370+s*13,z=-52+s*13
    silk([365+s*6,7,-6],[[x-10,16,-12,16,18,-.08],[x-7,31,-16,25,21,-.29],
      [x+7,57,-22,31,29,.14],[x+15,89,z+9,35,26,.64],
      [x+20,126,z,33,26,.37],[x+30,172,z,33,26,-.41],
      [x+41,206,z+2,32,26,-.91,7],[x+42,233,z+4,29,24,-.68,10],[x+43,262,z+6,32,20,-.26,13],
      [x+45,294,z+8,37,19,.35,12],[x+57,329,z+11,41,19,.41,15],[x+63,355,z+13,40,16,.09,20],
      [x+58,382,z+7,35,18,-.29,19],[x+48,409,z+5,29,15,-.82,17],[x+44,432,z+3,29,12,-.55,15],
      [x+47,452,z,26,9,-.08,10],[x+41,485,z-4,19,8,.44,6]],
      [x+25,509-s*7,z-6],sky,8,s*.14)
  }
  silk([348,107,8],[[351,134,21,26,26,-.12],[350,167,22,39,27,.16],
    [346,197,19,35,27,-.42],[343,231,17,33,28,-.25],
    [343,262,12,36,28,.56],[342,296,13,40,30,.31],
    [339,334,25,41,29,-.31,-9],[336,364,31,41,25,-.57,-12],
    [329,397,36,37,23,.23,-14],[325,431,42,30,22,.84,-16],
    [325,466,46,23,20,.5,-9],[318,495,52,19,14,-.35,-11]],
    [305,526,57],[[iris,glaze,ice],[dusk,teal,ice],[sea,stream,ice],
      [lining,green,mint],[fern,green,mint]],11,.1)
  line([[349,147,9,0,dusk],[350,119,10,21,blue],[355,96,14,14,iris],
    [357,69,13,18,amethyst],[361,53,7,0,dusk]],8)

  // Three silver festoons. The upper chains dip towards the right.
  for(const [i,[x,y,z,w]] of [[355,146,44,24],[351,184,44,28],[346,228,38,34]].entries()){
    for(const s of [-1,1])round(x+s*w,y+3*s,z,6.4)
    const chain=[[q(x-w,y-4,z-4),0,shadow]]
    for(let j=0;j<13;j++){
      const t=j/6-1
      chain.push([q(x+t*w,y+3*t+(1-t*t)*(13+i*2),z+(1-t*t)*20),
        j%2?2.4:2.9,j%2?pearl:tin])
    }
    chain.push([q(x+w,y+4,z-4),0,shadow])
    sweep(chain,4,front)
  }

  // The face is a coloured lens with just three slivers of light.
  const head=[[vertex(q(352,94,33),plum)]]
  for(const [i,[x,y,z,w,d,c]] of [[355,86,29,14,16,plum],[357,74,23,24,25,iris],
    [359,54,16,32,33,dusk],[362,36,10,33,32,iris],[365,21,4,27,26,amethyst],
    [367,11,0,15,18,glaze]].entries()){
    head.push(ring(13,(a,j)=>{
      const f=sin(a),t=cos(a)
      return vertex(q(x+w*f,y+4*f,z+d*t),j===2||j===3?i>3?pink:plum:c,
        .86+.17*t-.12*f+.17*cos(i*2.8+j),.21*max(0,cos(a*2-i*.44))**7)
    }))
  }
  head.push([vertex(q(368,7,-2),ice)])
  loft(head)
  for(const s of [-1,1]){
    const x=357+13*s
    line([[x+4,30,30,0,iris],[x+2,37,40,3,lilac],
      [x,47,46,3,light],[x-2,58,47,2.8,pearl],
      [x-4,69,43,2,lilac],[x-5,73,32,0,plum]],6)
  }
  line([[337,73,33,0,plum],[345,75,46,2.9,magenta],
    [354,76,50,3.7,blush],[362,75,47,2.8,pink],[369,72,36,0,iris]],6)

  // Silver piping encloses two opal shoulders.
  for(const s of [-1,1]){
    const x=345+43*s
    line([[x-s*26,148,1,0,dusk],[x-s*13,140,2,25,indigo],
      [x-s*4,140,3,28,silver],[x,140,3,28,pearl],
      [x+s*3,140,3,25,tin],[x+s*2,140,3,0,nap]],10)
  }
  line([[324,138,1,0,indigo],[302,137,3,18,plum],[289,142,5,15,glaze],
    [267,153,8,13,blue],[249,163,13,12,ice],[239,166,16,0,teal]],8)
  line([[253,173,11,0,blue],[244,162,14,12,glaze],[234,149,18,13,blue],
    [219,123,23,11,glaze],[205,97,29,9,ice],[198,90,33,9,blue],
    [183,92,38,0,dusk]],8)
  line([[379,126,0,0,plum],[389,146,6,18,iris],[403,172,13,15,blue],
    [416,201,23,13,teal],[420,217,30,11,glaze],[421,230,33,0,blue]],8)
  line([[421,229,22,0,dusk],[420,222,34,11,teal],[417,211,42,12,glaze],
    [406,192,53,9,ice],[395,188,58,7,glaze],[383,187,62,0,dusk]],7)

  line([[206,91,31,0,blue],[196,90,34,8,glaze,10],
    [177,94,36,8,ice,11],[165,96,37,7,stream,9],[156,98,36,0,teal]],7)
  const fingers=[[134,93,19],[145,114,31],[161,104,43],[171,117,54]]
  for(const [i,[x,y,z]] of fingers.entries()){
    line([[183+i,93,35,0,blue],[173,95,33+i*4,5,ice],
      [(x+174)*.5,99+(y-99)*.44,z-2,4.3,mint],[x,y,z,3.9,green],[x-4,y+1,z,0,mint]],6)
  }
  line([[411,194,49,0,teal],[403,191,54,8,ice],
    [388,187,61,9,glaze],[380,188,64,7,stream],[371,191,66,0,teal]],7)
  for(let j=0;j<4;j++){
    const x=360+j*4,y=188+5*j,z=72-3*j
    line([[393+j,187,59,0,teal],[384+j,187+j*2,63,4,ice],
      [x+11,y-4,z,3.3,mint],[x,y,z,2.9,green],[x-3,y+1,z-1,0,mint]],5)
  }

  // Four silk ribbons ripple independently as the hand turns down.
  // Their tips separate again where the last fold catches the light.
  const aurora=[[fern,green,mint],[sea,stream,ice],
    [iris,amethyst,lilac],[magenta,pink,blush]]
  for(const [i,[x,y,z]] of fingers.entries()){
    const u=95+28*i,d=8+i*14
    silk([x,y,z],[[x-4,y+15,z,4,3,.09],
      [x+(u-x)*.41,149,z-1,7,4,.26],[x+(u-x)*.71,172,z-3,12,4,.34],
      [u+5,195,d-4,15,5,.22],[u,214,d-8,16,6,-.14,1],
      [u-2,234,d-6,16,6,-.57,4],[u,255,d-1,17,6,-.85,6],
      [u+5,275,d+4,17,6,-.61,8],[u+9,294,d+7,17,6,-.26,7],
      [u+10,308,d+8,18,7,.13,3],[u+7,321,d+6,19,7,.49,-6],
      [u-4,335,d+1,21,7,.81,-12],[u-11,345+6*i,d-3,22,6,.66,-8],
      [u-17,359+9*i,d-7,20,5,.39,-4],[u-16,374+11*i,d-11,18,4,.15,4],
      [u-7,384+12*i,d-14,11,3,-.05,4]],
      [u+6,397+13*i,d-23],[aurora[i]],7,i*.36)
  }
  // A pink reflection falls from the crown onto the temple.
  line([[362,12,3,0,iris],[375,14,17,3,lilac],[384,24,24,4,pink],
    [390,38,20,3.5,blush],[394,53,13,3,magenta],[393,68,-5,0,plum]],5)
  return finish(.71523,1,.29511)
}
