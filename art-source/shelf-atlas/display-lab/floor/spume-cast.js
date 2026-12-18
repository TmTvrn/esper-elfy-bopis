// Spume, Gallery 766. A clawed tide beast. Foam gathers at the
// shoulders and ears and crests over the head in a fifth paw.
import {v,up,front,ring,sculpt} from './cast-loft.js'

const {sin,cos,max,abs,PI}=Math
const sea=0x8fbfd2,deep=0x6795a7,reef=0xc4d7e5,sky=0xcedff7,
  foam=0xe8edff,light=0xfff7fb,white=0xffffff,aqua=0xc0e8f0,
  ice=0xabbed7,haze=0x7288a8,pearl=0xf5eddc,blue=0x829ccd,
  rose=0xffb4df,mint=0x99fff2,sun=0xffedac,violet=0xb69eea,
  navy=0x192842,eye=0x394a76,iris=0x576da3,mouth=0x314255,
  olive=0x4f5427,kelp=0x80813a,weed=0x363e1c,leaf=0xb5ad61,
  shell=0xe6d7c8,sand=0xb2a18f,tan=0x836e61,drift=0x736960

export function spumeCast(){
  const {vertex,loft,sweep,finish}=sculpt()
  const q=(x,y,z)=>v(x,548-y+.10*z,z).applyAxisAngle(up,.51)
  const line=(rows,n=9,paint=froth)=>sweep(rows.map(([x,y,z,r,c,w=r])=>
    [q(x,y,z),r,c,w]),n,front,paint)
  function froth(p,n,c,i,j){
    const f=n.z,s=max(0,n.y*.64+f*.76-n.x*.16)**12
    return vertex(p,c,.84+.17*f+.15*n.y-.11*n.x+.11*sin(i*4.59+j*2.13),s*.18)
  }
  function rope(path,r=4.5){
    line(path.map(([x,y,z],i)=>[x,y,z,i&&i<path.length-1?r:0,i%2?olive:weed]),5,
      (p,n,c,i,j)=>vertex(p,(i+j)%3===2?kelp:c,.8+.23*n.z-.17*n.x+.28*n.y))
  }

  // A dark centre, blue underside and spectral rim, all in the
  // vertex paint. The smallest spray keeps a simpler two-ring profile.
  function bubble(x,y,z,r,hue=0){
    const film=[mint,rose,sun,violet,white,aqua]
    const rows=[[vertex(q(x,y,z-r),sea)]]
    for(const [i,[k,w]] of [[-.62,.78],[0,1],[.52,.85],[.87,.51]].entries()){
      rows.push(ring(10,(a,j)=>{
        const s=sin(a),f=cos(a),glint=j===4&&i===3
        let c=film[(j+hue+i)%6]
        if(i===3)c=f>0?haze:ice
        if(i===0)c=sky
        return vertex(q(x+r*w*f,y-r*w*s,z+r*k),glint?white:c,
          glint?1:.86+.13*s-.08*f+.09*cos(j*3.71),j===3&&i===3?.2:0)
      }))
    }
    rows.push([vertex(q(x,y,z+r),reef)])
    loft(rows)
    if(r>28)pearlDrop(x-r*.36,y-r*.49,z+r*.72,r*.144,white)
  }
  function pearlDrop(x,y,z,r,c=foam){
    loft([[vertex(q(x,y,z-r),ice)],
      ring(6,a=>vertex(q(x+r*cos(a),y-r*sin(a),z-.17*r),c,.89+.18*sin(a))),
      ring(6,a=>vertex(q(x+.69*r*cos(a),y-.69*r*sin(a),z+.68*r),c,.89-.18*cos(a))),
      [vertex(q(x-.12*r,y-.21*r,z+r),white)]])
  }

  // Gather soft beads into the larger ridges of the tide.
  function spray(p,i,j,r){
    const {x,y,z}=p.clone().applyAxisAngle(up,-.51)
    const radius=r*(.91+.23*sin(i*7.61+j*1.92))
    pearlDrop(x,548-y+.10*z,z,radius,(i+j)%2?foam:aqua)
  }
  function fleck(p,n,c,i,j){
    if(p.y>21&&i>1&&(i*3+j*5)%7<2)spray(p,i,j,11)
    return froth(p,n,c,i,j)
  }

  // The barrel narrows into the hips. The far hind leg stays visible
  // below the webbing in a side view.
  line([[126,303,-363,0,sea],[138,302,-318,76,sea,70],
    [150,312,-255,117,reef,99],[184,320,-196,115,foam,107],
    [230,327,-120,115,ice,106],[282,330,-44,111,sky,111],
    [322,344,21,126,reef,119],[353,350,93,127,sea,123],
    [375,350,142,106,foam,103],[382,356,202,68,reef],
    [383,361,237,0,aqua]],14)

  // Four heavy legs, posed independently so the far paws tuck under
  // the swell. The double turns of olive cord sit above each wrist.
  line([[211,311,-254,0,sea],[246,338,-264,62,ice],[268,373,-295,49,reef],
    [267,411,-347,37,sea],[270,454,-361,32,ice],[281,484,-352,30,reef],
    [287,510,-345,0,sea]],10,fleck)
  line([[168,302,-199,0,sea],[123,335,-204,62,foam],[97,362,-216,53,sky],
    [76,410,-218,44,ice],[73,448,-211,30,reef],[71,477,-200,28,foam],
    [74,508,-194,0,sky]],11,fleck)
  line([[412,325,18,0,ice],[461,349,24,59,ice],[494,378,50,55,foam],
    [517,412,85,48,reef],[523,446,113,43,sky],[527,481,135,38,foam],
    [532,508,151,0,ice]],12,fleck)
  line([[314,320,22,0,ice],[265,345,39,67,sky],[231,380,87,70,foam],
    [203,408,136,61,ice],[197,444,204,54,sky],[218,476,257,47,reef],
    [244,515,305,45,foam],[260,547,343,46,sky],[270,558,355,0,ice]],13,fleck)
  for(const [x,y,z,r,k] of [[275,457,-359,34,-6],[72,458,-208,29,7],
    [527,468,127,42,-10],[241,509,313,54,-16]]){
    for(const h of [-6,5]){
      loft(ring(16,(a,i)=>ring(6,(b,j)=>{
        const u=sin(a),f=cos(a),d=r+r*.15*cos(b)
        return vertex(q(x+d*u,y+h+r*.159*sin(b)+k*u-.13*r*f,z+d*f),
          (i+j)%7===3?leaf:(i+j)%4===1?kelp:(i-j)%3===1?weed:olive,.93+.32*f-.16*u)
      })),true)
    }
  }

  // Ice claws with a white edge and a streak of reflected sea blue.
  function claw(x,y,z,s,u,h=1){
    const point=h===1?556+.10*(z+21*s):y+44*s*h
    line([[x-2*u,y-11*s,z-13*s,0,sea],[x,y,z,13*s,ice],
      [x-u*2,y+10*s,z+12*s,12*s,foam],[x+u*4,y+22*s,z+22*s,9*s,ice],
      [x+u*8,y+.76*(point-y),z+26*s,6*s,blue],[x+u*15,point,z+21*s,0,white]],8,
      (p,n,c,i,j)=>vertex(p,j===2||j===6?white:j===5?sea:c,.81+.11*n.z+.17*n.y))
  }
  for(const [x,y,z,w,d,s] of [[286,477,-355,49,38,.63],
    [67,488,-191,48,46,.66],[542,502,158,73,53,.91],
    [265,538,333,90,62,1.12]]){
    const paw=[[vertex(q(x,y+21*s,z-4),deep)]]
    for(const [i,[h,k,c]] of [[19,.71,ice],[10,.96,reef],[-9,1,foam],
      [-27,.75,sky],[-38,.48,ice]].entries()){
      paw.push(ring(13,(a,j)=>froth(q(x+k*w*sin(a),y+h*s-3*sin(a),z+k*d*cos(a)),
        v(sin(a),-.31*h,cos(a)).normalize(),c,i,j)))
    }
    paw.push([vertex(q(x,y-42*s,z-7),sea)])
    loft(paw)
    for(const [i,t] of [-.82,-.29,.27,.83].entries()){
      const X=x+t*w,Z=z+d*(1-t*t*.76),Y=y+s*(abs(t)>.5?1:11)
      line([[X,Y-5,Z-30*s,0,ice],[X,Y-5,Z-17*s,23*s,sky],
        [X,Y,Z,24*s,foam],[X,Y+6*s,Z+17*s,20*s,reef],
        [X,Y+12*s,Z+29*s,13*s,ice],[X,Y+12*s,Z+36*s,0,foam]],8,(p,n,c,i,j)=>{
          if(i===3&&j%4===1)spray(p,i,j,7*s)
          return froth(p,n,c,i,j)
        })
      claw(X,Y+8*s,Z+27*s,s,[-.88,.42,.91,1.25][i],abs(t)>.5?.67:1)
    }
  }

  // The wave arches over the whole back before turning into talons.
  line([[171,314,-200,0,deep],[139,266,-242,73,reef,69],[121,220,-280,60,sea,62],
    [137,177,-313,56,aqua,53],[171,141,-321,54,ice,57],
    [215,110,-314,52,foam,49],[265,82,-287,52,reef,50],
    [318,61,-229,55,aqua,52],[367,53,-142,54,sky,54],
    [414,51,-28,54,aqua,53],[453,49,63,55,foam,56],
    [475,55,146,64,sky,61],[483,64,224,81,foam,63],
    [478,76,295,91,reef,57],[482,84,341,75,ice,45],[490,91,371,0,sky]],14,
    (p,n,c,i,j)=>{
      if(i>1&&(i*5+j*3)%7<3)spray(p,i,j,n.y<-.3?9:14)
      return vertex(p,n.y<-.45?sea:c,.83+.16*n.z+.18*n.y+.09*sin(j*2.6+i*3.1))
    })
  for(const [x,y,z,s,u] of [[411,102,341,1.29,2.2],
    [503,97,365,1.43,-.48],[565,89,327,1.19,-.68]]){
    line([[416+x*.1,63,217,0,sea],[x*.51+462*.49,69,272,40,ice],
      [x-6,y-31,z-30,44,foam],[x-2,y-10,z-6,41,sky],
      [x,y,z+12,32,foam],[x+4,y+4,z+28,25,ice],
      [x+4,y+8,z+39,0,sea]],10,fleck)
    claw(x+6,y+7,z+24,s,u,1.19)
  }
  for(const [x,y,z,r] of [[83,198,-263,17],[108,163,-278,21],[146,138,-276,19],
    [177,98,-275,22],[207,79,-279,24],[249,51,-259,18],[264,39,-269,16],
    [291,36,-247,21],[336,15,-169,27],[363,23,-95,25],[393,6,-19,17],
    [436,2,42,23],[468,8,115,24],[510,35,211,26],[550,55,269,30],
    [557,70,305,25],[486,53,364,20],[414,75,352,27],
    [241,135,-275,21],[281,112,-219,17],[325,102,-187,14],
    [372,97,-116,17],[398,82,-7,23],[441,89,92,20]]){
    pearlDrop(x,y,z,r,aqua)
    pearlDrop(x-6,y+.71*r,z+.47*r,.54*r)
  }

  // The ears are columns of bubbles. Iridescent caps repeat down
  // the shoulders and the back where the tide breaks up.
  for(const s of [-1,1]){
    const x=s<0?350:480
    line([[x,319,162,0,sea],[x,283,176,55,sky],[x,248,178,49,reef],
      [x+8*s,221,167,44,foam],[x+22*s,202,146,36,sea],
      [x+32*s,190,133,18,sky],[x+34*s,181,127,0,ice]],10)
  }
  for(const [i,[x,y,z,r]] of [[154,255,-180,56],[110,285,-151,29],[140,292,-128,45],
    [186,231,-162,45],[183,296,-91,44],[205,270,-55,42],[260,253,-94,43],
    [235,296,-38,54],[259,344,34,53],[192,372,61,26],[230,385,112,28],
    [195,436,242,35],[173,462,251,21],[222,498,297,17],[120,337,-176,26],
    [81,377,-176,30],[67,398,-197,24],[90,411,-190,21],[179,351,-285,46],
    [247,309,-253,34],[297,345,-258,43],[286,385,-276,32],
    [313,197,153,36],[347,208,171,39],[330,222,212,36],[355,247,232,28],
    [307,231,181,23],[372,242,197,29],[333,270,211,18],[475,207,153,36],
    [467,234,197,41],[499,230,171,34],[493,259,224,40],[467,272,238,28],
    [497,378,120,35],[529,417,119,26],[483,457,129,22],[540,441,124,20]].entries()){
    bubble(x,y,z,r,i%6)
    for(const a of [i*3.74,i*2.44+2]){
      pearlDrop(x+sin(a)*r*.95,y+cos(a)*r*.95,z+r*.31,r*.36,i%2?foam:aqua)
    }
  }

  for(const [i,[x,y,z,r]] of [[124,243,-106,42],[155,257,-59,42],[209,296,25,48],
    [241,295,110,39],[235,353,128,52],[202,388,198,42],[176,422,233,34],
    [188,461,277,29],[257,523,370,23],[224,545,393,24],
    [370,305,-50,34],[347,349,-72,48],[171,291,-372,35],
    [190,318,-321,38],[255,325,-310,37],[217,283,-268,43],
    [214,260,-212,44],[286,273,-171,41],[324,280,-130,47],
    [450,329,51,42],[479,355,100,38],[526,402,145,31],[548,431,137,24],
    [92,194,-246,21],[179,112,-271,24],[215,87,-280,22],
    [274,116,-309,24],[310,62,-300,22],[396,55,-137,28],[448,25,-14,26],
    [511,37,120,26],[510,76,258,21],[384,63,228,24],[480,18,194,21]].entries()){
    bubble(x,y,z,r,(i+2)%6)
  }

  // A fishing net tied across the chest. The scallops are pleated,
  // and each has its own short cord to the nearest knot.
  function scallop(x,y,z,s){
    const rows=[[vertex(q(x,y+13*s,z),sand)]]
    for(const [i,[h,w,d,c]] of [[10,9,6,shell],[3,13,9,pearl],[-6,10,6,shell],
      [-11,5,3,sand]].entries()){
      rows.push(ring(14,(a,j)=>{
        const k=j%2?.74:1.1
        return vertex(q(x+w*s*sin(a)*k,y+h*s,z+d*s*cos(a)*k),
          j%2===0?c:sand,.88+.14*cos(a)+.14*sin(a+i))
      }))
    }
    rows.push([vertex(q(x,y-16*s,z),drift)])
    loft(rows)
  }
  const mesh=[
    [[271,272,155],[295,305,207],[317,345,236],[361,386,274],[410,395,277],[446,373,237],[465,350,182]],
    [[263,347,176],[302,376,216],[331,393,223],[362,411,238],[400,423,244],[435,412,223],[454,386,189]],
    [[267,399,170],[294,414,191],[326,441,198],[361,458,213],[397,452,242],[427,436,221],[447,410,187]]]
  for(const row of mesh.slice(0,2))rope([[row[0][0]-17,row[0][1],row[0][2]-7],...row,
    [row.at(-1)[0]+6,row.at(-1)[1],row.at(-1)[2]-25]],5.5)
  for(let j=1;j<7;j++){
    const [x,y,z]=mesh[2][j]
    const a=mesh[0][j-1],b=mesh[1][j],c=mesh[1][j-1],d=mesh[0][j]
    rope([a.map((v,k)=>v-.06*(b[k]-v)),a,b,[x,y,z],[x+1,y+8,z]],3.8)
    if(j<6)rope([d.map((v,k)=>v-.05*(c[k]-v)),d,c,[x,y+2,z],[x-1,y+7,z+1]],3.6)
    rope([[x,y-12,z],[x,y-3,z+1],[x,y+14,z],[x,y+28,z+1]],4.5)
    scallop(x,y+26,z+1,1.03)
  }
  line([[347,430,237,0,drift],[357,429,239,9,sand],[388,428,244,8,drift],
    [417,427,234,7,tan],[438,423,223,8,sand],[447,424,220,0,drift]],7)
  rope([[390,413,237],[392,424,252],[392,432,254],[399,441,239],[403,426,229]],6)
  for(const [i,[x,y,z]] of [[76,343,-122],[96,366,-101],[124,391,-68],[150,416,-53]].entries()){
    const h=36+i*5
    rope([[x-2,y-6,z],[x,y-14,z],[104+i*20,y-h,z+37],[138+i*15,y-h-14,z+50],
      [166+i*19,y-h-24,z+26]],4.5)
    scallop(x,y,z,1+i*.025)
  }
  rope([[117,286,-112],[114,311,-71],[128,346,-42],[157,372,-7],
    [184,391,5],[217,401,23],[261,393,81]],5)
  rope([[87,321,-156],[95,327,-98],[126,355,-60],[154,371,-21],[175,401,-45],
    [183,407,-96]],4.5)

  // A second fall of the net sits against the far shoulder, below
  // the glassy bubbles where the wave rises.
  rope([[326,254,-103],[345,275,-151],[367,322,-131],
    [398,354,-86],[430,372,-48],[466,386,-12],[477,396,39]],6)
  rope([[300,369,-128],[322,377,-167],[343,405,-112],
    [371,422,-73],[407,425,-32],[438,410,-5],[463,388,8]],5)
  const far=[
    [[337,295,-141],[320,327,-207],[321,376,-173],[346,415,-116],[374,434,-69]],
    [[369,309,-117],[350,350,-153],[343,402,-119],[323,430,-81],[309,440,-12]],
    [[406,351,-58],[383,371,-104],[372,423,-77],[351,450,-51],[335,447,13]],
    [[441,374,-24],[415,382,-65],[406,425,-38],[391,450,-44],[366,452,14]],
    [[465,371,10],[456,401,-19],[430,428,-27],[407,450,-20],[387,455,57]]]
  for(const path of far)rope(path,4)
  rope([[310,320,-153],[341,354,-171],[382,372,-105],[416,383,-65],[447,408,-21],[460,398,14]],4)
  for(const [x,y,z] of [[323,430,-81],[351,450,-51],[391,450,-44],[430,428,-27]]){
    rope([[x,y-10,z],[x,y-2,z],[x,y+13,z-2],[x+1,y+23,z-3]],4)
    scallop(x+1,y+24,z-4,1.1)
  }
  rope([[89,277,-258],[128,284,-359],[167,318,-353],
    [193,356,-334],[222,379,-303],[260,396,-239],[297,408,-145],[334,391,-83]],5)
  rope([[113,298,-313],[143,332,-349],[187,369,-312],[226,399,-272],
    [254,420,-192],[284,437,-117],[327,430,-55]],4)
  rope([[143,301,-331],[176,332,-356],[199,368,-329],[220,393,-272],[245,410,-208],[271,412,-144]],4)
  for(const [x,y,z] of [[148,337,-350],[191,370,-322],[224,398,-277]]){
    rope([[x-3,y-14,z],[x,y-2,z],[x+2,y+11,z-7],[x+3,y+18,z-8]],4)
    scallop(x+3,y+23,z-9,1.04)
  }

  // Foamed brow, glass marble eyes and an open white-lipped smile.
  const head=[[vertex(q(403,330,126),sea)]]
  for(const [i,[z,w,h,c]] of [[153,77,69,sea],[197,105,84,ice],[238,105,85,foam],
    [277,99,76,sky],[309,78,61,foam],[322,58,38,reef]].entries()){
    head.push(ring(20,(a,j)=>{
      const u=cos(a),f=sin(a),k=1+.065*f+.05*cos(5*a+i)
      return vertex(q(413+w*u*k,329-h*f+8*u,z-13*u),c,.89+.13*f-.08*u+.12*sin(j*2.64))
    }))
  }
  head.push([vertex(q(414,328,328),ice)])
  loft(head)
  for(const [x,y,z] of [[384,305,307],[478,317,295]]){
    line([[x,y,z-43,0,sea],[x,y,z-23,37,sky],[x,y,z-5,35,ice],
      [x,y,z+8,32,haze],[x,y,z+18,28,ice],[x,y,z+25,18,reef],
      [x-2,y-1,z+28,0,white]],12)
    line([[x,y+4,z+9,0,haze],[x+2,y+8,z+23,18,iris],
      [x+5,y+11,z+31,16,eye],[x+5,y+10,z+35,13,navy],
      [x+3,y+10,z+38,0,eye]],11)
    pearlDrop(x-9,y-13,z+23,6,white)
    line([[x-21,y-15,z+4,0,ice],[x-18,y-21,z+11,4,light],[x-11,y-24,z+10,4,white],
      [x-5,y-27,z+8,0,light]],5)
    pearlDrop(x+1,y+4,z+36,3,ice)
  }
  for(const s of [-1,1]){
    line([[428+7*s,322,309,0,ice],[428+6*s,323,326,4,haze],
      [428+4*s,320,331,3,mouth],[428+3*s,315,330,0,eye]],5)
  }
  const grin=[[vertex(q(413,352,271),ice)]]
  for(const [i,[w,h,d,c]] of [[77,34,312,reef],[73,33,337,light],
    [69,29,346,foam],[65,25,344,haze],[56,23,342,mouth],[43,15,343,navy]].entries()){
    grin.push(ring(24,a=>{
      const u=cos(a),f=sin(a)
      return vertex(q(419+w*u,364+8*u-13*u*u-h*f,d-12*u-22*u*u),
        i>3&&f<-.45?haze:c,.89-.17*f)
    }))
  }
  grin.push([vertex(q(420,364,342),mouth)])
  loft(grin)
  for(let j=0;j<24;j++){
    const a=j*PI/12,u=cos(a),f=sin(a)
    pearlDrop(419+65*u,364+8*u-13*u*u-27*f,344-12*u-22*u*u,j%3===1?6:5)
  }
  for(const [x,y,z,r] of [[348,287,285,15],[360,268,274,19],[331,307,291,15],
    [411,268,280,17],[441,271,275,21],[489,279,263,21],[498,297,271,19],
    [508,320,255,15],[342,346,304,16],[353,371,283,17],[375,391,275,16],
    [400,402,247,16],[433,397,245,16],[459,387,283,15]]){
    pearlDrop(x,y,z,r)
    pearlDrop(x-8,y-6,z+r*.68,r*.48)
  }
  return finish(.926542,.819269,1)
}
