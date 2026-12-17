import {Float32BufferAttribute,Matrix4,Vector3} from 'three'
import {bootCaps} from './cast-boot-caps.js'

// Tallowgob waves on the Gallery's left. Reverse every face after the
// reflection and lift the trailing foot from the knee into a half-step.
function tallowgob(geometry){
  const {index,attributes:{position}}=geometry
  if(index.count!==2854*3||position.count!==4061)throw Error('Unexpected Tallowgob mesh')
  geometry.scale(-1,1,1)
  for(let i=0;i<index.count;i+=3){
    const a=index.getX(i)
    index.setX(i,index.getX(i+1))
    index.setX(i+1,a)
  }
  // Pivot distal parts first so the ankle follows both the knee and hip.
  rotate(geometry,3634,[-.131,.042,-.020],new Matrix4().makeRotationY(-.58),3792)
  const toe=new Matrix4().makeRotationX(1.4).multiply(new Matrix4().makeRotationY(-1.35))
  rotate(geometry,3901,[.261,.042,-.169],toe)
  rotate(geometry,3863,[.189,.281,-.112],new Matrix4().makeRotationZ(1.62))
  rotate(geometry,3792,[.063,.421,-.029],new Matrix4().makeRotationZ(-.52))
  index.needsUpdate=true
  center(geometry)
}

function rotate({attributes:{position,normal}},first,xyz,rotation,last=position.count){
  const origin=new Vector3(...xyz),point=new Vector3()
  for(let i=first;i<last;i++){
    point.fromBufferAttribute(position,i).sub(origin).applyMatrix4(rotation).add(origin)
    position.setXYZ(i,point.x,point.y,point.z)
    point.fromBufferAttribute(normal,i).transformDirection(rotation)
    normal.setXYZ(i,point.x,point.y,point.z)
  }
  normal.needsUpdate=position.needsUpdate=true
}

function center(geometry){
  const point=new Vector3()
  geometry.computeBoundingBox()
  const {x,z}=geometry.boundingBox.getCenter(point)
  geometry.translate(-x,0,-z)
  geometry.computeBoundingSphere()
}

export function finishVendorSculpt5(id,geometry,material){
  if(id==='ring_matron')bootCaps(geometry,2999,3386,[3068,3310])
  if(id==='apron_ghoul')tallowgob(geometry)
  if(id==='jelly_diva'){
    if(geometry.index.count!==3406*3||geometry.attributes.position.count!==2651)throw Error('Unexpected Madame Aspic mesh')
    // Swing the bell sleeve and all five bubbles around the shoulder.
    rotate(geometry,2138,[-.021,.666,-.158],new Matrix4().makeRotationY(.43))
    center(geometry)
  }
  const {uv,normal}=geometry.attributes
  const color=new Float32BufferAttribute(new Float32Array(uv.count*3).fill(1),3)
  for(let i=0;i<uv.count;i++){
    const u=uv.getX(i),v=1-uv.getY(i)
    const key=.74+.69*Math.max(0,normal.getY(i)-.41*normal.getX(i))
    if(id==='apron_ghoul'){
      if(v>.6&&u<.4)color.setXYZ(i,1.32*key,1.29*key,1.22*key)
      else if(v>.6)color.setXYZ(i,1.34*key,1.31*key,1.21*key)
      else if(v<.14&&u<.845)color.setXYZ(i,2.45,2.37,2.05)
      else if(v>.34&&u>.25&&u<.657||v>.14&&v<.34&&u>.721)color.setXYZ(i,1.14*key,1.12*key,1.07*key)
      else color.setXYZ(i,1.52*key,1.41*key,1.59*key)
    }else if(id==='palm_sentinel'){
      if(v>.72&&u<.49||v>.46&&v<.72&&u>.84)color.setXYZ(i,1.17,1.13,1.05)
      else color.setXYZ(i,2.19*key,2.26*key,2.33*key)
    }else if(id==='grin_wraith'){
      if(i>=1085&&i<1321)color.setXYZ(i,2.43*key,2.73*key,1.92*key)
      else if(i>=1321&&i<1441)color.setXYZ(i,2.86*key,2.65*key,3.01*key)
      else if(u<.5&&v>.62)color.setXYZ(i,1.27,1.38,1.61)
      else if(u>.5&&v<.5)color.setXYZ(i,3.4*key,2.95*key,4.17*key)
      else if(u>.5)color.setXYZ(i,1.69*key,1.73*key,2.1*key)
      else color.setXYZ(i,1.24*key,1.34*key,1.35*key)
    }else if(id==='ring_matron'){
      if(v>.713&&u<.26||v>.565&&u>.72&&u<.86)color.setXYZ(i,1.37*key,1.48*key,1.55*key)
      else if(v>.713||v>.436&&u>.51&&u<.72)color.setXYZ(i,2.61*key,1.93*key,3.18*key)
      else if(v>.43&&u<.516)color.setXYZ(i,1.49*key,1.7*key,1.78*key)
      else color.setXYZ(i,2.04*key,2.1*key,2.26*key)
    }else if(id==='redline_lurker'){
      if(v<.475&&v>.355&&u<.43)color.setXYZ(i,1.2,1.4,1.4)
      else color.setXYZ(i,2.92,3.76,4.24)
    }else if(id==='viper_diva'){
      if(v>.62&&u>.81||v<.159||v<.36&&u>.89)color.setXYZ(i,3.02*key,2.89*key,2.11*key)
      else if(v>.62&&u<.566||v>.362&&v<.62&&u<.17)color.setXYZ(i,1.75*key,2.08*key,1.81*key)
      else if(v>.362&&v<.62&&u<.739)color.setXYZ(i,1.1,1.26,1.14)
      else color.setXYZ(i,1.77*key,1.88*key,2.36*key)
    }else if(id==='jelly_gardener'){
      if(v>.5&&u<.565)color.setXYZ(i,2.02*key,2.97*key,4.53*key)
      else if(v<.5&&u<.623||v>.5&&v<.68&&u>.794)color.setXYZ(i,3.89*key,3.99*key,4.97*key)
      else color.setXYZ(i,1.65*key,1.58*key,1.5*key)
    }else if(id==='wickerwight'){
      color.setXYZ(i,1.76*key,1.86*key,1.99*key)
    }else if(id==='jelly_diva'){
      if(v>.526&&v<.74&&u<.866)color.setXYZ(i,4.69*key,4.37*key,5.78*key)
      else if(v>.74&&u>.74)color.setXYZ(i,2.35*key,2.11*key,2.97*key)
      else color.setXYZ(i,1.54*key,1.72*key,2.02*key)
    }
  }
  geometry.setAttribute('color',color)
  material.vertexColors=true
  const metal={apron_ghoul:.63,palm_sentinel:.50,ring_matron:.36,viper_diva:.38,wickerwight:.59,grin_wraith:.45,jelly_diva:.56,jelly_gardener:.61}
  if(metal[id])material.metalness=metal[id]
}
