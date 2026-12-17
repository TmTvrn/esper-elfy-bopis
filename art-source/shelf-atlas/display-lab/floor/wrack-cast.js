// Wrack, Gallery 743. A smiling beach pebble in a coat of living kelp
// catches a breaker. The fishing net and floats belong to the figure.
import {v,ring,up,front,sculpt} from './cast-loft.js'

const {sin,cos,max,PI}=Math
const peat=0x362512,root=0x50330e,kelp=0x5e3b0a,olive=0x79631c,leaf=0x916310
const honey=0xc2780e,tips=0xffc129,corn=0xffdb20,lemon=0xfff6a9,gold=0xffa800
const hawser=0xc79661,flax=0xe0bd8e,rope=0xa8774a,fibre=0xffe0ab
const twine=0x7f5b3e,straw=0xbf9d7b,net=0x78a1bb,mesh=0x446882,hemp=0xb5cfe3
const kilt=0x87736b,fold=0x594b4b,cloth=0xbda797,drift=0x433437
const stone=0x998881,silt=0x685957,shale=0x42383b,shell=0xdfc7b2,bone=0xffeedd
const ink=0x261d1b,black=0x09090b,moss=0x74892e,lime=0xbacc49
const jade=0x358052,pine=0x16412f,sprout=0x73b64a
const foam=0xf1fbff,wake=0xbddae6,surf=0x9eb7cd,sea=0x627085,deep=0x384766

export function wrackCast(){
  const {vertex,loft,sweep,finish}=sculpt()
  const q=(x,y,z)=>v(x,631-y,z).applyAxisAngle(up,.115)
  const shine=n=>max(0,-.57*n.x+.53*n.y+.62*n.z)**13
  const wet=(p,n,c)=>vertex(p,c,.73+.34*n.y-.26*n.x+.26*n.z,.32*shine(n))
  const dry=(p,n,c,i,j)=>vertex(p,c,.77+.23*n.y-.24*n.x+.17*n.z+.12*sin(i*6.91+j*2.3))
  const line=(rows,n=5,u=front,paint=dry)=>sweep(rows.map(([x,y,z,r,c,w=r])=>
    [q(x,y,z),r,c,w]),n,u,paint)
  function lathe(rows,n=9,paint=wet){
    loft(rows.map(([x,y,z,w,d,c,k=0,t=0],i)=>w?ring(n,(a,j)=>
      paint(q(x+w*sin(a),y+k*sin(a),z+d*cos(a)),v(sin(a),t,cos(a)).normalize(),c,i,j)):
      [vertex(q(x,y,z),c)]))
  }
  function berry(x,y,z,w,h=w,d=w){
    lathe([[x,y+h,z,0,0,leaf],[x,y+.6*h,z,w*.77,d*.82,gold,0,-.46],
      [x,y,z,w,d,corn],[x,y-.65*h,z,.7*w,.74*d,lemon,0,.74],
      [x,y-h,z,0,0,lemon]],6)
  }
  // A blade has a thick central rib and two thin margins. Twist the
  // cross section through the bend so both faces catch the light.
  function blade(rows,light=0){
    const ps=rows.map(([x,y,z])=>q(x,y,z))
    const colors=[[kelp,leaf,olive],[honey,tips,honey],[olive,kelp,root]]
    loft(rows.map(([x,y,z,w,k=0,d=2+w*.33],i)=>{
      const p=ps[i]
      if(!w)return [vertex(p,i?colors[light][2]:root)]
      const axis=ps[Math.min(i+1,ps.length-1)].clone().sub(ps[i?i-1:0]).normalize()
      const U=axis.clone().cross(front).normalize().applyAxisAngle(axis,k*.65)
      const N=U.clone().cross(axis)
      return [[0,1],[.76,.42],[1,-.12],[.38,-.71],[-.4,-.78],[-1,.06],[-.61,.54]]
        .map(([t,h],j)=>{
          const c=colors[light][j===0?0:j===1||j===6?1:2]
          const n=N.clone().multiplyScalar(h).addScaledVector(U,t*.72).normalize()
          return vertex(p.clone().addScaledVector(N,h*d).addScaledVector(U,w*t),c,
            .69+.24*n.z-.17*n.x+.33*n.y+.35*cos(i*1.41+j*3),.42*shine(n))
        })
    }))
  }

  // Cord soles are wrapped twice. The front strap passes above
  // three curled toes. One heel is set behind the other.
  for(const side of [-1,1]){
    const left=side<0,x=left?219:371,z=left?35:-46
    const hip=left?283:359,y=left?520:517,X=left?231:361
    lathe([[x,612,z,0,0,peat],[x,594,z,29,27,olive],
      [x,565,z,23,25,kelp],[X,y,z,18,19,leaf],
      [X+(left?22:4),468,z*.6,24,27,olive],[hip,422,0,23,21,kelp],
      [hip+5,367,0,0,0,root]],10)
    for(const s of [-1,1]){
      blade([[hip+s,397,7],[hip-6*s,436,z*.33+17,15,s*.37],
        [X+(left?27:2)+5*s,477,z*.74+19,12,-s*.38],[X+4*s,y,z+16,9,s*.5],
        [x-4*s,562,z+18,14,s*.32],[x+9*s,600,z+15,14],[x+s,608,z]],s<0?2:0)
    }
    blade([[X+3,502,z],[X-13,520,z,8,.57],[X-31,532,z-4,6,.33],
      [X-52,544,z-8,9,-.25],[X-65,558,z-10]],1)
    lathe([[X,y+12,z,0,0,twine],[X,y+8,z,23,22,rope,4],
      [X,y+5,z,24,25,fibre,5],[X,y+1,z,23,23,rope,5],
      [X,y-3,z,25,25,flax,6],[X,y-7,z,23,22,hawser,5],[X,y-12,z,0,0,twine]],10,dry)
    lathe([[x+3,631,z,0,0,twine],[x+3,631,z,42,37,rope],
      [x+3,627,z,50,42,flax],[x+3,621,z,52,45,fibre],
      [x+3,617,z,49,43,rope],[x+3,613,z,51,44,flax],
      [x+3,609,z,48,42,hawser],[x+3,605,z,42,36,twine],
      [x+3,603,z,0,0,peat]],13,dry)
    for(let i=-1;i<=1;i++){
      const u=x+13+i*17
      lathe([[u,620,z+17,0,0,peat],[u,610,z+20,10,14,kelp],
        [u-4,600,z+19,11,16,leaf],[u-13,583,z+11,10,12,olive],
        [u-15,572,z,0,0,kelp]],7)
    }
    // One turn of the rope is visible above the footbed.
    line([[x-42,614,z+8,0,rope],[x-41,617,z+22,4,flax],
      [x-24,618,z+36,4,hawser],[x,616,z+43,4,fibre],
      [x+20,615,z+41,4,flax],[x+41,614,z+28,4,straw],
      [x+47,612,z+10,0,twine]],5)
    line([[x-32,588,z-13,0,rope],[x-39,602,z-19,5,hawser],
      [x-31,608,z-33,5,fibre],[x-6,608,z-37,6,flax],
      [x+26,607,z-29,6,rope],[x+44,601,z-14,0,twine]])
    blade([[hip,416,-3],[hip-12*side,444,-27,19,.21],
      [X+(left?19:6),486,z*.82-18,15,-.4],
      [X+6,y,z-16,10,-.11],[x-7,562,z-24,13,.32],[x+5,601,z-9]],0)
    line([[x-34,620,z+17,0,rope],[x-32,610,z+31,6,flax],
      [x-22,592,z+34,6,fibre],[x+3,584,z+33,6,hawser],
      [x+23,583,z+23,6,flax],[x+38,596,z+9,5,rope],
      [x+41,614,z-12,0,twine]],6)
    line([[x+27,618,z+17,0,rope],[x+30,605,z+33,5,fibre],
      [x+37,596,z+26,5,hawser],[x+42,605,z+6,5,fibre],
      [x+40,619,z-6,0,rope]],5)
  }

  // A flared, bias-cut skirt. The tide has unpicked the hem,
  // leaving loose threads among the pleats.
  function hem(a,t,w){
    const s=sin(a),c=cos(a)
    return q(347+w*s,316+107*t+12*s+25*t*s*c+13*t*cos(4*a)+8*t*sin(11*a),
      w*.51*c-5)
  }
  const frill=[[vertex(q(339,412,-7),drift)]]
  for(const [t,w,c] of [[.9,80,fold],[1,91,straw],[.94,94,cloth],
    [.47,79,kilt],[.12,64,fold],[0,58,kilt]]){
    frill.push(ring(30,(a,j)=>vertex(hem(a,t,w+(j%2?2:-3)*t),c,
      .63+.17*cos(a)-.13*sin(a)+.32*sin(a*11)+.12*cos(a*9+t*21))))
  }
  frill.push([vertex(q(345,296,-4),fold)])
  loft(frill)
  for(let i=0;i<29;i++){
    const a=i*.217,p=hem(a,1,90)
    const at=(x,y,z)=>p.clone().add(v(x,y,z))
    const h=11+18*(1+sin(i*3.63))*.5
    sweep([[at(-6,16,-6),0,fold],[at(-2,3,0),3.4,cloth],
      [at(3,-h*.46,3),1.9,straw],[at(-2,-h,2),0,rope]],4,front,dry)
  }

  // The five green glass floats are knotted into a rope sash. Each
  // has two fine strands crossing over the front and under the foot.
  lathe([[343,333,-3,0,0,twine],[343,327,-3,61,40,fold,11],
    [343,322,-3,63,42,straw,11],[343,312,-3,61,42,drift,11],
    [343,307,-3,58,42,kilt,11],[343,298,-3,0,0,fold]],14,dry)
  line([[283,303,-3,0,twine],[285,312,26,5,rope],[304,321,38,6,flax],
    [336,331,40,6,hawser],[371,337,39,6,flax],[400,340,30,6,fibre],
    [411,337,12,5,hawser],[400,331,-17,0,rope]],6)
  for(const [x,y,z,u,h] of [[301,351,47,314,324],[333,368,56,342,332],
    [366,380,57,369,336],[399,380,44,393,340],[421,374,24,405,337]]){
    const r=x===421?13:16
    line([[u,h-7,z-28,0,rope],[u,h,z-10,5.8,fibre],
      [u-3,h+6,z-3,4.6,rope],[x,y-r+3,z,3.9,flax],[x,y,z,0,twine]])
    lathe([[x,y+r,z,0,0,pine],[x,y+.8*r,z,r*.74,r*.75,jade,0,-.48],
      [x,y,z,r,r,pine],[x,y-.59*r,z,.86*r,.86*r,sprout,0,.5],
      [x,y-.87*r,z,.46*r,.46*r,jade],[x,y-r,z,0,0,pine]],8)
    for(const s of [-1,1]){
      line([[x+s,y-r-2,z-4,0,rope],[x+.05*r*s,y-r,z+3,1.7,fibre],
        [x+.62*r*s,y-6,z+r*.82,1.5,flax],[x+.74*r*s,y+3,z+r*.7,1.5,hawser],
        [x,y+r*.4,z+r,1.4,flax],[x-.75*r*s,y+10,z+5,1.3,rope],
        [x-.63*r*s,y+8,z-6,0,twine]],4)
    }
  }

  // A narrow bunch of brown blades under a blue diamond mesh.
  lathe([[343,336,0,0,0,peat],[344,302,0,53,38,kelp,5],
    [349,272,-2,41,34,leaf,1],[354,234,-4,39,30,olive],
    [351,193,-5,48,36,kelp],[350,168,-8,40,29,root],
    [346,128,-9,34,31,leaf],[342,102,-12,0,0,peat]],12)
  for(let i=-2;i<=2;i++){
    const x=346+17*i,z=28-3*i*i
    blade([[x,312,z-7],[x-4,286,z+6,11,i*.31],
      [x+9,245,z+1,10,-.04*i],[x+7,204,z+5,12,.15*i],
      [x-4,178,z,16,.35*i],[x,130,z-9]],i%2?0:2)
  }
  const knot=(u,t,b=0)=>{
    const x=350+u*23+6*sin(t*.71)
    const y=178+29*t+5*u
    const z=42+b-6.1*u*u
    return q(x,y,z)
  }
  for(const s of [-1,1]){
    for(let i=-2;i<=2;i++){
      const path=[]
      for(let j=0;j<=8;j++){
        const t=.55*j,u=i*2+s*t
        if(u< -2.2||u>2.2)continue
        const p=knot(u,t,s*3*cos(PI*t))
        path.push([p,4.6,j%2?mesh:net])
      }
      if(path.length<2)continue
      const cap=p=>[p.clone().add(v(0,0,-18)),0,mesh]
      sweep([cap(path[0][0]),...path,cap(path.at(-1)[0])],6,front,dry)
    }
  }
  line([[301,144,-7,0,mesh],[313,167,22,5,net],[328,180,37,5,mesh],
    [356,204,42,5,hemp],[377,222,38,5,net],[385,193,24,4,mesh],
    [376,178,11,0,mesh]])
  line([[309,170,10,0,mesh],[318,176,30,5,net],[328,198,39,5,hemp],
    [318,238,39,6,net],[303,276,32,5,mesh],[290,302,28,6,net],
    [292,313,14,0,mesh]])
  for(let i=0;i<3;i++){
    const x=320-i*10,y=221+i*32
    lathe([[x,y+8,42,0,0,kilt],[x,y+5,44,13,8,shell,3],
      [x,y,44,16,11,bone,2],[x,y-6,43,8,7,cloth,-2],
      [x,y-10,42,0,0,straw]],8,dry)
  }
  line([[285,306,3,0,mesh],[301,298,29,5,mesh],[326,301,42,5,hemp],
    [351,306,43,5,net],[381,311,32,5,mesh],[399,308,15,4,net],
    [396,308,-5,0,mesh]])

  line([[370,166,-13,0,mesh],[378,184,19,4,net],[390,215,26,5,hemp],
    [397,248,28,4,net],[393,283,28,5,mesh],[399,308,13,5,net],
    [379,311,-11,0,mesh]])
  line([[329,192,-47,0,mesh],[321,180,-29,5,hemp],[314,170,0,4,net],
    [309,185,24,5,mesh],[307,203,27,4,hemp],[309,221,11,0,net]])
  // The mantle runs past the feet. Longer leaves bend under their
  // own weight, with shorter golden blades turning into the current.
  lathe([[268,342,-53,0,0,root],[293,295,-52,26,24,peat],
    [313,224,-52,31,23,kelp,-16],[329,176,-48,46,27,root,-13],
    [343,123,-37,54,28,leaf],[339,96,-28,44,26,kelp],
    [332,57,-19,0,0,peat]],11)
  blade([[328,96,-33],[288,142,-54,27,.8],[247,195,-51,29,.29],
    [194,226,-46,18,-.39],[164,256,-34,14,.28],[133,284,-31,17,.88],
    [93,300,-35,12,.55],[67,317,-36,5,.17],[55,334,-34]],0)
  blade([[315,125,-53],[298,192,-50,29,.29],[253,251,-50,32,-.42],
    [220,295,-49,26,-1],[167,332,-51,24,-.62],[122,367,-48,10,.06],
    [94,391,-53,4,.49],[88,415,-56]],0)
  blade([[337,132,-37],[309,205,-42,32,-.52],[281,255,-42,26,.07],
    [242,296,-35,20,.51],[205,362,-31,25,.61],[167,399,-21,27,.19],
    [108,429,-24,20,-.32],[74,462,-32,12,-.88],[55,492,-42,5,-.67],
    [50,514,-42]],2)
  blade([[321,159,-44],[300,238,-31,24,.69],[260,302,-39,21,.13],
    [226,357,-37,29,-.46],[176,430,-38,35,-.91],[135,477,-44,21,-.45],
    [123,532,-42,19,.23],[129,573,-39,11,.9],[130,609,-25]],0)
  blade([[333,163,-45],[318,242,-58,26,.23],[287,299,-54,23,.88],
    [267,345,-52,18,1.29],[243,403,-51,23,.76],[230,459,-53,22,.18],
    [202,501,-46,16,-.62],[164,528,-35,7,-1],[151,553,-27]],0)
  blade([[269,311,-49],[280,360,-56,21,.69],[303,406,-48,17,.04],
    [311,448,-45,20,-.32],[306,491,-36,13,-.86],[290,523,-23]],1)
  blade([[312,87,-24],[275,117,-37,17,.54],[245,155,-29,18,-.12],
    [207,175,-27,19,-.53],[169,178,-25,17,-.84],[138,185,-22,11,-.09],
    [114,205,-20]],1)
  blade([[222,203,-56],[191,223,-43,18,.6],[154,233,-39,14,.21],
    [126,265,-33,9,-.54],[125,293,-37]],1)
  blade([[134,285,-31],[94,300,-32,11,.53],[70,317,-30,18,.15],
    [66,345,-34,12,-.36],[56,366,-38,6,.24],[65,386,-34]],1)
  blade([[226,255,-49],[200,281,-37,17,.27],[154,316,-28,22,.86],
    [132,337,-27,9,.3],[105,348,-27]],1)
  blade([[254,296,-30],[219,329,-16,23,.21],[206,365,-17,23,.54],
    [200,407,-17,12,1.13],[172,444,-19]],1)
  blade([[145,397,-31],[124,430,-25,17,-.73],[84,457,-30,16,-.2],
    [57,482,-41,9,.41],[55,507,-43,5,1.06],[72,521,-41]],1)
  blade([[158,449,-33],[132,482,-40,14,.31],[103,522,-33,19,-.41],
    [101,556,-24,19,-.86],[114,591,-22,12,-.27],[135,616,-26]],1)
  blade([[251,372,-58],[226,407,-38,22,.55],[201,446,-38,18,-.08],
    [171,465,-30,8,-.43],[138,474,-30]],1)
  blade([[346,78,-31],[384,94,-26,17,.17],[395,127,-17,19,.67],
    [387,161,-11,15,.23],[380,198,-6]],1)
  blade([[362,78,-31],[389,110,-30,9,-.31],[405,135,-23,10,.1],
    [410,158,-18,6,.41],[414,176,-16]],1)
  for(const [x,y,z] of [[285,146,-32],[200,229,-35],[185,224,-37],
    [235,257,-36],[249,264,-41],[197,300,-27],[214,310,-14],
    [151,396,-13],[139,402,-17],[221,379,-7],[207,380,-5],
    [179,442,-25],[165,437,-27],[245,443,-43],[233,449,-43],
    [387,146,0],[378,170,3]]){
    berry(x,y,z,7.8,9,11)
  }

  // The underside of the robe has its own hanging row. These small
  // leaves turn back toward the viewer when the display is turned.
  for(let i=0;i<6;i++){
    const x=301+14*i,Y=218+23*i
    blade([[x+3,112,-21],[x-8,124,-54,17,.19],
      [x-13,153,-79,22,-.23],[x-12,183,-83,17,.32],
      [x-5,Y,-71,16,.71],[x-27,Y+66,-54]],i%3)
  }
  blade([[348,107,-31],[356,123,-61,24,.25],[346,169,-83,26,-.35],
    [306,232,-77,22,-.84],[288,285,-76,23,-.51],
    [264,342,-65,17,.15],[254,394,-58]],0)
  blade([[327,101,-39],[301,146,-71,17,-.31],[276,193,-73,23,.18],
    [251,258,-63,24,.57],[203,330,-58,17,.29],[176,383,-51,7,-.42],
    [181,424,-44]],1)

  // Return some narrow blades over the crown, meeting the leaves
  // behind the robe and covering the pale roots of the rope locks.
  for(let i=0;i<4;i++){
    const x=301+22*i
    blade([[x+8,89,-14],[x,111,-46,14,.61],
      [x-5,133,-72,21,.18],[x+2,162,-86,18,-.34],
      [x-7,186,-84,12,-.69],[x-34,226+i*15,-78]],i%3)
  }

  // The raised arm launches the crest. The two outer fronds of
  // the far hand curl away from the three main fingers.
  blade([[344,173,2],[306,185,16,20,-.4,15],[265,187,38,17,.26,14],
    [219,174,55,19,.65,14],[181,144,66,22,.24,17],[161,106,69,19,-.12,15],
    [159,72,68,14,-.65,13],[173,54,61]])
  blade([[320,188,9],[267,193,42,13,.51],[223,185,62,14,.02],
    [184,152,72,9,-.52],[164,118,68]],2)
  blade([[174,124,69],[156,94,68,16,-.31],[153,63,60,12,.01],
    [171,36,54,11,.5],[193,24,48,6,1],[210,20,44]],1)
  blade([[160,111,71],[159,81,76,11,.15],[179,67,79,12,.59],
    [206,65,84,8,.12],[225,68,86,5,-.51],[240,61,81]],0)
  blade([[192,150,66],[162,129,61,14,.5],[137,124,61,16,.18],
    [111,129,59,11,-.44],[94,149,56,7,-1],[87,181,58]],1)
  blade([[211,169,56],[186,162,63,13,.59],[154,167,59,16,.21],
    [125,181,57,13,-.41],[103,212,54]],1)
  for(const [x,y,z] of [[232,175,72],[164,155,70],[151,135,73]])berry(x,y,z,7.8)
  blade([[364,174,-12],[385,207,-6,17,.21,14],[406,246,-3,15,-.37,14],
    [439,267,0,16,-.64,14],[475,267,2,16,.02,12],[507,256,0]])
  blade([[410,242,1],[440,258,2,11,.24],[465,263,7,14,-.34],
    [484,243,9,9,-.83],[498,209,4]],1)
  blade([[450,268,6],[476,264,3,14,.49],[506,251,3,13,-.14],
    [531,247,1,11,-.72],[553,224,-2]],0)
  blade([[458,270,2],[494,264,-5,11,.52],[525,267,-3,9,.1],
    [551,258,1,6,-.56],[570,241,1]],1)
  blade([[458,267,-1],[493,280,-3,19,.24],[513,306,-4,15,-.4],[522,348,-1]],1)
  blade([[400,244,-7],[419,275,-3,10,.26],[437,301,-6,11,-.36],[446,341,-6]],1)
  berry(425,254,11,7)


  // Turn the pebble upwards toward the wave. Both glossy eyes
  // nest in little collars of scalloped shell.
  const mask=(x,y,z)=>q(347+.912*x+.41*y+.16*z,115-.41*x+.912*y,7+z-.16*x)
  const face=[[vertex(mask(0,0,-41),shale)]]
  for(const [i,[z,w,d,c]] of [[-35,31,23,silt],[-21,43,34,shale],
    [0,48,41,silt],[19,46,40,stone],[30,40,34,silt],[36,33,30,stone],
    [42,24,22,stone],[45,13,12,shell]].entries()){
    face.push(ring(18,(a,j)=>vertex(mask(w*cos(a),-d*sin(a),z),c,
      .81+.22*sin(a)-.19*cos(a)+.14*sin(10.1*j+7.3*i))))
  }
  face.push([vertex(mask(0,0,46),stone)])
  loft(face)
  for(const s of [-1,1]){
    const w=s<0?16:14
    const eye=(x,y,z)=>mask(24*s+x,-4+y,42+z-.49*s*x)
    const rims=[[vertex(eye(0,0,-18),shale)]]
    for(const [r,d,c] of [[1.19,-6,silt],[1.11,1,straw],[.94,5,bone],
      [.78,5,rope],[.71,1,shale],[.64,1.4,moss],[.46,3,lime],[.35,3.2,ink]]){
      rims.push(ring(16,(a,j)=>{
        const b=r*w*(r>.75&&j%2?.87:1)
        return vertex(eye(b*cos(a),-b*sin(a),d),c,.92-.2*sin(a)-.12*cos(a)+.09*sin(6.8*j))
      }))
    }
    rims.push([vertex(eye(0,0,4),black)])
    loft(rims)
    for(let i=0;i<8;i++){
      const a=i*PI/4,x=cos(a)*w,y=sin(a)*w
      const point=(u,t,d)=>eye(x+u,y+t,d)
      loft([[vertex(point(0,0,-4),silt)],
        ring(5,b=>vertex(point(2.1*cos(b),-2.2*sin(b),4.3),bone)),
        [vertex(point(0,0,6.4),straw)]])
    }
    sweep([[eye(-3,-4,0),0,ink],[eye(-3,-4,4),2.8,foam],[eye(-3,-4,7),0,bone]],5,up)
  }
  const mouth=[[vertex(mask(-37,9,27),silt)]]
  for(let i=-5;i<=5;i++){
    const x=i*6.1,y=21-i*i*.32,z=44-i*i*.32
    mouth.push([[0,1],[1.9,0],[1,-8],[-1.6,-1]].map(([k,d])=>vertex(mask(x,y+k,z+d),ink)))
  }
  mouth.push([vertex(mask(37,9,27),shale)])
  loft(mouth)
  function pebbleDot(x,y,z,r,c){
    loft([[vertex(mask(x,y,z-8),shale)],
      ring(6,a=>vertex(mask(x+r*cos(a),y-r*sin(a),z),c)),
      [vertex(mask(x,y,z+1.7),c)]])
  }
  for(let i=0;i<4;i++)pebbleDot(4,-19+i*9,[43,45,46,46][i],1.9,ink)
  for(let i=-3;i<=3;i++)pebbleDot(i*8,21-i*i*.41,44-i*i*.58,1.6,twine)

  // Ropes loop over the crown and trail into the kelp beneath the mask.
  const knots=[
    [[337,89,-16],[323,64,0],[307,62,7],[300,81,10],[287,91,9],[280,111,-9]],
    [[341,95,6],[335,70,14],[319,62,21],[302,72,27],[289,93,26],[277,116,9]],
    [[336,100,7],[342,75,22],[330,60,28],[310,71,24],[299,93,30],[295,109,20]],
    [[327,97,-15],[316,72,4],[293,62,2],[278,84,8],[261,91,11],[248,111,15]],
    [[353,98,-2],[360,76,15],[356,62,23],[342,57,18],[329,69,16],[326,87,11]],
    [[366,102,-11],[366,75,2],[353,59,5],[340,65,20],[345,77,25],[353,91,12]],
    [[313,112,-14],[304,84,6],[283,96,12],[272,112,8],[254,121,7],[240,144,3]],
    [[352,92,-10],[373,78,16],[379,65,12],[371,56,4],[350,55,2],[334,80,-4]],
    [[354,91,-8],[377,81,6],[391,88,8],[399,98,3],[405,114,0]],
    [[338,96,11],[337,73,24],[318,86,28],[310,104,32],[301,118,21],[307,136,-1]]
  ]
  for(const path of knots){
    line(path.map(([x,y,z],i)=>[x,y+3,z+8,!i||i===path.length-1?0:i===1?7:i===2?6:4.5,
      [twine,flax,hawser,fibre,rope,flax][i]]),6)
  }

  line([[308,88,2,0,straw],[309,74,22,6,flax],[324,71,35,6,rope],
    [336,77,45,5,fibre],[339,92,46,4,hawser],[346,102,34,0,twine]],6)
  line([[332,80,10,0,rope],[322,78,26,6,hawser],[310,93,37,6,flax],
    [302,114,34,5,straw],[300,133,21,3,flax],[308,144,8,0,twine]],6)
  line([[361,78,14,0,rope],[368,71,19,6,flax],[384,76,26,4,hawser],
    [393,89,19,4,fibre],[398,108,8,0,rope]],6)

  line([[316,87,-17,0,rope],[316,72,-19,5,flax],[333,61,-16,5,straw],
    [349,63,-14,6,rope],[363,79,-11,6,fibre],[378,99,-18,0,hawser]],6)
  line([[334,79,-14,0,rope],[332,62,-9,5,fibre],[326,57,12,6,flax],
    [329,62,26,5,hawser],[338,75,31,4,fibre],[346,81,22,0,twine]],6)
  // The sheet of water thickens into a rounded crest. The outside
  // edge gathers a bright line of foam, with bubbles along each face.
  const arc=[[149,76,64,0,0],[176,58,60,5,6],[199,46,54,11,9],
    [225,37,52,13,11],[250,32,49,12,12],[276,29,48,15,14],
    [306,26,45,12,13],[337,25,42,14,14],[365,27,39,15,17],
    [400,35,36,19,19],[428,47,34,24,20],[453,63,33,31,23],
    [474,84,32,38,25],[495,109,33,40,27],[511,133,35,41,29],
    [524,156,39,41,29],[532,176,42,34,26],[535,191,44,24,18],
    [532,204,47,14,12],[523,217,49,0,0]]
  function wave(i,a,t=1){
    const [x,y,z,h,d]=arc[i]
    const [u,b]=arc[max(0,i-1)]
    const [v,c]=arc[Math.min(i+1,arc.length-1)]
    const k=Math.atan2(c-b,v-u),r=h*sin(a)*t
    return q(x-r*sin(k),y+r*cos(k),z+d*cos(a)*t)
  }
  const glass=[sea,surf,wake,sea,foam,surf,wake,deep,sea,surf,sea,foam,wake,surf]
  loft(arc.map(([, , ,h],i)=>h?ring(14,(a,j)=>{
    const t=1+.064*cos(j*3+i*1.61)
    return vertex(wave(i,a,t),glass[j],.87+.21*cos(i*1.57+j)+.11*sin(i*2+j*4))
  }):[vertex(wave(i,0),foam)]))
  for(const [j,a] of [-.86,-1.92,1.06].entries()){
    const path=arc.map((row,i)=>{
      const p=wave(i,a+.24*cos(i*1.21+j),i===1?.79:1)
      const r=1.9+.75*cos(i*2.13+j)+(j<2?1.6:0)
      return [p,i===0||i===arc.length-1?0:r,j===2?wake:foam]
    })
    path[0][0].x+=j+1
    path.at(-1)[0].x-=j+1
    sweep(path,5,front,wet)
  }
  for(const [x,y,z,w,k] of [[474,90,54,20,10],[513,133,58,20,-6],[534,174,65,21,-9]]){
    for(let i=-1;i<=1;i++){
      const u=x+11*i,t=y+.8*k*i-2,d=z+15-3*i*i
      loft([[vertex(q(u,t,d-9),silt)],ring(5,a=>vertex(
        q(u+2*cos(a),t-1.3*sin(a),d),ink)),[vertex(q(u,t,d+2),shale)]])
    }
    lathe([[x,y+12,z,0,0,shale],[x,y+10,z,w*.74,9,silt,k*.62,-.66],
      [x,y+1,z,w,15,stone,k],[x,y-7,z,w*.89,14,shell,k*.83,.46],
      [x,y-12,z,w*.55,8,silt,k*.41,.83],[x,y-15,z,0,0,silt]],10,dry)
  }
  // A ridge of churned white water lifts off the high side.
  const bubbles=[[vertex(wave(3,-1.47,.82),surf)]]
  for(let i=4;i<=16;i++){
    const p=wave(i,-1.39,1.01)
    const axis=wave(i+1,-1.39).sub(wave(i-1,-1.39)).normalize()
    const U=axis.clone().cross(front).normalize(),V=axis.clone().cross(U)
    bubbles.push(ring(9,(a,j)=>{
      const r=(i<=9?4.8:6)+2.6*sin(j*13.8+i*7.1)
      return vertex(p.clone().addScaledVector(U,r*cos(a)).addScaledVector(V,r*sin(a)),
        cos(a)>.1?foam:wake,.95+.11*sin(a*3.4+i))
    }))
  }
  bubbles.push([vertex(wave(17,-1.45,.86),surf)])
  loft(bubbles)
  for(let i=1;i<arc.length-1;i++){
    const n=i>8?4:2
    for(let j=0;j<n;j++){
      const p=wave(i,-1.24+j*.79+.19*sin(i*2.31+j),.994)
      const r=3.7+1.7*sin(5.38*i+j*4.1)
      const at=(x,y,z)=>p.clone().add(v(x*r,y*r,z*r))
      loft([[vertex(at(0,0,-2),sea)],ring(6,a=>vertex(at(cos(a),sin(a),-.1),wake)),
        ring(6,a=>vertex(at(.7*cos(a),.69*sin(a),.63),sin(a)>0?foam:surf)),
        [vertex(at(0,0,1),foam)]])
    }
  }
  return finish(.84774,1,.33784)
}
