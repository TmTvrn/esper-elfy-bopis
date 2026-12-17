// Eddy Spiral, Gallery 59. Three feet, three tasting spoons, and a
// newborn galaxy stirred into two trails of pink sugar on the long spoon.
import {sculpt,ring,v,front,up,right} from './cast-loft.js'

const {cos,sin,PI}=Math
const violet=0x764772,mauve=0xa56898,orchid=0xca8dc1
const silk=0x87401c,amber=0xc57828,sun=0xfcb23b,cream=0xffdf8e
const shadow=0x431738,ink=0x270f2d,white=0xfffcf3,ivory=0xffead6
const copper=0x8f5e54,silver=0xf5c69e,claret=0x9f3164,rose=0xff5fa4,petal=0xffbadf

export function eddyCast(){
  const {vertex,loft,sweep,finish}=sculpt()
  function shine(p,N,c,i,j){
    const d=sin(i*4.19+j*2.62+.012*p.y)
    const light=.72+.36*N.y-.26*N.x+.24*N.z+.153*d
    const glaze=Math.max(0,N.y*.62-N.x*.41+N.z*.68)**14
    return vertex(p,c,Math.max(.13,light),.31*glaze)
  }
  function line(points,n=8,axis=front){
    sweep(points.map(([x,y,z,r,c,w])=>[v(x,y,z),r,c,w]),n,axis,shine)
  }

  // A weight-bearing pair of feet and a third halfway through a step.
  for(const [x,z] of [[-283,39],[-172,-97]]){
    const h=x<-220?-1:1
    line([[x,0,z,0,violet],[x,0,z,41,mauve],[x,11,z,47,orchid],
      [x-h*3,34,z,28,orchid],[x-h*6,69,z,15,mauve],
      [x-h*9,119,z,13,orchid],[-213+h*38,302,z*.38,12,mauve],
      [-213+h*22,393,-12,22,violet],[-211,469,z*.14,0,violet]],9)
  }
  line([[-221,453,-4,0,violet],[-190,398,43,21,violet],[-151,377,78,19,mauve],
    [-96,362,98,16,mauve],[-55,350,106,19,orchid],[-48,329,112,16,mauve],
    [-66,280,125,12,violet],[-87,219,137,13,orchid],[-86,203,142,25,mauve],
    [-76,188,146,37,orchid],[-73,176,146,32,mauve],[-69,168,146,0,violet]],9)
  line([[-211,353,-16,0,violet],[-212,402,-10,37,violet,43],
    [-213,483,-7,74,mauve,68],[-207,566,-8,68,violet,54],
    [-218,654,0,62,mauve,51],[-216,734,-4,60,violet,48],[-206,804,-17,0,orchid]],13)

  // The open coat is one folded piece of fabric. Around the back of
  // the body, alternate the pleats and turn the hem up on the right.
  const coat=[[834,83,cream],[812,79,amber],[775,71,sun],[729,88,amber],
    [651,89,amber],[562,101,sun],[442,133,amber],[312,210,sun],
    [294,218,cream],[289,212,amber],[310,195,sun],[442,118,amber],
    [562,89,silk],[651,77,silk],[729,76,silk],[775,61,amber],
    [812,67,sun],[832,73,sun]]
  function fold(a,[y,w,c]){
    const f=Math.max(0,(610-y)/320)
    const arc=a+.17*sin(a)
    const p=1+.088*cos(9*a)+.027*sin(13*a)
    const q=v(-219+p*w*sin(arc),y+f*(21*sin(4*a)+14*sin(a)),
      -15+p*w*.82*cos(arc))
    return vertex(q,c,.74+.36*cos(9*a)+.19*cos(a)-.19*sin(a)+.079*sin(6*a+.048*y))
  }
  const folds=Array.from({length:23},(_,j)=>{
    const a=.7+j*(2*PI-1.4)/22
    return coat.map(row=>fold(a,row))
  })
  loft([[fold(.65,[612,107,sun])],...folds,[fold(2*PI-.65,[605,109,sun])]])

  // With the sleeves turned back, the hands can hover over the rim.
  const cuffs=[[
    [-225,731,-21,0,silk],[-271,713,2,57,amber],[-300,697,31,69,sun],
    [-326,669,53,58,amber],[-338,657,68,71,sun],[-349,638,83,60,amber],
    [-368,622,101,72,sun],[-373,619,108,65,cream],[-369,622,101,56,silk],
    [-354,638,86,47,silk],[-337,652,63,0,shadow]
  ],[
    [-225,746,-37,0,silk],[-163,770,-53,51,sun],[-117,771,-55,43,amber],
    [-92,762,-61,56,sun],[-75,756,-62,50,amber],[-54,751,-64,67,sun],
    [-33,745,-64,58,amber],[-4,738,-63,71,sun],[3,735,-62,59,cream],
    [-13,741,-65,53,silk],[-48,757,-69,0,shadow]
  ]]
  for(const [j,path] of cuffs.entries()){
    const axis=j?v(1,-.29,0):v(-.48,-.54,.72)
    const A=axis.clone().cross(up).normalize(),B=axis.clone().cross(A).normalize()
    loft(path.map(([x,y,z,r,c],i)=>{
      if(!r)return [vertex(v(x,y,z),c)]
      return ring(11,(a,k)=>{
        const N=A.clone().multiplyScalar(cos(a)).addScaledVector(B,sin(a))
        return shine(v(x,y,z).addScaledVector(N,r),N,c,i,k)
      })
    }))
  }
  line([[-301,694,32,0,violet],[-333,655,76,21,violet],[-358,624,108,25,violet],[-346,599,132,23,mauve],
    [-318,577,149,16,orchid],[-234,539,186,12,mauve],[-206,520,204,19,orchid],
    [-182,506,216,34,orchid],[-158,494,219,28,mauve],[-153,478,226,0,violet]])
  line([[-46,748,-74,0,violet],[-13,737,-61,23,violet],[18,724,-56,18,mauve],
    [127,637,-27,13,orchid],[156,631,-25,16,mauve],[186,636,-18,11,violet],
    [261,672,4,16,orchid],[283,675,13,23,orchid],[312,668,21,19,mauve],[332,661,26,0,violet]])
  for(let j=0;j<4;j++){
    const x=-203+j*21,y=492-j*5
    line([[x-5,y+22,206,0,mauve],[x-4,y+14,225,14,orchid],
      [x,y+1,234,13,orchid],[x+4,y-22,236,11,mauve],
      [x+8,y-37,224,10,violet],[x+9,y-34,208,0,mauve]],6)
  }
  // The lifted hand traces the outer turn with its long index finger.
  for(const [dx,y,z] of [[22,597,73],[73,569,66],[113,588,36],[132,594,0]]){
    line([[294,668,15+z*.16,0,violet],[304,669,16+z*.22,14,orchid],
      [293+dx*.61,652,22+z*.67,12,mauve],[288+dx*.84,627,23+z*.8,10,orchid],
      [286+dx,y+14,23+z,9,mauve],[284+dx,y+5,24+z,10,orchid],[280+dx,y,24+z,0,violet]],6)
  }

  // Arch from the collar to the tilted face in a single continuous sweep.
  line([[-214,647,-10,0,shadow],[-214,704,-8,49,violet],[-221,763,-4,41,mauve],
    [-200,831,-23,35,mauve],[-160,894,-44,36,orchid],[-108,942,-59,33,mauve],
    [-43,966,-62,33,orchid],[16,956,-51,34,mauve],[68,920,-38,42,orchid],
    [106,886,-24,62,mauve],[132,863,4,69,violet],[164,835,13,0,violet]],12)
  const head=v(184,828,20)
  const face=(x,y,z)=>v(x,y,z).applyAxisAngle(right,.24).applyAxisAngle(front,-.483).add(head)
  function feature(x,y,section,n=12){
    loft(section.map(([z,r,c])=>r?ring(n,a=>vertex(face(x+r*cos(a),y+r*sin(a),z),c,
      .85-.22*cos(a)+.21*sin(a))):[vertex(face(x,y,z),c)]))
  }
  const dome=[[-111,0,violet],[-94,49,mauve],[-62,88,mauve],[-18,98,orchid],
    [40,93,mauve],[77,78,orchid],[102,61,mauve],[116,0,violet]]
  loft(dome.map(([y,w,c])=>w?ring(16,a=>vertex(face(w*sin(a),y,.94*w*cos(a)),
    c,.8-.29*sin(a)+.16*cos(3*a)+.0018*y)):[vertex(face(0,y,0),c)]))
  for(const [x,y,r] of [[-43,-8,48],[55,-18,28]]){
    feature(x,y,[[-.4,0,violet],[-.16,1.08,violet],[.2,1.12,orchid],[.44,1,shadow],
      [.45,.89,0xe1a8b7],[.67,.79,ivory],[.91,.53,0xf2ccb5],[1,0,ivory]]
      .map(([z,w,c])=>[75+r*z,w*r,c]),14)
    feature(x-r*.24,y+r*.35,[[75+r*.76,0,white],[75+r*.99,r*.246,white],[75+r*1.045,0,white]],7)
  }
  feature(12,-72,[[43,0,violet],[72,19,mauve],[81,16,orchid],[85,12,shadow],[84,9,ink],[79,0,ink]],11)
  // A small folded cap above the big eye. The fan broadens toward
  // the far temple, with its tied ends lifting into the silhouette.
  loft([[45,0,silk],[54,90,amber],[66,92,cream],[76,84,amber],[85,0,silk]].map(([y,w,c])=>
    w?ring(13,a=>vertex(face(w*sin(a),y,w*cos(a)),c,.87-.34*sin(a))):[vertex(face(0,y,0),c)]))
  function pleat(path){
    sweep(path.map(([x,y,z,r,c,w])=>[face(x,y,z),r,c,w]),7,front,shine)
  }
  for(let i=0;i<3;i++){
    pleat([[-63,74,42-i*15,0,silk],[-39,88,35-i*23,22,amber,32],
      [16,101,52-40*i,31,sun,30],[71,74,62-43*i,30,cream,22],[95,58,67-53*i,0,amber]])
  }
  pleat([[-67,76,47,0,silk],[-60,86,51,13,amber],[-52,96,55,18,sun],[-48,108,62,9,cream],[-45,111,62,0,sun]])
  for(const s of [-1,1])pleat([[-46,81,46+s*4,0,amber],[-58,96,42,13,sun],[-82,101+s*16,48,9,cream],
    [-115,97+s*32,46,0,amber]])

  // Three measuring spoons catch the light in their hollow bowls.
  line([[-265,739,-22,0,copper],[-270,714,16,6,silver],[-242,691,49,5,silver],
    [-212,681,61,5,copper],[-177,686,48,5,silver],[-158,717,10,6,cream],
    [-163,737,-6,0,copper]],6)
  function bowl(point,w,h,n=9){
    const rows=[[-19,0,copper],[-11,.72,copper],[0,1,silver],[5,.97,ivory],
      [4,.82,cream],[-8,.52,copper],[-11,0,silver]]
    loft(rows.map(([z,r,c])=>r?ring(n,a=>vertex(point(w*r*cos(a),h*r*sin(a),z),c,
      .85+.28*sin(a+.2)+.32*cos(a*3))):[vertex(point(0,0,z),c)]))
  }
  for(let j=0;j<3;j++){
    const x=-233+37*j,y=600+j*16,z=90-j*9,r=29-6*j
    line([[x-8,702,33,0,silver],[x-10,688,53,6,cream],[x,666,z-15,6,silver],
      [x,y+12,z-5,5,copper],[x,y+5,z-3,0,silver]],6)
    const clasp=ring(7,a=>v(x-8+9*cos(a),684+9*sin(a),60-j))
    line(clasp.map((pt,i)=>[...pt.toArray(),i&&i!==6?4:0,i%2?ivory:silver]),5)
    bowl((u,t,d)=>v(x+u,y+t,z+d),r,r*1.1)
  }
  line([[-292,497,217,0,copper],[-287,496,219,10,cream],[-256,491,220,7,silver],
    [-170,472,219,8,copper],[39,416,222,6,silver],[85,404,222,9,copper],[107,401,220,0,copper]])
  bowl((x,y,z)=>v(x,y,z).applyAxisAngle(right,-1.16).applyAxisAngle(front,-.186)
    .add(v(102,408,220)),64,35,12)

  // The outer curl meets the spoon. Tip the disc toward shorter visitors
  // so the miniature still has a visible eye of light between both arms.
  const center=v(154,504,-15)
  const galaxy=(x,y,z)=>v(x,y,z).applyAxisAngle(right,.362).add(center)
  function spark(p,r,c,twinkle){
    const n=twinkle?8:4
    loft([[0,-1],[1,0],[0,1]].map(([w,z])=>w?ring(n,(a,i)=>{
      const s=twinkle&&i%2?.34:1
      return vertex(p.clone().add(v(s*r*cos(a),s*r*sin(a),0)),i%2?c:white)
    }):[vertex(p.clone().add(v(0,0,z*r*.74)),c)]))
  }
  for(const s of [-1,1]){
    const path=[]
    for(let j=0;j<=40;j++){
      const t=j/40,r=.061+.939*t,a=1.81+(1-t)*7.15
      const p=galaxy(s*249*r*cos(a),2*sin(31*t),s*237*r*sin(a))
      const w=(17-8*t+3*sin(41*t))*Math.min(1,.32+j*.19)
      path.push([p,j&&j<40?w*.55:0,t<.19?cream:j%4?rose:petal,w])
      if(j%2||j>22){
        const q=p.clone().add(v(4*cos(j*3),4*sin(j*2),4*s*sin(j*7)))
        spark(q,j%5===1?21:11+2*sin(j),j%2?petal:cream,j%3===1)
      }
    }
    sweep(path,6,up,(p,N,c,i)=>vertex(p,N.y<-.36?claret:c,1,
      .3*Math.max(0,sin(i*17)+N.z*.8)**3))
  }
  loft([[-18,0,petal],[-12,34,rose],[-3,49,petal],[7,44,cream],
    [12,26,white],[18,0,white]].map(([y,r,c])=>r?ring(12,a=>
    vertex(galaxy(r*sin(a),y,r*cos(a)),c)):[vertex(galaxy(0,y,0),c)]))
  return finish(.86383,1,.55041)
}
