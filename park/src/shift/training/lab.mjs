// The training pieces alone on a plain backdrop: ?card=drift (a lesson), ?page=pause|settings|keys|leave|restart, ?thumbs, ?text=1.4
import {createScreens} from './lab-screens.mjs'

createScreens(new URLSearchParams(location.search))
