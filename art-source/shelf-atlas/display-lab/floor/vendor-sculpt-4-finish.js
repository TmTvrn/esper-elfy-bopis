import {Float32BufferAttribute,Matrix4,Vector3} from 'three'
import {cockpit} from './pilot-mite.js'

// Turn the beaks and eyes toward the aisle. Let the feathers trail outward.
// Pivot the raised wrist down from the jade twin’s eyeline.
function twins(geometry){
  const {position,normal}=geometry.attributes
  if(position.count!==2962)throw Error('Unexpected Gemini Rakk mesh')
  const point=new Vector3()
  for(const [start,end,pivot,rotation] of [
    [0,104,[-.245,0,-.062],new Matrix4().makeRotationY(.88)],
    [104,264,[-.245,0,-.062],new Matrix4().makeRotationY(.21)],
    [1442,1546,[.229,0,.029],new Matrix4().makeRotationY(-.53)],
    [1546,1706,[.229,0,.029],new Matrix4().makeRotationY(-.14)],
    [2032,2224,[.156,.561,0],new Matrix4().makeRotationZ(-.32)]
  ]){
    const origin=new Vector3(...pivot)
    for(let i=start;i<end;i++){
      point.fromBufferAttribute(position,i).sub(origin).applyMatrix4(rotation).add(origin)
      position.setXYZ(i,point.x,point.y,point.z)
      point.fromBufferAttribute(normal,i).transformDirection(rotation)
      normal.setXYZ(i,point.x,point.y,point.z)
    }
  }
  position.needsUpdate=normal.needsUpdate=true
}

// Show all three coins and the buckle against the opaque jelly.
function treasure(geometry){
  const {position}=geometry.attributes
  if(position.count!==2155)throw Error('Unexpected Jellykeep mesh')
  for(let i=1068;i<1314;i++)position.setZ(i,position.getZ(i)+.039)
  for(let i=1655;i<=1772;i++)position.setZ(i,position.getZ(i)+.043)
  position.needsUpdate=true
}

// The UV ranges follow the painted regions in the nine Blender sources.
// Local gains preserve the brushed metal, enamel and cloth under hall lighting.
export function finishVendorSculpt4(id,geometry,material){
  if(id==='tail_twins')twins(geometry)
  if(id==='jellykeep')treasure(geometry)
  if(id==='tail_twins'||id==='jellykeep'){
    geometry.computeBoundingBox()
    const {x,z}=geometry.boundingBox.getCenter(new Vector3())
    geometry.translate(-x,0,-z)
    geometry.computeBoundingSphere()
  }
  const {uv,normal,position}=geometry.attributes
  const color=new Float32BufferAttribute(new Float32Array(uv.count*3).fill(1),3)
  for(let i=0;i<uv.count;i++){
    const u=uv.getX(i),v=1-uv.getY(i)
    const key=.75+.72*Math.max(0,normal.getY(i)-.43*normal.getX(i))
    if(id==='dome_mech'){
      if(v>.55&&u>.585||v<.436&&v>.323&&u<.70||v<.24&&v>.155&&u<.45)color.setXYZ(i,1.86*key,2.24*key,2.39*key)
      else color.setXYZ(i,2.29*key,2.42*key,2.97*key)
    }else if(id==='maestro'){
      if(v>.673)color.setXYZ(i,2.04*key,2.09*key,2.63*key)
      else if(u>.49&&u<.655&&v>.37)color.setXYZ(i,2.27,1.29,1.65)
      else color.setXYZ(i,1.23,1.44,1.54)
    }else if(id==='storm_imp'){
      if(v>.502&&u<.5&&(u>.29||v>.715))color.setXYZ(i,1.35,1.46,1.67)
      else if(v>.602&&u>.50)color.setXYZ(i,2.95*key,2.68*key,3.49*key)
      else if(v<.5&&u>.5)color.setXYZ(i,2.15*key,2.57*key,2.82*key)
      else color.setXYZ(i,1.43*key,1.56*key,1.75*key)
    }else if(id==='gem_grinner'){
      if(v>.46&&u<.635||v<.23)color.setXYZ(i,1.42,1.43,1.57)
      else if(v>.231&&v<.46&&u>.73)color.setXYZ(i,1.17,1.21,1.31)
      else color.setXYZ(i,1.22*key,1.39*key,1.35*key)
    }else if(id==='petal_piper'){
      if(v>.56&&u<.48||v>.435&&v<.556&&u<.53)color.setXYZ(i,2.25*key,2.12*key,2.69*key)
      else if(v>.76||u<.747&&u>.48&&v>.66)color.setXYZ(i,1.47*key,1.65*key,1.83*key)
      else if(v>.56&&u>.814&&v<.66)color.setXYZ(i,1.32,1.65,1.96)
      else if(v>.56)color.setXYZ(i,1.57,1.57,1.39)
      else color.setXYZ(i,1.19,1.29,1.39)
    }else if(id==='chromadrift'){
      if(v>.46){
        // Raise cyan toward the tips of the swept-back fins.
        const tip=Math.max(0,-position.getZ(i)*2)
        color.setXYZ(i,2.13,2.85+tip*4.8,2.77+tip*2.2)
      }else if(v<.22&&u>.41)color.setXYZ(i,1.17,1.63,1.75)
    }else if(id==='rift_brute'){
      if(v>.64&&u>.688||v>.34&&v<.64&&u>.25&&u<.755)color.setXYZ(i,2.25*key,1.73*key,1.94*key)
      else if(v>.64||v>.139&&u<.84||v<.14&&u<.364)color.setXYZ(i,1.37*key,1.43*key,1.57*key)
      else color.setXYZ(i,1.81*key,1.59*key,1.53*key)
    }else if(id==='jellykeep'){
      if(v>.43&&u<.58)color.setXYZ(i,1.57,1.44,1.19)
      else if(v>.43)color.setXYZ(i,1.21,1.26,1.05)
      else if(u>.58||v>.142&&u>.452&&v<.27)color.setXYZ(i,2.38*key,1.97*key,1.11*key)
      else if(v<.28&&u<.45)color.setXYZ(i,1.66*key,1.53*key,1.49*key)
    }else if(id==='tail_twins'){
      if(v>.45&&u<.5)color.setXYZ(i,2.16*key,3.14*key,3.33*key)
      else if(v>.45)color.setXYZ(i,2.49*key,2.34*key,3.87*key)
      else color.setXYZ(i,2.66*key,2.42*key,2.19*key)
    }
  }
  geometry.setAttribute('color',color)
  material.vertexColors=true
  const metal={storm_imp:.45,dome_mech:.45,petal_piper:.44,chromadrift:.40,rift_brute:.55,jellykeep:.39,tail_twins:.45}
  if(metal[id])material.metalness=metal[id]
  if(id==='dome_mech')cockpit(geometry,material)
}
