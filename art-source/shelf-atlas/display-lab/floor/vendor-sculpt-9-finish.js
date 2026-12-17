import {Float32BufferAttribute,Matrix3,Matrix4,ShaderChunk,Vector3} from 'three'
import {drops} from './cast-drops.js'

// Each range is a complete UV shell from the reviewed export. Transform
// the normals with the inverse transpose when changing proportions.
function pose(g,first,end,m){
  const {position,normal}=g.attributes
  const axis=new Matrix3().getNormalMatrix(m)
  const p=new Vector3()
  for(let i=first;i<end;i++){
    p.fromBufferAttribute(position,i).applyMatrix4(m)
    position.setXYZ(i,p.x,p.y,p.z)
    p.fromBufferAttribute(normal,i).applyNormalMatrix(axis)
    normal.setXYZ(i,p.x,p.y,p.z)
  }
  position.needsUpdate=normal.needsUpdate=true
}

function point(g,yaw){
  g.rotateY(yaw)
  g.computeBoundingBox()
  const center=g.boundingBox.getCenter(new Vector3())
  const scale=1/Math.max(...g.boundingBox.getSize(new Vector3()).toArray())
  g.translate(-center.x,-g.boundingBox.min.y,-center.z)
  g.scale(scale,scale,scale)
  g.computeBoundingSphere()
}

// Bring the tooth roots just inside the gum, stagger the opposing tips
// and set the smaller pair of eyes clear of their sockets. Compress depth
// on the carton axis so the open mouth fits behind the front artwork.
function mirebelly(g){
  const {position}=g.attributes
  for(let i=802;i<1138;i+=28){
    const x=position.getX(i),z=position.getZ(i)
    const lean=i>=970 ? .007 : -.008
    const inset=i===1110 ? -.004 : i>=970 ? -.01 : .01
    pose(g,i,i+28,new Matrix4().set(.65,0,0,.35*x+.006+inset, 0,1,0,lean, 0,0,.65,.35*z+.006-inset, 0,0,0,1))
  }
  for(const i of [1224,1353])pose(g,i,i+43,new Matrix4().makeTranslation(.014,0,.014))
  g.rotateY(-.756)
  g.scale(1,1,.775)
  point(g,.756)
}

function arc(g){
  if(g.attributes.position.count!==2972||g.index.count!==3016*3)throw Error('Unexpected Arc Welter mesh')
  // The helmet needs to project beyond the collar. Arch the leather
  // strap over the breastplate, then cut the visor slit in the glaze.
  pose(g,1004,1051,new Matrix4().makeScale(1,1,1.28))
  pose(g,562,623,new Matrix4().makeTranslation(0,0,.058))
  const sparks=[
    [.319,.257,.284,.01,-.27],[.343,.301,.273,.007,.2],[.394,.239,.279,.009,.21],
    [.452,.284,.225,.006,.3],[.423,.173,.242,.01,.36],[.383,.295,.249,.006,-.1],
    [.322,.196,.274,.006,-.3],[.355,.164,.24,.007,.1],[.421,.247,.26,.007,.36]
  ]
  drops(g,sparks.map(([x,y,z,r,angle])=>new Matrix4().makeRotationZ(angle)
    .scale(new Vector3(r*.54,r*1.86,r*.54)).setPosition(x,y,z)),
    {vertices:2972,faces:3016,level:0,atlas:[.002,.015,1,.006,.0053]})
}

function vessa(g){
  // Keep the black trousers inside both panels of the white coat.
  pose(g,2714,2825,new Matrix4().set(.83,0,0,.014, 0,1,0,0, 0,0,.83,-.008, 0,0,0,1))
  pose(g,2317,2428,new Matrix4().set(.83,0,0,.012, 0,1,0,0, 0,0,.83,-.009, 0,0,0,1))
  pose(g,986,1057,new Matrix4().makeTranslation(0,0,.008))
  point(g,-.33)
}

function swellcap(g,m){
  // Tuck the flat underside under the bottom ring of the sack.
  const {position:p,normal:n}=g.attributes
  for(let i=0;i<630;i++){
    if(p.getY(i)<.001)p.setXYZ(i,p.getX(i)*.64,p.getY(i),p.getZ(i)*.64)
    if(p.getY(i)<.009&&n.getY(i)>.9)n.setY(i,-n.getY(i))
  }
  point(g,.19)
  // A repeat of the fabric two stripes away restores the cloth under
  // the painted mouth. The new grin tugs up at the corner. Cover the
  // turquoise threads and their emission only where the mouth opens.
  m.onBeforeCompile=shader=>{
    const channels=['map_fragment','emissivemap_fragment','normal_fragment_maps','aomap_fragment']
    for(const key of channels){
      const chunk=ShaderChunk[key].replace(/texture2D\( (\w+), (v\w+Uv) \)/g,
        'mix($&,texture2D($1,clothUv),cheekMix)')
      const blend=key==='map_fragment'?`
        vec2 cheek = (vMapUv*1024.-vec2(343.,166.))/vec2(73.,28.);
        float cheekMix = 1.-smoothstep(.94,1.18,max(abs(cheek.x),abs(cheek.y)));
        vec2 clothUv = vMapUv+vec2(.1625,0.);
      `:''
      shader.fragmentShader=shader.fragmentShader.replace('#include <'+key+'>',blend+chunk)
    }
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      float t = cheek.y+.46*cheek.x+.53*cheek.x*cheek.x;
      float span = .92*(1.-cheek.x*cheek.x);
      float d = max(-t-.42,t+.42-1.49*span);
      float face = 1.-smoothstep(-.04,.08,d);
      float lip = 1.-smoothstep(.0,.19,d);
      vec3 gum = vec3(.21,.029,.062)+vec3(.26,.058,.075)*max(t,0.);
      vec3 bite = vec3(.039,.003,.014)+vec3(.104,.01,.018)*smoothstep(.0,.94,t);
      outgoingLight=mix(outgoingLight,gum,lip);
      outgoingLight=mix(outgoingLight,bite,face);
      #include <opaque_fragment>
    `)
  }
}

function paint(id,g,m){
  const {normal,uv}=g.attributes
  const color=new Float32BufferAttribute(new Float32Array(uv.count*3).fill(1),3)
  const polish=new Float32Array(uv.count)
  for(let i=0;i<uv.count;i++){
    const k=.72+.79*Math.max(0,normal.getY(i)-.39*normal.getX(i)+.21*normal.getZ(i))
    if(id==='frill_gulper'){
      if(i>=802&&i<1138)color.setXYZ(i,2.1*k,2.05*k,2.14*k)
      else if(i>=1138&&i<1396){
        if(i>=1181&&i<1267||i>=1310)polish[i]=2
        color.setXYZ(i,1.66*k,1.61*k,1.57*k)
      }else color.setXYZ(i,1.87*k,1.73*k,2.02*k)
    }else if(id==='chitinarch'){
      if(i<459||i>=1824&&i<1944||i>=2014&&i<2134||i>=2204)polish[i]=1
      else if(i>=1069)polish[i]=3
      color.setXYZ(i,1.24*k,1.36*k,1.58*k)
    }else if(id==='arc_welder'){
      if(i<590||i>=1098&&i<1440||i>=1495&&i<1735||i>=1790&&i<1908||i>=2134&&i<2620){
        color.setXYZ(i,1.67*k,1.95*k,2.37*k)
        polish[i]=i>=562&&i<590 ? 6 : 3
      }else if(i>=2972)polish[i]=4
      else color.setXYZ(i,1.61*k,1.76*k,1.72*k)
    }else if(id==='cube_savant'){
      if(i<297)color.setXYZ(i,1.36*k,1.39*k,1.55*k)
      else if(i>=1786&&i<2317)color.setXYZ(i,1.77*k,1.69*k,1.57*k)
      else color.setXYZ(i,1.58*k,1.54*k,1.55*k)
    }else if(id==='strawhollow'){
      color.setXYZ(i,1.43*k,1.54*k,1.63*k)
    }else if(id==='scrapjaw'){
      if(i>=460&&i<1060||i>=1280&&i<1954||i>=2348)polish[i]=5
      color.setXYZ(i,2.39*k,2.36*k,2.57*k)
    }else if(id==='shield_hulk'){
      if(i<1152)color.setXYZ(i,2.09*k,2.42*k,2.77*k)
      else color.setXYZ(i,2.35*k,2.51*k,2.85*k)
    }else if(id==='flesh_cabinet'){
      if(i<891)color.setXYZ(i,2.32*k,1.97*k,1.92*k)
      else color.setXYZ(i,1.72*k,1.44*k,1.41*k)
    }else if(id==='rope_pudding'){
      color.setXYZ(i,1.36*k,1.38*k,1.62*k)
    }
  }
  g.setAttribute('color',color)
  m.vertexColors=true
  if(!polish.some(n=>n))return
  g.setAttribute('polish',new Float32BufferAttribute(polish,1))
  m.onBeforeCompile=shader=>{
    shader.vertexShader='attribute float polish; varying float glaze, visor;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      glaze=polish;
      visor=position.y-.052*position.x;
    `)
    shader.fragmentShader='varying float glaze, visor;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      if (glaze > .5){
        vec3 sight = isOrthographic ? vec3(0.,0.,1.) : normalize(vViewPosition);
        vec3 ray = reflect(-sight,nonPerturbedNormal);
        float glint = pow(max(dot(nonPerturbedNormal,normalize(vec3(-.38,.55,.84))),0.),16.);
        float band = 1.-smoothstep(.07,.37,abs(ray.y+.42));
        float day = smoothstep(.23,.89,ray.y);
        float rim = pow(1. - clamp(dot(sight,nonPerturbedNormal),0.,1.),1.8);
        if (glaze < 1.5){
          vec3 edge = mix(vec3(.91,.57,.72),vec3(.12,.78,.48),smoothstep(-.3,.5,ray.x));
          outgoingLight += edge*(.18*rim+.10*band+.095*day)+vec3(.33,.41,.53)*glint;
        }else if(glaze < 2.5){
          outgoingLight = vec3(.21,.138,.104)+vec3(.33,.18,.08)*rim+vec3(.74,.87,.89)*glint;
        }else if(glaze < 3.5 || glaze > 5.5){
          vec3 iron=vec3(.027,.023,.049)+vec3(.54,.54,.76)*(.58*day+.24*band+.63*glint);
          outgoingLight=mix(outgoingLight,iron,.43);
          if (glaze > 5.5){
            float slit=1.-smoothstep(.029,.031,abs(visor-.851));
            outgoingLight=mix(outgoingLight,vec3(.004,.002,.013)+iron*.021,slit);
          }
        }else if(glaze < 4.5){
          outgoingLight=vec3(.92,.55,1.);
        }else{
          outgoingLight+=vec3(.68,.56,.42)*(.18*day+.13*band+.42*glint);
        }
      }
      #include <opaque_fragment>
    `)
  }
}
export function finishVendorSculpt9(id,g,m){
  if(id==='frill_gulper')mirebelly(g)
  if(id==='arc_welder')arc(g)
  if(id==='cube_savant')vessa(g)
  if(id==='chitinarch'){
    // Terminate each inner piston inside its pointed iridescent boot.
    for(const i of [1754,1944,2134])pose(g,i,i+70,
      new Matrix4().set(1,0,0,0, 0,.72,0,.153, 0,0,1,0, 0,0,0,1))
  }
  if(id==='strawhollow')point(g,.16)
  if(id==='shield_hulk'){
    pose(g,2906,3438,new Matrix4().makeTranslation(0,.034,.018))
    pose(g,3309,3438,new Matrix4().makeTranslation(0,-.009,.044))
    point(g,.45)
  }
  if(id==='rope_pudding')swellcap(g,m)
  if(id==='flesh_cabinet'){
    pose(g,189,391,new Matrix4().makeTranslation(-.18,0,.07)
      .multiply(new Matrix4().makeRotationY(-.09)).multiply(new Matrix4().makeTranslation(.18,0,-.07)))
    point(g,.104)
  }
  const metal={frill_gulper:.55,chitinarch:.7,arc_welder:.62,scrapjaw:.39,shield_hulk:.6,flesh_cabinet:.47}
  if(metal[id])m.metalness=metal[id]
  paint(id,g,m)
}
