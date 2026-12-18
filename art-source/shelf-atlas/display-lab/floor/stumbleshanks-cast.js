// Stumbleshanks, Gallery 180. The crossed shins pass in front of each
// other. A flat section of the downstage shoe sits on the wire carriage.
import {v,ring,sculpt,front} from './cast-loft.js'

const {sin,cos}=Math
const lime=0xaebe23,green=0x8cad18,leaf=0xd2df2d
const butter=0xffdea3,cream=0xffe7b4,white=0xffefc6
const glove=0xc11858,heel=0x801039,rose=0xe62968,berry=0xac1255
const wine=0x66132f,plum=0x331123

export function stumbleshanksCast(){
  const {loft,vertex,sweep,finish}=sculpt()
  const light=n=>.82+.29*n.y-.22*n.x+.16*n.z
  const paint=(p,n,c)=>vertex(p,c,light(n))
  const chest=[[408,42,49,green],[446,112,93,green],[526,147,139,lime],
    [633,126,119,leaf],[705,107,105,lime],[789,124,98,lime],
    [861,102,73,leaf],[894,48,44,lime]]
  const center=y=>18-(y-647)*.31
  loft([[vertex(v(84,396,29),green)],...chest.map(([y,w,d,c])=>ring(10,a=>{
    const x=sin(a),z=cos(a)
    return vertex(v(center(y)+w*x,y+x*w*.16,25+d*z),c,.76-.23*x+.23*z)
  })),[vertex(v(-59,907,0),green)]])

  // A square spiral with mitred bends. One closed strip per mark,
  // even on the tiny upturned toe.
  function spiral(at,c){
    const path=[[-.74,-1.22],[-.74,.82],[.91,.82],[.91,-.84],
      [-.19,-.84],[-.19,.27],[.38,.27],[.38,-.37]]
    const basis=(i,j)=>{
      const [x,y]=path[i],[u,t]=path[j]
      return [Math.sign(y-t),Math.sign(u-x)]
    }
    const end=p=>[vertex(at(...p,0).lerp(at(...p,1),.5),c)]
    loft([end(path[0]),...path.map(([x,y],i)=>{
      const [u,t]=i?basis(i-1,i):[0,0],[a,b]=i<path.length-1?basis(i,i+1):[0,0]
      return [[1,0],[1,1],[-1,1],[-1,0]].map(([s,d])=>
        vertex(at(x+s*.158*(a+u),y+s*.158*(b+t),d),c,.78+.22*d))
    }),end(path.at(-1))])
  }
  function patch(at,w,h,c){
    loft([[vertex(at(0,0,-24),c)],ring(10,a=>
      vertex(at(w*cos(a),h*sin(a),0),c,.84+.14*sin(a))),
      ring(10,a=>vertex(at(w*.76*cos(a),h*.76*sin(a),8),c,.95+.14*sin(a))),
      [vertex(at(0,0,12),c)]])
  }
  const belly=(x,y,z)=>v(51+x-.2*y,551+y,171-.0029*x*x-.0021*y*y+z)
  patch(belly,113,116,cream)
  spiral((x,y,d)=>belly(48*x+44*y,-44*x+48*y,d?18:-10),berry)

  // Close-set eyes looking down at the wire, with a surprised hollow O.
  for(const s of [-1,1]){
    const eye=(x,y,z)=>v(-36+s*57+x-.28*y,802+s*19+y+.18*x,117+z-.19*x*s)
    loft([[vertex(eye(0,0,-55),green)],...[
      [65,74,-4,heel],[60,69,9,berry],[49,57,12,butter],[40,48,19,cream]
    ].map(([w,h,z,c])=>ring(10,a=>vertex(eye(w*cos(a),h*sin(a),z),c,.99+.12*sin(a)-.08*cos(a)))),
    [vertex(eye(0,0,25),white)]])
    loft([[vertex(eye(18,-12,8),plum)],ring(6,a=>
      vertex(eye(19+11*cos(a),-13+14*sin(a),26),plum)),[vertex(eye(19,-13,27),plum)]])
  }
  const lip=(x,y,z)=>v(33+x-.32*y,704+y+.18*x,135+z)
  loft([[vertex(lip(0,0,-61),green)],...[
    [50,59,-13,berry],[48,54,9,rose],[35,42,11,glove],[32,39,7,wine],[20,25,3,plum]
  ].map(([w,h,z,c])=>ring(9,a=>vertex(lip(w*cos(a),h*sin(a),z),c,1+.16*sin(a)))),
  [vertex(lip(0,0,1),plum)]])

  // Candy stripes run all the way around each limb. Two close rows
  // at every colour break hold the painted edge in side view.
  function striped(a,b,r,count,c=lime){
    const row=(f,k)=>[a.clone().lerp(b,f),r,k]
    const ribs=[row(.019,c)]
    for(let i=1;i<count;i++){
      const next=c===lime?butter:lime
      ribs.push(row(i/count-.024,c),row(i/count+.024,next))
      c=next
    }
    sweep([[a,0,ribs[0][2]],...ribs,row(.982,c),[b,0,c]],6,front,paint)
  }
  sweep([[v(-73,851,-5),0,green],[v(-90,877,-26),31,lime],
    [v(-138,917,-91),31,lime],[v(-164,922,-112),33,cream],
    [v(-212,919,-151),32,cream],[v(-235,912,-165),32,lime],
    [v(-261,882,-180),33,lime],[v(-269,868,-183),35,glove],
    [v(-274,843,-184),33,berry],[v(-259,807,-181),0,heel]],6)
  sweep([[v(-31,861,-4),0,lime],[v(-43,903,-52),26,lime],
    [v(-62,945,-124),24,cream],[v(-79,968,-164),25,lime],
    [v(-106,975,-193),28,lime],[v(-127,970,-202),28,butter],
    [v(-151,955,-211),27,glove],[v(-158,937,-220),20,berry],[v(-160,928,-221),0,heel]],6)

  for(const s of [-1,1]){
    const hand=s<0?v(-329,593,48):v(310,760,40)
    striped(s<0?v(-51,652,21):v(82,688,7),hand,25,5)
    const to=(x,y,z)=>v(hand.x+x*s,hand.y+y+.24*x*s,hand.z+z)
    loft([[vertex(to(0,0,-41),heel)],
      ...[[-17,61,glove],[17,57,berry],[31,39,rose]].map(([z,r,c])=>
        ring(6,a=>vertex(to(r*cos(a)*s,r*sin(a),z),c,.87+.24*sin(a)))),
      [vertex(to(0,0,38),glove)]])
    sweep([[to(-77,1,0),0,berry],[to(-52,1,0),33,heel],
      [to(-42,1,0),40,rose],[to(-28,1,0),33,glove],[to(-20,1,0),0,berry]],6)
    const digits=s<0?[[-17,128],[101,87],[139,-24],[-48,-86]]:
      [[7,124],[105,82],[154,-24],[-27,-92]]
    for(const [j,[x,y]] of digits.entries()){
      const a=to(x*.23,y*.24,9),b=to(x,y,18)
      sweep([[a,0,berry],[a.clone().lerp(b,.18),20,glove],
        [a.clone().lerp(b,.77),j===3?26:29,glove],
        [b,26,berry],[to(x*1.06,y*1.05,20),0,heel]],4,front,paint)
    }
  }

  // The toes curl in opposite planes. One presents its inlay on the
  // upper, and the other shows the same motif on the underside.
  striped(v(117,467,18),v(-106,249,42),25,5)
  striped(v(-101,256,45),v(-45,83,77),24,4, lime)
  striped(v(8,455,80),v(86,237,123),27,4)
  striped(v(74,249,121),v(198,139,159),25,3,butter)
  for(const [x,y,z,c] of [[-105,251,44,lime],[81,244,122,butter]]){
    loft([[vertex(v(x,y-25,z),c,.7)],...[-11,12].map(h=>ring(6,t=>
      vertex(v(x+23*sin(t),y+h,z+23*cos(t)),c,.94-.23*sin(t)+.19*cos(t)))),
      [vertex(v(x,y+25,z),c)]])
  }
  loft([[vertex(v(6,0,95),heel)],...[
    [0,83,51,0,heel],[17,106,64,6,heel],[45,121,76,9,berry],
    [85,114,66,13,glove],[115,79,48,36,rose]
  ].map(([y,w,d,t,c])=>ring(8,a=>vertex(v(t+w*sin(a),y,93+d*cos(a)),c,.78+.24*cos(a)-.1*sin(a)))),
  [vertex(v(57,131,122),glove)]])
  const sole=(x,y,z)=>v(238+x+.37*y,204+y,170+z-.13*x)
  loft([[vertex(sole(0,0,-63),heel)],...[
    [74,126,-49,glove],[87,148,-19,rose],[88,150,27,glove],[77,138,49,berry],[61,113,52,heel]
  ].map(([w,h,z,c])=>ring(8,a=>vertex(sole(w*cos(a),h*sin(a),z),c,.93+.26*sin(a)))),
  [vertex(sole(0,0,54),berry)]])
  spiral((x,y,d)=>sole(46*x-4*y,57*y+22*x,d?58:42),cream)
  spiral((x,y,d)=>v(25+35*x-7*y,67+10*x+30*y,171-4*x-11*y-12*(x*x+y*y)+(d?12:-22)),cream)
  return finish(.95747,1,.47665)
}
