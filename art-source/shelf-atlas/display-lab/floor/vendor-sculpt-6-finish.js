import {CubicBezierCurve3,Float32BufferAttribute,IcosahedronGeometry,Matrix3,Matrix4,Vector3} from 'three'
import {bootCaps} from './cast-boot-caps.js'

// Reuse the source material, adding a disjoint UV triangle per face.
// Argent reserves the old stream island, Brimwinder an empty left gutter.
function drops(geometry,matrices,{vertices,faces,level,atlas}){
  const {position,normal,uv}=geometry.attributes
  const p=Array.from(position.array.slice(0,vertices*3)),n=Array.from(normal.array.slice(0,vertices*3))
  const tex=Array.from(uv.array.slice(0,vertices*2)),indices=Array.from(geometry.index.array.slice(0,faces*3))
  const [u,v,cols,width,height]=atlas
  const seed=new IcosahedronGeometry(1,level)
  for(const matrix of matrices){
    const drop=seed.clone().applyMatrix4(matrix)
    const attrs=drop.attributes
    for(let i=0;i<attrs.position.count;i++){
      const j=p.length/3-vertices,k=Math.floor(j/3)
      indices.push(p.length/3)
      tex.push(u+width*(k%cols+(j%3===1 ? .81 : 0)),v+height*(Math.floor(k/cols)+(j%3===2 ? .82 : 0)))
      p.push(...attrs.position.array.subarray(i*3,i*3+3))
      n.push(...attrs.normal.array.subarray(i*3,i*3+3))
    }
    drop.dispose()
  }
  seed.dispose()
  geometry.setAttribute('position',new Float32BufferAttribute(p,3))
  geometry.setAttribute('normal',new Float32BufferAttribute(n,3))
  geometry.setAttribute('uv',new Float32BufferAttribute(tex,2))
  geometry.setIndex(indices)
}

function spray(geometry,material){
  if(geometry.attributes.position.count!==8139||geometry.index.count!==2958*3)throw Error('Unexpected Brimwinder mesh')
  const beads=[
    [-.213,.827,.005,.011,-.2],[-.216,.787,.003,.006,.15],[-.153,.785,-.009,.009,.5],
    [-.097,.815,.003,.009,-.7],[.037,.866,.011,.008,.45],[.148,.841,.013,.006,.1],
    [.452,.602,.131,.011,-.3],[.409,.532,.158,.007,.35],[.351,.302,.155,.01,.12]
  ]
  const matrices=beads.map(([x,y,z,r,angle])=>new Matrix4().makeRotationZ(angle)
    .scale(new Vector3(r,1.54*r,r)).setPosition(x,y,z))
  drops(geometry,matrices,{vertices:8139,faces:2958,level:0,atlas:[.002,.015,1,.006,.0053]})
  material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      bool spray = vMapUv.x < .008;
      bool water = vMapUv.x > .441 && vMapUv.x < .83 && vMapUv.y > .737;
      if (spray || water) {
        vec3 sight = isOrthographic ? vec3(0.,0.,1.) : normalize(vViewPosition);
        vec3 reflection = reflect(-sight, nonPerturbedNormal);
        float crest = 1. - smoothstep(.04,.36,abs(reflection.y-.49));
        if (spray) outgoingLight = vec3(.17,.73,.86) + vec3(.86,.8,.77)*crest;
        else outgoingLight += vec3(.32,.55,.55)*crest;
      }
      #include <opaque_fragment>
    `)
  }
}

function drover(geometry,material){
  if(geometry.attributes.position.count!==2335||geometry.index.count!==3304*3)throw Error('Unexpected Argent Drover mesh')
  const path=new CubicBezierCurve3(new Vector3(-.295,.346,.012),new Vector3(-.358,.512,.129),
    new Vector3(-.265,.785,.127),new Vector3(.014,.952,.022))
  const beads=[[.103,.010],[.177,.014],[.265,.017],[.363,.021],[.474,.025],[.6,.030],[.739,.036],[.881,.042]]
  const matrices=beads.map(([t,r])=>{
    const tangent=path.getTangent(t)
    return new Matrix4().makeRotationZ(Math.atan2(tangent.y,tangent.x))
      .scale(new Vector3(1.41*r,.83*r,.94*r)).setPosition(path.getPoint(t))
  })
  drops(geometry,matrices,{vertices:2018,faces:2764,level:1,atlas:[.521,.518,8,.012,.00265]})
  material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      bool metal = vMapUv.y > .512 && vMapUv.y < .74 && vMapUv.x > .51;
      bool flask = vMapUv.y > .761 && vMapUv.x > .176;
      if (metal || flask) {
        vec3 sight = isOrthographic ? vec3(0.,0.,1.) : normalize(vViewPosition);
        vec3 ray = reflect(-sight, metal ? nonPerturbedNormal : normal);
        float ceiling = smoothstep(.28,.63,ray.y);
        float band = 1. - smoothstep(.03,.30,abs(ray.y + .49));
        vec3 silver = vec3(.038,.028,.051) + vec3(.78,.86,1.) * (ceiling + band * .65);
        silver += vec3(.38,.18,.05) * smoothstep(.53,.98,abs(ray.x));
        outgoingLight = metal ? silver : mix(outgoingLight, silver, .62);
      }
      #include <opaque_fragment>
    `)
  }
}

// Tilt whole tooth shells around their buried ends. The original crowns
// were mostly hidden behind the painted mouth and the green syrup.
function teeth({attributes:{position,normal}},cuts,rotation,length=1.42){
  const matrix=new Matrix4().makeRotationX(rotation).scale(new Vector3(1.23,length,1.15))
  const transform=new Matrix3().getNormalMatrix(matrix)
  const point=new Vector3(),origin=new Vector3()
  for(let j=1;j<cuts.length;j++){
    const lo=cuts[j-1],hi=cuts[j]
    let end=lo
    origin.setScalar(0)
    for(let i=lo;i<hi;i++){
      if((position.getY(i)-position.getY(end))*rotation<0)end=i
      origin.add(point.fromBufferAttribute(position,i))
    }
    origin.divideScalar(hi-lo)
    origin.y=position.getY(end)
    for(let i=lo;i<hi;i++){
      point.fromBufferAttribute(position,i).sub(origin).applyMatrix4(matrix).add(origin)
      position.setXYZ(i,point.x,point.y,point.z)
      point.fromBufferAttribute(normal,i).applyNormalMatrix(transform)
      normal.setXYZ(i,point.x,point.y,point.z)
    }
  }
  normal.needsUpdate=position.needsUpdate=true
}

function bubbles(geometry,material){
  // Open the three airborne bubbles apart, leaving the first in the hoop
  // and the last wrapped around the outstretched fingers.
  const {position}=geometry.attributes
  if(position.count!==3701||geometry.index.count!==3516*3)throw Error('Unexpected Lather Brill mesh')
  for(const [lo,hi,x,y,z,f,dx,dy] of [
    [3206,3281,-.149,.915,.018,.72,.008,0],
    [3281,3383,-.066,.934,.011,.80,0,0],
    [3383,3516,.058,.915,-.009,.88,0,.0102]
  ]){
    for(let i=lo;i<hi;i++){
      const u=x+(position.getX(i)-x)*f+dx,v=y+(position.getY(i)-y)*f+dy
      position.setXYZ(i,u,v,z+(position.getZ(i)-z)*f)
    }
  }
  position.needsUpdate=true
  material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      bool bubble = (vMapUv.x < .514 && vMapUv.y > .37 && vMapUv.y < .63) || (vMapUv.x < .29 && vMapUv.y < .36);
      if (bubble) {
        if (!gl_FrontFacing) discard;
        vec3 sight = isOrthographic ? vec3(0.,0.,1.) : normalize(vViewPosition);
        float face = abs(dot(nonPerturbedNormal,sight));
        float rim = pow(max(0.,1. - face), .8);
        float glint = smoothstep(.97,.995,dot(normalize(vec3(-.35,.5,.72)),nonPerturbedNormal));
        float arc = nonPerturbedNormal.y - .59 * nonPerturbedNormal.x * nonPerturbedNormal.x;
        float trace = 1. - smoothstep(.01,.10,abs(arc+.57));
        if (face > .675 && glint < .11 && trace < .76) discard;
        outgoingLight = outgoingLight*.48 + vec3(.29,.33,.47)*rim + vec3(.97,.91,.98)*glint;
      }
      #include <opaque_fragment>
    `)
  }
}

export function finishVendorSculpt6(id,geometry,material){
  if(id==='mercury_juggler')drover(geometry,material)
  if(id==='tide_reeler')spray(geometry,material)
  if(id==='bubble_wisp')bubbles(geometry,material)
  const {position,normal,uv}=geometry.attributes
  if(id==='zippermaw'){
    bootCaps(geometry,2748,3064,[1952,2016,2688,2940],{alternate:true})
    teeth(geometry,[857,891,925,959,993],-.54,1.15)
    teeth(geometry,[993,1027,1061,1095,1129],.55,1.12)
  }
  if(id==='keg_bruiser'){
    if(position.count!==3210||geometry.index.count!==3484*3)throw Error('Unexpected Stave Rumble mesh')
    teeth(geometry,[1175,1209,1243,1277,1311],-.31,1.22)
    teeth(geometry,[1311,1345,1379,1413,1447,1481],.28,1.14)
  }
  if(id==='gullet_chemist'){
    if(position.count!==2941||geometry.index.count!==3512*3)throw Error('Unexpected Vintner Sour mesh')
    teeth(geometry,[861,877,893,911,927,943,961,979,995,1013],-.41)
    teeth(geometry,[1013,1029,1047,1065,1081,1099,1115,1133],.39)
  }
  if(id!=='rivet_brute'){
    geometry.computeBoundingBox()
    if(id==='mercury_juggler'){
      const {x,z}=geometry.boundingBox.getCenter(new Vector3())
      geometry.translate(-x,0,-z)
    }
    geometry.computeBoundingSphere()
  }
  const colors=new Float32BufferAttribute(new Float32Array(uv.count*3).fill(1),3)
  for(let i=0;i<uv.count;i++){
    const key=.72+.74*Math.max(0,normal.getY(i)-.42*normal.getX(i))
    if(id==='mercury_juggler'){
      if(i>=1137&&i<1593)colors.setXYZ(i,2.37*key,2.17*key,2.3*key)
      else colors.setXYZ(i,3.72*key,3.96*key,4.59*key)
    }else if(id==='zippermaw'){
      if(i>=857&&i<1129)colors.setXYZ(i,1.7,1.72,1.57)
      else if(i<428||i>1307)colors.setXYZ(i,1.62*key,1.7*key,1.52*key)
      else colors.setXYZ(i,1.29,1.27,1.21)
    }else if(id==='gullet_chemist'){
      if(i>=861&&i<1133)colors.setXYZ(i,2.26,2.12,1.83)
      else if(i<861)colors.setXYZ(i,2.89*key,3.14*key,3.57*key)
      else colors.setXYZ(i,1.79*key,1.77*key,1.63*key)
    }else if(id==='keg_bruiser'){
      if(i>=1175&&i<1481)colors.setXYZ(i,2.12,1.93,1.75)
      else if(i<1542)colors.setXYZ(i,2.01*key,1.88*key,2.34*key)
      else colors.setXYZ(i,1.69*key,1.54*key,1.71*key)
    }else if(id==='rivet_brute'){
      if(i>1721&&i<2041)colors.setXYZ(i,1.52,1.45,1.36)
      else colors.setXYZ(i,2.11*key,2.04*key,2.31*key)
    }else if(id==='tide_reeler'){
      if(i>=6715)colors.setXYZ(i,1.62*key,1.78*key,1.84*key)
      else if(i<940||i>=4462)colors.setXYZ(i,2.1*key,2.31*key,2.34*key)
      else colors.setXYZ(i,1.46*key,1.53*key,1.51*key)
    }else if(id==='bubble_wisp'){
      if(i<3104)colors.setXYZ(i,1.47*key,1.59*key,1.58*key)
    }
  }
  const metal={mercury_juggler:.45,zippermaw:.48,gullet_chemist:.49,keg_bruiser:.52,rivet_brute:.69,tide_reeler:.59}
  if(metal[id])material.metalness=metal[id]
  geometry.setAttribute('color',colors)
  material.vertexColors=true
}
