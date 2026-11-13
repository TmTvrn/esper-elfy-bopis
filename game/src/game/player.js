// First-person gray box player: a 0.5 x 1.8 m box with eyes at 1.65 m.
// Moves at walking or running speed and slides along anything solid.

import { BoxGeometry, Group, Mesh, MeshStandardMaterial, PerspectiveCamera, Vector3 } from 'three';
import { setGray } from '../world/builder.js';
import { LAYER_CEILING, LAYER_PLAYER, LAYER_WORLD } from '../world/layers.js';

const WALK_SPEED = 3.5;
const RUN_SPEED = 6.0;
const MOUSE_SENSITIVITY = 0.0025;
const HALF_WIDTH = 0.25;
const HEIGHT = 1.8;
const EYE_HEIGHT = 1.65;
const STEP_HEIGHT = 0.05; // lower than this is floor markings, not a wall
const SKIN = 0.001;
const UP = new Vector3(0, 1, 0);

export class Player {
  constructor({ spawn, facingDegrees, colliders, grayValue }) {
    this.colliders = colliders.filter((c) => c.max.y > STEP_HEIGHT);
    this.timing = false;
    this.timer = 0;

    this.object = new Group();
    this.object.name = 'Player';
    this.object.position.set(spawn[0], spawn[1], spawn[2]);
    this.object.rotation.y = (facingDegrees * Math.PI) / 180;

    const body = new Mesh(new BoxGeometry(HALF_WIDTH * 2, HEIGHT, HALF_WIDTH * 2), new MeshStandardMaterial({ roughness: 1 }));
    setGray(body.material.color, grayValue);
    body.position.y = HEIGHT / 2;
    body.layers.set(LAYER_PLAYER); // seen by the overview camera, not by your own eyes
    this.object.add(body);

    this.camera = new PerspectiveCamera(75, 1, 0.1, 500);
    this.camera.position.y = EYE_HEIGHT;
    this.camera.layers.enable(LAYER_WORLD);
    this.camera.layers.enable(LAYER_CEILING);
    this.object.add(this.camera);
  }

  get position() {
    return this.object.position;
  }

  look(dx, dy) {
    this.object.rotation.y -= dx * MOUSE_SENSITIVITY;
    this.camera.rotation.x = Math.min(Math.max(this.camera.rotation.x - dy * MOUSE_SENSITIVITY, -1.45), 1.45);
  }

  toggleStopwatch() {
    if (!this.timing) this.timer = 0;
    this.timing = !this.timing;
  }

  /** `move` is { x, z } from the input (right and back are positive); `run` picks the speed. */
  update(dt, move, run) {
    if (move.x !== 0 || move.z !== 0) {
      const dir = new Vector3(move.x, 0, move.z).normalize().applyAxisAngle(UP, this.object.rotation.y);
      const speed = run ? RUN_SPEED : WALK_SPEED;
      this.slide(dir.x * speed * dt, dir.z * speed * dt);
    }
    if (this.timing) this.timer += dt;
  }

  /** Slide along walls: resolve x, then z, against every solid box. */
  slide(dx, dz) {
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
