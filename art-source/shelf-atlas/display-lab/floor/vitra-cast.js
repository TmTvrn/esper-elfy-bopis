// Vitra, Gallery 757. A figure of volcanic glass in a ragged stole.
// The loose fan of ten burning blades echoes the spines on its head.
import {v,up,front,ring,sculpt} from './cast-loft.js'

const {sin,cos,max,PI}=Math
const black=0x130e17,glass=0x2c222b,steel=0x4f4752,silver=0xa99c99,
  coal=0x241314,smoke=0x685957,silk=0x958079,flax=0xb89a87,ash=0x49373a,
  shadow=0x30242a,clove=0x64301d,red=0xbc300d,ember=0xff4d0c,
  orange=0xff8610,gold=0xffc74a,cinder=0x81311c

export function vitraCast(){
  const {vertex,loft,stitch,sweep,finish}=sculpt()
  const q=(x,y,z)=>v(x,628-y,z).applyAxisAngle(up,-.079)
  function paint(p,n,c,i,j){
    const shine=max(0,-.4*n.x+.6*n.y+.69*n.z)**12
    const gain=.78+.27*n.y-.18*n.x+.2*n.z+.17*sin(3.62*i+4.4*j)
    return vertex(p,c,gain,(c===glass||c===steel?.25:.044)*shine)
  }
  const line=(rows,n=6)=>sweep(rows.map(([x,y,z,r,c,w=r])=>
    [q(x,y,z),r,c,w]),n,front,paint)

  // Greaves and crossed bindings. Only the sandal straps interrupt
  // the black glass of the long toes below the last turn of cloth.
  for(const s of [-1,1]){
    const near=s<0,x=near?344:375,z=near?31:-59
    const leg=(y,r,c)=>[x+(near?.105:.075)*(553-y),y,z*.007*(y-411),r,c]
    line([[372+13*s,298,2,0,shadow],[370+18*s,345,z*.26,32,ash],
      leg(403,28,shadow),leg(432,23,smoke),leg(446,20,ash),leg(485,20,smoke),
      leg(519,16,ash),leg(551,14,smoke),leg(559,11,glass),leg(588,17,black),
      leg(609,0,coal)],8)
    for(const sign of [-1,1]){
      const lace=[leg(441+sign,0,ash)]
      for(let i=0;i<11;i++){
        const a=sign*(i-1)*1.13+.38*s,r=24-.76*i,y=444+10.4*i
        const [X,,Z]=leg(y)
        lace.push([X+r*sin(a),y,Z+r*cos(a),3,i%2?smoke:silk])
      }
      lace.push(leg(553+sign,0,shadow))
      line(lace,3)
    }
    for(const [y,r] of [[445,23],[545,16]]){
      line([leg(y-6,0,ash),leg(y-3,r,smoke),leg(y+2,r+1,silk),leg(y+5,0,ash)],7)
    }
    const theta=near?.23:1.12
    const foot=(u,y,d)=>q(x+u*cos(theta)+d*sin(theta),y,z-u*sin(theta)+d*cos(theta))
    const sole=[[vertex(foot(0,628,11),coal)]]
    for(const [y,w,d,c] of [[628,16,33,shadow],[623,19,37,cinder],
      [614,20,39,glass],[607,18,32,black],[596,14,21,steel]]){
      sole.push(ring(8,(a,j)=>vertex(foot(w*sin(a),y,d*cos(a)+d*.46),
        c===cinder&&j%2?coal:c,.71+.23*cos(a)-.15*sin(a))))
    }
    sole.push([vertex(foot(0,578,0),glass)])
    loft(sole)
    sweep([[foot(-19,623,28),0,glass],[foot(-19,611,28),5,steel],
      [foot(0,598,28),7,silver],[foot(19,611,28),5,steel],[foot(19,623,28),0,glass]],5)
  }

  line([[370,320,0,0,black],[372,282,0,40,steel],[378,247,0,33,glass],
    [375,213,0,43,coal],[365,180,0,51,glass],[365,158,0,40,steel],
    [367,146,0,19,black],[379,104,-2,16,glass],[383,92,-7,0,red]],10)
  line([[356,167,12,0,shadow],[361,156,9,27,steel],[364,150,7,28,smoke],
    [371,135,4,26,steel],[373,132,4,24,silver],[375,126,3,0,shadow]],8)
  // A ragged open coat, its darker lining visible behind the shins.
  const coat=[]
  for(const [i,[x,y,w,d,a]] of [[331,488,95,84,.66],[332,462,90,82,.71],
    [352,393,73,75,.81],[366,322,56,57,.63],[372,277,44,43,.21],
    [377,217,33,30,.56]].entries()){
    const row=[]
    for(let j=0;j<28;j++){
      const inside=j>13,t=(inside?27-j:j)/13,b=a+(2*PI-2*a)*t
      const u=sin(b),f=cos(b),pleat=sin(t*33+i*.26),r=6*pleat-(inside?8:0)
      const h=i<2?(-46*u+27*f+(i?3:9)*cos(9*PI*t)):6*cos(5*b)
      row.push(vertex(q(x+(w+r)*u,y+h,(d+r)*f-(i===5?2:i===4?7:22)),inside?shadow:
        !i?j%3?ash:cinder:j%2?smoke:silk,(inside?.49:.71)+.24*pleat+.15*f-.13*u))
    }
    coat.push(row)
  }
  loft(coat)
  for(const edge of [coat[0],coat.at(-1)]){
    const outside=edge.slice(0,14),inside=edge.slice(14).reverse()
    if(edge===coat[0])stitch(inside,outside)
    else stitch(outside,inside)
  }
  // A brighter fold turns across the opening and breaks into
  // charcoal-tipped streamers near the knees.
  const stole=[]
  for(const [i,[x,y,z,w,b]] of [[278,497,53,43,-14],[295,453,69,45,-21],
    [332,391,77,43,-21],[359,320,67,43,-10],[372,274,43,38,-5],
    [380,240,29,31,-5]].entries()){
    const row=[]
    for(let j=0;j<18;j++){
      const inside=j>8,t=(inside?17-j:j)/4-1,rib=cos(8*t+.38*i)
      const h=i===0?7*cos(4*PI*t+.6):i===1?4*cos(4*PI*t+.6):0
      row.push(vertex(q(x+w*t,y+b*t+h,z+3*rib-8*t*t-(inside?10:0)),
        inside?ash:i===0?j%2?clove:shadow:i===1&&j%2?ash:smoke,
        (inside?.38:.85)+.34*rib-.22*t+.19*sin(i*5.2+j*2.92)))
    }
    stole.push(row)
  }
  loft(stole)
  for(const edge of [stole[0],stole.at(-1)]){
    const a=edge.slice(0,9),b=edge.slice(9).reverse()
    if(edge===stole[0])stitch(b,a)
    else stitch(a,b)
  }
  for(const [x,y,z] of [[250,517,48],[276,529,53],[307,511,46]]){
    line([[x+31,y-85,z-11,0,smoke],[x+20,y-66,z,7,ash,14],
      [x+7,y-23,z-5,6,shadow,11],[x,y,z-9,0,cinder]],5)
  }
  // The broad front panel runs diagonally from shoulder to knee.
  line([[410,150,-4,0,steel],[406,171,29,10,silk,18],[384,212,50,11,silk,19],
    [359,253,41,10,silk,18],[369,291,41,13,ash,31],[359,324,48,11,smoke,32],
    [328,375,57,8,smoke,30],[292,429,44,9,ash,30],
    [257,473,41,7,ash,23],[231,506,37,0,cinder]],6)
  line([[344,146,-6,0,ash],[358,152,24,15,smoke,18],[379,166,43,13,silk,17],
    [401,189,40,11,ash,15],[406,225,25,11,smoke,18],[404,268,18,0,ash]],6)

  line([[310,160,6,0,black],[334,160,-27,10,silk,13],[368,164,-44,10,smoke,16],
    [392,179,-37,10,ash,17],[411,201,-17,9,smoke,18],[405,225,5,0,shadow]],5)
  line([[348,190,14,0,black],[343,191,40,3,red],[365,194,53,3,ember],
    [372,186,44,0,clove]],5)
  line([[344,170,26,0,clove],[359,188,52,5,ember],[366,201,50,4,gold],
    [373,213,40,0,red]],4)
  for(const x of [336,350,364,378,392,406]){
    const z=56-.012*(x-371)**2
    line([[x,267,z-14,0,shadow],[x,267,z,8,steel],[x,284,z+4,11,smoke],
      [x,299,z,8,steel],[x,305,z-12,0,shadow]],5)
  }
  loft(ring(13,(a,i)=>ring(4,(b,j)=>vertex(q(372+(46+8*cos(b))*sin(a),
    279+13*sin(b),(56+8*cos(b))*cos(a)),j===0?i%2?steel:glass:shadow))),true)
  for(const x of [339,355,371,387,403]){
    const z=69-.012*(x-371)**2
    line([[x-10,280,z-17,0,steel],[x-6,280,z-1,3,shadow],
      [x+5,280,z,3.8,silver],[x+10,280,z-14,0,steel]],4)
  }

  // The far hand hooks over the belt. The near elbow bends up to
  // thrust a long claw past the edge of the coat.
  line([[393,175,-9,0,coal],[412,183,-3,17,glass],[439,215,0,13,steel],
    [458,232,4,17,cinder],[468,244,7,0,glass]],7)
  line([[465,224,-5,0,coal],[457,236,11,16,steel],[446,255,31,15,glass],
    [431,272,53,16,steel],[419,284,63,0,black]],7)
  for(let i=0;i<4;i++){
    const x=412+7*i,y=264+4*i
    line([[443,259+i,38,0,black],[x+12,y,57,6,steel],[x,y+5,69,6,glass],
      [x-6,y+16,68,5,clove],[x-10,y+24,63,0,ember]],5)
  }
  line([[360,154,3,0,coal],[331,170,5,22,black],[302,192,18,13,steel],
    [281,204,31,17,cinder],[272,213,41,0,glass]],7)
  for(const s of [-1,1]){
    const x=s<0?329:412
    line([[x-19*s,177,-4,0,coal],[x,168,0,23,glass,18],
      [x+19*s,153,3,20,smoke,12],[x+34*s,141,2,0,silk]],6)
  }
  line([[291,206,26,0,ember],[273,201,37,16,steel],[255,197,46,16,glass],
    [222,198,68,12,black],[216,197,74,23,steel],[199,194,87,21,glass],
    [178,188,98,15,black],[163,182,98,0,clove]],8)
  for(const [i,path] of [
    [[194,185],[189,171],[180,143],[139,142],[125,150],[110,168]],
    [[189,187],[167,178],[146,172],[111,182],[103,193],[95,206]],
    [[191,190],[173,194],[150,195],[135,202],[129,208],[121,216]],
    [[201,184],[215,202],[222,228],[219,249],[214,261],[207,274]]
  ].entries()){
    line(path.map(([x,y],j)=>[x,y,78+7*j+6*i,
      [0,10,9,7,5,0][j],[coal,glass,steel,cinder,red,orange][j]]),5)
  }

  // A blade bends away from the hand along its thin edge. A narrow
  // line of fire is visible from either side of the obsidian.
  function blade(A,B,w,bend,small){
    const a=q(...A),b=q(...B),d=b.clone().sub(a).normalize()
    const U=d.clone().cross(front).normalize(),V=d.clone().cross(U)
    const row=(t,r)=>ring(6,(u,j)=>{
      const p=a.clone().lerp(b,t).addScaledVector(U,4*bend*t*(1-t)+r*cos(u))
        .addScaledVector(V,r*.54*sin(u))
      const f=small?j:(j+3)%6
      return vertex(p,f===0?t>.51?gold:orange:f===1||f===5?t>.75?red:glass:f===3?steel:black,
        .85+.33*cos(j*2.36+5*t),f===0?.055:0)
    })
    if(!small){
      stems.push([a.clone().lerp(b,.12).addScaledVector(U,bend*.36),.7,steel])
    }
    loft([[vertex(a,clove)],...small?[row(.38,w),row(.71,w*.65)]:
      [row(.25,w*.67),row(.54,w),row(.81,w*.67)],[vertex(b,gold)]])
  }
  const fan=[[132,217,93,215,4,5],[134,225,82,229,5,9],[139,234,72,245,6,13],
    [146,244,58,273,8,16],[156,254,55,309,10,21],[167,263,57,348,12,24],
    [180,271,78,381,13,27],[193,279,109,417,14,28],
    [210,286,159,438,15,29],[225,294,220,446,16,30]]
  const stems=[[q(131,207,120),0,coal],[q(127,212,121),1.1,clove]]
  for(const [i,[x,y,u,h,w,b]] of fan.entries()){
    const z=131+i*4
    blade([x,y,z],[u,h,z+24],w,-b,false)
  }
  stems.push([q(238,320,173),0,shadow])
  sweep(stems,3,front,paint)

  // Ember studs set into the brushed metal collar.
  for(const [x,y,z] of [[354,139,37],[367,144,44],[381,150,54]]){
    line([[x,y,z-28,0,shadow],[x,y,z,4.6,steel],[x-1,y-1,z+3,0,gold]],5)
  }
  line([[422,26,-12,0,black],[419,20,0,6,steel],[413,13,2,5,clove],[404,10,0,0,orange]],5)
  // A split, leaf-shaped mask curves into a single flame at the tip.
  const head=[[vertex(q(387,134,8),clove)]]
  for(const [i,[x,y,w,d]] of [[389,123,17,21],[391,107,28,30],
    [394,89,35,37],[398,71,37,39],[405,53,31,33],[414,34,21,25],
    [419,19,11,15]].entries()){
    head.push(ring(10,(a,j)=>{
      const u=sin(a),f=cos(a),ridge=j===1?12:0
      return vertex(q(x+w*u,y+7*u,d*f+ridge),
        j===1?steel:j===2||j===9?black:j===4?clove:glass,.86-.26*u+.33*cos(i*3.61+j),j===0&&i===5?.18:0)
    }))
  }
  head.push([vertex(q(411,9,-1),orange)])
  loft(head)
  for(let i=0;i<6;i++){
    const x=[355,333,316,313,328,346][i],y=[20,38,64,98,120,126][i]
    blade([415-i*9,33+i*16,-3],[x,y,-8-i*6],8-i*.54,10,true)
  }
  for(const [x,y,z,s] of [[388,95,35,1],[417,105,22,-1]]){
    line([[x-14,y-10*s,z-12,0,clove],[x-6,y-4*s,z+3,3,red],
      [x,y,z+4,4,orange],[x+5,y+3*s,z+2,3,gold],[x+11,y+8*s,z-7,0,red]],5)
  }
  line([[376,114,8,0,coal],[386,118,27,3,ember],[399,123,25,2.5,gold],
    [407,125,5,0,red]],4)
  return finish(.6133,1,.560808)
}
