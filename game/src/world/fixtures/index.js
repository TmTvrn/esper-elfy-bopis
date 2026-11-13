// Every fixture type the gray box knows. To add one: write it in its own file in this folder,
// then register it here under the name the layout files will use.

import { FixtureRegistry } from '../fixture-registry.js';
import { bikeRack } from './bike-rack.js';
import { bin } from './bin.js';
import { checkoutRow } from './checkout-row.js';
import { display } from './display.js';
import { gondola } from './gondola.js';
import { gondolaRow } from './gondola-row.js';
import { hanging } from './hanging.js';
import { hangingSign } from './hanging-sign.js';
import { pallet } from './pallet.js';
import { parkingRow } from './parking-row.js';
import { playTubes } from './play-tubes.js';
import { row } from './row.js';
import { seating } from './seating.js';
import { showcase } from './showcase.js';
import { stage } from './stage.js';
import { table } from './table.js';
import { tower } from './tower.js';
import { wallRun } from './wall-run.js';

export function createFixtureRegistry() {
  return new FixtureRegistry()
    .register('gondola', gondola)
    .register('gondola_row', gondolaRow)
    .register('wall_run', wallRun)
    .register('table', table)
    .register('pallet', pallet)
    .register('bin', bin)
    .register('tower', tower)
    .register('display', display)
    .register('row', row)
    .register('checkout_row', checkoutRow)
    .register('bike_rack', bikeRack)
    .register('seating', seating)
    .register('stage', stage)
    .register('showcase', showcase)
    .register('play_tubes', playTubes)
    .register('sign', hangingSign)
    .register('hanging', hanging)
    .register('parking_row', parkingRow);
}
