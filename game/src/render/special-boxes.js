// The few boxes drawn on their own: see-through ones (windows) and ceiling-layer ones.

import { BoxGeometry, Group, Mesh, MeshLambertMaterial } from 'three';
import { grayColor } from './gray.js';
import { LAYER_CEILING, LAYER_WORLD } from './layers.js';

export function createSpecialBoxes(specials) {
  const group = new Group();
  group.name = 'Special boxes';
  for (const { name, from, to, gray, alpha, ceiling } of specials) {
    const material = new MeshLambertMaterial({ color: grayColor(gray) });
    if (alpha < 1) Object.assign(material, { transparent: true, opacity: alpha, depthWrite: false });
    const mesh = new Mesh(new BoxGeometry(Math.abs(to[0] - from[0]), Math.abs(to[1] - from[1]), Math.abs(to[2] - from[2])), material);
    mesh.name = name;
    mesh.position.set((from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2);
    mesh.layers.set(ceiling ? LAYER_CEILING : LAYER_WORLD);
    if (alpha < 1) mesh.renderOrder = 1;
    mesh.matrixAutoUpdate = false;
    mesh.updateMatrix();
    group.add(mesh);
  }
  return group;
}
