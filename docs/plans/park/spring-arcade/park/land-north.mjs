// Station north of the spring and east of x 13: the north departments, Tumble Yard, Skyway, the Rail door: everything modelled new for the present plan. Coordinates here are the plan's own (layout.json), so nothing in
// this file is carried by relocate.mjs. Draw with the kit in park/kit.mjs or with group()/box() from ../model.mjs.
import {ctx} from '../model.mjs'
import {canyon} from './north-canyon.mjs'
import {tumble} from './north-tumble.mjs'
import {linings} from './north-walls.mjs'
import {yard} from './north-yard.mjs'
import {under} from './north-under.mjs'
import {ink} from './north-ink.mjs'
import {games} from './north-games.mjs'
import {gate} from './north-gate.mjs'
import {extras} from './north-extras.mjs'
import {acts} from './north-turn.mjs'
import {rooms} from './north-rooms.mjs'
import {reliefs} from './north-relief.mjs'
import {far} from './north-far.mjs'
import {surveyWall} from './north-survey.mjs'
import {marks} from './north-marks.mjs'
export function landNorth(){
 linings();canyon();yard();under();ink();games();gate();tumble();extras();rooms();reliefs();far();surveyWall();marks();acts()
}
