// A uniform grid over the floor (x, z). Finds the boxes near a spot without checking every box
// in the world. Used for collision now; anything that asks "what is near here" can share it.

export class SpatialGrid {
  constructor(cellSize = 4) {
    this.cellSize = cellSize;
    this.cells = new Map();
    this.stamp = 0;
  }

  key(cx, cz) {
    return cx * 73856093 ^ cz * 19349663;
  }

  /** Add an item covering minX..maxX by minZ..maxZ. */
  insert(item, minX, minZ, maxX, maxZ) {
    const s = this.cellSize;
    item.gridStamp = 0;
    for (let cx = Math.floor(minX / s); cx <= Math.floor(maxX / s); cx++) {
      for (let cz = Math.floor(minZ / s); cz <= Math.floor(maxZ / s); cz++) {
        const key = this.key(cx, cz);
        let cell = this.cells.get(key);
        if (!cell) this.cells.set(key, (cell = []));
        cell.push(item);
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
        for (const item of cell) {
          if (item.gridStamp === stamp) continue;
          item.gridStamp = stamp;
          out.push(item);
        }
      }
    }
    return out;
  }
}
