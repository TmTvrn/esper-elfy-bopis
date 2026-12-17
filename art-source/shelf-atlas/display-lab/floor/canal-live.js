// The magnetic skiffs are double-ended. Each round runs back through the
// same lock, so both docks have a finish line and neither needs a reset.
import {
  BoxGeometry,Color,CylinderGeometry,ExtrudeGeometry,Group,InstancedMesh,Mesh,
  MeshBasicMaterial,MeshPhongMaterial,Object3D,ShaderMaterial,Shape,SphereGeometry,TorusGeometry
} from 'three'
import {bake,part} from './wonder.js'
import {canalBank,canalSite,channel} from './canal-feature.js'

const {upperDock,lowerDock,upperGate,lowerGate,high,low}=channel
const middle=(upperGate+lowerGate)/2,neutral=(high+low)/2
const {PI,sin,cos,min,max}=Math,half=PI/2,tau=PI*2
const ink=0x0b2556,blue=0x0679c0,foam=0xb8fffc,white=0xfffbe6
const cherry=0xff2542,orange=0xff750d,gold=0xffc821,ice=0x24fafa
const choices=[cherry,gold,ice]
const block=new BoxGeometry(),ball=new SphereGeometry(1,12,7)
const cap=new CylinderGeometry(1,1,1,18),ring=new TorusGeometry(1,.112,6,24)
const flat=new MeshBasicMaterial({vertexColors:true})
const vinyl=new MeshPhongMaterial({vertexColors:true,shininess:46})
const slab=(g,c,...p)=>part(g,block,c,...p)
const bead=(g,c,...p)=>part(g,ball,c,...p)
function disc(g,c,x,y,z,r,h){
  part(g,cap,c,x,y,z,r,h,r).rotation.x=half
}
function named(mesh,name){mesh.name=name;return mesh}

// Cherry has twin chimneys, Gold has one pressure dome. Both ends of
// each hull taper below the cream rub rail. Wide windows face both aisles.
function skiff(lane){
  const g=new Group(),c=choices[lane]
  bead(g,ink,0,.014,0,.194,.046,.095)
  bead(g,c,0,.037,0,channel.halfHull,.059,.109)
  bead(g,white,0,.052,0,.203,.045,.111)
  bead(g,c,0,.072,0,.199,.038,.106)
  slab(g,c,0,.109,0,.184,.062,.147)
  slab(g,white,0,.15,0,.172,.069,.129)
  for(const side of [-1,1]){
    for(const dx of [-.039,.039])
      slab(g,ink,dx,.153,.065*side,.061,.044,.006)
    disc(g,ink,.124*side,.07,.083,.021,.012)
    disc(g,ice,.124*side,.07,.091,.011,.007)
  }
  bead(g,c,0,.186,0,.121,.022,.099)
  if(lane){
    part(g,cap,ink,0,.202,0,.048,.014,.048)
    bead(g,ice,0,.207,0,.036,.044,.036)
    bead(g,white,-.011,.227,.022,.012)
  }else for(const side of [-1,1]){
    const x=side*.044
    part(g,cap,ink,x,.214,0,.024,.062,.024)
    part(g,cap,white,x,.24,0,.031,.017,.031)
    part(g,cap,orange,x,.253,0,.021,.012,.021)
  }
  return named(bake(g,vinyl),lane?'Gold':'Cherry')
}

// The central tank can be viewed from the side at cart height. Put the
// foam line and the two checkered finishes on the moving water itself.
function water(){
  return new ShaderMaterial({
    uniforms:{clock:{value:0},direction:{value:0}},
    vertexShader:`
      varying vec3 p;
      varying vec3 face;
      void main(){
        p=(modelMatrix*vec4(position,1.)).xyz;
        face=normal;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      uniform float clock,direction;
      varying vec3 p;
      varying vec3 face;
      void main(){
        vec2 w=vec2(${canalSite.z}-p.z,p.x-${canalSite.x});
        float drift=clock*1.7;
        float a=sin(17.*w.x-1.52*drift+4.*w.y);
        float b=cos(23.*w.y+1.2*a+drift);
        float ripple=abs(a+b+.54*sin(32.*w.x-17.*w.y+drift));
        vec3 color=mix(vec3(.002,.21,.58),vec3(.01,.91,.77),.48+.23*a+.23*b);
        color+=vec3(.26,.68,.71)*(1.-smoothstep(.02,.20,ripple));
        if(face.y>.5){
          float line=w.x>0.?${lowerDock}:${upperDock};
          float checkers=mod(floor(20.*w.y)+step(line,w.x),2.);
          if(abs(w.x-line)<.046)color=mix(vec3(.008,.024,.11),vec3(.97,1.,.84),checkers);
          if(abs(w.y)<.011&&fract(7.*w.x-direction*2.*clock)<.42)color=vec3(.76,1.,.95);
        }else{
          color*=smoothstep(.76,1.,p.y);
        }
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }`
  })
}

function gate(){
  const g=new Group()
  for(let i=0;i<6;i++){
    slab(g,i%2?orange:gold,0,.022+i*.041,0,.048,.041,.855)
    slab(g,white,0,.039+i*.041,0,.05,.004,.852)
  }
  slab(g,ink,0,.251,0,.059,.016,.867)
  for(let i=-4;i<=4;i++)slab(g,i%2?ice:white,0,.261,i*.093,.048,.008,.068)
  return bake(g,flat)
}

function star(){
  const outline=new Shape()
  for(let i=0;i<10;i++){
    const r=i%2?.053:.099,t=PI*i/5
    if(i)outline.lineTo(r*sin(t),r*cos(t))
    else outline.moveTo(0,r)
  }
  outline.closePath()
  return new ExtrudeGeometry(outline,{depth:.015,bevelThickness:.004,bevelSize:.004,bevelSegments:1})
}

function mechanism(){
  const g=new Group(),arm=new Group()
  // The lever winds the drum. Behind the lock, checkerboard sails frame
  // the winning lane's star, visible even from the lower camera.
  const {u,h}=canalBank.slots[0]
  disc(g,ink,u,h,.544,.15,.056)
  disc(g,blue,u,h,.576,.134,.024)
  part(g,ring,foam,u,h,.588,.112)
  for(let i=0;i<8;i++){
    const a=tau*i/8
    bead(g,white,u+.09*sin(a),h+.09*cos(a),.597,.01)
  }
  disc(arm,orange,0,0,0,.065,.025)
  slab(arm,cherry,0,.077,.01,.065,.176,.027)
  disc(arm,cherry,0,.164,.015,.053,.05)
  disc(arm,white,0,.164,.045,.035,.045)
  disc(arm,gold,0,0,.024,.036,.018)
  slab(g,blue,middle,1.079,-.45,.061,.424,.054)
  disc(g,ink,middle,1.317,-.439,.152,.064)
  disc(g,blue,middle,1.317,-.399,.139,.037)
  part(g,ring,gold,middle,1.317,-.378,.118)
  for(const side of [-1,1]){
    const x=middle+side*.161
    for(let i=0;i<3;i++)for(let j=0;j<3;j++)
      slab(g,(i+j)%2?ink:white,x+side*i*.046,1.317+j*.046-.043+.014*sin(i*3),
        -.447+.018*cos(i),.047,.052,.025)
    part(g,cap,gold,x+side*.12,1.242,-.45,.012,.314,.012)
    bead(g,orange,x+side*.12,1.409,-.45,.023)
  }
  // A thin inset pool catches the little school at the Minnow's feet.
  part(g,cap,blue,1.082,.992,.062,.25,.004,.25)
  const rim=new TorusGeometry(.248,.007,5,36)
  part(g,rim,ice,1.082,.995,.062).rotation.x=half
  for(let i=0;i<5;i++){
    const a=-1.2+i*.42
    bead(g,i%2?foam:gold,1.082+.19*cos(a),.996,.062+.19*sin(a),.018,.007,.012)
  }
  // The upper tank has three recessed portholes facing a low cart.
  for(let i=0;i<3;i++){
    const x=-1.354+.155*i
    disc(g,ink,x,.922,.565,.059,.012)
    disc(g,i===1?gold:ice,x,.922,.574,.042,.012)
    bead(g,white,x-.015,.937,.583,.01)
  }
  // The short curved supply spout is fixed. Separate glints below it
  // form an arc of droplets as the water strikes the upper pool.
  part(g,cap,0x40dff6,-.989,1.155,-.432,.046,.298,.046)
  part(g,cap,foam,-1.009,1.155,-.399,.009,.298,.009)
  return {frame:named(bake(g,vinyl),'Lock drum'),lever:named(bake(arm,vinyl),'Start lever')}
}

function keycap(color){
  const g=new Group()
  part(g,cap,ink,0,0,0,.093,.026,.093)
  bead(g,color,0,.016,0,.091,.046,.091)
  part(g,ring,white,0,.042,0,.065).rotation.x=half
  bead(g,white,-.03,.054,.017,.012,.006,.008)
  return bake(g,new MeshPhongMaterial({vertexColors:true,shininess:56}))
}

function step(t,from,to){
  const u=max(0,min(1,(t-from)/(to-from)))
  return u*u*(3-2*u)
}
const mix=(a,b,t)=>a+(b-a)*t
const duration=6,commit=3.49,finish=5.2,still=1.99
const lilt=[[4,0,.16,.23,1550],[11,.124,.24,.25,2100],[16,.27,.19,.19,2100]]
const splash=[[14,0,.18,.21,2400],[9,.078,.13,.16,1900],[4,.155,.29,.19,1400]]
const fanfare=[[12,0,.29,.31,2300],[16,.082,.33,.21,2500],[19,.181,.43,.26,2700]]

export default function canalShow({scene,track,bus,shop,player,reduced}){
  const root=new Group()
  root.name='Splashworks • Canal Races'
  root.position.set(canalSite.x,0,canalSite.z)
  root.rotation.y=canalSite.yaw
  const waterPaint=water(),bottom=.834
  function pool(name,a,b,y){
    const body=named(new Mesh(block,waterPaint),name)
    body.position.set((a+b)/2,(y+bottom)/2,0)
    body.scale.set(b-a,y-bottom,1.008)
    root.add(body)
    return body
  }
  pool('Upper pool',-1.53,upperGate,high)
  pool('Lower pool',lowerGate,1.53,low)
  const chamber=pool('Lock chamber',upperGate,lowerGate,neutral)
  const gates=[named(gate(),'Upper gate'),named(gate(),'Lower gate')]
  gates[0].position.set(upperGate,bottom,0)
  gates[1].position.set(lowerGate,bottom,0)
  const {frame,lever}=mechanism()
  lever.position.set(canalBank.slots[0].u,canalBank.slots[0].h,.612)
  lever.scale.set(.82,.82,1)
  const badge=named(new Mesh(star(),new MeshBasicMaterial()),'Winner')
  badge.position.set(middle,1.317,-.376)
  const boats=[skiff(0),skiff(1)]
  const buttons=choices.map((color,i)=>{
    const mesh=named(keycap(color),['Cherry boost','Gold boost','Tie button'][i])
    mesh.position.set(canalBank.slots[i+1].u,1.014,.531)
    return mesh
  })
  const drops=new InstancedMesh(new SphereGeometry(1,7,4),new MeshBasicMaterial(),32)
  drops.name='Bow waves and finish spray'
  drops.frustumCulled=false
  const stamp=new Object3D(),sprayInk=new Color()
  function spray(x,y,z,r,tint=foam){
    stamp.position.set(x,y,z)
    stamp.scale.set(r,1.25*r,r)
    stamp.updateMatrix()
    drops.setColorAt(drops.count,sprayInk.set(tint))
    drops.setMatrixAt(drops.count++,stamp.matrix)
  }
  root.add(...gates,frame,lever,badge,...boats,...buttons,drops)
  scene.add(root)
  track(root,12,.02)

  let clock=0,start=-Infinity,press=-Infinity,pushed=-1
  let down=true,winner=-1,heat=0,previous=duration
  // The bow positions at the previous finish are the next starting grid.
  const grid=[upperDock-.066,upperDock+.066]
  function sound(notes){
    if(!root.visible)return
    if(player&&Math.hypot(player.x-canalSite.x,player.z-canalSite.z,player.y)>4.6)return
    bus?.emit('sound',notes)
  }
  function push(index){
    const age=clock-start
    if(clock-press<.18||age>=commit&&age<duration)return
    if(age>=duration){
      if(heat)down=!down
      for(const [i,boat] of boats.entries())grid[i]=boat.position.x
      start=clock
      previous=0
      heat++
    }
    press=clock
    pushed=index
    winner=index<0?(winner===0?1:0):index
    if(reduced){
      // The lab clock is paused here. Show the final dock and the result
      // as a single user-driven change, with no overshoot, spray or spin.
      start=clock-duration
      previous=duration
      draw(duration)
      sound(fanfare)
    }else{
      sound(age>=duration?lilt:[[9+index*3,0,.18,.23,1900]])
      draw(clock-start)
    }
  }
  const slots=canalBank.slots.map((slot,i)=>({...slot,demo:()=>push(i-1)}))
  shop?.register({...canalBank,slots},[],()=>{})

  function draw(t){
    const source=down?high:low,target=down?low:high,sign=down?1:-1
    // Equalize, retract the entry gate, admit both skiffs and seal it.
    // The water cannot change height under an open gate.
    const enter=step(t,1,2.18),exit=step(t,3.84,5.16)
    const entry=step(t,.66,.98)-step(t,2.20,2.51)
    const release=step(t,commit,3.81)-step(t,5.18,5.49)
    gates[down?0:1].scale.y=1-.997*entry
    gates[down?1:0].scale.y=1-.997*release
    const settled=mix(neutral,source,step(t,0,.64))
    const level=mix(mix(settled,target,step(t,2.54,3.46)),neutral,step(t,5.5,duration))
    chamber.scale.y=level-bottom
    chamber.position.y=(level+bottom)/2
    waterPaint.uniforms.clock.value=clock
    waterPaint.uniforms.direction.value=t<finish&&t>0?sign:0
    const winding=step(t,0,.7)+step(t,2.38,3.52)
    lever.rotation.z=-.61+sign*tau*winding
    const done=winner!==-1&&t>=finish
    const pop=done&&!reduced&&t<5.78?sin(PI*step(t,finish,5.78)):0
    badge.scale.setScalar(1+.29*pop)
    badge.material.color.set(winner<0?foam:choices[winner])
    for(const [i,key] of buttons.entries()){
      const active=i===winner
      key.position.y=1.014-(active?.011:0)-(pushed===i&&!reduced?.021*(1-step(clock-press,.04,.32)):0)
      key.material.emissive.set(active?choices[i]:0)
      key.material.emissiveIntensity=done?.38:.18
    }
    drops.count=0
    // Splash under the pipe, with two little wake trails that follow the
    // stern instead of crossing the gate before the boat does.
    if(!reduced)for(let i=0;i<7;i++){
      const f=(clock*1.64+i/7)%1
      spray(-.989+.112*cos(i*2.4)*f,high+.062*4*f*(1-f),-.423+.055*sin(i*2.4)*f,.019*(1-f*.46))
    }
    for(const [i,boat] of boats.entries()){
      const lane=i?-1:1
      const edge=winner===2?0:winner===i?1:-1
      const dock=(down?lowerDock:upperDock)+sign*edge*.069
      const berth=middle-.058*lane
      const launch=enter+.39*lane*enter*(1-enter)
      const sprint=exit+.64*edge*exit*(1-exit)
      const x=mix(mix(grid[i],berth,launch),dock,sprint)
      const y=t<2.2?source:t<finish?level:target
      const moving=4*(enter*(1-enter)+exit*(1-exit))
      const bob=reduced?0:sin(clock*4.6+i*3)
      boat.position.set(x,y+.004*bob,.18*lane)
      boat.rotation.z=sign*(.063*moving+.017*bob)
      if(moving>.02&&!reduced)for(let k=0;k<6;k++){
        const f=(clock*2.62+Math.floor(k/2)/3)%1
        spray(x-sign*(.112+.165*f),y+.013+.021*sin(PI*f),
          boat.position.z+(k%2?1:-1)*(.086+.044*f),moving*.024*(1-.42*f))
      }
      if(done&&pop&&edge>=0)for(let k=0;k<8;k++){
        const f=step(t,finish,5.78),a=k*2.4
        const rise=.10+.135*(1-f)+(.19+.037*(k%4))*pop
        spray(x+.229*f*cos(a),y+rise,boat.position.z+.19*f*sin(a),.024*pop,k%2?white:choices[i])
      }
    }
    drops.visible=drops.count>0
    if(drops.visible){
      drops.instanceMatrix.needsUpdate=true
      drops.instanceColor.needsUpdate=true
    }
  }

  // Fixed shots have no shop or input. Frame the skiffs entering the
  // chamber, with the upper gate open and the other holding back water.
  draw(shop?0:still)
  return time=>{
    clock=reduced?performance.now()/1000:time
    const age=clock-start
    if(!reduced&&root.visible){
      if(previous<2.54&&age>=2.54&&age<3.46)sound(down?splash:lilt)
      if(previous<3.81&&age>=3.81&&age<4.42)sound(lilt)
      if(previous<finish&&age>=finish&&age<duration)sound(fanfare)
      const phase=heat?min(age,duration):0
      draw(shop?phase:still)
    }
    previous=age
  }
}
