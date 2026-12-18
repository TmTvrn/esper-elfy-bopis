import {
  BoxGeometry, CanvasTexture, CircleGeometry, Group, InstancedMesh, Mesh,
  MeshBasicMaterial, MeshLambertMaterial, Object3D, PlaneGeometry, SRGBColorSpace,
} from 'three';
import { distance } from '../game/stations.js';
import { LAYER_PLAYER } from './layers.js';
import { createShopper } from './shopper.js';
import { createTumbo } from './tumbo.js';

const ink = '#261e47', gold = '#ffcf59', mint = '#7af2cd', red = '#ea4736', paper = '#fff5dc';
const cube = new BoxGeometry(), plane = new PlaneGeometry();

function box(parent, x, y, z, w, h, d, color, materials, owned) {
  let material = materials.get(color);
  if (!material) {
    material = new MeshLambertMaterial({ color });
    materials.set(color, material);
    owned.add(material);
  }
  const mesh = new Mesh(cube, material);
  mesh.position.set(x, y, z);
  mesh.scale.set(w, h, d);
  parent.add(mesh);
  return mesh;
}

// Print the type and the edition mark into the same surface as the toy art.
function label(parent, x, y, z, width, height, text, bg, fg, art, owned) {
  const hasArt = art?.naturalWidth > 0 && art?.naturalHeight > 0;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = Math.round(512 * height / width);
  const ctx = canvas.getContext('2d');
  const h = canvas.height;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, h);
  if (hasArt) {
    ctx.fillStyle = paper;
    ctx.fillRect(12, 12, 488, h * 0.72);
    const scale = Math.min(475 / art.naturalWidth, (h * 0.72 - 6) / art.naturalHeight);
    ctx.drawImage(art, 256 - art.naturalWidth * scale / 2, 15, art.naturalWidth * scale, art.naturalHeight * scale);
  }
  ctx.fillStyle = fg;
  ctx.font = '900 ' + Math.round(h * (hasArt ? 0.165 : 0.61)) + 'px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, h * (hasArt ? 0.875 : 0.48), 465);
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  const material = new MeshBasicMaterial({ map });
  owned.add(map);
  owned.add(material);
  const mesh = new Mesh(plane, material);
  mesh.position.set(x, y, z);
  mesh.scale.set(width, height, 1);
  parent.add(mesh);
  return mesh;
}

function mount(root, station) {
  const { x, z, nx, nz } = station;
  const group = new Group();
  group.position.set(x, station.y ?? 0, z);
  group.rotation.y = Math.atan2(nx, nz);
  root.add(group);
  return group;
}

function displayShelf(root, job, art, otherArt, owned) {
  const { stations, number, category, title, display } = job;
  const mark = stations.shelf.label.split(' ')[0];
  const x = (display.minX + display.maxX) / 2, z = display.minZ;
  const at = id => mount(root, stations[id]);
  const materials = new Map();
  const makeBox = (parent, bx, by, bz, w, h, d, color) => box(parent, bx, by, bz, w, h, d, color, materials, owned);
  const makeLabel = (parent, lx, ly, lz, w, h, text, bg, fg, img) => label(parent, lx, ly, lz, w, h, text, bg, fg, img, owned);
  const shelf = at('shelf');
  makeBox(root, x, display.minY + 0.46, z + 0.4, 2.4, 0.92, 0.8, ink);
  makeBox(root, x, display.minY + 1.63, z + 0.73, 2.4, 1.54, 0.14, ink);
  makeBox(root, x, display.minY + 0.875, z + 0.4, 2.4, 0.09, 0.81, gold);
  makeLabel(shelf, 0.54, 2.085, -0.65, 2.32, 0.53, title.toUpperCase(), gold, ink);
  makeLabel(shelf, 0.54, 0.48, 0.005, 2.26, 0.36, category, ink, paper);
  const empty = makeLabel(shelf, 0, 1.3, -0.65, 0.9, 0.37, 'SOLD OUT', red, paper);
  const pack = (group, tag, color, image) => {
    const carton = makeBox(group, 0, 1.28, -0.23, 0.85, 0.72, 0.46, color);
    makeLabel(carton, 0, 0, 0.505, 1, 1, tag.toUpperCase(), color, paper, image);
    return carton;
  };
  pack(at('decoy'), stations.decoy.label, ink, otherArt);
  const last = pack(shelf, stations.shelf.label, red, art);
  const stock = at('reserve');
  makeLabel(stock, 0, 2.12, 0.015, 1.31, 0.48, 'RESERVE  R1', gold, ink);
  const spare = makeLabel(stock, 0, 1.28, 0.018, 0.85, 0.72, stations.shelf.label.toUpperCase(), red, paper, art);
  const stage = at('stage');
  makeLabel(stage, 0, 1.35, 0.015, 0.59, 0.5, '03', mint, ink);
  makeLabel(stage, 0, 1.76, 0.015, 0.59, 0.27, 'STAGE', ink, paper);
  const staged = makeLabel(stage, 0, 0.8, 0.015, 0.59, 0.45, mark + '  ' + number, red, paper);
  const bay = at('bay');
  const other = at('wrongBay');
  makeLabel(bay, 0, 2.75, job.pickupSignZ ?? -1.15, 2.25, 0.67, 'PICKUP  03', gold, ink);
  makeLabel(other, 0, 2.75, job.pickupSignZ ?? -1.15, 2.25, 0.67, 'PICKUP  06', gold, ink);
  const arrival = makeLabel(bay, 0, 0.78, 0.02, 1.46, 0.42, 'TUMBO  ' + mark + '  ' + number, ink, mint);
  const tumbo = createTumbo();
  tumbo.object.position.set(0, job.counterHeight ?? 1.05, -0.47);
  bay.add(tumbo.object);
  return order => {
    last.visible = order.phase === 'shelf';
    empty.visible = !last.visible;
    spare.visible = !(order.shopperWon && order.phase !== 'reserve');
    staged.visible = arrival.visible = tumbo.object.visible = order.phase === 'bay';
    if (tumbo.object.visible) tumbo.pose(order.pickupElapsed);
  };
}

// A single instance batch per view. The overhead map draws the same trail above the roof.
function trail(root, map, owned) {
  const geo = new CircleGeometry(1, 8);
  const mat = new MeshBasicMaterial({ color: map ? ink : gold });
  owned.add(geo);
  owned.add(mat);
  const dots = new InstancedMesh(geo, mat, 256);
  owned.add(dots);
  dots.frustumCulled = false;
  dots.count = 0;
  if (map) dots.layers.set(LAYER_PLAYER);
  root.add(dots);
  const dot = new Object3D();
  dot.rotation.x = -Math.PI / 2;
  return (from, path) => {
    dots.count = 0;
    let prev = from;
    for (const p of path) {
      const steps = Math.ceil(distance(prev, p) / 0.95);
      for (let i = 1; i <= steps && dots.count < 256; i++) {
        const y = (prev.y || 0) * (1 - i / steps) + (p.y || 0) * i / steps;
        dot.position.set(prev.x + (p.x - prev.x) * i / steps, map ? 10 : y + 0.055, prev.z + (p.z - prev.z) * i / steps);
        dot.scale.setScalar(map ? 0.36 : 0.11);
        dot.updateMatrix();
        dots.setMatrixAt(dots.count++, dot.matrix);
      }
      prev = p;
    }
    dots.instanceMatrix.needsUpdate = true;
  };
}

export class ShiftView {
  constructor({ scene, shift, bus, art, otherArt = art }) {
    const owned = this._owned = new Set();
    const root = this.root = new Group();
    root.visible = false;
    scene.add(root);
    this.shift = shift;
    this.stock = displayShelf(root, shift.job, art, otherArt, owned);
    this.shopper = createShopper();
    this.shopper.object.scale.setScalar(1.16);
    const shadowGeo = new CircleGeometry(0.35, 16);
    const shadowMat = new MeshBasicMaterial({ color: ink, opacity: 0.24, transparent: true, depthWrite: false });
    owned.add(shadowGeo);
    owned.add(shadowMat);
    const shadow = new Mesh(shadowGeo, shadowMat);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.017;
    this.shopper.object.add(shadow);
    root.add(this.shopper.object);
    const floor = trail(root, false, owned), map = trail(root, true, owned);
    const markerGeo = new CircleGeometry(1.2, 16);
    const markerMat = new MeshBasicMaterial({ color: red });
    owned.add(markerGeo);
    owned.add(markerMat);
    this.marker = new Mesh(markerGeo, markerMat);
    this.marker.layers.set(LAYER_PLAYER);
    this.marker.rotation.x = -Math.PI / 2;
    root.add(this.marker);
    this._unsubPath = bus.on('path', points => { floor(shift.player, points); map(shift.player, points); });
  }

  frame() {
    const { active, player, order: o, practice } = this.shift;
    this.root.visible = active;
    if (!active) return;
    this.marker.position.set(player.x, 11, player.z);
    this.stock(o);
    const { object, pose } = this.shopper;
    object.visible = !practice;
    if (practice) return;
    // Approach from the open entrance aisle, reach, then carry the carton away.
    const t = o.elapsed, delta = t - o.raceSeconds;
    const outward = Math.min(1, Math.max(0, (delta - 0.7) / 5));
    const inward = Math.min(1, t / Math.max(0.1, o.raceSeconds - 1.3));
    const travel = 1 - inward + outward;
    const { shelf } = this.shift.job.stations;
    object.position.set(shelf.x + 0.57 + 2.2 * travel, shelf.y ?? 0, shelf.z - 0.57 - 4.7 * travel);
    object.rotation.y = -0.45 - 0.33 * inward - 2 * Math.min(1, Math.max(0, delta / 0.7));
    const walking = inward < 1 || outward > 0 && outward < 1;
    const reach = o.shopperWon || o.phase === 'shelf' ? Math.max(0, 1 - Math.abs(delta) / (delta > 0 ? 0.55 : 1.3)) : 0;
    pose({ stride: walking ? Math.sin(t * 7.5) * 0.46 : 0, reach, carrying: o.shopperWon, time: t });
  }

  dispose() {
    this._unsubPath?.();
    this._unsubPath = null;
    this.root.parent?.remove(this.root);
    for (const resource of this._owned) resource.dispose?.();
    this._owned.clear();
  }
}
