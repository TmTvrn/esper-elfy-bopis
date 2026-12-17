import {Float32BufferAttribute,Matrix3,Matrix4,Vector3} from 'three'

// Buzzglow's two boot caps were authored in the same direction as their
// rims. They have their own flat normals. Flip those 32 triangles and the
// matching normals only, retaining both boot silhouettes and sole height.
function bootCaps({index,attributes:{normal}}){
  if(normal.count!==4365||index.count!==3198*3)throw Error('Unexpected Buzzglow mesh')
  const caps=new Set()
  for(const start of [2926,3182])for(let j=0;j<16;j++){
    const k=3*(start+j)
    for(let l=k;l<k+3;l++){
      const i=index.getX(l)
      if(normal.getY(i)*(j<8?-1:1)<.96)throw Error('Unexpected Buzzglow cap')
      caps.add(i)
    }
    const tmp=index.getX(k)
    index.setX(k,index.getX(k+1))
    index.setX(k+1,tmp)
  }
  for(const i of caps)normal.setXYZ(i,-normal.getX(i),-normal.getY(i),-normal.getZ(i))
  normal.needsUpdate=index.needsUpdate=true
}

// Driftbell's two long whips ran under the silver belt islands. Each
// shares the aqua-to-orchid gradient of a short tentacle in a separate
// strip, with 6 texels between strips. Leave all 11 belt links intact.
function whips(uv){
  if(uv.count!==2828)throw Error('Unexpected Driftbell mesh')
  const pitch=.575/7
  for(const [first,count,shift] of [[1960,128,0],[2280,116,5*pitch]]){
    for(let i=first;i<first+count;i++){
      const u=uv.getX(i)-shift,v=uv.getY(i)
      if(u<.0129||u>.1713||v<.7109||v>.8521)throw Error('Unexpected Driftbell unwrap')
      uv.setXY(i,u,(shift ? .7845 : .711)+(v-.711)*.0675/.141)
    }
  }
  uv.needsUpdate=true
}

// Dahl's right cargo pocket overlapped the opposite boot. Keep its six
// panels in the undamaged 30-pixel strip to the left of the boot.
function pocket(uv){
  if(uv.count!==2648)throw Error('Unexpected Ironbloom mesh')
  for(let i=2166;i<2190;i++){
    const u=uv.getX(i),v=uv.getY(i)
    if(u<.2819||u>.3431||v<.6508||v>.7172)throw Error('Unexpected Ironbloom unwrap')
    uv.setX(i,.281+(u-.28)*.46)
  }
  uv.needsUpdate=true
}

// Apply each pose to whole, UV-isolated shells before either shelf or
// pickup creates its mesh. The normal matrix also handles the two shears.
function pose(id,geometry){
  const {normal,position,uv}=geometry.attributes
  const point=new Vector3()
  function shape(select,matrix){
    const axis=new Matrix3().getNormalMatrix(matrix)
    for(let i=0;i<position.count;i++){
      if(!select(uv.getX(i),1-uv.getY(i)))continue
      point.fromBufferAttribute(position,i).applyMatrix4(matrix)
      position.setXYZ(i,point.x,point.y,point.z)
      point.fromBufferAttribute(normal,i).applyNormalMatrix(axis)
      normal.setXYZ(i,point.x,point.y,point.z)
    }
  }
  if(id==='porthole_golem'){
    // Show daylight between all five rake prongs by opening the wrist.
    shape((u,v)=>v<.16&&u<.36||v<.08&&u>.534&&u<.646,
      new Matrix4().makeTranslation(.314,.253,.249)
        .multiply(new Matrix4().makeRotationZ(.17))
        .multiply(new Matrix4().makeRotationY(.65))
        .multiply(new Matrix4().makeTranslation(-.314,-.253,-.249)))
  }else if(id==='pipkin_wisp'){
    // A pointed scowl over the fang, matching the Gallery silhouette.
    for(const side of [-1,1])shape((u,v)=>v<.35&&u<.53&&(u-.27)*side>0,
      new Matrix4().set(1,0,0,0, .25*side,.94,0,-.0049, 0,0,1,0, 0,0,0,1))
  }else if(id==='jet_knuckle'){
    // Fan the four snow-white tufts above the cobalt brow and horns.
    for(const [n,sweep] of [.31,-.04,-.46,-.89].entries()){
      shape((u,v)=>v>.607&&v<.715&&u<.255&&Math.floor((u-.01)/.06)===n,
        new Matrix4().set(1.3,sweep,.37,-.88*sweep-.006, 0,1,0,0, 0,0,1,0, 0,0,0,1))
    }
    shape((u,v)=>v>.715&&u<.283||v>.865&&u>.385&&u<.50,
      new Matrix4().set(1.15,0,0,-.004, 0,1,0,0, 0,0,1,0, 0,0,0,1))
  }else return
  normal.needsUpdate=position.needsUpdate=true
  geometry.computeBoundingBox()
  const {x,z}=geometry.boundingBox.getCenter(point)
  geometry.translate(-x,0,-z)
  geometry.computeBoundingSphere()
}

// Select painted regions by the UV rectangles in each source script.
// These are local linear gains under the store lights, with highlights
// on upward-facing planes. Keep the original four embedded textures.
export function finishVendorSculpt3(id,geometry,material){
  const {normal,uv}=geometry.attributes
  if(id==='neon_box')bootCaps(geometry)
  if(id==='jelly_ballerina')whips(uv)
  if(id==='jet_knuckle')pocket(uv)
  pose(id,geometry)
  const color=new Float32BufferAttribute(new Float32Array(uv.count*3).fill(1),3)
  for(let i=0;i<uv.count;i++){
    const u=uv.getX(i),v=1-uv.getY(i)
    const key=.78+.68*Math.max(0,normal.getY(i)-.35*normal.getX(i))
    if(id==='porthole_golem'){
      if(v<.16&&u<.36)color.setXYZ(i,.88,.9,.8)
      else if(v>.49&&v<.641&&u>.786)color.setXYZ(i,1.27,1.21,.86)
      else if(v>.64&&u>.424&&u<.726||v>.356&&v<.49&&u>.486||v<.356&&u>.645)color.setXYZ(i,2.62*key,2.38*key,1.55*key)
      else color.setXYZ(i,2.51*key,2.69*key,2.59*key)
    }else if(id==='neon_box'){
      if(v<.55||u<.83)color.setXYZ(i,2.3*key,2.76*key,3.6*key)
    }else if(id==='jelly_ballerina'){
      if(v>.3&&v<.56&&(u>.59||u>.45&&v<.422))color.setXYZ(i,2.3*key,2.9*key,2.55*key)
      if(v>.56||v>.3&&u<.45)color.setXYZ(i,1.03,1.47,1.42)
      if(v<.3&&u>.47)color.setXYZ(i,1.54,1.78,2.15)
    }else if(id==='rollergeist'){
      if(v>.48&&u<.59)color.setXYZ(i,1.34,2.29,2.07)
      else if(v>.22&&v<.48&&u<.402)color.setXYZ(i,1.89*key,1.62*key,1.84*key)
      else if(v>.22&&u<.6||v<.11&&u>.37)color.setXYZ(i,1.4*key,1.72*key,1.91*key)
      else color.setXYZ(i,1.2,1.23,1.15)
    }else if(id==='jet_knuckle'){
      if(v>.607&&v<.715&&u<.255)color.setXYZ(i,1.16*key,1.19*key,1.30*key)
      else if(v>.715&&u<.28||u>.66&&v>.63&&v<.754)color.setXYZ(i,1.62*key,1.71*key,1.83*key)
      else if(u>.505&&v>.75||u>.506&&u<.66&&v>.622)color.setXYZ(i,2.9*key,3.6*key,4.81*key)
      else if(u<.35&&v>.275&&v<.50)color.setXYZ(i,3.52*key,3.09*key,3.74*key)
      else if(u<.499&&v<.50)color.setXYZ(i,2.26*key,2.35*key,2.92*key)
      else if(v>.49&&u<.5)color.setXYZ(i,1.19,1.3,1.41)
    }else if(id==='pipkin_wisp'){
      if(u>.64&&v<.51)color.setXYZ(i,1.16,1.38,1.52)
      if(u<.64&&v>.35||u>.64&&v>.51)color.setXYZ(i,.87,1.01,1.17)
    }else if(id==='clown_stack'){
      if(u>.5&&v>.56)color.setXYZ(i,1.05,1.15,1.23)
      else color.setXYZ(i,1.24*key,1.29*key,1.32*key)
    }else if(id==='frost_puff'){
      if(u<.26&&v>.56&&v<.74)color.setXYZ(i,1.09,1.26,1.62)
      else if(u>.496&&v>.56&&u<.742)color.setXYZ(i,1.29,1.36,1.67)
      else if(v>.56||v<.25&&u>.36)color.setXYZ(i,1.21,1.32,1.56)
    }else if(id==='rain_belle'){
      if(v<.49&&u<.56)color.setXYZ(i,1.94*key,2.08*key,2.74*key)
      else if(v<.36&&u>.79)color.setXYZ(i,1.51,2.12,2.81)
      else if(v>.58&&u>.72||v<.58&&v>.49&&u<.8)color.setXYZ(i,1.52*key,1.62*key,1.81*key)
      else if(v>.58&&u<.38||v>.24&&v<.49&&u<.79)color.setXYZ(i,1.22,1.39,1.48)
      else if(v>.58)color.setXYZ(i,1.15,1.22,1.34)
    }
  }
  if(id==='porthole_golem'){material.metalness=.58;material.emissiveIntensity*=.62}
  if(id==='neon_box'){material.metalness=.52;material.aoMapIntensity=.7}
  if(id==='jelly_ballerina')material.metalness=.43
  if(id==='rollergeist')material.metalness=.57
  if(id==='jet_knuckle')material.metalness=.42
  if(id==='rain_belle')material.metalness=.38
  geometry.setAttribute('color',color)
  material.vertexColors=true
}
