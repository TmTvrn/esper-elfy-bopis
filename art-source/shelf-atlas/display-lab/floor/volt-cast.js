// Voltkin, Gallery 258. The charging sphere runs on its fists. The gold
// windings follow each elbow down to the bolts on the backs of the hands.
import {sculpt,v,ring,right,front,up} from './cast-loft.js'

const {PI,cos,sin,sqrt}=Math
const coal=0x161422,slate=0x41393f,glove=0x39333b,soot=0x1c1920,dust=0x857065
const etch=0xb09e88,gold=0xffba0c,yellow=0xffda00,arc=0xfff34b,glow=0xfffdab
const black=0x0f0e19,cream=0xffdda3

export function voltCast(){
  const {loft,sweep,vertex,finish}=sculpt()
  function paint(p,N,c,i,j){
    const flicker=sin(.12*p.z+3.86*j+i*1.7)
    const light=.72+N.y*.4+N.x*-.19+.19*N.z+.243*flicker
    const rim=Math.max(0,.89*N.y-.55*N.x+.33*N.z)**14
    return vertex(p,c,Math.max(.21,light),.089*rim)
  }
  function reach(path,n=7,axis=front){
    sweep(path.map(([x,y,z,r,c,w])=>[v(x,y,z),r,c,w]),n,axis,paint)
  }

  // One spherical dynamo carries all of the sockets. Wrap the grin,
  // brows and lightning mark directly over its curvature.
  const center=v(0,628,-24),radius=208
  const depth=(x,y)=>center.z+sqrt(Math.max(0,radius**2-x*x-(y-center.y)**2))
  const skin=(x,y,z=0)=>v(x,y,depth(x,y)+z)
  reach([[-1,0,soot],[-.91,.42,coal],[-.7,.72,slate],[-.4,.92,glove],
    [0,1,slate],[.385,.93,slate],[.741,.69,slate],[.938,.35,glove],[1,0,slate]]
    .map(([h,r,c])=>[0,center.y+h*radius,center.z,r*radius,c]),16)
  function stitch(points,c,r,axis=front,n=4){
    sweep(points.map((p,i)=>[p,i&&i<points.length-1?r:0,c]),n,axis,paint)
  }
  // A pointed ribbon with a short reverse step. Fit it both to the round
  // forehead and to the sloping backs of the knuckles.
  function bolt(map){
    const rows=[[20,97,20],[3,89,35],[-19,34,11],[-25,18,8],[-26,14,44],[-39,-12,31],
      [-4,-16,29],[-23,-78,-12],[-31,-98,-31]]
    loft(rows.map(([l,y,r],i)=>{
      if(l===r)return [vertex(map(l,y,5),gold)]
      return [[l,5],[l,-21],[r,-21],[r,5]].map(([x,z])=>vertex(map(x,y,z),
        z<0?gold:i%3?yellow:arc))
    }))
  }
  bolt((x,y,z)=>skin(x,728+y*.93,z+4+Math.max(0,y)*.054))
  for(const s of [-1,1]){
    // The middle of the socket angles down. Raised dark rims surround a
    // yellow lens with a smaller black pupil at the inner edge.
    const origin=skin(s*83,634,-5)
    const turn=(x,y,z)=>v(x,y,z).applyAxisAngle(front,s*.49).applyAxisAngle(up,s*.4).add(origin)
    const rings=[[-32,0,coal],[-13,1,soot],[9,1,black],[17,.84,coal],
      [19,.75,gold],[27,.59,yellow],[31,.34,arc],[34,0,glow]]
    loft(rings.map(([d,r,c])=>r?ring(10,a=>vertex(turn(r*72*cos(a),r*55*sin(a),d),
      c,1-.25*sin(a))):[vertex(turn(0,0,d),c)]))
    sweep([[24,0],[32,10],[37,9],[39,0]].map(([z,r])=>[turn(-s*10,0,z),r,black,r*1.61]),7,right)
    const curl=[[73,741],[74,750],[85,749],[89,736],[80,725],[62,730],[55,749],[68,767],
      [94,769],[113,745],[107,714],[75,688],[109,704],[141,695],[163,674],[174,647],
      [170,626],[150,617],[139,629],[145,641],[157,641],[158,632]]
    stitch(curl.slice(0,12).map(([x,y])=>skin(s*x,y,1)),etch,6.5)
    stitch(curl.slice(11).map(([x,y])=>skin(s*x,y+1,1)),etch,7.5)
    // The brass electrodes sit in black collars and have faceted heads.
    reach([[s*68,782,0,0,coal],[s*79,810,0,26,coal],[s*93,841,0,17,slate],
      [s*104,862,0,20,soot],[s*106,865,0,20,gold],[s*114,881,0,20,yellow],
      [s*116,885,0,20,coal],[s*134,921,0,22,slate],[s*141,935,0,0,coal]])
    reach([[s*128,909,0,0,gold],[s*135,923,0,35,gold],[s*147,947,0,42,yellow],
      [s*155,970,0,28,arc],[s*162,979,0,0,glow]],6)
  }

  function grin(x){
    return 517+62*(x/149)**2
  }
  // A black gasket follows the row of slightly uneven enamel blocks.
  loft([[-29,0],[-15,1],[9,1],[11,.87],[9,0]].map(([z,r])=>r?ring(18,a=>{
    const x=154*r*cos(a),y=grin(x)+sin(a)*46*r
    return vertex(skin(x,y,z),black)
  }):[vertex(skin(0,grin(0),z),black)]))
  for(let i=0;i<6;i++){
    const x=-117.5+i*47
    const h=34-.00085*x*x
    loft([[-21,0,coal],[-4,1,soot],[15,.94,dust],[20,.78,cream],[22,0,cream]].map(([d,r,c])=>
      r?ring(4,a=>{
        const u=x+r*22.8*(cos(a)-sin(a))
        return vertex(skin(u,grin(u)+h*r*(cos(a)+sin(a)),d),c,.99+.13*cos(a))
      }):[vertex(skin(x,grin(x),d),c)]))
  }

  for(const s of [-1,1]){
    // Two small counterweights run behind the body. Their swept-back
    // stance keeps the coils clear of both heels.
    const x=99*s,y=s<0?409:354,z=s<0?-224:-139
    reach([[s*53,558,-63,0,coal],[s*71,503,-92,38,coal],
      [s*91,452,(z-100)/2,33,glove],[x,y,z,0,soot]])
    reach([[x,y+66,z,0,coal],[x,y+41,z,45,slate],[x,y+8,z-14,63,slate],
      [x,y-41,z-31,63,glove],[x,y-58,z-43,34,coal],[x,y-62,z-46,0,soot]],6)

    // Wind along the local axis of each tapered forearm. The two hands
    // are staggered in depth while both sets of knuckles meet the floor.
    const offset=s<0?-64:189
    const shoulder=v(s*231,662,s*36)
    const elbow=v(s*299,607,s*55),wrist=v(s*351,253,offset)
    reach([[s*145,693,s*13,0,soot],[s*179,689,s*24,75,slate],
      [shoulder.x,shoulder.y,shoulder.z,112,glove],[s*278,640,s*51,97,slate],
      [s*318,611,s*54,62,coal],[s*339,590,s*65,0,glove]],8)
    const arm=(t,r,c)=>[elbow.clone().lerp(wrist,t),r,c]
    sweep([arm(-.11,0,soot),arm(0,76,coal),arm(.29,72,slate),arm(.68,63,coal),
      arm(1,81,slate),arm(1.18,0,glove)],8,front,paint)
    const N=wrist.clone().sub(elbow).normalize(),U=v(1,0,0).cross(N).normalize(),V=U.clone().cross(N)
    const helix=[]
    for(let j=0;j<=30;j++){
      const t=j/30,a=PI*(t*7.6+.24)*s
      const p=elbow.clone().lerp(wrist,t)
      const r=j===0||j===30?41:78
      p.addScaledVector(U,r*cos(a)).addScaledVector(V,r*sin(a))
      helix.push([p,t===0||t===1?0:25,j%4?yellow:gold])
    }
    sweep(helix,6,front,(p,N,c,i,j)=>{
      const shine=Math.max(0,N.z*.76+N.y*.41-.5*N.x)**10
      return vertex(p,N.y<-.36?gold:c,.75+.51*N.y-.19*N.x+.21*cos(3.43*i+j*6),.29*shine)
    })

    const cx=wrist.x,cz=offset
    reach([[cx,43,cz+17,0,coal],[cx,77,cz+14,112,coal,131],[cx,155,cz+19,135,glove,146],
      [cx,218,cz+9,112,slate,115],[cx,263,cz-2,77,soot,79],[cx,282,cz-4,0,coal]],8)
    for(let j=-1;j<=1;j++){
      const x=cx+j*82,z=cz-17*j*j
      // Each curled digit rolls under the palm. The flat pads sit
      // behind the projecting knuckles, clear of the lip of the ring.
      const pad=[[0,48,0,0,soot],[0,48,31,35,soot],[21,75,51,43,dust],
        [62,113,58,42,glove],[106,108,50,43,slate],[145,86,36,36,soot],[158,78,0,0,coal]]
      loft(pad.map(([y,d,r,w,c],k)=>r?ring(8,(a,i)=>{
        const u=sin(a),q=cos(a)
        return paint(v(x+w*u,y,z+d+r*q),v(u,0,q),c,k,i)
      }):[vertex(v(x,y,z+d),c)]))
    }
    reach([[cx-s*72,162,cz-12,0,coal],[cx-s*106,143,cz+5,46,slate],
      [cx-s*133,97,cz+19,49,glove],[cx-s*146,58,cz+17,36,dust],[cx-s*141,39,cz+11,0,coal]],6)
    bolt((x,y,z)=>v(cx+x*1.16,190+y*.66,cz+148+z-.368*y-.00085*y*y-.17*Math.abs(x)))
    // The brass whorls echo the curl above the eye on shoulders, feet
    // and cuffs. Each is sunk a little way into the charcoal casting.
    const scroll=[[0,-3],[0,5],[11,7],[19,-4],[11,-18],[-5,-22],[-24,-7],[-24,16],
      [-6,34],[20,34],[40,10],[36,-17],[4,-48],[-10,-67]]
    stitch(scroll.map(([u,h])=>v(shoulder.x+s*(u-3)*1.25,shoulder.y+10+h*1.32,
      shoulder.z+sqrt(Math.max(0,107**2-u*u*1.68-h*h*1.44)))),etch,8)
    stitch(scroll.slice(0,12).map(([u,h])=>v(x+s*u,y-12+h,
      z+42-.007*(u*u+h*h)+.232*h)),dust,6)
    stitch(scroll.map(([u,h])=>v(cx+s*(139-h*.31-.002*h*h-.34*Math.abs(u)),172+h*1.15,cz+u+23)),etch,8,right)
    // A pair of tarnished curls meet on the back of the dynamo.
    stitch(scroll.map(([u,h])=>{
      const x=s*(70+2.1*u),y=652+2.03*h
      return v(x,y,2*center.z-depth(x,y)+3)
    }),dust,10)
  }
  return finish(1,.97607,.72653)
}
