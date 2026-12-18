// Cinderling, Gallery 737. The skin breaks over a hot orange core.
// Sparks from one claw swing towards us as the tail sweeps away.
import {v,up,front,ring,sculpt} from './cast-loft.js'

const {sin,cos}=Math
const ink=0x15121b,shade=0x21151a,metal=0x453838,steel=0x90807d,silver=0xc9bab4,
  rust=0x783623,leather=0x643b2f,strap=0x91664c,thread=0xb6906d,wood=0x472c27,
  cinder=0x5a3232,scale=0x916765,ash=0xb38580,slate=0xa59899,chalk=0xdcc6bc,
  crust=0x952219,ruby=0xe93614,lava=0xff6715,gold=0xffb41b,yellow=0xffed6d,
  flash=0xffffe7

export function cinderlingCast(){
  const {vertex,loft,sweep,finish}=sculpt()
  const q=(x,y,z)=>v(x,621+.109*z-y,z).applyAxisAngle(up,.168)
  const tint=(p,n,c,i,j)=>vertex(p,c,.74+.36*n.y+.27*n.z-.18*n.x+.39*sin(3.3*i+5.1*j))
  const line=(path,n=7,paint=tint)=>sweep(path.map(([x,y,z,r,c,w=r])=>[q(x,y,z),r,c,w]),n,front,paint)
  function crack(p,n,c,i,j){
    const k=cos(i*3.9+j*2.7)+sin(j*3.6-i)
    return tint(p,n,k>1.44?gold:k>.95?ruby:k<-.92?crust:c,i,j)
  }
  function point(path,r,c,d,n=5){
    line(path.map(([x,y,z],i)=>[x,y,z,i&&i<path.length-1?r:0,i%2?c:d]),n)
  }

  // Ash-grey skull, swept brow spines and glowing serrated ears.
  line([[285,96,-8,0,crust],[312,68,7,40,cinder,38],[342,67,31,63,scale,46],
    [372,74,53,67,slate,49],[400,93,71,51,ash,38],[420,115,84,34,scale,23],
    [445,133,99,21,slate,14],[457,144,105,12,chalk,12],[464,148,107,0,cinder]],12,tint)
  line([[307,111,19,0,crust],[332,128,32,28,ruby,16],[363,148,51,31,lava,13],
    [395,165,70,23,gold,10],[411,171,82,11,crust],[410,188,83,0,crust]],9,
    (p,n,c,i,j)=>tint(p,n,n.y<-.4?rust:c,i,j))
  line([[321,96,26,0,cinder],[338,117,39,31,ink,18],[368,137,56,27,crust,21],
    [396,152,71,23,shade,19],[415,155,82,14,ink,13],[424,142,89,0,metal]],8)
  for(const s of [-1,1]){
    const far=s<0,dx=far?57:0,dy=far?-39:0,z=far?-35:84
    const web=[[vertex(q(344+dx,88+dy,31+s*30),crust)]]
    for(const [i,[x,y,r,d]] of [[313,85,19,20],[282,82,26,14],[249,73,27,12],
      [220,71,29,9],[202,61,14,7],[183,54,22,7],[172,44,8,5],[155,39,12,4]].entries()){
      web.push(ring(7,(a,j)=>{
        const h=j===2||j===5?1.15:1
        return vertex(q(x+dx*.8,y+dy-r*sin(a)*h,z+i*s*6+d*cos(a)),
          [rust,slate,chalk,cinder,ruby,gold,lava][j],.85+.13*cos(a)+.14*sin(i+j))
      }))
    }
    web.push([vertex(q(136+dx,18+dy,z+61*s),ruby)])
    loft(web)
    for(let j=0;j<3;j++){
      const x=318+j*27+dx*.11,y=110-j*18+dy*.19,k=z+18*s
      line([[far?357:x+42,far?82+4*j:y+9,k-61*s,0,wood],[x+16,y,k-6*s,11,scale,17],
        [x-9,y-14,k+6*s,9,slate,12],[x-40,y-37,k+18*s,0,chalk]],5)
    }
    const eye=(x,y,w)=>[x+dx*.56,y-17*Number(far),w*s+(far?64:42)]
    line([[...eye(314,65,24),0,cinder],[...eye(340,84,56),13,ash,11],
      [...eye(378,93,65),12,slate,10],[...eye(398,119,49),0,crust]],7)
    line([[...eye(329,92,39),0,ink],[...eye(352,99,59),13,lava,13],
      [...eye(371,106,68),14,gold,13],[...eye(388,113,66),9,ruby,7],
      [...eye(406,126,47),0,crust]],8,(p,n,c,i,j)=>
      tint(p,n,Math.abs(n.z)>.74&&i<3?flash:c,i,j))
    line([[441,140,101+s*7,0,cinder],[444,139,100+s*18,5,crust],
      [445,140,100+s*21,4,ink],[447,141,101+s*24,0,shade]],6)
    for(let j=0;j<7;j++){
      const x=351+j*9.9,y=116+j*5,z=39+j*5.7+(far?-17:23)
      line([[x,y-16,z+11,0,crust],[x,y,z,6,lava],[x+4,y+(j%2?15:9),z+1,0,gold]],4)
      line([[x,y+28,z+(far?14:-13),0,rust],[x+5,y+19,z-2,5,gold],
        [x+8,y+10,z-1,0,yellow]],3)
    }
  }
  for(let j=0;j<5;j++){
    const x=348+18*j,y=34+4*j*j,z=39+12*j
    line([[x,y+39,z,0,metal],[x,y+9,z,15,ash],[x-16,y-8,z-8,10,slate],
      [x-30,y-21,z-13,0,chalk]],5)
  }
  point([[446,146,99],[462,141,118],[478,125,119],[486,99,111],
    [480,79,102],[466,67,99],[461,77,106],[469,81,112]],2.7,slate,steel,4)

  // Shoulder plates peel away from the bright fissure in the chest.
  line([[232,321,-49,0,leather],[246,276,-38,53,rust,51],[263,228,-16,58,ruby,59],
    [282,183,-8,69,lava,59],[307,150,6,46,gold,45],[331,97,21,31,ruby,35],
    [346,70,33,0,crust]],10,crack)
  line([[260,247,4,0,crust],[276,233,41,16,lava],[299,211,52,13,yellow],
    [311,180,49,19,gold],[333,126,38,0,ruby]],7)
  line([[224,318,-26,0,wood],[230,291,-24,68,strap,50],[232,279,-22,70,leather,49],
    [238,251,-15,55,wood,48],[246,207,-2,57,leather,55],[251,175,0,62,strap,61],
    [246,147,-6,46,wood,56],[250,128,-12,0,metal]],11)
  for(const s of [-1,1]){
    for(let j=0;j<4;j++){
      const x=290-17*j,y=119+12*j,z=5+s*(18+j*12)
      line([[x+25,y+33,z-s*12,0,shade],[x,y+16,z,33,wood,16],
        [x-24,y+9,z,36,j%2?scale:strap,13],[x-49,y+1,z,24,ash,8],
        [x-83,y+9,z+6*s,0,slate]],6)
    }
  }
  for(let j=0;j<3;j++){
    const x=229+j*11,y=275-24*j,z=36+j*8
    for(const k of [0,1]){
      const X=x+21*k,Y=y+k*11
      line([[X,Y,z-17,0,wood],[X,Y,z,9,steel],[X,Y,z+3,5,ink],[X,Y,z+5,0,shade]],6)
    }
    point([[x-2,y,z-7],[x,y,z+5],[x+10,y+4,z+10],[x+21,y+11,z+7],
      [x+21,y+9,z-6]],3,thread,leather)
  }

  // Layered split trousers and a triangular skirt of linked iron.
  for(const [x,y,z,dx,dy,dz] of [[253,321,-23,-29,90,66],[274,314,-43,92,-14,-41]]){
    const rows=[[vertex(q(x-dx*.47,y-dy*.47,z-dz*.47),wood)]]
    const d=q(dx,dy,dz).sub(q(0,0,0)).normalize()
    const b=d.clone().cross(front).normalize(),a=b.clone().cross(d)
    for(const [t,r,c] of [[0,50,wood],[.38,53,leather],[.7,45,strap],[1,55,leather],[.94,35,shade]]){
      rows.push(ring(14,(u,i)=>{
        const k=t+(t>.68?.13*cos(i*2.6):0),w=r*(i%2?.9:1.08)
        const p=q(x+k*dx,y+k*dy,z+k*dz).addScaledVector(a,w*cos(u)).addScaledVector(b,w*sin(u))
        return vertex(p,i%5===2?wood:c,.84+.25*cos(u)-.19*sin(u))
      }))
    }
    rows.push([vertex(q(x+.46*dx,y+.46*dy,z+.46*dz),shade)])
    loft(rows)
  }
  for(let j=0;j<5;j++){
    const x=203+j*10,y=295+j*20,z=47+j*4
    point([[x-10,y-11,z-38],[x,y,z],[234+j*4,y+11,z+27],
      [268,y+19,z+42],[307-j*7,y-4,z+24],[321-j*9,271+j*18,z-19],
      [282,261+j*17,z-66]],4.7,metal,strap,5)
  }
  for(let j=0;j<6;j++){
    point([[212+j*17,286,9],[213+j*17,316,58+4*j],
      [225+j*12,337,74+3*j],[240+j*9,366,84+2*j],[257+j*4,392+j,88+j],
      [258+j*3,404+j,71-j]],3.8,steel,wood,4)
  }

  // The long thumbs arch up and back. Wrist guards have a double rim.
  for(const [path,band] of [
    [[[236,168,6,0,wood],[200,175,-23,24,scale],[169,183,-50,16,cinder],
      [137,197,-74,15,ash],[110,219,-94,15,scale],[88,240,-109,12,rust],
      [68,259,-126,12,ruby],[54,287,-137,12,ash,20],[45,305,-145,10,ruby,24],
      [41,323,-153,0,crust]],
      [[121,211,-91],[109,220,-96],[104,223,-100],[99,227,-104],[83,240,-113],
        [78,244,-116],[72,248,-118],[68,251,-123]]],
    [[[235,199,30,0,wood],[266,188,51,29,slate],[294,189,79,24,scale],
      [337,200,99,18,ash],[371,210,116,18,cinder],[405,220,140,16,ash],
      [429,227,159,15,crust],[447,237,177,14,slate,21],[463,250,190,14,ruby,27],
      [480,260,201,0,crust]],
      [[384,216,133],[397,218,138],[402,219,141],[408,221,144],
        [419,224,152],[424,226,155],[429,227,157],[437,230,163]]]
  ]){
    line(path,9,crack)
    line(band.map(([x,y,z],i)=>[x,y,z,[0,22,23,21,22,24,23,0][i],
      [ink,ink,steel,metal,shade,steel,metal,ink][i]]),8)
  }
  for(const [x,y,z,a,b,c,u,w,t] of [
    [53,301,-142,33,315,-151,21,333,-143],
    [42,299,-149,40,325,-130,44,341,-119],
    [42,296,-132,58,305,-115,66,330,-105],
    [49,287,-128,74,292,-130,90,302,-124],
    [454,247,180,442,268,214,430,292,234],
    [449,239,182,464,269,220,474,305,226],
    [458,245,189,482,260,216,502,280,223],
    [450,242,179,485,244,205,512,248,211],
    [451,234,172,485,230,176,510,223,174]
  ]){
    const side=u<100?-1:1,h=(u-a)*.67,k=(w-b)*.62
    line([[x,y,z,0,cinder],[x+(a-x)*.53,y+(b-y)*.54,(z+c)/2,11,ash],
      [a,b,c,9,ruby],[(a+u)/2,(b+w)/2,(c+t)/2,6,scale],[u,w,t,8,ruby],
      [u+h*.47,w+k*.51,t+5,7,metal],[u+h*.93,w+k+4,t+7,4,ink],
      [u+h-.42*k,w+k*1.31+13,t+4+side,0,ink]],5)
  }

  // The long crooked iron pick hangs from a ring at the shoulder.
  loft(ring(13,a=>ring(5,(b,j)=>{
    const r=14+4*cos(b)
    return vertex(q(180+sin(a)*r,153-cos(a)*r,85+4*sin(b)),
      [steel,silver,metal,ink,metal][j],.82+.37*cos(a)-.18*sin(a))
  })),true)
  line([[182,157,85,0,steel],[181,166,82,6,metal],[179,173,80,8,steel],
    [178,187,77,5,wood],[172,210,75,7,strap],[169,215,75,7,metal],
    [151,284,68,4,steel],[144,289,67,5,metal],
    [136,285,67,4,leather],[131,299,68,4,steel],[132,314,69,0,ink]],6)
  point([[179,180,80],[202,171,65],[222,164,8],[226,155,-31],
    [233,157,-57],[270,189,-75],[285,225,-57],[265,265,-38]],7,leather,strap)
  for(const [x,y,z] of [[410,216,170],[414,230,172],[423,218,174],
    [101,222,-77],[93,229,-83],[84,233,-86]]){
    line([[x,y,z-16,0,ink],[x,y,z,4,steel],[x-1,y-1,z+3,0,silver]],5)
  }

  // Thin breaks in the crust keep the glow visible between plates.
  for(const path of [
    [[399,94,68],[383,86,102],[362,80,117],[327,85,126],[294,71,109]],
    [[380,70,37],[368,52,83],[348,36,85],[316,40,82]],
    [[251,183,58],[273,184,87],[291,178,102],[302,189,102],[334,198,102]],
    [[312,191,72],[322,203,109],[341,200,122],[363,217,137],[388,219,141]],
    [[160,184,-64],[148,177,-56],[130,199,-51],[106,217,-94]],
    [[223,388,44],[207,423,70],[228,450,96],[237,461,86],[262,488,73]],
    [[278,525,46],[279,503,79],[262,494,78],[255,472,68]]
  ])point(path,2.6,crust,lava,4)

  // A second belt gathers the back of the jerkin at the waist.
  line([[201,253,2,0,wood],[184,251,-29,8,wood,15],[209,246,-67,9,leather,15],
    [256,247,-81,10,strap,16],[289,254,-72,8,wood,13],[305,270,-36,0,shade]],7)
  line([[224,243,-48,0,metal],[227,246,-81,14,steel],[228,246,-86,10,wood],
    [228,246,-89,5,silver],[227,245,-91,0,metal]],8)

  // Spurs, leather gaiters and the glowing joints above them.
  for(const [x,y,z,a,b,c,step] of [[271,545,52,222,422,45,0],[385,409,-101,360,298,-87,1]]){
    const path=step?[[365,310,-84],[344,355,-91],[332,381,-106],[364,394,-110]]:
      [[222,399,37],[226,455,71],[256,484,68],[273,502,64]]
    line([[a,b-32,c,0,leather],...path.map(([u,w,f],i)=>[u,w,f,[27,20,14,15][i],
      [crust,ash,lava,slate][i]]),[x,y,z,10,ruby],[x+10,y+22,z,0,wood]],8,crack)
    line([[x-7,y-28,z,0,wood],[x-4,y-12,z,21,steel],[x-2,y-9,z,22,metal],
      [x+2,y+7,z,23,wood],[x+4,y+11,z,21,steel],[x+16,y+39,z,0,shade]],8)
    const u=x-40,w=y-6
    point([[x+3,y,z-2],[x-14,y,z+4],[u,w,z],[u-7,w-5,z-3]],5,steel,metal)
    const spur=[[vertex(q(u,w,z-6),metal)]]
    spur.push(ring(14,(a,i)=>vertex(q(u+sin(a)*(i%2?18:7),w+cos(a)*(i%2?18:7),z),
      i%2?silver:metal)))
    spur.push([vertex(q(u,w,z+8),strap)])
    loft(spur)
    for(const s of [-1,1]){
      const k=s<0?1:-1,t=z+k*17+26,X=x+step*29+42+s*16,Y=y+54-step*19-s*6
      const tipX=X+18,tipY=step||s>0?Y+26:621+.109*t
      const rows=[[vertex(q(x,y,z+s*4),ink)]]
      for(const [j,[a,b,c,r,col]] of [[x+9,y+21,z+k*10,15,metal],
        [X-17,Y-11,t-6,11,shade],[X-5,Y-3,t-2,12,steel],
        [X,Y,t,12,metal],[X+11,Y+10,t+1,8,wood],[tipX,tipY,t,3.4,metal]].entries()){
        rows.push(ring(7,(u,i)=>{
          const h=j===5&&!step&&s<0
          const Z=c+r*cos(u),d=r*sin(u)
          return vertex(q(a-d,b+(h?.109*(Z-c):d*.36),Z),col,.79+.36*cos(u)+.26*sin(u))
        }))
      }
      rows.push([vertex(q(tipX+1,tipY+(step||s>0?4:-1),t),ink)])
      loft(rows)
    }
  }

  // The ash tail narrows in a sickle. Its fin holds the last embers.
  line([[259,312,-25,0,cinder],[211,348,-71,23,scale],[172,363,-126,19,ruby],
    [118,366,-174,11,slate],[76,379,-212,7,ash],[46,406,-247,6,scale],
    [41,449,-269,5,lava],[56,483,-294,5,ash],[90,505,-311,4,ruby],
    [128,513,-320,3,gold],[156,510,-322,2,lava],[175,494,-323,0,ruby]],7,crack)
  const fin=[[vertex(q(212,323,-59),rust)]]
  for(const [x,y,z,h] of [[183,358,-113,29],[153,376,-142,26],[128,385,-163,38],
    [117,374,-176,12],[97,382,-194,12],[84,381,-209,7]]){
    fin.push(ring(6,(a,j)=>vertex(q(x,y-h*sin(a),z+6*cos(a)),
      [ruby,ash,cinder,ruby,gold,lava][j])))
  }
  fin.push([vertex(q(66,391,-223),ruby)])
  loft(fin)

  // Thin glowing trails tie the sparks to the talons.
  for(const [j,[a,b,c,x,y,z,r]] of [[460,153,113,493,176,160,3],
    [471,163,123,515,186,172,3],[481,170,134,541,194,192,4],
    [490,177,150,565,218,222,5],[510,215,175,588,243,252,6],
    [522,225,183,605,270,278,7],[520,252,213,614,304,289,8],
    [524,264,221,598,339,305,9],[503,276,218,558,374,323,10],
    [479,316,252,490,390,337,11],[466,310,252,447,362,348,6]].entries()){
    const src=j<4?[438,143,105]:j<6?[493,232,174]:j<8?[503,252,211]:
      j===8?[495,279,219]:[469,302,225]
    line([[src[0],src[1]-.9*j,src[2]+j*.37,0,metal],[a,b,c,.46,ash],[(a+x)/2,(b+y)/2-6,(c+z)/2,.49,ruby],
      [x+(a-x)*.14,y+(b-y)*.25,z-7,r*.65,gold],[x,y,z,r,flash],
      [x+(x-a)*.046,y+(y-b)*.077,z+6,0,flash]],5,(p,n,c,i,j)=>i>2?vertex(p,c,1):tint(p,n,c,i,j))
  }

  return finish(.947417,1,.970977)
}
