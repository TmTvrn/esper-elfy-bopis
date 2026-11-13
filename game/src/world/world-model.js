// Everything the gray box contains, as plain data with no drawing code. The renderer draws it,
// the game walks around in it, and tools can check it without opening a browser.

import { BoxBatch } from './box-batch.js';

export class WorldModel {
  constructor() {
    this.fixtures = new BoxBatch(8192); // structure, shelving, cars: anything that is not for sale
    this.products = new BoxBatch(32768);
    this.specials = [];
    this.shapes = []; // simple shapes for set pieces, drawn but never bumped into // boxes drawn on their own: see-through, or only on the ceiling layer
    this.solids = []; // what a body cannot pass through
    this.zones = []; // named floor rectangles: departments and other areas
    this.locations = []; // places stock lives (one per shelf bay side), for future picking
    this.sky = 0.8;
    this.lights = null;
    this.departments = 0;
  }

  get stats() {
    return {
      departments: this.departments,
      fixtures: this.fixtures.count,
      products: this.products.count,
      solids: this.solids.length,
      locations: this.locations.length,
    };
  }
}
