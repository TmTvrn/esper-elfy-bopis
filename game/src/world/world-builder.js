// What fixtures use to put things into the world: boxes, products, solids, zones and stock
// locations. It resolves named grays and stamps everything with the area being built.

export class WorldBuilder {
  constructor(model, palette) {
    this.model = model;
    this.palette = palette;
    this.area = ''; // the area being built right now
  }

  /** A box that is part of the building or a fixture. */
  box(x0, y0, z0, x1, y1, z1, gray) {
    this.model.fixtures.add(x0, y0, z0, x1, y1, z1, this.palette.gray(gray));
  }

  /** A box that is something for sale. */
  product(x0, y0, z0, x1, y1, z1, gray) {
    this.model.products.add(x0, y0, z0, x1, y1, z1, this.palette.gray(gray));
  }

  /** Something a body cannot walk through. */
  solid(x0, y0, z0, x1, y1, z1) {
    this.model.solids.push({
      minX: Math.min(x0, x1), minY: Math.min(y0, y1), minZ: Math.min(z0, z1),
      maxX: Math.max(x0, x1), maxY: Math.max(y0, y1), maxZ: Math.max(z0, z1),
      area: this.area,
    });
  }

  /** A box drawn on its own because it is see-through or belongs to the ceiling layer. */
  special(name, from, to, gray, { alpha = 1, ceiling = false } = {}) {
    this.model.specials.push({ name, from, to, gray: this.palette.gray(gray), alpha, ceiling });
  }

  /** A simple shape for a set piece: sphere, cylinder, cone, torus or box, centered on `at`, turned by `rotate` degrees. */
  shape(kind, at, size, gray, { rotate = [0, 0, 0], alpha = 1 } = {}) {
    this.model.shapes.push({ kind, at, size, rotate, gray: this.palette.gray(gray), alpha });
  }

  /** A named floor rectangle. */
  zone(name, kind, [x0, z0, x1, z1]) {
    this.model.zones.push({ name, kind, x0: Math.min(x0, x1), z0: Math.min(z0, z1), x1: Math.max(x0, x1), z1: Math.max(z0, z1) });
  }

  /** A place stock lives: where to stand (x, z) and what kind of shelving it is. */
  location(x, z, kind) {
    this.model.locations.push({ area: this.area, kind, x, z });
  }
}
