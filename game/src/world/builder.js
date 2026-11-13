// Collects every box in the world, then turns them into a few draw calls.
// Fixtures and products are two InstancedMeshes with a gray value per instance.
// See-through or ceiling-layer boxes stay separate meshes. Solids are what the player bumps into.

import {
  Box3, BoxGeometry, Color, Group, InstancedMesh, Matrix4, Mesh, MeshStandardMaterial,
  Quaternion, SRGBColorSpace, Vector3,
} from 'three';
import { makeRng } from '../core/rng.js';
import { LAYER_CEILING, LAYER_WORLD } from './layers.js';

const MIN_SIZE = 0.002;

export function setGray(color, value) {
  return color.setRGB(value, value, value, SRGBColorSpace);
}

export class WorldBuilder {
  constructor({ palette, seed }) {
    this.palette = palette;
    this.rng = makeRng(seed);
    this.root = new Group();
    this.root.name = 'World';
    this.fixtures = []; // 7 numbers per box: center xyz, size xyz, gray value
    this.products = [];
    this.colliders = [];
    this.zones = []; // named floor rectangles, for "where am I"
    this.label = ''; // which area is being built, stamped on solids for the layout check
  }

  /** A gray value: a number, or a name from the layout's palette. */
  gray(value) {
    if (typeof value === 'number') return value;
    if (!(value in this.palette)) throw new Error(`Unknown gray value "${value}"`);
    return this.palette[value];
  }

  /** A batched box between two corners. */
  box(x0, y0, z0, x1, y1, z1, value) {
    pushBox(this.fixtures, x0, y0, z0, x1, y1, z1, this.gray(value));
  }

  /** A batched product box between two corners. */
  product(x0, y0, z0, x1, y1, z1, value) {
    pushBox(this.products, x0, y0, z0, x1, y1, z1, this.gray(value));
  }

  /** Something the player can't walk through. */
  solid(x0, y0, z0, x1, y1, z1) {
    const box = new Box3(
      new Vector3(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)),
      new Vector3(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)),
    );
    box.label = this.label;
    this.colliders.push(box);
  }

  /** A separate mesh, for boxes that are see-through or only on the ceiling layer. */
  mesh(name, x0, y0, z0, x1, y1, z1, value, { alpha = 1, ceiling = false } = {}) {
    const material = new MeshStandardMaterial({ roughness: 1, metalness: 0 });
    setGray(material.color, this.gray(value));
    if (alpha < 1) Object.assign(material, { transparent: true, opacity: alpha, depthWrite: false });
    const mesh = new Mesh(new BoxGeometry(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)), material);
    mesh.name = name;
    mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    mesh.layers.set(ceiling ? LAYER_CEILING : LAYER_WORLD);
    if (alpha < 1) mesh.renderOrder = 1;
    this.root.add(mesh);
  }

  zone(name, x0, z0, x1, z1, kind) {
    this.zones.push({ name, kind, x0: Math.min(x0, x1), z0: Math.min(z0, z1), x1: Math.max(x0, x1), z1: Math.max(z0, z1) });
  }

  finish() {
    this.root.add(instanced('Fixtures', this.fixtures), instanced('Products', this.products));
    return {
      root: this.root,
      colliders: this.colliders,
      zones: this.zones,
      stats: { fixtures: this.fixtures.length / 7, products: this.products.length / 7, solids: this.colliders.length },
    };
  }
}

function pushBox(list, x0, y0, z0, x1, y1, z1, value) {
  list.push(
    (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2,
    Math.max(Math.abs(x1 - x0), MIN_SIZE), Math.max(Math.abs(y1 - y0), MIN_SIZE), Math.max(Math.abs(z1 - z0), MIN_SIZE),
    Math.min(Math.max(value, 0), 1),
  );
}

function instanced(name, list) {
  const count = list.length / 7;
  const mesh = new InstancedMesh(new BoxGeometry(1, 1, 1), new MeshStandardMaterial({ roughness: 1, metalness: 0 }), count);
  const matrix = new Matrix4();
  const position = new Vector3();
  const scale = new Vector3();
  const rotation = new Quaternion();
  const color = new Color();
  for (let i = 0; i < count; i++) {
    const o = i * 7;
    matrix.compose(position.set(list[o], list[o + 1], list[o + 2]), rotation, scale.set(list[o + 3], list[o + 4], list[o + 5]));
    mesh.setMatrixAt(i, matrix);
    mesh.setColorAt(i, setGray(color, list[o + 6]));
  }
  mesh.name = name;
  mesh.frustumCulled = false; // one mesh spans the whole world
  return mesh;
}
