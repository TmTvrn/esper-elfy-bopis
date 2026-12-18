// Fume, Gallery 761. An incense spirit in a bell-trimmed vest.
// Smoke escapes through the vents in a three-footed celadon burner.
import {v,up,front,ring,sculpt} from './cast-loft.js'

const {cos,sin,max,abs,PI}=Math
const clay=0x89ada4,glaze=0xc2d4bf,jade=0x6f9588,shadow=0x405550,
  pearl=0xfff6de,honey=0xe4b766,silver=0xdfd5b0,brass=0xb58038,
  gilt=0xffda7e,bronze=0x855127,rust=0x563821,umber=0x392721,
  navy=0x21263e,ink=0x0f192d,indigo=0x384260,olive=0x99ab76,
  cherry=0xb4231e,scarlet=0xec4828,wine=0x61161b,black=0x140f1b,
  coal=0x292535,blue=0x71768f,sage=0xadabb8,ash=0xdbccc6,
  dusk=0x565468,rose=0xe9ba99,flame=0xff7025,amber=0xffb33f,
  fire=0xffef9c,white=0xfffaff

export function fumeCast(){
  const {vertex,loft,sweep,finish}=sculpt()
  const q=(x,y,z)=>v(x,611+.109*z-y,z).applyAxisAngle(up,.26)
  function paint(p,n,c,i,j){
    const spec=max(0,.52*n.y+.77*n.z-.39*n.x)**21
    return vertex(p,c,.78+.24*n.z+.17*n.y-.15*n.x+.16*sin(i*2.53+j*3.53),.34*spec)
  }
  const line=(rows,n=8)=>sweep(rows.map(([x,y,z,r,c,w=r])=>
    [q(x,y,z),r,c,w]),n,front,paint)
  function cord(path,r,c,d=c,n=5){
    line(path.map(([x,y,z],i)=>[x,y,z,i&&i<path.length-1?r:0,i%2?c:d]),n)
  }
  function bowl(x,z,rows,n=14){
    loft(rows.map(([y,w,d,c,k=0],i)=>w?
      ring(n,(a,j)=>{
        const u=sin(a),f=cos(a)
        return paint(q(x+w*u,y+k*u,z+d*f),v(u,0,f),c,i,j)
      }):[vertex(q(x,y,z),c)]))
  }
  function knob(x,y,z,r,c,d){
    line([[x,y+r,z,0,d],[x,y+r*.58,z,r*.79,d],[x,y,z,r,c],
      [x,y-r*.72,z,r*.71,c],[x,y-r,z,0,d]],7)
  }

  // The three little cabriole feet finish in gilded spirals.
  for(const a of [-1.04,1.08,PI]){
    const u=sin(a),f=cos(a),x=374+u*99,z=-43+f*89
    const foot=[[vertex(q(x,611+.109*z,z),bronze)]]
    for(const [i,[l,r,k,c]] of [[0,11,0,bronze],[5,17,0,honey],[14,17,3,glaze],
      [25,14,9,jade],[42,15,10,clay],[56,25,6,glaze],[73,26,13,jade],
      [84,18,21,shadow]].entries()){
      foot.push(ring(10,(t,j)=>{
        const b=sin(t),w=cos(t),Z=z-k*f+r*w
        return paint(q(x-k*u+r*b,611-l+.109*Z,Z),v(b,0,w),c,i,j)
      }))
    }
    foot.push([vertex(q(x-u*27,515,z-21*f),jade)])
    loft(foot)
    const U=x+2*u,V=z+(f<0?9:17)*f
    knob(U,551,V+7*f,14,brass,bronze)
    knob(U+3*u,550,V+12*f,12,clay,honey)
    knob(U+6*u,550,V+23*f,6,honey,bronze)
  }
  bowl(376,-42,[[564,0,0,shadow],[555,67,66,jade],[542,96,93,clay],
    [520,116,111,glaze],[497,123,118,clay],[479,119,114,glaze],
    [465,104,101,jade],[454,99,96,shadow],[448,102,97,honey],[444,0,0,bronze]],22)

  // A bevelled lid. Two courses of vents have dark centres and gold
  // rims. Five pale wisps thicken into the trunk of the spirit.
  bowl(378,-42,[[454,0,0,shadow],[452,102,99,bronze],[448,109,105,brass],
    [445,111,107,silver],[439,108,104,jade],[435,108,104,honey],
    [430,104,100,glaze],[409,80,77,clay],[398,54,52,glaze],[394,0,0,jade]],24)
  for(const [n,r,y,w] of [[13,81,412,9],[8,51,399,7]]){
    for(let j=0;j<n;j++){
      const a=(j+.3)*2*PI/n,u=sin(a),f=cos(a),x=378+r*u,z=-42+r*.97*f
      line([[x-8*u,y+14,z-8*f,0,bronze],[x,y,z,w*1.19,brass],
        [x+1*u,y-2,z+f,w,silver],[x+1*u,y-3,z+1*f,w*.86,black],
        [x+2*u,y-4,z+2*f,0,coal]],7)
    }
  }

  // A braided red cord, two loops and two separate tassels.
  for(let k=0;k<2;k++){
    loft(ring(26,(a,j)=>ring(6,(b,i)=>{
      const r=106+5*cos(b)
      return vertex(q(376+r*sin(a),458+9*k+5*sin(b)+6*cos(a),-42+r*.98*cos(a)),
        (j+i)%4===2?scarlet:(j-i)%3?cherry:wine,.83+.2*cos(a)+.18*sin(b))
    })),true)
  }
  knob(392,469,67,10,cherry,wine)
  for(const s of [-1,1]){
    cord([[393+s,466,61],[392+7*s,462,73],[392+15*s,461,75],
      [392+20*s,468,72],[392+17*s,476,72],[392+8*s,476,77],[392+2*s,470,71]],3,cherry,scarlet)
    const x=392+s*14,h=5*s
    cord([[391+s,463,62],[392+5*s,473,74],[x,492+h,81],[x,519+h,85],[x,533+h,86]],
      3.5,cherry,wine)
    bowl(x,86,[[536+h,0,0,bronze],[533+h,9,9,brass],[528+h,10,10,bronze],
      [520+h,10,10,gilt],[515+h,6,6,bronze],[512+h,0,0,silver]],8)
    const tassel=[[vertex(q(x,577+h,90),wine)]]
    for(const [i,[y,r,c]] of [[584,19,wine],[572,17,cherry],[551,10,wine],[532,7,scarlet]].entries()){
      tassel.push(ring(12,(a,j)=>vertex(
        q(x+sin(a)*r+s*(584-y)*.056,y+h+3*sin(a*5),87+r*cos(a)),
        j%2?c:cherry,.74+.23*cos(a)+.25*cos(i+j*3.1))))
    }
    tassel.push([vertex(q(x,523+h,84),wine)])
    loft(tassel)
  }

  // Each ridge of the smoke winds as it grows. Preserve the pale,
  // backlit contours along the outside of the curl.
  function smoke(rows,n=10){
    sweep(rows.map(([x,y,z,r,c,w=r])=>[q(x,y,z),r,c,w]),n,front,(p,N,c,i,j)=>{
      const t=sin(j*2.58+i*1.36),f=abs(N.z)
      const edge=f<.3
      return vertex(p,edge?ash:c,.74+.28*N.y-.1*N.x+.17*t+.16*N.z,edge?.17:0)
    })
  }
  for(const [i,[x,y,z]] of [[329,410,22],[349,399,-4],[370,414,35],
    [410,400,-10],[405,411,32]].entries()){
    smoke([[x,y+16,z,0,blue],[x,y,z,7,sage],[x+6,y-13,z+3,9,ash],
      [x+1,y-24,z+2,8,sage],[x-4,y-35,z+i*2,9,blue],[377+i*3,344,-19,14,dusk],[386,310,-28+i,0,blue]],6)
  }
  smoke([[371,391,-33,0,dusk],[355,355,-41,35,sage],[376,330,-38,41,blue],
    [398,306,-32,54,dusk],[396,273,-31,59,blue],[386,245,-36,63,dusk],
    [388,226,-34,57,sage],[392,205,-33,40,blue],[402,179,-32,36,sage],
    [424,134,-22,0,dusk]],13)
  smoke([[350,349,-7,0,blue],[337,330,1,28,sage],[351,309,17,26,dusk],
    [384,305,26,20,sage],[414,301,19,15,blue],[415,278,18,0,ash]],8)

  // The two hands rise and fall like smoke itself.
  smoke([[369,222,-31,0,coal],[334,218,-27,33,blue],[299,225,-22,31,dusk],
    [269,236,-17,29,sage],[252,230,-15,31,blue],[241,216,-14,27,sage],[238,195,-8,24,sage],
    [232,158,3,21,blue],[227,144,8,20,sage],[219,133,12,22,sage],[201,129,22,19,ash,24],
    [173,134,36,19,blue,30],[146,133,46,0,ash]],11)
  for(const [x,y,z] of [[106,180,42],[133,198,50],[162,180,59],[199,187,75]]){
    smoke([[x>180?190:175,132,x>180?21:z-12,0,blue],[x+(x<150?28:10),128,z-21,12,ash],
      [x+12,146,z-9,10,sage],[x+6,y-21,z,8,ash],[x+9,y-11,z+2,5,sage],
      [x,y,z+8,0,pearl]],7)
  }
  smoke([[414,231,-46,0,coal],[445,247,-48,25,dusk],[466,275,-51,24,sage],
    [504,299,-41,28,blue],[516,312,-39,28,blue],[522,328,-31,26,sage],[510,352,-20,23,blue],
    [491,373,-7,19,ash],[468,390,8,21,sage],[446,392,19,0,blue]],10)
  for(const [x,y,z] of [[420,423,50],[439,439,54],[466,439,53],[483,434,38]]){
    smoke([[476,378,z-36,0,blue],[467,391,z-17,12,sage],
      [x+8,401,z-8,9,ash],[x+1,y-15,z,7,sage],[x,y,z+2,0,pearl]],7)
  }

  smoke([[278,208,-37,0,dusk],[269,235,-10,22,sage],[251,254,-3,23,blue],
    [231,257,-7,19,sage],[218,240,-9,13,ash],[224,214,-22,0,rose]],9)
  smoke([[256,221,-8,0,sage],[251,213,10,12,blue],[255,189,6,11,dusk],
    [244,173,3,9,sage],[224,152,12,6,ash],[216,116,21,0,blue]],7)
  smoke([[464,260,-53,0,sage],[476,286,-27,18,blue],[500,292,-13,17,sage],
    [517,308,-17,14,blue],[524,329,-21,9,ash],[517,352,-14,0,sage]],8)

  // Two lined panels flare over the hips. The brocade is broken up
  // with scattered flecks of brass and little bells along each edge.
  for(const s of [-1,1]){
    const hem=[[vertex(q(383+59*s,318,2),ink)]]
    for(const [i,[y,x,w,z,d,c]] of [[344,66,31,1,47,bronze],[339,65,33,1,49,honey],
      [332,62,34,2,50,indigo],[301,53,30,1,49,navy],[266,50,25,-6,51,indigo],
      [227,45,27,-7,54,navy],[207,46,27,-11,51,brass],[198,43,23,-15,45,indigo]].entries()){
      hem.push(ring(15,(a,j)=>{
        const u=sin(a),f=cos(a)
        const side=j===3||j===11
        const k=side?brass:(j+i*3)%7===1?bronze:c
        return vertex(q(384+x*s+w*u,y-14*s*u-9*(1-f),z+d*f),k,.89+.23*f-.18*u)
      }))
    }
    hem.push([vertex(q(390+s*39,190,-24),rust)])
    loft(hem)
    // Gilt edging and three diamond motifs on each panel.
    cord([[383+42*s,204,24],[385+24*s,224,35],[385+26*s,259,26],
      [386+28*s,289,31],[386+32*s,321,37],[386+39*s,341,31]],2,silver,brass)
    for(const [j,[l,y,z]] of [[46,236,43],[51,269,45],[56,302,50]].entries()){
      const x=384+s*l
      cord([[x,y-19,z-14],[x+2*s,y-12,z-1],[x+12*s,y,z-3],
        [x+4*s,y+12,z-1],[x-7*s,y+18,z-13]],2.4,brass,honey)
      cord([[x+1,y-16,z-11],[x-6*s,y-7,z+1],[x-13*s,y+2,z-2],
        [x-6*s,y+12,z+1],[x+4*s,y+19,z-11]],2,j===1?gilt:honey,bronze)
      line([[x,y,z-9,0,rust],[x,y,z+2,5,bronze],[x,y,z+5,0,gilt]],5)
    }
    for(let j=0;j<5;j++){
      const a=j*.74-1.37,u=sin(a),f=cos(a)
      const x=384+s*65+32*u,y=337-14*s*u-8*(1-f),z=2+47*f
      cord([[x-u*8,y-18,z-8],[x,y-3,z],[x,y+8,z+2],[x,y+18,z+3]],2.3,bronze,gilt)
      knob(x,y+16,z+3,8,brass,gilt)
    }
  }
  bowl(394,-31,[[226,0,0,bronze],[224,40,37,bronze,9],[219,51,44,honey,10],
    [215,48,42,rust,10],[200,48,41,bronze,11],[185,55,43,rust,13],
    [179,57,45,silver,13],[180,49,39,rust,12],[193,0,0,rust]],16)
  line([[376,202,4,0,umber],[389,207,11,6,olive],[401,210,14,7,glaze],
    [412,212,13,6,olive],[427,215,1,0,clay]],6)
  knob(401,210,19,6,olive,glaze)
  for(const [x,y,z] of [[397,274,25],[388,279,21],[404,263,20]]){
    line([[x-3,y,z-19,0,bronze],[x,y,z-11,23,wine],[x+1,y,z,19,flame],[x+3,y,z+4,14,amber],
      [x+4,y+1,z+8,8,fire],[x+5,y,z+12,0,white]],8)
  }

  smoke([[381,341,-20,0,dusk],[375,323,21,20,blue],[385,311,33,15,sage],
    [399,300,39,13,rose],[415,296,35,10,ash],[424,278,30,5,sage],[412,268,27,0,flame]],9)
  smoke([[416,277,24,0,flame],[407,258,25,13,rose],[393,247,18,14,blue],
    [385,235,18,11,sage],[384,220,12,8,blue],[394,210,-4,0,dusk]],8)

  // Slitted eyes and a streak of embers under a crest blown to the right.
  smoke([[392,210,-34,0,blue],[399,185,-33,37,dusk],
    [405,166,-29,56,sage],[415,149,-28,77,blue,88],[424,129,-25,74,dusk,95],
    [439,104,-29,67,blue,91],[448,83,-34,56,sage,72],
    [450,61,-26,41,dusk],[436,39,-21,26,sage],[443,25,-17,0,ash]],16)
  for(const [x,y,z,r] of [[356,150,-8,28],[369,119,-13,38],[380,90,-15,32],
    [403,88,8,33],[433,82,21,33],[477,130,5,39],[489,100,-14,43],
    [506,91,-21,31],[422,155,-57,46],[474,97,-72,30]]){
    smoke([[x-25,y+35,z-20,0,dusk],[x-14,y+18,z,r*.72,blue],
      [x,y,z+5,r*.91,sage],[x+15,y-14,z+5,19,ash],[x+18,y-32,z-2,0,sage]],8)
  }
  smoke([[402,112,-8,0,dusk],[425,90,9,28,blue],[452,66,18,27,sage],
    [440,46,19,22,blue],[459,34,23,17,ash],[486,34,22,13,sage],
    [502,26,16,8,ash],[502,15,14,6,pearl],[510,10,13,6,rose],
    [523,9,11,5,ash],[548,28,13,5,rose],[561,32,14,4,ash],[571,32,15,4,ash],
    [582,24,13,3,pearl],[576,14,11,4,ash],[581,10,11,3,sage],[591,10,10,3,pearl],[609,15,12,2,ash],[614,28,11,0,rose]],8)
  smoke([[340,145,-2,0,dusk],[358,162,9,17,blue],[379,168,19,15,sage],
    [394,176,23,13,ash],[398,191,17,10,blue],[394,207,5,0,ash]],9)
  smoke([[404,194,-3,0,coal],[416,175,28,15,blue],[448,165,36,17,sage],
    [461,148,32,13,dusk],[479,138,29,12,blue],[503,140,15,0,ash]],9)
  smoke([[348,135,2,0,dusk],[351,120,8,18,blue],[363,97,16,16,sage],
    [372,77,19,11,ash],[389,70,16,6,rose],[403,78,-6,0,ash]],7)
  smoke([[468,112,-64,0,blue],[493,117,-33,34,dusk],
    [508,99,-9,25,sage],[515,83,-6,19,ash],[502,72,-2,13,rose],
    [490,57,-6,6,ash],[502,44,-8,0,sage]],10)
  smoke([[395,142,-47,0,blue],[408,129,-78,29,dusk],
    [431,113,-97,33,blue],[456,89,-96,29,sage],[455,66,-81,13,dusk],
    [445,42,-58,0,ash]],9)
  for(const [x,y,z] of [[378,131,49],[441,140,50]]){
    line([[x-12,y-5,z-19,0,coal],[x-6,y-2,z-4,6,black],
      [x,y,z+1,6,coal],[x+8,y+1,z-2,5,black],[x+16,y-6,z-12,0,dusk]],6)
    knob(x,y,z+6,3,amber,flame)
  }
  line([[366,136,31,0,dusk],[380,145,49,3,coal],[394,151,52,3,bronze],
    [401,150,52,3,flame],[411,154,51,4,amber],[421,155,48,2,flame],
    [436,154,37,0,coal]],6)

  // Five open smoke rings and a curled end under the middle fingertip.
  for(const [i,[x,y,z,w,h,r]] of [[122,477,99,94,74,21],[128,356,86,81,52,16],
    [138,278,73,49,30,11],[149,230,65,31,18,8],[161,201,60,19,11,5],
    [168,182,63,13,7,3]].entries()){
    loft(ring(i<2?32:16,(a,j)=>ring(8,(b,k)=>{
      const u=cos(a),f=sin(a),g=b+a*5,t=r*(1+.08*sin(g*3)+.09*sin(a*7))
      const p=q(x+(w+t*cos(b))*u+.12*r*sin(3*a),
        y-(h+t*cos(b))*f-.21*r*u,z-t*sin(b)+.32*r*sin(2*a))
      return vertex(p,k===6?ash:k===2?blue:sage,.94-.21*u+.15*f+.26*sin(g*3)+.16*sin(j*.89))
    })),true)
  }
  return finish(.896268,1,.443922)
}
