// Five occupied bows, six evenly spaced slots. All pods stay upright.
import {T,Facets,V,PI,tau,sin,cos,abs,max,sqrt,mix,ring,gold,brass,cream,ink,aqua,rose} from './facets.mjs'
export const pitch=32*PI/180,period=45
export const centre=V(34,11.69,-68)
export const deck={Window:[1.5,0,-32],Boarding:[0,0,-34.5]}
export const angleOfView={Window:32,Boarding:55}
const depth=14*cos(pitch),rise=14*sin(pitch)
export const path=a=>V(7*cos(a),-rise*sin(a),depth*sin(a)).add(centre)
const normal=a=>V(cos(a)/7,0,sin(a)/depth).normalize()

// Use distance along the actual three-dimensional ellipse. Equal angle
// spacing would bunch the vessels and double their speed at the sides.
const arc=new T.Curve()
arc.getPoint=(u,target=V())=>target.copy(path(u*tau))
arc.arcLengthDivisions=4096
export const length=arc.getLength()
export function position(seconds,index=0){
  const u=seconds/period+index/6
  const a=arc.getUtoTmapping(u-Math.floor(u))*tau
  return {point:path(a),yaw:Math.atan2(-7*sin(a),depth*cos(a)),angle:a}
}

// A leaf is a hollow-looking folded crescent. Its nearest point sits outside
// the ellipse along the horizontal normal, beyond the upright turning circle.
export function crescents(){
  const f=new Facets()
  for(let i=0;i<3;i++){
    const angle=u=>tau*(i/3+.065+(u-.5)*.213)
    const leaf=(u,v,layer=0)=>{
      const a=angle(u), n=normal(a)
      const full=.025+.975*sin(PI*u)**.8
      const slope=v*2-1
      const near=-.67*n.x+.742*n.z
      const p=path(a).addScaledVector(n,2.73+full*(.16+layer*.32-.3*abs(slope)))
      p.y+=-1.75*near+.73*full*slope+.4*(u-.5)
      return p
    }
    for(const side of [-1,1])
      f.skin(30,4,(u,v)=>leaf(u,v,side),(u,v,j,k)=>
        mix(k<2?'#07547d':'#14afb7',aqua,(.6+.35*cos(j*2.97+k))*(k===2?.94:.5)),.56)
    for(const edge of [0,1]){
      f.skin(30,1,(u,v)=>leaf(u,edge,v*2-1),gold)
      for(const side of [-1,1])f.line(u=>leaf(u,edge,side),.067,edge?cream:gold,30)
    }
    for(const end of [0,1]){
      f.skin(1,4,(u,v)=>leaf(end,v,u*2-1),gold)
      const p=leaf(end,.5)
      f.ball(p.x,p.y,p.z,.155,.155,.155,cream,9,5)
    }
    for(const side of [-1,1]){
      f.line(u=>leaf(u,.53+.26*sin(PI*u*4),side),.023,gold,50,5)
      for(let j=1;j<=5;j++){
        const u=j/6,p=leaf(u,j%2?.34:.7,side)
        f.ball(p.x,p.y,p.z,.114,.145,.114,gold,7,5)
      }
    }
  }
  return f.mesh('Three broken crescents')
}

function voyager(f,x,turn,primary,accent,tall){
  // Seat, floating collar and a crown of translucent sensory ribbons.
  const local=(xx,y,zz)=>V(x+cos(turn)*xx+sin(turn)*zz,y,cos(turn)*zz-sin(turn)*xx)
  const y=tall?.085:-.055
  f.ball(x,-.68,-.23,.365,.419,.29,ink,10,6)
  f.ball(x,-.413,-.25,.343,.136,.242,brass,10,4)
  f.ball(x,y-.442,.014,.278,.375,.234,accent,10,6)
  f.ball(x,y-.307,.014,.312,.104,.286,gold,10,5)
  f.ball(x,y,0,.342,.305,.325,primary,12,8)
  const crown=tall?3:5
  for(let i=0;i<crown;i++){
    const s=i/(crown-1)*2-1
    const bend=tall?.23:.14
    const start=local(.18*s,y+.15,-.038)
    const end=local(.334*s+.06,y+.36+bend*(1-s*s),-.304-.06*s)
    f.arc([start,local(.251*s-.035,y+.321,-.126),end],u=>.102*(1-u)+.014,primary,6)
    f.ball(...end,.033,.036,.042,i%2?accent:cream,6,4)
  }
  const sensor=local(0,y+.175,.241)
  f.ball(...sensor,.055,.039,.051,accent,8,5)
  for(const s of [-1,1]){
    const eye=local(.154*s,y+.023,.279)
    f.ball(...eye,.084,.113,.084,ink,8,6)
    const shine=local(.147*s-.013,y+.056,.345)
    f.ball(...shine,.022,.026,.022,cream,6,4)
    const cheek=local(.203*s,y-.073,.228)
    f.ball(...cheek,.057,.024,.044,'#ff7d83',7,4)
    const hand=local(s*.154,y-.458,.362)
    f.arc([local(s*.12,y-.39,.09),local(s*.196,y-.466,.239),hand],.064,primary,6)
    f.ball(...hand,.08,.062,.083,primary,7,5)
    f.line([local(s*.18,y-.351,.169),local(-s*.14,y-.617,.241)],.025,gold,1,5)
  }
  f.line(u=>local((u-.5)*.126,y-.085-.034*sin(PI*u),.307),.013,ink,6,4)
}

function boat(){
  const f=new Facets(),dome=new Facets()
  // Hull faces local +Z. Run a copper chord through each curved porthole.
  const hull=(u,v)=>{
    const s=u*2-1,w=sqrt(max(0,1-s*s)),a=(v-.5)*PI
    return V(1.114*w*sin(a),-.711+.52*s*s-.99*w*cos(a),s*1.53)
  }
  f.skin(20,12,hull,(u,v,i,j)=>mix('#8f074d',j%3===0?'#ffd6a0':'#ff6095',.44+.25*abs(2*v-1)+.21*sin(i*2.9+j)),.65)
  for(const s of [-1,1]){
    f.line(u=>hull(u,s<0?0:1),.053,cream,20)
    f.line(u=>hull(u,.5+.22*s),.032,gold,20)
    f.arc([[0,-.363,1.325*s],[0,-.167,1.533*s],[0,.021,1.472*s],[0,-.027,1.371*s]],.043,gold,10)
    for(const z of [-.363,.363]){
      f.ball(.97*s,-1.104,z,.095,.225,.223,brass,10,6)
      f.ball(1.0*s,-1.104,z,.101,.175,.174,'#ffde72',9,5)
      f.ball(1.069*s,-1.064,z-.035,.045,.087,.084,cream,8,5)
    }
  }
  f.ball(0,-.744,0,1.08,.092,1.36,'#472059',15,6)
  f.ball(0,-.681,.493,.931,.084,.216,brass,16,6)
  f.ball(0,-.623,.448,.797,.065,.167,'#f88172',14,5)
  for(const s of [-1,1]){
    f.arc([[.97*s,-.573,-.34],[.842*s,-.55,.57],[.584*s,-.584,.935],[0,-.593,1.06]],.024,gold,12,5)
    for(const x of [.272,.55])f.ball(x*s,-.565,.513,.061,.033,.064,cream,6,4)
  }
  f.ball(0,-1.579,0,.362,.188,.418,gold,10,5)
  voyager(f,-.43,-.39,'#60f3ff','#30458c',true)
  voyager(f,.43,.43,'#ffb24e','#ee3670',false)
  const glass=(u,v)=>{
    const a=u*tau,b=v*PI*.5
    return V(1.096*cos(b)*cos(a),-.598+1.513*sin(b),1.283*cos(b)*sin(a))
  }
  dome.skin(20,8,glass,(u,v)=>mix('#9c9bff','#fffced',v))
  f.line(u=>glass(u,.024),.032,gold,22)
  f.line(u=>glass(.75,u),.029,gold,12)
  f.line(u=>glass(.065+.119*u,.48+.19*sin(u*PI)),u=>.026*sin(PI*u),cream,14)
  return [f.mesh('Petal hulls'),dome.mesh('Glass bubbles',.22)]
}

function medal(){
  const f=new Facets()
  const x=1.50,z=-32
  f.drum(x,.012,z,.465,.465,.006,ink,36)
  for(let i=0;i<3;i++)f.line(u=>ring(x,.02,z,.426,.426)((i+.07+.86*u)/3),.017,gold,12)
  for(let i=0;i<6;i++){
    const p=ring(x,.019,z,.285,.285)(.25+i/6)
    f.drum(p.x,.019,p.z,.071,.071,.007,gold,12)
    f.drum(p.x,.026,p.z,.055,.055,.004,i?rose:ink,12)
  }
  f.line(u=>V(x+(2*u-1)*.165,.023,z+.065-.109*sin(PI*u)),u=>.031*sin(PI*u),cream)
  const inlay=f.mesh('Crescent on the Luna deck')
  inlay.scale.y=.09
  inlay.position.y=.0195
  return inlay
}

export function crossing(group){
  group.add(crescents(),medal())
  function batch(source,count){
    const m=new T.InstancedMesh(source.geometry,source.material,count)
    m.name=source.name
    m.instanceMatrix.setUsage(T.DynamicDrawUsage)
    // A fixed conservative sphere contains every pose of the fleet.
    m.boundingSphere=new T.Sphere(centre.clone(),18)
    group.add(m)
    return m
  }
  const fleet=boat().map(m=>batch(m,5))
  const facet=new Facets(),transform=new T.Object3D()
  facet.ball(0,0,0,1,1,1,aqua,5,3)
  const spray=batch(facet.mesh('Rising sparks',.71),60)
  function tick(seconds){
    for(let i=0;i<5;i++){
      const {point,yaw}=position(seconds,i)
      transform.position.copy(point)
      transform.rotation.set(0,yaw,0)
      transform.scale.setScalar(1)
      transform.updateMatrix()
      for(const m of fleet)m.setMatrixAt(i,transform.matrix)
      for(let j=0;j<12;j++){
        const t=(seconds*.6+.135*j+.28*i)%1
        const p=position(seconds-t*1.4,i).point
        const r=.056*(1-t)
        transform.position.set(p.x+.37*sin(j*5.87),p.y-1.69-1.14*t,p.z+.27*sin(j*2.9))
        transform.scale.set(r,6*r,r)
        transform.updateMatrix()
        spray.setMatrixAt(i*12+j,transform.matrix)
      }
    }
    for(const m of [...fleet,spray])m.instanceMatrix.needsUpdate=true
  }
  tick(0)
  return tick
}
