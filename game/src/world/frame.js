// A local ruler for building fixtures in any of the four directions.
// `a` runs along the fixture, `b` runs across it (a quarter turn from `a`), `y` is up.
// Fixtures are written once in a/b and work whichever way they face.

const DIRECTIONS = { '+x': [1, 0], '-x': [-1, 0], '+z': [0, 1], '-z': [0, -1] };

export class Frame {
  constructor(builder, ox, oz, ux, uz) {
    Object.assign(this, { builder, ox, oz, ux, uz, vx: -uz, vz: ux });
  }

  /** `a` starts at (x, z) and runs in `direction`. */
  static along(builder, x, z, direction) {
    const dir = DIRECTIONS[direction];
    if (!dir) throw new Error(`Unknown direction "${direction}"`);
    return new Frame(builder, x, z, dir[0], dir[1]);
  }

  /**
   * For things that stand against a line and face one way (wall shelving, racks).
   * (x, z) is the low corner of the back line, which runs `length` meters; `b` points out the front.
   */
  static facing(builder, x, z, length, facing) {
    switch (facing) {
      case '+x': return Frame.along(builder, x, z + length, '-z');
      case '-x': return Frame.along(builder, x, z, '+z');
      case '+z': return Frame.along(builder, x, z, '+x');
      case '-z': return Frame.along(builder, x + length, z, '-x');
      default: throw new Error(`Unknown facing "${facing}"`);
    }
  }

  x(a, b) { return this.ox + this.ux * a + this.vx * b; }
  z(a, b) { return this.oz + this.uz * a + this.vz * b; }

  box(a0, y0, b0, a1, y1, b1, gray) {
    this.builder.box(this.x(a0, b0), y0, this.z(a0, b0), this.x(a1, b1), y1, this.z(a1, b1), gray);
  }

  product(a0, y0, b0, a1, y1, b1, gray) {
    this.builder.product(this.x(a0, b0), y0, this.z(a0, b0), this.x(a1, b1), y1, this.z(a1, b1), gray);
  }

  solid(a0, y0, b0, a1, y1, b1) {
    this.builder.solid(this.x(a0, b0), y0, this.z(a0, b0), this.x(a1, b1), y1, this.z(a1, b1));
  }

  location(a, b, kind) {
    this.builder.location(this.x(a, b), this.z(a, b), kind);
  }

  /** A new frame at (a, b), turned a quarter turn. 'left' makes the new `a` run along this `b`. */
  turned(a, b, side) {
    const sign = side === 'left' ? 1 : -1;
    return new Frame(this.builder, this.x(a, b), this.z(a, b), this.vx * sign, this.vz * sign);
  }
}
