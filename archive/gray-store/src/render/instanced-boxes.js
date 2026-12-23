// Draws a BoxBatch with instancing: one shared cube, drawn once per box with its own size,
// position and gray. Boxes are grouped into floor chunks so chunks out of view are skipped whole.

import { Box3, BoxGeometry, Group, InstancedBufferAttribute, InstancedMesh, Sphere, StaticDrawUsage, Vector3 } from 'three';
import { BOX_STRIDE } from '../world/box-batch.js';
import { grayToLinear } from './gray.js';

const UNIT_CUBE = new BoxGeometry(1, 1, 1);

/** Returns a Group of InstancedMeshes, one per chunk of `chunkSize` meters. */
export function createInstancedBoxes(batch, material, { name, chunkSize = 20 }) {
  const group = new Group();
  group.name = name;
  for (const [key, indices] of chunkIndices(batch, chunkSize)) {
    const mesh = chunkMesh(batch, indices, material);
    mesh.name = `${name} ${key}`;
    group.add(mesh);
  }
  return group;
}

/** Sort box indices into chunks by where their center is. Very large boxes share one chunk. */
function chunkIndices(batch, chunkSize) {
  const chunks = new Map();
  const d = batch.data;
  for (let i = 0; i < batch.count; i++) {
    const o = i * BOX_STRIDE;
    const large = d[o + 3] > chunkSize || d[o + 5] > chunkSize;
    const key = large ? 'large' : `${Math.floor(d[o] / chunkSize)},${Math.floor(d[o + 2] / chunkSize)}`;
    if (!chunks.has(key)) chunks.set(key, []);
    chunks.get(key).push(i);
  }
  return chunks;
}

function chunkMesh(batch, indices, material) {
  const d = batch.data;
  const mesh = new InstancedMesh(UNIT_CUBE, material, indices.length);
  const matrices = mesh.instanceMatrix.array;
  const colors = new Float32Array(indices.length * 3);
  const bounds = new Box3();
  const corner = new Vector3();

  indices.forEach((index, n) => {
    const o = index * BOX_STRIDE;
    const m = n * 16;
    // Boxes never rotate, so each matrix is just a scale on the diagonal plus a position.
    matrices[m] = d[o + 3];
    matrices[m + 5] = d[o + 4];
    matrices[m + 10] = d[o + 5];
    matrices[m + 12] = d[o];
    matrices[m + 13] = d[o + 1];
    matrices[m + 14] = d[o + 2];
    matrices[m + 15] = 1;
    colors.fill(grayToLinear(d[o + 6]), n * 3, n * 3 + 3);
    bounds.expandByPoint(corner.set(d[o] - d[o + 3] / 2, d[o + 1] - d[o + 4] / 2, d[o + 2] - d[o + 5] / 2));
    bounds.expandByPoint(corner.set(d[o] + d[o + 3] / 2, d[o + 1] + d[o + 4] / 2, d[o + 2] + d[o + 5] / 2));
  });

  mesh.instanceMatrix.setUsage(StaticDrawUsage);
  mesh.instanceColor = new InstancedBufferAttribute(colors, 3);
  mesh.instanceColor.setUsage(StaticDrawUsage);
  mesh.boundingBox = bounds;
  mesh.boundingSphere = bounds.getBoundingSphere(new Sphere());
  mesh.matrixAutoUpdate = false; // the world never moves
  return mesh;
}
