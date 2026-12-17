// Thumbsquish, Gallery 44. The stalks try to look in three directions
// while the three fingers on each hand pick at the opposite thumb.
import {sculpt,v,ring,front,up,right} from './cast-loft.js'

const {PI,cos,sin}=Math
const leaf=0x98b310,lime=0xb9d91c,light=0xe1ef48,olive=0x8fa508
const damson=0x723582,purple=0xb04cbf,lilac=0xd874de
const throat=0x50132b,gum=0x922d3b,ivory=0xffe4ad,white=0xfff9e8,pupil=0x281e2b

export function thumbCast(){
  const {loft,sweep,vertex,finish}=sculpt()
  function strand(path,n=8){
    sweep(path.map(([x,y,z,r,c,w])=>[v(x,y,z),r,c,w]),n,front,(p,N,c,i,j)=>{
      const shade=.65+.36*N.y-.24*N.x+.23*N.z+.091*sin(i*4.83+j*3.94)
      return vertex(p,c,Math.max(.12,shade),Math.max(0,N.y+.37*N.z-.47)**4*.29)
    })
  }

  // A lopsided pear. A broad flat underside keeps the little copies
  // seated on their cards as well as the large one on the bursting box.
  const ribs=[[0,0,0,0],[0,160,127,olive],[32,244,179,leaf],[96,297,212,lime],
    [184,303,224,lime],[273,277,196,leaf],[379,256,152,lime],[466,230,127,lime],
    [534,159,113,light],[567,89,62,lime],[575,0,0,light]]
  function belly([y,w,d],a){
    const curve=1+.028*sin(a*3+y*.009)+.017*cos(5*a)
    return v(w*curve*sin(a),y,d*curve*cos(a))
  }
  loft(ribs.map(([y,w,d,c])=>w?ring(20,a=>{
    const p=belly([y,w,d],a)
    return vertex(p,c,.66-.19*sin(a)+.1*cos(a)+.13*sin(4*a+y*.011)+.07*cos(9*a-y*.014))
  }):[vertex(v(0,y,0),c||olive)]))

  // Small oval daubs follow the local slope and turn the corner with
  // the skin. Varying their spacing keeps the back as lively as the face.
  for(const [a,y,w,h] of [[.74,104,36,38],[1.31,229,63,58],[1.11,367,25,23],
    [1.13,447,55,45],[.02,538,44,28],[-.58,89,64,46],[-1.12,349,38,39],
    [-1.04,473,29,23],[-1.65,182,34,41],[-1.98,422,52,65],[-2.76,312,37,41],
    [-2.46,129,68,41],[2.96,484,39,32],[2.58,203,51,53],[1.96,358,65,45]]){
    const i=ribs.findIndex(([h])=>h>=y)
    const [y0,w0,d0]=ribs[i-1],[y1,w1,d1]=ribs[i],t=(y-y0)/(y1-y0)
    const p=belly([y,w0+t*(w1-w0),d0+t*(d1-d0)],a)
    const N=v(sin(a)*.77,(d0-d1)/(y1-y0),cos(a)).normalize()
    sweep([[-29,0],[-17,.77],[4,1],[10,0]].map(([d,r])=>[
      p.clone().addScaledVector(N,d),w*r,purple,h*r
    ]),9,v(cos(a),0,-sin(a)))
  }

  // Ripple the entire mouth down at both corners. The sides of the
  // opening roll back into the dark red well between the opposing teeth.
  const face=[[101,0,0,leaf],[135,211,100,leaf],[184,218,90,lime],[235,205,85,lime],
    [264,184,78,light],[265,170,60,lime],[256,165,54,throat],[224,156,49,gum],
    [203,131,35,throat],[202,0,0,gum]]
  loft(face.map(([z,w,h,c],i)=>w?ring(26,a=>{
    const x=cos(a),y=sin(a)
    const f=v(x*w,425+y*h*(1+.48*x*x)-x*x*(i<3?33:80),z-x*x*33)
    return vertex(f,c,.82-.28*x+.13*y+.11*cos(4*a+i))
  }):[vertex(v(0,425,z),c)]))
  for(const [x,y,w,r] of [[-52,445,25,.11],[-5,449,24,.1],[100,371,28,-.52]]){
    loft([[-7,0,gum],[1,.88,ivory],[25,1,ivory],[33,.83,white],[36,0,ivory]].map(([d,t,c])=>{
      const p=v(x,y,216+d)
      if(!t)return [vertex(p,c)]
      return ring(8,(_,i)=>{
        const u=[1,.79,-.79,-1,-1,-.79,.79,1][i],l=[.85,1,1,.85,-.85,-1,-1,-.85][i]
        return vertex(p.clone().add(v(u*w,l*44,0).multiplyScalar(t).applyAxisAngle(front,r)),c,.89-.16*u+.13*l)
      })
    }))
  }

  // Each pupil is part of the spherical cap. Offset the gaze within
  // the white independently of the stalk and cup, as in the portrait.
  for(const [x,y,z,r,k,gx,gy] of [[-191,675,12,87,-1,.32,.16],[-14,874,-7,126,0,.21,.014],[191,702,27,107,1,-.37,.15]]){
    strand([[k*99,432,-7,0,leaf],[k*117,490,0,69,lime],[k*146,548,12,47,lime],
      [x*.91,y-r*.91,z,38,leaf],[x*.97,y-r*.71,z,43,olive],[x,y-r*.49,z,0,lime]],10)
    const center=v(x,y,z)
    const shell=[[-1,0,damson],[-.81,.58,purple],[-.39,.92,purple],[.04,1,purple],
      [.48,.86,lilac],[.6,.762,damson],[.635,.73,ivory],[.86,.56,ivory],
      [.99,.382,ivory],[1,.361,pupil],[1.062,.256,0x372d29],[1.104,0,pupil]]
    function eye(x,y,z,t){
      return v(x,y,z).multiplyScalar(r).applyAxisAngle(up,gx*t).applyAxisAngle(right,-gy*t).add(center)
    }
    loft(shell.map(([z,w,c],i)=>{
      const turn=Math.max(0,Math.min(1,(i-6)/2))
      return w?ring(13,a=>vertex(eye(w*cos(a),w*sin(a),z,turn),c,
        .89+.31*sin(a)-.13*cos(a)+.094*cos(5*a+i*4.1),i===10?.016:0)):[vertex(eye(0,0,z,turn),c)]
    }))
    const p=eye(k===1?-.12:.127,.137,1.067,1)
    const d=v(0,0,1).applyAxisAngle(up,gx)
    sweep([[-.065,0],[.01,.111],[.066,.078],[.08,0]].map(([z,w])=>[
      p.clone().addScaledVector(d,z*r),w*r,white
    ]),7,right,pt=>vertex(pt,white))
  }

  for(const s of [-1,1]){
    strand([[185*s,299,30,0,leaf],[234*s,287,69,50,lime],[260*s,238,122,64,lime],
      [249*s,198,174,63,lime],[204*s,172,224,63,lime],[146*s,171,260,61,lime],
      [104*s,200,277,62,lime],[81*s,238,283,67,lime],[61*s,254,289,51,lime],
      [52*s,259,295,0,leaf]],10)
    for(let j=0;j<3;j++){
      const y=285-42*j-9*s,z=290+j*16
      strand([[103*s,y-35,z-38,0,leaf],[84*s,y-10,z-6,27,leaf],[62*s,y+9,z+10,27,light],
        [35*s,y+13,z+22,25,lime],[17*s,y+4,z+26,23,leaf],[9*s,y-8,z+27,14,olive],
        [7*s,y-17,z+24,0,lime]],7)
    }
  }

  // The spiral is on the viewer's right. The first bend reaches back
  // behind the pear, then the tip winds a little toward the viewer.
  const tail=[[160,182,-54,0,leaf],[183,156,-152,53,leaf],[230,159,-204,54,lime],
    [299,170,-229,56,lime],[366,181,-221,56,purple]]
  for(let j=0;j<=30;j++){
    const a=-1.22+j*.354,r=174-j*5.06
    const c=(Math.floor((j+1)/3)%2)?lime:purple
    tail.push([405+r*cos(a),347+r*sin(a),-191+5*j,Math.min(56,r*.75),c])
  }
  tail.push([405,347,-25,0,lime])
  // Narrow transitions between the alternating stripes.
  const spiral=[]
  for(const row of tail){
    const prev=spiral.at(-1)
    if(prev&&prev[4]!==row[4]&&prev[3]&&row[3]){
      spiral.push([...prev.slice(0,4).map((v,i)=>.35*v+.65*row[i]),prev[4]])
    }
    spiral.push(row)
  }
  strand(spiral,9)
  return finish(.94004,1,.65348)
}
