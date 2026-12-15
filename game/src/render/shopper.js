// A shopper for the last-unit race: a tangerine stack of pleats that squashes down, then stretches
// out to clamp the last carton between two paddles. Odd eyes sit in the folds of its cap; a split
// brass ring holds an indigo pleated sash. Procedural prototype, 24 meshes, no external assets.
//
// createShopper() -> { object, pose }. `object` stands on local y = 0 and faces local +Z; the caller
// owns its position and yaw. pose({ stride, reach, carrying, time }) only moves children.

import { BoxGeometry, CylinderGeometry, DoubleSide, Group, Mesh, MeshLambertMaterial, SphereGeometry, TorusGeometry } from 'three';

const N = 5; // pleats in the stack
const SEG = 0.12; // rest height of one pleat
const HIP = 0.3; // hip height = leg length, hip to sole
const GRASP_Y = 0.04; // carton center in the cap's frame
const GRASP_Z = 0.3;
const TARGET_Y = 1.15; // the box to grab: 0.7 m ahead, 1.15 m up
const TARGET_Z = 0.7;
const HEAD_FOLLOW = 1.2; // the cap tips back past level as the stack bends: it looks up at the box
const SQUASH = 0.72; // stack height at the bottom of the wind-up
const FIN_CLOSED = 0.43; // paddle angle that pinches a 20 cm carton
const FIN_OPEN = 0.9;

// Where the carton sits for a stack scale `s` and per-pleat bend `b` (standing, stride 0). Plain math.
function graspYZ(s, b, out) {
  let y = HIP, z = 0, a = 0;
  for (let i = 0; i < N; i++) { a += b; y += SEG * s * Math.cos(a); z += SEG * s * Math.sin(a); }
  a -= HEAD_FOLLOW * N * b;
  out[0] = y + GRASP_Y * Math.cos(a) - GRASP_Z * Math.sin(a);
  out[1] = z + GRASP_Y * Math.sin(a) + GRASP_Z * Math.cos(a);
}

// Solve once (Newton, numeric Jacobian) for the full-reach stretch and bend that land on the box.
const REACH = (() => {
  let s = 1.3, b = 0.25;
  const f = [0, 0], fs = [0, 0], fb = [0, 0], h = 1e-6;
  for (let k = 0; k < 40; k++) {
    graspYZ(s, b, f); graspYZ(s + h, b, fs); graspYZ(s, b + h, fb);
    const ry = f[0] - TARGET_Y, rz = f[1] - TARGET_Z;
    const a = (fs[0] - f[0]) / h, c = (fb[0] - f[0]) / h, d = (fs[1] - f[1]) / h, e = (fb[1] - f[1]) / h;
    const det = a * e - c * d;
    s -= (e * ry - c * rz) / det; b -= (a * rz - d * ry) / det;
  }
  return { s, b };
})();

let shared = null;
function kit() {
  if (shared) return shared;
  const lambert = (color, extra) => new MeshLambertMaterial({ color, flatShading: true, ...extra });
  const up = (geo, h) => geo.translate(0, h / 2, 0);
  shared = {
    tangerine: lambert(0xf28a2e), indigo: lambert(0x3d2a8f, { side: DoubleSide }), brass: lambert(0xc0913c),
    vermilion: lambert(0xe03a22), ivory: lambert(0xfff4dc), ink: lambert(0x1b1530),
    pleat: up(new CylinderGeometry(0.16, 0.27, SEG, 8), SEG), // a frustum; stacked, they read as bellows
    cap: up(new CylinderGeometry(0.14, 0.24, 0.28, 8), 0.28),
    crest: new CylinderGeometry(0.18, 0.18, 0.025, 6, 1, false, 0, Math.PI).rotateZ(Math.PI / 2), // fan, up from y = 0
    leg: new CylinderGeometry(0.055, 0.045, 0.22, 6),
    foot: new SphereGeometry(0.1, 8, 5),
    ball: new SphereGeometry(1, 10, 7),
    brow: new TorusGeometry(0.085, 0.022, 4, 8, Math.PI),
    ring: new TorusGeometry(0.285, 0.022, 5, 18, Math.PI * 1.72).rotateX(Math.PI / 2),
    sash: new CylinderGeometry(0.3, 0.345, 0.17, 12, 1, true, 0.6, Math.PI * 1.3),
    tail: new BoxGeometry(0.07, 0.3, 0.018).translate(0, -0.15, 0),
    fin: new BoxGeometry(0.035, 0.15, 0.26).translate(0, 0, 0.13),
    carton: new BoxGeometry(0.2, 0.16, 0.12),
    diamond: new BoxGeometry(0.075, 0.075, 0.128), // turned 45°, shows on both broad faces
  };
  return shared;
}

export function createShopper() {
  const k = kit();
  const mesh = (geo, mat, parent, x = 0, y = 0, z = 0) => {
    const m = new Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m;
  };
  const group = (parent, x = 0, y = 0, z = 0) => { const g = new Group(); g.position.set(x, y, z); parent.add(g); return g; };

  const object = new Group();
  object.name = 'Shopper';
  const pelvis = group(object, 0, HIP, 0);

  const legs = [-1, 1].map((side) => {
    const hip = group(pelvis, 0.12 * side, 0, 0);
    mesh(k.leg, k.tangerine, hip, 0, -0.13, 0);
    const foot = mesh(k.foot, k.indigo, hip, 0, -HIP + 0.045, 0.035);
    foot.scale.set(0.9, 0.45, 1.3);
    return { hip, foot };
  });

  const joints = [];
  let parent = pelvis;
  for (let i = 0; i < N; i++) {
    const j = group(parent);
    const p = mesh(k.pleat, k.tangerine, j);
    const taper = 1 - 0.045 * i;
    p.scale.set(taper, 1, taper);
    joints.push({ j, p });
    parent = j;
  }
  const head = group(parent);

  // Sash on the second pleat: the split ring, a flared pleated wrap, two loose ends at the gap.
  const belt = joints[1].j;
  const ring = mesh(k.ring, k.brass, belt, 0, 0.065, 0);
  ring.rotation.set(0.1, -0.35, 0.12);
  mesh(k.sash, k.indigo, belt, 0, -0.015, 0).rotation.set(0.1, 0, 0.12);
  const tails = [mesh(k.tail, k.indigo, belt, 0.2, 0.07, 0.2), mesh(k.tail, k.indigo, belt, 0.24, 0.075, 0.15)];
  tails[1].scale.y = 0.72;

  // Cap: odd eyes nested under a fold, a fan crest leaning back, two paddle fins at the jaw.
  mesh(k.cap, k.tangerine, head);
  const crest = mesh(k.crest, k.indigo, head, 0.05, 0.26, -0.02);
  const eye = (x, y, z, r, pr) => {
    const g = group(head, x, y, z);
    mesh(k.ball, k.ivory, g).scale.setScalar(r);
    mesh(k.ball, k.ink, g, 0, -0.1 * r, r * 0.62).scale.setScalar(pr);
    return g;
  };
  const bigEye = eye(-0.085, 0.17, 0.14, 0.072, 0.038);
  const smallEye = eye(0.095, 0.225, 0.12, 0.042, 0.022);
  const brow = mesh(k.brow, k.tangerine, head, -0.085, 0.185, 0.17);
  const fins = [-1, 1].map((side) => {
    const g = group(head, 0.2 * side, GRASP_Y, 0.1);
    mesh(k.fin, k.tangerine, g);
    return g;
  });
  const carton = mesh(k.carton, k.vermilion, head, 0, GRASP_Y, GRASP_Z);
  mesh(k.diamond, k.ivory, carton).rotation.z = Math.PI / 4;
  carton.visible = false;

  const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const lerp = (a, b, t) => a + (b - a) * t;
  const blink = (t, period) => { const p = ((t % period) + period) % period; return p < 0.14 ? 1 - 0.9 * Math.sin((p / 0.14) * Math.PI) : 1; };

  function pose({ stride = 0, reach = 0, carrying = false, time = 0 } = {}) {
    const st = Number.isFinite(stride) ? Math.max(-0.9, Math.min(0.9, stride)) : 0;
    const r = Number.isFinite(reach) ? Math.max(0, Math.min(1, reach)) : 0;
    const t = Number.isFinite(time) ? time : 0;
    const wind = smooth(0, 0.3, r); // squash down first...
    const ext = smooth(0.25, 1, r); // ...then stretch out to the box
    const calm = 1 - ext;

    // Legs swing about the hips with the soles kept flat; drop the hips so they stay on the floor.
    legs[0].hip.rotation.x = st;
    legs[1].hip.rotation.x = -st;
    legs[0].foot.rotation.x = -st;
    legs[1].foot.rotation.x = st;
    pelvis.position.y = (HIP - 0.045) * Math.cos(st) + 0.035 * Math.abs(Math.sin(st)) + 0.045;

    const breath = 1 + 0.025 * Math.sin(t * 2.4) * calm;
    const load = carrying ? lerp(1, 0.93, calm) : 1;
    const s = lerp(lerp(1, SQUASH, wind), REACH.s, ext) * breath * load;
    const b = lerp(-0.04 * wind, REACH.b, ext);
    const roll = 0.05 * st * calm;
    for (let i = 0; i < N; i++) {
      const { j, p } = joints[i];
      j.position.y = i === 0 ? 0 : SEG * s;
      j.rotation.set(b, 0, i === 0 ? roll : 0);
      p.scale.y = s;
    }
    head.position.y = SEG * s;
    head.rotation.set(-HEAD_FOLLOW * N * b - (carrying ? 0.12 : 0) * calm, 0, 0.06 * Math.sin(t * 1.1) * calm);

    // The gesture: paddles flare during the wind-up and snap shut on the carton; held shut while carrying.
    const open = carrying ? 0 : smooth(0.15, 0.55, r) * (1 - smooth(0.85, 1, r));
    fins[0].rotation.y = FIN_CLOSED - FIN_OPEN * open;
    fins[1].rotation.y = -FIN_CLOSED + FIN_OPEN * open;
    carton.visible = !!carrying;

    const wide = 1 + 0.25 * open;
    bigEye.scale.set(wide, wide * blink(t, 3.7), wide);
    smallEye.scale.set(1, (carrying ? 0.55 : 1) * blink(t + 1.3, 4.3), 1);
    brow.position.y = 0.185 + 0.03 * open - 0.025 * (1 - blink(t, 3.7));
    brow.rotation.z = -0.2 + 0.25 * open;

    crest.rotation.x = -0.35 - 0.3 * wind * calm + 0.06 * Math.sin(t * 3.1) * calm;
    crest.scale.y = 1 - 0.75 * ext; // folds flat in the lunge
    tails[0].rotation.set(-0.3 * st + 0.05 * Math.sin(t * 2), 0, 0.15 + 0.08 * Math.sin(t * 1.7 + st));
    tails[1].rotation.set(0.25 * st + 0.05 * Math.sin(t * 2.3), 0, 0.3 + 0.08 * Math.sin(t * 1.9));
  }

  pose();
  return { object, pose };
}
