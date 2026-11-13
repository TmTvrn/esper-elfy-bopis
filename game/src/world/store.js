// Builds the whole gray box from the layout file: lights, then every area (its floor, boxes,
// fixtures and signs), then the parking rows.

import { AmbientLight, Color, DirectionalLight, Euler, Vector3 } from 'three';
import { setGray, WorldBuilder } from './builder.js';
import { bikeRack, checkoutRow, playTubes, row, seating, stage } from './fixtures/features.js';
import { bin, display, pallet, table, tower } from './fixtures/islands.js';
import { gondola, gondolaRow, union, wallRun } from './fixtures/shelving.js';
import { hanging, hangingSign } from './fixtures/signs.js';
import { parkingRow } from './parking.js';

/** Every fixture type the layout file can ask for. */
const FIXTURES = {
  gondola, gondola_row: gondolaRow, wall_run: wallRun,
  table, pallet, bin, tower, display,
  row, checkout_row: checkoutRow, bike_rack: bikeRack, seating, stage, play_tubes: playTubes,
  sign: hangingSign, hanging,
};

export function buildStore(layout) {
  const b = new WorldBuilder(layout);
  const ctx = { b, rng: b.rng, cfg: layout.shelving, profiles: layout.profiles, ceiling: layout.environment.ceiling_height };
  addLights(b.root, layout.environment);
  for (const area of layout.areas) buildArea(ctx, area);
  b.label = 'Parking';
  for (const lot of layout.parking ?? []) parkingRow(ctx, lot);
  const store = b.finish();
  store.background = setGray(new Color(), b.gray('sky'));
  store.stats.departments = layout.areas.filter((a) => a.kind === 'department').length;
  return store;
}

function buildArea(ctx, area) {
  const { b } = ctx;
  b.label = area.name;
  for (const box of area.boxes ?? []) addBox(b, box);

  const profile = ctx.profiles[area.profile ?? 'mixed'];
  const value = area.product_value ?? 0.75;
  let bounds = area.zone ?? null;
  for (const spec of area.fixtures ?? []) {
    const build = FIXTURES[spec.type];
    if (!build) throw new Error(`Unknown fixture type "${spec.type}" in ${area.name}`);
    // Every fixture gets the area's product value and profile unless it sets its own.
    const found = build(ctx, { value, ...spec, profile: spec.profile ? ctx.profiles[spec.profile] : profile });
    if (!area.zone) bounds = union(bounds, found);
  }
  if (bounds) {
    b.zone(area.name, bounds[0], bounds[1], bounds[2], bounds[3], area.kind);
    // The floor patch sits just above the base floor and just below the walkways.
    if (area.floor !== undefined) b.box(bounds[0], 0.005, bounds[1], bounds[2], 0.008, bounds[3], area.floor);
  }
}

/** A plain box from the layout: batched unless it is see-through or on the ceiling layer. */
function addBox(b, { name, from, to, value, collide = true, alpha = 1, layer }) {
  if (alpha < 1 || layer === 'ceiling') {
    b.mesh(name, ...from, ...to, value, { alpha, ceiling: layer === 'ceiling' });
  } else {
    b.box(...from, ...to, value);
  }
  if (collide) b.solid(...from, ...to);
}

function addLights(root, env) {
  // three.js light units are pi times smaller than plain "1 = fully lit", so scale up.
  // Mostly flat ambient light, so a gray value on a wall or shelf front shows close to its number.
  // A weak sun and a weaker fill from the other side give boxes just enough shading to read as solid.
  root.add(new AmbientLight(0xffffff, env.ambient * Math.PI));
  for (const [name, strength, [pitch, yaw]] of [['Sun', env.sun, env.sun_angle_degrees], ['Fill', env.fill, env.fill_angle_degrees]]) {
    const light = new DirectionalLight(0xffffff, strength * Math.PI);
    light.name = name;
    const direction = new Vector3(0, 0, -1).applyEuler(new Euler((pitch * Math.PI) / 180, (yaw * Math.PI) / 180, 0, 'YXZ'));
    light.position.copy(direction.multiplyScalar(-100));
    root.add(light);
  }
}
