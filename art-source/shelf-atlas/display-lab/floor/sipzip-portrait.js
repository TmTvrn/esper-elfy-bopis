// SipZip • The rain catcher. A single rigid sip connects the fingers,
// bottle, drinking valve and visor. The open wave above it feeds a pool.
// Sculpt coordinates in millimetres. The portrait looks along local +Z.
import {
  BufferGeometry, Color, Float32BufferAttribute, Group, InstancedMesh,
  Mesh, Object3D, ShaderMaterial, Sphere, Vector3
} from 'three'

const {abs,cos,sin,PI}=Math, tau=2*PI
const v=(...p)=>new Vector3(...p)
const front=v(0,0,1),up=v(0,1,0)
const ocean=0x047ca1,reef=0x00bbcf,sky=0x26caff,lagoon=0x01d9d5
const foam=0x96ffea,pearl=0xfff8cb,amber=0xff8642,flame=0xff4a43
const coral=0xff6253,claret=0x990539,plum=0x580242,berry=0xe10063
const rose=0xff128b,shell=0xff94cb,lemon=0xffef19,lime=0xcddd0e
const leaf=0x959800,shade=0x425400

// Gloss reads even in the diffuse aisle lighting. The two elongated
// reflections sweep across curved surfaces as the shopper walks by.
// Solid colored glass avoids sorting separate layers of the same cast.
function enamel(){
  return new ShaderMaterial({
    uniforms:{splash:{value:0},breeze:{value:0}},
    vertexShader:`
      attribute vec4 ink;
      attribute vec2 flex;
      uniform float splash;
      uniform float breeze;
      varying vec4 glaze;
      varying vec3 face;
      varying vec3 ray;
      void main(){
        vec4 p=vec4(position,1.);
        p.y+=splash*flex.x+breeze*flex.y;
        p.z+=.45*breeze*flex.y;
        vec3 n=normal;
        #ifdef USE_INSTANCING
          mat3 m=mat3(instanceMatrix);
          n=m*(n/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2])));
          p=instanceMatrix*p;
        #endif
        p=modelViewMatrix*p;
        ray=-p.xyz;
        glaze=ink;
        face=normalize(normalMatrix*n);
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      varying vec4 glaze;
      varying vec3 face;
      varying vec3 ray;
      void main(){
        vec3 n=normalize(face), d=normalize(ray);
        vec3 r=reflect(-d,n);
        float edge=clamp(1.-dot(n,d),0.,1.);
        float left=exp(-15.*abs(r.x+.82-.13*r.y))*smoothstep(-.25,.5,r.z);
        float right=exp(-19.*abs(r.x-.87+.12*r.y))*smoothstep(-.26,.47,r.z);
        float glint=pow(max(0.,dot(n,normalize(vec3(-.34,.45,.79)))),118.);
        vec3 light=vec3(.83,.55,1.)*left+vec3(.29,.82,1.)*right;
        light+=vec3(.74,.72,1.)*(.067+.2*edge*edge)*max(0.,n.y);
        light+=mix(vec3(1.,.57,.15),vec3(.94,.34,1.),.5+.5*n.y)*edge*edge*.75;
        light+=vec3(1.,.94,.9)*(glint+1.45*smoothstep(.41,.82,glint));
        float key=dot(n,vec3(-.43,.67,.49));
        vec3 tint=glaze.rgb*(.78+.38*key+.16*edge);
        gl_FragColor=vec4(tint+glaze.w*light,1.);
        #include <colorspace_fragment>
      }`
  })
}

// Join rings along the profile, sharing vertices at the two poles. A
// different section can turn around each bend or wrap back into itself.
function casting(){
  const xyz=[],ink=[],flex=[],idx=[],paint=new Color()
  function vertex(p,color,gloss=1,gain=1,splash=0,breeze=0){
    paint.set(color).multiplyScalar(gain)
    ink.push(paint.r,paint.g,paint.b,gloss)
    flex.push(splash,breeze)
    xyz.push(p.x,p.y,p.z)
    return xyz.length/3-1
  }
  function ring(n,fn){
    return Array.from({length:n},(_,i)=>fn(tau*i/n,i))
  }
  function loft(rows,closed=false){
    if(closed)rows.push(rows[0])
    for(let j=1;j<rows.length;j++){
      const a=rows[j-1],b=rows[j],m=Math.max(a.length,b.length)
      for(let i=0;i<m;i++){
        const k=(i+1)%m
        if(a.length>1)idx.push(a[i],a[k],b[i%b.length])
        if(b.length>1)idx.push(a[k%a.length],b[k],b[i])
      }
    }
  }
  function stroke(profile,n=12,gloss=.86){
    const points=profile.map(([x,y,z])=>v(x,y,z))
    const z=front.clone()
    loft(profile.map(([,,,w,h,tint],i)=>{
      const p=points[i]
      if(!w)return [vertex(p,tint,gloss)]
      const axis=points[Math.min(i+1,points.length-1)].clone().sub(points[Math.max(0,i-1)]).normalize()
      // Carry the frame through the turn, including the pads which curve
      // around the flask from behind and then across the front.
      if(abs(axis.dot(z))>.999)z.copy(up)
      const x=axis.clone().cross(z).normalize()
      z.copy(x).cross(axis)
      return ring(n,a=>vertex(p.clone().addScaledVector(x,w*sin(a)).addScaledVector(z,h*cos(a)),
        tint,gloss,.92+.16*cos(a*4+i*.21)))
    }))
  }
  function finish(){
    const geo=new BufferGeometry()
    geo.setAttribute('position',new Float32BufferAttribute(xyz,3))
    geo.setAttribute('ink',new Float32BufferAttribute(ink,4))
    geo.setAttribute('flex',new Float32BufferAttribute(flex,2))
    geo.setIndex(idx)
    geo.computeVertexNormals()
    return geo
  }
  return {vertex,ring,loft,stroke,finish}
}

function current({loft,ring,stroke,vertex}){
  // Her lower arm sweeps diagonally across the pedestal into a shoulder.
  // A second arm curls behind the flask to support the three flexible pads.
  const body=[
    [-66,0,-10,0,0,ocean],[-66,0,-10,196,124,ocean],
    [-66,8,-10,201,128,reef],[-59,32,-9,193,126,sky],
    [-33,97,-29,134,95,reef],[-17,150,-42,90,69,ocean],
    [5,284,-44,67,65,ocean],[17,424,-49,60,57,ocean],
    [32,483,-51,57,66,reef],[22,523,-48,60,69,lagoon],
    [6,557,-47,87,98,reef],[-14,586,-47,142,123,ocean],
    [-17,632,-49,174,148,reef],[-10,710,-52,198,155,reef],
    [0,774,-56,194,151,sky],[-6,815,-59,186,145,reef],
    [-6,822,-59,183,143,foam],[-6,824,-59,174,136,sky],
    [-9,813,-59,163,121,0x096ab8],[-49,817,-52,108,76,sky],
    [-61,821,-48,72,49,0x437ff8],[-69,817,-46,46,32,foam],
    [-69,819,-46,32,25,sky],[-69,822,-46,27,21,lagoon],
    [-69,824,-46,21,17,foam],[-69,823,-46,16,13,sky],[-69,817,-46,0,0,reef]
  ]
  loft(body.map(([x,y,z,w,h,tint])=>{
    if(!w)return [vertex(v(x,y,z),tint)]
    return ring(28,a=>{
      const tilt=y>770?-h*.17*cos(a):0
      const lip=Math.max(0,1-abs(w-21)/10)
      const peak=lip*(15+26*Math.max(0,sin(7*a+.48))**2)
      return vertex(v(x+w*sin(a),y+tilt,z+h*cos(a)),tint,.91,.88+.21*sin(3*a-y*.009),peak)
    })
  }))
  stroke([
    [-191,16,22,0,0,reef],[-157,48,42,46,45,sky],[-116,83,67,59,57,lagoon],
    [-64,113,78,59,62,reef],[0,150,77,60,62,ocean],[64,195,64,65,64,reef],
    [101,239,49,72,68,lagoon],[119,277,32,75,68,sky],[117,310,13,69,62,reef],
    [97,336,-10,56,51,reef],[65,350,-29,33,32,ocean],[29,345,-38,0,0,ocean]
  ],16)
  stroke([
    [-58,328,-65,0,0,ocean],[-99,279,-63,47,46,reef],[-132,241,-68,45,43,lagoon],
    [-168,188,-68,44,42,sky],
    [-200,162,-66,42,38,reef],[-238,148,-56,39,37,reef],[-286,145,-34,39,39,lagoon],
    [-333,160,-12,42,39,reef],[-358,190,0,41,43,reef],[-365,235,0,40,43,ocean],
    [-355,293,-1,40,42,reef],[-335,350,2,40,43,reef],[-316,375,9,33,38,reef],
    [-288,399,34,0,0,lagoon]
  ])
}

// A rolled crest with a free tip. The broad root grows out of the side
// of the pool, leaving a triangular opening for the falling drops.
function curl({stroke}){
  stroke([
    [-68,637,14,0,0,reef],[-30,689,31,73,65,reef],[20,739,13,91,97,reef],
    [79,767,-7,92,102,lagoon],[131,792,-24,87,102,sky],[175,832,-38,82,97,reef],
    [193,863,-48,76,87,reef],[200,895,-63,68,77,sky],
    [191,927,-75,53,61,lagoon],[162,955,-82,44,52,reef],
    [123,969,-87,37,44,reef],[85,965,-87,33,37,reef],
    [55,951,-82,30,35,sky],[31,935,-79,27,31,0x46cce6],
    [19,924,-74,21,22,lagoon],[9,918,-70,13,15,reef],[3,916,-68,0,0,foam]
  ],18)
}

function knit({loft,ring,vertex}){
  // Raised, alternating wales follow the hem and sloped collar. Each
  // turns inside at the rolled edge before meeting the watery neck.
  const rows=[
    [0,40,shade], [99,63,shade],[135,92,leaf],[145,132,lime],
    [151,204,lemon],[147,247,lime],[130,295,leaf],[105,363,shade],
    [100,368,shade],[119,367,lime],[121,380,lemon],[101,401,lime],
    [99,434,lime],[109,481,lemon],[105,489,lemon],[93,490,lime],
    [83,483,leaf],[75,459,shade],[56,429,shade],[0,415,shade]
  ]
  loft(rows.map(([r,y,tint])=>{
    const h=(y-160)/340,x=-9+51*h,z=-46
    if(!r)return [vertex(v(x,y,z),tint,0)]
    return ring(68,(a,j)=>{
      const t=a-.42*h
      const s=sin(t),c=cos(t),wale=j%2===0
      const radius=r+(wale?2.8:-1.9)
      const slope=Math.min(1,(y-50)/200)
      return vertex(v(x+radius*s,y+slope*(.31*s-.117*c)*r,z+.93*radius*c),
        tint,.025,wale?1.12:.61)
    })
  }))
  // A single flared knitted tail curls over the right shoulder.
  const ends=[
    [46,405,-109,0,0],[97,421,-136,34,78],[143,403,-145,48,91],
    [176,400,-139,52,88],[205,409,-131,58,83],[235,438,-115,62,76],
    [267,480,-92,65,73],[293,499,-80,64,65],[322,508,-67,54,54],
    [350,499,-62,44,42],[373,478,-65,34,32],[392,451,-69,27,25],
    [413,429,-74,16,17],[431,417,-74,9,10],[449,415,-75,0,0]
  ]
  loft(ends.map(([x,y,z,h,w])=>{
    if(!w)return [vertex(v(x,y,z),lime,.01)]
    return ring(24,(a,j)=>{
      const rise=-sin(a),s=cos(a)
      const bright=j%2===0
      return vertex(v(x,y+(h+(bright?1:-1))*rise+6*s,z+w*s),
        rise>.2?lemon:rise>-.63?lime:leaf,.01,bright?1.06:.67,0,14*((x-46)/403)**2)
    })
  }))
}

// The face is one wraparound visor. A graphite-red socket under the
// orange rim separates each pink pressure bead from the neighboring one.
function visor({loft,ring,vertex}){
  function bow(a){
    const s=sin(a),c=cos(a)
    return [219*s-5,692+19*s,-54+199*c+33*Math.min(0,c)**2]
  }
  const edge=[
    [-10,-1,claret],[0,-1,flame],[5,-.96,amber],[6,-.91,pearl],[6,-.87,flame],
    [5,-.31,coral],[5,.51,0xff594b],[6,.91,flame],[5,.96,amber],
    [3,1,0xffaa85],[-5,1,flame],[-10,.97,claret]
  ]
  loft(edge.map(([out,k,tint])=>ring(40,a=>{
    const [x,y,z]=bow(a)
    const h=36+Math.max(0,cos(a))*(17+28*Math.exp(-((x+29)**2)/6500))
    return vertex(v(x+sin(a)*out,y+h*k,z+cos(a)*out),tint,.49)
  })),true)
  for(const [angle,r] of [[-.802,35],[.606,39],[-.119,72]]){
    const org=v(...bow(angle)),n=v(sin(angle),0,cos(angle)),u=v(cos(angle),0,-sin(angle))
    const lens=[
      [0,-.36,claret],[1,-.28,claret],[1.053,0,berry],[1.036,.14,flame],
      [.995,.207,amber],[.975,.216,pearl],[.93,.209,rose],[.906,.178,claret],
      [.89,.233,plum],[.82,.354,berry],[.665,.494,berry],[.47,.58,claret],
      [.28,.637,plum],[0,.665,plum]
    ]
    loft(lens.map(([radius,depth,tint],j)=>{
      const q=org.clone().addScaledVector(n,r*depth)
      if(!radius)return [vertex(q,tint)]
      return ring(r>50?26:16,a=>{
        const p=q.clone().addScaledVector(u,r*radius*sin(a))
        p.y-=r*radius*cos(a)
        // Blush reflected up from her bottle inside each lens.
        const glow=.5+.5*cos(a)
        return vertex(p,j>8&&j<12&&glow>.82?0xff439c:tint,.83,.68+.56*glow)
      })
    }))
  }
}

// Crescent aperture curved over the viewing lens. At rest it holds the
// confident wink of the campaign portrait. It opens to see a drop fall.
function aperture(){
  const geometry=new BufferGeometry(),rest=[],open=[],color=[],faces=[]
  const row=7,columns=19
  // Subdivide from top to bottom to keep even the fully opened pupil
  // hugging the domed lens. Both tips close in a single pointed vertex.
  for(let i=0;i<columns;i++){
    const t=i/9-1,e=Math.sqrt(1-t*t),tip=!i||i===columns-1
    const base=color.length/4
    for(let j=0;j<(tip?1:row);j++){
      const u=1-j/3
      const emit=(out,x,y)=>{
        const z=50.15-.0052*(x*x+y*y)
        out.push(-31+.993*x-.119*z,690+y,143.6+.993*z+.119*x)
      }
      emit(rest,35*t+10,(13+u*5.6)*e+5*t-9)
      emit(open,21*t+6,27*e*u+2)
      color.push(1.7,1.04,.16+.35*e*(1-u*u),0)
      if(!i)continue
      if(tip){
        for(let k=base-row;k<base-1;k++)faces.push(k,k+1,base)
      } else if(j){
        const h=base+j
        if(i===1)faces.push(0,h,h-1)
        else faces.push(h-1-row,h-row,h,h-1-row,h,h-1)
      }
    }
  }
  const pos=new Float32BufferAttribute(rest,3)
  geometry.setAttribute('position',pos)
  geometry.setAttribute('ink',new Float32BufferAttribute(color,4))
  geometry.setAttribute('flex',new Float32BufferAttribute(new Float32Array(color.length/2),2))
  geometry.setIndex(faces)
  geometry.computeVertexNormals()
  let last=0
  return {geometry,look(f){
    if(last===f)return
    last=f
    for(let i=0;i<rest.length;i++)pos.array[i]=rest[i]+f*(open[i]-rest[i])
    pos.needsUpdate=true
  }}
}

function drink({loft,ring,vertex,stroke}){
  // The reservoir is tilted about 18 degrees but its meniscus stays level.
  const axis=v(.32,.9474,0),right=v(.9474,-.32,0)
  function local(h,x=0,z=0){return v(-331,77,97).addScaledVector(axis,h)
    .addScaledVector(right,x).addScaledVector(front,z)}
  function bottle(rows,n=22){
    loft(rows.map(([h,r,color,slope=0,g=.71])=>r?
      ring(n,a=>{
        const x=r*sin(a),z=r*cos(a)
        return vertex(local(h+slope*x,x,z),color,g,.95+.11*cos(3*a))
      }):[vertex(local(h),color)]))
  }
  bottle([[6,0,claret],[5,43,plum],[4,57,rose],[2,63,shell],[0,74,claret],
    [0,84,plum],[4,91,berry],[12,98,rose],[25,100,plum],
    [42,100,0xbc0057],[58,100,berry],[248,99,rose],[298,99,0xdb0063,.338],
    [310,99,0xa10053,.338],[313,99,0xff9550,.338],[315,99,pearl,.338],
    [318,99,rose,.338],[354,99,0xab0048],[369,98,berry],[385,92,rose],
    [401,75,rose],[410,58,plum],[421,50,berry],[423,0,rose]])
  // Fine frost ribs cross the diagonal grip, with transparent pink showing
  // through toward the ends of every winding.
  const grip=[[166,99,berry,.688]]
  for(let i=0;i<=8;i++){
    const h=167+i*10
    grip.push([h,103,shell,.688,.22],[h+5,101,0xeb459b,.688,.12])
  }
  grip.push([253,99,shell,.688])
  bottle(grip,18)
  bottle([[407,0,claret],[407,63,plum],[412,66,berry],[415,65,shell],
    [417,63,berry],[420,67,claret],[425,68,rose],[451,66,rose],
    [460,63,rose],[468,54,shell],[470,27,rose],[472,0,claret]])
  const top=local(467)
  stroke([[top.x-5,top.y-10,97,0,0,plum],[top.x,top.y,97,24,24,claret],
    [top.x+8,top.y+19,101,21,21,rose],[-150,561,110,19,19,rose],
    [-131,578,115,19,19,berry],[-97,588,118,18,18,rose],[-84,593,110,18,18,rose],
    [-70,594,96,0,0,berry]])
  stroke([[-100,590,119,0,0,plum],[-91,591,117,22,23,rose],
    [-79,593,110,23,23,berry],[-72,594,102,24,24,claret],[-69,595,95,26,25,berry],
    [-67,596,82,26,25,berry],[-65,596,56,21,22,claret],[-65,596,38,0,0,plum]])
  // Pads curl around the bottle wall instead of ending in a flat palm.
  for(let i=0;i<3;i++){
    const h=126+i*86
    const path=[[3.65,-22,0],[3.93,-22,29],[4.26,-8,31],[4.64,4,28],
      [4.97,12,28],[5.28,17,27],[5.51,15,25],[5.63,12,20],[5.73,9,0]]
    stroke(path.map(([a,dy,r],j)=>{
      const p=local(h+dy,120*sin(a),120*cos(a))
      return [p.x,p.y,p.z,r,r,j<2?ocean:j<5?reef:j<7?0x5ce7db:0x9ed6eb]
    }),10)
  }
}

function rainfall(material){
  const drop=casting()
  drop.stroke([[0,-1,0,0,0,reef],[0,-.84,0,.59,.59,sky],
    [0,-.39,0,.82,.82,lagoon],[0,.09,0,.69,.69,sky],
    [0,.58,0,.36,.36,foam],[0,1.25,0,0,0,foam]],8)
  const drops=new InstancedMesh(drop.finish(),material,8)
  drops.name='Rain • in flight and rebounding'
  drops.boundingSphere=new Sphere(v(-55,874,-47),152)
  const bead=new Object3D(),minimum=v(.001,.001,.001),tip=v()
  function scatter(i,x,y,z,r,s,angle){
    bead.position.set(x,y,z)
    bead.rotation.z=angle
    bead.scale.set(r,s,r).max(minimum)
    bead.updateMatrix()
    drops.setMatrixAt(i,bead.matrix)
  }
  function fall(time,crest){
    const cycle=time*1.17+.515
    const t=cycle-Math.floor(cycle)
    material.uniforms.splash.value=sin(PI*Math.min(1,t*1.52))
    const u=Math.max(0,(t-.44)/.56)
    tip.set(13,904,-72).sub(crest.position).applyQuaternion(crest.quaternion).add(crest.position)
    const swell=Math.min(1,4*t)
    scatter(0,tip.x-(tip.x+69)*u,tip.y-(tip.y-817)*u*u,tip.z-(tip.z+46)*u,
      13*swell,18*swell,-.25)
    for(let i=1;i<8;i++){
      const a=i*2.4,f=Math.max(0,Math.min(1,(t-.023*i)*1.16))
      const size=(4+i%3)*sin(f*PI)**.5
      const h=35+(i*31)%84
      scatter(i,-69+f*103*cos(a),817+4*h*f*(1-f),-46+f*62*sin(a),size,size*1.58,-.4*cos(a))
    }
    drops.instanceMatrix.needsUpdate=true
  }
  return {drops,fall}
}

export function sipzipPortrait(){
  const root=new Group(),display=new Group()
  root.name='SipZip • The rain catcher'
  display.scale.setScalar(.001)
  root.add(display)
  const material=enamel()
  function join(g,name){
    const m=new Mesh(g,material)
    m.name=name
    display.add(m)
    return m
  }
  const cast=casting(),wave=casting()
  current(cast)
  knit(cast)
  visor(cast)
  drink(cast)
  join(cast.finish(),'Three lenses • one long sip')
  curl(wave)
  const crest=join(wave.finish().translate(-65,-747,0),'Rain curl')
  crest.position.set(65,747,0)
  const {geometry,look}=aperture()
  join(geometry,'Pressure wink')
  const {drops,fall}=rainfall(material)
  display.add(drops)
  function pose(seconds=0){
    const phase=seconds*.98
    material.uniforms.breeze.value=sin(phase*2.4)
    display.rotation.y=.048*sin(phase)
    display.scale.y=.001*(1+.005*sin(phase*2))
    crest.rotation.z=.035*sin(phase*2)
    crest.rotation.x=.031*sin(phase*3)
    look(Math.min(1,Math.max(0,1.9*(.37-cos(phase*2)))))
    fall(seconds,crest)
  }
  pose(0)
  return {root,pose}
}
