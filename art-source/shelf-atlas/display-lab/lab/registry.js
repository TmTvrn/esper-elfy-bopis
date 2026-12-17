// The 20 display modules. Each file exports { title, note, build(api) }.
import * as d01 from '../displays/01.js'; import * as d02 from '../displays/02.js'; import * as d03 from '../displays/03.js'; import * as d04 from '../displays/04.js'
import * as d05 from '../displays/05.js'; import * as d06 from '../displays/06.js'; import * as d07 from '../displays/07.js'; import * as d08 from '../displays/08.js'
import * as d09 from '../displays/09.js'; import * as d10 from '../displays/10.js'; import * as d11 from '../displays/11.js'; import * as d12 from '../displays/12.js'
import * as d13 from '../displays/13.js'; import * as d14 from '../displays/14.js'; import * as d15 from '../displays/15.js'; import * as d16 from '../displays/16.js'
import * as d17 from '../displays/17.js'; import * as d18 from '../displays/18.js'; import * as d19 from '../displays/19.js'; import * as d20 from '../displays/20.js'
export const DISPLAYS = [d01, d02, d03, d04, d05, d06, d07, d08, d09, d10, d11, d12, d13, d14, d15, d16, d17, d18, d19, d20]
  .map((m, i) => ({ id: String(i + 1).padStart(2, '0'), mod: m }))
