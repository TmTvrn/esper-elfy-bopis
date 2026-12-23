// A uniform grid over the floor (x, z). Finds the boxes near a spot without checking every box
// in the world. Used for collision now; anything that asks "what is near here" can share it.

const CELL_STRIDE = 0x4000000;
const CELL_BIAS = 0x2000000;

export class SpatialGrid {
  constructor(cellSize = 4) {
    this.cellSize = cellSize;
    this.cells = new Map();
    this.items = [];
    this.stamps = [];
    this.stamp = 0;
  }

  key(cx, cz) {
    return (cx + CELL_BIAS) * CELL_STRIDE + (cz + CELL_BIAS);
  }

  /** Add an item covering minX..maxX by minZ..maxZ. */
  insert(item, minX, minZ, maxX, maxZ) {
    const s = this.cellSize;
    const id = this.items.length;
    this.items.push(item);
    this.stamps.push(0);
    for (let cx = Math.floor(minX / s); cx <= Math.floor(maxX / s); cx++) {
      for (let cz = Math.floor(minZ / s); cz <= Math.floor(maxZ / s); cz++) {
        const key = this.key(cx, cz);
        let cell = this.cells.get(key);
        if (!cell) this.cells.set(key, (cell = []));
        cell.push(id);
      }
    }
  }

  /** Fill `out` with every item whose cells touch the rectangle. Each item appears once. */
  query(minX, minZ, maxX, maxZ, out) {
    const s = this.cellSize;
    const stamp = ++this.stamp;
    out.length = 0;
    for (let cx = Math.floor(minX / s); cx <= Math.floor(maxX / s); cx++) {
      for (let cz = Math.floor(minZ / s); cz <= Math.floor(maxZ / s); cz++) {
        const cell = this.cells.get(this.key(cx, cz));
        if (!cell) continue;
        for (const id of cell) {
          if (this.stamps[id] === stamp) continue;
          this.stamps[id] = stamp;
          out.push(this.items[id]);
        }
      }
    }
    return out;
  }
}
