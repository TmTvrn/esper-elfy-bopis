import {Matrix3,Matrix4,Vector3} from 'three'

// Operate on complete texture shells before sharing a mesh between views.
// A normal matrix keeps the relief lit when a shell changes proportion.
export function pose(g,first,end,m){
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

// A turn can shift the center of a pose, especially with a long tail.
// Refit the true bounds to a unit span on the same mounting surface.
export function point(g,yaw){
  g.rotateY(yaw)
  g.computeBoundingBox()
  const center=g.boundingBox.getCenter(new Vector3())
  const scale=1/Math.max(...g.boundingBox.getSize(new Vector3()).toArray())
  g.translate(-center.x,-g.boundingBox.min.y,-center.z)
  g.scale(scale,scale,scale)
  g.computeBoundingSphere()
}

// Rotate a whole limb, lid or mask about its own hinge.
export function pivot(x,y,z,m){
  return new Matrix4().makeTranslation(x,y,z).multiply(m)
    .multiply(new Matrix4().makeTranslation(-x,-y,-z))
}
