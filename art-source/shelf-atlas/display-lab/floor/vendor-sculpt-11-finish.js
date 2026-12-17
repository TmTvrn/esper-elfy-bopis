import {CylinderGeometry,Float32BufferAttribute,Matrix4,Vector3} from 'three'
import {point,pose,pivot} from './cast-pose.js'
import {drops} from './cast-drops.js'

// One tapered gold spiral in the local plane of a shell. The bottom
// ring starts inside the fan and the inner curl rises above the nacre.
function curl(){
  const cylinder=new CylinderGeometry(1,1,1,4,19)
  const seed=cylinder.toNonIndexed()
  cylinder.dispose()
  const p=seed.attributes.position
  for(let i=0;i<p.count;i++){
    const t=p.getY(i)+.5,a=7.86*t-Math.PI/2,r=.076-.064*t
    const c=Math.cos(a),s=Math.sin(a)
    const x=7.86*r*c-.064*s,y=7.86*r*s+.064*c
    const width=.0076-.0034*t,u=Math.round(p.getX(i))*width/Math.hypot(x,y)
    p.setXYZ(i,r*c+u*x,r*s+u*y,Math.min(.021,t*.22-.009)+width*p.getZ(i))
  }
  seed.computeVertexNormals()
  return seed
}

function nacrelle(g){
  if(g.attributes.position.count!==1909||g.index.count!==2684*3)throw Error('Unexpected Nacrelle mesh')
  const fans=[]
  const at=i=>new Vector3().fromBufferAttribute(g.attributes.position,i)
  for(let i=781;i<1271;i+=70){
    const x=at(i+39).sub(at(i+37)).normalize()
    const y=at(i+56).sub(at(i+29)).normalize()
    const z=new Vector3().crossVectors(x,y).normalize()
    x.crossVectors(y,z)
    const center=at(i+47).lerp(at(i+38),.21)
    fans.push(new Matrix4().makeBasis(x,y,z).setPosition(center))
  }
  drops(g,fans,{vertices:1909,faces:2684,seed:curl(),atlas:[.002,.005,2,.0058,.0017]})
  // Give each of the lower ribbons a separate sweep.
  for(const [start,end,a] of [[1559,1629,.113],[1629,1708,-.082],[1708,1787,-.137],[1787,1848,.078]])
    pose(g,start,end,pivot(.12,.402,.05,new Matrix4().makeRotationZ(a)))
  point(g,.155)
}

function warden(g){
  if(g.attributes.position.count!==4484||g.index.count!==3060*3)throw Error('Unexpected Wardenmoss mesh')
  // Drop the shoulder plate below the brow.
  pose(g,70,94,new Matrix4().set(.92,0,0,-.013, 0,.81,0,.091, 0,0,.91,-.012, 0,0,0,1))
  // Let the hand face the visitor. Bring the two lights below the hood.
  pose(g,1361,2059,pivot(.305,.634,.201,new Matrix4().makeRotationY(.267)))
  pose(g,289,355,new Matrix4().set(1,0,0,0, 0,1,0,-.038, 0,0,1.7,-.101, 0,0,0,1))
  const moss=[
    [-.318,.666,.012,.094],[-.286,.646,.041,.122],[-.249,.658,.052,.097],
    [.246,.563,.164,.104],[.279,.538,.18,.127],[.312,.549,.16,.084],
    [.001,.772,.13,.094],[.151,.766,.121,.083]
  ].map(([x,y,z,h],i)=>new Matrix4().makeRotationZ(i%2 ? .054:-.122)
    .scale(new Vector3(.029,h,.026)).setPosition(x,y,z))
  drops(g,moss,{vertices:4484,faces:3060,level:0,atlas:[.003,.01,1,.011,.006]})
  point(g,-.088)
}

export function finishVendorSculpt11(id,g,m){
  if(id==='tidebauble'){
    g.scale(1,1,.877)
    point(g,-.224)
  }
  if(id==='nacrelle')nacrelle(g)
  if(id==='dreamdoor'){
    // Swing the panel and brass knob on their shared right hinge.
    pose(g,1033,1255,pivot(.112,.717,.143,new Matrix4().makeRotationY(.128)))
    point(g,.179)
  }
  if(id==='wardenmoss')warden(g)
  if(id==='snickerling'){
    pose(g,2848,4478,pivot(-.066,.321,.145,new Matrix4().makeRotationZ(-.196)))
    pose(g,4478,6042,pivot(.155,.39,.007,new Matrix4().makeRotationX(-.294)))
    pose(g,1310,1680,pivot(-.143,.637,-.048,new Matrix4().makeRotationZ(.114)))
    point(g,.622)
  }
  if(id==='boggleflop'){
    // The tongue lolls to the side while the body leans on three straight legs.
    pose(g,491,1255,pivot(0,.616,0,new Matrix4().makeRotationX(-.176)))
    pose(g,1255,1409,pivot(0,.397,.193,new Matrix4().makeRotationY(.182)))
    pose(g,0,1409,pivot(0,.426,0,new Matrix4().makeRotationZ(.141)))
    point(g,.474)
  }
  const {normal:n,position:p}=g.attributes
  const color=new Float32BufferAttribute(new Float32Array(p.count*3),3)
  const tag=new Float32Array(p.count)
  for(let i=0;i<p.count;i++){
    const k=.76+.7*Math.max(0,n.getY(i)-.29*n.getX(i)+.23*n.getZ(i))
    if(id==='tidebauble'){
      if(i<135||i>=421&&i<1390)tag[i]=1
      if(i>=239&&i<421)tag[i]=2
      color.setXYZ(i,1.41*k,1.39*k,1.47*k)
    }else if(id==='nacrelle'){
      if(i<271)tag[i]=3
      if(i>=346&&i<496||i>=543&&i<676)tag[i]=4
      if(i>=781&&i<1909)tag[i]=5
      if(i>=496&&i<543||i>=676&&i<781||i>=1909)tag[i]=6
      color.setXYZ(i,1.47*k,1.54*k,1.59*k)
    }else if(id==='dreamdoor'){
      if(i>=1101&&i<1303)tag[i]=6
      if(i>=1303&&i<1471)tag[i]=7
      color.setXYZ(i,1.32*k,1.34*k,1.28*k)
    }else if(id==='wardenmoss'){
      if(i>=4484)tag[i]=8
      if(i>=289&&i<355)tag[i]=10
      if(i>=2988&&i<3456)tag[i]=11
      if(i<243||i>=639&&i<945||i>=1199&&i<1361||i>=2153&&i<2315||i>=3922&&i<4148||i>=4290&&i<4436)tag[i]=9
      color.setXYZ(i,2.19*k,2.26*k,2.41*k)
    }else if(id==='snickerling'){
      color.setXYZ(i,1.56*k,1.58*k,1.61*k)
    }else if(id==='boggleflop'){
      color.setXYZ(i,1.49*k,1.39*k,1.44*k)
    }
  }
  g.setAttribute('color',color)
  m.vertexColors=true
  g.setAttribute('finish',new Float32BufferAttribute(tag,1))
  m.onBeforeCompile=shader=>{
    shader.vertexShader='attribute float finish; varying float shine;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      shine=finish;
    `)
    shader.fragmentShader='varying float shine;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      if(shine>.5){
        vec3 sight=isOrthographic?vec3(0.,0.,1.):normalize(vViewPosition);
        vec3 ray=reflect(-sight,nonPerturbedNormal);
        float key=pow(max(0.,dot(nonPerturbedNormal,normalize(vec3(-.37,.43,.82)))),34.);
        float sky=smoothstep(.43,.97,ray.y);
        float strip=1.-smoothstep(.02,.19,abs(ray.y+.37));
        float rim=pow(1.-clamp(dot(sight,nonPerturbedNormal),0.,1.),2.);
        vec3 gold=vec3(1.,.56,.13)*(.116+.52*sky+.59*key+.26*strip+.12*rim+.09*max(0.,nonPerturbedNormal.y));
        if(shine<1.5){
          outgoingLight+=vec3(.91,1.,1.)*(.38*key+.14*rim+.05*strip);
        }else if(shine<2.5){
          outgoingLight=vec3(.32,.067,.007)+vec3(1.,.48,.025)*(.23*strip+.55*sky+.36*rim)+vec3(1.)*key;
        }else if(shine<3.5){
          outgoingLight=vec3(.031,.014,.012)+vec3(.91,.74,.67)*(.13*sky+.085*rim+.95*key);
        }else if(shine<4.5){
          outgoingLight=vec3(.96,.89,.84)*(.46+.41*sky+.12*rim+.63*key);
        }else if(shine<5.5){
          vec3 luster=.62+.24*cos(6.*ray.y+4.*ray.x+vec3(.3,2.4,4.6));
          outgoingLight=outgoingLight*.28+luster*(.45+.26*sky+.32*strip+.43*key+.14*rim);
        }else if(shine<6.5){
          outgoingLight=gold;
        }else if(shine<7.5){
          outgoingLight=outgoingLight*1.61+vec3(.39,.58,1.)*key;
        }else if(shine<8.5){
          outgoingLight=vec3(.141,.151,.019)*(.6+.31*sky+.52*max(0.,nonPerturbedNormal.z));
        }else if(shine<9.5){
          outgoingLight+=vec3(.84,.69,.51)*(.12*sky+.11*strip+.27*key);
        }else if(shine<10.5){
          outgoingLight=vec3(.84,.49,.06)+vec3(.45,.38,.22)*key;
        }else{
          outgoingLight=outgoingLight*.35+gold*.54;
        }
      }
      // Leave room for the bright points on the cloud, lime paint and ivory.
      float peak=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));
      if(peak>.79) outgoingLight*=(.79+.18*(1.-exp(-5.5*(peak-.79))))/peak;
      #include <opaque_fragment>
    `)
  }
}
