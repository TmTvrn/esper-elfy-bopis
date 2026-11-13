// Builds the cube-only gray box from data/graybox_layout.json.
// Everything is grayscale: each kind of thing gets its own value.
// Structure, shelving, cars and products are batched into a few InstancedMeshes.
// Units are meters. x runs west to east, z runs from the front of the store (0) to the back.

import {
  AmbientLight, Box3, BoxGeometry, Color, DirectionalLight, Euler, Group, InstancedMesh,
  Matrix4, Mesh, MeshStandardMaterial, Quaternion, SRGBColorSpace, Vector3,
} from 'three';
import { makeRng } from './rng.js';

// Render layers: 0 world, 1 player body (overview camera only), 2 ceiling (first-person only).
export const LAYER_WORLD = 0;
export const LAYER_PLAYER = 1;
export const LAYER_CEILING = 2;

const CAR_VALUES = [0.32, 0.42, 0.52, 0.62, 0.72, 0.82];

const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z);
const arr = (a) => V(a[0], a[1], a[2]);
const add = (...vs) => vs.reduce((acc, v) => acc.add(v), V());
const mul = (v, s) => v.clone().multiplyScalar(s);
const vmul = (a, b) => V(a.x * b.x, a.y * b.y, a.z * b.z);
const vabs = (v) => V(Math.abs(v.x), Math.abs(v.y), Math.abs(v.z));
const UP = V(0, 1, 0);
const clamp = (x, a, b) => Math.min(Math.max(x, a), b);

export function setGray(color, value) {
  return color.setRGB(value, value, value, SRGBColorSpace);
}

export function buildStore(layout) {
  const root = new Group();
  root.name = 'Store';
  const rng = makeRng(layout.seed);
  const s = layout.shelving;
  const materials = new Map();
  const parts = new Map(); // value -> Matrix4[]: static pieces, one InstancedMesh per value
  const productMatrices = [];
  const productValues = [];
  const pegBays = []; // centers of peg hook bays, for the screenshot tour
  const colliders = []; // Box3 list the player walks into

  const unitBox = new BoxGeometry(1, 1, 1);
  const tmpQ = new Quaternion();

  function gray(value, alpha = 1) {
    const key = `${value.toFixed(3)}_${alpha.toFixed(2)}`;
    if (materials.has(key)) return materials.get(key);
    const m = new MeshStandardMaterial({ roughness: 1, metalness: 0 });
    setGray(m.color, value);
    if (alpha < 1) {
      m.transparent = true;
      m.opacity = alpha;
      m.depthWrite = false;
    }
    materials.set(key, m);
    return m;
  }

  function matrix(center, size) {
    return new Matrix4().compose(center, tmpQ.identity(), size);
  }

  // ------------------------------------------------------------ basics

  function addEnvironment(env) {
    setGray(root.userData.background = new Color(), env.background);
    // three.js light units are pi times smaller than the gray box's old values, so scale up.
    root.add(new AmbientLight(0xffffff, env.ambient * Math.PI));
    const sun = new DirectionalLight(0xffffff, env.sun * Math.PI);
    sun.name = 'Sun';
    const dir = V(0, 0, -1).applyEuler(new Euler((-55 * Math.PI) / 180, (30 * Math.PI) / 180, 0, 'YXZ'));
    sun.position.copy(mul(dir, -100));
    root.add(sun);
  }

  /** A named, individually editable box (walls, floors, counters). */
  function addBox(name, from, to, value, collide = true, layer = 1, alpha = 1) {
    const size = vabs(to.clone().sub(from));
    const mesh = new Mesh(new BoxGeometry(size.x, size.y, size.z), gray(value, alpha));
    mesh.name = name;
    mesh.position.copy(from.clone().add(to).multiplyScalar(0.5));
    mesh.layers.set(layer - 1);
    if (alpha < 1) mesh.renderOrder = 1;
    root.add(mesh);
    if (collide) solid(from, to);
  }

  /** Collision for a box between two corners. */
  function solid(from, to) {
    colliders.push(new Box3(
      V(Math.min(from.x, to.x), Math.min(from.y, to.y), Math.min(from.z, to.z)),
      V(Math.max(from.x, to.x), Math.max(from.y, to.y), Math.max(from.z, to.z)),
    ));
  }

  /** A batched static piece. */
  function part(from, to, value) {
    const key = value.toFixed(3);
    if (!parts.has(key)) parts.set(key, { value, list: [] });
    parts.get(key).list.push(matrix(from.clone().add(to).multiplyScalar(0.5), vabs(to.clone().sub(from))));
  }

  function product(center, size, value) {
    productMatrices.push(matrix(center, size));
    productValues.push(clamp(value, 0, 1));
  }

  function flush() {
    for (const { value, list } of parts.values()) {
      const mesh = new InstancedMesh(unitBox, gray(value), list.length);
      list.forEach((m, i) => mesh.setMatrixAt(i, m));
      mesh.name = `Pieces ${value.toFixed(2)}`;
      mesh.computeBoundingSphere();
      root.add(mesh);
    }
    const mat = new MeshStandardMaterial({ roughness: 1, metalness: 0 });
    const mesh = new InstancedMesh(unitBox, mat, productMatrices.length);
    const c = new Color();
    productMatrices.forEach((m, i) => {
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, setGray(c, productValues[i]));
    });
    mesh.name = 'Products';
    mesh.computeBoundingSphere();
    root.add(mesh);
  }

  // ------------------------------------------------------------ stocking

  /**
   * Fill one shelf run with product facings. Each facing is a product repeated
   * from the front edge back as far as its depth allows, so small products go
   * many deep. `origin` is the front corner at shelf height, `along` runs the
   * length of the shelf, `back` points from the front edge into the shelf.
   */
  function stock(origin, along, back, run, depth, maxH, value, sizeRange = [0.12, 0.5]) {
    let at = 0.02;
    while (at < run - 0.12) {
      const w = rng.range(sizeRange[0], sizeRange[1]);
      if (at + w > run - 0.02) break;
      const d = rng.range(0.08, Math.min(0.45, depth));
      const h = rng.range(0.1, maxH);
      const fits = Math.floor(depth / d);
      const count = rng.next() < 0.7 ? fits : rng.int(Math.max(1, fits - 3), fits);
      const v = value + rng.range(-0.06, 0.06);
      const size = add(mul(vabs(along), w - 0.02), mul(vabs(back), d - 0.01), mul(UP, h));
      for (let k = 0; k < count; k++) {
        const c = add(origin, mul(along, at + w * 0.5), mul(back, d * (k + 0.5)), mul(UP, h * 0.5));
        product(c, size, v);
      }
      at += w;
    }
  }

  /** Blister cards hanging on a row of peg hooks, several deep per hook. */
  function hang(origin, along, out, run, hookLen, value) {
    let at = 0.12;
    while (at < run - 0.1) {
      const w = rng.range(0.1, 0.18);
      const h = rng.range(0.14, 0.28);
      const t = rng.range(0.025, 0.05);
      const hook = add(origin, mul(along, at));
      part(
        add(hook, mul(along, -0.005), V(0, -0.005, 0)),
        add(hook, mul(out, hookLen), mul(along, 0.005), V(0, 0.005, 0)),
        s.shelf_value,
      );
      const count = rng.int(Math.floor((hookLen / t) * 0.5), Math.floor(hookLen / t));
      const v = value + rng.range(-0.06, 0.06);
      const size = add(mul(vabs(along), w), mul(vabs(out), t - 0.005), mul(UP, h));
      for (let k = 0; k < count; k++) {
        product(add(hook, mul(out, 0.03 + t * (k + 0.5)), mul(UP, -0.03 - h * 0.5)), size, v);
      }
      at += Math.max(w + 0.06, 0.2);
    }
  }

  // ------------------------------------------------------------ shelving

  /**
   * A block of gondolas (double-sided shelving runs) running front to back.
   * Each gondola is split into bays; some bays are peg hooks instead of shelves.
   */
  function addAisleBlock(block) {
    for (let i = 0; i < block.gondolas; i++) {
      const x0 = block.x + i * (s.depth + s.aisle);
      gondola(x0, block.z, block.bays ?? s.bays, s.height, s.levels, block.product_value, block.peg_fraction ?? s.peg_fraction, true);
    }
  }

  function gondola(x0, z0, bays, height, levels, value, pegFraction, topStock) {
    const depth = s.depth;
    const bay = s.bay;
    const sd = s.shelf_depth;
    const x1 = x0 + depth;
    const z1 = z0 + bays * bay;
    const mid = x0 + depth * 0.5;
    part(V(x0, 0, z0), V(x1, 0.12, z1), s.shelf_value);
    part(V(mid - 0.04, 0, z0), V(mid + 0.04, height, z1), s.gondola_value);
    for (let b = 0; b < bays; b++) {
      const zb = z0 + b * bay;
      part(V(x0, 0, zb), V(x1, height, zb + 0.03), s.gondola_value); // upright between bays
      const peg = rng.next() < pegFraction;
      if (peg) pegBays.push(V(x0 - 1.0, 1.4, zb + bay * 0.5));
      for (const side of [-1, 1]) {
        const front = side === -1 ? x0 : x1;
        const back = V(side * -1.0, 0, 0); // from the aisle into the shelf
        const shelfLevels = peg ? [levels[0]] : levels;
        for (const y of shelfLevels) {
          const xa = side === -1 ? front : front - sd;
          part(V(xa, y - 0.03, zb + 0.03), V(xa + sd, y, zb + bay), s.shelf_value);
          stock(V(front, y, zb + 0.03), V(0, 0, 1), back, bay - 0.03, sd, 0.34, value);
        }
        if (peg) {
          for (const hy of s.peg_rows) {
            hang(V(mid + side * 0.04, hy, zb + 0.03), V(0, 0, 1), V(side, 0, 0), bay - 0.03, sd - 0.06, value + 0.08);
          }
        }
      }
    }
    part(V(x0, height, z0), V(x1, height + 0.03, z1), s.shelf_value);
    if (topStock) stock(V(x0, height + 0.03, z0), V(0, 0, 1), V(1, 0, 0), z1 - z0, depth, 0.42, value - 0.1, [0.3, 0.6]);
    endCap(x0, x1, z0, -1, value);
    endCap(x0, x1, z1, 1, value);
    solid(V(x0, 0, z0 - s.endcap_depth), V(x1, height + 0.45, z1 + s.endcap_depth));
  }

  /**
   * End cap on the end of a gondola: back panel, shelves facing out, products
   * stocked inward, and a header sign on top. `dir` is -1 for the front end.
   */
  function endCap(x0, x1, zEnd, dir, value) {
    const ed = s.endcap_depth;
    const eh = s.endcap_height;
    const face = zEnd + dir * ed;
    const zlo = Math.min(zEnd, face);
    const zhi = Math.max(zEnd, face);
    part(V(x0, 0, zlo), V(x1, 0.12, zhi), s.endcap_value);
    part(V(x0, 0, zEnd - 0.02), V(x1, eh, zEnd + 0.02), s.endcap_value);
    part(V(x0, 0, zlo), V(x0 + 0.04, eh, zhi), s.endcap_value);
    part(V(x1 - 0.04, 0, zlo), V(x1, eh, zhi), s.endcap_value);
    for (const y of s.endcap_levels) {
      part(V(x0, y - 0.03, zlo), V(x1, y, zhi), s.endcap_value);
      stock(V(x0 + 0.04, y, face), V(1, 0, 0), V(0, 0, -dir), x1 - x0 - 0.08, ed - 0.04, 0.34, value + 0.06);
    }
    part(V(x0, eh, zEnd - 0.03), V(x1, eh + 0.45, zEnd + 0.03), s.header_value);
  }

  // ------------------------------------------------------------ islands

  function addIsland(d) {
    const [ax, az] = d.from;
    const [bx, bz] = d.to;
    const value = d.product_value ?? 0.8;
    const lo = V(Math.min(ax, bx), 0, Math.min(az, bz));
    const hi = V(Math.max(ax, bx), 0, Math.max(az, bz));
    switch (d.type) {
      case 'table': { // display table with products several deep, a second tier in the middle
        part(lo, V(hi.x, 0.78, hi.z), s.endcap_value);
        stock(V(lo.x, 0.78, lo.z), V(1, 0, 0), V(0, 0, 1), hi.x - lo.x, hi.z - lo.z, 0.3, value);
        const inset = V(0.35, 0, 0.35);
        part(add(lo, inset, V(0, 0.78, 0)), V(hi.x, 1.15, hi.z).sub(inset), s.endcap_value);
        stock(add(lo, inset, V(0, 1.15, 0)), V(1, 0, 0), V(0, 0, 1), hi.x - lo.x - 0.7, hi.z - lo.z - 0.7, 0.3, value + 0.05);
        solid(lo, V(hi.x, 1.15, hi.z));
        break;
      }
      case 'pallet': { // a pallet stacked with identical cases
        part(lo, V(hi.x, 0.15, hi.z), 0.4);
        const box = V(0.4, 0.3, 0.3);
        const layers = rng.int(3, 5);
        for (let ly = 0; ly < layers; ly++) {
          for (let x = lo.x + 0.02; x + box.x <= hi.x; x += box.x) {
            for (let z = lo.z + 0.02; z + box.z <= hi.z; z += box.z) {
              product(V(x + box.x * 0.5, 0.15 + box.y * (ly + 0.5), z + box.z * 0.5), box.clone().subScalar(0.01), value);
            }
          }
        }
        solid(lo, V(hi.x, 0.15 + box.y * layers, hi.z));
        break;
      }
      case 'bin': { // dump bin heaped with loose items
        part(lo, V(hi.x, 0.7, hi.z), s.endcap_value);
        const n = Math.floor((hi.x - lo.x) * (hi.z - lo.z) * 90);
        for (let i = 0; i < n; i++) {
          const sz = V(1, 1, 1).multiplyScalar(rng.range(0.08, 0.16));
          product(
            V(rng.range(lo.x + 0.08, hi.x - 0.08), 0.7 + rng.range(0, 0.18), rng.range(lo.z + 0.08, hi.z - 0.08)),
            sz,
            value + rng.range(-0.1, 0.1),
          );
        }
        solid(lo, V(hi.x, 0.85, hi.z));
        break;
      }
      case 'tower': { // stepped display, products on every step
        const steps = 3;
        for (let st = 0; st < steps; st++) {
          const inset = V(0.25, 0, 0.25).multiplyScalar(st);
          const top = 0.45 * (st + 1);
          part(lo.clone().add(inset), V(hi.x, top, hi.z).sub(inset), s.endcap_value);
          stock(
            add(lo, inset, V(0, top, 0)), V(1, 0, 0), V(0, 0, 1),
            hi.x - lo.x - inset.x * 2,
            st < steps - 1 ? 0.25 : hi.z - lo.z - inset.z * 2,
            0.35, value + 0.04 * st,
          );
        }
        solid(lo, V(hi.x, 0.45 * steps, hi.z));
        break;
      }
      case 'gondola': { // short freestanding island shelving with end caps
        const bays = Math.round((hi.z - lo.z) / s.bay);
        gondola(lo.x, lo.z, bays, d.height ?? 1.4, d.levels ?? [0.15, 0.55, 0.95], value, d.peg_fraction ?? 0.3, false);
        break;
      }
      default:
        console.warn(`Unknown island type: ${d.type}`);
    }
  }

  // ------------------------------------------------------------ parking

  /**
   * A row of parking stalls with lines, partly filled with cars. Stalls line up
   * along `along` ("x" or "z") from `origin`; each runs `depth_dir` (+1 or -1)
   * along the other axis.
   */
  function addParkingRow(d) {
    const w = d.stall_width ?? 2.7;
    const depth = d.stall_depth ?? 5.5;
    const alongX = d.along === 'x';
    const u = alongX ? V(1, 0, 0) : V(0, 0, 1);
    const v = alongX ? V(0, 0, d.depth_dir) : V(d.depth_dir, 0, 0);
    const o = V(d.origin[0], 0, d.origin[1]);
    const count = d.count;
    for (let i = 0; i <= count; i++) {
      const p = add(o, mul(u, i * w));
      const a = add(p, mul(u, -0.06), V(0, 0.005, 0));
      const b = add(p, mul(u, 0.06), mul(v, depth), V(0, 0.012, 0));
      part(V(Math.min(a.x, b.x), a.y, Math.min(a.z, b.z)), V(Math.max(a.x, b.x), b.y, Math.max(a.z, b.z)), 0.9);
    }
    for (let i = 0; i < count; i++) {
      if (rng.next() < (d.fill ?? 0.6)) {
        const c = add(o, mul(u, w * (i + 0.5)), mul(v, depth * 0.5 + rng.range(-0.3, 0.3)));
        car(c, !alongX);
      }
    }
  }

  function car(c, longX) {
    const value = CAR_VALUES[rng.int(0, CAR_VALUES.length - 1)];
    const length = rng.range(4.2, 4.9);
    const width = 1.8;
    const body = longX ? V(length, 0.75, width) : V(width, 0.75, length);
    const cab = longX ? V(length * 0.5, 0.55, width - 0.15) : V(width - 0.15, 0.55, length * 0.5);
    const back = longX ? V(rng.range(-0.3, 0.3), 0, 0) : V(0, 0, rng.range(-0.3, 0.3));
    const halfXZ = V(0.5, 0, 0.5);
    const top = V(0.5, 1, 0.5);
    const bodyBase = add(c, V(0, 0.3, 0));
    part(bodyBase.clone().sub(vmul(body, halfXZ)), bodyBase.clone().add(vmul(body, top)), value);
    const cabBase = add(c, back, V(0, 1.05, 0));
    part(cabBase.clone().sub(vmul(cab, halfXZ)), cabBase.clone().add(vmul(cab, top)), value - 0.08);
    const half = longX ? V(length * 0.33, 0, width * 0.5) : V(width * 0.5, 0, length * 0.33);
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const wc = add(c, V(half.x * sx, 0.3, half.z * sz));
        part(wc.clone().subScalar(0.3), wc.clone().addScalar(0.3), 0.08);
      }
    }
    solid(c.clone().sub(vmul(body, halfXZ)), add(c, V(0, 1.6, 0), vmul(body, halfXZ)));
  }

  // ------------------------------------------------------------ build

  addEnvironment(layout.environment);
  for (const b of layout.boxes) {
    addBox(b.name, arr(b.from), arr(b.to), b.value, b.collide ?? true, b.layer ?? 1, b.alpha ?? 1);
  }
  for (const block of layout.aisle_blocks) addAisleBlock(block);
  for (const island of layout.islands ?? []) addIsland(island);
  for (const lot of layout.parking ?? []) addParkingRow(lot);
  flush();

  const stats = {
    boxes: layout.boxes.length,
    products: productMatrices.length,
    pegBays: pegBays.length,
    colliders: colliders.length,
  };
  return { root, colliders, pegBays, stats, background: root.userData.background };
}
