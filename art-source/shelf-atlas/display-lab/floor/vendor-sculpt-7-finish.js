import {Float32BufferAttribute,Matrix4,Vector3} from 'three'
import {drops} from './cast-drops.js'

// Each side wall shares a four-triangle strip with a pair of inverted caps.
// Reverse the end faces and their split normals, leaving the walls intact.
function caliper(geometry){
  const {index,attributes:{normal}}=geometry
  if(normal.count!==4078||index.count!==3508*3)throw Error('Unexpected Matron Caliper mesh')
  const vertices=new Set()
  for(const [first,last] of [[1998,2050],[2134,2394]])for(let j=first;j<=last;j+=4){
    for(const k of [3*j,3*j+3]){
      const a=index.getX(k),b=index.getX(k+1)
      vertices.add(a).add(b).add(index.getX(k+2))
      index.setX(k,b)
      index.setX(k+1,a)
    }
  }
  if(vertices.size!==174)throw Error('Unexpected Matron Caliper caps')
  for(const i of vertices)normal.setXYZ(i,-normal.getX(i),-normal.getY(i),-normal.getZ(i))
  normal.needsUpdate=index.needsUpdate=true
}

function level(geometry){
  geometry.computeBoundingBox()
  const center=geometry.boundingBox.getCenter(new Vector3())
  const scale=1/Math.max(...geometry.boundingBox.getSize(new Vector3()).toArray())
  geometry.translate(-center.x,-geometry.boundingBox.min.y,-center.z)
  geometry.scale(scale,scale,scale)
  geometry.computeBoundingSphere()
}

// Flare the three middle rings on each blade. Work around unique points so
// that the duplicate UV seam cannot pull the center of a ring sideways.
function flames(geometry,material){
  const {position,uv}=geometry.attributes
  for(const lo of [1762,1935,2108]){
    for(const [row,r] of [[550,1.65],[582,1.78],[615,1.53]]){
      const ring=[],points=new Map(),center=new Vector3()
      for(let i=lo;i<lo+71;i++)if(Math.round((1-uv.getY(i))*1000)===row){
        const p=new Vector3().fromBufferAttribute(position,i)
        points.set(p.toArray().join(),p)
        ring.push(i)
      }
      if(points.size!==6)throw Error('Unexpected Rook arc layout')
      for(const p of points.values())center.add(p)
      center.divideScalar(points.size)
      for(const i of ring){
        const p=new Vector3().fromBufferAttribute(position,i).sub(center).multiplyScalar(r).add(center)
        position.setXYZ(i,p.x,p.y,p.z)
      }
    }
  }
  position.needsUpdate=true
  level(geometry)
  material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      if (vMapUv.x<.503 && vMapUv.y>.34 && vMapUv.y<.495) {
        float blade = (1. - vMapUv.y - .509) / .147;
        float fire = .5 + .5 * sin(vMapUv.x*161. + 1.6*sin(blade*11.));
        outgoingLight = mix(vec3(1.,.076,.003),vec3(1.,.84,.12),smoothstep(.05,.8,fire));
        outgoingLight += vec3(.01,.15,.14) * (1. - blade);
      }
      #include <opaque_fragment>
    `)
  }
}

// Separate the two trailing puffs from the mouthpiece and break the outer
// silhouette with ten motes, all sharing the original opaque material.
function pollen(geometry,material){
  const {position}=geometry.attributes
  if(position.count!==2794||geometry.index.count!==3398*3)throw Error('Unexpected Sowerby Drift mesh')
  for(const [first,end,x,y,z,f,dx,dy] of [
    [1684,1738,.211,.414,.164,.335,0,0],
    [1738,1796,.272,.451,.156,.7,-.005,0],
    [1796,1854,.340,.498,.146,.64,-.005,-.002],
    [1854,1912,.423,.551,.135,.84,.012,.012]
  ]){
    for(let i=first;i<end;i++){
      position.setXYZ(i,x+(position.getX(i)-x)*f+dx,y+(position.getY(i)-y)*f+dy,z+(position.getZ(i)-z)*f)
    }
  }
  const flecks=[
    [.288,.492,.133,.009],[.31,.438,.166,.006],[.356,.557,.14,.007],[.399,.479,.149,.01],
    [.457,.47,.116,.006],[.491,.494,.136,.007],[.382,.617,.144,.009],[.412,.651,.103,.008],
    [.376,.541,.198,.007],[.477,.639,.126,.008]
  ]
  const matrices=flecks.map(([x,y,z,r])=>new Matrix4().makeScale(r,r,r).setPosition(x,y,z))
  drops(geometry,matrices,{vertices:2794,faces:3398,level:0,atlas:[.002,.015,1,.006,.0048]})
  level(geometry)
  material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      if (vMapUv.x < .008) outgoingLight = vec3(.67,1.,.12);
      #include <opaque_fragment>
    `)
  }
}

// The silver and copper use the same view-dependent highlight in the turntable,
// on the shelf and under the hand camera. The clothing keeps its fabric finish.
function inlays(geometry,material,tags){
  geometry.setAttribute('inlay',new Float32BufferAttribute(tags,1))
  material.onBeforeCompile=shader=>{
    shader.vertexShader='attribute float inlay; varying float alloy;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      alloy=inlay;
    `)
    shader.fragmentShader='varying float alloy;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      if (alloy > .5) {
        vec3 sight = isOrthographic ? vec3(0.,0.,1.) : normalize(vViewPosition);
        vec3 ray = reflect(-sight, normal);
        float band = 1.-smoothstep(.08,.36,abs(ray.y+.39));
        float sky = smoothstep(.35,.89,ray.y);
        vec3 metal = vec3(.06,.055,.071)+vec3(.81,.83,.9)*(sky+.59*band);
        if (alloy>1.5) metal*=vec3(1.12,.43,.18);
        outgoingLight = mix(outgoingLight,metal,.67);
      }
      #include <opaque_fragment>
    `)
  }
}

export function finishVendorSculpt7(id,geometry,material){
  if(id==='gear_widow')caliper(geometry)
  if(id==='cinder_imp')flames(geometry,material)
  if(id==='spore_piper')pollen(geometry,material)
  if(id==='spiral_stitcher'){
    geometry.scale(.84,1,1.18)
    level(geometry)
  }
  const {normal,uv}=geometry.attributes
  const color=new Float32BufferAttribute(new Float32Array(uv.count*3).fill(1),3)
  const metal=['gear_widow','tracewalker'].includes(id)?new Float32Array(uv.count):null
  for(let i=0;i<uv.count;i++){
    const k=.74+.76*Math.max(0,normal.getY(i)-.4*normal.getX(i))
    if(id==='bell_jester'){
      if(i>=458&&i<858)color.setXYZ(i,2.09*k,2.08*k,2.06*k)
      else if(i>=1010&&i<1178)color.setXYZ(i,2.84*k,2.57*k,1.97*k)
      else color.setXYZ(i,1.95*k,1.95*k,2.21*k)
    }else if(id==='cinder_imp'){
      if(i<994||i>=2700)color.setXYZ(i,1.73*k,1.81*k,1.9*k)
      else color.setXYZ(i,1.62*k,1.88*k,2.15*k)
    }else if(id==='spiral_stitcher'){
      color.setXYZ(i,1.28*k,1.32*k,1.45*k)
    }else if(id==='gear_widow'){
      if(i>=2504)metal[i]=1
      if(i>=1281&&i<1544)color.setXYZ(i,2.37*k,1.67*k,1.65*k)
      else color.setXYZ(i,2.06*k,2.21*k,2.48*k)
    }else if(id==='tracewalker'){
      if(i>=1330&&i<1762)metal[i]=1
      if(i>=1762)metal[i]=2
      color.setXYZ(i,1.85*k,1.76*k,1.66*k)
    }else if(id==='shadow_twin'){
      if(i<938)color.setXYZ(i,2.02*k,2.37*k,2.94*k)
      else color.setXYZ(i,1.34,1.44,1.62)
    }else if(id==='scythe_dancer'){
      if(i>=4540&&i<5572)color.setXYZ(i,1.1,1.13,1.01)
      else color.setXYZ(i,2.04*k,2.05*k,2.51*k)
    }else if(id==='lantern_jackal'){
      if(i>=1845&&i<2149)color.setXYZ(i,1.74,1.88,1.82)
      else color.setXYZ(i,1.92*k,1.94*k,2.15*k)
    }else if(id==='spore_piper'){
      if(i<534||i>=1912)color.setXYZ(i,1.68*k,1.82*k,1.45*k)
      else color.setXYZ(i,1.62*k,1.64*k,1.61*k)
    }
  }
  geometry.setAttribute('color',color)
  material.vertexColors=true
  if(metal)inlays(geometry,material,metal)
  const m={bell_jester:.63,gear_widow:.58,tracewalker:.42,scythe_dancer:.43,lantern_jackal:.48,spore_piper:.51}
  if(m[id])material.metalness=m[id]
}
