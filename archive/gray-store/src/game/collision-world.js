// Everything solid, and how a body slides along it. Solids are kept in a grid, so a move only
// checks the few boxes nearby instead of every box in the store.

import { SpatialGrid } from '../core/spatial-grid.js';

const STEP_HEIGHT = 0.05; // lower than this is floor markings, not a wall
const SKIN = 0.001;

export class CollisionWorld {
  constructor(solids) {
    this.grid = new SpatialGrid(4);
    this.nearby = [];
    for (const solid of solids) {
      if (solid.maxY > STEP_HEIGHT) this.grid.insert(solid, solid.minX, solid.minZ, solid.maxX, solid.maxZ);
    }
  }

  /**
   * Move an upright box body by (dx, dz), sliding along anything solid. `body` has x, y, z and
   * the move is resolved along x first, then z. `halfWidth` and `height` give the body's size.
   */
  slide(body, dx, dz, halfWidth, height) {
    if (dx === 0 && dz === 0) return;
    const reach = halfWidth + Math.abs(dx) + Math.abs(dz) + SKIN;
    const near = this.grid.query(body.x - reach, body.z - reach, body.x + reach, body.z + reach, this.nearby);

    if (dx !== 0) {
      body.x += dx;
      for (const s of near) {
        if (overlaps(body, s, halfWidth, height)) body.x = dx > 0 ? s.minX - halfWidth - SKIN : s.maxX + halfWidth + SKIN;
      }
    }
    if (dz !== 0) {
      body.z += dz;
      for (const s of near) {
        if (overlaps(body, s, halfWidth, height)) body.z = dz > 0 ? s.minZ - halfWidth - SKIN : s.maxZ + halfWidth + SKIN;
      }
    }
  }
}

function overlaps(body, s, halfWidth, height) {
  return (
    body.x + halfWidth > s.minX && body.x - halfWidth < s.maxX &&
    body.z + halfWidth > s.minZ && body.z - halfWidth < s.maxZ &&
    body.y + height > s.minY && body.y < s.maxY
  );
}
