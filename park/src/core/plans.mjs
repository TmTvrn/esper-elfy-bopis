// D is the plan the rooms were modelled in. It never changes. P is the plan the park is built to now.
// Rooms draw at D coordinates and relocation.mjs carries them to P. Whatever is drawn while ctx.plan is true is already in P.
export {default as D} from '../../data/modelled-rooms.json'
export {default as P} from '../../data/layout.json'
