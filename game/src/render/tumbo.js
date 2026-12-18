// Tumbo, the drive-up customer: a cream gumdrop being afloat in a rolling water dome, who pops a
// canary periscope with a split lens up through the glass. Teal/turquoise water, watermelon trim.
// Procedural, shared geometries, 25 meshes, no external assets.
//
// createTumbo() -> { object, pose }. `object` stands on local y = 0 and faces local +Z; the caller
// owns position and yaw. Bounds: 1.14 m wide, 0.91 m deep, 1.15 m tall with the periscope up.
// pose(secondsSinceArrival) raises the periscope, blinks, bobs and rolls the water. Children only.

import { BoxGeometry, CylinderGeometry, Group, Mesh, MeshLambertMaterial, SphereGeometry, TorusGeometry, Vector3 } from 'three';

const mat = (color, extra) => new MeshLambertMaterial({ color, ...extra });
let shared = null;
function kit() {
  if (shared) return shared;
  shared = {
    M: {
      cream: mat(0xfff4e0), canary: mat(0xffd21f), teal: mat(0x0f9e95), turq: mat(0x45e6d4),
      melon: mat(0xff4d6d), ink: mat(0x1b1f3b), white: mat(0xffffff), lens: mat(0x0b6f86),
      glass: mat(0xb8fff6, { transparent: true, opacity: 0.2, depthWrite: false }),
    },
    G: {
      ball: new SphereGeometry(1, 20, 14), dome: new SphereGeometry(0.5, 28, 10, 0, Math.PI * 2, 0, Math.PI / 2),
      cyl: new CylinderGeometry(1, 1, 1, 18), box: new BoxGeometry(1, 1, 1),
      rim: new TorusGeometry(0.5, 0.05, 8, 40), arch: new TorusGeometry(0.47, 0.022, 6, 28, Math.PI),
      smile: new TorusGeometry(0.05, 0.013, 6, 12, Math.PI),
    },
  };
  return shared;
}
const node = (parent, y = 0) => { const n = new Group(); n.position.y = y; parent.add(n); return n; };

const HEAD_DOWN = 0.6, HEAD_UP = 1.03; // periscope head center, tucked vs raised
const onBody = (a, y) => { // a point on the gumdrop's surface at azimuth a (radians off +Z), height y
  const k = Math.sqrt(Math.max(0, 1 - (y / 0.27) ** 2));
  const r = k / Math.hypot(Math.sin(a) / 0.31, Math.cos(a) / 0.25);
  return new Vector3(Math.sin(a) * r, y, Math.cos(a) * r);
};
const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

export function createTumbo() {
  const { G, M } = kit();
  const part = (parent, g, m, [x, y, z] = [0, 0, 0], [sx, sy, sz] = [1, 1, 1], [rx, ry, rz] = [0, 0, 0]) => {
    const mesh = new Mesh(G[g], M[m]);
    mesh.position.set(x, y, z); mesh.scale.set(sx, sy, sz); mesh.rotation.set(rx, ry, rz);
    parent.add(mesh); return mesh;
  };
  const object = new Group();
  object.name = 'tumbo';

  // Base: teal plinth, watermelon rim, turquoise water pool. The dome is squashed to 0.83 in depth.
  const base = node(object); base.scale.set(1.04, 1, 0.83);
  part(base, 'cyl', 'teal', [0, 0.05, 0], [0.5, 0.1, 0.5]);
  part(base, 'rim', 'melon', [0, 0.1, 0], [1, 1, 1], [Math.PI / 2, 0, 0]);
  part(base, 'cyl', 'turq', [0, 0.115, 0], [0.45, 0.03, 0.45]);
  const dome = node(base, 0.1); dome.scale.y = 1.1;
  part(dome, 'dome', 'glass');
  const waves = node(dome); // two turquoise arches that roll around the glass
  for (let i = 0; i < 2; i++) part(waves, 'arch', 'turq', [0, 0, 0], [1, 1, 1], [0, (i * Math.PI) / 2, 0]);

  // The being: a cream gumdrop with wrap-around eyes, so the face reads from the front and sides.
  const inner = node(object, 0.36);
  part(inner, 'ball', 'cream', [0, 0, 0], [0.31, 0.27, 0.25]);
  part(inner, 'ball', 'melon', [0, -0.2, 0], [0.24, 0.07, 0.19]); // watermelon skirt
  const lids = [];
  for (const s of [-1, 1]) {
    const a = s * 0.6; // eye azimuth off +Z: wide-set so one eye reads side-on
    const eye = node(inner);
    eye.position.copy(onBody(a, 0.05)); eye.rotation.y = a;
    part(eye, 'ball', 'white', [0, 0, 0], [0.095, 0.105, 0.04]);
    part(eye, 'ball', 'ink', [0, -0.01, 0.03], [0.056, 0.068, 0.025]);
    part(eye, 'ball', 'white', [0.02, 0.025, 0.052], [0.018, 0.018, 0.01]); // glint
    part(inner, 'ball', 'melon', onBody(s * 1.0, -0.07).toArray(), [0.05, 0.03, 0.02], [0, s * 1.0, 0]); // cheek
    lids.push(eye);
  }
  part(inner, 'smile', 'ink', onBody(0, -0.07).toArray(), [1, 1, 1], [0, 0, Math.PI]);
  part(inner, 'rim', 'teal', [0, 0.25, 0], [0.16, 0.16, 0.5], [Math.PI / 2, 0, 0]); // periscope collar

  // Periscope: canary tube and head, two lens halves split by a watermelon bar.
  const scope = node(inner, HEAD_DOWN - 0.36);
  part(scope, 'cyl', 'canary', [0, -0.25, 0], [0.045, 0.5, 0.045]);
  part(scope, 'box', 'canary', [0, 0, 0.03], [0.2, 0.16, 0.16]);
  part(scope, 'cyl', 'canary', [0, 0, 0.11], [0.075, 0.03, 0.075], [Math.PI / 2, 0, 0]);
  for (const s of [-1, 1]) part(scope, 'cyl', 'lens', [s * 0.032, 0, 0.13], [0.028, 0.02, 0.06], [Math.PI / 2, 0, 0]);
  part(scope, 'box', 'melon', [0, 0, 0.13], [0.012, 0.13, 0.03]);
  part(scope, 'box', 'teal', [0, 0.09, 0.03], [0.22, 0.02, 0.18]); // brim

  function pose(t = 0) {
    const settle = t > 1.2 ? Math.abs(Math.sin((t - 1.2) * 7)) * Math.max(0, 1 - (t - 1.2) / 1.5) : 0;
    const up = smooth((t - 0.3) / 0.9) - 0.08 * settle; // pops up, then dips a few times and settles
    const bob = Math.sin(t * 1.7) * 0.012;
    inner.position.y = 0.36 + bob;
    inner.rotation.z = Math.sin(t * 1.1) * 0.03;
    scope.position.y = HEAD_DOWN - 0.36 + up * (HEAD_UP - HEAD_DOWN);
    scope.rotation.y = t > 2 ? Math.sin((t - 2) * 0.6) * 0.5 : 0; // looks around, front to sides
    const b = (t + 0.4) % 3.3; // blink
    const lid = b < 0.14 ? 0.12 + 0.88 * Math.abs(b - 0.07) / 0.07 : 1;
    for (const e of lids) e.scale.y = lid;
    waves.rotation.y = t * 0.45;
    waves.position.y = Math.sin(t * 2.3) * 0.008;
  }
  pose(0);
  return { object, pose };
}
