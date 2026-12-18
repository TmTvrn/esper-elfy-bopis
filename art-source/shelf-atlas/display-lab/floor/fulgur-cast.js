// Fulgur, Gallery 777. Lightning trapped in glass, with a miner's
// stitched apron, copper boots and forked tubes crusted with sand.
import {v,up,front,right,ring,sculpt} from './cast-loft.js'

const {sin,cos,max,PI}=Math
const boot=0x37303b,tar=0x191620,rubber=0x24212a,leather=0x504653,
  ash=0x746875,smoke=0x635e67,iron=0x363341,silk=0x99919c,
  copper=0xac5d47,rust=0x7c3d31,bronze=0xf09468,rose=0xffba9b,
  sand=0xb99977,clay=0x856956,ivory=0xe7cfab,chalk=0xcbb5a4,
  black=0x17101e,glass=0x684f82,slate=0x545974,silver=0xbac0d4,
  amethyst=0x8846cd,mulberry=0x60298f,ultraviolet=0xb977ff,
  bolt=0xfffaff,spark=0xe1beff

export function fulgurCast(){
  const {vertex,loft,stitch,sweep,finish}=sculpt()
  const q=(x,y,z)=>v(x,627-y,z).applyAxisAngle(up,-.104)
  function paint(p,n,c,i,j){
    const shine=max(0,.74*n.z+.6*n.y-.37*n.x)**14
    const bright=c===slate||c===glass||c===copper
    const k=c===sand||c===clay||c===ivory
    if(k)p.addScaledVector(n,3.6*sin(i*5.61+j*4.18))
    return vertex(p,k&&sin(i*3.71+j*7.26)>.64?chalk:c,
      .76+.2*n.y+.23*n.z-.19*n.x+(k?.31:.18)*cos(i*5.77+j*4.27),
      (bright?.72:.07)*shine)
  }
  const line=(rows,n=7)=>sweep(rows.map(([x,y,z,r,c,w=r])=>
    [q(x,y,z),r,c,w]),n,front,paint)
  const cord=(data,c,r,n=4)=>line(data.map(([x,y,z],i)=>
    [x,y,z,!i||i===data.length-1?0:r,c]),n)

  for(const s of [-1,1]){
    const x=s<0?68:375,z=s<0?-64:48
    const leg=(y,r,c)=>[x+s*(y-600)*(.44+max(0,445-y)*.0013),y,z*(y-310)/290,r,c]
    line([leg(560,0,boot),leg(512,16,glass),leg(485,14,silver),leg(463,16,clay),
      leg(449,19,sand),leg(436,13,slate),leg(420,17,glass),leg(382,19,mulberry),
      leg(339,18,slate),leg(309,0,glass)],8)
    // The boot shaft bends out from the knees, with a folded cuff.
    line([leg(612,0,boot),leg(591,27,boot),leg(569,22,leather),leg(560,26,tar),
      leg(547,21,leather),leg(533,27,rubber),leg(518,23,boot),leg(488,29,leather),
      leg(483,30,boot),leg(477,0,tar)],9)
    const foot=[[vertex(q(x,627,z+12),tar)]]
    for(const [i,[y,w,d,c]] of [[627,32,38,rubber],[617,36,43,tar],
      [610,36,43,leather],[605,35,42,boot],[591,32,37,rubber],
      [580,26,31,leather],[571,19,21,boot]].entries()){
      foot.push(ring(14,(a,j)=>{
        const u=sin(a),f=cos(a),t=f+.78*s*u
        const toe=t>.73&&i>=3&&i<6,r=i<2&&j%2?-3:0
        return vertex(q(x+(w+r)*u+s*f*15,y-i*.89*t,z+9+(d+r)*f),
          toe?i===5?rose:i===3?rust:copper:c,.77+.18*f-.14*u+.21*cos(j*3.68+i))
      }))
    }
    foot.push([vertex(q(x-9*s,559,z),boot)])
    loft(foot)
    line([leg(429,0,slate),leg(442,8,sand),
      [x-59*s,465,z*.79,8,ivory],[x-57*s,492,z*.78,0,clay]],5)
    // Deep rubber lugs interrupt the bright copper toes.
    for(let i=-3;i<=3;i++){
      const a=.453*i,u=sin(a),f=cos(a)
      const X=x+34*u+s*f*15,Z=z+9+41*f
      line([[X-12*u,620,Z-10*f,0,boot],[X,620,Z,6,tar],
        [X+3*u,623,Z+3*f,4,rubber],[X+5*u,624,Z+5*f,0,boot]],4)
    }
  }

  // Dark cloth rises in a scoop under the exposed glass breast.
  const torso=[[vertex(q(181,337,-6),black)]]
  for(const [i,[x,y,w,d,c]] of [[185,312,43,41,glass],[192,288,47,48,glass],
    [208,254,50,48,glass],[226,218,59,53,slate],[241,196,66,49,glass],
    [245,179,46,33,glass],[246,160,25,24,amethyst],[244,139,24,21,glass]].entries()){
    torso.push(ring(12,(a,j)=>{
      const f=cos(a),u=sin(a)
      return paint(q(x+u*w,y+u*9,f*d),v(u,(257-y)/130,f).normalize(),
        f>.7?i%2?amethyst:glass:c,i,j)
    }))
  }
  torso.push([vertex(q(242,130,0),slate)])
  loft(torso)
  const apron=[[vertex(q(209,426,-3),tar)]]
  for(const [i,[x,y,w,d,c]] of [[212,427,104,64,smoke],[211,385,95,70,ash],
    [204,350,77,60,iron],[202,325,59,54,tar],[206,305,58,57,leather],
    [213,285,62,61,boot],[224,260,61,60,rubber],[229,220,57,53,boot]].entries()){
    apron.push(ring(18,(a,j)=>{
      const u=sin(a),f=cos(a),k=5*cos(7*a+.29*i)
      const edge=i<2?-(i?14:26)*u:(i>4?max(0,f-.27)**1.8*[0,0,0,0,0,13,37,78][i]:0)
      return vertex(q(x+(w+k)*u,y+edge+.64*k,(d+k)*f-5),j===0&&i<3?iron:c,
        .75+.16*f-.16*u+.19*cos(i*5.23+j*3.54))
    }))
  }
  apron.push([vertex(q(224,250,-6),tar)])
  loft(apron)
  // A separate fold wraps over the front, with a dropped corner.
  const flap=[]
  for(const [i,[y,w,shift,d,c]] of [[444,47,-16,59,ash],[414,50,-13,66,smoke],
    [371,52,-5,67,boot],[338,53,0,59,iron],[318,49,2,53,tar]].entries()){
    const row=[]
    for(let j=0;j<16;j++){
      const t=(j<8?j:15-j)/3.5-1
      row.push(vertex(q(205+t*w+shift,y+t*(i<2?19:7),
        d-19*t*t+4*sin(9*t+i)-(j>7?9:0)),j>7?tar:c,.8+.24*sin(j*3.77+i)))
    }
    flap.push(row)
  }
  loft(flap)
  for(const edge of [flap[0],flap.at(-1)]){
    const outer=edge.slice(0,8),inner=edge.slice(8).reverse()
    if(edge===flap[0])stitch(inner,outer)
    else stitch(outer,inner)
  }
  loft(ring(28,(a,j)=>ring(6,(b,k)=>{
    const f=cos(a),u=sin(a)
    return vertex(q(201+u*(63+7*cos(b)),323+11*f-9*u+7*sin(b),
      (59+7*cos(b))*f),k===1?bronze:j%2?copper:rust,.83+.16*f-.11*u+.18*sin(b+j))
  })),true)
  for(const s of [-1,1]){
    line([[157,312+s*2,0,0,rust],[144,314+s*5,27,9,copper],[135+s*3,333,41,6,rust],
      [128+7*s,351,46,4,copper],[120+11*s,369,49,0,bronze]],5)
    const buckle=223+s*42
    line([[buckle,236,18,0,rust],[buckle,235,37,9,copper],
      [buckle,234,43,7,bronze],[buckle,232,46,4,tar],
      [buckle,232,47,0,black]],7)
    line([[251+s*12,156,4,0,clay],[245+s*24,174,24,6,copper],
      [239+s*33,191,39,5,rust],[229+s*39,210,44,5,bronze],
      [223+s*43,232,38,6,rust],[220+s*41,242,33,4,copper],[217+s*35,256,6,0,boot]],6)
  }

  // Copper stitches along the dropped edge, and the tiny hand fork
  // tucked into the apron below the belt.
  for(let i=0;i<12;i++){
    const x=243-i*1.52,y=346+i*9.7,z=47+6*sin(i*.28)
    cord([[x-13,y+1,z-11],[x-6,y,z+6],[x+6,y-1,z+5],[x+14,y-3,z-5]],copper,1.6,4)
  }
  line([[219,410,51,0,rust],[223,398,64,2,copper],[234,363,69,3,bronze],
    [239,340,47,0,rust]],5)
  cord([[222,345,66],[223,360,69],[234,367,69],[243,363,68],[249,343,65]],bronze,2.6)

  for(let i=0;i<10;i++){
    const x=145+i*10,y=426+3.95*i,z=57-20*(2*i/9-1)**2
    sweep([[q(x,y-14,z-9),0,rust],[q(x,y-6,z+5),1.9,bronze],
      [q(x,y+3,z+5),1.9,copper],[q(x,y+5,z-8),0,rust]],4,right,paint)
  }
  // A stroke of blue-white lightning climbs the inside of the
  // chest. Shorter branches break away towards the shoulder straps.
  function arc(steps,r){
    sweep(steps.map(([x,y,z],i)=>[q(x,y,z),i&&i<steps.length-1?r:0,spark]),
      5,front,(p,n)=>vertex(p,n.z>.61?bolt:n.z>-.2?ultraviolet:amethyst))
  }
  arc([[170,312,26],[179,296,49],[191,279,52],[213,269,51],[223,243,50],
    [236,234,55],[242,215,55],[251,201,51],[250,177,34],[245,150,18]],3.3)
  for(const path of [
    [[186,286,41],[192,280,53],[185,273,51],[179,261,39]],
    [[213,269,43],[214,267,53],[201,263,50],[193,250,41]],
    [[218,251,48],[222,252,51],[232,249,46],[246,247,31]],
    [[234,228,47],[237,226,55],[221,224,54],[202,211,38]],
    [[241,216,47],[242,216,56],[254,214,49],[270,200,30]],
    [[251,203,45],[251,204,51],[236,198,48],[226,190,29]],
    [[250,189,31],[250,190,43],[258,182,34],[264,166,17]],
    [[202,265,47],[202,263,50],[197,267,49],[187,269,41]],
    [[221,225,49],[218,222,54],[217,216,54],[211,209,42]],
    [[231,247,44],[231,249,47],[235,254,42],[238,259,28]],
    [[253,210,47],[254,213,49],[263,214,44],[278,213,24]],
    [[238,196,41],[237,198,50],[227,201,53],[214,197,41]]
  ])arc(path,1.7)

  // Fulgurite fingers. Each open end bends back down into
  // the tube, exposing the glass beneath its crust of sand.
  function tube(start,end,r,n=7){
    const a=q(...start),b=q(...end),axis=b.clone().sub(a).normalize()
    const u=axis.clone().cross(front).normalize(),f=axis.clone().cross(u)
    const rows=[[vertex(a,clay)]]
    for(const [i,[t,w,c]] of [[.23,1.29,clay],[.49,1,sand],
      [.72,.76,ivory],[.8,.71,slate],[1,.83,silver],
      [1,.55,slate],[.87,.51,black]].entries()){
      rows.push(ring(n,(s,j)=>{
        const h=i<3?1+.15*sin(i*4.93+j*7.81):1
        const N=u.clone().multiplyScalar(cos(s)).addScaledVector(f,sin(s))
        const p=a.clone().lerp(b,t).addScaledVector(N,r*w*h)
        return vertex(p,c,.78+.18*N.z+.14*N.y-.09*N.x+.23*sin(i+j*3.64))
      }))
    }
    rows.push([vertex(a.clone().lerp(b,.82),black)])
    loft(rows)
  }
  line([[224,205,5,0,glass],[192,192,-7,22,slate],[165,182,-16,13,glass],
    [148,178,-20,18,sand],[127,168,-28,14,clay],[111,160,-29,13,slate],
    [96,142,-29,12,silver],[88,122,-25,16,sand],[75,96,-21,12,clay],
    [71,79,-16,17,sand],[67,64,-12,0,clay]],8)
  line([[73,86,-23,0,clay],[60,79,-10,10,sand],[44,70,-8,8,clay],
    [39,52,-1,8,sand],[40,39,8,0,silver]],6)
  line([[70,93,-15,0,sand],[68,78,-9,9,clay],[69,54,-6,9,sand],
    [80,36,-7,8,ivory],[85,24,-4,0,slate]],6)
  tube([73,87,-15],[116,48,7],10,6)
  tube([68,59,-7],[88,13,7],8,6)
  tube([42,68,-7],[39,35,7],8,6)
  line([[260,192,-4,0,slate],[286,192,7,21,glass],[304,198,15,14,slate],
    [317,200,24,18,sand],[333,201,33,11,clay],[350,206,45,21,sand],
    [368,208,56,23,clay],[385,203,66,14,sand],[397,203,76,0,ivory]],8)
  tube([374,205,61],[415,203,87],12)
  tube([345,195,47],[344,242,64],11,6)
  line([[352,202,47,0,clay],[374,219,66,10,sand],
    [383,238,72,9,clay],[374,251,79,8,sand],[363,261,85,0,slate]],6)
  line([[327,203,26,0,slate],[338,190,31,8,sand],
    [355,179,41,6,ivory],[362,182,51,5,glass],[366,190,61,0,sand]],6)
  // Clumps of sintered sand bridge the seams in the glass.
  for(const [x,y,z,r] of [[74,81,-7,10],[89,125,-14,9],[129,163,-21,11],
    [160,176,-9,10],[309,198,28,12],[329,201,42,10],[348,211,65,12],
    [367,203,73,10],[381,211,75,8],[121,467,-20,12],[316,455,37,11]]){
    line([[x-3,y+2,z-r*1.65,0,clay],[x,y,z-r*.57,r,sand],
      [x+1,y-2,z+r*.33,r*.76,clay],[x+2,y-6,z+r,0,ivory]],5)
  }
  // The outer fork of the arc has five separate prongs.
  arc([[403,205,78],[414,203,88],[432,202,91],[451,210,96],[478,200,103],
    [498,215,109],[521,210,114],[535,214,119],[547,211,123]],4.3)
  for(const path of [
    [[532,216,119],[536,211,120],[546,198,125],[564,185,128],[573,170,128],[601,159,132]],
    [[530,214,119],[541,206,124],[572,202,128],[592,193,127],[617,189,131]],
    [[531,213,118],[546,216,124],[570,221,127],[594,217,127],[620,222,128]],
    [[530,210,118],[542,221,122],[561,236,127],[585,240,127],[606,252,131]],
    [[532,208,118],[539,222,121],[552,246,124],[568,255,125],[583,274,129]]
  ])arc(path,2)

  // Broken glass horns, chalky brows and two dark sockets.
  const head=[[vertex(q(244,166,3),clay)]]
  for(const [i,[x,y,w,d,c]] of [[240,153,26,31,sand],[235,143,42,37,clay],
    [230,126,54,43,sand],[224,108,54,45,clay],
    [220,89,48,38,sand],[217,76,34,29,ivory]].entries()){
    head.push(ring(14,(a,j)=>{
      const u=sin(a),f=cos(a),k=4*sin(j*4+i*5.2)
      return paint(q(x+(w+k)*u,y-.42*u*w+k,(d+k)*f+5),v(u,(115-y)/49,f).normalize(),c,i,j)
    }))
  }
  head.push([vertex(q(212,69,3),sand)])
  loft(head)
  tube([198,112,11],[165,73,31],15,8)
  tube([225,94,-3],[204,26,19],15,8)
  tube([201,130,-9],[166,128,3],12,6)
  for(const [x,y,z,r] of [[217,97,45,16],[258,78,34,14]]){
    const eye=[[vertex(q(x-6,y+6,z-27),clay)]]
    for(const [i,[w,d,c]] of [[1.3,-3,clay],[1.21,5,sand],[1,9,ivory],
      [.81,7,black],[.66,3,black],[.29,7,black]].entries()){
      eye.push(ring(9,(a,j)=>vertex(q(x+w*r*cos(a),y-w*r*sin(a),
        z+d-.24*w*r*cos(a)),i>3&&j===1?spark:i>3&&j%3===0?mulberry:c,.84+.2*sin(a))))
    }
    eye.push([vertex(q(x+2,y-1,z+11),black)])
    loft(eye)
  }
  for(const [x,y,z,r] of [[208,142,32,12],[197,127,35,13],[221,151,32,10],
    [240,153,29,13],[258,142,27,11],[271,129,18,10],[224,85,32,11],[183,101,21,13]]){
    line([[x-7,y,z-18,0,clay],[x-2,y+1,z,r,clay],
      [x+2,y-4,z+7,r*.83,sand],[x+8,y-8,z+7,0,ivory]],6)
  }
  const grin=[[vertex(q(240,129,25),clay)]]
  for(const [w,h,z,c] of [[34,26,43,clay],[31,24,51,sand],[28,21,54,black],
    [24,17,53,mulberry],[16,11,53,amethyst]]){
    grin.push(ring(14,a=>{
      const u=cos(a),f=sin(a)
      return vertex(q(247+.89*w*u-.44*h*f,119-.44*w*u-.89*h*f,
        z-11*u),c,.89-.24*f)
    }))
  }
  grin.push([vertex(q(249,124,56),spark)])
  loft(grin)
  for(const s of [-1,1]){
    for(let j=-2;j<=2;j++){
      const x=247+10*j+9*s,y=119-5*j+16*s,z=54-4*j
      line([[x+7*s,y+9*s,z-13,0,clay],[x,y,z,7,sand],
        [x-4*s,y-10*s,z+2,0,s>0?ivory:chalk]],5)
    }
  }
  line([[221,96,34,0,clay],[230,99,51,7,sand],[238,106,58,6,ivory],
    [246,109,56,0,sand]],6)
  return finish(1,.83462,.371532)
}
