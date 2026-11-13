// Turns the layout into a WorldModel: pure data, no drawing. The same call works in the browser
// and in tools, and could run in a worker later.

import { makeRng } from '../core/rng.js';
import { buildArea } from './build-area.js';
import { createFixtureRegistry } from './fixtures/index.js';
import { Palette } from './palette.js';
import { WorldBuilder } from './world-builder.js';
import { WorldModel } from './world-model.js';

export function buildWorld(layout, fixtures = createFixtureRegistry()) {
  const model = new WorldModel();
  const palette = new Palette(layout.palette);
  const ctx = {
    b: new WorldBuilder(model, palette),
    rng: makeRng(layout.seed),
    cfg: layout.shelving,
    profiles: layout.profiles,
    ceiling: layout.environment.ceiling_height,
    palette,
    fixtures,
  };
  for (const area of layout.areas) buildArea(ctx, area);
  model.sky = palette.gray('sky');
  model.lights = layout.environment;
  model.departments = layout.areas.filter((area) => area.kind === 'department').length;
  return model;
}
