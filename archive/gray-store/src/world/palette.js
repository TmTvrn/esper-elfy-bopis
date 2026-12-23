// Gray values by name, from the layout's palette file. One place decides how light everything is.

export class Palette {
  constructor(values) {
    this.values = values;
  }

  /** A gray from 0 to 1: a number passes through, a name is looked up. */
  gray(value) {
    if (typeof value === 'number') return value;
    const found = this.values[value];
    if (typeof found !== 'number') throw new Error(`Unknown gray value "${value}"`);
    return found;
  }

  /** A named list of grays, such as the car colors. */
  list(name) {
    const found = this.values[name];
    if (!Array.isArray(found)) throw new Error(`Unknown gray list "${name}"`);
    return found;
  }
}
