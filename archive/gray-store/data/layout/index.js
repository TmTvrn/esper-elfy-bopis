// The whole gray box layout, put together from the small files in this folder.
// Edit the JSON files; add a new area file by importing it here and adding it to `areas`.

import palette from './palette.json' with { type: 'json' };
import profiles from './profiles.json' with { type: 'json' };
import settings from './settings.json' with { type: 'json' };
import shelving from './shelving.json' with { type: 'json' };
import views from './views.json' with { type: 'json' };
import outside from './areas/outside.json' with { type: 'json' };
import building from './areas/building.json' with { type: 'json' };
import front from './areas/front.json' with { type: 'json' };
import departmentsWestBlocks from './areas/departments-west-blocks.json' with { type: 'json' };
import departmentsEastBlocks from './areas/departments-east-blocks.json' with { type: 'json' };
import departmentsWalls from './areas/departments-walls.json' with { type: 'json' };
import eastWing from './areas/east-wing.json' with { type: 'json' };
import staff from './areas/staff.json' with { type: 'json' };

export const layout = {
  seed: settings.seed,
  environment: settings.environment,
  player: settings.player,
  overview: settings.overview,
  palette,
  shelving,
  profiles,
  views,
  areas: [...outside, ...building, ...front, ...departmentsWestBlocks, ...departmentsEastBlocks, ...departmentsWalls, ...eastWing, ...staff],
};
