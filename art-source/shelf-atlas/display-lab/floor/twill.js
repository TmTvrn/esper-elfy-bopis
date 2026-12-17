// Twill weaves light into a spool carried between six open ribs. A pair
// of harps trails each preceding pair on the stroke. Their strings light
// inwards in succession and the spool answers with a warm flash.
import {BufferGeometry,Color,DynamicDrawUsage,Euler,Float32BufferAttribute,
  Matrix4,Mesh,MeshBasicMaterial,Sphere,Vector3} from 'three'

const {cos,sin,PI,abs,max}=Math,turn=2*PI
const V=(x,y,z)=>new Vector3(x,y,z)
const ink=0x100e3d,lapis=0x302080,blue=0x124196,reef=0x047c99
const sky=0x1ec1cc,ice=0x67ffff,mint=0xc1fff3,pearl=0xfff7da
const coral=0xf74871,rose=0xff86a7,mulberry=0x882260
const rust=0xa4362c,amber=0xff7719,gold=0xffbe32,butter=0xffe783
const axisY=V(0,1,0),axisX=V(1,0,0),axisZ=V(0,0,1)

// Each joint owns a contiguous block in one indexed mesh. Keep the
// transform separate from its rest vertices to avoid accumulating error.
export function weaveTwill(){
  const xyz=[],colors=[],faces=[],inkwell=new Color(),joints=[],lights=[]
  const index=()=>xyz.length/3
  function joint(build){
    const start=index(),matrix=new Matrix4()
    build()
    joints.push({start,end:index(),matrix})
    return matrix
  }
  function lit(phase,build){
    const start=index()
    build()
    lights.push({start,end:index(),phase})
  }
  function vertex(p,c,gain=1){
    const i=index()
    xyz.push(p.x,p.y,p.z)
    inkwell.set(c).multiplyScalar(gain)
    colors.push(Math.min(1,inkwell.r),Math.min(1,inkwell.g),Math.min(1,inkwell.b))
    return i
  }
  function loft(rows,fn){
    let previous
    for(const [i,points] of rows.entries()){
      const row=fn(points,i)
      if(previous){
        const n=max(previous.length,row.length)
        for(let j=0;j<n;j++){
          const k=(j+1)%n
          if(previous.length>1)faces.push(previous[j],previous[k],row[j%row.length])
          if(row.length>1)faces.push(previous[k%previous.length],row[k],row[j])
        }
      }
      previous=row
    }
  }
  const ring=(n,fn)=>Array.from({length:n},(_,i)=>fn(turn*i/n,i))
  // Cross sections run along +Z. A pole closes each end of the shell.
  function lathe(profile,n,at){
    loft(profile,([z,w,h,c])=>{
      if(!w)return [vertex(at(0,0,z),c)]
      return ring(n,a=>vertex(at(w*cos(a),h*sin(a),z),c,.88-.19*cos(a)-.19*sin(a)))
    })
  }
  function gem(p,w,h,d,c,tip=c,n=6){
    lathe([[-d,0,0,c],[-.26*d,w,h,c],[.4*d,w*.93,h*.9,tip],[d,0,0,tip]],n,
      (x,y,z)=>V(x+p.x,y+p.y,z+p.z))
  }
  function bend(path,n=6,axis=axisY){
    const u=axis.clone()
    loft(path,([p,r,c,w=r],i)=>{
      if(!r)return [vertex(p,c)]
      const dir=path[i+1][0].clone().sub(path[i-1][0]).normalize()
      if(abs(dir.dot(u))>.99)u.copy(abs(dir.x)>.9?axisZ:axisX)
      u.addScaledVector(dir,-dir.dot(u)).normalize()
      const v=dir.clone().cross(u)
      return ring(n,a=>{
        const h=cos(a),k=sin(a),gain=.88-.22*(u.y*h+v.y*k)+.22*(u.z*h+v.z*k)
        return vertex(p.clone().addScaledVector(u,r*h).addScaledVector(v,w*k),c,gain)
      })
    })
  }
  function thread(a,b,r,c,n=5){
    const end=a.clone().lerp(b,.92),start=a.clone().lerp(b,.08)
    bend([[a,0,c],[start,r,c],[end,r,c],[b,0,c]],n)
  }

  // Two fluted collars hold six twisted, hollow-spaced ribs.
  for(const s of [-1,1]){
    const z=s>0?.32:-.61,k=s>0?1:.8
    lathe([[-.14,0,0,ink],[-.095,.267,.24,blue],[-.068,.311,.27,reef],
      [-.056,.32,.281,gold],[.016,.321,.28,amber],[.053,.327,.289,ice],
      [.08,.283,.246,blue],[.145,0,0,ink]],15,(x,y,h)=>V(k*x,k*y,z+h))
  }
  for(let i=0;i<6;i++){
    const line=[]
    for(let j=0;j<=8;j++){
      const t=j/8,a=turn*i/6+.5*t-.23,r=.206+.149*sin(t*PI)+.041*t
      line.push([V(r*cos(a),r*sin(a),-.64+.997*t),
        !j||j===8?0:.036+.036*abs(cos(t*PI)),j%2?reef:sky])
    }
    bend(line,7)
  }
  const spool=joint(()=>{
    lit(3.7,()=>lathe([[-.59,0,0,rust],[-.51,.117,.117,amber],[-.37,.178,.178,gold],
      [-.274,.206,.206,butter],[-.162,.221,.221,pearl],[-.085,.22,.22,butter],
      [.02,.203,.203,gold],[.12,.155,.155,amber],[.19,.103,.103,rust],[.28,0,0,rust]],12,V))
    for(let i=0;i<6;i++){
      const a=i*turn/6
      gem(V(.213*cos(a),.213*sin(a),-.13),.04,.04,.148,coral,amber)
    }
  })

  // Curved lower mask, two little snag teeth and a crooked seam smile.
  const mask=joint(()=>{
    lathe([[-.35,0,0,ink],[-.27,.28,.23,lapis],[-.165,.397,.297,blue],
      [-.092,.462,.322,sky],[-.018,.484,.329,mint],[.016,.477,.318,gold],
      [.043,.446,.295,lapis],[.123,.39,.253,ink],[.181,.279,.219,ink],[.226,0,0,lapis]],
      18,V)
    const smile=(x,y)=>V(x,y,.216-.4*x*x)
    bend([[smile(-.191,-.079),0,amber],[smile(-.12,-.143),.024,gold],
      [smile(-.03,-.169),.03,pearl],[smile(.082,-.15),.022,butter],
      [smile(.192,-.07),0,gold]],7)
    for(const s of [-1,1]){
      const tooth=s>0?.11:.14
      bend([[V(s*tooth,-.11,.173),0,amber],[V(s*tooth,-.128,.21),.033,pearl],
        [V(s*(tooth-.032),s>0?-.217:-.184,.221),0,mint]],5)
      // Arches sweep past the temples into two upturned feelers.
      bend([[V(s*.062,.13,.118),0,reef],[V(s*.174,.176,.136),.051,sky],
        [V(s*.337,.196,.084),.069,reef],[V(s*.459,.242,.012),.051,blue],
        [V(s*.534,.352,-.094),.031,coral],[V(s*.48,.439,-.174),0,rose]],7)
      gem(V(s*.495,.42,-.156),.048,.058,.063,coral,butter)
      for(let i=0;i<3;i++)gem(V(s*(.218+i*.041),-.106+.015*i,.181-.016*i),
        .013,.013,.014,rose)
    }
    gem(V(0,.18,.178),.052,.092,.04,gold,pearl,4)
  })
  const eyes=[]
  for(const s of [-1,1])for(const small of [false,true]){
    const center=small?V(s*.313,.014,.148):V(s*.137,.03,.194)
    const k=small?.62:1
    const matrix=joint(()=>{
      lathe([[-.079,0,0,ink],[-.015,.133,.137,rust],[.013,.129,.133,gold],
        [.024,.112,.115,pearl],[.055,.093,.102,ice],[.062,.069,.086,reef],
        [.074,.061,.076,ink],[.084,.044,.059,ink],[.089,0,0,lapis]],12,
        (x,y,z)=>V(k*x,k*y,k*z))
      gem(V(-.023*k,.031*k,.087*k),.024*k,.022*k,.012*k,pearl)
      gem(V(.022*k,-.026*k,.087*k),.011*k,.01*k,.01*k,ice)
    })
    eyes.push({matrix,center,small,s})
  }

  // The kites are open through their centers. Opposing flutes of each
  // shell form two rails, bridged by three strings carrying pulse beads.
  const arms=[]
  const spans=[[.27,.254,1.18,.62,.252],[.328,-.12,1.325,.025,.283],[.23,-.464,1.14,-.61,.247]]
  for(const s of [-1,1])for(const [i,[x,z,length,sweep,w]] of spans.entries()){
    const shoulder=V(s*x,0,z)
    const dir=V(s*cos(sweep),0,sin(sweep))
    const cross=V(-s*sin(sweep),0,cos(sweep))
    const at=(t,h,d)=>dir.clone().multiplyScalar(t*length).addScaledVector(cross,d*w).addScaledVector(axisY,h)
    gem(shoulder,.114,.119,.108,lapis,gold,8)
    const matrix=joint(()=>{
      for(const side of [-1,1]){
        const color=side>0?[blue,sky,ice,mint]:[lapis,mulberry,coral,rose]
        bend([[at(-.06,0,0),0,ink],[at(.07,0,.04*side),.093,color[0]],
          [at(.23,.026,.5*side),.071,color[1],.091],[at(.4,.046,.826*side),.059,color[2],.083],
          [at(.64,.067,.773*side),.046,color[1],.065],[at(.84,.103,.377*side),.044,color[2]],
          [at(.965,.16,0),.033,color[3]],[at(1.045,.23,-.1),0,color[2]]],7)
      }
      // Small pale barbs on the outer rail catch the last light.
      for(const t of [.34,.465,.59]){
        const u=t===.34?.76:.82
        const start=at(t,.036,u)
        const stop=at(t-.035,.048,u+.44)
        bend([[start,0,sky],[at(t,.033,u+.19),.026,ice],[stop,0,pearl]],5)
      }
      for(const [j,[t,width]] of [[.336,.682],[.499,.804],[.661,.709]].entries()){
        const a=at(t-.052,.028,-width),b=at(t+.052,.056,width)
        thread(a,b,.016,butter)
        lit(2.55-j*.88+i*.49,()=>{
          const p=at(t,.045,0)
          bend([[p.clone().addScaledVector(cross,-.116),0,coral],
            [p.clone().addScaledVector(cross,-.021),.046,gold,.052],
            [p.clone().addScaledVector(cross,.019),.044,pearl,.048],
            [p.clone().addScaledVector(cross,.116),0,ice]],5)
        })
      }
      lit(i*.48,()=>{
        const tip=at(.959,.149,-.017)
        gem(tip,.062,.077,.077,amber,pearl)
      })
    })
    arms.push({i,s,matrix,shoulder,sweep})
  }

  // Interlaced pennants continue the path of the ribs. Their four
  // knuckles form a chain with a separate pair of keys at the tip.
  const links=[]
  for(let i=0;i<4;i++){
    const r=.179-.029*i
    links.push(joint(()=>{
      for(const s of [-1,1]){
        bend([[V(0,0,.04),0,blue],[V(s*r*.64,0,0),.044,sky],[V(s*r,.02,-.09),.039,reef],
          [V(s*(r-.028)*.64,0,-.18),.029,ice],[V(0,0,-.21),0,blue]],6)
      }
      lit(4+i*.45,()=>gem(V(0,0,-.175),r*.83,.065,.079,gold,pearl,6))
      if(i===3)for(const s of [-1,1]){
        bend([[V(0,0,-.129),0,ink],[V(s*.048,0,-.21),.034,coral],
          [V(s*.108,.01,-.298),.053,rose],[V(s*.155,.05,-.423),0,butter]],6)
      }
    }))
  }

  const geometry=new BufferGeometry()
  const p=new Float32BufferAttribute(xyz,3).setUsage(DynamicDrawUsage)
  const c=new Float32BufferAttribute(colors,3).setUsage(DynamicDrawUsage)
  geometry.setAttribute('position',p)
  geometry.setAttribute('color',c)
  geometry.setIndex(faces)
  geometry.boundingSphere=new Sphere(V(0,0,0),1.86)
  const mesh=new Mesh(geometry,new MeshBasicMaterial({vertexColors:true}))
  const euler=new Euler(0,0,0,'YXZ'),next=new Matrix4(),point=new Vector3()
  function pose(t){
    const beat=t*5
    spool.makeRotationZ(beat)
    mask.makeRotationFromEuler(euler.set(.514+.107*sin(beat-.75),-.304+.211*sin(t*2),
      .082*cos(t*3),'YXZ')).setPosition(0,-.073,.579)
    for(const {matrix,center,small,s} of eyes){
      const close=max(0,cos(4*t+.41*s+(small?.53:0)-2.94))**56
      matrix.copy(mask).multiply(next.makeScale(1,1-.91*close,1-.35*close).setPosition(center))
    }
    for(const {i,s,matrix,shoulder,sweep} of arms){
      const phase=beat-.88*i+1.04
      const flap=.274*sin(phase)+.025*s
      matrix.makeRotationFromEuler(euler.set(-sin(sweep)*flap,.086*s*cos(phase),
        s*cos(sweep)*flap,'YXZ')).setPosition(shoulder)
    }
    for(const [i,matrix] of links.entries()){
      const phase=beat-1.07*i
      const yaw=.19*sin(phase),pitch=.125*cos(phase)
      matrix.makeRotationFromEuler(euler.set(pitch,yaw,.13*sin(phase),'YXZ'))
      if(i===0)matrix.setPosition(0,0,-.67)
      else matrix.setPosition(0,0,-.18).premultiply(links[i-1])
    }
    for(const {start,end,matrix} of joints){
      for(let i=start;i<end;i++){
        point.fromArray(xyz,i*3).applyMatrix4(matrix)
        p.setXYZ(i,point.x,point.y,point.z)
      }
    }
    for(const {start,end,phase} of lights){
      const pulse=.45+.78*max(0,cos(beat-phase))**3
      for(let i=start*3;i<end*3;i++)c.array[i]=Math.min(1,colors[i]*pulse)
    }
    p.needsUpdate=true
    c.needsUpdate=true
  }
  return {mesh,pose}
}
