// Draws the simple shapes set pieces are made of (a blimp, a giant tire, a mammoth). Solid shapes
// of one kind share an instanced mesh; see-through ones (glass tubes and domes) are drawn on their own.

import { BoxGeometry, ConeGeometry, CylinderGeometry, Euler, Group, InstancedBufferAttribute, InstancedMesh, MathUtils, Matrix4, Mesh, MeshLambertMaterial, Quaternion, SphereGeometry, TorusGeometry, Vector3 } from 'three';
import { grayColor, grayToLinear } from './gray.js';

// Every geometry fits a 1 x 1 x 1 box, so `size` is the finished width, height and depth.
const GEOMETRY = {
  box: new BoxGeometry(1, 1, 1),
  sphere: new SphereGeometry(0.5, 12, 8),
  cylinder: new CylinderGeometry(0.5, 0.5, 1, 14),
  cone: new ConeGeometry(0.5, 1, 10),
  torus: new TorusGeometry(0.36, 0.14, 8, 18),
};

export function createShapes(shapes, material) {
  const group = new Group();
  group.name = 'Shapes';
  const byKind = new Map();
  for (const shape of shapes) {
    if (shape.alpha < 1) group.add(seeThrough(shape));
    else byKind.set(shape.kind, [...(byKind.get(shape.kind) ?? []), shape]);
  }
  for (const [kind, list] of byKind) group.add(instanced(kind, list, material));
  return group;
}

function matrixOf({ at, size, rotate }, target = new Matrix4()) {
  const turn = new Quaternion().setFromEuler(new Euler(...rotate.map(MathUtils.degToRad)));
  return target.compose(new Vector3(...at), turn, new Vector3(...size));
}

function instanced(kind, list, material) {
  const mesh = new InstancedMesh(GEOMETRY[kind], material, list.length);
  const colors = new Float32Array(list.length * 3);
  const matrix = new Matrix4();
  list.forEach((shape, i) => {
    mesh.setMatrixAt(i, matrixOf(shape, matrix));
    colors.fill(grayToLinear(shape.gray), i * 3, i * 3 + 3);
  });
  mesh.instanceColor = new InstancedBufferAttribute(colors, 3);
  mesh.name = `Shapes ${kind}`;
  mesh.computeBoundingSphere();
  mesh.matrixAutoUpdate = false;
  return mesh;
}

function seeThrough(shape) {
  const material = new MeshLambertMaterial({ color: grayColor(shape.gray), transparent: true, opacity: shape.alpha, depthWrite: false });
  const mesh = new Mesh(GEOMETRY[shape.kind], material);
  mesh.renderOrder = 1;
  mesh.matrixAutoUpdate = false;
  matrixOf(shape, mesh.matrix);
  return mesh;
}
