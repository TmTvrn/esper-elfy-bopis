// Globule, Gallery 733. A walking lava lamp with a pewter cap,
// a knitted waistcoat and three long curls of wax leaving its palm.
import {v,up,front,ring,sculpt} from './cast-loft.js'

const {sin,cos,max,abs,PI}=Math
const coal=0x170f16,wool=0x2c252a,ash=0x54464b,silk=0x75686d,
  slate=0x2c424a,pine=0x20313a,ink=0x131d24,
  tin=0x786964,pewter=0xadaaab,silver=0xe2dcde,brass=0x8f5f39,
  amber=0xb8520d,gold=0xff9b22,sun=0xffdf61,cream=0xfff3cd,
  red=0xbd2b31,wine=0x54202c,plum=0x901a38,peach=0xff6331,
  flame=0xff660f,rose=0xc33d54,pink=0xffb0ae,white=0xffffff

export function globuleCast(){
  const {vertex,sweep,loft,stitch,finish}=sculpt()
  const q=(x,y,z)=>v(x,631-y,z).applyAxisAngle(up,-.156)
  function paint(p,n,c,i,j){
    const g=max(0,.76*n.z+.57*n.y-.33*n.x)**17
    const glass=c===red||c===amber||c===rose||c===plum
    return vertex(p,c,.78+.22*n.z-.12*n.x+.24*n.y+.17*sin(i*4.93+j*3.72),
      (glass?.36:.09)*g+(glass&&abs(n.z)<.22?.084:0))
  }
  const line=(rows,n=7)=>sweep(rows.map(([x,y,z,r,c,w=r])=>
    [q(x,y,z),r,c,w]),n,front,paint)

  // The long legs diverge under the coat. Broad spats and round
  // brass studs catch the light above the upturned pewter toes.
  for(const s of [-1,1]){
    const near=s<0,x=near?154:242,z=near?23:-51
    const leg=(y,r,c)=>[x+(near?.45:.28)*(555-y),y,z*(y-310)/245,r,c]
    line([leg(327,0,coal),leg(358,29,pine),leg(395,23,slate),
      leg(464,20,pine),leg(491,18,slate),leg(503,21,ink),leg(517,18,pine),
      leg(547,17,slate),leg(558,21,ink),leg(567,20,slate),leg(608,0,pine)],9)
    const shoe=[[vertex(q(x+20,631,z+17),tin)]]
    for(const [i,[y,w,d,X,c]] of [[631,29,34,20,tin],[624,37,40,18,silk],
      [613,40,42,16,pewter],[608,39,41,15,tin],[600,33,37,14,silver],
      [598,40,43,10,ink],[590,35,39,8,slate],
      [566,23,24,1,pine],[554,19,20,0,ink]].entries()){
      shoe.push(ring(11,(a,j)=>{
        const u=sin(a),f=cos(a),t=i<2?0:i===5?6:2
        return vertex(q(x+X+w*u+13*f,y+t*u,z+d*f+X*.9),c,
          .65+.21*f-.14*u+.23*cos(i*4.26+j*3.1),j===10&&i===2?.5:0)
      }))
    }
    shoe.push([vertex(q(x,541,z),slate)])
    loft(shoe)
    for(const y of [432,468,502,568,590]){
      const [X,,Z]=leg(y)
      const u=X-(y>550?4:13),h=Z+17
      line([[u+5,y,h-15,0,tin],[u,y,h,5,tin],[u-1,y-2,h+2,4,pewter],
        [u-2,y-4,h+4,0,silver]],5)
    }
  }

  // A narrow golden reservoir widens at the incandescent base.
  const lamp=[[vertex(q(270,383,3),tin)]]
  for(const [i,[x,y,w,d,c]] of [[268,370,54,48,brass],[266,361,64,53,gold],
    [265,353,63,54,sun],[265,347,61,51,amber],[268,305,51,46,amber],
    [270,257,40,38,brass],[272,223,32,31,amber],[270,203,35,32,brass],
    [269,168,43,38,amber],[268,135,34,33,tin]].entries()){
    lamp.push(ring(14,(a,j)=>{
      const u=sin(a),f=cos(a)
      return vertex(q(x+w*u,y+u*9,d*f),j===12&&i>2?gold:c,
        .73+.22*f-.14*u+.19*sin(j*4.91),j===1&&i===2?.76:0)
    }))
  }
  lamp.push([vertex(q(266,126,-3),tin)])
  loft(lamp)
  // The molten wax pinches into beads on its way up the glass.
  line([[246,362,31,0,gold],[256,357,49,16,sun],[262,344,50,15,flame],
    [265,324,45,4,gold],[261,300,46,6,flame],[270,280,45,20,red],
    [273,264,42,22,plum],[277,248,41,10,rose],[286,228,37,5,red],
    [278,202,34,9,red],[271,182,37,21,plum],[264,161,30,24,rose],
    [263,141,11,0,amber]],10)
  line([[261,362,29,0,sun],[276,349,48,8,flame],[292,332,48,21,red],
    [299,316,41,21,plum],[300,302,38,11,rose],[303,277,30,4,flame],
    [302,264,12,0,amber]],8)
  for(const [x,y,z,r] of [[260,265,39,9],[291,262,39,11],[278,312,44,11],
    [252,336,51,5],[284,302,46,5]]){
    line([[x,y+r,z-3,0,amber],[x,y+r*.5,z,r,flame],
      [x,y-r*.5,z,r,red],[x,y-r,z,0,rose]],6)
  }

  // Ribbed coat, open from the collar to the knee. The sleeve
  // edges roll in towards the lining as the shoulders narrow.
  const coat=[]
  for(const [i,[x,y,w,d,b]] of [[262,400,71,60,.75],[260,381,79,64,.69],
    [260,339,88,68,.65],[265,303,79,59,.56],[267,260,60,53,.48],
    [270,222,55,51,.47],[272,184,67,53,.47],
    [270,159,61,44,.41],[268,144,45,38,.52]].entries()){
    const row=[]
    for(let j=0;j<46;j++){
      const lining=j>22,t=(lining?45-j:j)/22
      const a=.24+b+(PI-b)*2*t,u=sin(a),f=cos(a)
      const r=(j%2?1:-1)*2.8-(lining?15:0)
      row.push(vertex(q(x+(w+r)*u,y+u*(i>5?-24:9)+f*11,(d+r)*f-4),
        lining?coal:j%2?ash:wool,.82+.17*f-.15*u+.21*cos(i*6.45+j)))
    }
    coat.push(row)
  }
  loft(coat)
  for(const edge of [coat[0],coat.at(-1)]){
    const a=edge.slice(0,23),b=edge.slice(23).reverse()
    if(edge===coat[0])stitch(b,a)
    else stitch(a,b)
  }
  // A single curved pocket takes the resting hand.
  line([[210,373,6,0,coal],[190,354,21,17,wool],[187,337,34,16,ash],
    [197,323,44,15,wool],[218,311,51,13,ash],[243,303,38,0,wool]],8)
  line([[249,174,-6,0,amber],[222,190,-3,13,gold],[203,218,1,11,rose],
    [185,236,8,10,amber],[177,248,12,11,pink],[191,278,25,11,rose],
    [205,301,43,11,gold],[209,315,49,13,red],[204,328,39,0,amber]],9)
  for(const [x,y,z] of [[248,210,51],[313,203,36]]){
    line([[x,y,z-29,0,coal],[x,y,z,8,tin],[x,y,z+6,6,pewter],
      [x-1,y-2,z+10,0,silver]],7)
  }
  for(let i=0;i<6;i++){
    const t=i/5,x=251+58*t,y=211-8*t+11*sin(t*PI),z=53-13*t+7*sin(t*PI)
    loft(ring(8,a=>ring(4,b=>{
      const k=i%2?.84:-.65,r=5+2.3*cos(b)
      return vertex(q(x+(8+2*cos(b))*cos(a),y-r*sin(a)*cos(k)+2*sin(b)*sin(k),
        z+r*sin(a)*sin(k)+2*sin(b)*cos(k)),sin(b)>.5?pewter:tin,.83+.26*sin(a))
    })).reverse(),true)
  }

  // Wax collects inside the narrow glass of the forearm.
  line([[287,165,-7,0,peach],[317,161,3,16,amber],[342,171,15,12,peach],
    [367,179,28,10,gold],[390,181,41,15,plum],[408,184,54,11,rose],
    [423,189,65,13,amber],[441,181,78,21,flame],[458,171,82,22,red],
    [475,180,88,0,peach]],9)
  for(const [i,[x,y,z]] of [[451,91,67],[488,78,86],[518,98,98]].entries()){
    line([[433+9*i,185,65,0,amber],[435+i*16,157,73+i*9,9,gold],
      [(x+433+16*i)/2-4,(y+151)/2,z,8,plum],[x-6,y+9,z+2,8,peach],
      [x-2,y+2,z,5,pink],[x,y,z-2,0,cream]],8)
  }
  // Three prongs peel off the bright ball, one above the other.
  line([[427,174,71,0,amber],[453,176,83,22,red],[480,189,90,31,plum],
    [513,203,98,49,peach],[541,190,101,40,red],[568,192,100,20,flame],
    [589,201,102,13,gold],[600,209,103,8,flame],[612,220,102,0,amber]],11)
  line([[457,181,81,0,red],[480,206,93,24,rose],[497,234,103,29,flame],
    [510,253,108,17,gold],[524,269,113,9,flame],[533,283,116,0,gold]],9)
  line([[493,196,93,0,peach],[523,210,103,29,sun],[550,229,104,18,flame],
    [569,246,109,13,amber],[583,263,111,8,flame],[591,279,113,0,gold]],9)
  const glow=[[vertex(q(517,200,102),red)]]
  for(const [r,d,c] of [[41,19,red],[34,37,flame],[22,48,gold],[13,52,sun],[6,53,cream]]){
    glow.push(ring(13,a=>vertex(q(517+r*cos(a)*1.25+r*sin(a)*.34,205-r*sin(a),97+d+r*.08*sin(a*4)),c)))
  }
  glow.push([vertex(q(517,205,152),white)])
  loft(glow)

  // An angled glass globe, narrow metal neck ring and pressed lid.
  function cap(x,y,z,w,d,h){
    const rows=[[vertex(q(x,y+h,z),tin)]]
    for(const [i,[k,r,c]] of [[1,.94,ash],[.85,1,pewter],[.66,.95,tin],
      [-.65,.95,silk],[-.76,1,pewter],[-1,.94,tin]].entries()){
      rows.push(ring(15,(a,j)=>{
        const u=sin(a),f=cos(a)
        return vertex(q(x+.33*k*h+r*w*u,y+k*h-.33*w*u,d*r*f+z),
          i===4&&j%3===1?silver:c,.84+.23*f+.24*sin(6*a)+.21*sin(2.67*j))
      }))
    }
    rows.push([vertex(q(x-4,y-h,z),ash)])
    loft(rows)
  }
  cap(268,137,1,51,45,16)
  const globe=[[vertex(q(262,148,0),amber)]]
  for(const [i,[x,y,w,d,c]] of [[260,127,44,38,gold],[254,110,55,52,amber],
    [245,84,63,61,amber],[237,58,60,55,brass],
    [229,39,46,43,amber],[224,29,31,29,tin]].entries()){
    globe.push(ring(16,(a,j)=>{
      const u=sin(a),f=cos(a)
      return vertex(q(x+w*u,y-.31*w*u,d*f),j===13&&i>1?cream:j===4?gold:c,
        .69+.22*f+.18*cos(i*3.61+j),j===10?.16:0)
    }))
  }
  globe.push([vertex(q(220,21,1),brass)])
  loft(globe)
  cap(217,27,0,32,33,14)
  const face=[[vertex(q(252,139,31),amber)]]
  for(const [i,[x,y,w,d,c]] of [[253,122,13,9,gold],[252,109,9,14,flame],
    [249,101,35,23,peach],[245,89,54,33,red],[242,73,54,33,rose],
    [238,56,45,28,red],[235,43,28,20,plum]].entries()){
    face.push(ring(14,(a,j)=>{
      const u=sin(a),f=cos(a),r=3*sin(j*4.25+i*.6)
      return paint(q(x+(w+r)*u,y-.31*u*w+r,37+(d+r)*f),
        v(u,(80-y)/46,f).normalize(),c,i,j)
    }))
  }
  face.push([vertex(q(231,37,31),red)])
  loft(face)
  for(const [x,y,z,r] of [[218,87,66,7],[280,64,60,7],[252,76,71,4]]){
    line([[x,y,z-15,0,red],[x,y,z,r+1,plum],
      [x,y,z+5,r,r<6?amber:coal],[x,y,z+8,r*.76,r<6?brass:coal],
      [x-2,y-2,z+9,1.4,pink],[x-3,y-3,z+9.5,0,white]],7)
  }
  line([[225,109,39,0,red],[238,105,60,2,wine],[253,99,65,4,coal],
    [270,91,62,4,wine],[283,85,48,0,plum]],7)
  // Narrow specular strips trace the continuous glass surface.
  for(const path of [
    [[338,168,10],[349,172,32],[370,177,39],[390,173,57],[413,181,61],[427,187,62]],
    [[437,172,72],[438,145,83],[439,125,76],[446,104,74],[452,92,62]],
    [[453,170,69],[461,145,91],[469,115,95],[480,92,90],[486,78,81]],
    [[468,163,74],[480,142,95],[492,125,103],[504,109,105],[513,97,93]],
    [[177,258,10],[180,244,23],[197,222,13],[217,198,14],[224,187,0]],
    [[178,87,0],[186,69,26],[197,52,32],[208,42,29],[212,38,14]],
    [[266,36,26],[278,43,45],[289,55,43],[300,72,29],[303,81,16]],
    [[276,368,31],[269,366,54],[248,360,55],[232,354,45],[222,353,21]]
  ]){
    line(path.map(([x,y,z],i)=>[x,y,z,i&&i<path.length-1?1.65:0,
      i===2?white:cream]),5)
  }
  return finish(.677328,1,.405347)
}
