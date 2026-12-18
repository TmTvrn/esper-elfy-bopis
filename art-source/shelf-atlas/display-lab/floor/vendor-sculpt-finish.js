import {Float32BufferAttribute,IcosahedronGeometry,Matrix4,Vector3} from 'three'

// Mercurial's export has a 1.19 texel² overlap between faces 42 and
// 717. Nudge the shared seam tip a quarter texel in its 1024² atlas.
// Refuse a different unwrap so we never move an unrelated vertex.
export function repairMercurialUV(uv){
  const tip=558,u=.10380605608224869,v=.4920036196708679
  if(uv.getX(tip)!==u||uv.getY(tip)!==v)throw Error('Unexpected Mercurial UV layout')
  uv.setY(tip,v+.25/1024)
  uv.needsUpdate=true
}

// Gallery #5 has five drops. Keep all six pieces on the same material and
// draw, and reserve the narrow unused left gutter for the new brushed metal.
function droplets(geometry){
  const drops=[
    [-.46,.324,-.014,.040,.042,.034,.42],
    [-.245,.79,-.066,.047,.034,.031,.61],
    [.207,.718,.014,.040,.033,.031,.56],
    [.46,.405,-.038,.040,.044,.033,-.25],
    [.20,.063,.10,.049,.034,.035,.52]
  ]
  repairMercurialUV(geometry.attributes.uv)
  geometry.scale(.91,1,1)
  const {position,normal,uv}=geometry.attributes
  const pos=Array.from(position.array),normals=Array.from(normal.array)
  const tex=Array.from(uv.array),indices=Array.from(geometry.index.array)
  const seed=new IcosahedronGeometry(1,1)
  const count=seed.attributes.position.count*drops.length
  for(const [x,y,z,w,h,d,angle] of drops){
    const bead=seed.clone().applyMatrix4(new Matrix4().makeRotationZ(angle).scale(new Vector3(w,h,d)).setPosition(x,y,z))
    bead.computeVertexNormals()
    for(let i=0;i<bead.attributes.position.count;i++){
      const j=pos.length/3-position.count
      indices.push(pos.length/3)
      const v=.01+.98*(j-j%3)/count
      tex.push(i%3===1 ? .014 : .003,v+(i%3===2?2.5/count:0))
      pos.push(...bead.attributes.position.array.subarray(i*3,i*3+3))
      normals.push(...bead.attributes.normal.array.subarray(i*3,i*3+3))
    }
    bead.dispose()
  }
  seed.dispose()
  geometry.setAttribute('position',new Float32BufferAttribute(pos,3))
  geometry.setAttribute('normal',new Float32BufferAttribute(normals,3))
  geometry.setAttribute('uv',new Float32BufferAttribute(tex,2))
  geometry.setIndex(indices)
  geometry.computeBoundingBox()
  const {min,max}=geometry.boundingBox
  geometry.translate(-(min.x+max.x)/2,0,0)
  geometry.scale(1/(max.x-min.x),1,1)
  geometry.computeBoundingSphere()
}

function quicksilver(material){
  // The hall has no environment map. Reflect the bright ceiling band and
  // colored sides in view space, leaving the pink eye and mouth UVs alone.
  material.metalness=.55
  material.aoMapIntensity=.7
  material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      bool droplet = vMapUv.x < .017;
      if (droplet || vMapUv.y < .74) {
        vec3 sight = isOrthographic ? vec3(0.,0.,1.) : normalize(vViewPosition);
        vec3 ray = reflect(-sight, droplet ? nonPerturbedNormal : normal);
        float ceiling = smoothstep(.33,.54,ray.y);
        float band = 1. - smoothstep(.04,.24,abs(ray.y + .60));
        float flank = smoothstep(.57,.85,abs(ray.x));
        vec3 neon = mix(vec3(.87,.01,.48),vec3(.01,.35,.95),step(0.,ray.x));
        vec3 silver = vec3(.026,.024,.057) + vec3(.84,.87,.98) * (ceiling + band * .77);
        silver = mix(silver,neon,flank*.79);
        outgoingLight = droplet ? silver : mix(outgoingLight,silver,.55);
      }
      #include <opaque_fragment>
    `)
  }
}

// Map the atlas regions defined in the corresponding Blender source files.
// Vertex gains are linear. No lights or textures are changed on other toys.
export function finishVendorSculpt(id,geometry,material){
  if(id==='chrome_splat'){
    droplets(geometry)
    quicksilver(material)
    return
  }
  const {uv,normal,position}=geometry.attributes
  const color=new Float32BufferAttribute(new Float32Array(uv.count*3).fill(1),3)
  for(let i=0;i<uv.count;i++){
    const u=uv.getX(i),v=1-uv.getY(i)
    if(id==='ice_maw'){
      // Bright snowy ridges, pale blue ice facets, clear eyes in deep sockets.
      if(v>.48)color.setXYZ(i,1.09,1.24,1.41)
      else if(v>.235)color.setXYZ(i,1.03,1.12,1.21)
      else if(u<.79)color.setXYZ(i,1.14,1.26,1.34)
    }else if(id==='magma_boulder'){
      // The core and eyes already glow. Separate the basalt plates around them.
      if(v>.25&&(v<.51||u>.49))color.setXYZ(i,1.35,1.43,1.47)
      if(v<.25&&u<.73)color.setXYZ(i,1.28,1.45,1.16)
    }else if(id==='thermal_brute'){
      // Restore violet in the cool limbs, deepen the orange shoulder gradient.
      if(v>.68||v>.42&&u>.38)color.setXYZ(i,1.13,.97,1.22)
      if(v<.42&&u<.49)color.setXYZ(i,2.35,1.53,1.54)
      if(v<.105&&u>.65)color.setXYZ(i,.88,.87,.99)
    }else if(id==='flask_imp'){
      const face=v>.685&&u>.5&&u<.84
      const skin=v<.27||v>.275&&v<.5&&u>.84
      const brass=v>.275&&v<.5&&u>.28&&u<.685
      if(face||skin){
        const key=.86+.52*Math.max(0,normal.getY(i)-normal.getX(i)*.45)
        color.setXYZ(i,2.28*key,2.62*key,2.35*key)
      }
      else if(brass)color.setXYZ(i,1.84,1.73,1.47)
      else if(u>.5&&v>.505&&v<.685)color.setXYZ(i,1.46,1.63,1.38)
      else if(u<.5&&v>.50&&position.getY(i)>.47)color.setXYZ(i,1.60,1.4,1.19)
    }else if(id==='hazard_ogre'){
      const digits=u<.50&&(v<.175||v<.335&&u>.17)
      const jaw=u>.326&&u<.50&&v>.715
      if(digits){
        const knuckle=.54+.96*Math.max(0,normal.getY(i)+.12)
        color.setXYZ(i,2.25*knuckle,2.22*knuckle,2.40*knuckle)
      }
      else if(jaw)color.setXYZ(i,1.34,1.27,1.12)
      else if(u<.33&&v>.5||u<.50&&v<.50)color.setXYZ(i,1.19,1.24,1.32)
    }else if(id==='chalkfiend'){
      if(v<.29){
        const edge=.86+.6*Math.max(0,normal.getY(i))
        color.setXYZ(i,2.16*edge,2.58*edge,2.81*edge)
      }
      else if(u<.55||v>.46||u>.78)color.setXYZ(i,1.67,1.75,2.04)
    }
  }
  if(id==='flask_imp')material.metalness=.5
  geometry.setAttribute('color',color)
  material.vertexColors=true
}
