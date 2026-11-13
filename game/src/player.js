// First-person gray box player: a 0.5 x 1.8 m box with eyes at 1.65 m.
// Mouse looks, WASD or arrows move, Shift runs, Tab toggles the top-down view,
// T starts and stops a stopwatch for timing walks.

import { BoxGeometry, Group, Mesh, MeshStandardMaterial, PerspectiveCamera, Vector3 } from 'three';
import { LAYER_CEILING, LAYER_PLAYER, LAYER_WORLD, setGray } from './builder.js';

const WALK_SPEED = 3.5;
const RUN_SPEED = 6.0;
const MOUSE_SENSITIVITY = 0.0025;
const HALF_WIDTH = 0.25;
const HEIGHT = 1.8;
const EYE_HEIGHT = 1.65;
const STEP_HEIGHT = 0.05; // lower than this is floor markings, not a wall
const SKIN = 0.001;

const KEYS = {
  forward: ['KeyW', 'ArrowUp'],
  back: ['KeyS', 'ArrowDown'],
  left: ['KeyA', 'ArrowLeft'],
  right: ['KeyD', 'ArrowRight'],
  run: ['ShiftLeft', 'ShiftRight'],
};

export class Player {
  constructor({ spawn, facingDegrees, colliders, overview }) {
    this.colliders = colliders.filter((c) => c.max.y > STEP_HEIGHT);
    this.overview = overview;
    this.timing = false;
    this.timer = 0;
    this.pressed = new Set();
    this.dragLook = false; // used when the browser won't lock the pointer

    this.object = new Group();
    this.object.name = 'Player';
    this.object.position.set(spawn[0], spawn[1], spawn[2]);
    this.object.rotation.y = (facingDegrees * Math.PI) / 180;

    const body = new Mesh(new BoxGeometry(HALF_WIDTH * 2, HEIGHT, HALF_WIDTH * 2), new MeshStandardMaterial({ roughness: 1 }));
    setGray(body.material.color, 0.97);
    body.position.y = HEIGHT / 2;
    body.layers.set(LAYER_PLAYER); // seen by the overview camera, not by your own eyes
    this.object.add(body);

    this.camera = new PerspectiveCamera(75, 1, 0.1, 400);
    this.camera.position.y = EYE_HEIGHT;
    this.camera.layers.enable(LAYER_WORLD);
    this.camera.layers.enable(LAYER_CEILING);
    this.object.add(this.camera);

    this.activeCamera = this.camera;
  }

  get position() {
    return this.object.position;
  }

  look(dx, dy) {
    this.object.rotation.y -= dx * MOUSE_SENSITIVITY;
    this.camera.rotation.x = Math.min(Math.max(this.camera.rotation.x - dy * MOUSE_SENSITIVITY, -1.45), 1.45);
  }

  toggleView() {
    this.activeCamera = this.activeCamera === this.camera ? this.overview : this.camera;
  }

  toggleStopwatch() {
    if (!this.timing) this.timer = 0;
    this.timing = !this.timing;
  }

  isDown(action) {
    return KEYS[action].some((code) => this.pressed.has(code));
  }

  update(dt) {
    const x = (this.isDown('right') ? 1 : 0) - (this.isDown('left') ? 1 : 0);
    const z = (this.isDown('back') ? 1 : 0) - (this.isDown('forward') ? 1 : 0);
    if (x !== 0 || z !== 0) {
      const dir = new Vector3(x, 0, z).normalize().applyAxisAngle(new Vector3(0, 1, 0), this.object.rotation.y);
      const speed = this.isDown('run') ? RUN_SPEED : WALK_SPEED;
      this.move(dir.x * speed * dt, dir.z * speed * dt);
    }
    if (this.timing) this.timer += dt;
  }

  /** Slide along walls: resolve x, then z, against every solid box. */
  move(dx, dz) {
    const p = this.object.position;
    p.x += dx;
    for (const c of this.colliders) {
      if (this.overlaps(c)) p.x = dx > 0 ? c.min.x - HALF_WIDTH - SKIN : c.max.x + HALF_WIDTH + SKIN;
    }
    p.z += dz;
    for (const c of this.colliders) {
      if (this.overlaps(c)) p.z = dz > 0 ? c.min.z - HALF_WIDTH - SKIN : c.max.z + HALF_WIDTH + SKIN;
    }
  }

  overlaps(c) {
    const p = this.object.position;
    return (
      p.x + HALF_WIDTH > c.min.x && p.x - HALF_WIDTH < c.max.x &&
      p.z + HALF_WIDTH > c.min.z && p.z - HALF_WIDTH < c.max.z &&
      p.y + HEIGHT > c.min.y && p.y < c.max.y
    );
  }
}
